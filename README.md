# SUPPER AT LOW TIDE — feed the keeper three courses to earn each lock's tool

[![make.fun](https://make.fun/badge/best-escape-room-game-20261221-1600.svg)](https://make.fun/c/best-escape-room-game-20261221-1600)
[![rank](https://make.fun/badge/best-escape-room-game-20261221-1600/anjayammar74-ship-it/makefun-best-escape-room-game-20261221-1600/rank.svg)](https://make.fun/c/best-escape-room-game-20261221-1600)
[![reward](https://make.fun/badge/best-escape-room-game-20261221-1600/anjayammar74-ship-it/makefun-best-escape-room-game-20261221-1600/reward.svg)](https://make.fun/c/best-escape-room-game-20261221-1600)

You are locked in the lighthouse keeper's pantry, in one room shown in a
single frame. The door has **three locks** — a brass padlock, a keypad with
its cover screwed shut, and a symbol dial with no crank — and the keeper is
on the other side of it. His note on the serving hatch sets the only way
out: **feed him three courses, in order, through the hatch, and each course
earns what the next lock wants.** Tomato soup earns the brass key. A cheese
omelette earns the screwdriver. A lemon posset earns the crank. Meanwhile
the tide is climbing the window: eight minutes before the pantry floods.

Every clue is hidden in plain sight. The keypad code is the minute the
light went out, on the stopped wall clock. The dial order is painted on the
six spice jars, left to right. The recipe card, tide chart, calendar,
shopping list and the cat's collar tag all have something to say.

## The room, counted honestly

78 authored units, counted by the game from its own tables
(`game/src/config.js`): **28 clickable hotspots** in the one frame,
**16 carryable things** in the inventory bar, **10 written clues**,
**12 recipe steps** across **3 courses**, **3 locks**, and **6 dial
symbols**. The title screen shows the same arithmetic.

## How to play

- Click things to examine them and gather ingredients (icebox, drawers,
  basket, spice shelf, mint on the sill).
- Select an ingredient in the inventory bar, then click where it belongs:
  matches light the stove, ingredients go into the pot, pan or jug.
- Stir the soup three times; flip the omelette twice — click the pan when
  the gauge needle is in the green for a perfect flip; whisk the posset and
  chill it in the icebox (the tide ticks twenty seconds closer).
- Serve each finished course through the hatch, take the tool it earns, and
  open the locks in any order the tools allow. Then click the door.
- Optional: the bread roll is for Mackerel the cat. Hints cost score
  (H key), M mutes, the tide does not wait.

Win screen scores tide to spare, moves, hints, perfect flips and cat morale.
Lose, and the keeper hauls you out through the hatch, course by course.

## Run it

Static files, no build step, no network, all art and sound synthesized:

```sh
node serve.ts        # then open http://localhost:8080
```

`main.ts` (Node 22) hands the entry in: it copies `game/` and
`screenshots/` to the output and writes the dossier with the vendored
make.fun library. The four screenshots are real played moments staged
through the game's own rules (`?shot=room|keypad|dial|escaped`), and the
full solution — gather, cook, serve, unlock, escape — plus the tide-out
loss are verified headlessly against `game/src/world.js`.

## Layout

- `game/src/config.js` — the room's tables: hotspots, items, clues, courses, locks, content count
- `game/src/world.js` — pure rules: inventory, cooking, serving, locks, tide, score
- `game/src/render.js` — the one-frame room, painted in canvas paths; hit-tests share its geometry
- `game/src/shots.js` — screenshot scenes played forward through the real rules
- `game/src/main.js`, `game/src/audio.js` — boot, click routing, synthesized sound

MIT licensed. An original game for the make.fun escape room bounty:
<https://make.fun/c/best-escape-room-game-20261221-1600>
