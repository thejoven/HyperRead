'use client'

import { useState, useEffect, useCallback, startTransition, useMemo } from 'react'
import { Button } from '@/components/ui/button'
import { Card, CardContent } from '@/components/ui/card'
import FileList from '@/components/FileList'
import SettingsModal from '@/components/SettingsModal'
import { Toaster } from '@/components/ui/sonner'
import { FileText, ChevronLeft, ChevronRight } from 'lucide-react'
import { useT } from '@/lib/i18n'
import { toast } from "sonner"
import { useTheme } from 'next-themes'
import { useShortcuts } from '@/contexts/ShortcutContext'
import {
  getDoublePressShortcutKey,
  isEditableShortcutTarget,
  isShortcutRecorderActive,
  keyboardEventMatchesAnyShortcut,
  keyboardEventMatchesKey
} from '@/lib/shortcut-matcher'

// Hooks
import { useTabs } from '@/hooks/use-tabs'
import { useSettings } from '@/hooks/use-settings'
import { useFullscreen } from '@/hooks/use-fullscreen'
import { useDirectory } from '@/hooks/use-directory'
import { useDragDrop } from '@/hooks/use-drag-drop'
import { useFileNavigation } from '@/hooks/use-file-navigation'

// Components
import AppToolbar from '@/components/layout/AppToolbar'
import RightSidebar from '@/components/layout/RightSidebar'
import DragOverlay from '@/components/layout/DragOverlay'
import DocumentContent from '@/components/viewers/DocumentContent'
import type { SearchOptions } from '@/components/viewers/DocumentContent'
import WelcomeScreen from '@/components/screens/WelcomeScreen'
import RefreshHintModal from '@/components/screens/RefreshHintModal'
import StatusBar from '@/components/StatusBar'

// Types
import type { FileData } from '@/types/file'
import type { FileInfo, DirectoryData } from '@/types/directory'
import '@/types/electron' // Import for global declaration
import { recentItemsService, type RecentItem } from '@/lib/recent-items'
import { usePlugins } from '@/contexts/PluginContext'

interface ElectronAppProps {
  activeDocRef?: React.MutableRefObject<FileData | null>
}

