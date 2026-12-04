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

**Other videos** (`public/videos/`, listed in `src/data/videos.json`):

- `cross_identity/identity{1,2,3}.mp4`, each with its reference image `cross_identity/identity{1,2,3}.png`
  (`python preprocess/pt_to_image.py <ref.pt> --out_dir website/public/videos/cross_identity`, then rename)
- `multiview/{front,left,right}.mp4`

While `"useSample": true` in `videos.json`, every video slot plays `videos/placeholder.mp4`. Set it to `false` once
the real videos are in place. Use H.264 MP4 (`ffmpeg -i in.mp4 -c:v libx264 -pix_fmt yuv420p -c:a aac out.mp4`).

The repo's `.gitignore` ignores `*.mp4`, so add videos with `git add -f` or host them elsewhere.

**Streaming performance:** the latency / RTF table is `perf` in `src/App.vue` (same numbers as the paper's
streaming table); the notes under it are in the template.

The page is anonymous for review (no authors, no BibTeX). Add them back after the decision.
