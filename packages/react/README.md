# @w3cdotorg/mgs-ui

React 19 components for **mgs-ui**, an unofficial fan-made UI kit inspired by the menus of the
_Metal Gear Solid_ series, with three era themes (`mgs1`, `mgs2`, `mgs3`), keyboard-accessible
widgets and synthesized sound effects.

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

_Metal Gear_, _Metal Gear Solid_ and related names are trademarks of Konami Digital
Entertainment. This project is not affiliated with or endorsed by Konami and ships no
files taken from the games.

Fonts keep their own licenses (see `dist/fonts/FONTS.md`): the MGS1 theme uses "MGS1 Fonts" by
Andrew Gleeson (https://gleeson.itch.io/mgs1-fonts), fan recreations of the game's bitmap fonts
under CC BY-SA 4.0; the MGS2 theme uses "MGS2 Menu", and the title screen uses
"Metal Gear", "Metal Gear Solid 2" and "Espionage", all by Steven Snape (Solid Snake's Game Shrine)
under CC BY-SA 4.0 by permission of their author; the other fonts are under the SIL Open Font License 1.1.
