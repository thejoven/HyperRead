import { useCallback } from 'react'
import { toast } from 'sonner'
import { resolvePath } from '@/utils/path'
import { useT } from '@/lib/i18n'
import type { FileData } from '@/types/file'

interface UseFileNavigationOptions {
  setLoading: (loading: boolean) => void
  setFileData: (data: FileData) => void
  openTabWithData: (data: FileData) => void
}

interface UseFileNavigationReturn {
  handleFileNavigation: (targetPath: string, currentPath?: string) => Promise<void>
}

export function useFileNavigation({
  setLoading,
  setFileData,
  openTabWithData
}: UseFileNavigationOptions): UseFileNavigationReturn {
  const t = useT()

  const handleFileNavigation = useCallback(async (targetPath: string, currentPath?: string) => {
    let resolvedPath = targetPath
    try {
      setLoading(true)

      // Resolve the target file path
      resolvedPath = resolvePath(targetPath, currentPath)

      console.log('File navigation details:', {
        targetPath,
        currentPath,
        resolvedPath,
        currentDir: currentPath ? currentPath.substring(0, currentPath.lastIndexOf('/')) : 'undefined'
      })

      // Read the target file
      if (window.electronAPI?.readFile) {
        const newFileData = await window.electronAPI.readFile(resolvedPath)

        if (!newFileData) throw new Error('No document returned')
        openTabWithData(newFileData)
        setFileData(newFileData)
        console.log('Successfully navigated to:', resolvedPath)
      } else {
        console.error('electronAPI.readFile not available')
        toast.error(t('ui.messages.fileReadingUnavailable'))
      }
    } catch (error) {
      console.error('File navigation error:', error)
      const isAbsolute = resolvedPath.startsWith('/') || /^[a-z]:[\\/]/i.test(resolvedPath)
      toast.error(t(isAbsolute ? 'ui.messages.linkFailed' : 'ui.messages.relativeLinkFailed', { path: resolvedPath }))
    } finally {
      setLoading(false)
    }
  }, [setLoading, setFileData, openTabWithData, t])

  return { handleFileNavigation }
}
