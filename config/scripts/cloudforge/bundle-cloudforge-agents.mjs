#!/usr/bin/env node
// Builds what CloudForge ships as `cloudforge-agents`, for the system this runs on:
//   orcad/, runtimes/   the server and the Node it needs
//   web/                the CloudForge edition of the web client
//   cloudforge-agents.json, LICENSE, THIRD-PARTY-NOTICES.txt
//
//   pnpm run build:cloudforge-agents
//
// Pass --assemble-only to reuse out/orcad, out/runtimes and out/web as they are.
import { cpSync, existsSync, mkdirSync, readFileSync, readdirSync, writeFileSync } from 'node:fs'
import { join, relative, resolve } from 'node:path'
import { runProcess, runProcessSync } from '@orca/process-host'
import { extract, sha256File } from '../node-runtime/archive-identity/update-node-runtime-pin.mjs'
import {
  fetchPinnedFile,
  pinnedNodeCacheDir
} from '../orcad-distribution/prebuilds/pinned-node-downloads.mjs'
import { currentTarget } from '../orcad-distribution/prebuilds/server-build-target.mjs'
import { resolvePnpmCliInvocation } from '../tool-invocation/pnpm-cli-invocation.mjs'
import {
  NODE_RUNTIME_ASSETS,
  NODE_RUNTIME_PIN,
  nodeRuntimeReleaseUrl
} from '../../../src/shared/node-runtime/node-runtime-pin.ts'

const root = resolve(import.meta.dirname, '../../..')
const out = join(root, 'out')
const target = currentTarget()
const LICENSE_FILE = /^(licen[cs]e|copying|notice)([.-].*)?$/i

async function build(script, env = {}) {
  const result = await runProcess({
    program: process.execPath,
    args: ['--disable-warning=MODULE_TYPELESS_PACKAGE_JSON', join(root, 'config/scripts', script)],
    cwd: root,
    env: { ...process.env, ...env },
    stdio: 'inherit',
    timeoutMs: null
  })
  if (result.code !== 0) {
    throw new Error(`${script} failed with exit ${result.code ?? 'unknown'}`)
  }
}

/** Node's licence ships beside its binary, in the same hash-checked archive. */
async function nodeLicense() {
  const asset = NODE_RUNTIME_ASSETS[target]
  const cacheDir = pinnedNodeCacheDir()
  const archive = await fetchPinnedFile({
    url: nodeRuntimeReleaseUrl(asset.source, asset.archive),
    destination: join(cacheDir, asset.archive),
    sha256: asset.archiveSha256
  })
  const member = `${asset.archive.replace(/\.(tar\.gz|tar\.xz|zip)$/, '')}/LICENSE`
  const folder = join(cacheDir, `license-${asset.archiveSha256.slice(0, 12)}`)
  extract(archive, folder, member)
  return readFileSync(join(folder, member), 'utf8')
}

/** Every package the server can load at run time, from the lockfile; the web client has its own list. */
function serverPackages() {
  const pnpm = resolvePnpmCliInvocation()
  const listed = runProcessSync({
    program: pnpm.command,
    args: [...pnpm.prefixArgs, 'licenses', 'list', '--prod', '--json'],
    cwd: root,
    maxOutputBytes: 64 * 1024 * 1024
  })
  if (listed.code !== 0) {
    throw new Error(`pnpm licenses failed: ${listed.stderr.trim()}`)
  }
  return Object.values(JSON.parse(listed.stdout))
    .flat()
    .toSorted((a, b) => a.name.localeCompare(b.name))
    .map((item) => {
      const folder = item.paths[0]
      const file = readdirSync(folder).find((name) => LICENSE_FILE.test(name))
      const text = file
        ? readFileSync(join(folder, file), 'utf8').trim()
        : `The package ships no licence file. ${item.homepage ?? ''}`.trim()
      return `${item.name} ${item.versions.join(', ')} (${item.license})\n\n${text}`
    })
}

async function notices() {
  const web = join(out, 'web', '.vite', 'license.md')
  if (!existsSync(web)) {
    throw new Error('out/web is not the CloudForge edition. Build it with ORCA_EDITION=cloudforge.')
  }
  const line = '='.repeat(78)
  return [
    `CloudForge Agents is built from Orca (https://github.com/stablyai/orca), MIT License:\n\n${readFileSync(join(root, 'LICENSE'), 'utf8').trim()}`,
    `Node.js ${NODE_RUNTIME_PIN.version}\n\n${(await nodeLicense()).trim()}`,
    ...serverPackages(),
    `Packages in the interface\n\n${readFileSync(web, 'utf8').trim()}`
  ].join(`\n\n${line}\n`)
}

if (!process.argv.includes('--assemble-only')) {
  await build('web-build/execution/run-vite-web-build.mjs', { ORCA_EDITION: 'cloudforge' })
  await build('orcad-distribution/prebuilds/build-orcad-node.mjs', { ORCA_EDITION: 'cloudforge' })
}

const runtime = NODE_RUNTIME_ASSETS[target].executableSha256
const node = join('runtimes', `node-${runtime}`)
const commit = runProcessSync({ program: 'git', args: ['rev-parse', 'HEAD'], cwd: root })
const text = await notices()
const bundle = join(out, 'cloudforge-agents', `${target}-${commit.stdout.trim().slice(0, 12)}`)
if (existsSync(bundle)) {
  throw new Error(`${relative(root, bundle)} exists already. Move it away to build it again.`)
}
mkdirSync(bundle, { recursive: true })
for (const folder of ['orcad', 'web', node]) {
  cpSync(join(out, folder), join(bundle, folder), { recursive: true })
}
// The server is CommonJS. CloudForge puts it below a package.json that says "type": "module", and Node would then
// read every .js file here as an ES module and stop at the first `require`.
writeFileSync(
  join(bundle, 'orcad', 'package.json'),
  `${JSON.stringify({ private: true, type: 'commonjs' }, null, 2)}\n`
)
cpSync(join(root, 'LICENSE'), join(bundle, 'LICENSE'))
writeFileSync(join(bundle, 'THIRD-PARTY-NOTICES.txt'), `${text}\n`)
const manifest = {
  target,
  commit: commit.stdout.trim(),
  node: NODE_RUNTIME_PIN.version,
  nodeSha256: runtime,
  serverSha256: await sha256File(join(bundle, 'orcad', 'orcad.js'))
}
writeFileSync(join(bundle, 'cloudforge-agents.json'), `${JSON.stringify(manifest, null, 2)}\n`)
console.log(JSON.stringify({ bundle, ...manifest }, null, 2))
