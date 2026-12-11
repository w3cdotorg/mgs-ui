# @w3cdotorg/mgs-ui-css

Framework-free CSS for **mgs-ui**, an unofficial fan-made UI kit inspired by the menus of the
*Metal Gear Solid* series. Three era themes: `mgs1`, `mgs2`, `mgs3`.

```html
<link rel="stylesheet" href="node_modules/@w3cdotorg/mgs-ui-css/dist/mgs.css" />
<body class="mgs-root" data-mgs-theme="mgs1">
  <div class="mgs-panel">
    <div class="mgs-panel__title">Codec</div>
    <button class="mgs-button">Start mission</button>
  </div>
</body>
```

Every value is a CSS custom property (`--mgs-*`); see `src/tokens.css`.

*Metal Gear*, *Metal Gear Solid* and related names are trademarks of Konami Digital
Entertainment. This project is not affiliated with or endorsed by Konami and ships no
assets from the games. Fonts are under the SIL Open Font License 1.1.
