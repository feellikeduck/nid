# Layla Pancake — menu & order page

The finished site is two files: `index.html` (fonts and images inlined) and `glass-buttons.css` (the Clutch glass buttons, imported by the page). Upload both together to any static host (Netlify, GitHub Pages…) and point the QR code at it.

## Change prices or the transfer number

Edit the `CONFIG` block near the top of the script in `src/page.html`:

```js
var CONFIG = {
  prices: { 10: 12, 15: 16, 20: 20 },   // SAR per box, by number of minis
  fruitPrice: 3,
  marshPrice: 2,
  laylaPhone: '0505960478'               // transfer + WhatsApp number
};
```

Then rebuild:

```sh
python3 layla/build.py
```

## Files

- `src/page.html` — the page source (HTML, CSS, JS)
- `src/assets/` — photos, the mini pancake, fruit and marshmallow art, fonts
- `src/FONT-LICENSES.txt` — OFL licenses for the embedded fonts (kept in the built file)
- `build.py` — inlines everything from `src/` into `index.html`
- `glass-buttons.css` — the Clutch glass buttons, unchanged. The page sets `class="dark"` on `<html>` and recolours `--accent` to Layla's honey in `src/page.html` (delete those two lines to get the Clutch lime)
