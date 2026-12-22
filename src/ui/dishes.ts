// Which drawing comes out of the kitchen for an order, picked from the order's
// words (English or French). A weird tier-3 dish is still the dish that was
// typed, with its odd ingredient peeking out (garnish) and its odd preparation
// changing how it looks or behaves (twist): haunted octopus waffles are
// waffles with a tentacle and a small ghost.
import type { Order } from '../core/types';
import { normalizeText } from '../core/text';
import { FR_ADJECTIVE_PAIRS } from '../core/vocabularyFr';
import type { DishKind } from './dishArt';
import type { GarnishKind, TwistKind } from './dishTwists';

export type Serving =
  | { kind: 'dish'; dish: DishKind }
  | { kind: 'weird'; dish: DishKind; garnish?: GarnishKind; twist?: TwistKind };

/** Names checked before single words ("sloppy joe" is a burger, "cup of joe" a coffee). */
const PHRASES: ReadonlyArray<readonly [string, DishKind]> = [
  ['blt', 'sandwich'], ['reuben', 'sandwich'], ['cheesesteak', 'sandwich'], ['oatmeal', 'rice'],
  ['sunny side', 'eggs'], ['roast beef', 'steak'], ['mixed grill', 'steak'], ['liver and', 'steak'],
  ['kielbasa and', 'sausages'], ['turkey and', 'chicken'], ['turkey dinner', 'chicken'], ['quesadilla', 'taco'],
  ['frito pie', 'bowl'], ['tea two', 'tea'], ['xl shake', 'shake'], ['jello lime', 'flan'], ['frozen yogurt', 'cone'],
  ['beer float', 'shake'], ['sloppy joe', 'burger'], ['hot dog', 'hotdog'], ['chili dog', 'hotdog'],
  ['corn dog', 'hotdog'], ['foot long', 'hotdog'], ['fish and chips', 'fish'], ['shrimp basket', 'shrimp'],
  ['crab cakes', 'crab'], ['fried clams', 'shellfish'], ['chicken fried steak', 'steak'], ['chicken and waffles', 'chicken'],
  ['steak and eggs', 'steak'], ['meat loaf', 'dinner'], ['box lunch', 'sandwich'], ['mystery meat', 'dinner'],
  ['chicken pot pie', 'pie'], ['jelly donut', 'donut'], ['jelly roll', 'cake'], ['hash browns', 'fries'],
  ['home fries', 'fries'], ['onion rings', 'fries'], ['tater tots', 'fries'], ['mashed potatoes', 'dinner'],
  ['english muffin', 'toast'], ['grilled cheese', 'sandwich'], ['jack cheese', 'cheese'], ['po boy', 'sandwich'],
  ['french dip', 'sandwich'], ['monte cristo', 'sandwich'], ['swiss on rye', 'sandwich'], ['ham on rye', 'sandwich'],
  ['liverwurst on rye', 'sandwich'], ['macaroni and cheese', 'casserole'], ['mac and cheese', 'casserole'], ['baked ziti', 'casserole'],
  ['noodle soup', 'broth'], ['onion soup', 'broth'], ['barley soup', 'stew'], ['pea soup', 'peaSoup'], ['vegetable soup', 'peaSoup'], ['baked beans', 'stew'], ['chili con carne', 'bowl'], ['green beans', 'greens'],
  ['creamed spinach', 'greens'], ['collard greens', 'greens'], ['chicken parmesan', 'chicken'], ['chicken kiev', 'chicken'],
  ['stuffed peppers', 'greens'], ['cabbage rolls', 'greens'], ['chipped beef', 'toast'], ['biscuits and gravy', 'muffin'],
  ['soft boiled', 'eggcup'], ['two egg', 'eggs'], ['cinnamon roll', 'donut'], ['hot fudge sundae', 'sundae'],
  ['hot fudge brownie', 'cookie'], ['ice cream', 'cone'], ['butter pecan', 'cone'], ['rocky road', 'cone'],
  ['pickle spear', 'salad'], ['baked alaska', 'sundae'], ['banana split', 'sundae'], ['egg cream', 'shake'],
  ['root beer', 'soda'], ['birch beer', 'soda'], ['ginger ale', 'soda'], ['cream soda', 'soda'],
  ['iced tea', 'tea'], ['sweet tea', 'tea'], ['hot cocoa', 'coffee'], ['hot chocolate', 'coffee'],
  ['cup of joe', 'coffee'], ['coffee cream', 'coffee'], ['coffee with cream', 'coffee'], ['lemon meringue', 'pie'],
  ['whipped cream', 'cupcake'], ['blue plate', 'dinner'], ['hold the onions', 'sundae'], ['no meal', 'dinner'],
  ['extra syrup', 'waffle'], ['no crackers', 'chowder'], ['no peppers', 'eggs'], ['no grapes', 'salad'],
  ['buttered peas', 'greens'], ['fried okra', 'greens'], ['eggs over easy', 'eggs'],
];

