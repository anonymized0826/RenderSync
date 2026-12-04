<template>
  <div class="page">
    <!-- Hero -->
    <header class="hero">
      <div class="wrap">
        <h1 class="title">
          <span class="title-name">RenderSync</span>: Streaming
          FLAME-to-Gaussian Avatars with Renderer-Guided Audio-Driven Motion
        </h1>

        <div class="authors">
          Anonymous submission
        </div>

        <nav class="links">
          <template v-for="link in links" :key="link.label">
            <span
              v-if="!link.href"
              class="link-btn link-btn-disabled"
              aria-disabled="true"
            >
              <svg viewBox="0 0 16 16" aria-hidden="true">
                <path :d="link.icon" />
              </svg>
              <span>{{ link.label }}</span>
              <span class="soon">Soon</span>
            </span>
            <a
              v-else
              :href="link.href"
              :target="link.external ? '_blank' : undefined"
              :rel="link.external ? 'noopener noreferrer' : undefined"
              class="link-btn"
            >
              <svg viewBox="0 0 16 16" aria-hidden="true">
                <path :d="link.icon" />
              </svg>
              <span>{{ link.label }}</span>
            </a>
          </template>
        </nav>
      </div>
    </header>

    <main>
      <!-- Abstract -->
      <section class="section">
        <div class="wrap">
          <h2 class="section-title">Abstract</h2>
          <p class="abstract">
            Audio-driven face animation has recently benefited from advances in
            audio-to-motion modeling and photorealistic neural rendering.
            However, these components are often designed in isolation, making it
            difficult to construct modular systems that operate under strict
            streaming constraints. In this work, we present a streaming
            framework that bridges audio-driven FLAME motion prediction with 3D
            Gaussian avatar rendering. A causal audio encoder and motion
            predictor process speech in 40 ms steps, with a configurable
            look-ahead (0–200 ms) that trades latency for accuracy. To improve
            lip synchronization, a refinement module predicts residual
            corrections to the FLAME motion and is trained with supervision from
            rendered frames. This design keeps motion prediction in an explicit
            FLAME parameter space while keeping the Gaussian renderer frozen,
            allowing the same trained motion and refinement modules to be reused
            across identities without per-subject fine-tuning. Our framework
            runs in real time on a single RTX 4090 GPU, with an RTF of at most
            0.80 and an end-to-end latency of 72–272 ms depending on the look-ahead, providing a
            practical solution for low-latency audio-driven avatar animation
            with explicit 3D motion control.
          </p>
        </div>
      </section>

      <!-- Method -->
      <section class="section" id="method">
        <div class="wrap wrap-wide">
          <h2 class="section-title">Method</h2>
          <figure class="figure">
            <MediaSlot
              kind="image"
              src="/figures/overview.png"
              alt="Figure 1: RenderSync overview"
              aspect="16 / 7"
            />
            <figcaption>
              <b>Figure 1.</b> Overview of RenderSync. The Streaming
              Audio-to-FLAME (SA2F) module predicts FLAME motion parameters from
              streaming audio using a causal motion encoder. The Audio-Visual
              Synchronization Module (AVSM) refines the coarse motion through
              residual correction with audio guidance. A fixed renderer converts
              the refined motion into photorealistic frames, enabling real-time
              streaming inference.
            </figcaption>
          </figure>
        </div>
      </section>

      <!-- Comparison -->
      <section class="section section-alt" id="videos">
        <div class="wrap wrap-wide">
          <h2 class="section-title">Comparison</h2>
          <p class="section-lead">
            Self-driven reconstruction on FaceForensics++: each method is driven
            by the clip’s own audio. <i>Ours (+GT pose)</i> uses the head and
            eye pose of the ground-truth tracking; all other methods use no
            ground-truth pose.
          </p>
          <div
            v-for="(sample, i) in videos.comparison.samples"
            :key="sample"
            class="compare"
            :ref="(el) => (groups[sample] = el)"
          >
            <div class="compare-head">
              <div class="compare-label">Sample {{ i + 1 }}</div>
              <button class="play-btn" type="button" @click="toggleGroup(sample)">
                {{ playing[sample] ? "❚❚ Pause all" : "▶ Play all" }}
              </button>
            </div>
            <div class="compare-row">
              <figure
                v-for="m in videos.comparison.methods"
                :key="m.key"
                class="video-cell"
                :class="{ ours: m.key.startsWith('ours') && m.key !== 'ours_no_avsm', 'new-row': m.newRow }"
              >
                <figcaption>
                  {{ m.label }}<span v-if="m.venue" class="venue">{{ m.venue }}</span>
                </figcaption>
                <MediaSlot
                  :src="`/comparisons/${sample}/${m.file}.mp4`"
                  :data-audio="m.key === 'ours' ? '' : null"
                  :alt="`Sample ${i + 1}: ${m.label}`"
                />
              </figure>
            </div>
          </div>
        </div>
      </section>

      <!-- Cross-identity -->
      <section class="section" id="cross-identity">
        <div class="wrap wrap-wide">
          <h2 class="section-title">Cross-identity</h2>
          <p class="section-lead">
            One reference image per avatar, driven by audio from a different
            utterance. No per-subject fine-tuning.
          </p>
          <div class="video-grid video-grid-pairs">
            <figure
              v-for="v in videos.crossIdentity"
              :key="v.src"
              class="video-cell"
            >
              <div class="pair">
                <div>
                  <div class="pair-label">Reference</div>
                  <MediaSlot
                    kind="image"
                    :src="v.reference"
                    :alt="`${v.title}: reference`"
                  />
                </div>
                <div>
                  <div class="pair-label">Generated</div>
                  <MediaSlot :src="videoSrc(v.src)" :alt="v.title" />
                </div>
              </div>
              <figcaption>{{ v.title }}</figcaption>
            </figure>
          </div>
        </div>
      </section>

      <!-- Multi-view -->
      <section class="section section-alt" id="multiview">
        <div class="wrap wrap-wide">
          <h2 class="section-title">Multi-view</h2>
          <p class="section-lead">
            Motion is predicted as explicit FLAME parameters, so the same
            trajectory can be rendered from any viewpoint.
          </p>
          <div class="video-grid">
            <figure
              v-for="v in videos.multiview"
              :key="v.src"
              class="video-cell"
            >
              <MediaSlot
                :src="videoSrc(v.src)"
                :alt="`Multi-view: ${v.title}`"
              />
              <figcaption>{{ v.title }}</figcaption>
            </figure>
          </div>
        </div>
      </section>

      <!-- Streaming performance -->
      <section class="section" id="latency">
        <div class="wrap">
          <h2 class="section-title">Streaming performance</h2>
          <p class="section-lead">
            Measured on one RTX 4090 at 25 fps. Audio arrives in 40 ms chunks;
            latency is the p95 time from the arrival of a frame’s audio to its
            rendered output.
          </p>
          <div class="table-scroll">
            <table class="perf">
              <thead>
                <tr>
                  <th rowspan="2" class="left">Method</th>
                  <th colspan="3" class="group">Latency (ms) ↓</th>
                  <th colspan="2" class="group">RTF ↓</th>
                </tr>
                <tr>
                  <th>Look-ahead</th>
                  <th>Compute</th>
                  <th>Total</th>
                  <th>Motion</th>
                  <th>+Render</th>
                </tr>
              </thead>
              <tbody>
                <tr v-for="r in perf" :key="r.method" :class="{ ours: r.ours, 'group-start': r.groupStart }">
                  <td class="left">{{ r.method }}</td>
                  <td v-if="r.offline" colspan="3" class="muted">offline</td>
                  <template v-else>
                    <td>{{ r.la }}</td>
                    <td>{{ r.compute }}</td>
                    <td :class="{ best: r.bestTotal }">{{ r.total }}</td>
                  </template>
                  <td>{{ r.rtfMotion }}</td>
                  <td :class="{ best: r.bestRtf }">{{ r.rtfRender }}</td>
                </tr>
              </tbody>
            </table>
          </div>
          <ul class="notes">
            <li>
              <b>Total latency</b> = 40 ms audio chunk + look-ahead + compute.
              Look-ahead trades latency for lip-sync accuracy and is set per
              model (0, 80 or 200 ms).
            </li>
            <li>
              <b>Where the compute goes</b> (LA 0, per 40 ms frame): audio
              encoder 9.9 ms, SA2F 4.6 ms, AVSM 2.1 ms, Gaussian rendering
              13.9 ms, other 1.2 ms.
            </li>
            <li>
              <b>RTF</b> = processing time / audio duration; below 1 is real
              time. Ditto generates 10 frames per diffusion window, so each
              frame waits for 480–840 ms of future audio. SadTalker processes
              the whole clip offline.
            </li>
          </ul>
        </div>
      </section>

    </main>
  </div>
