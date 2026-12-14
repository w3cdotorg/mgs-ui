# Contributing

## Setup

```bash
pnpm install
pnpm dev          # docs site on http://localhost:5173/mgs-ui/
```

## Checks

```bash
pnpm lint
pnpm format:check   # pnpm format to fix
pnpm build
pnpm typecheck
pnpm test
pnpm --filter @w3cdotorg/mgs-ui test:coverage
```

Pull requests run the same checks in CI (`.github/workflows/ci.yml`).

## Project rules

- **No game assets.** Never commit screenshots, logos, artwork, character likenesses, audio or
  text taken from the games. Reference captures live in `references/` (gitignored) for local
  comparison only. Portraits, icons, camo patterns, dialogue and sounds must be original.
- **Tokens only.** Component styles use `--mgs-*` custom properties from
  `packages/css/src/tokens.css`; era-specific rules are scoped with `[data-mgs-theme="mgsN"]`.
- **Accessible by default.** Components ship with roles, keyboard support and a
  `prefers-reduced-motion` fallback, and each has unit tests for that behaviour.
- **Fonts** must come with a license that allows redistribution (SIL Open Font License, or a
  Creative Commons license such as CC BY-SA for the MGS1 pixel fonts), ship with that license
  file, and be credited in `packages/css/fonts/FONTS.md`. Pixel fonts are only used at the sizes
  of the display scale tokens (`--mgs-display-*`), never at arbitrary sizes.

## Screenshots and social banner

```bash
pnpm --filter playground screenshots
```

regenerates, from the docs site itself, the README screenshots (`docs/screenshots/`), the Open
Graph card (`apps/playground/public/og.png`) and the GitHub social banner
(`docs/social-preview.png`, 1280×640). GitHub has no API for the banner: upload that file by hand
in **Settings → General → Social preview** when it changes.

## Releasing

Both packages (`@w3cdotorg/mgs-ui-css` and `@w3cdotorg/mgs-ui`) share one version.

One-time setup:

1. Create the `w3cdotorg` organization (or user scope) on npmjs.com.
2. Create an npm **granular access token** with read/write on the `@w3cdotorg` scope and add it
   to the GitHub repository as the secret `NPM_TOKEN` (Settings → Secrets and variables → Actions).

For each release:

```bash
pnpm release:version 0.2.0     # bumps both packages and adds a CHANGELOG entry
# edit CHANGELOG.md, then:
git commit -am "Release v0.2.0"
git push origin main
```

Then start the release, either way:

- on GitHub: **Actions → Release to npm → Run workflow**, branch `main`, version `0.2.0`; or
- from a clone: `git tag v0.2.0 && git push origin v0.2.0`.

`.github/workflows/release.yml` checks that the version matches both packages and the CHANGELOG,
runs lint, build and tests, publishes both packages to npm with provenance, and creates the
GitHub release (and its tag) from the CHANGELOG entry.
