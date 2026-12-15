import { useState, useEffect, useCallback, useRef } from 'react'
import { toast } from 'sonner'
import type { FileInfo, DirectoryData } from '@/types/directory'
import type { FileData } from '@/types/file'
import { extractMarkdownTitle } from '@/lib/markdown-title'
import { useT } from '@/lib/i18n'

type FileType = NonNullable<FileInfo['fileType']>

interface DraggedFile {
  file: File
  fullPath: string
  relativePath: string
  name: string
  fileType: FileType
  systemPath?: string
}

interface UseDragDropOptions {
  cache: ReadonlyMap<string, string>
  currentContent?: string
  onSingleFileDrop: (data: FileData) => void
  onDirectoryDrop: (
    directoryData: DirectoryData,
    fileContentCache: Map<string, string>,
    directoryNames: string[],
    firstFileData: FileData | null,
    systemRootPath: string | null
  ) => void
}

function getFileType(fileName: string): FileType | undefined {
  const lowerName = fileName.toLowerCase()
  if (lowerName.endsWith('.pdf')) return 'pdf'
  if (lowerName.endsWith('.epub')) return 'epub'
  if (lowerName.endsWith('.html') || lowerName.endsWith('.htm')) return 'html'
  if (lowerName.endsWith('.md') || lowerName.endsWith('.markdown')) return 'markdown'
}

function getSystemPath(file: File) {
  return 'path' in file && typeof file.path === 'string' ? file.path.replace(/\\/g, '/') : undefined
}