</template>

<script setup>
import { reactive } from "vue";
import MediaSlot from "./components/MediaSlot.vue";
import videos from "./data/videos.json";

// Figures go in public/figures/, videos in public/videos/ (paths in data/videos.json).
// Anything missing is shown as a labeled placeholder.
// While useSample is true every video slot plays the same sample clip (except Comparison, which has real videos).
const videoSrc = (path) => (videos.useSample ? videos.sample : path);

// Comparison "Play all": start every video of a sample together and keep them in step with one lead video, the
// only one with sound (Ours, marked data-audio); several copies of the same speech would echo.
const groups = {};
const playing = reactive({});
const toggleGroup = (key) => {
  const vids = groups[key] ? [...groups[key].querySelectorAll("video")] : [];
  if (!vids.length) return;
  const lead = vids.find((v) => v.hasAttribute("data-audio")) || vids[0];
  if (playing[key]) {
    playing[key] = false;
    vids.forEach((v) => v.pause());
    return;
  }
  const t = lead.ended ? 0 : lead.currentTime;
  vids.forEach((v) => {
    v.muted = v !== lead;
    v.currentTime = Math.min(t, v.duration || t);
    v.play().catch(() => {});
  });
  lead.onpause = () => {      // the lead's own controls (or its end) stop the whole sample
    if (!playing[key]) return;
    playing[key] = false;
    vids.forEach((v) => v.pause());
  };
  playing[key] = true;
  const sync = () => {
    if (!playing[key]) return;
    vids.forEach((v) => {
      if (v !== lead && !v.ended && lead.currentTime < v.duration && Math.abs(v.currentTime - lead.currentTime) > 0.08) {
        v.currentTime = lead.currentTime;
      }
    });
    requestAnimationFrame(sync);
  };
  requestAnimationFrame(sync);
};

