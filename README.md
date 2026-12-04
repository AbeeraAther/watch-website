# AURUM — Reference 01

A scroll-animated website for AURUM, a concept luxury watch: an automatic
watch in solid 18k gold with a hand-brushed sunburst dial.

**Live site:** https://abeeraather.github.io/watch-website/

## Sections

1. **Hero** — the watch turns as you scroll, with notes on the case, dial and bracelet.
2. **The anatomy** — the watch comes apart part by part.
3. **The movement** — close-up film of the movement and its key numbers.
4. **The dials** — scroll or click through Verde, Notte, Champagne and Onyx.
5. **Worn, not kept** — the watch on the wrist.
6. **Specifications, invitation and footer.**

## Built with

Next.js (static export), React, Tailwind CSS and GSAP ScrollTrigger.
Scroll animations draw WebP frame sequences onto a canvas.

## Run locally

```bash
npm install
npm run dev
```

Then open http://localhost:3100.

## Update the frames from a video

Put the clip in `public/video/`, then (needs ffmpeg):

```bash
npm run frames -- <clip-name> [fps]
```

## Publish

```bash
npm run deploy
```

Builds the site and pushes it to the `gh-pages` branch, which GitHub Pages serves.
