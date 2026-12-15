import { useState, useCallback } from 'react'
import type { FileData } from '@/types/file'

export type TabInfo = Pick<FileData, 'filePath' | 'fileName' | 'fileType'>

function tabInfo({ filePath, fileName, fileType }: FileData): TabInfo {
  return { filePath, fileName, fileType }
}

export function useTabs() {
  const [openTabs, setOpenTabs] = useState<TabInfo[]>([])
  const [activeTab, setActiveTab] = useState<string | null>(null)
  const [cache, setCache] = useState(() => new Map<string, string>())

  const setCacheEntry = useCallback((filePath: string, content: string) => {
    setCache(prev => {
      if (prev.get(filePath) === content) return prev
      return new Map(prev).set(filePath, content)
    })
  }, [])

  const openTabWithData = useCallback((data: FileData) => {
    setActiveTab(data.filePath)
    setOpenTabs(prev => prev.some(t => t.filePath === data.filePath)
      ? prev
      : [...prev, tabInfo(data)])
    setCacheEntry(data.filePath, data.content)
  }, [setCacheEntry])

  const resetTabs = useCallback((data: FileData | null, contents?: Map<string, string>) => {
    setActiveTab(data?.filePath ?? null)
    setOpenTabs(data ? [tabInfo(data)] : [])
    setCache(contents ?? (data ? new Map([[data.filePath, data.content]]) : new Map()))
  }, [])

  const clearCache = useCallback(() => setCache(new Map()), [])

  const closeTab = useCallback((filePath: string) => {
    const remaining = openTabs.filter(t => t.filePath !== filePath)
    setOpenTabs(remaining)
    setCache(prev => {
      if (!prev.has(filePath)) return prev
      const next = new Map(prev)
      next.delete(filePath)
      return next
    })
    if (activeTab === filePath) return remaining[remaining.length - 1]?.filePath
  }, [activeTab, openTabs])

  const closeOtherTabs = useCallback((filePath: string) => {
    const targetTab = openTabs.find(t => t.filePath === filePath)
    if (!targetTab) return

    setOpenTabs([targetTab])
    setCache(prev => {
      // A dropped folder also caches files which haven't been opened yet.
      const next = new Map(prev)
      for (const tab of openTabs) {
        if (tab.filePath !== filePath) next.delete(tab.filePath)
      }
      return next
    })
  }, [openTabs])

  return {
    openTabs,
    activeTab,
    cache,
    openTabWithData,
    resetTabs,
    closeTab,
    closeOtherTabs,
    clearCache,
    setCacheEntry,
    setActiveTab,
  }
}
