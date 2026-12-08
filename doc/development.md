# Development

| Command                                     | Purpose                                                             |
| ------------------------------------------- | ------------------------------------------------------------------- |
| `npm run build`                             | Backend (TypeScript) and admin tab                                  |
| `npm run build:tab`                         | Admin tab only (`src-admin/` → `admin/tab.html`, Vite)              |
| `npm run check`                             | Type check (backend and tab)                                        |
| `npm run lint`                              | ESLint (`@iobroker/eslint-config`)                                  |
| `npm run test:ts`                           | Unit tests (`src/**/*.test.ts`, `src-admin/src/**/*.test.ts`)       |
| `npm run test:package` / `test:integration` | package files / adapter start with js-controller                    |
| `npm run test:e2e`                          | End-to-end test against a running ioBroker with history (see below) |
| `npm run dev:start`                         | Start the local test ioBroker (admin: http://127.0.0.1:8081)        |
| `npm run dev:deploy`                        | Build, copy into the local ioBroker, restart the instance           |

Local test system (once): `npx @iobroker/dev-server@0.8 setup`, then in `.dev-server/default`:
`npm install iobroker.history@5.2.0` and `node node_modules/iobroker.js-controller/iobroker.js add history`.
Remove `iobroker.objectmigrator` from `.dev-server/default/package.json` – `npm run dev:deploy`
copies the adapter (a symlink is not found by js-controller, and npm would replace the copy).
`dev-server watch` does not work on Windows 11 (it calls the removed `wmic.exe`).

`src/lib/migration/scenarios.test.ts` runs the use cases of the documentation ("Prüfen", "Schreiben",
stop, abort, rollback, rename, DB names, deleting) without ioBroker, against the in-memory
js-controller and history instance in `test/unit/fakes.ts`. The fakes behave like the real ones where the
migrator relies on it: `setObject` keeps custom settings the new object does not name, and the history
instance redirects an object ID to its DB name.

`test/e2e/dbnames.test.js` (part of `npm run test:e2e`) sets, resolves and rolls back the DB name
(`aliasId`) of a throw-away state with moving its values. Run the end-to-end tests on a throw-away
instance (`OM_INSTANCE=objectmigrator.N`) to keep their runs out of the history of the instance you
work with.

**CI** ([.github/workflows/test-and-release.yml](../.github/workflows/test-and-release.yml)): check and lint
with the official ioBroker actions and `npm audit`; unit, package and integration tests on Linux and Windows
with Node 22/24/26 and on macOS with Node 24; the end-to-end test with js-controller, admin and history; a
release on a version tag (npm via trusted publishing). It runs on every push to `main` and on pull requests.
"CodeQL security analysis" runs on pushes, pull requests and weekly. Dependabot proposes updates once a month
with a cooldown of 7 days; `automerge-dependabot.yml` merges the ones allowed in `.github/auto-merge.yml`.