// Streaming performance (one RTX 4090, 25 fps); same numbers as the paper's streaming table.
const perf = [
  { method: "SadTalker", offline: true, rtfMotion: "0.032", rtfRender: "2.35" },
  { method: "Ditto", la: "480–840", compute: "–", total: "982", rtfMotion: "–", rtfRender: "0.68", bestRtf: true },
  { method: "Ours (LA 0)", la: "0", compute: "31.6", total: "72", rtfMotion: "0.41", rtfRender: "0.79", ours: true, groupStart: true, bestTotal: true },
  { method: "Ours (LA 80)", la: "80", compute: "32.5", total: "154", rtfMotion: "0.42", rtfRender: "0.80", ours: true },
  { method: "Ours (LA 200)", la: "200", compute: "31.8", total: "272", rtfMotion: "0.42", rtfRender: "0.80", ours: true },
];

const links = [
  {
    label: "Method",
    href: "#method",
    icon: "M2 2.5A.5.5 0 0 1 2.5 2h11a.5.5 0 0 1 0 1h-11A.5.5 0 0 1 2 2.5zm0 4A.5.5 0 0 1 2.5 6h11a.5.5 0 0 1 0 1h-11A.5.5 0 0 1 2 6.5zm0 4a.5.5 0 0 1 .5-.5h7a.5.5 0 0 1 0 1h-7a.5.5 0 0 1-.5-.5zm0 4a.5.5 0 0 1 .5-.5h7a.5.5 0 0 1 0 1h-7a.5.5 0 0 1-.5-.5z",
  },
  {
    label: "Videos",
    href: "#videos",
    icon: "M6.79 5.093A.5.5 0 0 0 6 5.5v5a.5.5 0 0 0 .79.407l3.5-2.5a.5.5 0 0 0 0-.814l-3.5-2.5zM0 4a2 2 0 0 1 2-2h12a2 2 0 0 1 2 2v8a2 2 0 0 1-2 2H2a2 2 0 0 1-2-2V4zm15 0a1 1 0 0 0-1-1H2a1 1 0 0 0-1 1v8a1 1 0 0 0 1 1h12a1 1 0 0 0 1-1V4z",
  },
  {
    label: "Latency",
    href: "#latency",
    icon: "M1 14.5a.5.5 0 0 0 .5.5h13a.5.5 0 0 0 0-1H2V1.5a.5.5 0 0 0-1 0v13zM4 9.5a.5.5 0 0 1 .5-.5h1a.5.5 0 0 1 .5.5V13H4V9.5zm3.5-3a.5.5 0 0 1 .5-.5h1a.5.5 0 0 1 .5.5V13h-2V6.5zm3.5-3a.5.5 0 0 1 .5-.5h1a.5.5 0 0 1 .5.5V13h-2V3.5z",
  },
];
</script>

