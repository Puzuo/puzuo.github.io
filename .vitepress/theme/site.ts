import { useData, withBase } from 'vitepress'

export function useSite() {
  const { lang, theme } = useData()
  const repo = theme.value.socialLinks
    .find((item: { icon: string }) => item.icon === 'github')
    .link.replace(/\/$/, '')
  const zh = () => lang.value.startsWith('zh')
  const t = (cn: string, en: string) => (zh() ? cn : en)
  const link = (path: string) => withBase(t('/', '/en/') + path)
  return { zh, t, link, repo }
}
