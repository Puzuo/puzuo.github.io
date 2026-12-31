<script setup>
import { computed, nextTick, onBeforeUnmount, onMounted, ref, watch } from 'vue'
import { Check, ChevronDown } from '@lucide/vue'

const props = defineProps({
  modelValue: { type: String, default: '' },
  options: { type: Array, required: true },
  ariaLabel: { type: String, default: '' },
})
const emit = defineEmits(['update:modelValue'])

const root = ref(null)
const trigger = ref(null)
const list = ref(null)
const open = ref(false)
const active = ref(0)
const scroll = ref({ top: 0, height: 0, client: 0 })

const selectedIndex = computed(() => Math.max(0, props.options.findIndex((o) => o.value === props.modelValue)))
const label = computed(() => props.options[selectedIndex.value]?.label || '')
const thumbHeight = computed(() =>
  scroll.value.height > scroll.value.client && scroll.value.client
    ? Math.max(28, (scroll.value.client / scroll.value.height) * scroll.value.client)
    : 0,
)
const thumbTop = computed(() => {
  const { top, height, client } = scroll.value
  const room = client - thumbHeight.value
  return room > 0 && height > client ? (top / (height - client)) * room : 0
})
function syncScroll() {
  const el = list.value
  if (el) scroll.value = { top: el.scrollTop, height: el.scrollHeight, client: el.clientHeight }
}

function show() {
  open.value = true
  active.value = selectedIndex.value
  nextTick(() => {
    const el = list.value
    el?.querySelector('[aria-selected="true"]')?.scrollIntoView({ block: 'nearest' })
    syncScroll()
    requestAnimationFrame(syncScroll)
  })
}
function close(focus = false) {
  open.value = false
  if (focus) trigger.value?.focus()
}
function choose(option) {
  emit('update:modelValue', option.value)
  close(true)
}
function move(step) {
  const count = props.options.length
  active.value = (active.value + step + count) % count
  nextTick(() => list.value?.children[active.value]?.scrollIntoView({ block: 'nearest' }))
}
function onKeydown(event) {
  if (event.key === 'Escape') {
    if (open.value) {
      event.preventDefault()
      close(true)
    }
    return
  }
  if (event.key === 'Tab') {
    close()
    return
  }
  const keys = ['ArrowDown', 'ArrowUp', 'Home', 'End', 'Enter', ' ']
  if (!keys.includes(event.key)) return
  event.preventDefault()
  if (!open.value) {
    show()
    return
  }
  if (event.key === 'ArrowDown') move(1)
  else if (event.key === 'ArrowUp') move(-1)
  else if (event.key === 'Home') {
    active.value = 0
    nextTick(() => list.value?.children[0]?.scrollIntoView({ block: 'nearest' }))
  } else if (event.key === 'End') {
    active.value = props.options.length - 1
    nextTick(() => list.value?.children[active.value]?.scrollIntoView({ block: 'nearest' }))
  } else if (event.key === 'Enter' || event.key === ' ') choose(props.options[active.value])
}
let dragging = null
function startDrag(event) {
  const el = list.value
  const room = el && el.clientHeight - thumbHeight.value
  if (!el || !room) return
  dragging = { y: event.clientY, top: el.scrollTop, room, max: el.scrollHeight - el.clientHeight }
}
function moveDrag(event) {
  if (!dragging || !list.value) return
  list.value.scrollTop = dragging.top + ((event.clientY - dragging.y) / dragging.room) * dragging.max
}
function stopDrag() {
  dragging = null
}
function onOutside(event) {
  if (open.value && root.value && !root.value.contains(event.target)) close()
}
onMounted(() => {
  document.addEventListener('pointerdown', onOutside)
  window.addEventListener('pointermove', moveDrag)
  window.addEventListener('pointerup', stopDrag)
})
onBeforeUnmount(() => {
  document.removeEventListener('pointerdown', onOutside)
  window.removeEventListener('pointermove', moveDrag)
  window.removeEventListener('pointerup', stopDrag)
})
watch(
  () => props.modelValue,
  () => {
    if (open.value) active.value = selectedIndex.value
  },
)
</script>

