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
