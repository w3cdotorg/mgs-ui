#!/usr/bin/env node
// Release helper for the two published packages, which always share one version.
//
//   node scripts/release.mjs version 0.2.0   bump both packages + start a CHANGELOG entry
//   node scripts/release.mjs check v0.2.0    fail unless both packages are at that version
//   node scripts/release.mjs notes v0.2.0    print the CHANGELOG section for that version
import { readFileSync, writeFileSync } from 'node:fs'
import { fileURLToPath } from 'node:url'

const root = fileURLToPath(new URL('..', import.meta.url))
const PACKAGES = ['packages/css/package.json', 'packages/react/package.json']
const CHANGELOG = root + 'CHANGELOG.md'
const [command, raw] = process.argv.slice(2)
const version = (raw ?? '').replace(/^v/, '')

function fail(message) {
  console.error(message)
  process.exit(1)
}
if (!/^\d+\.\d+\.\d+(-[0-9A-Za-z.-]+)?$/.test(version)) fail('Usage: release.mjs <version|check|notes> <x.y.z>')

function changelogSection(v) {
  const text = readFileSync(CHANGELOG, 'utf8')
  const start = text.indexOf(`## ${v}`)
  if (start === -1) return null
  const next = text.indexOf('\n## ', start + 1)
  return text.slice(text.indexOf('\n', start) + 1, next === -1 ? undefined : next).trim()
}

if (command === 'version') {
  for (const file of PACKAGES) {
    const json = JSON.parse(readFileSync(root + file, 'utf8'))
    json.version = version
    writeFileSync(root + file, JSON.stringify(json, null, 2) + '\n')
    console.log(`${json.name} -> ${version}`)
  }
  if (changelogSection(version) === null) {
    const text = readFileSync(CHANGELOG, 'utf8')
    const date = new Date().toISOString().slice(0, 10)
    const marker = text.indexOf('\n## ')
    const entry = `\n## ${version} - ${date}\n\n- _Describe the changes here._\n`
    writeFileSync(
      CHANGELOG,
      marker === -1 ? text.trimEnd() + '\n' + entry : text.slice(0, marker) + entry + text.slice(marker),
    )
    console.log(`Added a CHANGELOG entry for ${version}: edit it, commit, then tag v${version}.`)
  }
} else if (command === 'check') {
  for (const file of PACKAGES) {
    const json = JSON.parse(readFileSync(root + file, 'utf8'))
    if (json.version !== version) fail(`${json.name} is at ${json.version}, but the tag says ${version}`)
  }
  if (changelogSection(version) === null) fail(`CHANGELOG.md has no "## ${version}" section`)
  console.log(`OK: both packages are at ${version}`)
} else if (command === 'notes') {
  console.log(changelogSection(version) ?? `Release ${version}`)
} else {
  fail('Unknown command: ' + command)
}
