import test from 'node:test'
import assert from 'node:assert/strict'
import { Buffer } from 'node:buffer'
import console from 'node:console'
import fs from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { dirname, join } from 'node:path'
import { isOpenableDocumentPath, readDocument, scanDirectory } from '../electron/document-files.js'

async function tempDirectory(t) {
  const root = await fs.mkdtemp(join(tmpdir(), 'hyperread-docs-'))
  t.after(() => fs.rm(root, { recursive: true, force: true }))
  return root
}

test('document reads preserve UTF-8, filename casing and read errors', async t => {
  const root = await tempDirectory(t)
  const content = '中文 📖\r\n'
  for (const [name, fileName, fileType] of [
    ['first.md', 'first', 'markdown'], ['second.MD', 'second.MD', 'markdown'],
    ['index.htm', 'index', 'html'], ['note.txt', 'note', 'text'],
  ]) {
    const filePath = join(root, name)
    await fs.writeFile(filePath, content)
    assert.ok(isOpenableDocumentPath(filePath))
    assert.deepEqual(await readDocument(filePath), { filePath, fileName, fileType, content })
  }
  assert.equal(isOpenableDocumentPath('ignore.js'), false)
  await assert.rejects(readDocument(join(root, 'missing.md')), { code: 'ENOENT' })
})

test('PDF and associated EPUB opens use paths, other EPUB opens return exact base64', async t => {
  const root = await tempDirectory(t)
  const pdf = join(root, 'sample.pdf')
  const epub = join(root, 'sample.epub')
  assert.deepEqual(await readDocument(pdf), {
    content: pdf, fileName: 'sample', filePath: pdf, fileType: 'pdf',
  })
  assert.equal((await readDocument(epub, { epubAsPath: true })).content, epub)

  const bytes = Buffer.alloc(1024 * 1024 + 1, 0xab)
  await fs.writeFile(epub, bytes)
  assert.deepEqual(await readDocument(epub), {
    content: bytes.toString('base64'), fileName: 'sample', filePath: epub, fileType: 'epub',
  })
})

test('directory scans filter entries, sort paths and limit title reads to the first 64 KiB', async t => {
  const root = await tempDirectory(t)
  for (const folder of ['nested', '.hidden', 'node_modules']) {
    await fs.mkdir(join(root, folder))
    await fs.writeFile(join(root, folder, 'chapter.MD'), '~~~\n# Ignore\n~~~\nChapter\n===\n')
  }
  await fs.writeFile(join(root, 'a.markdown'), '\uFEFF---\r\ntitle: "**标题**"\r\n---\r\n# Other')
  await fs.writeFile(join(root, 'b.md'), 'x'.repeat(64 * 1024) + '\n# Outside limit')
  for (const file of ['c.HTML', 'd.pdf', 'e.epub', 'f.txt', 'g.js']) {
    await fs.writeFile(join(root, file), '# Ignore')
  }
  const files = await scanDirectory(root)
  assert.deepEqual(files.map(f => [f.relativePath, f.fileType, f.documentTitle]), [
    ['a.markdown', 'markdown', '标题'], ['b.md', 'markdown', undefined],
    ['c.HTML', 'html', undefined], ['d.pdf', 'pdf', undefined], ['e.epub', 'epub', undefined],
    [join('nested', 'chapter.MD'), 'markdown', 'Chapter'],
  ])
  assert.equal(files.at(-1).name, 'chapter')
  assert.equal(files.at(-1).directory, 'nested')
})

test('a failed title read closes the file and leaves the rest of the scan intact', async t => {
  const root = await tempDirectory(t)
  await fs.writeFile(join(root, 'a.md'), '# First')
  await fs.writeFile(join(root, 'b.md'), '# Second')
  const open = fs.open
  const close = t.mock.fn()
  t.mock.method(console, 'warn', () => {})
  t.mock.method(fs, 'open', async (filePath, flags) => {
    if (filePath !== join(root, 'a.md')) return open(filePath, flags)
    return { read: async () => { throw new Error('Read failed') }, close }
  })
  const files = await scanDirectory(root)
  assert.equal(close.mock.callCount(), 1)
  assert.deepEqual(files.map(file => file.documentTitle), [undefined, 'Second'])
})

test('concurrent scans reuse separate title buffers without leaking bytes across files', async t => {
  const roots = [await tempDirectory(t), await tempDirectory(t)]
  const buffers = new Map(roots.map(root => [root, new Set()]))
  for (const [scan, root] of roots.entries()) {
    for (let i = 0; i < 48; i++) {
      const name = String(i).padStart(2, '0')
      const content = i < 32 ? 'body\n# Scan ' + scan + '/' + name : ''
      await fs.writeFile(join(root, name + '.md'), content)
    }
  }
  const open = fs.open
  t.mock.method(fs, 'open', async (filePath, flags) => {
    const file = await open(filePath, flags)
    const read = file.read.bind(file)
    file.read = (buffer, ...args) => {
      buffers.get(dirname(filePath)).add(buffer)
      return read(buffer, ...args)
    }
    return file
  })
  await Promise.all(roots.map(async (root, scan) => {
    const files = await scanDirectory(root)
    assert.equal(files.length, 48)
    assert.equal(buffers.get(root).size, 16)
    for (const file of files) {
      assert.equal(file.documentTitle, Number(file.name) < 32 ? 'Scan ' + scan + '/' + file.name : undefined)
    }
  }))
  for (const buffer of buffers.get(roots[0])) assert.ok(!buffers.get(roots[1]).has(buffer))
})
