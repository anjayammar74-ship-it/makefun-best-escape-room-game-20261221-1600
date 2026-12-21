// The room's rules, with no drawing in them: what is carried, what is
// cooking, which locks are open, and what a click on each hotspot does.
// render.js paints this state; main.js feeds it clicks and time. The same
// functions are driven headlessly by the play-test in the README, which
// walks the whole solution and checks the door opens — and that the tide
// wins if you dawdle.
import { CLUES, COURSES, DIAL_ORDER, DIAL_SYMBOLS, HINTS, ITEMS, ITEM_HOME, KEYPAD_CODE, TIDE_SECONDS } from './config.js';

export function createWorld() {
  return {
    screen: 'title', // title | play | won | lost
    timeLeft: TIDE_SECONDS,
    elapsed: 0,
    inventory: [], // item ids, in the order taken
    selected: null, // item id held ready to use
    taken: new Set(), // ingredient ids already picked up
    stoveLit: false,
    course: 0, // index into COURSES; 3 = supper done
    inVessel: [], // ingredient ids added to the current course's vessel
    stirs: 0, // stir / flip / whisk clicks on the current course
    chilled: false, // posset has set in the icebox
    dishReady: false, // current course can be served at the hatch
    served: [], // course ids served
    locks: { padlock: false, keypad: false, dial: false },
    keypadCoverOff: false,
    keypadEntry: '',
    dialAt: [3, 4, 5], // indexes into DIAL_SYMBOLS: moon, shell, anchor
    overlay: null, // {kind, title, lines, buttons:[{id,label}]} | {kind:'keypad'|'dial'}
    message: 'Locked in the lighthouse pantry. The keeper wants supper; the tide wants the room.',
    messageAt: 0,
    hintsUsed: 0,
    moves: 0,
    stars: 0, // perfect flips
    needle: 0, // omelette flip gauge, 0..1, set by tick
    catFed: false,
    log: [],
  };
}

function say(w, text, cue = 'click') {
  w.message = text;
  w.messageAt = w.elapsed;
  w.log.push(text);
  return cue;
}

function give(w, id) {
  if (!w.inventory.includes(id)) w.inventory.push(id);
}

function takeFromInventory(w, id) {
  w.inventory = w.inventory.filter((x) => x !== id);
  if (w.selected === id) w.selected = null;
}

export function currentCourse(w) {
  return w.course < COURSES.length ? COURSES[w.course] : null;
}

export function objective(w) {
  if (w.screen === 'won') return 'Out — and supper was excellent.';
  const open = Object.values(w.locks).filter(Boolean).length;
  if (open === 3) return 'All three locks are open. Click the door — out you go!';
  const c = currentCourse(w);
  if (c) {
    if (w.dishReady) return `${c.name} is ready — serve it through the hatch (click the hatch).`;
    return `${c.name}: ${c.steps[Math.min(stepIndex(w), c.steps.length - 1)]}. Locks open: ${open}/3.`;
  }
  return `Supper served. Open the remaining locks (${open}/3): padlock, keypad, symbol dial.`;
}

function stepIndex(w) {
  const c = currentCourse(w);
  if (!c) return 0;
  if (c.id === 'soup' && !w.stoveLit) return 0;
  if (w.inVessel.length < c.needs.length) return c.id === 'soup' ? 1 : c.id === 'omelette' ? (w.inVessel.length === 0 ? 0 : 1) : 0;
  if (w.stirs < (c.id === 'omelette' ? 2 : 3)) return c.id === 'posset' ? 1 : 2;
  return 3;
}

function vesselReady(w) {
  const c = currentCourse(w);
  if (!c || w.inVessel.length < c.needs.length) return false;
  if (c.id === 'soup') return w.stoveLit && w.stirs >= 3;
  if (c.id === 'omelette') return w.stoveLit && w.stirs >= 2;
  return w.stirs >= 3 && w.chilled;
}

function refreshDish(w) {
  w.dishReady = vesselReady(w);
}

// Clicking a container opens a little panel listing what is still inside.
function containerOverlay(w, home, title, extraLines = []) {
  const here = Object.keys(ITEM_HOME).filter((id) => ITEM_HOME[id] === home && !w.taken.has(id));
  const buttons = here.map((id) => ({ id: `take:${id}`, label: `Take the ${ITEMS[id].name.toLowerCase()}` }));
  buttons.push({ id: 'close', label: 'Close' });
  w.overlay = {
    kind: 'panel', title,
    lines: [...extraLines, here.length ? 'Inside:' : 'Nothing left inside that you need.'],
    buttons,
  };
}

function readOverlay(w, title, lines) {
  w.overlay = { kind: 'panel', title, lines, buttons: [{ id: 'close', label: 'Back to the room' }] };
}

