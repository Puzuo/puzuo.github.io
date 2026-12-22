import DefaultTheme from 'vitepress/theme'
import { h, onMounted, watch } from 'vue'
import { useData, withBase } from 'vitepress'
import './style.css'

export default {
  extends: DefaultTheme,
  Layout: {
    setup() {
      const { isDark } = useData()
      onMounted(() =>
        watch(
          isDark,
          (dark) => {
            const icon = document.querySelector<HTMLLinkElement>('#brand-icon')
            if (icon) icon.href = withBase(dark ? '/brand/white.svg' : '/brand/black.svg')
          },
          { immediate: true },
        ),
      )
      return () => h(DefaultTheme.Layout)
    },
  },
}
