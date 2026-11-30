# Layla Pancake — menu & order page

`index.html` is the finished page: one self-contained file (fonts and images inlined), no server or build step needed to host it. Upload it anywhere (Netlify, GitHub Pages, any static host) and point the QR code at it.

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