<style scoped>
.page {
  --ink: #1a1a1a;
  --muted: #5f6368;
  --line: #e6e6e6;
  --alt: #fafafa;
  --link: #1a5fb4;

  min-height: 100vh;
  background: #ffffff;
  color: var(--ink);
  font-family:
    "Noto Sans",
    -apple-system,
    BlinkMacSystemFont,
    "Segoe UI",
    sans-serif;
  font-size: 16px;
  line-height: 1.6;
}

.wrap {
  max-width: 860px;
  margin: 0 auto;
  padding: 0 max(20px, env(safe-area-inset-right, 0px)) 0
    max(20px, env(safe-area-inset-left, 0px));
}

.wrap-wide {
  max-width: 1040px;
}

a {
  color: var(--link);
  text-decoration: none;
}

a:hover {
  text-decoration: underline;
}

code {
  font-family: "Noto Sans Mono", ui-monospace, SFMono-Regular, Menlo, monospace;
  font-size: 0.88em;
}

/* Hero */
.hero {
  padding: 72px 0 48px;
  text-align: center;
}

.title {
  font-family: "Google Sans", "Noto Sans", sans-serif;
  font-size: 40px;
  font-weight: 600;
  line-height: 1.25;
  letter-spacing: -0.5px;
  margin: 0 auto 24px;
  max-width: 820px;
  text-wrap: balance;
}

.title-name {
  font-weight: 700;
}

.authors {
  display: flex;
  flex-wrap: wrap;
  justify-content: center;
  gap: 4px 22px;
  font-size: 18px;
}

.links {
  display: flex;
  flex-wrap: wrap;
  justify-content: center;
  gap: 10px;
  margin-top: 28px;
}

.link-btn {
  display: inline-flex;
  align-items: center;
  gap: 8px;
  padding: 8px 20px;
  border-radius: 999px;
  background: #363636;
  color: #ffffff;
  font-size: 15px;
  font-weight: 500;
  transition: background 0.15s ease;
}

.link-btn:hover {
  background: #111111;
  color: #ffffff;
  text-decoration: none;
}

.link-btn svg {
  width: 16px;
  height: 16px;
  fill: currentColor;
}

.link-btn-disabled,
.link-btn-disabled:hover {
  background: #8a8a8a;
  cursor: default;
}

.soon {
  font-size: 11px;
  font-weight: 600;
  padding: 0 7px;
  border-radius: 999px;
  background: rgba(255, 255, 255, 0.22);
}

.link-btn:focus-visible {
  outline: 2px solid var(--link);
  outline-offset: 2px;
}

/* Sections */
.section {
  padding: 56px 0;
}

.section-alt {
  background: var(--alt);
  border-top: 1px solid var(--line);
  border-bottom: 1px solid var(--line);
}

.section-title {
  font-family: "Google Sans", "Noto Sans", sans-serif;
  font-size: 28px;
  font-weight: 600;
  text-align: center;
  margin: 0 0 24px;
}

.abstract {
  text-align: justify;
  hyphens: auto;
  margin: 0;
}

/* Figures */
.figure {
  display: block;
  margin: 0;
}

