# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

PANTRY is an Expo + React Native (TypeScript) mobile app for tracking household food stock across storage locations, with a grocery list and a Claude-powered assistant.

## Environment

- **Node is only available via nvm** and is NOT on the default non-interactive PATH. Before any `node`/`npm`/`npx`/`expo` command, source it first:
  ```sh
  export NVM_DIR="$HOME/.nvm"; [ -s "$NVM_DIR/nvm.sh" ] && \. "$NVM_DIR/nvm.sh"
  ```
- There is no Homebrew or other version manager installed.

## Commands

- `npm start` / `npx expo start` — start the Metro dev server (scan the QR with Expo Go).
- `npm run ios` / `npm run android` / `npm run web` — start targeting a specific platform.
- `npx tsc --noEmit` — type-check (this is the primary correctness gate; there is no test suite).
- `npx expo-doctor` — validate the Expo project/dependency setup.
- `npm run lint` — `expo lint`.
- After dependency changes, restart Metro with `npx expo start --clear` (Metro caches module resolution).
- Ignore the `reset-project` npm script — it's a leftover from the `create-expo-app` template that moves the app source into `app-example/` and scaffolds a blank app. Do not run it.

There are no unit tests. Verify changes by type-checking and by forcing a Metro bundle:
`curl -s -o /dev/null -w "%{http_code}" "http://localhost:8081/node_modules/expo-router/entry.bundle?platform=ios&dev=true&transform.routerRoot=src%2Fapp"` (200 = bundles clean).

## Critical version constraint: Expo SDK 54

This project is **pinned to Expo SDK 54** (React Native 0.81, React 19.1, expo-router 6) on purpose — the target device's App Store Expo Go only supports SDK 54, and on iOS Expo Go runs exactly one SDK. **Do not upgrade Expo/React Native** unless the device's Expo Go is also upgraded; a newer SDK produces an "incompatible with this version of Expo Go" error on launch. Use `npx expo install <pkg>` (never bare `npm install`) so new dependencies resolve to SDK-54-compatible versions. The `AGENTS.md` reference to Expo v56 is stale — use the [SDK 54 docs](https://docs.expo.dev/versions/v54.0.0/).

## Architecture

**Navigation** — expo-router with three bottom tabs under `src/app/(tabs)/`: `index.tsx` (Stock), `grocery.tsx` (Grocery), `assistant.tsx` (Assistant). `src/app/_layout.tsx` wraps everything in `GestureHandlerRootView` → `SafeAreaProvider` → `PantryProvider`. Note `expo-router` here does **not** re-export `ThemeProvider`/`DarkTheme` (that changed in SDK 55+); screens theme themselves via `useColorScheme` + `Colors` from `src/constants/theme.ts`.

**State** — `src/state/pantry-context.tsx` is the single source of truth (`PantryProvider` + `usePantry()`), persisted to AsyncStorage key `pantry.state.v2`, seeded from `src/data/seed.ts`. It is **ref-backed**: the canonical state lives in a `useRef` and a version counter triggers re-renders. This is deliberate — it makes reads-after-writes synchronous, which is what lets the AI tool loop resolve item/location names immediately after creating them. When adding state operations, add them as actions on `PantryActions` so both the UI and the assistant share one code path. Data model: `items` each carry a `locationId`; `grocery` items carry a `targetLocationId`; purchasing a grocery item merges it into stock at that location (`purchaseGrocery` / `purchaseAllChecked`).

**AI assistant** — `src/ai/assistant.ts` runs a manual Claude tool-use loop (model `claude-opus-4-8`); `src/ai/tools.ts` defines the tools and `executePantryTool`, which maps each tool call onto `PantryActions`. The current pantry state is rendered into the system prompt every turn (`describeState`) so the model always sees live inventory without a read tool.

- **The assistant calls the Messages API with raw `fetch`, NOT `@anthropic-ai/sdk`.** The official SDK does not bundle under Expo Go / Hermes (it imports `node:fs` via its credential chain → Metro `UnableToResolveError`). Keep using `fetch` to `https://api.anthropic.com/v1/messages` with headers `x-api-key`, `anthropic-version: 2023-06-01`, and `anthropic-dangerous-direct-browser-access: true`. Do not reintroduce the SDK.
- The user supplies their own Anthropic API key in-app (⚙️ on the Assistant tab), stored in AsyncStorage key `pantry.anthropic.key`. This direct-from-device pattern is for the local demo only — a production build would proxy through a backend.

**Conventions** — path alias `@/*` → `src/*`. Files are lowercase-kebab-case. Modals live in `src/components/pantry/`. Theme tokens (light/dark colors, spacing) are in `src/constants/theme.ts`.
