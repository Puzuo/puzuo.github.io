// Render the site's own hero for link previews. Run against a local VitePress server.
import { chromium } from 'playwright-core'
import { mkdirSync } from 'node:fs'

const origin = new URL(process.argv[2] || 'http://localhost:5173/')
const browser = await chromium.launch({
  executablePath: process.env.CHROME_BIN,
  args: ['--no-proxy-server'],
})
try {
  const page = await browser.newPage({ viewport: { width: 1200, height: 630 }, colorScheme: 'light' })
  mkdirSync('content/public/share', { recursive: true })
  for (const lang of ['zh', 'en']) {
    await page.goto(new URL(lang === 'zh' ? './' : 'en/', origin).href)
    const hero = page.locator('.hero')
    await hero.waitFor()
    await page.waitForFunction(() => !!document.querySelector('#app')?.__vue_app__)
    await page.addStyleTag({
      content: `
      .VPNav,.VPLocalNav,.hero .switches,.hero .actions,.hero .project-facts,.hero figcaption{display:none!important}
      .hero{height:630px;width:1200px;padding:68px;gap:4%;background:linear-gradient(115deg,#fff 44%,#edf3ff)}
      .hero .wordmark{display:flex;align-items:center;font-size:74px;gap:16px;margin:0 0 28px}
      .hero img{width:92px;height:92px}
      .hero p{font-size:20px;line-height:1.65;margin:22px 0 0}
      .hero h1:lang(en){font-size:42px}
      .hero h1:lang(zh){font-size:42px}
      .hero .scene{margin:0}
    `,
    })
    await page.evaluate(async () => {
      const logo = new Image()
      logo.src = document.querySelector('.VPNavBarTitle img[src*=black]').src
      document.querySelector('.wordmark').prepend(logo)
      await logo.decode()
      await document.fonts.ready
    })
    await hero.screenshot({ path: 'content/public/share/' + lang + '.png', animations: 'disabled' })
  }
} finally {
  await browser.close()
}
