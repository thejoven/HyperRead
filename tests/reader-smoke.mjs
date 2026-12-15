// Run against a production build with npm run test:reader. Use the real
// preload and file readers, with isolated storage and fixture-only dialogs.
import assert from 'node:assert/strict'
import console from 'node:console'
import { mkdtempSync, readFileSync, rmSync, statSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join, resolve } from 'node:path'
import { setTimeout as sleep } from 'node:timers/promises'
import { app, BrowserWindow, ipcMain } from 'electron'
import { readDocument, scanDirectory } from '../electron/document-files.js'

const profile = mkdtempSync(join(tmpdir(), 'hyperread-reader-'))
app.setPath('userData', profile)
app.dock?.hide()
app.on('quit', () => rmSync(profile, { recursive: true, force: true }))

async function checkReader() {
  await app.whenReady()
  const rootPath = resolve('tests/fixtures/ui-regression')
  const files = await scanDirectory(rootPath)
  const reads = []
  const refresh = Promise.withResolvers()
  let delayRefresh = false
  const scan = Promise.withResolvers()
  let scans = 0
  const errors = []
  const assets = new Set()
  const requested = pattern => [...assets].some(name => pattern.test(name))
  let interruptLayout = false
  const layoutAsset = 'elk.js.gz'
  const assetSize = name => statSync(resolve('dist/assets', name)).size
  assert.ok(assetSize('chunk-MermaidDiagram.js') + assetSize(layoutAsset) < 1_000_000,
    'The primary diagram renderer and layout asset should fit under the Vite chunk limit together')
  const window = new BrowserWindow({
    show: false,
    width: 1000,
    height: 700,
    webPreferences: {
      preload: resolve('electron/preload.js'),
      partition: 'reader-test',
      backgroundThrottling: false
    }
  })
  const page = window.webContents
  page.session.webRequest.onBeforeRequest((request, next) => {
    if (interruptLayout && request.url.endsWith('/' + layoutAsset)) {
      interruptLayout = false
      return next({ cancel: true })
    }
    if (/\.(js|gz)$/.test(request.url)) assets.add(request.url.split('/').pop())
    next({})
  })
  page.on('console-message', event => {
    if (event.level === 'error') errors.push(event.message)
  })
  ipcMain.handle('get-fullscreen', () => false)
  const plugins = []
  ipcMain.handle('plugin:list-installed', () => plugins)
  ipcMain.handle('plugin:load-data', () => ({}))
  ipcMain.handle('open-directory-dialog', () => ({ files, rootPath }))
  ipcMain.handle('scan-directory', async () => {
    if (++scans === 2) await scan.promise
    return { files, rootPath }
  })
  let chartDocument
  ipcMain.handle('open-file-dialog', () => chartDocument ?? readDocument(join(rootPath, 'sample.epub')))
  ipcMain.handle('read-file', async (_, path) => {
    assert.ok(files.some(file => file.fullPath === path))
    reads.push(path)
    const result = await readDocument(path)
    if (delayRefresh && path === join(rootPath, 'second.md')) await refresh.promise
    return result
  })

  const run = expression => page.executeJavaScript(expression)
  const waitForPaint = () => run('new Promise(resolve => requestAnimationFrame(() => requestAnimationFrame(() => resolve(true))))')
  async function waitFor(expression) {
    const deadline = Date.now() + 10000
    const ready = typeof expression === 'function' ? expression : () => run('Boolean(' + expression + ')')
    while (!await ready()) {
      if (Date.now() > deadline) throw new Error('Timed out waiting for ' + expression + ' ' + errors.join(', '))
      await sleep(40)
    }
  }
  async function click(selector) {
    const element = 'document.querySelector(' + JSON.stringify(selector) + ')'
    await waitFor(element + ' && !' + element + '.disabled')
    await run(element + '.click()')
  }
  async function openChart(name, chart, renderer, label) {
    chartDocument = {
      fileName: name, filePath: join(rootPath, name + '.md'), fileType: 'markdown',
      content: `~~~mermaid\n${chart}\n~~~`
    }
    await click('header button[title="Open File"]')
    await waitFor(`document.querySelector('.${renderer}-mermaid-container svg')?.textContent.includes(${JSON.stringify(label)})`)
    chartDocument = undefined
  }

  await window.loadFile(resolve('dist/index.html'))
  await waitFor('document.querySelector("img")?.naturalWidth > 0')
  assert.ok(assets.size > 0)
  assert.ok(!requested(/markdown|mermaid|elk|epubviewer|settingsmodal/i))

  await openChart('sequence', 'sequenceDiagram\n  Alice->>Bob: Greeting', 'beautiful', 'Greeting')
  assert.ok(!requested(/elk|mermaid\.core/i), 'Sequence diagrams should load neither ELK nor the fallback')
  await click('header button[title="Open Folder"]')
  await waitFor('document.querySelector("article #ui-regression-home")')
  await waitFor('document.querySelector(".beautiful-mermaid-container svg")?.textContent.includes("Rendered")')
  assert.ok(assets.has(layoutAsset), 'Flowcharts should load ELK')
  assert.ok(!requested(/mermaid\.core/i), 'Flowcharts should use the primary renderer')
  await click('button[title="View Chart in Fullscreen"]')
  const fullscreen = 'document.querySelector(".mermaid-svg-container--fullscreen svg")'
  await waitFor(fullscreen + '?.textContent.includes("Rendered")')
  const width = fullscreen + '.getBoundingClientRect().width'
  const originalWidth = await run(width)
  assert.ok(originalWidth > 0)
  await click('button[title="Zoom In"]')
  await waitFor(width + ' > ' + originalWidth)
  await click('button[title="Close Fullscreen"]')
  await waitFor('!' + fullscreen)
  await click('article a[href*="second.md"]')
  await waitFor('document.querySelector("article #target-section")')
  // A slow refresh must not overwrite a tab selected while it is in flight.
  reads.length = 0
  delayRefresh = true
  await click('button[title="Refresh file list"]')
  await waitFor(() => reads.length > 0)
  await click('[aria-label="Document tabs"] [title$="index.md"]')
  await waitFor('document.querySelector("article #ui-regression-home")')
  refresh.resolve()
  await waitForPaint()
  assert.ok(await run('!!document.querySelector("article #ui-regression-home")'))
  assert.deepEqual(reads, [join(rootPath, 'second.md'), join(rootPath, 'index.md')])

  // A previous folder's scan cannot restore its sidebar after opening a file.
  await click('button[title="Refresh file list"]')
  await waitFor(() => scans === 2)
  await click('header button[title="Open File"]')
  await click('button[title^="Next Page"]')
  const progress = "Object.values(JSON.parse(localStorage.getItem('epub-reading-progress') || '{}'))[0]"
  await waitFor(progress + '?.cfi')
  const before = await run(progress)
  scan.resolve()
  await waitForPaint()
  assert.ok(await run(`!document.querySelector('button[title="Refresh file list"]')`), 'Old directory reopened')
  await run('document.body.dispatchEvent(new KeyboardEvent("keydown", { key: "=", ctrlKey: true, bubbles: true }))')
  await waitFor('document.body.innerText.includes("Adjusting layout")')
  await waitFor('!document.body.innerText.includes("Adjusting layout")')
  await waitFor(progress + '.lastReadAt !== ' + JSON.stringify(before.lastReadAt))
  const after = await run(progress)
  assert.equal(after.cfi, before.cfi)
  assert.equal(after.totalPages, before.totalPages)
  await click('header button[title="Home"]')
  await waitFor('document.querySelector("img")?.naturalWidth > 0')
  await openChart('pie', 'pie title Usage\n  "Offline" : 3\n  "Online" : 7', 'legacy', 'Offline')
  assert.ok(requested(/mermaid\.core/i), 'Pie charts should load the fallback')
  assert.deepEqual(errors, [])

  // Retry a failed asset load on the next chart, even in the same window.
  await window.loadFile(resolve('dist/index.html'))
  interruptLayout = true
  await openChart('interrupted', 'graph LR\n  A[Recovered]-->B', 'legacy', 'Recovered')
  await openChart('retry', 'flowchart LR\n  A[Restored]-->B', 'beautiful', 'Restored')
  await checkLanguages({ plugins, run, click, waitFor })
  await window.loadFile(resolve('dist/index.html'))
  await waitFor(`document.documentElement.lang === 'zh' && document.querySelector('header button[title="打开文件"]')`)
  console.log('Reader smoke test passed')
}