// Use the selected inventory item on a hotspot. Returns a cue, or null when
// the pairing means nothing (the caller then does the plain click).
function useSelected(w, hotspot) {
  const item = w.selected;
  if (!item) return null;
  const c = currentCourse(w);

  if (item === 'matches' && (hotspot === 'stove' || hotspot === 'pot' || hotspot === 'pan')) {
    if (w.stoveLit) return say(w, 'The stove is already lit, coals glowing nicely.');
    w.stoveLit = true;
    return say(w, 'Whoomph. The coal stove catches; the pot and pan begin to tick with heat.', 'fire');
  }
  if (c && hotspot === c.vessel && c.needs.includes(item)) {
    if (c.id !== 'posset' && !w.stoveLit) return say(w, 'Cold vessel, cold supper. Light the stove first (matches, from the drawers).');
    if (w.inVessel.includes(item)) return say(w, `The ${ITEMS[item].name.toLowerCase()} is already in.`);
    w.inVessel.push(item);
    takeFromInventory(w, item);
    refreshDish(w);
    const left = c.needs.filter((n) => !w.inVessel.includes(n));
    return say(w, left.length
      ? `${ITEMS[item].name} in. Still wants: ${left.map((n) => ITEMS[n].name.toLowerCase()).join(', ')}.`
      : `${ITEMS[item].name} in — that is everything. Now ${c.id === 'omelette' ? 'flip it twice' : c.id === 'soup' ? 'stir three times' : 'whisk three times'} (click the ${c.vessel}).`, 'plop');
  }
  if (item === 'brasskey' && (hotspot === 'padlock' || hotspot === 'door')) return openPadlock(w);
  if (item === 'screwdriver' && hotspot === 'keypad') return unscrewKeypad(w);
  if (item === 'crank' && hotspot === 'dial') return openDial(w);
  if (item === 'bread' && hotspot === 'cat') {
    takeFromInventory(w, 'bread');
    w.catFed = true;
    return say(w, 'Mackerel accepts the bread roll as tribute and purrs like a small engine. (+1 morale, no locks affected.)', 'purr');
  }
  if (item === 'spoon' && c && hotspot === c.vessel) return stir(w);
  return null;
}

function openPadlock(w) {
  if (w.locks.padlock) return say(w, 'The padlock already hangs open.');
  if (!w.inventory.includes('brasskey')) return say(w, 'A stout brass padlock. The keeper holds its key — soup first, says the note.');
  w.locks.padlock = true;
  takeFromInventory(w, 'brasskey');
  return say(w, 'Click-clunk. Lock 1 of 3: the brass padlock swings open.', 'unlock');
}

function unscrewKeypad(w) {
  if (w.keypadCoverOff) { w.overlay = { kind: 'keypad' }; return say(w, 'The keypad blinks, waiting for four digits.'); }
  if (!w.inventory.includes('screwdriver')) return say(w, 'The keypad cover is screwed shut with four neat screws. A screwdriver would do it — the omelette earns one.');
  w.keypadCoverOff = true;
  w.overlay = { kind: 'keypad' };
  return say(w, 'Four screws out, cover off. The keypad blinks: four digits. When did the light go out?', 'screw');
}

function openDial(w) {
  if (w.locks.dial) return say(w, 'The symbol dial already sits at wave–gull–star, bolt drawn.');
  if (!w.inventory.includes('crank')) return say(w, 'Three symbol wheels and an empty crank socket. The posset earns the crank, says the recipe card.');
  w.overlay = { kind: 'dial' };
  return say(w, 'Crank fitted. Click a wheel to turn it; set the jars’ order, left to right.');
}

function stir(w) {
  const c = currentCourse(w);
  if (!c) return say(w, 'Nothing on the go. Supper is served; locks remain.');
  if (w.inVessel.length < c.needs.length) {
    const left = c.needs.filter((n) => !w.inVessel.includes(n));
    return say(w, `Not yet — the ${c.vessel} still wants: ${left.map((n) => ITEMS[n].name.toLowerCase()).join(', ')}. Select an ingredient below, then click the ${c.vessel}.`);
  }
  const need = c.id === 'omelette' ? 2 : 3;
  if (w.stirs >= need) {
    if (c.id === 'posset' && !w.chilled) return say(w, 'Whisked silky. Now chill the jug: click the icebox.');
    return say(w, 'It is ready. Serve it through the hatch.');
  }
  w.stirs += 1;
  let extra = '';
  if (c.id === 'omelette') {
    const perfect = w.needle > 0.42 && w.needle < 0.58;
    if (perfect) { w.stars += 1; extra = ' A perfect flip — golden side up!'; }
    else extra = ' A scruffy flip, but it holds together.';
  }
  refreshDish(w);
  const verb = c.id === 'omelette' ? 'Flip' : c.id === 'soup' ? 'Stir' : 'Whisk';
  return say(w, w.dishReady
    ? `${verb} ${w.stirs}/${need}.${extra} Done — serve it through the hatch.`
    : `${verb} ${w.stirs}/${need}.${extra}${c.id === 'posset' && w.stirs >= need ? ' Now chill the jug in the icebox.' : ''}`, 'stir');
}

