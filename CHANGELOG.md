# Changelog

All notable changes to `@w3cdotorg/mgs-ui` and `@w3cdotorg/mgs-ui-css` are listed here.
Both packages are always released together under the same version.

## 0.3.0 - 2026-12-14

- `TitleScreen` uses the title lettering of the era in the MGS1 and MGS2 themes, with a new
  `subtitle` prop for the second line of the title. New tokens: `--mgs-font-title`,
  `--mgs-font-title-sub` and `--mgs-font-kicker`.
- Bundles three more fonts by Steven Snape ("Metal Gear", "Metal Gear Solid 2", "Espionage")
  under CC BY-SA 4.0 by permission of their author.

## 0.2.0 - 2026-12-14

- New components from the save, briefing and game-over screens: `ChoiceList` (the "SAVE / DO NOT
  SAVE" prompt), `GameOver`, `SaveScreen` with `StatusPill`, `BriefingFile` and `MissionLog`.
- HUD details corrected against the official online manuals of the three games: MGS2 status
  plate with a depleting gauge, blue item windows, thin life bar, teal radar with blue vision
  cones, list-style option menu and codec readout; MGS1 alert panels and radar colours, codec
  tuning arrows; MGS3 status plate, life and stamina bars, item windows.
- `AlertStatus` panel colours now come from each game's HUD art instead of the UI state tokens.

## 0.1.1 - 2026-12-12

- The MGS2 theme uses the "MGS2 Menu" font (Solid Snake's Game Shrine), redistributed under
  CC BY-SA 4.0 with the written permission of its author. Its display scale is snapped to the
  sizes where that face is sharpest.

## 0.1.0 - 2026-12-11

- First release: framework-free CSS kit and React 19 component library.
- Three era themes (`mgs1`, `mgs2`, `mgs3`) switched with `data-mgs-theme` / `ThemeRoot`.
- Base, form, overlay, menu, navigation and data components, plus tactical components
  (codec, radar, alert status, item selector, HUD, survival viewer...).
- Synthesized sound effects (`SoundProvider`, `useSound`).
- Themes tuned side by side against reference captures of each game's codec, HUD and menus.
- The MGS1 theme uses "MGS1 Fonts" by Andrew Gleeson (CC BY-SA 4.0), recreations of the game's
  bitmap fonts.