const WORDS: Readonly<Partial<Record<DishKind, string>>> = {
  burger: 'burger burgers patty slider sliders',
  hotdog: 'frank wiener brats bratwurst',
  pizza: 'pizza calzone bruschetta pizzelle',
  taco: 'taco tacos nachos fajitas quesadilla enchiladas',
  burrito: 'burrito wrap wraps roulade roll rolls',
  steak: 'steak brisket chops cutlet pork lamb veal liver oxtail ribs roast sizzler jerky ham stroganoff',
  chicken: 'chicken nuggets wings tenders quail turkey fricassee',
  fish: 'tuna trout cod kipper lox fish catfish salmon caviar',
  crab: 'crab',
  shrimp: 'shrimp scampi squid',
  shellfish: 'clams oysters mussels',
  sausages: 'sausage kielbasa salami links scrapple bologna',
  fries: 'fries rings tots chips potato okra kettlecorn snacks sticks',
  eggs: 'egg eggs bacon hash omelet omelette benedict rancheros scrambled easy breakfast',
  stack: 'pancake pancakes flapjacks crepe crepes blintzes syrup',
  waffle: 'waffle waffles',
  toast: 'toast butter croutons rye bread slices',
  croissant: 'eclair eclairs strudel turnovers empanadas pastry',
  loaf: 'loaves loaf brittle jumble',
  donut: 'donut donuts bagel zeppole',
  pretzel: 'pretzel pretzels knish knishes crackers',
  muffin: 'muffin muffins scone biscuit biscuits bran brioche kolache popover',
  cupcake: 'cupcake cupcakes icing frosting topping sprinkle jimmies whip confection',
  cookie: 'cookie cookies brownie brownies pecans almonds squares fudge taffy pieces',
  cake: 'cake cheesecake shortcake fruitcake trifle kugel buckle',
  pie: 'pie pies cobbler crumble quiche quiches tart meringue',
  bowl: 'soup chili bisque bisques sauce',
  peaSoup: 'pot potion concoction slurry',
  chowder: 'chowder grits velouté froth tapioca yogurt',
  curry: 'curry vindaloo',
  stew: 'gumbo stew beans goulash goulashes hotpot gravy jambalaya kraut',
  broth: 'broth pozole brine',
  rice: 'rice risotto jollof kasha oatmeal porridge cereal granola bran mush mash kedgeree',
  salad: 'salad slaw kale spinach greens veggies pickles relish chives cloves salmagundi medley mix mixed bouquet selection',
  greens: 'corn carrots peas yams squash zucchini onions vegetables olives peppers tomatoes cabbage jicama',
  pasta: 'spaghetti ziti macaroni meatball meatballs noodle',
  casserole: 'lasagna casserole soufflé fondue stuffing filling cuisine banquet hash platter mince terrine',
  dumplings: 'dumplings dumpling ravioli pierogi croquettes fritters pakoras kofta',
  sushi: 'sushi kimchi',
  skewers: 'kebab kebabs kabobs skewers brochettes',
  sandwich: 'sandwich club sub hoagie blt cheesesteak pastrami panini liverwurst reuben melt melts croque jambon',
  cheese: 'cheese chevre brie',
  eggcup: 'boiled',
  dinner: 'dinner loaf plate special portion',
  fruit: 'cherry peach banana kiwi melon berries figs prunes raisins apricot quince kumquat lemon lime compote fruit',
  flan: 'pudding custard flan jello aspic jelly brulee mousse gelatin',
  jar: 'jam honey preserves',
  bottle: 'ketchup mustard mayo vinegar dip jus',
  sundae: 'sundae sundaes split parfait sorbet sherbet jubilee melba mode vanilla cream yogurt',
  cone: 'cone',
  popsicle: 'popsicle popsicles',
  shake: 'malt malts shake shakes float floats smoothie smoothies frappe milkshake eggnog',
  soda: 'soda sodas cola colas coke crush cooler tonic fizz seltzer rickey phosphate pepper julep juleps',
  juice: 'juice juices lemonade punch cider oj pulp',
  milk: 'milk kefir',
  tea: 'tea ginger',
  coffee: 'coffee coffees cocoa java joe mocha latte espresso decaf sugars',
};

