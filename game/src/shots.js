// Screenshot scenes behind ?shot=room|keypad|dial|escaped. Each one plays
// the real rules forward through world.js clicks — gathering, cooking,
// serving, unlocking — so the frame is a moment a player really reaches,
// never a mock-up.
import { clickButton, clickHotspot } from './world.js';

function take(w, home, item) {
  clickHotspot(w, home);
  clickButton(w, `take:${item}`);
  clickButton(w, 'close');
}
function use(w, item, hotspot) {
  clickHotspot(w, `item:${item}`);
  clickHotspot(w, hotspot);
}
function cookSoup(w) {
  take(w, 'fridge', 'tomato');
  take(w, 'basket', 'onion');
  take(w, 'drawers', 'matches');
  take(w, 'drawers', 'stock');
  take(w, 'drawers', 'spoon');
  use(w, 'matches', 'stove');
  use(w, 'tomato', 'pot');
  use(w, 'onion', 'pot');
  use(w, 'stock', 'pot');
}
function serveSoup(w) {
  clickHotspot(w, 'pot');
  clickHotspot(w, 'pot');
  clickHotspot(w, 'pot');
  clickHotspot(w, 'hatch'); // earns the brass key
}
function cookOmelette(w) {
  take(w, 'fridge', 'butter');
  take(w, 'fridge', 'eggs');
  take(w, 'fridge', 'cheese');
  use(w, 'butter', 'pan');
  use(w, 'eggs', 'pan');
  use(w, 'cheese', 'pan');
}
function serveOmelette(w) {
  w.needle = 0.5;
  clickHotspot(w, 'pan');
  w.needle = 0.5;
  clickHotspot(w, 'pan');
  clickHotspot(w, 'hatch'); // earns the screwdriver
}
function cookPosset(w) {
  take(w, 'basket', 'lemon');
  take(w, 'fridge', 'milk');
  take(w, 'shelf', 'sugar');
  clickHotspot(w, 'plant'); // mint
  use(w, 'lemon', 'jug');
  use(w, 'milk', 'jug');
  use(w, 'sugar', 'jug');
  use(w, 'mint', 'jug');
  clickHotspot(w, 'jug');
  clickHotspot(w, 'jug');
  clickHotspot(w, 'jug');
  clickHotspot(w, 'fridge'); // chill
  clickHotspot(w, 'hatch'); // earns the crank
}

export function stageShot(name, w) {
  w.screen = 'play';
  if (name === 'keypad') {
    cookSoup(w);
    serveSoup(w);
    use(w, 'brasskey', 'padlock');
    cookOmelette(w);
    serveOmelette(w);
    take(w, 'fridge', 'milk');
    w.timeLeft = 342;
    clickHotspot(w, 'keypad'); // screwdriver in apron: cover off, keypad up
    clickButton(w, 'digit:0');
    clickButton(w, 'digit:6');
    w.message = 'Four digits: the minute the light went out. The stopped clock says 6:17.';
    return;
  }
  if (name === 'dial') {
    cookSoup(w);
    serveSoup(w);
    use(w, 'brasskey', 'padlock');
    cookOmelette(w);
    serveOmelette(w);
    clickHotspot(w, 'keypad');
    ['0', '6', '1', '7'].forEach((d) => clickButton(w, `digit:${d}`));
    cookPosset(w);
    w.timeLeft = 228;
    clickHotspot(w, 'dial'); // crank fitted, wheels at moon-shell-anchor
    clickButton(w, 'wheel:0'); // moon -> shell
    clickButton(w, 'wheel:0'); // shell -> anchor
    clickButton(w, 'wheel:0'); // anchor -> wave ✓
    w.message = 'Wave is set. The jars read WAVE · GULL · STAR, left to right.';
    return;
  }
  if (name === 'escaped') {
    cookSoup(w);
    serveSoup(w);
    use(w, 'brasskey', 'padlock');
    cookOmelette(w);
    serveOmelette(w);
    clickHotspot(w, 'keypad');
    ['0', '6', '1', '7'].forEach((d) => clickButton(w, `digit:${d}`));
    cookPosset(w);
    clickHotspot(w, 'dial');
    // moon-shell-anchor -> wave-gull-star
    clickButton(w, 'wheel:0'); clickButton(w, 'wheel:0'); clickButton(w, 'wheel:0');
    clickButton(w, 'wheel:1'); clickButton(w, 'wheel:1'); clickButton(w, 'wheel:1');
    clickButton(w, 'wheel:2'); clickButton(w, 'wheel:2'); clickButton(w, 'wheel:2');
    take(w, 'basket', 'bread');
    use(w, 'bread', 'cat');
    w.timeLeft = 187;
    clickHotspot(w, 'door');
    return;
  }
  // room: mid-soup, inventory gathered, stove lit, steam up
  cookSoup(w);
  take(w, 'fridge', 'eggs');
  take(w, 'basket', 'lemon');
  clickHotspot(w, 'pot'); // stir 1
  clickHotspot(w, 'pot'); // stir 2
  w.timeLeft = 421;
  w.message = 'Tomato soup, nearly there — one more stir, then serve it through the hatch. The keeper is waiting.';
}
