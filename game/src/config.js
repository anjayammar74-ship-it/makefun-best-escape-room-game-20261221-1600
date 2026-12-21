// SUPPER AT LOW TIDE — every authored unit of the room lives in these tables:
// the hotspots you can examine, the things you can carry, the clues written
// in plain sight, the recipe steps, the three locks and the dial symbols.
// CONTENT_TOTAL at the bottom counts them from the tables themselves, so the
// number on the title screen and in the README is the game's own arithmetic.

export const VIEW = { width: 1280, height: 720 };
export const TIDE_SECONDS = 480; // eight minutes before the pantry floods
export const KEYPAD_CODE = '0617'; // the wall clock stopped when the light went out
export const DIAL_ORDER = ['wave', 'gull', 'star']; // read off the spice jars, left to right
export const DIAL_SYMBOLS = ['wave', 'gull', 'star', 'moon', 'shell', 'anchor'];

// One room, one frame. Rects are in canvas pixels; `label` is the hover name.
export const HOTSPOTS = [
  { id: 'window', label: 'Arched window — the tide', x: 64, y: 92, w: 196, h: 252 },
  { id: 'plant', label: 'Mint on the sill', x: 196, y: 300, w: 64, h: 52 },
  { id: 'clock', label: 'Wall clock, stopped', x: 292, y: 80, w: 92, h: 92 },
  { id: 'chart', label: 'Tide chart', x: 408, y: 88, w: 156, h: 118 },
  { id: 'calendar', label: 'Calendar', x: 584, y: 88, w: 78, h: 100 },
  { id: 'recipe', label: 'Recipe card, pinned', x: 680, y: 92, w: 118, h: 132 },
  { id: 'hatch', label: 'Serving hatch — ring for the keeper', x: 824, y: 104, w: 168, h: 156 },
  { id: 'door', label: 'Pantry door — three locks', x: 1046, y: 78, w: 196, h: 486 },
  { id: 'padlock', label: 'Lock 1: brass padlock', x: 1062, y: 316, w: 64, h: 84 },
  { id: 'keypad', label: 'Lock 2: keypad, cover screwed shut', x: 1150, y: 196, w: 76, h: 108 },
  { id: 'dial', label: 'Lock 3: symbol dial, crank missing', x: 1140, y: 404, w: 88, h: 88 },
  { id: 'fridge', label: 'Icebox fridge', x: 56, y: 372, w: 138, h: 208 },
  { id: 'stove', label: 'Coal stove', x: 228, y: 404, w: 204, h: 176 },
  { id: 'pot', label: 'Soup pot', x: 252, y: 356, w: 84, h: 58 },
  { id: 'pan', label: 'Frying pan', x: 348, y: 368, w: 84, h: 46 },
  { id: 'pans', label: 'Hanging pans', x: 238, y: 252, w: 150, h: 92 },
  { id: 'scuttle', label: 'Coal scuttle', x: 436, y: 492, w: 74, h: 88 },
  { id: 'shelf', label: 'Spice shelf — six labelled jars', x: 414, y: 238, w: 316, h: 78 },
  { id: 'sink', label: 'Sink and draining board', x: 532, y: 428, w: 176, h: 152 },
  { id: 'table', label: 'Kitchen table', x: 548, y: 330, w: 236, h: 92 },
  { id: 'jug', label: 'Glass jug', x: 716, y: 300, w: 56, h: 66 },
  { id: 'drawers', label: 'Drawer unit', x: 736, y: 436, w: 176, h: 144 },
  { id: 'basket', label: 'Vegetable basket', x: 862, y: 486, w: 112, h: 94 },
  { id: 'cat', label: 'Mackerel, the keeper’s cat', x: 930, y: 548, w: 104, h: 52 },
  { id: 'radio', label: 'Wireless set', x: 800, y: 292, w: 84, h: 62 },
  { id: 'tin', label: 'First-aid tin', x: 1012, y: 300, w: 34, h: 64 },
  { id: 'hooks', label: 'Coat hooks', x: 1000, y: 128, w: 44, h: 120 },
  { id: 'lamp', label: 'Hanging lamp', x: 780, y: 56, w: 52, h: 80 },
];

// Things that can sit in the inventory bar. `hue` paints the little icon.
export const ITEMS = {
  tomato: { name: 'Tomato', hue: '#d64533' },
  onion: { name: 'Onion', hue: '#c9a86a' },
  stock: { name: 'Stock cube', hue: '#8a6d3b' },
  matches: { name: 'Matches', hue: '#e0a458' },
  butter: { name: 'Butter', hue: '#f2d06b' },
  eggs: { name: 'Three eggs', hue: '#f4ead2' },
  cheese: { name: 'Cheese wedge', hue: '#f0b429' },
  milk: { name: 'Milk bottle', hue: '#eef3f6' },
  lemon: { name: 'Lemon', hue: '#f5d90a' },
  sugar: { name: 'Sugar jar', hue: '#ffffff' },
  mint: { name: 'Mint sprig', hue: '#3f9e4d' },
  bread: { name: 'Bread roll', hue: '#c98d4e' },
  spoon: { name: 'Wooden spoon', hue: '#a9743f' },
  brasskey: { name: 'Brass key', hue: '#d9a441' },
  screwdriver: { name: 'Screwdriver', hue: '#b03a2e' },
  crank: { name: 'Crank handle', hue: '#7d8590' },
};