function serve(w) {
  const c = currentCourse(w);
  if (!c) return say(w, '“No pudding course,” calls the keeper. “Locks, now. Tide’s at the step.”');
  if (!w.dishReady) return say(w, `You ring the hatch bell. “${c.name.split('— ')[1]} first,” calls the keeper. “In order, mind.”`);
  w.served.push(c.id);
  give(w, c.earn);
  const line = c.earnLine;
  w.course += 1;
  w.inVessel = [];
  w.stirs = 0;
  w.chilled = false;
  w.dishReady = false;
  return say(w, line, 'bell');
}

/** A click on a room hotspot (or an inventory slot, as `item:<id>`). */
export function clickHotspot(w, id) {
  if (w.screen !== 'play' || w.overlay) return 'none';
  w.moves += 1;

  if (id.startsWith('item:')) {
    const item = id.slice(5);
    w.selected = w.selected === item ? null : item;
    return say(w, w.selected ? `Holding the ${ITEMS[item].name.toLowerCase()}. Click where it belongs.` : 'Put it back in your apron pocket.');
  }

  const used = useSelected(w, id);
  if (used) return used;
  w.selected = null;

  const c = currentCourse(w);
  switch (id) {
    case 'window': return say(w, `Through the arch: grey sea climbing the lighthouse steps. About ${Math.ceil(w.timeLeft / 60)} minutes before this pantry is a paddling pool.`);
    case 'clock': return say(w, CLUES.clock);
    case 'chart': readOverlay(w, 'Tide chart', [CLUES.chart, 'High water will reach the pantry window long before 11:58. Cook fast.']); return 'paper';
    case 'calendar': return say(w, CLUES.calendar);
    case 'recipe': readOverlay(w, 'Recipe card — supper, in order', [
      ...COURSES.map((x) => `${x.name}: ${x.steps.join(' → ')}.`),
      'Margin, underlined twice: “Each course earns what the next lock wants.”',
    ]); return 'paper';
    case 'hatch': return serve(w);
    case 'door': {
      const open = Object.values(w.locks).filter(Boolean).length;
      if (open === 3) {
        w.screen = 'won';
        return say(w, 'The swollen door gives with a sigh of steam and sea air. Out — into the keeper’s grin and the last of the light.', 'win');
      }
      return say(w, `The door is held by ${3 - open} lock${open === 2 ? '' : 's'} still: ${['padlock', 'keypad', 'dial'].filter((k) => !w.locks[k]).join(', ')}. Supper earns the tools; the room holds the answers.`, 'rattle');
    }
    case 'padlock': return openPadlock(w);
    case 'keypad': return w.locks.keypad ? say(w, 'The keypad bolt is drawn; its little lamp is green.') : unscrewKeypad(w);
    case 'dial': return openDial(w);
    case 'fridge': {
      if (c && c.id === 'posset' && w.inVessel.length === c.needs.length && w.stirs >= 3 && !w.chilled) {
        w.chilled = true;
        w.timeLeft = Math.max(1, w.timeLeft - 20);
        refreshDish(w);
        return say(w, 'The jug chills in the icebox while the tide ticks twenty seconds closer. It sets, glossy and trembling. Serve it!', 'chill');
      }
      containerOverlay(w, 'fridge', 'Icebox fridge', [CLUES.fridgeList]);
      return 'fridge';
    }
    case 'drawers': containerOverlay(w, 'drawers', 'Drawer unit', [CLUES.drawerNote]); return 'drawer';
    case 'basket': containerOverlay(w, 'basket', 'Vegetable basket'); return 'rustle';
    case 'shelf': containerOverlay(w, 'shelf', 'Spice shelf', [CLUES.jars]); return 'jar';
    case 'plant':
      if (!w.taken.has('mint')) { w.taken.add('mint'); give(w, 'mint'); return say(w, 'You pinch a mint sprig from the sill plant. It smells like the posset’s finishing touch.', 'pick'); }
      return say(w, 'The mint plant, slightly balder than before.');
    case 'stove': return say(w, w.stoveLit ? 'Coals glowing; pot and pan ticking with heat.' : 'A cold coal stove. Matches would wake it — the drawers keep them.');
    case 'pot': case 'pan': case 'jug':
      if (c && id === c.vessel) return stir(w);
      return say(w, id === 'jug' ? 'A glass jug, waiting for the posset course.' : `The ${id}, waiting for its course. The keeper insists on order.`);
    case 'pans': return say(w, 'Copper pans, polished to mirrors. In one, briefly, a cook who is locked in a pantry.');
    case 'scuttle': return say(w, 'Coal, in handsome lumps. The stove is already fed; your hands stay clean.');
    case 'sink': return say(w, 'A deep sink, a dripping tap, and a draining board of clean bowls and plates for serving.');
    case 'table': return say(w, 'A scrubbed table: recipe card, a jug, and room to work. Everything here earns its place.');
    case 'cat': return say(w, w.catFed ? 'Mackerel purrs, bread-drunk, asleep on the warm rug.' : CLUES.collar);
    case 'radio': return say(w, CLUES.radio, 'radio');
    case 'tin': return say(w, CLUES.tin);
    case 'hooks': return say(w, 'Oilskins and a sou’wester on hooks. No spare key — the keeper is not that sort of puzzle.');
    case 'lamp': return say(w, 'The hanging lamp sways a little, though there is no wind in here. The tide, probably.');
    default: return say(w, 'Nothing to do with that — yet.');
  }
}

