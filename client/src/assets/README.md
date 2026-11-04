# UniStay assets

Copy this whole folder to `client/src/assets/` (React + Tailwind).

## logo/
Extracted as vector paths straight from your storyboard, so it is identical to the design.
- `unistay-logo-white.svg/png`  full logo for dark backgrounds (hero panels, footer)
- `unistay-logo-black.svg/png`  full logo for light backgrounds (navbar, auth pages)
- `unistay-mark-white|black.svg/png`  the U + diamond mark alone
- `favicon.svg`, `favicon.ico`, `favicon-16/32/48.png`, `apple-touch-icon.png`, `icon-192.png`, `icon-512.png`
- `og-image.png`  1200x630 preview image for link sharing

Put in `client/index.html`:
```html
<link rel="icon" type="image/svg+xml" href="/favicon.svg" />
<link rel="icon" href="/favicon.ico" sizes="any" />
<link rel="apple-touch-icon" href="/apple-touch-icon.png" />
```
(Copy the favicon/icon files into `client/public/` so these paths work.)

Use the logo in React:
```jsx
import logo from "../assets/logo/unistay-logo-black.svg";
<img src={logo} alt="UniStay" className="h-8" />
```

## icons/
67 Lucide icons (same style as the storyboard): search, map-pin, bed, wifi, zap, heart, bell, calculator, etc.
Easiest in React: `npm install lucide-react` and import them as components. These SVG files are a backup / reference.

## images/storyboard/
Room photos cropped from your storyboard (clean, no UI on top):
hero-living-room, room-single-main / window / curtain / kitchen, studio-hamra, shared-loft.
They are low resolution (about 600-880 px source), fine for development and the demo.
Replace them with real, larger photos before presenting the final version.

## images/placeholders/
- `dorm-placeholder.jpg/svg`  shown when a listing has no photo
- `avatar-default.png/svg`  default user picture

## Fonts
Not included. Add to `index.html`:
```html
<link href="https://fonts.googleapis.com/css2?family=Plus+Jakarta+Sans:wght@400;500;600;700;800&display=swap" rel="stylesheet" />
```
