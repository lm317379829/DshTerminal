import assert from 'node:assert/strict'
import { readFile } from 'node:fs/promises'
import { fileURLToPath } from 'node:url'

const root = new URL('../', import.meta.url)
const manifest = JSON.parse(await readFile(new URL('package.json', root), 'utf8'))

assert.equal(manifest.name, 'dsh-terminal', 'package name must remain dsh-terminal')
assert.equal(
  manifest.dsh?.bundle?.patch,
  './cordis.patch.yml',
  'dsh.bundle.patch must point to ./cordis.patch.yml',
)
assert.equal(manifest.engines?.dsh, '>=0.4.0-rc.1', 'engines.dsh must include DSH 0.4.0-rc.1')

const patchPath = fileURLToPath(new URL('cordis.patch.yml', root))
const patchText = await readFile(patchPath, 'utf8')
const { parse } = await import('yaml')
const patch = parse(patchText)
assert.ok(Array.isArray(patch), 'bundle patch must be a YAML list')
const rows = patch.flatMap((operation) => operation?.insert ?? [])
assert.ok(rows.some((row) => row.id === 'terminal' && row.name === 'dsh-terminal'),
  'bundle patch must register terminal with the dsh-terminal package')

const readme = await readFile(new URL('README.md', root), 'utf8')
assert.doesNotMatch(readme, /dsh plugin --profile web add link:\./,
  'README must not direct users to the legacy profile link command')
assert.doesNotMatch(readme, /profiles\/web\/cordis\.patch\.yml/i,
  'README must not direct users to edit profile patch YAML')
assert.match(readme, /0\.4\.0-rc\.1/, 'README must state the supported DSH version')
assert.match(readme, /本地 bundle/, 'README must explain local bundle installation')
assert.match(readme, /pnpm install[\s\S]*pnpm run build/,
  'README must explain how to build the local bundle')

console.log('Bundle metadata, terminal registration, and install docs are valid.')