.figure figcaption {
  max-width: 860px;
  margin: 18px auto 0;
  font-size: 14.5px;
  line-height: 1.65;
  color: #3c4043;
  text-align: justify;
}

/* Videos */
.section-lead {
  text-align: center;
  color: var(--muted);
  margin: -12px auto 28px;
  max-width: 720px;
}

.compare + .compare {
  margin-top: 28px;
}

.compare-head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-bottom: 8px;
}

.compare-label {
  font-size: 12px;
  font-weight: 600;
  letter-spacing: 0.6px;
  text-transform: uppercase;
  color: var(--muted);
}

.play-btn {
  padding: 4px 14px;
  border: 1px solid #d0d0d0;
  border-radius: 999px;
  background: #ffffff;
  color: var(--ink);
  font: inherit;
  font-size: 13px;
  cursor: pointer;
}

.play-btn:hover {
  border-color: var(--ink);
}

.play-btn:focus-visible {
  outline: 2px solid var(--link);
  outline-offset: 2px;
}

.compare-row {
  display: grid;
  /* 4 columns: GT + baselines on the first row (left), ours on the second (shifted right by one) */
  grid-template-columns: repeat(4, 1fr);
  gap: 12px 16px;
  align-items: end; /* videos line up even if a caption wraps */
}

.compare-row .new-row {
  grid-column-start: 2;
}

.venue {
  margin-left: 6px;
  font-size: 12px;
  font-weight: 400;
  color: var(--muted);
}

.video-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(240px, 1fr));
  gap: 16px;
}

.video-cell {
  margin: 0;
  min-width: 0;
}

/* Reference image next to its generated video */
.video-grid-pairs {
  grid-template-columns: repeat(auto-fit, minmax(300px, 1fr));
}

.pair {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 8px;
}

.pair-label {
  font-size: 12px;
  font-weight: 600;
  letter-spacing: 0.6px;
  text-transform: uppercase;
  color: var(--muted);
  margin-bottom: 4px;
}

.video-cell figcaption {
  margin: 6px 0;
  font-size: 14px;
  font-weight: 500;
  text-align: center;
  color: #3c4043;
}

.video-cell.ours figcaption {
  color: var(--link);
  font-weight: 600;
}

/* Streaming performance */
.table-scroll {
  overflow-x: auto;
}

.perf {
  width: 100%;
  border-collapse: collapse;
  font-size: 15px;
  font-variant-numeric: tabular-nums;
  white-space: nowrap;
}

.perf th,
.perf td {
  padding: 8px 12px;
  text-align: center;
}

.perf .left {
  text-align: left;
}

.perf thead tr:first-child th {
  border-top: 2px solid var(--ink);
}

.perf thead tr:last-child th {
  border-bottom: 1px solid var(--ink);
  font-weight: 500;
  font-size: 13.5px;
  color: var(--muted);
}

.perf th.group {
  font-weight: 600;
  border-bottom: 1px solid var(--line);
}

.perf thead th[rowspan] {
  border-bottom: 1px solid var(--ink);
  vertical-align: bottom;
}

.perf tbody tr:last-child td {
  border-bottom: 2px solid var(--ink);
}

.perf tr.group-start td {
  border-top: 1px solid var(--line);
}

.perf tr.ours td.left {
  color: var(--link);
  font-weight: 600;
}

.perf .best {
  font-weight: 700;
}

.perf .muted {
  color: var(--muted);
  font-style: italic;
}

.notes {
  margin: 24px 0 0;
  padding-left: 20px;
  font-size: 14.5px;
  line-height: 1.65;
  color: #3c4043;
}

.notes li + li {
  margin-top: 6px;
}

/* Responsive */
@media (max-width: 640px) {
  .hero {
    padding: 48px 0 32px;
  }

  .title {
    font-size: 28px;
  }

  .authors {
    font-size: 16px;
  }

  .section {
    padding: 40px 0;
  }

  .section-title {
    font-size: 24px;
  }

  .compare-row {
    grid-template-columns: repeat(2, 1fr);
  }

  .compare-row .new-row {
    grid-column-start: auto;
  }

  .abstract,
  .figure figcaption,
  .notes {
    text-align: left;
  }
}
</style>
