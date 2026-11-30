# Layla Pancake — menu & order page

The finished site is `index.html` (fonts and images inlined), `glass-buttons.css` (the Clutch glass buttons, imported by the page) and the `frames/` folder (the two scroll clips as image sequences). Upload them together to any static host (Netlify, GitHub Pages…) and point the QR code at it.

## Replace the scroll clips

```sh
sh layla/make_frames.sh clip1-honey.mov clip2-griddle.mp4
python3 layla/build.py
```

Clip 1 plays over the first 38% of the scroll, then crossfades into clip 2, which ends just before the order screen opens.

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
- `frames/a`, `frames/b` — clip 1 (16 fps) and clip 2 (12 fps) as 540×960 WebP frames, made by `make_frames.sh`
- `glass-buttons.css` — the Clutch glass buttons, unchanged. The page sets `class="dark"` on `<html>` and recolours `--accent` to Layla's honey in `src/page.html` (delete those two lines to get the Clutch lime)
