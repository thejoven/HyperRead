import test from 'node:test'
import assert from 'node:assert/strict'
import { setTimeout } from 'node:timers'
import { debounce, searchInContent } from '../src/lib/search/search-engine.ts'

const options = { caseSensitive: false, useRegex: false, wholeWord: false }

function simplify(result) {
  return result.matches.map(match => ({
    lineNumber: match.lineNumber,
    lineContent: match.lineContent,
    matchStart: match.matchStart,
    matchEnd: match.matchEnd,
    beforeContext: match.beforeContext,
    afterContext: match.afterContext,
  }))
}

test('plain search escapes regex characters and preserves line positions', () => {
  const result = searchInContent('a.c\nabc a.c A.C\nlast', 'a.c', options)
  assert.equal(result.matches.length, 3)
  assert.deepEqual(result.matches.map(match => [match.lineNumber, match.matchStart]), [
    [1, 0], [2, 4], [2, 8],
  ])
  assert.equal(result.matches[0].lineContent.slice(result.matches[0].matchStart, result.matches[0].matchEnd), 'a.c')
})

test('case, whole-word and regex options retain existing semantics', () => {
  assert.equal(searchInContent('Cat cat concatenate', 'cat', options).matches.length, 3)
  assert.equal(searchInContent('Cat cat concatenate', 'cat', { ...options, caseSensitive: true }).matches.length, 2)
  assert.equal(searchInContent('Cat cat concatenate', 'cat', { ...options, wholeWord: true }).matches.length, 2)
  assert.equal(searchInContent('a1 a22 a333', 'a\\d+', { ...options, useRegex: true }).matches.length, 3)
})

test('invalid and zero-width regexes terminate safely', () => {
  assert.deepEqual(searchInContent('abc', '[', { ...options, useRegex: true }).matches, [])
  const result = searchInContent('ab\ncd', '^', { ...options, useRegex: true })
  assert.deepEqual(result.matches.map(match => [match.lineNumber, match.matchStart, match.matchEnd]), [
    [1, 0, 0], [2, 0, 0],
  ])
})

test('context generation remains compatible for short and long lines', () => {
  const longLine = `${'x'.repeat(80)}needle${'y'.repeat(80)}`
  const result = searchInContent(`short needle\n${longLine}`, 'needle', options)
  assert.equal(result.matches[0].beforeContext, '')
  assert.equal(result.matches[0].afterContext, '')
  assert.ok(result.matches[1].beforeContext.startsWith('...'))
  assert.equal(result.matches[1].afterContext, 'y'.repeat(40))
  assert.deepEqual(simplify(searchInContent('no match', 'needle', options)), [])
})

test('debounce cancels pending work', async () => {
  let calls = 0
  const run = debounce(() => { calls++ }, 5)
  assert.equal(typeof run.cancel, 'function')
  run()
  run.cancel()
  await new Promise(resolve => setTimeout(resolve, 20))
  assert.equal(calls, 0)
})
