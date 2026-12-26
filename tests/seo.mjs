import assert from 'node:assert/strict'
import { readFileSync, readdirSync, existsSync } from 'node:fs'

const read = (file) => readFileSync('dist/' + file, 'utf8')
const origin = process.env.SITE_ORIGIN && new URL(process.env.SITE_ORIGIN).origin
const root = (origin || '') + (process.env.SITE_BASE || '/')
const paths = readdirSync('dist', { recursive: true })
  .filter((p) => p.endsWith('index.html'))
  .map((p) => p.slice(0, -10))
const urls = new Set(paths.map((p) => root + p))
const titles = new Set()
const descriptions = new Set()
const noindex = '<meta name="robots" content="noindex">'
assert.ok(read('404.html').includes(noindex))
if (origin) {
  assert.ok(read('robots.txt').includes('Sitemap: ' + root + 'sitemap.xml'))
  assert.ok(!read('robots.txt').includes('Disallow: /'))
  const locations = Array.from(read('sitemap.xml').matchAll(/<loc>([^<]+)<\/loc>/g), (m) => m[1])
  assert.deepEqual(locations.sort(), [...urls].sort())
} else {
  assert.ok(read('robots.txt').includes('Disallow: /'))
  assert.ok(!existsSync('dist/sitemap.xml'))
}

// Check the HTML a crawler receives before any client-side scripts run.
for (const path of paths) {
  const head = read(path + 'index.html').split('</head>')[0]
  const url = root + path
  const en = path.startsWith('en/')
  const route = path.replace(/^en\//, '')
  const lang = en ? 'en-US' : 'zh-CN'
  const title = head.match(/<title>([^<]+)<\/title>/)?.[1]
  const meta = (name) =>
    head.match(new RegExp('<meta (?:name|property)="' + name + '" content="([^"]+)"'))?.[1]
  const desc = meta('description')
  assert.ok(title && !titles.has(title), url)
  assert.ok(desc && !descriptions.has(desc), url)
  titles.add(title)
  descriptions.add(desc)
  assert.match(meta('keywords'), /Puzuo, 铺作/)
  if (!route) {
    assert.ok(
      title.includes(en ? 'A Framework for Model Assembly and Training' : '模型组装与训练框架'),
      url,
    )
    assert.ok(meta('keywords').includes(en ? 'model assembly' : '模型组装'), url)
  }
  if (!route || route === 'docs/') {
    assert.ok(
      desc.includes(en ? 'framework for model assembly and training' : '开源的模型组装与训练框架'),
      url,
    )
  }
  const image = 'share/' + (en ? 'en' : 'zh') + '.png'
  assert.ok(existsSync('dist/' + image))
  for (const type of ['og', 'twitter']) {
    assert.equal(meta(type + ':title'), title, url)
    assert.equal(meta(type + ':description'), desc, url)
    assert.equal(meta(type + ':image'), root + image, url)
  }
  if (!origin) {
    assert.ok(head.includes(noindex) && !head.includes('rel="canonical"'), url)
    continue
  }
  assert.ok(!head.includes(noindex))
  assert.equal(meta('og:url'), url)
  assert.ok(head.includes('rel="canonical" href="' + url + '"'), url)
  for (const [language, prefix] of [
    ['zh-CN', ''],
    ['en-US', 'en/'],
    ['x-default', ''],
  ]) {
    const href = root + prefix + route
    assert.ok(urls.has(href) && head.includes('hreflang="' + language + '" href="' + href + '"'), url)
  }
  const data = JSON.parse(head.match(/<script type="application\/ld\+json">(.+?)<\/script>/)[1])
  const find = (type) => data['@graph'].find((node) => node['@type'] === type)
  const page = find('WebPage')
  assert.equal(page.url, url)
  assert.equal(page.inLanguage, lang)
  assert.equal(page.description, desc)
  if (!route) {
    assert.equal(find('WebSite').url, root)
    assert.equal(find('SoftwareApplication').description, desc)
    assert.equal(find('SoftwareSourceCode').description, desc)
    assert.equal(find('Organization').name, 'Puzuo')
    assert.equal(find('SoftwareApplication')['@id'], page.mainEntity['@id'])
    assert.equal(
      find('SoftwareSourceCode').codeRepository,
      process.env.PUZUO_REPO || 'https://github.com/SolDawn/Puzuo',
    )
  } else {
    const trail = find('BreadcrumbList').itemListElement
    const home = root + (en ? 'en/' : '')
    assert.equal(trail[0].item, home)
    assert.equal(trail.at(-1).item, url)
    assert.equal(trail.length, route.split('/').length)
    trail.forEach(({ position, name, item }, i) =>
      assert.ok(position === i + 1 && name && urls.has(item) && url.startsWith(item), url),
    )
  }
}
console.log(paths.length + ' pages, bilingual SEO OK (' + (origin ? root : 'local preview') + ')')
