import { cpSync, mkdirSync, writeFileSync, readdirSync, statSync } from 'node:fs'
import { join, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'
import { buildDossier, DossierError } from './vendor/makefun-game.ts'

const destination = resolve(process.env.MAKEFUN_OUTPUT_DIR ?? '/output')
const project = fileURLToPath(new URL('.', import.meta.url))
const caps = {
  game_max_files: 993,
  game_max_bytes: 48 * 1024 * 1024,
  game_path_max_bytes: 1000,
  screenshots: { max: 4, max_bytes: 256 * 1024 },
  text_max_bytes: 160 * 1024
}

function refusalReport(error: DossierError): string {
  const issues = [error.message]
  const inspect = (label: string, actual: number, cap: number) => {
    if (actual > cap) issues.push(label + ' exceeds its limit (' + actual + ' > ' + cap + ')')
  }
  const game = join(destination, 'game')
  const entries = readdirSync(game, { recursive: true, encoding: 'utf8' })
  inspect('Game entries', entries.length, caps.game_max_files)
  let size = 0
  for (const path of entries) {
    inspect(path + ' path bytes', Buffer.byteLength(path), caps.game_path_max_bytes)
    const info = statSync(join(game, path))
    if (info.isFile()) size += info.size
    if (path === 'index.html') inspect(path, info.size, 1024 * 1024)
  }
  inspect('Total game bytes', size, caps.game_max_bytes)
  const captures = join(destination, 'screenshots')
  const images = readdirSync(captures).filter(name => !name.startsWith('.'))
  inspect('Image count', images.length, caps.screenshots.max)
  for (const path of images) inspect(path, statSync(join(captures, path)).size, caps.screenshots.max_bytes)
  return ['Could not package Paper Twins.', ...issues].join('\n')
}

mkdirSync(destination, { recursive: true })
for (const folder of ['game', 'screenshots']) {
  cpSync(join(project, folder), join(destination, folder), { recursive: true })
}
try {
  const dossier = buildDossier(destination, caps)
  if (dossier.byteLength > 1572864) throw new DossierError('Dossier exceeds 1.5 MiB')
  writeFileSync(join(destination, 'dossier.json'), dossier)
} catch (failure) {
  if (!(failure instanceof DossierError)) throw failure
  console.error(refusalReport(failure))
  process.exitCode = 1
}
