// Offline copy and updates. The service worker (built by vite-plugin-pwa) saves
// every file the game needs, and the game always starts from that saved copy,
// signal or not. A newer version downloads next to it and waits: it takes over
// when the player asks from the title menu, or once the game is fully closed.

export type UpdatePhase =
  | 'idle'
  /** Saving the very first offline copy */
  | 'saving'
  | 'checking'
  | 'downloading'
  /** A newer version is saved and waiting to be loaded */
  | 'waiting'
  /** Switching to the newer version; the page is about to reload */
  | 'switching'
  /** The player asked, and there is nothing newer */
  | 'latest'
  /** The player asked, but the server could not be reached */
  | 'unreachable'
  /** A download broke off part-way */
  | 'failed';

export interface UpdateState {
  /** The whole game is on this device */
  saved: boolean;
  phase: UpdatePhase;
}

export type Container = Pick<ServiceWorkerContainer, 'register' | 'controller' | 'addEventListener'>;

export interface UpdaterOptions {
  container: Container;
  url: string;
  scope: string;
  reload: () => void;
  /** Give up on a silent server after this long */
  checkTimeoutMs?: number;
  /** Reload anyway if the new version has not taken over by then */
  switchTimeoutMs?: number;
}

export const BUSY: ReadonlySet<UpdatePhase> = new Set<UpdatePhase>(['checking', 'downloading', 'switching']);

export class Updater {
  state: UpdateState = { saved: false, phase: 'idle' };
  private listeners = new Set<(s: UpdateState) => void>();
  private reg: ServiceWorkerRegistration | null = null;
  private watched = new WeakSet<ServiceWorker>();
  /** The saved copy is already newer than this page, which only needs a reload. */
  private stale = false;

  constructor(private opts: UpdaterOptions) {
    let controlled = Boolean(opts.container.controller);
    // Already running from the saved copy.
    this.state.saved = controlled;
    opts.container.addEventListener('controllerchange', () => {
      if (controlled && this.state.phase !== 'switching') {
        this.stale = true;
        this.set({ phase: 'waiting' });
      }
      controlled = true;
    });
  }

  /** Calls back on every change; returns the way to stop. */
  subscribe(fn: (s: UpdateState) => void): () => void {
    this.listeners.add(fn);
    return () => this.listeners.delete(fn);
  }

  /** Save the game for offline play, and look for a newer version in the background. */
  async start(): Promise<void> {
    try {
      await this.register();
    } catch {
      // no signal, or service workers are blocked: the game still plays from here
    }
  }

  /** Quiet check for a newer version, for a game left open for a long time. */
  async refresh(): Promise<void> {
    if (BUSY.has(this.state.phase)) return;
    await this.reg?.update().catch(() => {});
  }

  /**
   * The menu option: find the newest version, download it and switch to it.
   * If `stillWanted` says no by then (a shift has started), it waits instead.
   */
  async loadLatest(stillWanted: () => boolean = () => true): Promise<void> {
    if (BUSY.has(this.state.phase)) return;
    if (this.reg?.waiting) return this.switchTo(this.reg.waiting);
    if (this.stale) return this.reload();

    this.set({ phase: 'checking' });
    let reg: ServiceWorkerRegistration;
    try {
      reg = await this.withTimeout(this.check());
    } catch {
      this.set({ phase: 'unreachable' });
      return;
    }

    const next = reg.installing ?? reg.waiting;
    if (!next) {
      this.set({ phase: 'latest' });
      return;
    }
    const first = !reg.active;
    if (next.state === 'installing') {
      this.set({ phase: 'downloading' });
      if (!(await installed(next))) {
        this.set({ phase: 'failed' });
        return;
      }
    }
    // The first copy ever saved is the version already on screen.
    if (first) this.set({ saved: true, phase: 'latest' });
    else if (!stillWanted()) this.set({ phase: 'waiting' });
    else await this.switchTo(next);
  }

  private async check(): Promise<ServiceWorkerRegistration> {
    const reg = await this.register();
    if (!reg.installing && !reg.waiting) await reg.update();
    return reg;
  }

