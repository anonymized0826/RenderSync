<template>
  <video
    v-if="kind === 'video' && !missing"
    class="media"
    :src="url"
    controls
    playsinline
    preload="metadata"
    @error="missing = true"
  ></video>
  <img v-else-if="kind === 'image' && !missing" class="media" :src="url" :alt="alt" loading="lazy" @error="missing = true" />

  <!-- Placeholder until the file exists in public/ -->
  <div v-else class="placeholder" :style="{ aspectRatio: aspect }" role="img" :aria-label="`Placeholder: ${alt}`">
    <svg viewBox="0 0 16 16" aria-hidden="true">
      <path v-if="kind === 'video'" d="M6.79 5.093A.5.5 0 0 0 6 5.5v5a.5.5 0 0 0 .79.407l3.5-2.5a.5.5 0 0 0 0-.814l-3.5-2.5zM0 4a2 2 0 0 1 2-2h12a2 2 0 0 1 2 2v8a2 2 0 0 1-2 2H2a2 2 0 0 1-2-2V4zm15 0a1 1 0 0 0-1-1H2a1 1 0 0 0-1 1v8a1 1 0 0 0 1 1h12a1 1 0 0 0 1-1V4z" />
      <path v-else d="M6.002 5.5a1.5 1.5 0 1 1-3 0 1.5 1.5 0 0 1 3 0zM2.002 1a2 2 0 0 0-2 2v10a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V3a2 2 0 0 0-2-2h-12zm12 1a1 1 0 0 1 1 1v6.5l-3.777-1.947a.5.5 0 0 0-.577.093l-3.71 3.71-2.66-1.772a.5.5 0 0 0-.63.062L1.002 12V3a1 1 0 0 1 1-1h12z" />
    </svg>
    <span class="label">{{ alt }}</span>
    <code class="path">public{{ src }}</code>
  </div>
</template>

<script setup>
import { computed, ref } from 'vue'

const props = defineProps({
  kind: { type: String, default: 'video' }, // 'video' | 'image'
  src: { type: String, required: true }, // path under public/, e.g. /videos/x.mp4
  alt: { type: String, default: '' },
  aspect: { type: String, default: '1 / 1' }, // placeholder shape
})

const missing = ref(false)

const url = computed(() => {
  const base = import.meta.env.BASE_URL || '/'
  return (base.endsWith('/') ? base : base + '/') + props.src.replace(/^\//, '')
})
</script>

<style scoped>
.media {
  display: block;
  width: 100%;
  height: auto;
  border-radius: 6px;
  background: #000000;
}

img.media {
  box-sizing: border-box; /* keep the border inside, so images line up with videos */
  background: #ffffff;
  border: 1px solid var(--line, #e6e6e6);
}

.placeholder {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 6px;
  width: 100%;
  padding: 12px;
  box-sizing: border-box;
  border: 1.5px dashed #c8c8c8;
  border-radius: 6px;
  background: #f1f3f4;
  color: var(--muted, #5f6368);
  text-align: center;
}

.placeholder svg {
  width: 28px;
  height: 28px;
  fill: #9aa0a6;
}

.label {
  font-size: 13.5px;
  font-weight: 500;
}

.path {
  font-family: 'Noto Sans Mono', ui-monospace, SFMono-Regular, Menlo, monospace;
  font-size: 11px;
  color: #9aa0a6;
  word-break: break-all;
}
</style>
