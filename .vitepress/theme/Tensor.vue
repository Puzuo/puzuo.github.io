<template>
  <svg
    class="tensor"
    viewBox="0 0 600 456"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
    aria-hidden="true"
  >
    <defs>
      <pattern id="dots" width="18" height="18" patternUnits="userSpaceOnUse">
        <circle cx="9" cy="9" r=".95" fill="#b3c9ef" />
      </pattern>
      <radialGradient id="falloff">
        <stop offset=".48" stop-color="white" />
        <stop offset="1" stop-color="white" stop-opacity="0" />
      </radialGradient>
      <mask id="plane"><ellipse cx="300" cy="227" rx="298" ry="234" fill="url(#falloff)" /></mask>
      <filter id="soft" x="-40%" y="-60%" width="180%" height="220%">
        <feGaussianBlur stdDeviation="12" />
      </filter>
    </defs>
    <rect width="600" height="456" mask="url(#plane)" fill="url(#dots)" />
    <g stroke="#b4ccf7" stroke-width="1" stroke-linecap="round">
      <path
        d="M43 224l75-40 64 34 M66 290l59-32 53 29 M176 151l-56-30-50 27 M428 154l84-45 45 24 M412 249l72-39 57 30 M382 328l70 38 85-46"
      />
      <path stroke-dasharray="3 5" d="M76 327l92 50 89-48 M432 304l94-50 M66 188l81 43 M382 179l90-49" />
    </g>
    <g fill="white" stroke="#83a9ec" stroke-width="1.3">
      <circle v-for="[x, y] in points" :key="x" :cx="x" :cy="y" r="3.5" />
    </g>
    <path d="M130 323 300 232 470 323 300 414Z" filter="url(#soft)" fill="#406be2" opacity=".18" />
    <g stroke-linejoin="round">
      <g v-for="(tile, i) of tiles" :key="i" :transform="'translate(' + tile.x + ' ' + tile.y + ')'">
        <g :stroke="tile.colors[3]">
          <path :d="side(tile, -1)" :fill="tile.colors[1]" />
          <path :d="side(tile, 1)" :fill="tile.colors[2]" />
          <path :d="top(tile)" :fill="tile.colors[0]" />
        </g>
        <template v-if="i < 2">
          <g transform="scale(1 .53) rotate(45)" stroke="#83acf7" opacity=".6">
            <path
              v-for="n in 7"
              :key="n"
              :d="'M' + 31 * (n - 4) + ' -122v244M-122 ' + 31 * (n - 4) + 'h244'"
            />
          </g>
          <path d="M-174 0v-65M174 0v-65M0 92v-65" stroke="#6896ef" stroke-dasharray="3 4" />
        </template>
        <path v-if="tile.raised" d="M-40 0v47M40 0v47" stroke="#779df0" stroke-dasharray="3 4" />
      </g>
    </g>
  </svg>
</template>
<script setup>
const points = [
  [43, 224],
  [66, 290],
  [70, 148],
  [557, 133],
  [541, 240],
  [537, 320],
  [118, 184],
  [484, 210],
  [452, 366],
  [168, 377],
]
const tiles = [
  { x: 300, y: 300, w: 174, h: 19, colors: ['var(--plate1)', 'var(--edge1)', 'var(--edge2)', '#8ab2f7'] },
  { x: 300, y: 219, w: 174, h: 15, colors: ['var(--plate2)', 'var(--edge2)', 'var(--edge3)', '#709ff4'] },
]
const palette = [
  ['#edf5ff', '#c2daff', '#91baff', '#6395f3'],
  ['#cadfff', '#86b4ff', '#598dff', '#4680ed'],
  ['#89b4ff', '#5089fc', '#3268ed', '#2862e8'],
  ['#508eff', '#2965ef', '#1644c3', '#1b54ce'],
]
const levels = [
  [1, 2, 0, 1],
  [0, 3, 2, 0],
  [2, 1, 3, 2],
  [1, 0, 2, 1],
]
levels.forEach((row, i) =>
  row.forEach((level, j) => {
    const raised = i === 1 && j === 0
    tiles.push({
      x: 300 + (i - j) * 44,
      y: 122 + (i + j - 3) * 23.32 - (raised ? 47 : 0),
      raised,
      w: 40,
      h: 36,
      colors: palette[level],
    })
  }),
)
const side = ({ w, h }, s) =>
  'M' + w * s + ' 0 0 ' + w * 0.53 + 'v' + h + 'l' + w * s + ' ' + -w * 0.53 + 'Z'
const top = ({ w }) => 'M' + -w + ' 0 0 ' + -w * 0.53 + ' ' + w + ' 0 0 ' + w * 0.53 + 'Z'
</script>
