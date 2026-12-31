import assert from 'node:assert/strict'
import { readFileSync, readdirSync, statSync } from 'node:fs'
import { summaries } from '../handbook/commands.mjs'
const base = process.env.SITE_BASE || '/'
const pages = readdirSync('dist', { recursive: true }).filter((p) => p.endsWith('index.html'))
const read = (p) => readFileSync('dist/' + p, 'utf8')
const commands = JSON.parse(readFileSync('reference/commands.json', 'utf8'))
assert.deepEqual(Object.keys(summaries).sort(), Object.keys(commands).sort())
const components = JSON.parse(readFileSync('reference/components.json', 'utf8'))
const descriptions = new Set(components.flatMap((g) => g.items.map((r) => r.description)))
const descriptionsZh = JSON.parse(readFileSync('reference/descriptions.zh.json', 'utf8'))
assert.deepEqual(Object.keys(descriptionsZh).sort(), [...descriptions].sort())
assert.ok(pages.length >= 40)
for (const path of pages) {
  const html = read(path)
  assert(html.includes('<h1'), path)
  for (const [, url] of html.matchAll(/(?:href|src)="([^"]+)"/g)) {
    const u = new URL(url, 'https://site.test' + base + path)
    if (u.origin !== 'https://site.test') continue
    assert(u.pathname.startsWith(base), path + ' links outside base: ' + url)
    const file =
      decodeURIComponent(u.pathname.slice(base.length)) + (u.pathname.endsWith('/') ? 'index.html' : '')
    assert(statSync('dist/' + file).isFile(), path + ' ' + file)
    if (u.hash && file.endsWith('.html')) {
      const id = decodeURIComponent(u.hash.slice(1))
      assert((path === file ? html : read(file)).includes('id="' + id + '"'), path + ' ' + url)
    }
  }
}
console.log(pages.length + ' pages, local links and anchors OK')