// French names the dish first ("tarte aux pommes"), so French orders are read left to right.
const PHRASES_FR: ReadonlyArray<readonly [string, DishKind]> = [
  ['peche melba', 'sundae'],
  ['cafe liegeois', 'sundae'], ['chocolat liegeois', 'sundae'], ['the glace', 'tea'], ['jambon beurre', 'sandwich'],
  ['hot dog', 'hotdog'], ['double cheese', 'burger'], ['pain au chocolat', 'croissant'], ['pain aux raisins', 'donut'],
  ['pain perdu', 'toast'], ['pain de mie', 'toast'], ['petits pois', 'greens'], ['fromage blanc', 'chowder'], ['veloute de potiron', 'curry'], ['soupe de legumes', 'peaSoup'], ['soupe au pistou', 'peaSoup'],
  ['orange pressee', 'juice'], ['citron presse', 'juice'], ['poire belle', 'sundae'], ['chocolat chaud', 'coffee'],
  ['chocolat viennois', 'coffee'], ['eau gazeuse', 'soda'], ['plat du jour', 'dinner'], ['banana split', 'sundae'],
  ['dame blanche', 'sundae'], ['creme brulee', 'flan'], ['ile flottante', 'flan'], ['cote de boeuf', 'steak'],
  ['salade de fruits', 'fruit'], ['oeufs au plat', 'eggs'], ['oeuf mayonnaise', 'eggs'], ['bagel saumon', 'sandwich'],
  ['kouign', 'cake'], ['paris brest', 'donut'], ['riz au lait', 'flan'], ['gateau de riz', 'flan'],
  ['saucisse puree', 'sausages'], ['pommes sautees', 'fries'], ['steak hache', 'steak'], ['kebab frites', 'sandwich'],
  ['p tit noir', 'coffee'], ['coupe colonel', 'sundae'], ['lait fraise', 'shake'], ['lait grenadine', 'shake'],
  ['poulet frites', 'chicken'], ['poulet roti', 'chicken'], ['eclair', 'croissant'], ['quatre quarts', 'cake'],
  ['du kimchi', 'sushi'], ['creme caramel', 'flan'],
];

