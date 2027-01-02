# Backseat Buddies: Rescue Mission source

Edit the files in this directory. The root `index.html` is generated. Changes made only to the generated file will disappear on the next build.

## Run locally

From the project root, use Node 22 or later and Chrome.

```sh
npm ci --prefix tools/library --ignore-scripts --no-audit --no-fund
node tools/library/assemble.cjs
node tools/library/assemble.cjs --check
```

Open `index.html` to play offline. Run `node tools/library/build.cjs` for a complete release candidate. This assembles the page before staging the offline game, wiki and tutorial in `_site`. Only the staged directory goes to the site. Keep the source directory, the build tools and the generated game together in a checkout.

## Where to edit

| Area | Files |
| --- | --- |
| Game rules and turns | `game/hand.js`, `game/scoring.js`, `game/turns.js`, `game/chase.js` |
| Balance and definitions | `content/`, with `balance.json`, `wording.json` and `tutorial.json` at the root for published overrides |
| Menus and gameplay controls | `ui/`, `input/` and `styles/` |
| Rendering and effects | `graphics/` and `audio/` |
| Saves | `saves/document.js`, `saves/career.js`, `saves/run.js`, `saves/sanctuary.js` |
| Device and online services | `platform/` |
| Startup | `index.template.html`, `order.json` and `boot.js` |

The game ships as a single classic script. This preserves direct file launches, the embedded wiki and offline installs. Source units still share scope and initialization order. Keep new helper variables private to functions or closures. Add JavaScript units to `order.json` and include styles and vendor code in the HTML template. CSS numbers document cascade order. The assembler checks for missing, duplicate or unused script units and parses each unit and the joined script. If changing the tutorial, follow the review steps in the project instructions.

## Profile and future desktop integration

- Keep one portable document per player. `saveDocument` and `parseSave` use the existing `stampede-career-1` JSON format. The current run, history, unlocks, achievements, and Sanctuary travel together. The browser revision belongs to the device.
- `platform/profile-store.js` owns the two existing local progression keys. `profileStore.snapshot()` returns committed JSON. The web cloud client uses this document too. A future desktop host can save it as a file after a `stampede-save` event. For imports, validate via `parseSave`, call `installCareer` and reload before play. Keep per-device settings, sign-in tokens and reporting choices out of the portable file.
- `game/achievements.js` owns the 13 permanent IDs. The UI reads progress from `achievementRows()`. On startup, history can fill in missing awards. Listen to `stampede-achievement` for new committed awards and reconcile previously earned IDs from `career.achievements` when a platform signs in. Only send achievements for the matching player.
- The Steam client connection, per-account file location, native window controls and cloud provider selection belong to the future desktop host. Avoid two independent sync services overwriting the same profile.
- Device preferences live in `platform/display.js`. Fit follows the viewport. Effects resolution changes the road overlay and particle buffers independently of pixel art and input coordinates. The browser owns window dimensions. Controller mode handles incidental mouse movement once the browser supplies gamepad input.
- Gameplay stays on the active rendering path during a chase. At rest, decorative loops pause and the scenery redraws less often. Battery Saver can stop road drawing completely while the player is thinking.

## Checks

Run `node tools/library/device.test.cjs` for the sizing matrix, `controller.test.cjs` for the simulated controllers and `profile.test.cjs` for migration and failed writes. All test scripts in this paragraph live under `tools/library/`. Run `offline.test.cjs` after the full build. Use `performance.cjs` with an optional path to a previous assembled page to compare four seconds of idle activity in isolated browser profiles. Run one benchmark at a time. Browser task time measures main-thread work and cannot establish physical battery life.
