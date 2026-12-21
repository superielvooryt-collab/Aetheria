# Aetheria — Open World

Private development repository for the original fantasy exploration game.

## Current version: 1.5

The full standalone development archive is [Aetheria-Independent-v1.5.zip](./Aetheria-Independent-v1.5.zip). It contains the game source, textures, six original synthesized music loops, a local Node.js server, database schema, launchers and tests.

## Local development

Extract the archive into a local project folder. Use Node.js 24 or newer. The archive includes a README with local startup instructions and a prebuilt game.

## Project structure

- `src/`: frontend, world, sound, controls and settings
- `standalone/`: local server and authentication code
- `drizzle/`: database schema migrations
- `tests/`: automated game and server checks
- `dist/`: generated local build

## Status

The local server and automated checks passed. Actual GPU performance on physical devices and live account sign-in remain unverified. External hosting is not configured in this repository. Do not commit credentials, private player data or local databases.


## Game quality checks — 2026-12-21

Local automated checks against v1.5:

| Area | Result |
| --- | --- |
| Touch controls and controller input | Pass |
| Spatial queries and view culling | Pass |
| Settings persistence and six distinct looping soundtracks | Pass |
| Eight reachable regions and routes | Pass |

These are automated logic checks, not visual or device benchmarks.

### Gameplay QA checklist

- [ ] Measure frame rate and frame-time stability on iPad, phones and PC.
- [ ] Check for stuck movement when opening menus, switching apps or disconnecting a controller.
- [ ] Inspect character animation, terrain, grass, trees and landmark lighting during day/night transitions.
- [ ] Listen to music transitions, mute, sound effects and individual volume settings in-game.
- [ ] Verify menu readability and joystick comfort on different screen sizes.
- [ ] Verify privacy controls, muting, blocking and reporting before social play testing.