// Where each ingredient waits to be found.
export const ITEM_HOME = {
  tomato: 'fridge', butter: 'fridge', eggs: 'fridge', cheese: 'fridge', milk: 'fridge',
  onion: 'basket', lemon: 'basket', bread: 'basket',
  stock: 'drawers', matches: 'drawers', spoon: 'drawers',
  sugar: 'shelf', mint: 'plant',
};

// Written clues, all hidden in plain sight around the one room.
export const CLUES = {
  hatchNote: 'Keeper’s note on the hatch: “Door’s swollen shut and the tide’s coming. Feed me through the hatch — three courses, in order — and I’ll pass back what each lock wants. — E.”',
  clock: 'The clock stopped at 6:17, the minute the light went out. Its hands have not moved since.',
  chart: 'Tide chart: low water 05:40, high water 11:58. In the margin, in pencil: “dial = the jars, left to right.”',
  calendar: 'Calendar: 23 December circled three times. “Supper first. Then Christmas.”',
  jars: 'Six spice jars, labelled with painted symbols: WAVE, GULL, STAR, MOON, SHELL, ANCHOR — in that order.',
  fridgeList: 'Shopping list on the icebox: “tomatoes, eggs, cheese, milk, butter — and mind the cat.”',
  drawerNote: 'Drawer note: “Stock cubes under the tea towels. Matches too. Don’t burn the soup again. — E.”',
  radio: 'Wireless: “…gale easing by morning. High tide at the lighthouse steps within the hour. Residents are advised to finish supper promptly…”',
  collar: 'Mackerel’s collar tag: “I am not a lock. I am a cat. The keeper feeds me first, always.”',
  tin: 'First-aid tin: plasters, a button, and a very stern note about hot pans.',
};

// The three courses, in the order the keeper demands them. Each step is a
// real action in the room; finishing a course earns the next lock’s tool.
export const COURSES = [
  {
    id: 'soup', name: 'Course 1 — Tomato soup', vessel: 'pot', earn: 'brasskey',
    earnLine: 'The hatch slides back: a brass key on the empty tray. “Padlock first,” calls the keeper.',
    needs: ['tomato', 'onion', 'stock'],
    steps: ['Light the stove with the matches', 'Tomato, onion and stock cube into the pot', 'Stir the soup three times', 'Serve the soup through the hatch'],
  },
  {
    id: 'omelette', name: 'Course 2 — Cheese omelette', vessel: 'pan', earn: 'screwdriver',
    earnLine: 'Back comes a screwdriver, still warm. “Keypad cover. Mind the screws.”',
    needs: ['butter', 'eggs', 'cheese'],
    steps: ['Butter into the hot pan', 'Eggs, then cheese, into the pan', 'Flip the omelette twice', 'Serve the omelette through the hatch'],
  },
  {
    id: 'posset', name: 'Course 3 — Lemon posset', vessel: 'jug', earn: 'crank',
    earnLine: 'The tray returns a crank handle. “Dial next. The jars know the order.”',
    needs: ['lemon', 'milk', 'sugar', 'mint'],
    steps: ['Lemon, milk, sugar and mint into the jug', 'Whisk the posset three times', 'Chill the jug in the icebox', 'Serve the posset through the hatch'],
  },
];

export const LOCKS = [
  { id: 'padlock', name: 'Brass padlock', wants: 'the brass key, earned by the soup' },
  { id: 'keypad', name: 'Keypad bolt', wants: 'cover off with the screwdriver, then the minute the light went out' },
  { id: 'dial', name: 'Symbol dial', wants: 'the crank, earned by the posset, turned to the jars’ order' },
];

export const HINTS = [
  'Read the recipe card and the keeper’s note on the hatch. Soup first: tomato and friends from the icebox, basket and drawers; matches light the stove.',
  'Each course served through the hatch earns a tool. Brass key → padlock. Screwdriver → keypad cover. Crank → symbol dial.',
  'Keypad code: the minute the light went out, on the stopped clock. Dial order: the first three spice-jar symbols, left to right.',
];

// Honest content count, computed from the tables above.
export const CONTENT = {
  hotspots: HOTSPOTS.length,
  items: Object.keys(ITEMS).length,
  clues: Object.keys(CLUES).length,
  recipeSteps: COURSES.reduce((n, c) => n + c.steps.length, 0),
  courses: COURSES.length,
  locks: LOCKS.length,
  dialSymbols: DIAL_SYMBOLS.length,
};
CONTENT.total = CONTENT.hotspots + CONTENT.items + CONTENT.clues
  + CONTENT.recipeSteps + CONTENT.courses + CONTENT.locks + CONTENT.dialSymbols;
