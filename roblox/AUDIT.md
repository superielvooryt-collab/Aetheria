# Aetheria — baseline audit and release gates
Date: 2026-12-24 (Europe/Brussels)

## Source snapshot
GitHub repository `superielvooryt-collab/Aetheria`, branch `main`, tree `36254452665dd79ee1661335072155218f8fd892`. Repository metadata said public while the README says private; the visibility was not changed. GitHub returned 161 blobs: 160 readable text files and the 2,507,432-byte independent ZIP. All were acquired in a local snapshot with no fetch failures. ZIP integrity passed and the archive was extracted separately. The audit is an inventory, selected code review and executable baseline checks, not a line-by-line security certification of every file.

The root is a Cloudflare-specific upgrade layer: `build-realtime.py` extracts v1.5, applies a long ordered series of Python patches, runs its build, then exposes the server API. The ZIP is the independent project including `src`, `standalone`, `drizzle`, `tests`, bundled JS and launcher scripts. These are not interchangeable. The browser build, archive and configuration are deliberately unchanged in this branch.

## Existing systems and gaps
| Area | Source evidence | Roblox development build / next gate |
|---|---|---|
| World / portals | realms-data, realms-world, realm-scenery, expedition-data/world, world-atlas, archive expansion | Canonical data converted; terrain/portal landmarks generated. Visual fidelity, caves and all routes require Studio validation. |
| Seven seals / story | chronicle-data/core/ui/world, world-quests, mythic, expedition | Seven server-validated puzzles, Mira/Oren/Lyra interactions, finale flag; cinematic story chapters, treasures and detailed puzzles still incomplete. |
| Graphics / environment | pbr-detail, natural-visuals, vista-quality, sunlight, sky-events, wild-nature, world-weather, celestial, living-world | Roblox terrain and lighting, clouds, water and time/mist states; no true PBR mesh/textures, animal AI, weather precipitation or validated high-end image quality. |
| Building | realms-data, world-lots, world-builder, housing, placement | Canonical catalog/plots are imported. Nine categories/definitions (walls, fence, gate, stone fence, bench, lamp, fire) are supported conditionally; placement, ownership, rotation, toggles, delete and undo/redo. Full house/interior/roof/vertical building, plot sharing and browser build migration remain open. |
| Resources and progression | craft-data, craft-game, resource-models, chronicle-core, market-core | 284 canonical nodes, 11 recipes; server gather cooldowns, tools and materials. Some nodes are intentionally filtered; other progression and cosmetics not ported. |
| Relaxation | archive soundscape, home-activities, artisan-world, living-world | Basic fishing, garden, campfire and sitting; no audio port or new spatial audio, no detailed fishing/garden animations. |
| Multiplayer / persistence | realtime-room, frontier-social, native-client, local-auth, cloudflare-realtime-entry | Roblox server-authoritative gameplay, profile schema, session lease, autosave. Platform identity replaces web account auth. No browser account or private guild migration; no custom party/voice implementation. Must validate 2-client then staged capacity. |
| Owner/admin | owner-tools, admin-effects, admin-events, chronicle-core, role tests | Browser role tests passed. No Roblox administrative RemoteEvent is implemented; do not expose admin rights until an explicit server allowlist and audit exist. |
| Platform UI / performance | archive controls, performance, settings, interface-polish, quality, fluid-motion | Native movement and responsive UI, construction preview, streaming flag in place file. No measured mobile/controller usability, quality profiles, 30/60 FPS or server capacity. |

## Baseline findings
- v1.5 ZIP is a valid, runnable source archive, with CC0 photographic materials (Poly Haven) and MIT Three.js vendor license.
- 45 root test scripts exist, plus seven independent archive tests.
- Root JS/MJS syntax parsing succeeded for 101 files (58 MJS, 43 JS) using Node v24.24.0.
- The available shell has no functional Python 3 interpreter (Apple developer tool shim reports missing developer tools), so the root upgrade pipeline and its 40 build-dependent tests were not executed. This is an environment blocker, not proof those tests fail. No dependency or system installation was attempted.
- Root realtime bootstrap appears to permanently switch to HTTP polling after a WebSocket connect/request failure until a reload (`polling=true`); confirm and fix in a separate browser-safe change with reconnection tests.
- The browser room capacity is configured as 50; this configuration is not a measured load result. No live multiplayer or hardware performance test has been run.
- Browser custom proximity voice and account systems are not replicated into Roblox. Use the platform's existing age, communication, privacy and moderation restrictions.

## Executed locally
| Check | Result |
|---|---|
| Archive unzip integrity | PASS |
| Archive `accounts.mjs` | PASS: roles, moderation, persistence, audit |
| Archive `auth.mjs` | PASS: mock OAuth/PKCE/signature/nonce/session/CSRF |
| Archive `controls.mjs` | PASS |
| Archive `expansion.mjs` | PASS |
| Archive `performance.mjs` | PASS (logic only) |
| Archive `pwa.mjs` | PASS |
| Archive `settings-music.mjs` | PASS (existing source logic only) |
| Root `celestial-test.mjs` | PASS |
| Root `progress-save-test.mjs` | PASS |
| Root `spectacle-test.mjs` | PASS |
| Root `world-quests-test.mjs` | PASS |
| Root `owner-resource-test.mjs` | PASS |
| Roblox `scripts/data-test.mjs` | PASS: data parity, uniqueness, recipe and answer constraints, public/private data separation |
| Generated .rbxlx XML well-formedness | PASS (xmllint; not a Luau/compiler or Studio runtime test) |

## Mandatory release gates — NOT VERIFIED
- [ ] Open the local Roblox place and compile every script; inspect server/client output.
- [ ] Play through seven seals, every portal and terrain boundary; repair unreachable spawn/landing positions.
- [ ] Exercise all resource/crafting recipes, picking, fences, rotation, collision, ownership and undo/redo.
- [ ] Two-client test: state isolation, nearby build collision, unauthorized action rejection, reconnect and DataStore failure.
- [ ] Test phone, tablet, keyboard, controller, audio/accessibility, menu navigation and performance under realistic graphics loads.
- [ ] Implement and test full game requirements missing above.
- [ ] Test 50 simultaneous real clients on a suitable private test server, note device/server specs, measure FPS, frame time, memory, network, CPU and failure rate. Do not claim support before evidence.
- [ ] Confirm licenses, Roblox safety settings, moderation and separate approval before publication.
