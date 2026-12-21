// Boot, the one loop, and click routing. The room is drawn at a fixed
// 1280x720 and scaled to the window; clicks are unscaled back into room
// pixels, so hit-tests match the drawing at any size.
// ?shot=room|keypad|dial|escaped stages a real played moment for the
// screenshots and sets window.__shotReady when it is painted.
import { VIEW } from './config.js';
import { clickButton, clickHotspot, createWorld, tick, useHint } from './world.js';
import { createRenderer, hotspotAt, inventoryAt, overlayButtonAt, topButtonAt } from './render.js';
import { stageShot } from './shots.js';
import { isMuted, playCue, setMuted } from './audio.js';

const canvas = document.getElementById('game');
const status = document.getElementById('status');
canvas.width = VIEW.width;
canvas.height = VIEW.height;

const params = new URLSearchParams(window.location.search);
const shot = params.get('shot');

let world = createWorld();
const renderer = createRenderer(canvas);
let hoverLabel = null;
let startedAt = performance.now();

function announce() {
  status.textContent = world.message;
}

function toRoom(event) {
  const rect = canvas.getBoundingClientRect();
  return {
    x: ((event.clientX - rect.left) / rect.width) * VIEW.width,
    y: ((event.clientY - rect.top) / rect.height) * VIEW.height,
  };
}

function restart() {
  world = createWorld();
  world.screen = 'play';
  announce();
}

function handleClick(event) {
  const { x, y } = toRoom(event);
  if (world.screen !== 'play') {
    restart();
    playCue('bell');
    return;
  }
  const top = topButtonAt(x, y);
  if (top) {
    if (top.id === 'hint') playCue(useHint(world));
    else if (top.id === 'mute') { setMuted(!isMuted()); playCue('click'); }
    else if (top.id === 'restart') { restart(); playCue('click'); }
    announce();
    return;
  }
  if (world.overlay) {
    const btn = overlayButtonAt(world, x, y);
    if (btn) playCue(clickButton(world, btn.id));
    announce();
    return;
  }
  const item = inventoryAt(world, x, y);
  if (item) {
    playCue(clickHotspot(world, `item:${item}`));
    announce();
    return;
  }
  const hs = hotspotAt(x, y);
  if (hs) {
    playCue(clickHotspot(world, hs.id));
    announce();
  }
}

function handleMove(event) {
  if (world.screen !== 'play' || world.overlay) { hoverLabel = null; return; }
  const { x, y } = toRoom(event);
  const item = inventoryAt(world, x, y);
  if (item) { hoverLabel = null; canvas.style.cursor = 'pointer'; return; }
  const hs = hotspotAt(x, y);
  hoverLabel = hs ? hs.label : null;
  canvas.style.cursor = hs || topButtonAt(x, y) ? 'pointer' : 'default';
}

function handleKey(event) {
  if (event.key === 'm' || event.key === 'M') setMuted(!isMuted());
  else if (event.key === 'h' || event.key === 'H') { if (world.screen === 'play') playCue(useHint(world)); }
  else if (event.key === 'Escape' && world.overlay) clickButton(world, 'close');
  else if ((event.key === ' ' || event.key === 'Enter') && world.screen !== 'play') restart();
  else if (/^[0-9]$/.test(event.key) && world.overlay && world.overlay.kind === 'keypad') {
    playCue(clickButton(world, `digit:${event.key}`));
  }
  announce();
}

if (shot) {
  stageShot(shot, world);
  let painted = 0;
  const paint = () => {
    renderer.draw(world, 12.5, null, true);
    painted += 1;
    if (painted < 2) requestAnimationFrame(paint);
    else window.__shotReady = true;
  };
  requestAnimationFrame(paint);
} else {
  canvas.addEventListener('pointerdown', handleClick);
  canvas.addEventListener('pointermove', handleMove);
  window.addEventListener('keydown', handleKey);
  announce();
  let last = performance.now();
  const frame = (now) => {
    requestAnimationFrame(frame);
    const dt = Math.min((now - last) / 1000, 0.1);
    last = now;
    if (tick(world, dt) === 'lost') { playCue('lost'); announce(); }
    renderer.draw(world, (now - startedAt) / 1000, hoverLabel, isMuted());
  };
  requestAnimationFrame(frame);
}
