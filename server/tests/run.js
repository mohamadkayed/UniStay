import { spawnSync } from 'node:child_process'
import { readdirSync } from 'node:fs'
import { fileURLToPath } from 'node:url'
import { SERVER_URL } from './helpers.js'

// Runs every *.test.js file in this folder, one after the other (they share one database).
// Each file prints its own PASS / FAIL lines and ends with "X passed, Y failed".
// Run with: npm test   (the server must already be running: npm run dev)
const folder = fileURLToPath(new URL('.', import.meta.url))

try {
  await fetch(`${SERVER_URL}/api/health`)
} catch {
  console.error(`The server is not running at ${SERVER_URL}. Start it first with: npm run dev`)
  process.exit(1)
}

const files = readdirSync(folder).filter((name) => name.endsWith('.test.js')).sort()
let failedFiles = 0
for (const file of files) {
  const result = spawnSync(process.execPath, [file], { cwd: folder, encoding: 'utf8' })
  const output = `${result.stdout}${result.stderr}`
  const summary = output.match(/(\d+) passed, (\d+) failed.*/)
  const isOk = result.status === 0 && summary && summary[2] === '0'
  if (!isOk) {
    failedFiles += 1
    console.log(output) // the whole output of a failing file, to see which check failed
  }
  console.log(`${isOk ? 'OK  ' : 'FAIL'} ${file}: ${summary ? summary[0] : 'crashed'}`)
}

console.log(failedFiles === 0 ? `\nAll ${files.length} test files passed.` : `\n${failedFiles} of ${files.length} test files failed.`)
process.exit(failedFiles === 0 ? 0 : 1)