<template>
  <div ref="root" class="select-wrap" @keydown="onKeydown">
    <button
      ref="trigger"
      type="button"
      class="select-trigger"
      :aria-label="ariaLabel"
      aria-haspopup="listbox"
      :aria-expanded="open"
      @click="open ? close() : show()"
    >
      <span>{{ label }}</span>
      <ChevronDown :size="16" aria-hidden="true" />
    </button>
    <div v-if="open" class="select-menu">
      <ul
        ref="list"
        class="select-list"
        role="listbox"
        :aria-label="ariaLabel"
        :aria-activedescendant="'select-option-' + active"
        @scroll="syncScroll"
      >
        <li
          v-for="(option, index) in options"
          :id="'select-option-' + index"
          :key="option.value"
          class="select-option"
          role="option"
          :aria-selected="option.value === modelValue"
          :data-active="index === active"
          @mousemove="active = index"
          @mousedown.prevent
          @click="choose(option)"
        >
          <span>{{ option.label }}</span>
          <Check v-if="option.value === modelValue" :size="15" aria-hidden="true" />
        </li>
      </ul>
      <div v-if="thumbHeight" class="select-scrollbar" aria-hidden="true">
        <span
          :style="{ height: thumbHeight + 'px', transform: 'translateY(' + thumbTop + 'px)' }"
          @pointerdown.prevent="startDrag"
        ></span>
      </div>
    </div>
  </div>
</template>

<style scoped>
.select-wrap {
  position: relative;
}
.select-trigger {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  min-width: 168px;
  padding: 10px 14px;
  border: 1px solid var(--vp-c-divider);
  border-radius: 10px;
  background: var(--vp-c-bg);
  color: var(--vp-c-text-1);
  font: inherit;
  font-size: 14px;
  line-height: 1.6;
  white-space: nowrap;
  cursor: pointer;
  transition: border-color 0.2s;
}
.select-trigger:hover {
  border-color: var(--vp-c-text-2);
}
.select-trigger:focus-visible,
.select-trigger[aria-expanded='true'] {
  border-color: var(--vp-c-brand-1);
  outline: none;
}
.select-trigger svg {
  flex: none;
  color: var(--vp-c-text-2);
  transition: transform 0.2s;
}
.select-trigger[aria-expanded='true'] svg {
  transform: rotate(180deg);
}
.select-menu {
  position: absolute;
  top: calc(100% + 6px);
  left: 0;
  z-index: 60;
  min-width: max(100%, 220px);
  padding: 6px;
  border: 1px solid var(--vp-c-divider);
  border-radius: 12px;
  background: var(--vp-c-bg-elv);
  box-shadow: 0 10px 34px #0a1a3821;
}
.select-menu::after {
  content: '';
  position: absolute;
  inset: auto 14px 1px 1px;
  height: 22px;
  border-radius: 0 0 11px 11px;
  background: linear-gradient(to top, var(--vp-c-bg-elv) 25%, transparent);
  pointer-events: none;
}
.select-list {
  max-height: 320px;
  margin: 0;
  padding: 0 12px 0 0;
  overflow-y: auto;
  overscroll-behavior: contain;
  list-style: none;
  scrollbar-width: none;
}
.select-list::-webkit-scrollbar {
  display: none;
}
.select-scrollbar {
  position: absolute;
  top: 6px;
  right: 4px;
  bottom: 6px;
  width: 6px;
  border-radius: 6px;
  background: color-mix(in srgb, var(--vp-c-divider) 55%, transparent);
  pointer-events: none;
}
.select-scrollbar span {
  position: absolute;
  inset-inline: 0;
  top: 0;
  border-radius: 6px;
  background: var(--vp-c-text-3);
  cursor: grab;
  pointer-events: auto;
  transition: background 0.2s;
}
.select-scrollbar span:hover,
.select-scrollbar span:active {
  background: var(--vp-c-text-2);
}
.select-scrollbar span:active {
  cursor: grabbing;
}
.select-option {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 18px;
  padding: 8px 10px;
  border-radius: 7px;
  color: var(--vp-c-text-1);
  font-size: 14px;
  line-height: 1.5;
  cursor: pointer;
  user-select: none;
}
.select-option[data-active='true'] {
  background: var(--vp-c-bg-soft);
}
.select-option[aria-selected='true'] {
  color: var(--vp-c-brand-1);
  font-weight: 600;
}
.select-option svg {
  flex: none;
  color: var(--vp-c-brand-1);
}
</style>
