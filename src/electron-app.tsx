'use client'

import { lazy, Suspense, useState, useEffect, useCallback, useRef, startTransition } from 'react'
import { Button } from '@/components/ui/button'
import { Card, CardContent } from '@/components/ui/card'
import FileList from '@/components/FileList'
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
import type { SearchOptions } from '@/lib/search/search-engine'
import WelcomeScreen from '@/components/screens/WelcomeScreen'
import RefreshHintModal from '@/components/screens/RefreshHintModal'
import StatusBar from '@/components/StatusBar'

// Types
import type { FileData } from '@/types/file'
import type { FileInfo, DirectoryData } from '@/types/directory'
import '@/types/electron' // Import for global declaration
import { recentItemsService, type RecentItem } from '@/lib/recent-items'
import { usePlugins } from '@/contexts/PluginContext'

const SettingsModal = lazy(() => import('@/components/SettingsModal'))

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
  const { changeDirectory, loadFileFromDirectory: openDirectoryFile, handleRefresh: refreshDirectory } = directory
  const {
    openTabs, activeTab, setActiveTab, openTabWithData, resetTabs, closeTab, closeOtherTabs,
    cache, setCacheEntry, clearCache
  } = useTabs()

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
  // Late IPC responses must not replace a newer tab selection or document.
  const documentRevision = useRef(0)
  const setFileData = useCallback((data: FileData | null) => {
    documentRevision.current++
    setFileDataRaw(data)
    if (activeDocRef) activeDocRef.current = data
    if (data) emitDocumentOpen(data)
    else emitDocumentClose()
  }, [activeDocRef, emitDocumentOpen, emitDocumentClose])
  const [loading, setLoading] = useState(false)
  // Load on first open, then keep the selected category when the modal closes.
  const [showSettings, setShowSettings] = useState<boolean>()
  const closeSettings = useCallback(() => setShowSettings(false), [])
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
    openTabWithData
  })

  const openSingleFile = useCallback((data: FileData) => {
    resetTabs(data)
    startTransition(() => setFileData(data))
    changeDirectory(null)
  }, [resetTabs, changeDirectory, setFileData])

  const handleDirectoryDrop = useCallback((
    dirData: DirectoryData,
    fileContentsCache: Map<string, string>,
    directoryNames: string[],
    firstFileData: FileData | null,
    systemRootPath: string | null
  ) => {
    resetTabs(firstFileData, fileContentsCache)
    changeDirectory(dirData, systemRootPath, directoryNames)
    startTransition(() => setFileData(firstFileData))
  }, [resetTabs, changeDirectory, setFileData])

  // === Drag Drop Hook ===
  const { isDragOver } = useDragDrop({
    onSingleFileDrop: openSingleFile,
    onDirectoryDrop: handleDirectoryDrop,
    cache,
    currentContent: fileData?.content
  })

  // === Tab Handlers ===
  const handleActivateTab = useCallback(async (filePath: string) => {
    const tab = openTabs.find(t => t.filePath === filePath)
    if (!tab || !window.electronAPI) return

    setActiveTab(filePath)
    const content = cache.get(filePath)
    const isDragged = directory.isEnhancedDragMode
    if (content !== undefined) {
      startTransition(() => setFileData({ ...tab, content, isDragged }))
      return
    }

    const revision = ++documentRevision.current
    try {
      const data = await window.electronAPI.readFile(filePath)
      if (revision !== documentRevision.current) return
      setCacheEntry(filePath, data.content)
      startTransition(() => setFileData({ ...data, isDragged }))
    } catch (error) {
      if (revision !== documentRevision.current) return
      console.error('Failed to activate tab:', error)
      toast.error(t('ui.messages.tabSwitchFailed'), { description: filePath })
    }
  }, [openTabs, setActiveTab, cache, setCacheEntry, setFileData, directory.isEnhancedDragMode, t])

  const handleActivateAdjacentTab = useCallback((offset: number) => {
    if (openTabs.length < 2) return

    const activeIndex = activeTab
      ? openTabs.findIndex(tab => tab.filePath === activeTab)
      : -1
    const currentIndex = activeIndex >= 0 ? activeIndex : 0
    const nextIndex = (currentIndex + offset + openTabs.length) % openTabs.length
    const nextTab = openTabs[nextIndex]

    if (nextTab) {
      void handleActivateTab(nextTab.filePath)
    }
  }, [openTabs, activeTab, handleActivateTab])

  const returnToHome = useCallback(() => {
    handleCloseSearch()
    startTransition(() => {
      setFileData(null)
    })
    changeDirectory(null)
  }, [changeDirectory, setFileData, handleCloseSearch])

  const handleCloseAllTabs = useCallback(() => {
    resetTabs(null)
    returnToHome()
  }, [resetTabs, returnToHome])

  const handleCloseTab = useCallback((path: string) => {
    if (openTabs.length === 1 && openTabs[0].filePath === path) {
      handleCloseAllTabs()
      return
    }
    const nextPath = closeTab(path)
    if (nextPath) void handleActivateTab(nextPath)
  }, [openTabs, closeTab, handleActivateTab, handleCloseAllTabs])

  const handleCloseOtherTabs = useCallback((path: string) => {
    closeOtherTabs(path)
    void handleActivateTab(path)
  }, [closeOtherTabs, handleActivateTab])

  // === File/Directory Handlers ===
  const loadFile = useCallback(async (filePath: string) => {
    if (!window.electronAPI) return
    setLoading(true)
    try {
      const data = await window.electronAPI.readFile(filePath)
      openTabWithData(data)
      startTransition(() => {
        setFileData(data)
      })
      addRecentItem({ type: 'file', filePath: data.filePath, fileName: data.fileName, fileType: data.fileType })
    } catch (error) {
      console.error('Failed to load file:', error)
      toast.error(t('ui.messages.fileLoadFailed'), { description: filePath })
      throw error
    } finally {
      setLoading(false)
    }
  }, [openTabWithData, addRecentItem, setFileData, t])

  const handleOpenFile = useCallback(async () => {
    if (!window.electronAPI) return
    setLoading(true)
    try {
      const data = await window.electronAPI.openFileDialog()
      if (data) {
        openSingleFile(data)
        addRecentItem({ type: 'file', filePath: data.filePath, fileName: data.fileName, fileType: data.fileType })
      }
    } catch (error) {
      console.error('Failed to open file:', error)
      toast.error(t('ui.messages.fileOpenFailed'))
    } finally {
      setLoading(false)
    }
  }, [openSingleFile, addRecentItem, t])

  const openDirectory = useCallback(async (data: DirectoryData) => {
    documentRevision.current++
    resetTabs(null)
    changeDirectory(data)
    // The old tab cache belongs to the previous directory.
    await openDirectoryFile(data.files[0], null, setFileData, resetTabs, setLoading)
  }, [openDirectoryFile, resetTabs, changeDirectory, setFileData])

  const handleOpenDirectory = useCallback(async () => {
    if (!window.electronAPI) return
    setLoading(true)
    try {
      const data = await window.electronAPI.openDirectoryDialog()
      if (data && data.files.length > 0) {
        await openDirectory(data)
        const dirName = data.rootPath.split('/').filter(Boolean).pop() || data.rootPath
        addRecentItem({ type: 'directory', filePath: data.rootPath, fileName: dirName })
      } else if (data && data.files.length === 0) {
        toast.error(t('ui.messages.noMarkdownFiles'))
      }
    } catch (error) {
      console.error('Failed to open directory:', error)
      toast.error(t('ui.messages.directoryLoadFailed'))
    } finally {
      setLoading(false)
    }
  }, [openDirectory, addRecentItem, t])

  const loadFileFromDirectory = useCallback(async (fileInfo: FileInfo) => {
    const setFileDataTransition = (data: FileData) => startTransition(() => setFileData(data))
    await openDirectoryFile(fileInfo, cache, setFileDataTransition, openTabWithData, setLoading)
  }, [openDirectoryFile, cache, openTabWithData, setFileData])

  const handleRefresh = useCallback(async () => {
    const revision = documentRevision.current
    const reload = await refreshDirectory(clearCache)
    if (!reload || !fileData?.filePath || !window.electronAPI || revision !== documentRevision.current) return
    try {
      const data = await window.electronAPI.readFile(fileData.filePath)
      if (revision !== documentRevision.current) return
      setCacheEntry(fileData.filePath, data.content)
      startTransition(() => setFileData(data))
    } catch {
      // File may have been deleted; ignore
    }
  }, [refreshDirectory, clearCache, fileData, setFileData, setCacheEntry])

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
          await openDirectory(data)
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
  }, [loadFile, openDirectory, addRecentItem, refreshRecentItems, t])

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
        openTabWithData(data)
        startTransition(() => {
          setFileData(data)
        })
      }
    }

    window.addEventListener('file-association-opened', handleFileAssociation as EventListener)
    return () => window.removeEventListener('file-association-opened', handleFileAssociation as EventListener)
  }, [openTabWithData, setFileData])

  // === DOMD Editor Save Listener ===
  useEffect(() => {
    const handleMarkdownEditorSaved = (e: CustomEvent<FileData>) => {
      const data = e.detail
      if (!data?.filePath) return

      setCacheEntry(data.filePath, data.content)
      if (fileData?.filePath === data.filePath) {
        startTransition(() => {
          setFileData(data)
        })
      }
    }

    window.addEventListener('markdown-editor-saved', handleMarkdownEditorSaved as EventListener)
    return () => window.removeEventListener('markdown-editor-saved', handleMarkdownEditorSaved as EventListener)
  }, [fileData?.filePath, setFileData, setCacheEntry])

  // === Non-Electron Check ===
  if (!window.electronAPI?.isElectron) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background">
        <Card className="max-w-md mx-auto">
          <CardContent className="p-8 text-center">
            <FileText className="size-16 mx-auto mb-4 text-muted-foreground" />
            <h2 className="text-2xl font-bold mb-2">HyperRead</h2>
            <p className="text-muted-foreground mb-4">{t('ui.messages.requiresElectron')}</p>
            <Button onClick={() => window.location.reload()}>{t('ui.buttons.reloadPage')}</Button>
          </CardContent>
        </Card>
      </div>
    )
  }

  const documentView = (
    <>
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
    </>
  )

  // === Render ===
  return (
    <div className="h-screen w-screen bg-background overflow-hidden flex flex-col">
      {/* Toolbar */}
      <AppToolbar
        isFullScreen={isFullScreen}
        isSidebarCollapsed={settings.isSidebarCollapsed}
        onToggleSidebar={settings.toggleSidebar}
        openTabs={openTabs}
        activeTab={activeTab}
        onActivateTab={handleActivateTab}
        onCloseTab={handleCloseTab}
        onCloseAllTabs={handleCloseAllTabs}
        onCloseOtherTabs={handleCloseOtherTabs}
        onOpenFile={handleOpenFile}
        onOpenDirectory={handleOpenDirectory}
        onOpenSettings={() => setShowSettings(true)}
        loading={loading}
        isDirectoryMode={directory.isDirectoryMode}
        onGoHome={returnToHome}
      />

      {/* Main Content — flex-row: left sidebar | center content | right sidebar */}
      <main className="flex-1 overflow-hidden flex flex-row">

        {/* Center area: existing directory/single-file/welcome layout */}
        <div className="flex-1 overflow-hidden flex flex-col relative">
          {/* Directory Mode */}
          {directory.directoryData ? (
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
                  currentFile={fileData?.filePath}
                  onFileSelect={loadFileFromDirectory}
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
                {documentView}
              </div>
            </div>
          ) : fileData ? (
            // Single File Mode
            <div className="flex-1 relative overflow-hidden">
              {documentView}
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
      {showSettings !== undefined && (
        <Suspense fallback={null}>
          <SettingsModal
            isOpen={showSettings}
            onClose={closeSettings}
            fontSize={settings.fontSize}
            onFontSizeChange={settings.setFontSize}
            contentWidth={settings.contentWidth}
            onContentWidthChange={settings.setContentWidth}
            primaryColor={settings.primaryColor}
            onPrimaryColorChange={settings.setPrimaryColor}
            showDocumentTitle={settings.showDocumentTitle}
            onShowDocumentTitleChange={settings.setShowDocumentTitle}
          />
        </Suspense>
      )}

      {/* Plugin Status Bar */}
      <StatusBar items={statusBarItems} />

      {/* Toast notifications */}
      <Toaster />
    </div>
  )
}
