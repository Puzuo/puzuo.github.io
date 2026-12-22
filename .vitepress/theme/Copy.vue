<script setup>
import { ref, onBeforeUnmount } from 'vue'
import { Check, Copy } from '@lucide/vue'
import { useSite } from './site'
const props = defineProps({ text: String, source: Object })
const { t } = useSite()
const status = ref('')
let timer
async function copy(event) {
  try {
    if (navigator.clipboard) {
      await navigator.clipboard.writeText(props.text)
      status.value = 'done'
    } else {
      // HTTP previews may lack the async API. Keep the fallback inside the active dialog.
      const button = event.currentTarget
      const field = props.source || document.createElement('textarea')
      if (!props.source) {
        field.value = props.text
        field.readOnly = true
        field.style.cssText = 'position:fixed;top:0;left:0;opacity:0'
        button.parentElement.append(field)
      }
      try {
        field.select()
        status.value = document.execCommand('copy') ? 'done' : 'manual'
      } finally {
        if (!props.source) field.remove()
        button.focus({ preventScroll: true })
      }
    }
  } catch {
    status.value = 'manual'
  }
  clearTimeout(timer)
  timer = setTimeout(() => (status.value = ''), 2200)
}
onBeforeUnmount(() => clearTimeout(timer))
</script>
<template>
  <button class="copy-action" @click="copy" :aria-label="t('复制', 'Copy')" type="button">
    <span role="status">{{
      status === 'manual' ? t('请手动复制', 'Copy manually') : status ? t('已复制', 'Copied') : ''
    }}</span>
    <Check v-if="status === 'done'" :size="16" /><Copy v-else :size="16" />
  </button>
</template>
