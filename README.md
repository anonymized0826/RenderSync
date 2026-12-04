# RenderSync website

Project page (Vue 3 + Vite).

```bash
npm install
npm run dev       # local preview
npm run build     # static site in dist/ (relative paths, works on GitHub Pages)
```

## Content

Text and method cards are in `src/App.vue`. Any figure or video that is not in `public/` yet shows as a placeholder
labeled with the file it expects.

**Figure:** put the method overview at `public/figures/overview.png`.

**Comparison videos:** `public/comparisons/<clip>/<file>.mp4`, copied unchanged from `evaluations/data/<file>/<clip>.mp4`
(`gt.mp4` from `evaluations/data/GT/videos/`). `file` per method and the clip list are in `src/data/videos.json`
(currently clips 467 and 432).

**Cross-identity:** `public/cross_identity/id{1,2,3}/{image.png,video.mp4}` (reference image and generated
video), listed in `src/data/videos.json`.

**Multi-view:** `public/multiview/multiview_e0_a{-30,0,30}.mp4`, from
`python scripts/infer_multiview.py --views "0,-30|0,0|0,30" --separate` (camera azimuth in the file name).

Use H.264 MP4 (`ffmpeg -i in.mp4 -c:v libx264 -pix_fmt yuv420p -c:a aac out.mp4`).

The main RenderSync repo ignores `*.mp4`; this website repo does not, so the videos are committed with the site.

**Streaming performance:** the latency / RTF table is `perf` in `src/App.vue` (same numbers as the paper's
streaming table); the notes under it are in the template.

The page is anonymous for review (no authors, no BibTeX). Add them back after the decision.
