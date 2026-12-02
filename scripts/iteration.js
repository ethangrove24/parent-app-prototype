#!/usr/bin/env node
/**
 * Iteration tracking for the parent app prototype.
 *
 *   npm run iteration -- "v4 Home athletes-first"         tag a design iteration
 *   npm run test-build -- "round-2"                      tag a build launched for user testing
 *   npm run session -- "janelle"                         start a live testing session
 *   npm run snap -- "moved highlights above schedule"    save a live edit during that session
 *   npm run session:end                                  close the session
 *
 * Every command commits the current working tree and creates a git tag, so any
 * version can be reopened later with `git checkout <tag>`. Notes are written to
 * iterations/ so the history is readable without git.
 */
import { execSync } from 'child_process'
import fs from 'fs'
import path from 'path'

const ROOT = process.cwd()
const DIR = path.join(ROOT, 'iterations')
const SESSIONS = path.join(DIR, 'sessions')
const CURRENT = path.join(ROOT, '.iteration-session') // gitignored, local only
const LOG = path.join(ROOT, 'ITERATIONS.md')

const [cmd, ...rest] = process.argv.slice(2)
const text = rest.join(' ').trim()

const sh = (c) => execSync(c, { stdio: ['ignore', 'pipe', 'pipe'] }).toString().trim()
const q = (s) => `'${s.replace(/'/g, `'\\''`)}'`
const slug = (s) => s.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '')
const today = () => new Date().toISOString().slice(0, 10)
const time = () => new Date().toTimeString().slice(0, 5)

function commitAndTag(message, tag) {
  sh('git add -A')
  try {
    sh(`git commit -m ${q(message)}`)
  } catch {
    // Nothing changed since the last commit; tag the current commit anyway.
  }
  sh(`git tag -f ${q(tag)}`)
  return sh('git rev-parse --short HEAD')
}

function appendUnder(heading, line) {
  let doc = fs.readFileSync(LOG, 'utf8')
  const marker = `<!-- ${heading} -->`
  if (!doc.includes(marker)) throw new Error(`Missing ${marker} in ITERATIONS.md`)
  doc = doc.replace(marker, `${line}\n${marker}`)
  fs.writeFileSync(LOG, doc)
}

function need(what) {
  if (!text) {
    console.error(`Add ${what}, e.g. npm run ${cmd === 'snap' ? 'snap' : cmd} -- "..."`)
    process.exit(1)
  }
}

function readSession() {
  if (!fs.existsSync(CURRENT)) {
    console.error('No session is running. Start one with: npm run session -- "participant name"')
    process.exit(1)
  }
  return JSON.parse(fs.readFileSync(CURRENT, 'utf8'))
}

switch (cmd) {
  case 'iteration': {
    need('a short name')
    const tag = `iteration/${today()}-${slug(text)}`
    appendUnder('design-iterations', `| ${today()} | ${text} | \`${tag}\` | |`)
    const hash = commitAndTag(`iteration: ${text}`, tag)
    console.log(`Tagged design iteration ${tag} (${hash})`)
    break
  }

  case 'test-build': {
    need('a round name')
    const tag = `test-build/${today()}-${slug(text)}`
    appendUnder('test-builds', `| ${today()} | ${text} | \`${tag}\` | | |`)
    const hash = commitAndTag(`test-build: ${text}`, tag)
    console.log(`Tagged test build ${tag} (${hash})`)
    break
  }

  case 'session': {
    need('the participant name')
    if (fs.existsSync(CURRENT)) {
      const s = readSession()
      console.error(`Session "${s.name}" is still open. Run npm run session:end first.`)
      process.exit(1)
    }
    const id = `${today()}-${slug(text)}`
    const file = path.join(SESSIONS, `${id}.md`)
    fs.mkdirSync(SESSIONS, { recursive: true })
    const base = sh('git describe --tags --always')
    fs.writeFileSync(
      file,
      `# Session: ${text} (${today()})\n\n` +
        `- **Participant:** ${text}\n` +
        `- **Started from build:** \`${base}\`\n` +
        `- **Recording / notes:** \n- **Goal of session:** \n\n` +
        `## Live edits\n\nEach edit is tagged. Open any one with \`git checkout <tag>\`.\n\n` +
        `| Time | Change | Why (what they said) | Tag |\n|---|---|---|---|\n` +
        `| ${time()} | Starting state shown to participant | | \`session/${id}/0-start\` |\n` +
        `<!-- edits -->\n\n## Takeaways\n\n- \n`
    )
    fs.writeFileSync(CURRENT, JSON.stringify({ id, name: text, n: 0 }))
    appendUnder('sessions', `| ${today()} | ${text} | \`${base}\` | [notes](iterations/sessions/${id}.md) |`)
    const hash = commitAndTag(`session(${text}): start`, `session/${id}/0-start`)
    console.log(`Session started: ${id} (${hash}). Save live edits with: npm run snap -- "what changed"`)
    break
  }

  case 'snap': {
    need('what changed')
    const s = readSession()
    s.n += 1
    const tag = `session/${s.id}/${s.n}-${slug(text).slice(0, 40)}`
    const file = path.join(SESSIONS, `${s.id}.md`)
    let doc = fs.readFileSync(file, 'utf8')
    doc = doc.replace('<!-- edits -->', `| ${time()} | ${text} | | \`${tag}\` |\n<!-- edits -->`)
    fs.writeFileSync(file, doc)
    fs.writeFileSync(CURRENT, JSON.stringify(s))
    const hash = commitAndTag(`session(${s.name}): ${text}`, tag)
    console.log(`Saved edit ${s.n}: ${tag} (${hash})`)
    break
  }

  case 'session:end': {
    const s = readSession()
    fs.unlinkSync(CURRENT)
    const hash = commitAndTag(`session(${s.name}): end`, `session/${s.id}/end`)
    console.log(`Session ${s.id} closed at ${hash}. Fill in the "Why" column and takeaways in iterations/sessions/${s.id}.md`)
    console.log('To share the tags: git push origin --tags')
    break
  }

  default:
    console.log(fs.readFileSync(new URL(import.meta.url), 'utf8').split('*/')[0])
}