const WORDS_FR: Readonly<Partial<Record<DishKind, string>>> = {
  burger: 'burger burgers hamburger hamburgers cheeseburger',
  hotdog: 'hotdog',
  pizza: 'pizza calzone',
  taco: 'tacos nachos quesadilla fajitas',
  burrito: 'wrap wraps burrito burritos',
  steak: 'steak bavette veau porc agneau boeuf rôti ragoût daube jarret côte côtes navarin blanquette lapin entrecôte',
  chicken: 'poulet dinde canard nuggets ailes fricassée',
  fish: 'truite saumon thon sardine morue hareng poisson filet pavé brandade sole',
  crab: 'crabe homard',
  shrimp: 'crevette calamar',
  shellfish: 'moules huîtres',
  sausages: 'saucisse saucisses merguez boudin andouillette choucroute',
  fries: 'frites chips',
  eggs: 'oeufs omelette bacon jambon',
  eggcup: 'oeuf',
  stack: 'crêpe crêpes pancake pancakes galette',
  waffle: 'gaufre gaufres',
  toast: 'toast toasts tartine tartines beurre',
  loaf: 'pain baguette brioche brioches pâté kouglof terrine rillettes',
  croissant: 'croissant croissants chausson feuilleté friand éclair éclairs',
  donut: 'beignet beignets donut donuts bagel paris',
  pretzel: 'bretzel',
  muffin: 'muffin muffins scone madeleine madeleines cannelé financier',
  cupcake: 'cupcake cupcakes meringue chantilly chou chouquettes profiteroles',
  cookie: 'cookie cookies biscuit biscuits sablé macaron macarons brownie brownies nougat praline réglisse guimauve caramel noix noisette amande pistache vanille chocolats',
  cake: 'gâteau cake fondant moelleux kouign baba bûche charlotte far',
  pie: 'tarte tartes tartelettes clafoutis crumble quiche tourte',
  bowl: 'soupe bisque chili',
  peaSoup: 'potage',
  chowder: 'velouté yaourt fromage',
  curry: 'curry',
  stew: 'lentilles potée',
  broth: 'bouillon consommé',
  rice: 'bol riz céréales muesli granola couscous paella risotto',
  salad: 'salade crudités pickles cornichon câpres persil thym radis',
  greens: 'carottes poireau épinards haricots pois petits maïs navet oignon olive courgette potiron champignon champignons ratatouille céleri jardinière julienne légumes',
  pasta: 'pâtes nouilles spaghetti wok',
  casserole: 'gratin lasagnes tartiflette hachis cassoulet tajine fondue raclette soufflé purée',
  dumplings: 'raviolis quenelle quenelles croquettes boulettes zakouski zakouskis',
  sushi: 'sushi sushis makis',
  skewers: 'kebab brochettes yakitori yakitoris',
  sandwich: 'sandwich sandwichs club panini croque blt',
  cheese: 'brie comté gruyère chèvre cheddar',
  dinner: 'plat menu assiette spécial',
  fruit: 'pomme poire pêche prune cerise fraise framboise myrtille banane ananas citron orange melon kiwi kaki figue abricot raisin datte coing kumquat quetsche yuzu compote',
  flan: 'flan crème mousse île gelée',
  jar: 'confiture miel coulis',
  bottle: 'moutarde ketchup mayo vinaigre sel poivre sucre cannelle safran paprika wasabi zeste',
  sundae: 'coupe sundae melba colonel parfait glaces',
  cone: 'glace sorbet',
  popsicle: 'sucettes granité',
  shake: 'milkshake milkshakes smoothie',
  soda: 'soda sodas cola coca limonade diabolo eau bière',
  juice: 'jus orangeade sirop nectar grenadine menthe',
  milk: 'lait kéfir',
  tea: 'thé tisane infusion',
  coffee: 'café cafés chocolat expresso grand allongé',
};

