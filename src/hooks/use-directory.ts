import { useState, useCallback, useRef } from 'react'
import { toast } from 'sonner'
import type { FileInfo, DirectoryData } from '@/types/directory'
import type { FileData } from '@/types/file'
import { useT } from '@/lib/i18n'

export function useDirectory() {
  const t = useT()

  const [directory, setDirectory] = useState<{
    data: DirectoryData
    rootPath: string | null
    droppedNames?: string[]
  } | null>(null)
  const [showRefreshHint, setShowRefreshHint] = useState(false)
  const [isRefreshing, setIsRefreshing] = useState(false)
  const directoryRevision = useRef(0)

  const changeDirectory = useCallback((
    data: DirectoryData | null,
    rootPath = data?.rootPath ?? null,
    droppedNames?: string[]
  ) => {
    directoryRevision.current++
    setIsRefreshing(false)
    setDirectory(data && { data, rootPath, droppedNames })
    setShowRefreshHint(false)
  }, [])

  const loadFileFromDirectory = useCallback(async (
    fileInfo: FileInfo,
    fileContentCache: ReadonlyMap<string, string> | null,
    setFileData: (data: FileData) => void,
    openTabWithData: (data: FileData) => void,
    setLoading: (loading: boolean) => void
  ) => {
    if (!window.electronAPI) return

    console.log('React: loading file from directory:', fileInfo.fullPath)

    // Use cached content when available (tabs cache or enhanced drag mode cache)
    const cachedContent = fileContentCache?.get(fileInfo.fullPath)
    if (cachedContent !== undefined) {
      const opened = {
        content: cachedContent,
        fileName: fileInfo.name,
        filePath: fileInfo.fullPath,
        fileType: fileInfo.fileType
      }
      openTabWithData(opened)
      setFileData(opened)
      return
    }

    // Fallback to IPC file reading — show loading only for async reads
    setLoading(true)
    try {
      console.log('React: reading file via IPC:', fileInfo.fullPath)
      const data = await window.electronAPI.readFile(fileInfo.fullPath)
      const opened = {
        ...data,
        filePath: fileInfo.fullPath
      }
      openTabWithData(opened)
      setFileData(opened)
    } catch (error) {
      console.error('React: Failed to load file from directory:', error)
      toast.error(t('ui.messages.fileLoadFailed'), { description: fileInfo.fullPath })
    } finally {
      setLoading(false)
    }
  }, [t])

  const handleRefresh = useCallback(async (clearCache: () => void) => {
    if (!window.electronAPI || isRefreshing) return false
    if (!directory) return true // Single-file mode only reloads the current document.
    if (!directory.rootPath) {
      setShowRefreshHint(true)
      return false
    }

    const revision = directoryRevision.current
    setIsRefreshing(true)
    try {
      const data = await window.electronAPI.scanDirectory(directory.rootPath)
      // The user may have opened another folder or file during the scan.
      if (revision !== directoryRevision.current) return false
      if (data?.files.length) {
        changeDirectory(data)
        clearCache()
      }
    } catch (error) {
      if (revision !== directoryRevision.current) return false
      console.error('React: Failed to refresh directory:', error)
      toast.error(t('ui.messages.directoryLoadFailed'), { description: directory.rootPath })
    } finally {
      if (revision === directoryRevision.current) setIsRefreshing(false)
    }
    return true
  }, [directory, isRefreshing, changeDirectory, t])

  return {
    directoryData: directory?.data,
    isDirectoryMode: directory !== null,
    isEnhancedDragMode: directory?.droppedNames !== undefined,
    draggedDirectoryNames: directory?.droppedNames ?? [],
    showRefreshHint,
    isRefreshing,
    setShowRefreshHint,
    handleRefresh,
    loadFileFromDirectory,
    changeDirectory
  }
}
