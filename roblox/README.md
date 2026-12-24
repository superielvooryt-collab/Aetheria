# Aetheria for Roblox — development build

This is a separate, original Roblox implementation of Aetheria. Browser source, archive, Cloudflare configuration and publication settings are not changed. This is the first integrated development build, **not a completed AAA release**.

## Open locally (no publishing)

1. Download `Aetheria-Development.rbxlx` from this folder using GitHub's raw/download button.
2. Open that file as a **new local place** in Roblox Studio. Do not overwrite an existing place. Save a separate local copy if you edit it.
3. Press **Play**, wait for the terrain generator and character spawn, then open the Kroniek. Interact with Mira, gather materials, visit the temples and use the build panel. The Studio profile is intentionally temporary, so no production data is written.
4. Use **Test → Start Server** with two clients for local multiplayer QA. No 50-player or device-performance result is asserted.

If Studio reports that the XML cannot be loaded, use the separate source tree and Rojo project configuration in a fresh place, or import the three script folders into their matching Roblox services. The XML file was structurally validated locally but not opened in Studio during this development session.

## Folder structure

- `src/ReplicatedStorage/Aetheria/Data.lua`: UI-safe shared data (no puzzle solutions).
- `src/ServerScriptService/Aetheria/`: authoritative game data, world generator and server actions.
- `src/StarterPlayer/StarterPlayerScripts/`: responsive Dutch UI, crafting, quest log, travel and construction preview.
- `scripts/generate.mjs`: rebuilds the two data modules and the local place file from the canonical browser modules; run from any directory with Node 24.
- `scripts/data-test.mjs`: checks canonical identifiers, recipes, server/public separation, and expected imported content.
- `AUDIT.md`: source inventory, gaps, test evidence and acceptance gates.

## Scope of current build

- Procedural Roblox Terrain, distinct mainland / sky / cave destinations, terrain water, lighting/post effects, clouds, day/night and three atmosphere states.
- Canonical temples, NPC names/lore, region coordinates, expedition destinations, 284 resource definitions, 11 crafting recipes, 14 build plots, and all 54 catalog definitions. Some resource nodes are filtered to avoid underwater or build-plot overlap.
- First playable logic path: Mira → seven temple challenges → Lyra; discovery, fast travel, tool crafting, gathering cooldowns, fishing, gardening and a campfire.
- Server-owned inventory, proximity checks, plot bounds, material costs, limited build parts, owner-scoped deletion/toggles and undo/redo. Persistent profile schema, session lease and autosave for live deployment; Studio runs in-memory.
- Roblox native character controls and native social/moderation capabilities are not overridden. No custom voice, user-generated chat transport, currency gambling or owner remote is introduced.
- Some names are represented by procedural landmarks rather than faithful detailed environments. The existing private browser housing and guild rights are not migrated to Roblox; Gildeburcht is a public exterior only. No account data was copied.
- No external asset IDs or audio are bundled. All new Roblox geometry uses built-in materials, primitives and terrain. Existing browser assets retain their licenses.

## Start the next development pass

1. Connect the official Studio MCP server and open the local development place.
2. Run Play, inspect Output, test all prompts and correct runtime errors before adding assets.
3. Test two clients, malicious inputs, profile load/save failure and reconnect in an authorized test experience. Do not enable API access on a production place just to test.
4. Replace procedural landmarks and NPC primitives with original, licensed high-quality meshes and animation; add spatial ambient sound assets through the normal approved Roblox upload flow.
5. Implement full housing, party/guild access, equipment/customization, weather particles, seasons, full story presentation, privacy-aware social UI and remaining world activities, then benchmark on actual devices.

**Do not publish or merge into the live browser branch without separate permission.**
