const { chromium } = require('playwright-core')
const { readdirSync } = require('node:fs')
const http = require('node:http')
const fs = require('node:fs')
const assert = require('node:assert/strict')
const base = process.env.SITE_BASE || '/'
const errors = []
const mime = {
  html: 'text/html',
  js: 'text/javascript',
  css: 'text/css',
  svg: 'image/svg+xml',
  woff2: 'font/woff2',
  png: 'image/png',
  json: 'application/json',
}
const server = http.createServer((req, res) => {
  const path = new URL(req.url, 'http://localhost').pathname
  const file = 'dist/' + path.slice(base.length) + (path.endsWith('/') ? 'index.html' : '')
  if (!path.startsWith(base) || !fs.existsSync(file) || !fs.statSync(file).isFile()) {
    res.writeHead(404).end()
    return
  }
  res.setHeader('Content-Type', mime[file.split('.').pop()] || 'application/octet-stream')
  fs.createReadStream(file).pipe(res)
})
async function run() {
  await new Promise((resolve) => server.listen(0, '127.0.0.1', resolve))
  const url = 'http://127.0.0.1:' + server.address().port + base
  const browser = await chromium.launch({ executablePath: process.env.CHROME_BIN })
  try {
    const page = await browser.newPage({ viewport: { width: 1440, height: 960 }, colorScheme: 'light' })
    page.setDefaultTimeout(6000)
    await page
      .context()
      .grantPermissions(['clipboard-write', 'clipboard-read'], { origin: new URL(url).origin })
    page.on('pageerror', (e) => errors.push(e.message))
    page.on('console', (msg) => {
      if (msg.type() === 'error') errors.push(msg.text().slice(0, 140))
    })
    page.on('response', (r) => {
      if (r.status() >= 400) errors.push(r.url())
    })
    const open = async (path) => {
      await page.goto(url + path)
      await page.waitForFunction(() => !!document.querySelector('#app')?.__vue_app__)
      await page.evaluate(() => document.fonts.ready)
    }
    const shot = async (name, fullPage = false) => {
      if (process.env.SHOTS)
        await page.screenshot({
          path: process.env.SHOTS + '/' + name + '.png',
          animations: 'disabled',
          fullPage,
        })
    }
    const logo = async (color) =>
      assert(
        (await page.locator('.VPNavBarTitle img:visible').getAttribute('src')).endsWith(
          '/' + color + '.svg',
        ),
      )
    await open('')
    const checkBrand = async (name) => {
      assert.equal((await page.locator('.VPNavBarTitle a').innerText()).trim(), 'Puzuo 铺作')
      assert.equal(await page.locator('.hero .wordmark').innerText(), name)
      const colors = await page
        .locator('.hero h1')
        .evaluate((heading) =>
          [heading, ...heading.querySelectorAll('*')].map((el) => getComputedStyle(el).color),
        )
      const dark = await page.locator('html').evaluate((el) => el.classList.contains('dark'))
      assert.deepEqual([...new Set(colors)], [dark ? 'rgb(250, 250, 250)' : 'rgb(23, 23, 23)'])
      assert.doesNotMatch(await page.locator('.hero').innerText(), /v?\d+\.\d+\.\d+/)
    }
    const checkRepo = async (name) => {
      const repo = (await page.locator('.VPNavBar .VPSocialLink').first().getAttribute('href')).replace(
        /\/$/,
        '',
      )
      const button = page.locator('.repo-more')
      const menu = page.locator('.repo-menu')
      assert.equal(await page.locator('.hero .actions .btn.primary').count(), 1)
      assert.equal(await page.locator('.hero .actions a[href*="/docs/"]').count(), 1)
      assert.equal(await page.locator('.repo-link').getAttribute('href'), repo)
      assert.equal(await page.locator('.repo-link').getAttribute('target'), '_blank')
      const primary = await page.locator('.hero .btn.primary').boundingBox()
      assert.equal((await button.boundingBox()).y, primary.y)
      await button.click()
      await menu.waitFor()
      await page.waitForFunction(
        () => document.querySelector('.repo-menu')?.getBoundingClientRect().top >= 0,
      )
      const rect = await menu.boundingBox()
      assert.notEqual(await menu.evaluate((el) => getComputedStyle(el).backgroundColor), 'rgba(0, 0, 0, 0)')
      assert(rect.x >= 0 && rect.x + rect.width <= page.viewportSize().width + 1)
      assert.equal(await menu.locator('textarea').inputValue(), 'git clone ' + repo + '.git')
      assert.deepEqual(
        await menu.locator('a').evaluateAll((links) => links.map((a) => a.href)),
        ['', '/issues', '/blob/HEAD/CONTRIBUTING.md', '/blob/HEAD/LICENSE'].map((path) => repo + path),
      )
      await page.mouse.move(0, 0)
      await shot(name)
      await menu.locator('.copy-action').click()
      await menu
        .locator('.copy-action [role=status]')
        .filter({ hasText: /已复制|Copied/ })
        .waitFor()
      assert.equal(await page.evaluate(() => navigator.clipboard.readText()), 'git clone ' + repo + '.git')
      await page.keyboard.press('Escape')
      await menu.waitFor({ state: 'detached' })
    }
    await logo('black')
    await checkBrand('铺作')
    await shot('puzuo-light')
    await checkRepo('puzuo-github')
    for (const [path, name] of [
      ['en/', 'Puzuo'],
      ['', '铺作'],
    ]) {
      const languages = page.locator('.VPNavBarTranslations')
      await languages.hover()
      await languages.locator('a[href="' + base + path + '"]').click()
      await page.locator('.hero .wordmark').filter({ hasText: name }).waitFor()
      await checkBrand(name)
    }
    await page.mouse.move(0, 0)
    assert.match(await page.locator('.hero h1').innerText(), /铺作\s*模型组装与训练框架$/)
    assert.match(await page.locator('.VPNavBarTitle').innerText(), /铺作/)
    const navLinks = page.locator('.VPNavBarMenu a')
    const checkNav = async (prefix) => {
      assert.deepEqual(
        await navLinks.evaluateAll((links) => links.map((a) => a.getAttribute('href'))),
        ['', 'docs/', 'components/'].map((p) => base + prefix + p),
      )
    }
    await checkNav('')
    await shot('puzuo-overview', true)
    const checkHome = async (locale) => {
      const graph = page.locator('.architecture')
      const recipes = page.locator('.recipes')
      const choices = recipes.locator('.options button')
      const ids = ['assembly', 'dual-tower', 'hybrid', 'lora']
      assert.equal(await choices.count(), ids.length)
      for (const [index, text] of [
        [1, /余弦相似度|Cosine similarity/],
        [2, /Cross-Attention/],
        [0, /Ordinal/],
      ]) {
        await graph.getByRole('button').nth(index).click()
        assert.match(await graph.innerText(), text)
        if (process.env.SHOTS && locale === 'zh' && index && page.viewportSize().width > 1000)
          await graph.screenshot({ path: process.env.SHOTS + '/puzuo-graph-' + index + '.png' })
        const jump = graph.locator('figcaption a')
        const recipe = ids[index] + '/model.yaml'
        assert.equal(await jump.locator('code').innerText(), recipe)
        assert.equal(await jump.getAttribute('href'), '#recipes-title')
        await jump.click()
        await page.waitForFunction(() => location.hash === '#recipes-title')
        assert.equal(await choices.nth(index).getAttribute('aria-pressed'), 'true')
        assert.equal(
          await recipes.locator('a[download]').getAttribute('href'),
          base + 'files/recipes/' + recipe,
        )
      }
      for (const [i, id] of ids.entries()) {
        await choices.nth(i).click()
        assert.equal(await choices.nth(i).getAttribute('aria-pressed'), 'true')
        const path = 'files/recipes/' + id + '/model.yaml'
        const file = fs.readFileSync('content/public/' + path, 'utf8')
        const snippet = await recipes.locator('.snippet code').textContent()
        assert.ok(snippet.length > 60 && file.includes(snippet), id)
        assert.equal(await recipes.locator('a[download]').getAttribute('href'), base + path)
        assert.equal(
          await recipes.locator('.snippet pre').evaluate((el) => el.scrollWidth <= el.clientWidth + 1),
          true,
        )
      }
      await choices.first().click()
      assert.equal(
        await page.locator('.site-foot p').innerText(),
        '「今以枓栱層數相疊出跳多寡次序，謂之鋪作。」',
      )
      assert.match(
        await page.locator('.site-foot .citation').innerText(),
        locale === 'zh' ? /李誡/ : /Li Jie/,
      )
      assert.equal(await page.locator('.models article').count(), 6)
      assert.equal(await page.locator('.feature-grid article').count(), 6)
      assert.equal(await page.locator('.reasons article').count(), 3)
      assert.equal(await page.locator('.scenarios a').count(), 5)
      assert.match(
        await page.locator('.scenarios').innerText(),
        locale === 'zh' ? /决策模型/ : /decision model/,
      )
      const workbench = page.locator('.interfaces')
      const views = workbench.locator('.switches button')
      assert.equal(await views.count(), 4)
      for (const [i, file] of [
        locale + '.png',
        'home-' + locale + '.png',
        'compare-' + locale + '.png',
      ].entries()) {
        await views.nth(i).click()
        const img = workbench.locator('img')
        assert.equal(await img.getAttribute('src'), base + 'images/' + file)
        await img.evaluate((el) => el.decode())
        assert.equal(
          await workbench.locator('a[target=_blank]').getAttribute('href'),
          base + 'images/' + file,
        )
        assert.ok(
          await workbench.locator('.screen').evaluate((el) => el.scrollHeight <= el.clientHeight + 1),
        )
      }
      await views.nth(3).click()
      assert.equal(await workbench.locator('.formats code').count(), 3)
      assert.equal(await workbench.locator('img').count(), 0)
      assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1))
      await views.first().click()
      assert.ok(
        (await page.locator('.site-foot a[href$="/issues"]').getAttribute('href')).endsWith('/issues'),
      )
      assert.ok(
        (await page.locator('meta[property="og:image"]').getAttribute('content')).endsWith(
          base + 'share/' + locale + '.png',
        ),
      )

      assert.doesNotMatch(
        await page.locator('.landing').innerText(),
        /puzuo (?:train|export|evaluate|infer) /i,
      )
      const prefix = base + (locale === 'en' ? 'en/' : '')
      for (const href of await page
        .locator('.feature-grid a, .interfaces .actions a, .hero .primary, .scenarios a, .strengths a')
        .evaluateAll((links) => links.map((link) => link.getAttribute('href')))) {
        assert.ok(href.startsWith(prefix + 'docs/'), href)
      }
    }
    const checkMatrix = async (path) => {
      await open(path + 'docs/compatibility/')
      const matrix = page.locator('.matrix')
      const buttons = matrix.locator('tbody button')
      assert.equal(await buttons.count(), 6)
      assert.equal(await matrix.locator('tbody td').count(), 30)
      for (let i = 0; i < 6; i++) {
        await buttons.nth(i).click()
        assert.equal(await buttons.nth(i).innerText(), await matrix.locator('.notes strong').innerText())
        assert.ok((await matrix.locator('.notes a').getAttribute('href')).startsWith(base + path + 'docs/'))
      }
      await buttons.nth(3).click()
      assert.match(await matrix.locator('.notes').innerText(), /冻结|freeze/i)
      assert.ok(await matrix.evaluate((el) => el.scrollWidth <= el.clientWidth + 1))
    }
    await checkHome('zh')
    await checkMatrix('')
    await checkMatrix('en/')
    await open('docs/tutorial/')
    await page.locator('.vp-doc h1').filter({ hasText: '实战一' }).waitFor()
    await page.evaluate(() => window.scrollTo({ top: 0, behavior: 'instant' }))
    await shot('puzuo-lab')
    for (const prefix of ['', 'en/']) {
      await open(prefix + 'docs/own-data/')
      const sample = page.locator('a[download="train.jsonl"]')
      const download = page.waitForEvent('download')
      await sample.click()
      const downloaded = await download
      assert.equal(downloaded.suggestedFilename(), 'train.jsonl')
      assert.deepEqual(
        fs.readFileSync(await downloaded.path()),
        fs.readFileSync('content/public/tutorial/recipes/review/train.jsonl'),
      )
    }
    await open('')
    await page.getByRole('link', { name: '浏览组件' }).click()
    await page.getByRole('searchbox').waitFor()
    await open('')
    await page.locator('.VPNavBarAppearance button').click()
    await page.waitForTimeout(400)
    await logo('white')
    await shot('puzuo-dark')
    await open('en/')
    await checkNav('en/')
    await checkBrand('Puzuo')
    assert.match(
      await page.locator('.hero h1').innerText(),
      /Puzuo\s*A Framework for\s+Model Assembly and Training$/,
    )
    await logo('white')
    await shot('puzuo-english')
    await checkRepo('puzuo-github-dark')
    await checkHome('en')
    for (const width of [768, 960, 1024]) {
      await page.setViewportSize({ width, height: 860 })
      for (const path of ['', 'docs/', 'en/', 'en/docs/']) {
        await open(path)
        const firstLink = await navLinks.first().boundingBox()
        const title = await page.locator('.VPNavBarTitle a').boundingBox()
        const search = await page.locator('.DocSearch-Button').first().boundingBox()
        const theme = await page.locator('.VPNavBarAppearance button').boundingBox()
        if (
          firstLink.x < search.x + search.width - 1 ||
          search.x < title.x + title.width - 1 ||
          theme.x + theme.width > width
        )
          errors.push(
            'nav overlap: ' +
              width +
              ' ' +
              path +
              ' ' +
              JSON.stringify({ firstLink, title, search, theme }),
          )
      }
    }
    await page.setViewportSize({ width: 1440, height: 960 })
    await page.locator('.VPNavBarAppearance button').click()
    await page.waitForTimeout(350)
    await logo('black')
    await open('docs/')
    await shot('puzuo-docs')
    assert.match(await page.locator('.vp-doc').innerText(), /自由文本生成/)
    await page.locator('.guide-links a[href="' + base + 'docs/workbench/"]').click()
    await page.getByRole('heading', { name: '本地工作台' }).waitFor()
    for (const prefix of ['', 'en/']) {
      await open(prefix)
      await page.locator('.gallery a[href="' + base + prefix + 'docs/recipes/"]').click()
      await page.locator('.vp-doc table').first().waitFor()
      assert.equal(
        await page.locator('.vp-doc table a[href$="/model.yaml"]').count(),
        fs.readdirSync('dist/files/recipes').length,
      )
    }
    await open('docs/commands/check/')
    await shot('puzuo-cli')
    await page.locator('.DocSearch-Button').first().click()
    await page.locator('#localsearch-input').fill('puzuo train')
    await page.locator('.VPLocalSearchBox a').first().waitFor()
    await page.keyboard.press('Escape')
    await open('components/?group=heads&q=ordinal')
    await page.locator('details[open] summary').first().waitFor()
    await page.getByRole('searchbox').fill('candidate-mlp')
    await page.locator('details[open] table').waitFor()
    for (const path of ['paper/', 'en/paper/', 'puzuo.pdf', 'playground/', 'en/playground/']) {
      assert.equal((await page.request.get(url + path)).status(), 404, path)
    }
    await page.setViewportSize({ width: 320, height: 720 })
    for (const path of ['', 'en/']) {
      await checkMatrix(path)
      await open(path)
      assert(
        await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1),
        path + ' mobile',
      )
      await checkRepo(path ? 'puzuo-github-small-en' : 'puzuo-github-small')
      await checkHome(path ? 'en' : 'zh')
      await page.evaluate(() => window.scrollTo({ top: 0, behavior: 'instant' }))
      await page.locator('.VPNavBarHamburger').click()
      await page
        .locator('.VPNavScreen a[href="' + base + path + 'components/"]')
        .first()
        .waitFor()
    }
    await page.setViewportSize({ width: 390, height: 844 })
    const pages = readdirSync('dist', { recursive: true }).filter((p) => p.endsWith('index.html'))
    for (const path of pages) {
      await open(path.replace('index.html', ''))
      if (path === 'index.html') await shot('puzuo-mobile')
      if (await page.evaluate(() => document.documentElement.scrollWidth > innerWidth + 1))
        errors.push('overflow: ' + path)
    }
    assert.deepEqual(errors, [])
    console.log('Theme, search, tabs, catalog, recipe guides and mobile pages OK')
  } finally {
    await browser.close()
  }
}
run()
  .catch((e) => {
    console.error(e, errors.slice(0, 6))
    process.exitCode = 1
  })
  .finally(() => server.close())
