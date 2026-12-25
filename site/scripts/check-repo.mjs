import fs from 'node:fs'
import path from 'node:path'

const REPO_ROOT = path.resolve(import.meta.dirname, '../..')

const WARN_BYTES = 20 * 1024 * 1024
const HARD_LIMIT_BYTES = 100 * 1024 * 1024

const IGNORED_DIRS = new Set([
  '.git',
  'node_modules',
  '.vitepress',
  'dist',
  'docs',
])

const BUILD_ARTIFACT_EXTS = new Set([
  '.class',
  '.o',
  '.obj',
  '.exe',
  '.dll',
  '.so',
  '.dylib',
  '.aux',
  '.fdb_latexmk',
  '.fls',
  '.synctex.gz',
  '.pyc',
])

const SENSITIVE_NAME_PATTERNS = [
  /成绩单/i,
  /花名册/i,
  /点名册/i,
  /身份证/i,
  /原卷/i,
  /\b\d{10,12}\b/, // typical student ID digits in filenames
]

const LOCAL_PATH_REGEX = /file:\/\/\/(?:home|Users|C:)|\/home\/[A-Za-z0-9._-]+\/|C:\\Users\\/g

let warnings = 0
let errors = 0

function warn(relPath, msg) {
  warnings += 1
  if (process.env.GITHUB_ACTIONS) {
    console.log(`::warning file=${relPath}::${msg}`)
  } else {
    console.warn(`[WARN] ${relPath}: ${msg}`)
  }
}

function fail(relPath, msg) {
  errors += 1
  if (process.env.GITHUB_ACTIONS) {
    console.log(`::error file=${relPath}::${msg}`)
  } else {
    console.error(`[ERROR] ${relPath}: ${msg}`)
  }
}

function walk(dir) {
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    if (IGNORED_DIRS.has(entry.name)) {
      continue
    }
    const fullPath = path.join(dir, entry.name)
    const relPath = path.relative(REPO_ROOT, fullPath).replace(/\\/g, '/')

    if (entry.isDirectory()) {
      walk(fullPath)
      continue
    }
    if (!entry.isFile()) {
      continue
    }

    const stat = fs.statSync(fullPath)
    const sizeMB = (stat.size / (1024 * 1024)).toFixed(2)

    if (stat.size > HARD_LIMIT_BYTES) {
      fail(relPath, `File is ${sizeMB} MB, exceeding GitHub's 100 MB hard limit.`)
    } else if (stat.size > WARN_BYTES) {
      warn(relPath, `File is ${sizeMB} MB (> 20 MB). Prefer hosting large files in GitHub Releases.`)
    }

    const lowerName = entry.name.toLowerCase()
    for (const ext of BUILD_ARTIFACT_EXTS) {
      if (lowerName.endsWith(ext)) {
        warn(relPath, `Looks like a build artifact (${ext}); avoid committing compiled outputs.`)
        break
      }
    }

    for (const pattern of SENSITIVE_NAME_PATTERNS) {
      if (pattern.test(entry.name)) {
        warn(relPath, `Filename matched sensitive/privacy pattern (${pattern}); please verify desensitization.`)
        break
      }
    }

    if (lowerName.endsWith('.md') && !relPath.startsWith('site/')) {
      const text = fs.readFileSync(fullPath, 'utf8')
      const matches = text.match(LOCAL_PATH_REGEX)
      if (matches && matches.length > 0 && relPath !== 'CONTRIBUTING.md') {
        fail(relPath, `Contains local filesystem path reference (${matches[0]}). Replace with relative path or remove.`)
      }
    }
  }
}

walk(REPO_ROOT)

console.log(`Repository hygiene check finished: ${errors} error(s), ${warnings} warning(s).`)
if (errors > 0) {
  process.exit(1)
}
