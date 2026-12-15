import test from 'node:test'
import assert from 'node:assert/strict'
import { readdirSync, readFileSync } from 'node:fs'
import { join } from 'node:path'
import { en } from '../src/lib/i18n/locales/en.ts'
import { zh } from '../src/lib/i18n/locales/zh.ts'
import { pluginDisplayInfo } from '../src/lib/plugins/display.ts'
import { formatShortcutKeys } from '../src/lib/shortcut-labels.ts'
import native from '../electron/i18n.js'

test('English and Chinese messages have matching keys and placeholders', () => {
  const placeholders = text => (text.match(/\{\w+\}/g) ?? []).sort()
  function compare(left, right, path) {
    assert.equal(typeof left, typeof right, path)
    if (typeof left === 'string') {
      assert.ok(left.trim() && right.trim(), path)
      assert.deepEqual(placeholders(left), placeholders(right), path)
    } else if (typeof left === 'function') {
      for (const render of [left, right]) assert.ok(render('test.md').includes('test.md'), path)
    } else {
      assert.deepEqual(Object.keys(left).sort(), Object.keys(right).sort(), path)
      for (const key of Object.keys(left)) compare(left[key], right[key], path + '.' + key)
    }
  }
  compare(en, zh, 'renderer')
  compare(native.en, native.zh, 'electron')
})

test('literal translation lookups resolve to messages in both languages', () => {
  for (const file of readdirSync('src', { recursive: true })) {
    if (!/\.tsx?$/.test(file)) continue
    const source = readFileSync(join('src', file), 'utf8')
    for (const [, key] of source.matchAll(/\bt\(\s*['"]([\w.]+)['"]/g)) {
      for (const locale of [en, zh]) {
        const message = key.split('.').reduce((value, part) => value?.[part], locale)
        assert.equal(typeof message, 'string', file + ' → ' + key)
      }
    }
  }
})

test('plugin translations fall back per field without rewriting the manifest', () => {
  const original = { name: 'Bookmarks', description: 'Saved pages' }
  const manifest = { ...original, locales: { zh: { name: '书签', description: ' ' } } }
  assert.deepEqual(pluginDisplayInfo(manifest, 'zh'), { name: '书签', description: original.description })
  assert.deepEqual(pluginDisplayInfo(manifest, 'en'), original)
  assert.deepEqual(pluginDisplayInfo(original, 'zh'), original)
})

test('bundled plugins, examples and the template provide both names and descriptions', () => {
  const manifests = ['plugin-template/manifest.json']
  for (const root of ['electron/bundled-plugins', 'plugins', 'demo-plugin']) {
    for (const entry of readdirSync(root, { withFileTypes: true })) {
      if (entry.isDirectory()) manifests.push(join(root, entry.name, 'manifest.json'))
    }
  }
  for (const path of manifests) {
    const manifest = JSON.parse(readFileSync(path, 'utf8'))
    const english = pluginDisplayInfo(manifest, 'en')
    const chinese = pluginDisplayInfo(manifest, 'zh')
    for (const key of ['name', 'description']) {
      assert.ok(english[key]?.trim() && chinese[key]?.trim(), path)
      assert.notEqual(english[key], chinese[key], path + ' → ' + key)
    }
  }
})

test('translated shortcut labels preserve saved key combinations', () => {
  const keys = Object.freeze(['shift+space', ' ', 'g g', 'ctrl++'])
  assert.equal(formatShortcutKeys(keys, () => zh.shortcuts.space), 'Shift + 空格 / 空格 / G G / Ctrl + +')
  assert.equal(formatShortcutKeys(keys, () => en.shortcuts.space), 'Shift + Space / Space / G G / Ctrl + +')
})
