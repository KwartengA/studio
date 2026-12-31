
import { execFileSync } from 'node:child_process'
import { readdirSync, readFileSync, writeFileSync } from 'node:fs'

const POSTS_DIR = 'src/content/blog'
const FRONTMATTER = /^---\r?\n([\s\S]*?)\r?\n---/
const DATE_LINE = /^date:.*$/m

function readHistory() {
  const log = execFileSync(
    'git',
    [
      '-c', 'core.quotePath=false',
      'log', '--find-renames', '--diff-filter=AR', '--name-status',
      '--format=commit%x09%aI', '--', POSTS_DIR,
    ],
    { encoding: 'utf8' },
  )

  const events = []
  let date
  for (const line of log.split('\n').filter(Boolean)) {
    const [kind, ...fields] = line.split('\t')
    if (kind === 'commit') date = fields[0]
    else if (kind === 'A') events.push({ date, to: fields[0] })
    else events.push({ date, from: fields[0], to: fields[1] })
  }
  return events
}

function findCreationDate(path, history) {
  let current = path
  for (const { date, from, to } of history) {
    if (to !== current) continue
    if (!from) return date
    current = from
  }
}

function stamp(source, date) {
  return source.replace(FRONTMATTER, (block, fields) => {
    const line = `date: ${date}`
    const stamped = DATE_LINE.test(fields)
      ? fields.replace(DATE_LINE, line)
      : `${fields}\n${line}`
    return block.replace(fields, () => stamped)
  })
}

const history = readHistory()

for (const file of readdirSync(POSTS_DIR).filter((name) => name.endsWith('.md'))) {
  const path = `${POSTS_DIR}/${file}`
  const date = findCreationDate(path, history)
  if (!date) continue

  const source = readFileSync(path, 'utf8')
  const stamped = stamp(source, date)
  if (stamped === source) continue

  writeFileSync(path, stamped)
  console.log(`${path}: ${date}`)
}