/** What peeks out of a weird dish, by its ingredient. */
const GARNISH_WORDS: Readonly<Partial<Record<GarnishKind, string>>> = {
  tentacle: 'octopus squid kraken jellyfish',
  fishtail: 'anchovy eel herring trout kipper lox penguin',
  claw: 'lobster aquarium',
  cactus: 'cactus tequila thistle',
  unicorn: 'unicorn',
  bull: 'ox yak zebu oxtail',
  ears: 'fox squirrel lynx beaver sloth mammoth jackalope venison sasquatch kidney gizzard',
  greyEars: 'koala mouse guinea sphinx',
  stripes: 'zebra',
  bird: 'quail phoenix vulture buzzard raven grouse starling gosling',
  snake: 'python viper lizard',
  mushroom: 'mushroom truffle',
  leaves: 'kelp seaweed kale lavender dandelion leek cabbage broccoli kudzu clover chives thyme spice jasmine juniper violet celery brussels bramble myrtle quinoa flax ginger maple vegetable tofu avocado cucumber pickle zucchini okra nutmeg myrrh',
  root: 'turnip radish beet jicama parsnip garlic onion yam kohlrabi kimchi',
  chili: 'jalapeño wasabi chorizo volcano tomato eggplant ketchup saffron mustard',
  citrus: 'quince yuzu mango kumquat lemon papaya pumpkin squash kiwi kiwano loquat guava juice vinegar',
  berries: 'xigua dragonfruit huckleberry lychee rhubarb watermelon jujube fruit fig durian jackfruit olive jelly jam',
  nuts: 'walnut cashew hazelnut peanut',
  candy: 'bubblegum caramel licorice marshmallow vanilla jellybean icing pudding velvet',
  star: 'meteor moonbeam stardust wizard',
  cloud: 'blizzard ozone thunder cloud iceberg',
  flask: 'potion lotion wax',
  gem: 'onyx topaz quartz',
  wing: 'moth mosquito',
  cheese: 'mozzarella queso brie',
};
const GARNISH_WORDS_FR: Readonly<Partial<Record<GarnishKind, string>>> = {
  tentacle: 'poulpe pieuvre calamar',
  fishtail: 'hareng sardine morue requin pingouin',
  claw: 'homard crabe crevette',
  cactus: 'cactus',
  unicorn: 'licorne',
  bull: 'zébu yack bison',
  ears: 'chevreuil chameau kangourou sanglier mammouth wapiti girafe lynx sorcière lutin gnome farfadet',
  greyEars: 'koala hérisson',
  stripes: 'zèbre',
  bird: 'caille pélican pigeon hibou phénix',
  snake: 'dragon dinosaure',
  mushroom: 'champignon truffe',
  leaves: 'varech brocoli chou pissenlit lavande poireau fenouil céleri cresson persil ciboulette thym sauge menthe basilic genièvre jasmin jacinthe violette tournesol tofu quinoa cornichon courgette gombo',
  root: 'navet radis betterave panais gingembre curcuma patate',
  chili: 'jalapeño piment poivron paprika wasabi safran tomate moutarde',
  citrus: 'coing kumquat yuzu mangue citron papaye potiron kiwi kaki zeste jacquier vinaigre',
  berries: 'myrtille litchi rhubarbe pastèque quetsche figue datte prune pruneau pomme poire jujube',
  nuts: 'noix noisette cacahuète muscade pistache cumin',
  candy: 'caramel réglisse vanille guimauve bonbon chocolat nougat praline',
  star: 'météore comète robot martien',
  cloud: 'nuage tonnerre',
  flask: 'kéfir yaourt vampire',
};

/** What a weird dish does, by its preparation. Plain ones ("baked") do nothing. */
const TWIST_WORDS: Readonly<Partial<Record<TwistKind, string>>> = {
  eyes: 'jittery sentient nervous sneaky panicked perplexed puzzled sulking vexed excited emotional cautious ambitious thinking squinting sobbing singing shouting grumbling humorous lethargic pathetic yodeling whistling evil devious vocal taxidermied bribed ruined muzzled relaxed exotic famous',
  ghost: 'haunted hypnotized mummified zombified vampiric mysterious ominous brooding gothic enchanted extinct celestial mythic jinxed ancient fictional kooky',
  sparkle: 'candied frosted glazed sugared shimmering sparkling polished varnished lacquered dazzling glitzy jazzy jeweled groovy fabulous gorgeous sensational fizzy waxed zesty foamy magnetized vivid ceramic',
  flame: 'curried sizzling blazing volcanic spicy spiced fierce exploding turbocharged seared deviled crackling',
  icicles: 'iced frozen icy',
  float: 'levitating orbiting juggled jumping bouncing kicking stormy steamy steamed',
  wobble: 'jellied quivering rubbery vibrating wobbly trembling twisted gummy flexible slimy jolly jaunty zigzag frizzy breathing motionless liquid squished',
  glow: 'pickled fermented irradiated radioactive quantum nauseous queasy',
  burnt: 'smoked charred blackened scorched toasted roasted',
  gold: 'gilded kingly bronzed luxurious lavish bronze brassy antique vintage certified',
  giant: 'oversized jumbo enormous stuffed conquered',
  invisible: 'translucent invisible xeroxed',
};
/** Masculine; feminine and plural forms are added from the vocabulary. */
const TWIST_WORDS_FR: Readonly<Partial<Record<TwistKind, string>>> = {
  eyes: 'nerveux paniqué conscient jaloux endormi bavard timide grincheux fâché vexé perplexe ému excité blasé sifflant chantant couinant kidnappé taxidermisé extraterrestre joyeux wagnérien poilu velu',
  ghost: 'hanté hypnotisé momifié mystérieux maudit enchanté gothique maléfique vampirique zombifié ensorcelé céleste lunaire',
  sparkle: 'confit caramélisé sucré scintillant pétillant verni ciré exquis zesté jazzifié psychédélique galactique cosmique magnétique mousseux gazeux',
  flame: 'flambé épicé pimenté explosif volcanique électrique',
  icicles: 'glacé gelé',
  float: 'lévitant bondissant jongleur vaporeux',
  wobble: 'gélatineux tremblotant caoutchouteux vibrant tordu dansant moelleux fondant frisé',
  glow: 'fermenté radioactif quantique atomique toxique fluorescent mariné',
  burnt: 'fumé grillé brûlé carbonisé rôti braisé frit',
  gold: 'doré luxueux argenté gratiné',
  giant: 'géant quintuple farci',
  invisible: 'translucide pixelisé',
};