  private async register(): Promise<ServiceWorkerRegistration> {
    const { container, url, scope } = this.opts;
    const reg = await container.register(url, { scope });
    if (reg !== this.reg) {
      this.reg = reg;
      reg.addEventListener('updatefound', () => this.watch(reg));
    }
    if (reg.active) this.set({ saved: true });
    if (reg.waiting && reg.active && !BUSY.has(this.state.phase)) this.set({ phase: 'waiting' });
    this.watch(reg);
    return reg;
  }

  /** Follow a background download through to the end. */
  private watch(reg: ServiceWorkerRegistration): void {
    const worker = reg.installing;
    if (!worker || this.watched.has(worker)) return;
    this.watched.add(worker);
    const first = !reg.active;
    if (first && !BUSY.has(this.state.phase)) this.set({ phase: 'saving' });
    void installed(worker).then((ok) => {
      if (ok && first) this.set({ saved: true });
      // During the very first visit a new version takes over without waiting.
      if (ok && !first) this.stale = true;
      if (BUSY.has(this.state.phase)) return; // loadLatest is following it too
      if (ok) this.set({ phase: first ? 'idle' : 'waiting' });
      else if (first) this.set({ phase: 'failed' });
    });
  }

  private async switchTo(worker: ServiceWorker): Promise<void> {
    this.set({ phase: 'switching' });
    const active = until(worker, (s) => s === 'activated' || s === 'redundant');
    worker.postMessage({ type: 'SKIP_WAITING' });
    await Promise.race([active, delay(this.opts.switchTimeoutMs ?? 5000)]);
    this.reload();
  }

  private reload(): void {
    this.set({ phase: 'switching' });
    this.opts.reload();
  }

  private withTimeout<T>(p: Promise<T>): Promise<T> {
    const ms = this.opts.checkTimeoutMs ?? 15000;
    return Promise.race([p, delay(ms).then(() => Promise.reject(new Error('timeout')))]);
  }

  private set(patch: Partial<UpdateState>): void {
    this.state = { ...this.state, ...patch };
    for (const fn of this.listeners) fn(this.state);
  }
}

const delay = (ms: number) => new Promise<void>((r) => setTimeout(r, ms));

function until(worker: ServiceWorker, done: (s: ServiceWorkerState) => boolean): Promise<ServiceWorkerState> {
  return new Promise((resolve) => {
    const look = () => {
      if (!done(worker.state)) return;
      worker.removeEventListener('statechange', look);
      resolve(worker.state);
    };
    worker.addEventListener('statechange', look);
    look();
  });
}

/** Resolves true once every file is saved, false if the download broke off. */
const installed = (worker: ServiceWorker) => until(worker, (s) => s !== 'installing').then((s) => s !== 'redundant');

/** What the menu button says. */
export function updateLabel({ phase }: UpdateState): string {
  switch (phase) {
    case 'checking': return 'Checking…';
    case 'downloading': return 'Downloading…';
    case 'switching': return 'Loading…';
    case 'waiting': return 'Load new version';
    default: return 'Load latest version';
  }
}

/** The small line at the foot of the title screen. */
export function updateStatus({ saved, phase }: UpdateState, version: string): string {
  switch (phase) {
    case 'saving': return 'Saving the game for offline play…';
    case 'checking': return 'Looking for a newer version…';
    case 'downloading': return 'Downloading, keep the game open…';
    case 'switching': return 'Loading the new version…';
    case 'waiting': return 'A new version is ready';
    case 'latest': return `You have the latest version (${version})`;
    case 'unreachable': return saved ? 'No connection. The saved version still works' : 'No connection. Try again when online';
    case 'failed': return saved ? 'Download interrupted. The saved version still works' : 'Not saved for offline yet. Try again when online';
    case 'idle': return saved ? `Ready to play offline · ${version}` : `Version ${version}`;
  }
}

/** "27 Dec, 18:05" from the commit's timestamp. */
export function versionName(iso: string): string {
  const d = new Date(iso);
  if (!iso || Number.isNaN(d.getTime())) return 'dev';
  return d.toLocaleString('en-GB', { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' });
}