async function checkLanguages({ plugins, run, click, waitFor }) {
  let dialogLabels
  ipcMain.handle('plugin:open-zip-dialog', (_, labels) => {
    dialogLabels = labels
    return 'fixture.zip'
  })
  ipcMain.handle('plugin:install-zip', () => ({ success: false, error: 'missingId' }))
  ipcMain.handle('plugin:read-file', () => ({ content: 'export default {}' }))
  const button = async label => {
    const target = `Array.from(document.querySelectorAll('.macos-scale-in button')).find(b => b.textContent.trim() === ${JSON.stringify(label)})`
    await waitFor(target)
    await run(target + '.click()')
  }
  const shows = text => waitFor(`document.body.innerText.includes(${JSON.stringify(text)})`)
  const key = name => run(`document.body.dispatchEvent(new KeyboardEvent('keydown', { key: ${JSON.stringify(name)}, bubbles: true, cancelable: true }))`)

  await key('Shift')
  await key('Shift')
  await click('input[aria-label="Search query"]')
  await run(`{
    const input = document.querySelector('input[aria-label="Search query"]')
    Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value').set.call(input, 'Restored')
    input.dispatchEvent(new Event('input', { bubbles: true }))
  }`)
  await click('header button[title="Settings"]')
  await button('Plugins')
  await shows('No plugins installed')
  await button('Install Plugin')
  await shows('The id field is missing from manifest.json.')
  assert.deepEqual(dialogLabels, { title: 'Choose a Plugin File', filterName: 'HyperRead Plugins' })

  const domd = JSON.parse(readFileSync('electron/bundled-plugins/domd-editor/manifest.json', 'utf8'))
  plugins.push({ ...domd, bundled: true, defaultEnabled: false }, {
    id: 'sample', name: 'Sample', version: '1.0', author: 'Taylor', description: 'Original text',
    locales: { zh: { name: '示例' } }
  })
  await button('Refresh')
  await shows('DOMD Markdown Editor')
  await shows('By Taylor')
  await run('window.confirm = message => { window.confirmation = message; return false }; true')
  await button('Uninstall')
  await waitFor('window.confirmation === "Uninstall “Sample”?"')
  await button('Enable')
  await shows('The plugin does not export an onload function.')
  await button('Language')
  await button('中文(Chinese)')
  await waitFor(`document.documentElement.lang === 'zh' && document.querySelector('button[title="全屏查看图表"]')`)
  await button('插件')
  await shows('插件未导出 onload 函数。')
  await shows('DOMD Markdown 编辑器')
  await shows('由 Taylor 开发')
  await shows('Original text')
  await button('卸载')
  await waitFor('window.confirmation === "确定要卸载插件“示例”吗？"')
  await button('安装插件')
  await shows('manifest.json 中缺少 id 字段。')
  assert.deepEqual(dialogLabels, { title: '选择插件文件', filterName: 'HyperRead 插件' })
  await key('Escape')
  await waitFor(`!document.querySelector('.macos-scale-in') && document.querySelector('input[aria-label="搜索内容"]')?.value === 'Restored'`)
  await waitFor('document.querySelector(".beautiful-mermaid-container svg")?.textContent.includes("Restored")')
}

checkReader().then(() => app.exit(0), error => {
  console.error(error)
  app.exit(1)
})
