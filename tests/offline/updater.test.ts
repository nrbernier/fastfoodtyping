import { describe, expect, it, vi } from 'vitest';
import { Updater, updateStatus, versionName, type Container } from '../../src/offline/updater';

class FakeWorker extends EventTarget {
  postMessage = vi.fn(() => this.to('activated'));
  constructor(public state: ServiceWorkerState) { super(); }
  to(s: ServiceWorkerState) { this.state = s; this.dispatchEvent(new Event('statechange')); }
}
class FakeReg extends EventTarget {
  active: FakeWorker | null = null;
  waiting: FakeWorker | null = null;
  installing: FakeWorker | null = null;
  update = vi.fn(async () => {});
}
const tick = () => new Promise((r) => setTimeout(r, 0));

function setup(reg: FakeReg) {
  const reload = vi.fn();
  const container = Object.assign(new EventTarget(), {
    controller: reg.active,
    register: vi.fn(async () => reg),
  });
  const u = new Updater({
    container: container as unknown as Container, url: '/sw.js', scope: '/', reload, checkTimeoutMs: 20, switchTimeoutMs: 20,
  });
  return { u, reload, container };
}
const savedReg = () => Object.assign(new FakeReg(), { active: new FakeWorker('activated') });

describe('Updater', () => {
  it('reports the first save, then ready', async () => {
    const reg = new FakeReg();
    const w = (reg.installing = new FakeWorker('installing'));
    const { u, reload } = setup(reg);
    await u.start();
    expect(u.state).toEqual({ saved: false, phase: 'saving' });
    w.to('installed');
    await tick();
    expect(u.state).toEqual({ saved: true, phase: 'idle' });
    expect(reload).not.toHaveBeenCalled();
  });

  it('says so when the first save breaks off', async () => {
    const reg = new FakeReg();
    const w = (reg.installing = new FakeWorker('installing'));
    const { u } = setup(reg);
    await u.start();
    w.to('redundant');
    await tick();
    expect(u.state).toEqual({ saved: false, phase: 'failed' });
  });

  it('never reloads by itself when a new version arrives', async () => {
    const reg = savedReg();
    const { u, reload } = setup(reg);
    await u.start();
    const w = (reg.installing = new FakeWorker('installing'));
    reg.dispatchEvent(new Event('updatefound'));
    reg.waiting = w;
    reg.installing = null;
    w.to('installed');
    await tick();
    expect(u.state.phase).toBe('waiting');
    expect(reload).not.toHaveBeenCalled();
    await u.loadLatest();
    expect(w.postMessage).toHaveBeenCalledWith({ type: 'SKIP_WAITING' });
    expect(reload).toHaveBeenCalledTimes(1);
  });

  it('still offers the new version when it took over without waiting', async () => {
    const reg = savedReg();
    const { u, reload } = setup(reg);
    await u.start();
    const w = (reg.installing = new FakeWorker('installing'));
    reg.dispatchEvent(new Event('updatefound'));
    reg.installing = null;
    reg.active = w;
    w.to('activated');
    await tick();
    expect(u.state.phase).toBe('waiting');
    await u.loadLatest();
    expect(reload).toHaveBeenCalledTimes(1);
  });

  it('finds, downloads and loads a new version in one tap', async () => {
    const reg = savedReg();
    const w = new FakeWorker('installing');
    reg.update.mockImplementation(async () => { reg.installing = w; reg.dispatchEvent(new Event('updatefound')); });
    const { u, reload } = setup(reg);
    await u.start();
    const done = u.loadLatest();
    await tick();
    expect(u.state.phase).toBe('downloading');
    w.to('installed');
    await done;
    expect(reload).toHaveBeenCalledTimes(1);
  });

  it('does not reload under a shift that started during the download', async () => {
    const reg = savedReg();
    const w = new FakeWorker('installing');
    reg.update.mockImplementation(async () => { reg.installing = w; });
    const { u, reload } = setup(reg);
    await u.start();
    const done = u.loadLatest(() => false);
    await tick();
    w.to('installed');
    await done;
    expect(u.state.phase).toBe('waiting');
    expect(reload).not.toHaveBeenCalled();
  });

  it('keeps the saved game when a download breaks off', async () => {
    const reg = savedReg();
    const w = new FakeWorker('installing');
    reg.update.mockImplementation(async () => { reg.installing = w; });
    const { u, reload } = setup(reg);
    await u.start();
    const done = u.loadLatest();
    await tick();
    w.to('redundant');
    await done;
    expect(u.state).toEqual({ saved: true, phase: 'failed' });
    expect(reload).not.toHaveBeenCalled();
  });

  it('handles nothing new, no signal and a silent server', async () => {
    const reg = savedReg();
    const { u, reload } = setup(reg);
    await u.start();
    await u.loadLatest();
    expect(u.state.phase).toBe('latest');
    reg.update.mockRejectedValueOnce(new TypeError('offline'));
    await u.loadLatest();
    expect(u.state).toEqual({ saved: true, phase: 'unreachable' });
    reg.update.mockReturnValueOnce(new Promise(() => {}));
    await u.loadLatest();
    expect(u.state.phase).toBe('unreachable');
    expect(reload).not.toHaveBeenCalled();
  });

  it('offers a reload when another tab switched versions', async () => {
    const { u, reload, container } = setup(savedReg());
    await u.start();
    container.dispatchEvent(new Event('controllerchange'));
    expect(u.state.phase).toBe('waiting');
    await u.loadLatest();
    expect(reload).toHaveBeenCalledTimes(1);
  });
});

describe('wording', () => {
  it('only promises offline play once the game is saved', () => {
    expect(updateStatus({ saved: true, phase: 'idle' }, 'v')).toContain('Ready to play offline');
    expect(updateStatus({ saved: false, phase: 'idle' }, 'v')).not.toContain('offline');
  });
  it('names a version by its date', () => {
    expect(versionName('2026-12-27T18:05:00')).toMatch(/27 Dec.*18:05/);
    expect(versionName('')).toBe('dev');
  });
});
