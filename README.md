# mgs-ui

[![License: MIT](https://img.shields.io/badge/license-MIT-3cf07a?style=flat-square)](./LICENSE)

An **unofficial, fan-made** UI kit for React 19 and plain CSS, inspired by the tactical-espionage
menus, codec screens and HUDs of the *Metal Gear Solid* series. A game selector switches between
three era themes:

| Theme  | Game (inspiration)              | Look |
|--------|---------------------------------|------|
| `mgs1` | Metal Gear Solid (PS1, 1998)    | Green phosphor codec, scanlines, pixel type |
| `mgs2` | MGS2: Sons of Liberty (2001)    | Cyan digital HUD, chamfered panels, crisp type |
| `mgs3` | MGS3: Snake Eater (2004)        | 1960s jungle, olive & khaki field gear, stencil type |

Structure and approach follow [materia-ui](https://github.com/bruceblay/materia-ui) (the FF7 equivalent).

**Live playground:** https://w3cdotorg.github.io/mgs-ui/

## Packages

- [`@w3cdotorg/mgs-ui`](./packages/react): React components, hooks and synthesized sound effects
- [`@w3cdotorg/mgs-ui-css`](./packages/css): framework-free CSS, tokens and OFL fonts
- [`apps/playground`](./apps/playground): interactive documentation site (deployed to GitHub Pages)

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
pnpm dev        # playground on http://localhost:5173/mgs-ui/
pnpm build      # CSS kit + React library
pnpm test
```

Pushing to `main` builds and deploys the playground to GitHub Pages
(`.github/workflows/deploy-pages.yml`). In the repository settings, set
**Pages → Source** to **GitHub Actions** once.

## Reference screenshots

Put reference captures in `references/` for local visual comparison only. That folder is
gitignored: game screenshots are copyrighted and must never be committed.

## Disclaimer

Unofficial fan project. *Metal Gear*, *Metal Gear Solid*, *Sons of Liberty* and *Snake Eater* are
trademarks of Konami Digital Entertainment. mgs-ui is not affiliated with, sponsored or endorsed by
Konami. It ships no logos, artwork, character likenesses, dialogue, audio or other assets from the
games: all visuals are original CSS/SVG and all sounds are synthesized at runtime. Fonts are under
the SIL Open Font License 1.1.

## License

MIT
