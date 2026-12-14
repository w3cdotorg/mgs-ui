# mgs-ui

[![npm](https://img.shields.io/npm/v/@w3cdotorg/mgs-ui?style=flat-square&color=357a69)](https://www.npmjs.com/package/@w3cdotorg/mgs-ui)
[![Docs](https://img.shields.io/badge/docs-w3cdotorg.github.io%2Fmgs--ui-357a69?style=flat-square)](https://w3cdotorg.github.io/mgs-ui/)
[![License: MIT](https://img.shields.io/badge/license-MIT-357a69?style=flat-square)](./LICENSE)

[![mgs-ui: tactical espionage UI kit, three eras](./docs/social-preview.png)](https://w3cdotorg.github.io/mgs-ui/)

An **unofficial, fan-made** UI kit for React 19 and plain CSS, inspired by the tactical-espionage
menus, codec screens and HUDs of the _Metal Gear Solid_ series. A game selector switches between
three era themes:

| Theme  | Game (inspiration)           | Look                                                           |
| ------ | ---------------------------- | -------------------------------------------------------------- |
| `mgs1` | Metal Gear Solid (PS1, 1998) | Mint-on-black codec, the game's pixel caps, 7-segment readouts |
| `mgs2` | MGS2: Sons of Liberty (2001) | Steel-teal frames, thin extended menu caps                     |
| `mgs3` | MGS3: Snake Eater (2004)     | Olive drab field viewer, cream selection bars                  |

Structure and approach follow [materia-ui](https://github.com/bruceblay/materia-ui) (the FF7 equivalent).

**Live docs:** https://w3cdotorg.github.io/mgs-ui/

| MGS1                                               | MGS2                                               | MGS3                                               |
| -------------------------------------------------- | -------------------------------------------------- | -------------------------------------------------- |
| ![mgs-ui, MGS1 theme](./docs/screenshots/mgs1.png) | ![mgs-ui, MGS2 theme](./docs/screenshots/mgs2.png) | ![mgs-ui, MGS3 theme](./docs/screenshots/mgs3.png) |

## Packages

- [`@w3cdotorg/mgs-ui`](./packages/react): React components, hooks and synthesized sound effects
- [`@w3cdotorg/mgs-ui-css`](./packages/css): framework-free CSS, tokens and fonts
- [`apps/playground`](./apps/playground): documentation site (deployed to GitHub Pages)

## Quick start

```bash
npm install @w3cdotorg/mgs-ui
```

```tsx
import '@w3cdotorg/mgs-ui/styles.css'
import { ThemeRoot, SoundProvider, Panel, Button } from '@w3cdotorg/mgs-ui'

export function App() {
  return (
    <ThemeRoot theme="mgs1">
      <SoundProvider defaultEnabled>
        <Panel title="Mission">
          <Button>Start</Button>
        </Panel>
      </SoundProvider>
    </ThemeRoot>
  )
}
```

Switch eras by changing `theme` (or the `data-mgs-theme` attribute on any element).
Every visual value is a CSS custom property (`--mgs-*`, see `packages/css/src/tokens.css`).

## Development

```bash
pnpm install
pnpm dev        # docs site on http://localhost:5173/mgs-ui/
pnpm build      # CSS kit + React library
pnpm test
pnpm lint
```

Pushing to `main` builds and deploys the docs site to GitHub Pages
(`.github/workflows/deploy-pages.yml`). Pull requests run lint, build and tests
(`.github/workflows/ci.yml`). Releases to npm are tag-driven: see
[CONTRIBUTING.md](./CONTRIBUTING.md#releasing).

## Reference screenshots

Themes were tuned against captures of each game's codec, HUD and menus. Put reference captures in
`references/` for local visual comparison only. That folder is gitignored: game screenshots are
copyrighted and must never be committed.

## Disclaimer

Unofficial fan project. _Metal Gear_, _Metal Gear Solid_, _Sons of Liberty_ and _Snake Eater_ are
trademarks of Konami Digital Entertainment. mgs-ui is not affiliated with, sponsored or endorsed by
Konami. It ships no logos, artwork, character likenesses, dialogue, audio or other files taken from
the games: all visuals are original CSS/SVG and all sounds are synthesized at runtime.

## Fonts

Fonts keep their own licenses, separate from the MIT license of the code (details in
[`packages/css/fonts/FONTS.md`](./packages/css/fonts/FONTS.md)):

- The MGS1 theme uses **MGS1 Fonts** by [Andrew Gleeson](https://gleeson.itch.io/mgs1-fonts),
  fan recreations of the game's bitmap fonts, licensed under
  [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/). If you redistribute or modify
  those three font files, keep the credit and the same license.
- The MGS2 theme uses **MGS2 Menu**, a fan recreation of that game's menu lettering from Solid
  Snake's Game Shrine, redistributed under CC BY-SA 4.0 with the written permission of its author
  (see [`MGS2-MENU-FONT-LICENSE.txt`](./packages/css/fonts/MGS2-MENU-FONT-LICENSE.txt)).
- The title screen uses three more fonts by the same author, Steven Snape: **Metal Gear**,
  **Metal Gear Solid 2** and **Espionage**, also under CC BY-SA 4.0 by permission
  (see [`MGS-TITLE-FONTS-LICENSE.txt`](./packages/css/fonts/MGS-TITLE-FONTS-LICENSE.txt)). They
  imitate the lettering of the games' logos: use them for your own titles, not to reproduce
  those logos.
- Bruno Ace, Arimo, Share Tech Mono, Saira Stencil One and DSEG7 are under the SIL Open Font
  License 1.1.

## License

MIT
