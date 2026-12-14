#!/usr/bin/env node
/**
 * Merge the fine-grained manual chapters into single-file user manuals.
 *
 * Source:  docs/manual/{en-US,zh-CN}/index.md + core/*.md + consul/*.md + apollo/*.md
 * Output:  docs/USER_MANUAL_EN.md / docs/USER_MANUAL_ZH.md
 *
 * The chapter files under docs/manual/ are the single source of truth. The
 * generated single-file manuals are what the README links to and what the PDF
 * builder reads, so they must never be edited by hand.
 *
 * Two rewrites happen during the merge:
 *   1. Chapter links in index.md (e.g. core/06-configuration-management.md)
 *      become same-file anchors so the generated TOC resolves in Markdown and
 *      in the PDF.
 *   2. Image paths in chapter files (../../../assets/foo.png, relative to a
 *      chapter in docs/manual/<lang>/<group>/) become assets/foo.png, relative
 *      to the generated manual in docs/.
 *
 * Usage: node scripts/merge-manual.mjs
 */
import { readFileSync, writeFileSync, readdirSync, existsSync } from 'fs'
import { join, dirname } from 'path'
import { fileURLToPath } from 'url'

const __dirname = dirname(fileURLToPath(import.meta.url))
const ROOT = join(__dirname, '..')
const DOCS = join(ROOT, 'docs')

const LANGS = [
  { dir: 'en-US', output: 'USER_MANUAL_EN.md' },
  { dir: 'zh-CN', output: 'USER_MANUAL_ZH.md' },
]

// Chapter number -> anchor, derived from the H2 heading of each chapter file.
// Anchors match scripts/build_manual_pdf.py's github_slug (number kept, dots
// removed, words hyphenated).
function headingAnchor(line) {
  const m = line.match(/^##\s+(.+?)\s*$/)
  if (!m) return null
  // Must mirror scripts/build_manual_pdf.py's github_slug exactly: Unicode
  // letters/digits/underscore are kept (so Chinese titles survive), and each
  // space is replaced individually (so a double space yields a double dash).
  return m[1]
    .trim()
    .toLowerCase()
    .replace(/[^\p{L}\p{N}_\- ]/gu, '')
    .replace(/ /g, '-')
}

function chapterAnchor(content) {
  const line = content.split('\n').find((l) => l.startsWith('## '))
  return line ? headingAnchor(line) : null
}

/** Rewrite a chapter-file link to a same-file anchor. */
function convertChapterLinks(content, anchorByFile) {
  // [text](core/06-configuration-management.md) -> [text](#6-configuration-management)
  // [text](consul/12-consul-compatibility.md#120-foo) -> [text](#120-foo)
  return content.replace(
    /\[([^\]]*)\]\((?:core|consul|apollo)\/(\d+-[a-z-]+)\.md(#[^)]+)?\)/g,
    (_all, label, file, hash) => {
      if (hash) return `[${label}](${hash})`
      const anchor = anchorByFile.get(`${file}.md`)
      return anchor ? `[${label}](#${anchor})` : label
    },
  )
}

function merge(lang) {
  const srcDir = join(DOCS, 'manual', lang.dir)
  const indexFile = join(srcDir, 'index.md')
  if (!existsSync(indexFile)) throw new Error(`missing ${indexFile}`)

  // Collect chapter files from the three provider groups.
  const chapters = []
  const anchorByFile = new Map()
  for (const group of ['core', 'consul', 'apollo']) {
    const groupDir = join(srcDir, group)
    if (!existsSync(groupDir)) continue
    for (const file of readdirSync(groupDir)) {
      if (!/^\d+-.*\.md$/.test(file)) continue
      const content = readFileSync(join(groupDir, file), 'utf-8')
      chapters.push({ file, order: parseInt(file.slice(0, 2), 10), group, content })
      const anchor = chapterAnchor(content)
      if (!anchor) throw new Error(`no H2 anchor in ${group}/${file}`)
      anchorByFile.set(file, anchor)
    }
  }
  chapters.sort((a, b) => a.order - b.order)

  // index.md: title + TOC; rewrite chapter links to anchors, keep everything else.
  // Strip its trailing '---' so the merge emits exactly one separator before
  // each chapter (including the first one).
  const index = convertChapterLinks(readFileSync(indexFile, 'utf-8'), anchorByFile)
    .replace(/\n---\s*$/, '')
    .trimEnd()

  const parts = [index.trimEnd()]
  for (const ch of chapters) {
    let body = ch.content.replace(/\]\(\.\.\/\.\.\/\.\.\/assets\//g, '](assets/').trimEnd()
    // Chapter files whose source ended with a horizontal rule already carry a
    // '---'; avoid emitting a duplicate separator between chapters.
    body = body.replace(/\n---\n?$/, '').trimEnd()
    parts.push(`---\n\n${body}`)
  }
  const merged = parts.join('\n\n') + '\n'
  const output = join(DOCS, lang.output)
  writeFileSync(output, merged, 'utf-8')
  console.log(
    `merged ${lang.dir} -> ${lang.output} (${merged.split('\n').length} lines, ${chapters.length} chapters)`,
  )
}

for (const lang of LANGS) merge(lang)
console.log('Manual merge complete.')
