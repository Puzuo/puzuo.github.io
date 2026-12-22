import { execFileSync } from 'node:child_process'
import { cpSync, mkdtempSync, readdirSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'

const destination = 'https://github.com/Puzuo/puzuo.github.io.git'
const env = { ...process.env, SITE_ORIGIN: 'https://puzuo.github.io', SITE_BASE: '/' }
const run = (cmd, args, cwd = process.cwd()) => execFileSync(cmd, args, { cwd, env, stdio: 'inherit' })
const read = (cwd, ...args) => execFileSync('git', args, { cwd, env, encoding: 'utf8' }).trim()
const author = 'SolDawn <58449752+SolDawn@users.noreply.github.com>'
function verifyIdentity(dir) {
  for (const key of ['GIT_AUTHOR_IDENT', 'GIT_COMMITTER_IDENT']) {
    if (!read(dir, 'var', key).startsWith(author + ' '))
      throw new Error('Check the Git identity for ' + key + ' before publishing.')
  }
}

verifyIdentity(process.cwd())
run('npm', ['run', 'build'])
run(process.execPath, ['tests/links.mjs'])
for (const file of readdirSync('dist', { recursive: true, withFileTypes: true })) {
  if (file.isSymbolicLink() || file.name === '.git' || /\.(map|vue|py|ts|md)$/.test(file.name))
    throw new Error('Unexpected public file: ' + file.name)
}

const dir = mkdtempSync(join(tmpdir(), 'puzuo-pages-'))
try {
  // Public history stays separate. No private Git objects or credentials are copied.
  const git = (...args) => run('git', args, dir)
  git('clone', '--no-checkout', '--depth=1', '--branch', 'main', destination, '.')
  git('config', '--local', 'user.name', read(process.cwd(), 'config', 'user.name'))
  git('config', '--local', 'user.email', read(process.cwd(), 'config', 'user.email'))
  verifyIdentity(dir)
  cpSync('dist', dir, { recursive: true })
  writeFileSync(join(dir, '.nojekyll'), '')
  git('add', '-f', '-A', '.')
  if (read(dir, 'write-tree') === read(dir, 'rev-parse', 'HEAD^{tree}')) {
    console.log('The live site is already up to date.')
  } else {
    git('commit', '--quiet', '-m', 'Update the Puzuo website and documentation')
    git(
      '-c',
      'credential.helper=',
      '-c',
      'credential.helper=!gh auth git-credential',
      'push',
      'origin',
      'main',
    )
    console.log(
      'Published the static files. Follow deployment at https://github.com/Puzuo/puzuo.github.io/actions',
    )
  }
} finally {
  rmSync(dir, { recursive: true, force: true })
}
