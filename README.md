# Malik Hashir Shakeel, portfolio

A portfolio that works like a labelled document: names, organisations, skills,
numbers and dates are marked up the way a named entity model would mark them,
and the same five labels turn up as 3D objects, charts and games.

Live at https://malikhashirportfolio.vercel.app

## Run it

```bash
npm install
npm run dev
```

## Where things are

| What | Where |
| --- | --- |
| All text, skills, courses, projects and links | `lib/content.ts` |
| Colours, palettes and layout | `app/globals.css` |
| Look settings (palette, hue, labels, size, motion, 3D) | `lib/lookscript.ts`, `lib/look.ts`, `components/Studio.tsx` |
| 3D scenes | `components/three/` |
| Project demos | `components/demos/` |
| Games | `components/play/` |
| Resume and transcript files | `public/`, page images in `assets/` |

In `lib/content.ts`, `{org|Techlogix}` labels a piece of text. The keys are
`per`, `loc`, `org`, `skill`, `num` and `date`.

## How the 3D works

`components/three/Scene.tsx` loads a scene only when it is nearly on screen,
shows real build progress, and keeps the flat version if 3D is switched off,
WebGL is missing or the graphics context is lost. `stage.ts` holds what every
scene shares: a render loop that sleeps when nothing moves or the canvas is off
screen, resizing, colours read from CSS, and clean-up.

## The digit network

`lib/digitnet.ts` is a real convolutional network with 2,886 weights, trained
in PyTorch on the UCI digits that come with scikit-learn. It reads 358 of 360
held-out digits correctly and runs in plain TypeScript.

## Changing colours

Each palette is a block of values ending in `0` in `app/globals.css`, once for
light and once for dark. Text on `--bg` and `--panel` needs a contrast of at
least 4.5, and `--ink` has to stay readable on all five label colours. Swatches
in the look panel repeat the five label colours under `data-swatch`.

## Contact form

Messages go through EmailJS. Its IDs are public by design and can be replaced
with `NEXT_PUBLIC_EMAILJS_SERVICE_ID`, `NEXT_PUBLIC_EMAILJS_TEMPLATE_ID` and
`NEXT_PUBLIC_EMAILJS_PUBLIC_KEY`.