/** A click on an overlay button. */
export function clickButton(w, id) {
  if (w.screen !== 'play') return 'none';
  w.moves += 1;
  if (id === 'close') { w.overlay = null; return 'click'; }
  if (id.startsWith('take:')) {
    const item = id.slice(5);
    if (!w.taken.has(item)) {
      w.taken.add(item);
      give(w, item);
      const home = ITEM_HOME[item];
      containerOverlay(w, home, w.overlay ? w.overlay.title : 'Taken',
        home === 'fridge' ? [CLUES.fridgeList] : home === 'drawers' ? [CLUES.drawerNote] : home === 'shelf' ? [CLUES.jars] : []);
      return say(w, `Taken: ${ITEMS[item].name}. It sits in your inventory below — select it, then click where it belongs.`, 'pick');
    }
    return 'none';
  }
  if (id.startsWith('digit:')) {
    const d = id.slice(6);
    if (d === 'C') { w.keypadEntry = ''; return say(w, 'Keypad cleared.'); }
    if (w.keypadEntry.length < 4) w.keypadEntry += d;
    if (w.keypadEntry.length === 4) {
      if (w.keypadEntry === KEYPAD_CODE) {
        w.locks.keypad = true;
        w.overlay = null;
        w.keypadEntry = '';
        return say(w, 'Beep-beep-beep-beep — clunk. Lock 2 of 3: the keypad bolt draws back. 06:17, the minute the light went out.', 'unlock');
      }
      const tried = w.keypadEntry;
      w.keypadEntry = '';
      return say(w, `The keypad buzzes red at ${tried}. Four digits: when did the light go out? The room remembers.`, 'buzz');
    }
    return 'beep';
  }
  if (id.startsWith('wheel:')) {
    const i = Number(id.slice(6));
    w.dialAt[i] = (w.dialAt[i] + 1) % DIAL_SYMBOLS.length;
    const now = w.dialAt.map((n) => DIAL_SYMBOLS[n]);
    if (now.join() === DIAL_ORDER.join()) {
      w.locks.dial = true;
      w.overlay = null;
      return say(w, 'Wave–gull–star. The crank turns itself the last inch — clunk. Lock 3 of 3: the dial bolt draws back.', 'unlock');
    }
    return say(w, `The wheels read ${now.join(' – ')}. The jars know the order.`, 'ratchet');
  }
  return 'none';
}

export function useHint(w) {
  if (w.screen !== 'play') return 'none';
  const hint = HINTS[Math.min(w.hintsUsed, HINTS.length - 1)];
  w.hintsUsed += 1;
  return say(w, `Hint: ${hint}`, 'paper');
}

/** Advance time; returns 'lost' the moment the tide takes the room. */
export function tick(w, dt) {
  if (w.screen !== 'play') return null;
  w.elapsed += dt;
  w.timeLeft -= dt;
  w.needle = (Math.sin(w.elapsed * 2.4) + 1) / 2;
  if (w.timeLeft <= 0) {
    w.timeLeft = 0;
    w.screen = 'lost';
    w.overlay = null;
    say(w, 'Cold seawater sighs under the door and takes the rug, the cat’s dignity, and supper. The keeper hauls you out through the hatch, course by course.');
    return 'lost';
  }
  return null;
}

export function score(w) {
  const base = Math.round(w.timeLeft) * 10 + w.stars * 250 + (w.catFed ? 100 : 0);
  return Math.max(0, base - w.hintsUsed * 150 - Math.max(0, w.moves - 60) * 5);
}
