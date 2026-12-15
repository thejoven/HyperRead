import test from 'node:test'
import assert from 'node:assert/strict'
import {
  createHeadingIdFactory,
  createHeadingSlug,
  extractHeadings,
} from '../src/lib/toc-utils.ts'

test('extractHeadings preserves ATX, Setext, inline markup and duplicate IDs', () => {
  const content = [
    '# Hello *world*',
    '## Hello *world*',
    'Setext **title**',
    '===',
    'Another [link](https://example.com)',
    '---',
    '####    ',
    '####### not a heading',
    '#no-space',
  ].join('\n')

  assert.deepEqual(extractHeadings(content), [
    { id: 'hello-world', text: 'Hello world', level: 1 },
    { id: 'hello-world-1', text: 'Hello world', level: 2 },
    { id: 'setext-title', text: 'Setext title', level: 1 },
    { id: 'another-link', text: 'Another link', level: 2 },
  ])
})

test('extractHeadings ignores fenced code and supports CRLF', () => {
  const content = [
    '# Before',
    '```md',
    '# Inside backticks',
    'Inside setext',
    '---',
    '```',
    '~~~md',
    '## Inside tildes',
    '~~~',
    'Real title',
    '---',
    '## After',
  ].join('\r\n')

  assert.deepEqual(extractHeadings(content), [
    { id: 'before', text: 'Before', level: 1 },
    { id: 'real-title', text: 'Real title', level: 2 },
    { id: 'after', text: 'After', level: 2 },
  ])
})

test('heading slug and duplicate factory behavior stays stable', () => {
  assert.equal(createHeadingSlug('  Hello, 世界! `code`  '), 'hello-世界-code')
  assert.equal(createHeadingSlug('***'), 'section')

  const createId = createHeadingIdFactory()
  assert.equal(createId('Repeat'), 'repeat')
  assert.equal(createId('Repeat'), 'repeat-1')
  assert.equal(createId('Repeat'), 'repeat-2')
})

test('generated suffixes skip existing headings and reserve IDs for nested collisions', () => {
  const createId = createHeadingIdFactory()
  assert.deepEqual(
    ['Intro', 'Intro-1', 'Intro', 'Intro-1', 'INTRO', 'Intro-2', 'Intro-1-1'].map(createId),
    ['intro', 'intro-1', 'intro-2', 'intro-1-1', 'intro-3', 'intro-2-1', 'intro-1-1-1']
  )
})