const FEMININE = new Map(FR_ADJECTIVE_PAIRS);

/** Turn a kind → words table round, accents stripped; `forms` lists every spelling of a word. */
function byWord<K extends string>(table: Readonly<Partial<Record<K, string>>>, forms: (w: string) => string[] = (w) => [w]): Map<string, K> {
  const map = new Map<string, K>();
  for (const [kind, words] of Object.entries(table) as [K, string][]) {
    for (const w of words.split(' ')) for (const form of forms(w)) map.set(normalizeText(form), kind);
  }
  return map;
}
const agreed = (m: string) => {
  const f = FEMININE.get(m) ?? m;
  return [m, f, `${m}s`, `${f}s`];
};
const LOOKUP = {
  en: { phrases: PHRASES, dish: byWord(WORDS), garnish: byWord(GARNISH_WORDS), twist: byWord(TWIST_WORDS) },
  fr: { phrases: PHRASES_FR, dish: byWord(WORDS_FR), garnish: byWord(GARNISH_WORDS_FR), twist: byWord(TWIST_WORDS_FR, agreed) },
};

/** Order words, lowercased with accents and punctuation stripped. */
function plainWords(order: Pick<Order, 'text'>): string[] {
  return normalizeText(order.text).replace(/[^a-z ]/g, ' ').split(/\s+/).filter(Boolean);
}

export function servingFor(order: Pick<Order, 'text' | 'tier' | 'exact' | 'lang'>): Serving {
  const words = plainWords(order);
  const fr = order.lang === 'fr';
  const table = LOOKUP[fr ? 'fr' : 'en'];
  if (order.tier === 3 && !order.exact && words.length > 1) {
    // "jittery pickle tacos", "tacos de cornichon nerveux": the dish is at one end, the oddities are the rest.
    const name = fr ? words[0] : words[words.length - 1];
    const rest = fr ? words.slice(1) : words.slice(0, -1);
    const find = <K>(map: Map<string, K>) => rest.map((w) => map.get(w)).find((k) => k !== undefined);
    const twist = find(table.twist);
    // An ingredient nobody has drawn gets a cocktail umbrella, unless the dish already does something odd.
    return { kind: 'weird', dish: table.dish.get(name) ?? 'casserole', garnish: find(table.garnish) ?? (twist ? undefined : 'umbrella'), twist };
  }
  const text = words.join(' ');
  for (const [phrase, dish] of table.phrases) if (text.includes(phrase)) return { kind: 'dish', dish };
  // English usually names the dish last ("apple pie", "root beer float"), so read from the end.
  for (const w of fr ? words : [...words].reverse()) {
    const dish = table.dish.get(w);
    if (dish) return { kind: 'dish', dish };
  }
  return { kind: 'dish', dish: 'dinner' };
}
