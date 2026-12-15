const fs = require('fs')
const path = require('path')

const SCANNABLE_DOCUMENT_TYPES = new Map([
  ['.md', 'markdown'], ['.markdown', 'markdown'],
  ['.html', 'html'], ['.htm', 'html'],
  ['.pdf', 'pdf'], ['.epub', 'epub']
])
const SCAN_CONCURRENCY = 16
const TITLE_BYTES = 64 * 1024

function isOpenableDocumentPath(filePath) {
  const ext = path.extname(filePath).toLowerCase()
  return ext === '.txt' || SCANNABLE_DOCUMENT_TYPES.has(ext)
}

function cleanMarkdownTitle(rawTitle) {
  return rawTitle
    .replace(/^\uFEFF/, '')
    .trim()
    .replace(/^['"]|['"]$/g, '')
    .replace(/!\[([^\]]*)\]\([^)]+\)/g, '$1')
    .replace(/\[([^\]]+)\]\([^)]+\)/g, '$1')
    .replace(/[`*_~]/g, '')
    .replace(/<[^>]+>/g, '')
    .replace(/\s+/g, ' ')
    .trim()
}

function extractMarkdownTitle(content) {
  const lines = content.replace(/^\uFEFF/, '').split(/\r?\n/)
  let startIndex = 0

  if (lines[0]?.trim() === '---') {
    let frontmatterTitle

    for (let index = 1; index < lines.length; index++) {
      const line = lines[index].trim()

      if (/^(---|\.\.\.)\s*$/.test(line)) {
        startIndex = index + 1
        if (frontmatterTitle) return frontmatterTitle
        break
      }

      const titleMatch = line.match(/^title:\s*(.+?)\s*$/i)
      if (titleMatch) {
        const cleaned = cleanMarkdownTitle(titleMatch[1])
        if (cleaned) frontmatterTitle = cleaned
      }
    }

    if (frontmatterTitle) return frontmatterTitle
  }

  let inFence = false
  let fenceMarker = ''

  for (let index = startIndex; index < lines.length; index++) {
    const line = lines[index]
    const fenceMatch = line.trimStart().match(/^(`{3,}|~{3,})/)

    if (fenceMatch) {
      const marker = fenceMatch[1][0]
      if (!inFence) {
        inFence = true
        fenceMarker = marker
      } else if (marker === fenceMarker) {
        inFence = false
        fenceMarker = ''
      }
      continue
    }

    if (inFence) continue

    const atxHeading = line.match(/^\s{0,3}#\s+(.+?)\s*#*\s*$/)
    if (atxHeading) {
      const cleaned = cleanMarkdownTitle(atxHeading[1])
      if (cleaned) return cleaned
    }

    const setextTitle = line.trim()
    const setextUnderline = lines[index + 1]?.match(/^\s{0,3}=+\s*$/)
    if (setextTitle && setextUnderline) {
      const cleaned = cleanMarkdownTitle(setextTitle)
      if (cleaned) return cleaned
    }
  }

  return undefined
}

// PDF 始终使用路径。通过系统文件关联打开的 EPUB 由前端自行加载。
async function readDocument(filePath, { epubAsPath = false } = {}) {
  const ext = path.extname(filePath).toLowerCase()
  const fileName = path.basename(filePath, ext)
  const fileType = SCANNABLE_DOCUMENT_TYPES.get(ext) || 'text'
  let content = filePath
  if (fileType === 'epub') {
    if (!epubAsPath) content = (await fs.promises.readFile(filePath)).toString('base64')
  } else if (fileType !== 'pdf') {
    content = await fs.promises.readFile(filePath, 'utf-8')
  }

  return { content, fileName, filePath, fileType }
}

async function readMarkdownTitle(filePath, buffer) {
  const file = await fs.promises.open(filePath, 'r')
  try {
    const { bytesRead } = await file.read(buffer, 0, buffer.length, 0)
    return extractMarkdownTitle(buffer.toString('utf8', 0, bytesRead))
  } finally {
    await file.close()
  }
}

async function forEachWithConcurrency(items, processItem) {
  let nextIndex = 0
  const workers = Array.from({ length: Math.min(SCAN_CONCURRENCY, items.length) }, async (_, workerIndex) => {
    while (nextIndex < items.length) {
      const index = nextIndex++
      await processItem(items[index], index, workerIndex)
    }
  })

  await Promise.all(workers)
}

async function scanDirectory(dirPath) {
  const documentFiles = []
  const markdownFiles = []
  let currentDirectories = [dirPath]

  while (currentDirectories.length > 0) {
    const entriesPerDirectory = new Array(currentDirectories.length)
    await forEachWithConcurrency(currentDirectories, async (currentPath, index) => {
      try {
        entriesPerDirectory[index] = await fs.promises.readdir(currentPath, { withFileTypes: true })
      } catch (error) {
        console.error('Error scanning directory:', currentPath, error)
        entriesPerDirectory[index] = []
      }
    })
    const nextDirectories = []

    for (let index = 0; index < currentDirectories.length; index++) {
      const currentPath = currentDirectories[index]

      for (const entry of entriesPerDirectory[index]) {
        if (entry.isDirectory()) {
          if (!entry.name.startsWith('.') && entry.name !== 'node_modules') {
            nextDirectories.push(path.join(currentPath, entry.name))
          }
          continue
        }
        if (!entry.isFile()) continue

        const extension = path.extname(entry.name)
        const fileType = SCANNABLE_DOCUMENT_TYPES.get(extension.toLowerCase())
        if (!fileType) continue

        const fullPath = path.join(currentPath, entry.name)
        const relativePath = path.relative(dirPath, fullPath)
        const documentFile = {
          name: path.basename(entry.name, extension),
          fileName: entry.name,
          fullPath,
          relativePath,
          directory: path.dirname(relativePath) || '.',
          fileType
        }

        documentFiles.push(documentFile)
        if (documentFile.fileType === 'markdown') markdownFiles.push(documentFile)
      }
    }

    currentDirectories = nextDirectories
  }

  // 本次扫描的每个 worker 串行复用自己的缓冲区，只解析实际读取的字节。
  const buffers = []
  await forEachWithConcurrency(markdownFiles, async (file, _index, workerIndex) => {
    try {
      buffers[workerIndex] ??= Buffer.alloc(TITLE_BYTES)
      const title = await readMarkdownTitle(file.fullPath, buffers[workerIndex])
      if (title) file.documentTitle = title
    } catch (error) {
      console.warn('Main: failed to extract markdown title:', file.fullPath, error.message)
    }
  })

  return documentFiles.sort((a, b) => a.relativePath.localeCompare(b.relativePath))
}

module.exports = { isOpenableDocumentPath, readDocument, scanDirectory }