export default function ElectronApp({ activeDocRef }: ElectronAppProps) {
  const t = useT()
  const { shortcuts } = useShortcuts()
  const { resolvedTheme, setTheme, theme } = useTheme()
  const { statusBarItems, sidebarPanels, emitDocumentOpen, emitDocumentClose } = usePlugins()
  const [activePluginPanel, setActivePluginPanel] = useState<string | null>(null)
  const [isRightSidebarCollapsed, setIsRightSidebarCollapsed] = useState(false)

  // === Custom Hooks ===
  const settings = useSettings()
  const isFullScreen = useFullscreen()
  const directory = useDirectory()
  const tabs = useTabs()

  // === Recent Items State ===
  const [recentItems, setRecentItems] = useState<RecentItem[]>(() => recentItemsService.getAll())

  const refreshRecentItems = useCallback(() => {
    setRecentItems(recentItemsService.getAll())
  }, [])

  const addRecentItem = useCallback((item: Omit<RecentItem, 'openedAt'>) => {
    recentItemsService.add(item)
    refreshRecentItems()
  }, [refreshRecentItems])

  // === Local State ===
  const [fileData, setFileDataRaw] = useState<FileData | null>(null)
  const setFileData = useCallback((data: FileData | null) => {
    setFileDataRaw(data)
    if (activeDocRef) activeDocRef.current = data
    if (data) emitDocumentOpen(data)
    else emitDocumentClose()
  }, [activeDocRef, emitDocumentOpen, emitDocumentClose])
  const [loading, setLoading] = useState(false)
  const [showSettings, setShowSettings] = useState(false)
  const [showSearch, setShowSearch] = useState(false)
  const [searchQuery, setSearchQuery] = useState('')
  const [searchOptions, setSearchOptions] = useState<SearchOptions>({
    caseSensitive: false,
    useRegex: false,
    wholeWord: false
  })
  const handleSearchChange = useCallback((query: string, options: SearchOptions) => {
    setSearchQuery(query)
    setSearchOptions(options)
  }, [])
  const handleCloseSearch = useCallback(() => {
    setShowSearch(false)
    setSearchQuery('')
  }, [])

  // === File Navigation Hook ===
  const { handleFileNavigation } = useFileNavigation({
    setLoading,
    setFileData,
    openTabWithData: tabs.openTabWithData
  })

  // === Drag Drop Handlers ===
  const handleFileDrop = useCallback((data: FileData) => {
    tabs.replaceTabWithData(data)
    startTransition(() => {
      setFileData(data)
    })
    directory.setIsDirectoryMode(false)
    directory.setIsEnhancedDragMode(false)
  }, [tabs, directory, setFileData])

  const handleDirectoryDrop = useCallback((dirData: DirectoryData, fileContentsCache: Record<string, string>, directoryEntries: FileSystemDirectoryEntry[], directoryNames: string[], allFiles: any[], firstFileData: FileData | null, systemRootPath?: string | null) => {
    // Use resetTabsWithCache to atomically set the initial tab and populate the full cache
    // This prevents old tabs from persisting and ensures the cache is ready for the new files
    tabs.resetTabsWithCache(firstFileData, fileContentsCache)

    directory.setDirectoryData(dirData)
    directory.setActualRootPath(systemRootPath || null)
    directory.setDraggedDirectoryEntries(directoryEntries)
    directory.setDraggedDirectoryNames(directoryNames)
    directory.setLastDraggedFiles(allFiles)
    directory.setShowRefreshHint(false)
    directory.setIsDirectoryMode(true)
    directory.setIsEnhancedDragMode(true)

    if (firstFileData) {
      startTransition(() => {
        setFileData(firstFileData)
      })
    }
  }, [tabs, directory, setFileData])
  // === Drag Drop Hook ===
  const { isDragOver } = useDragDrop({
    onSingleFileDrop: handleFileDrop,
    onDirectoryDrop: handleDirectoryDrop
  })

  // === Tab Handlers ===
  const setFileDataFromTab = useCallback(async (filePath: string) => {
    const tab = tabs.openTabs.find(t => t.filePath === filePath)
    const cached = tabs.cache.get(filePath)
    const isDragged = directory.isEnhancedDragMode
    if (cached && tab) {
      startTransition(() => {
        setFileData({ content: cached, fileName: tab.fileName, filePath, fileType: tab.fileType, isDragged })
      })
    } else if (window.electronAPI?.readFile) {
      const data = await window.electronAPI.readFile(filePath)
      startTransition(() => {
        setFileData({ ...data, isDragged })
      })
    }
  }, [tabs, setFileData, directory.isEnhancedDragMode])

  const handleActivateTab = useCallback(async (filePath: string) => {
    await tabs.activateTab(filePath)
    await setFileDataFromTab(filePath)
  }, [tabs, setFileDataFromTab])

  const handleActivateAdjacentTab = useCallback((offset: number) => {
    if (tabs.openTabs.length < 2) return

    const activeIndex = tabs.activeTab
      ? tabs.openTabs.findIndex(tab => tab.filePath === tabs.activeTab)
      : -1
    const currentIndex = activeIndex >= 0 ? activeIndex : 0
    const nextIndex = (currentIndex + offset + tabs.openTabs.length) % tabs.openTabs.length
    const nextTab = tabs.openTabs[nextIndex]

    if (nextTab) {
      void handleActivateTab(nextTab.filePath)
    }
  }, [tabs.openTabs, tabs.activeTab, handleActivateTab])

  const returnToHome = useCallback(() => {
    handleCloseSearch()
    startTransition(() => {
      setFileData(null)
    })
    directory.clearDirectoryState()
  }, [directory, setFileData, handleCloseSearch])

  const handleCloseTab = useCallback((path: string) => {
    const closingLastTab = tabs.openTabs.length === 1 && tabs.openTabs[0]?.filePath === path
    tabs.closeTab(path, async (fp) => {
      await setFileDataFromTab(fp)
    })
    if (closingLastTab) {
      returnToHome()
    }
  }, [tabs, setFileDataFromTab, returnToHome])

  const handleCloseAllTabs = useCallback(() => {
    tabs.closeAllTabs()
    returnToHome()
  }, [tabs, returnToHome])

  const handleCloseOtherTabs = useCallback(async (path: string) => {
    tabs.closeOtherTabs(path)
    await setFileDataFromTab(path)
  }, [tabs, setFileDataFromTab])

  // === File/Directory Handlers ===
  const loadFile = useCallback(async (filePath: string) => {
    if (!window.electronAPI) return
    setLoading(true)
    try {
      const data = await window.electronAPI.readFile(filePath)
      tabs.openTabWithData(data)
      startTransition(() => {
        setFileData(data)
      })
      addRecentItem({ type: 'file', filePath: data.filePath, fileName: data.fileName, fileType: data.fileType })
    } catch (error) {
      console.error('Failed to load file:', error)
      toast.error('文件加载失败: ' + (error as Error).message)
      throw error
    } finally {
      setLoading(false)
    }
  }, [tabs, addRecentItem, setFileData])

  const handleOpenFile = useCallback(async () => {
    if (!window.electronAPI) return
    setLoading(true)
    try {
      const data = await window.electronAPI.openFileDialog()
      if (data) {
        tabs.replaceTabWithData(data)
        startTransition(() => {
          setFileData(data)
        })
        directory.setIsDirectoryMode(false)
        directory.setDirectoryData(null)
        addRecentItem({ type: 'file', filePath: data.filePath, fileName: data.fileName, fileType: data.fileType })
      }
    } catch (error) {
      console.error('Failed to open file:', error)
      toast.error('文件打开失败: ' + (error as Error).message)
    } finally {
      setLoading(false)
    }
  }, [tabs, directory, addRecentItem, setFileData])

  const handleOpenDirectory = useCallback(async () => {
    if (!window.electronAPI) return
    setLoading(true)
    try {
      const data = await window.electronAPI.openDirectoryDialog()
      if (data && data.files.length > 0) {
        // Use clearTabs to explicitly clear everything first (though replaceTabWithData would also set state, 
        // clearTabs ensures a clean slate for the UI immediately)
        tabs.clearTabs()
        
        directory.setDirectoryData(data)
        directory.setActualRootPath(data.rootPath)
        directory.setDraggedDirectoryEntries([])
        directory.setDraggedDirectoryNames([])
        directory.setLastDraggedFiles([])
        directory.setShowRefreshHint(false)
        directory.setIsEnhancedDragMode(false)
        directory.setIsDirectoryMode(true)

        // Auto select first file
        const firstFile = data.files[0]

        // Use directory.loadFileFromDirectory directly to pass replaceTabWithData
        // This ensures the first file replaces any potential lingering state (or just sets the initial state cleanly)
        await directory.loadFileFromDirectory(
          firstFile,
          tabs.cache,
          setFileData,
          tabs.replaceTabWithData,
          setLoading
        )

        const dirName = data.rootPath.split('/').filter(Boolean).pop() || data.rootPath
        addRecentItem({ type: 'directory', filePath: data.rootPath, fileName: dirName })
      } else if (data && data.files.length === 0) {
        toast.error('该文件夹中没有找到支持的文件')
      }
    } catch (error) {
      console.error('Failed to open directory:', error)
      toast.error('文件夹打开失败: ' + (error as Error).message)
    } finally {
      setLoading(false)
    }
  }, [tabs, directory, addRecentItem, setFileData])

  const loadFileFromDirectory = useCallback(async (fileInfo: FileInfo) => {
    const setFileDataTransition = (data: FileData) => startTransition(() => setFileData(data))
    await directory.loadFileFromDirectory(
      fileInfo,
      tabs.cache,
      setFileDataTransition,
      tabs.openTabWithData,
      setLoading
    )
  }, [directory, tabs, setFileData])

  const handleRefresh = useCallback(async () => {
    await directory.handleRefresh(tabs.cache, tabs.setCacheBulk)
    // Reload the currently displayed file so stale cached content is replaced
    if (fileData?.filePath && window.electronAPI?.readFile) {
      try {
        const data = await window.electronAPI.readFile(fileData.filePath)
        startTransition(() => setFileData(data))
      } catch {
        // File may have been deleted; ignore
      }
    }
  }, [directory, tabs, fileData, setFileData])

  // === Home Handler ===
  const handleGoHome = useCallback(() => {
    returnToHome()
  }, [returnToHome])

  const handleToggleTheme = useCallback(() => {
    const currentTheme = resolvedTheme || theme
    setTheme(currentTheme === 'dark' ? 'light' : 'dark')
  }, [resolvedTheme, setTheme, theme])

  // === Open Recent Handler ===
  const handleOpenRecent = useCallback(async (item: RecentItem) => {
    if (item.type === 'file') {
      try {
        await loadFile(item.filePath)
      } catch {
        // loadFile already shows a specific error toast
        recentItemsService.remove(item.filePath)
        refreshRecentItems()
      }
    } else {
      if (!window.electronAPI?.scanDirectory) return
      setLoading(true)
      try {
        const data = await window.electronAPI.scanDirectory(item.filePath)
        if (data && data.files.length > 0) {
          tabs.clearTabs()
          directory.setDirectoryData(data)
          directory.setActualRootPath(data.rootPath)
          directory.setDraggedDirectoryEntries([])
          directory.setDraggedDirectoryNames([])
          directory.setLastDraggedFiles([])
          directory.setShowRefreshHint(false)
          directory.setIsEnhancedDragMode(false)
          directory.setIsDirectoryMode(true)
          const firstFile = data.files[0]
          await directory.loadFileFromDirectory(firstFile, tabs.cache, setFileData, tabs.replaceTabWithData, setLoading)
          addRecentItem({ type: 'directory', filePath: item.filePath, fileName: item.fileName })
        } else {
          toast.error(t('ui.messages.openFailed'))
        }
      } catch {
        toast.error(t('ui.messages.openFailed'))
        recentItemsService.remove(item.filePath)
        refreshRecentItems()
      } finally {
        setLoading(false)
      }
    }
  }, [loadFile, tabs, directory, addRecentItem, refreshRecentItems, setFileData, t])

  // === Configurable Keyboard Shortcuts ===
  useEffect(() => {
    let lastDoublePressKey = ''
    let lastDoublePressTime = 0

    const findShortcut = (id: string) => shortcuts.find(shortcut => shortcut.id === id)
    const matchesShortcut = (e: KeyboardEvent, id: string) => {
      const shortcut = findShortcut(id)
      if (!shortcut || !shortcut.enabled) return false
      return keyboardEventMatchesAnyShortcut(e, shortcut.keys)
    }

    const matchesDoublePressShortcut = (e: KeyboardEvent, id: string) => {
      const shortcut = findShortcut(id)
      if (!shortcut || !shortcut.enabled || e.repeat) return false

      for (const shortcutKey of shortcut.keys) {
        const doublePressKey = getDoublePressShortcutKey(shortcutKey)
        if (!doublePressKey || !keyboardEventMatchesKey(e, doublePressKey)) continue

        const now = Date.now()
        const isSecondPress =
          lastDoublePressKey === doublePressKey && now - lastDoublePressTime < 500

        lastDoublePressKey = isSecondPress ? '' : doublePressKey
        lastDoublePressTime = isSecondPress ? 0 : now

        return isSecondPress
      }

      return false
    }

    const handleKeyDown = (e: KeyboardEvent) => {
      if (showSettings || isShortcutRecorderActive() || isEditableShortcutTarget(e.target)) return

      if (matchesDoublePressShortcut(e, 'search-open') || matchesShortcut(e, 'search-open')) {
        e.preventDefault()
        if (fileData?.content) setShowSearch(true)
        return
      }

      if (matchesShortcut(e, 'general-open-file')) {
        e.preventDefault()
        void handleOpenFile()
        return
      }

      if (matchesShortcut(e, 'general-open-folder')) {
        e.preventDefault()
        void handleOpenDirectory()
        return
      }

      if (matchesShortcut(e, 'general-settings')) {
        e.preventDefault()
        setShowSettings(true)
        return
      }

      if (matchesShortcut(e, 'navigation-refresh')) {
        e.preventDefault()
        void handleRefresh()
        return
      }

      if (matchesShortcut(e, 'navigation-prev-file')) {
        e.preventDefault()
        handleActivateAdjacentTab(-1)
        return
      }

      if (matchesShortcut(e, 'navigation-next-file')) {
        e.preventDefault()
        handleActivateAdjacentTab(1)
        return
      }

      if (matchesShortcut(e, 'view-toggle-sidebar') || matchesShortcut(e, 'view-toggle-sidebar-alt')) {
        e.preventDefault()
        settings.toggleSidebar()
        return
      }

      if (matchesShortcut(e, 'view-toggle-theme')) {
        e.preventDefault()
        handleToggleTheme()
        return
      }

      if (matchesShortcut(e, 'editor-increase-font')) {
        e.preventDefault()
        settings.setFontSize(Math.min(24, settings.fontSize + 2))
        return
      }

      if (matchesShortcut(e, 'editor-decrease-font')) {
        e.preventDefault()
        settings.setFontSize(Math.max(12, settings.fontSize - 2))
        return
      }

      if (matchesShortcut(e, 'editor-reset-font')) {
        e.preventDefault()
        settings.setFontSize(16)
      }
    }

    window.addEventListener('keydown', handleKeyDown, { passive: false })
    return () => window.removeEventListener('keydown', handleKeyDown)
  }, [
    fileData,
    handleActivateAdjacentTab,
    handleOpenDirectory,
    handleOpenFile,
    handleRefresh,
    handleToggleTheme,
    settings,
    shortcuts,
    showSettings
  ])

  // === Plugin Panel Activation Bridge ===
  useEffect(() => {
    const handleOpenPluginPanel = (event: Event) => {
      const panelId = (event as CustomEvent<{ panelId?: string }>).detail?.panelId
      if (!panelId) return

      setIsRightSidebarCollapsed(false)
      setActivePluginPanel(panelId)
    }

    window.addEventListener('hyperread:open-plugin-panel', handleOpenPluginPanel)
    return () => window.removeEventListener('hyperread:open-plugin-panel', handleOpenPluginPanel)
  }, [])

  // === File Association Listener ===
  useEffect(() => {
    const handleFileAssociation = (e: CustomEvent) => {
      const data = e.detail
      if (data) {
        console.log('React: Received file via association:', data.fileName)
        tabs.openTabWithData(data)
        startTransition(() => {
          setFileData(data)
        })
      }
    }

    window.addEventListener('file-association-opened', handleFileAssociation as EventListener)
    return () => window.removeEventListener('file-association-opened', handleFileAssociation as EventListener)
  }, [tabs, setFileData])

  // === DOMD Editor Save Listener ===
  useEffect(() => {
    const handleMarkdownEditorSaved = (e: CustomEvent<FileData>) => {
      const data = e.detail
      if (!data?.filePath) return

      tabs.setCacheEntry(data.filePath, data.content)
      if (fileData?.filePath === data.filePath) {
        startTransition(() => {
          setFileData(data)
        })
      }
    }

    window.addEventListener('markdown-editor-saved', handleMarkdownEditorSaved as EventListener)
    return () => window.removeEventListener('markdown-editor-saved', handleMarkdownEditorSaved as EventListener)
  }, [fileData?.filePath, setFileData, tabs])

  // === Navigate to Line ===
  const activeContent = fileData?.content
  const fileLineCount = useMemo(
    () => activeContent ? activeContent.split('\n').length : 0,
    [activeContent]
  )
  const handleNavigateToLine = useCallback((lineNumber: number) => {
    const contentElement = document.querySelector('.content-scroll')
    if (!contentElement || !fileData || lineNumber < 1 || lineNumber > fileLineCount) return
    const percentage = (lineNumber - 1) / fileLineCount
    const scrollTop = contentElement.scrollHeight * percentage
    contentElement.scrollTo({ top: scrollTop, behavior: 'smooth' })
  }, [fileData, fileLineCount])

  // === Non-Electron Check ===
  if (!window.electronAPI?.isElectron) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background">
        <Card className="max-w-md mx-auto">
          <CardContent className="p-8 text-center">
            <FileText className="size-16 mx-auto mb-4 text-muted-foreground" />
            <h2 className="text-2xl font-bold mb-2">HyperRead</h2>
            <p className="text-muted-foreground mb-4">此应用需要在 Electron 环境中运行</p>
            <Button onClick={() => window.location.reload()}>刷新页面</Button>
          </CardContent>
        </Card>
      </div>
    )
  }

  // === Render ===
  return (
    <div className="h-screen w-screen bg-background overflow-hidden flex flex-col">
      {/* Toolbar */}
      <AppToolbar
        isFullScreen={isFullScreen}
        isSidebarCollapsed={settings.isSidebarCollapsed}
        onToggleSidebar={settings.toggleSidebar}
        openTabs={tabs.openTabs}
        activeTab={tabs.activeTab}
        onActivateTab={handleActivateTab}
        onCloseTab={handleCloseTab}
        onCloseAllTabs={handleCloseAllTabs}
        onCloseOtherTabs={handleCloseOtherTabs}
        onOpenFile={handleOpenFile}
        onOpenDirectory={handleOpenDirectory}
        onOpenSettings={() => setShowSettings(true)}
        loading={loading}
        isDirectoryMode={directory.isDirectoryMode}
        onGoHome={handleGoHome}
      />

      {/* Main Content — flex-row: left sidebar | center content | right sidebar */}
      <main className="flex-1 overflow-hidden flex flex-row">

        {/* Center area: existing directory/single-file/welcome layout */}
        <div className="flex-1 overflow-hidden flex flex-col relative">
          {/* Directory Mode */}
          {directory.isDirectoryMode && directory.directoryData ? (
            <div className="flex flex-1 relative overflow-hidden">
              {/* File List Sidebar */}
              <div
                className="transition-all duration-300 ease-in-out overflow-hidden"
                style={{
                  width: settings.isSidebarCollapsed ? '0px' : `${settings.sidebarWidth}px`,
                  minWidth: settings.isSidebarCollapsed ? '0px' : `${settings.sidebarWidth}px`
                }}
              >
                <FileList
                  files={directory.directoryData.files}
                  rootPath={directory.directoryData.rootPath}
                  currentFile={fileData?.filePath}
                  onFileSelect={loadFileFromDirectory}
                  isCollapsed={settings.isSidebarCollapsed}
                  onRefresh={handleRefresh}
                  isRefreshing={directory.isRefreshing}
                  width={settings.sidebarWidth}
                  onWidthChange={settings.setSidebarWidth}
                  showDocumentTitle={settings.showDocumentTitle}
                />
              </div>

              {/* Sidebar Toggle Button */}
              <Button
                variant="ghost"
                size="sm"
                onClick={settings.toggleSidebar}
                className="absolute top-1/2 transform -translate-y-1/2 z-20 h-12 w-5 p-0 bg-background hover:bg-background border border-border transition-all duration-300 ease-in-out opacity-50 hover:opacity-100 rounded-md"
                style={{ left: settings.isSidebarCollapsed ? '8px' : `${settings.sidebarWidth - 12}px` }}
                title={settings.isSidebarCollapsed ? t('ui.buttons.expandSidebar') : t('ui.buttons.collapseSidebar')}
              >
                <div className="flex flex-col items-center justify-center h-full">
                  {settings.isSidebarCollapsed ? (
                    <ChevronRight className="size-2.5 text-muted-foreground" />
                  ) : (
                    <ChevronLeft className="size-2.5 text-muted-foreground" />
                  )}
                </div>
              </Button>

              {/* Document Content Area */}
              <div className="flex-1 overflow-hidden bg-background relative">
                {loading && (
                  <div className="absolute inset-0 bg-background/80 backdrop-blur-sm flex items-center justify-center z-50">
                    <div className="text-center">
                      <div className="inline-block animate-spin rounded-full size-8 border-b-2 border-primary mb-4"></div>
                      <p>{t('file.operations.loading')}</p>
                    </div>
                  </div>
                )}
                {fileData ? (
                  <DocumentContent
                    fileData={fileData}
                    fontSize={settings.fontSize}
                    contentWidth={settings.contentWidth}
                    maxWidthClass={settings.getMaxWidthClass()}
                    showSearch={showSearch}
                    searchQuery={searchQuery}
                    searchOptions={searchOptions}
                    onCloseSearch={handleCloseSearch}
                    onSearchChange={handleSearchChange}
                    onFileNavigation={handleFileNavigation}
                    onNavigateToLine={handleNavigateToLine}
                  />
                ) : (
                  <div className="flex items-center justify-center h-full">
                    <Card className="max-w-md border-dashed">
                      <CardContent className="p-6 text-center">
                        <FileText className="size-10 mx-auto mb-3 text-muted-foreground/60" />
                        <h3 className="text-sm font-medium mb-2 text-foreground">{t('ui.messages.selectFile')}</h3>
                        <p className="text-xs text-muted-foreground leading-relaxed">
                          {settings.isSidebarCollapsed
                            ? t('ui.messages.selectFromListCollapsed')
                            : t('ui.messages.selectFromList')
                          }
                        </p>
                      </CardContent>
                    </Card>
                  </div>
                )}
              </div>
            </div>
          ) : fileData ? (
            // Single File Mode
            <div className="flex-1 relative overflow-hidden">
              {loading && (
                <div className="absolute inset-0 bg-background/80 backdrop-blur-sm flex items-center justify-center z-50">
                  <div className="text-center">
                    <div className="inline-block animate-spin rounded-full size-8 border-b-2 border-primary mb-4"></div>
                    <p>{t('file.operations.loading')}</p>
                  </div>
                </div>
              )}
              <DocumentContent
                fileData={fileData}
                fontSize={settings.fontSize}
                contentWidth={settings.contentWidth}
                maxWidthClass={settings.getMaxWidthClass()}
                showSearch={showSearch}
                searchQuery={searchQuery}
                searchOptions={searchOptions}
                onCloseSearch={handleCloseSearch}
                onSearchChange={handleSearchChange}
                onFileNavigation={handleFileNavigation}
                onNavigateToLine={handleNavigateToLine}
              />
            </div>
          ) : (
            // Welcome Screen
            <WelcomeScreen
              isDragOver={isDragOver}
              onOpenFile={handleOpenFile}
              onOpenDirectory={handleOpenDirectory}
              recentItems={recentItems}
              onOpenRecent={handleOpenRecent}
              onClearRecent={() => { recentItemsService.clear(); refreshRecentItems() }}
            />
          )}

          {/* Drag Overlay */}
          <DragOverlay visible={isDragOver} />
        </div>

        {/* Right Sidebar — inline layout, shown when plugin panels are registered and file is markdown */}
        {sidebarPanels.length > 0 && fileData?.fileType === 'markdown' && (
          <RightSidebar
            panels={sidebarPanels}
            activePanel={activePluginPanel}
            onActiveChange={(id) => setActivePluginPanel(id)}
            width={settings.rightSidebarWidth}
            onWidthChange={settings.setRightSidebarWidth}
            isCollapsed={isRightSidebarCollapsed}
            onToggleCollapse={() => setIsRightSidebarCollapsed(c => !c)}
          />
        )}
      </main>

      {/* Refresh Hint Modal */}
      <RefreshHintModal
        visible={directory.showRefreshHint}
        directoryNames={directory.draggedDirectoryNames}
        onClose={() => directory.setShowRefreshHint(false)}
        onOpenDirectory={handleOpenDirectory}
      />

      {/* Settings Modal */}
      <SettingsModal
        isOpen={showSettings}
        onClose={() => setShowSettings(false)}
        fontSize={settings.fontSize}
        onFontSizeChange={settings.setFontSize}
        contentWidth={settings.contentWidth}
        onContentWidthChange={settings.setContentWidth}
        primaryColor={settings.primaryColor}
        onPrimaryColorChange={settings.setPrimaryColor}
        showDocumentTitle={settings.showDocumentTitle}
        onShowDocumentTitleChange={settings.setShowDocumentTitle}
      />

      {/* Plugin Status Bar */}
      <StatusBar items={statusBarItems} />

      {/* Toast notifications */}
      <Toaster />
    </div>
  )
}
