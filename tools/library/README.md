# Backseat Buddies: Rescue Mission library

Each push to main runs the Pages workflow. It opens the game's index.html offline in Chrome, reads the built-in catalog and tuning, and generates _site/wiki/data.js. It renders and checks every entry before publishing the game and library together. A failed build leaves the previous version live. Sheet-only edits and saved runs are excluded.

For a local preview, install Node 22 and Chrome. From tools/library run `npm ci` and `npm run build`. Open _site/wiki/index.html at the repository root. The workflow rebuilds data.js from scratch and ignores the checked-in snapshot used for a direct file preview.

- Change game data, effects and artwork in the game. For a new category or a change to the game's data structure, extend collect.js and wiki/library.js.
- Guide prose and explanations live in wiki/library.js. Keep numerical examples connected to the game values in meta.
- Strategy tips and video chapters are keyed by display name in tips.json and chapters.json. Add or update them when authoring tips or recording new footage. Entries without a matching clip still work.
- If adding a new public asset directory, include it in stageFiles in build.cjs.

## Published tuning

Keep balance.json and tutorial.json from the current main branch on every release. They contain the owner’s overrides. A plain index.html contains fallback defaults. Run node tools/library/build.cjs and use the output in _site for play and distribution, including offline builds. The build validates balance keys, ranges and pack totals before publishing. Keep setting IDs stable across renames. If a setting is removed, migrate its override in the same commit. The wiki uses the same game code to show local overrides. Open the built site over HTTP so the wiki, its preview and the game share storage.