async function collectEntry(entry: FileSystemEntry, files: DraggedFile[]) {
  if (entry.isFile) {
    const fileType = getFileType(entry.name)
    if (!fileType) return
    const file = await new Promise<File>((resolve, reject) => {
      (entry as FileSystemFileEntry).file(resolve, reject)
    })
    const systemPath = getSystemPath(file)
    files.push({
      file,
      fileType,
      systemPath,
      fullPath: systemPath || entry.fullPath.replace(/\\/g, '/'),
      relativePath: entry.fullPath.replace(/^\//, ''),
      name: entry.name
    })
    return
  }

  if (!entry.isDirectory) return
  const reader = (entry as FileSystemDirectoryEntry).createReader()
  // Chromium returns directory entries in batches, ending with an empty batch.
  while (true) {
    const batch = await new Promise<FileSystemEntry[]>((resolve, reject) => reader.readEntries(resolve, reject))
    if (!batch.length) break
    for (const child of batch) {
      if (child.isDirectory && (child.name.startsWith('.') || child.name === 'node_modules')) continue
      try {
        await collectEntry(child, files)
      } catch (error) {
        console.warn('Failed to read dropped entry:', child.name, error)
      }
    }
  }
}

function findDirectoryPath(name: string, dropped: File[], files: DraggedFile[]): string | null {
  const target = name.toLowerCase()
  for (const file of dropped) {
    const path = getSystemPath(file)
    if (path && file.name.toLowerCase() === target) return path
  }

  // Some Electron versions expose system paths only on child files.
  for (const file of files) {
    let path = file.systemPath
    for (let depth = 0; path && depth < 10; depth++) {
      path = path.substring(0, path.lastIndexOf('/'))
      if (path.slice(path.lastIndexOf('/') + 1).toLowerCase() === target) return path
    }
  }
  return null
}

async function readContent({ file, fileType, fullPath }: DraggedFile, urls: Map<string, string>): Promise<string> {
  if (fileType === 'pdf' || fileType === 'epub') {
    const url = URL.createObjectURL(file)
    urls.set(url, fullPath)
    return url
  }
  // Preserve FileReader's encoding detection for text files with a BOM.
  return new Promise((resolve, reject) => {
    const reader = new FileReader()
    reader.onload = () => resolve(reader.result as string)
    reader.onerror = () => reject(reader.error)
    reader.readAsText(file)
  })
}

function droppedDocument(file: DraggedFile, content: string): FileData {
  return {
    content,
    fileName: file.name.slice(0, file.name.lastIndexOf('.')),
    filePath: file.fullPath,
    fileType: file.fileType,
    isDragged: true
  }
}

export function useDragDrop({ onSingleFileDrop, onDirectoryDrop, cache, currentContent }: UseDragDropOptions) {
  const t = useT()
  const [isDragOver, setIsDragOver] = useState(false)
  const dragCounter = useRef(0)
  const objectUrls = useRef(new Map<string, string>())

  // Cache updates and document transitions can commit separately. A viewer
  // may still be using a URL immediately after its tab has been closed.
  useEffect(() => {
    for (const [url, path] of objectUrls.current) {
      if (currentContent === url || cache.get(path) === url) continue
      URL.revokeObjectURL(url)
      objectUrls.current.delete(url)
    }
  }, [cache, currentContent])

  useEffect(() => {
    const urls = objectUrls.current
    return () => {
      for (const url of urls.keys()) URL.revokeObjectURL(url)
      urls.clear()
    }
  }, [])

  const handleDrop = useCallback(async (e: DragEvent) => {
    e.preventDefault()
    e.stopPropagation()
    setIsDragOver(false)
    dragCounter.current = 0
    const newUrls = new Map<string, string>()

    try {
      // DataTransfer is readable only during the drop event. Snapshot before awaiting I/O.
      const dropped = Array.from(e.dataTransfer?.files ?? [])
      const entries = Array.from(e.dataTransfer?.items ?? [])
        .filter(item => item.kind === 'file')
        .map(item => item.webkitGetAsEntry())
      const files: DraggedFile[] = []
      const directories: string[] = []
      for (const entry of entries) {
        if (!entry) continue
        if (entry.isDirectory) directories.push(entry.name)
        await collectEntry(entry, files)
      }

      if (!files.length) {
        toast.error(t('ui.messages.unsupportedDrop'))
        return
      }

      const first = files[0]
      if (files.length === 1 && directories.length === 0) {
        const content = await readContent(first, newUrls)
        onSingleFileDrop(droppedDocument(first, content))
        return
      }

      const contents = new Map<string, string>()
      const fileInfos: FileInfo[] = []
      for (const file of files) {
        const { name, fullPath, relativePath, fileType } = file
        const slash = relativePath.lastIndexOf('/')
        const info: FileInfo = {
          name: name.slice(0, name.lastIndexOf('.')),
          fileName: name,
          fullPath,
          relativePath,
          directory: slash < 0 ? '.' : relativePath.slice(0, slash),
          fileType
        }
        fileInfos.push(info)
        try {
          const content = await readContent(file, newUrls)
          contents.set(fullPath, content)
          if (fileType === 'markdown') {
            const title = extractMarkdownTitle(content)
            if (title) info.documentTitle = title
          }
        } catch (error) {
          console.error('Failed to read dropped file:', name, error)
        }
      }

      const rootPath = directories.length ? `Dropped ${directories.length} folder(s)` : 'Dropped files'
      const firstContent = contents.get(first.fullPath)
      onDirectoryDrop(
        { files: fileInfos, rootPath },
        contents,
        directories,
        firstContent === undefined ? null : droppedDocument(first, firstContent),
        directories.length === 1 ? findDirectoryPath(directories[0], dropped, files) : null
      )
    } catch (error) {
      for (const url of newUrls.keys()) URL.revokeObjectURL(url)
      newUrls.clear()
      console.error('React: Error processing dropped files:', error)
      toast.error(t('ui.messages.dropFailed'))
    } finally {
      // Only track URLs once the whole drop has been handed to the tab cache.
      for (const [url, path] of newUrls) objectUrls.current.set(url, path)
    }
  }, [onSingleFileDrop, onDirectoryDrop, t])

  useEffect(() => {
    const handleDragEnter = (e: DragEvent) => {
      if (e.dataTransfer?.types.includes('Files') && ++dragCounter.current === 1) {
        setIsDragOver(true)
      }
    }

    const handleDragLeave = () => {
      dragCounter.current = Math.max(0, dragCounter.current - 1)
      if (dragCounter.current === 0) setIsDragOver(false)
    }

    const handleDragOver = (e: DragEvent) => {
      e.preventDefault()
      e.stopPropagation()
      if (e.dataTransfer) {
        e.dataTransfer.dropEffect = 'copy'
      }
    }

    document.addEventListener('dragenter', handleDragEnter)
    document.addEventListener('dragleave', handleDragLeave)
    document.addEventListener('dragover', handleDragOver)
    document.addEventListener('drop', handleDrop)

    return () => {
      document.removeEventListener('dragenter', handleDragEnter)
      document.removeEventListener('dragleave', handleDragLeave)
      document.removeEventListener('dragover', handleDragOver)
      document.removeEventListener('drop', handleDrop)
    }
  }, [handleDrop])

  return { isDragOver }
}
