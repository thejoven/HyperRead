import assert from 'node:assert/strict'
import console from 'node:console'
import { Buffer } from 'node:buffer'
import { performance } from 'node:perf_hooks'
import { extractHeadings } from '../src/lib/toc-utils.ts'
import { searchInContent } from '../src/lib/search/search-engine.ts'

function stripMarkdownInline(text) {
  return text
    .replace(/\\([\\`*{}[\]()#+\-.!_>])/g, '$1')
    .replace(/<[^>]+>/g, '')
    .replace(/!\[([^\]]*)\]\([^)]+\)/g, '$1')
    .replace(/\[([^\]]+)\]\([^)]+\)/g, '$1')
    .replace(/\[([^\]]+)\]\[[^\]]*\]/g, '$1')
    .replace(/~~(.+?)~~/g, '$1')
    .replace(/`(.+?)`/g, '$1')
    .replace(/[*_]/g, '')
    .replace(/\s+/g, ' ')
    .trim()
}

function createHeadingSlug(text) {
  const cleanText = stripMarkdownInline(text)
  return cleanText.toLowerCase()
    .replace(/[^\w\s\u4e00-\u9fff-]/g, '')
    .replace(/\s+/g, '-')
    .replace(/-+/g, '-')
    .replace(/^-|-$/g, '') || 'section'
}

function createHeadingIdFactory() {
  const usedIds = new Set()
  return text => {
    const baseId = createHeadingSlug(text)
    let uniqueId = baseId
    let counter = 1
    while (usedIds.has(uniqueId)) uniqueId = `${baseId}-${counter++}`
    usedIds.add(uniqueId)
    return uniqueId
  }
}

// Reference implementation from the baseline commit, retained only in this
// benchmark so future changes can prove both output parity and real speedups.
function baselineExtractHeadings(content) {
  const rawLines = content.split(/\r?\n/)
  let fence = null
  const lines = rawLines.map(line => {
    const fenceMatch = line.match(/^ {0,3}(`{3,}|~{3,})/)
    if (fenceMatch) {
      const marker = fenceMatch[1][0]
      if (!fence) {
        fence = marker
        return ''
      }
      if (fence === marker) {
        fence = null
        return ''
      }
    }
    return fence ? '' : line
  }).join('\n').split(/\r?\n/)

  const headings = []
  const createId = createHeadingIdFactory()
  for (let index = 0; index < lines.length; index++) {
    const line = lines[index]
    const atxMatch = line.match(/^ {0,3}(#{1,6})[ \t]+(.+)$/)
    if (atxMatch) {
      const level = atxMatch[1].length
      const text = stripMarkdownInline(atxMatch[2].replace(/[ \t]+#+[ \t]*$/, '').trim())
      if (text) headings.push({ id: createId(text), text, level })
      continue
    }

    const nextLine = lines[index + 1]
    const setextMatch = nextLine?.match(/^ {0,3}(=+|-+)[ \t]*$/)
    const setextText = stripMarkdownInline(line.trim())
    if (setextMatch && setextText) {
      headings.push({
        id: createId(setextText),
        text: setextText,
        level: setextMatch[1].startsWith('=') ? 1 : 2,
      })
      index++
    }
  }
  return headings
}

function baselineSearchInContent(content, query, options) {
  const startTime = performance.now()
  let source = query.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')
  if (options.wholeWord) source = `\\b${source}\\b`
  const pattern = new RegExp(source, options.caseSensitive ? 'g' : 'gi')
  const lines = content.split('\n')
  const matches = []

  lines.forEach((line, index) => {
    pattern.lastIndex = 0
    let match
    while ((match = pattern.exec(line)) !== null) {
      const matchStart = match.index
      const matchEnd = match.index + match[0].length
      const before = line.substring(Math.max(0, matchStart - 40), matchStart)
      const after = line.substring(matchEnd, Math.min(line.length, matchEnd + 40))
      matches.push({
        lineNumber: index + 1,
        lineContent: line,
        matchStart,
        matchEnd,
        beforeContext: before.length < matchStart ? '...' + before.substring(3) : before,
        afterContext: after.length < line.length - matchEnd ? after : after.substring(0, after.length - 3) + '...',
        matchedText: match[0],
      })
      if (match.index === pattern.lastIndex) pattern.lastIndex++
    }
  })

  return { matches, totalMatches: matches.length, searchTime: performance.now() - startTime }
}

function makeDocument() {
  const lines = []
  for (let index = 0; index < 20000; index++) {
    if (index % 100 === 0) lines.push(`## Heading ${index / 100}`)
    else if (index % 1000 === 500) lines.push('```js')
    else if (index % 1000 === 501) lines.push('# fenced heading must be ignored')
    else if (index % 1000 === 502) lines.push('```')
    else lines.push(`Ordinary prose line ${index} with enough text to represent a real document. Needle appears here for search workloads.`)
  }
  return lines.join('\n')
}

function median(values) {
  values.sort((a, b) => a - b)
  return values[Math.floor(values.length / 2)]
}

function measure(fn, iterations = 35) {
  for (let index = 0; index < 5; index++) fn()
  const samples = []
  for (let index = 0; index < iterations; index++) {
    const start = performance.now()
    fn()
    samples.push(performance.now() - start)
  }
  return median(samples)
}

function report(name, baseline, current) {
  const ratio = baseline / current
  console.log(`${name}: baseline ${baseline.toFixed(2)} ms -> current ${current.toFixed(2)} ms (${ratio.toFixed(1)}x)`)
}

const document = makeDocument()
assert.deepEqual(extractHeadings(document), baselineExtractHeadings(document))
report('extractHeadings', measure(() => baselineExtractHeadings(document)), measure(() => extractHeadings(document)))

const repeated = '## Repeat\n'.repeat(2000)
assert.deepEqual(extractHeadings(repeated), baselineExtractHeadings(repeated))
report('extractHeadings (2000 identical headings)',
  measure(() => baselineExtractHeadings(repeated), 9),
  measure(() => extractHeadings(repeated), 9))

const searchOptions = { caseSensitive: false, useRegex: false, wholeWord: false }
const baselineResult = baselineSearchInContent(document, 'needle', searchOptions)
const currentResult = searchInContent(document, 'needle', searchOptions)
assert.equal(currentResult.matches.length, baselineResult.matches.length)
assert.deepEqual(
  currentResult.matches.map(({ lineNumber, lineContent, matchStart, matchEnd }) => ({ lineNumber, lineContent, matchStart, matchEnd })),
  baselineResult.matches.map(({ lineNumber, lineContent, matchStart, matchEnd }) => ({ lineNumber, lineContent, matchStart, matchEnd }))
)
report('searchInContent', measure(() => baselineSearchInContent(document, 'needle', searchOptions)), measure(() => searchInContent(document, 'needle', searchOptions)))
console.log(`fixture: ${(Buffer.byteLength(document) / 1024 / 1024).toFixed(2)} MiB, ${currentResult.matches.length} matches`)
