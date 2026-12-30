# Checks for Bin Night

They load the real game, untouched, on a pretend phone, play it the way a player does, and say in plain words what broke and where.

## Run them

Once: `npm ci` in this folder (node 22.15 or later).

| | |
|---|---|
| `node run.mjs quick` | for every change, two to three minutes on four cores |
| `node run.mjs full` | for a release, about four minutes |
| `node run.mjs "the map"` | only checks with those words in their name |
| `node run.mjs --list` | what there is |
| `node prove.mjs` | breaks the game on purpose, 43 ways, and makes sure the checks notice |

It finds the game by itself when this folder is in the repo. Otherwise add `--game path/to/game`, or `--repo path/to/repo --ref main` for any branch or commit. Nothing here is published: the site only gets the `game` folder. It ends with 0 when all is well, 1 when something broke and 2 when it could not run, so a script or CI can read it.

It does the same thing every time: the clock is pretend and the dice are loaded. `--twice` runs everything twice and proves it. `--seed 5` rolls different dice, which is worth doing before you trust a new check.

## Read the result

```
BROKEN  The map, 1 of 3
1. The map: opening it picks nothing
   what the map picked by itself as it opened: it should be null, and it is "Queen Street"
   This has gone wrong before: "What is this 'go there' suggestion every time I open the map"
   Look in game.js, the pointerdown listener and upP()
   On its own: node run.mjs "the map: opening it"
```

- **waiting on a fix**: it is broken, and the fix is built but not live. Not counted. It starts to count by itself when the fix lands.
- **Small faults we already know about**: shown in a full run, not counted.
- If a check fails because the game changed on purpose, change the check in the same commit and say so.

## Add a check

Put it in the file in `checks/` it belongs to, or start a new one. Everything in one `group` shares one running game.

```js
import { group } from '../lib/suite.mjs';
group('Ducks', { at: [-3300, -3300], save: { crumbs: 9000 } }, check => {
  check('a duck runs from a honk', { told: 'what the player said', look: 'ducks.js, scare()' }, async (g, t) => {
    await g.goTo(-3300, -3300);          // stand somewhere
    await g.press('honk');              // hold a button for a tenth of a second
    await g.run(2, g.quiet);            // play two seconds, with storms, council and raids kept away
    t.ok(g.B.ducks[0].fly > 0, 'honked beside a duck and it stayed put');   // say what is wrong, not what is right
  });
});
```

- `g` is the hands and eyes, in `lib/game.mjs`: `goTo put run until press hold let stick face tap screen says button`. `g.B` is the game's own `BinNight`, `g.G` its state, `g.P` the bird, `g.S` the save.
- `t` judges, in `lib/suite.mjs`: `ok is near over under none note`.
- Save options: `save: null` is a new player, `{ raw: {...} }` an old save exactly as it was, `at: [x, z]` where to start, `w`, `h` and `inset` the phone.
- `set: 'full'` keeps a slow check out of the quick set.
- `fix: { file: 'ducks.js', text: 'scare(', by: 'the duck fix' }` marks a fault whose fix is not live yet.
- Then break the thing on purpose and see it fail. If it matters, add that to `lib/breaks.mjs` so `prove.mjs` keeps checking.

**When a release changes the save**, add a save written by the old version to `checks/03-saves.mjs`.

**When a player reports a fault**, write the check first, see it fail, then fix the game.

## What they can't tell you

How it looks and sounds, how it feels in the hand, how smooth it is on a real phone, and anything only Safari does. The pretend sound engine plays dead the way an iPhone's does, but it is not one. Drawing cost is counted in shapes and triangles, not in milliseconds.

## CI

`ci/checks.yml` is ready and switched off. GitHub only runs what is in `.github/workflows`, so to switch it on, move it there. It runs the quick set on every pull request, and either set by hand from the Actions tab. It does not hold back a push to `main`.
