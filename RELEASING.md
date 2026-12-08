# Release checklist

Every point must be fulfilled before a version tag (`vX.Y.Z`) is pushed. The tag starts the release: tests, npm (trusted publishing) and the GitHub release.

Rules: [GUIDELINES.md](GUIDELINES.md) and [ioBroker.repositories – requirements and best practices](https://github.com/ioBroker/ioBroker.repositories#requirements-for-an-adapter-to-get-added-to-the-beta-latest-repository)

## 1. Code and tests

- [ ] `npm run check`, `npm run lint`, `npm test`, `npm run test:integration`, `npm run test:e2e` without errors
- [ ] Tested in the dev-server: install, start, tab and settings page work; stop and restart leave nothing running (compact mode)
- [ ] Timers only with `this.setTimeout`/`this.setInterval`, cleared in `onUnload`; no `process.exit()`
- [ ] Rollback tested: unit tests (`restore.test.ts`) and `npm run test:e2e` on a throw-away instance; the use cases of the guide written and rolled back once

## 2. Metadata

- [ ] Same version in `package.json`, `package-lock.json` and `io-package.json`
- [ ] `common.news` for the new version in all 11 languages (en, de, ru, pt, nl, fr, it, es, pl, uk, zh-cn) – and only for versions that exist on npm
- [ ] Changelog in `README.md` (English, newest first): short lines, only the latest versions – older ones move to `CHANGELOG_OLD.md`
- [ ] Texts of the settings page in `admin/i18n/<lang>.json` (no inline translations, `"i18n": true`)
- [ ] `common.docs` points to `doc/en/README.md` and `doc/de/README.md`
- [ ] `type`, `connectionType`, `dataSource`, `authors`, `licenseInformation`, `titleLang`, `desc` set

## 3. Documentation

- [ ] `README.md` in English: description, link to the documentation in every language, changelog, license – no install section
- [ ] `doc/en` and `doc/de` match the features of the version; screenshots up to date when the UI changed

## 4. Privacy

- [ ] No private data in the repository: no local IP addresses or host names, no private e-mail addresses, no tokens
    ```bash
    git grep -nIiE "192\.168\.|10\.0\.|localhost:[0-9]+/|glpat-|npm_[A-Za-z0-9]{10}|ghp_" -- . ':!package-lock.json'
    ```
- [ ] Contact address is `smolo-dev@mail.de` (package.json, io-package.json, LICENSE, README)

## 5. Checks

- [ ] CI on `main` green: Linux and Windows with Node 22/24/26, macOS with Node 24
- [ ] Repochecker without errors (warnings checked):
    ```bash
    npx @iobroker/repochecker https://github.com/smolo-de/ioBroker.objectmigrator --local
    ```
- [ ] Adapter checker on https://www.iobroker.dev/adapter-check without errors
- [ ] AI pre-review with the review skill of the ioBroker team (see [GUIDELINES.md](GUIDELINES.md#10-working-with-ai-assistants)): `Review adapter https://github.com/smolo-de/ioBroker.objectmigrator`, findings fixed or commented, final report kept for the PR

## 6. Guidelines

- [ ] Sources of [GUIDELINES.md](GUIDELINES.md) read again (ioBroker docs, repository requirements, AI developer guide) – new or changed rules added to `GUIDELINES.md`
- [ ] Every point of `GUIDELINES.md` checked against the version, deviations fixed or named in the release
- [ ] Compact mode tested: start → run → stop → restart in compact mode
- [ ] npm: the `iobroker` organization is an owner of the package (`npm owner ls iobroker.objectmigrator`)

## 7. Release

- [ ] Commit `Release X.Y.Z`, push `main`, then push the tag `vX.Y.Z`
- [ ] GitHub release text with the sections **✨ New features**, **🔧 Changes**, **🐛 Bug fixes** (write `none` if empty): `gh release edit vX.Y.Z --notes-file …`
- [ ] Deploy job green; `npm view iobroker.objectmigrator version` shows the new version; GitHub release exists
