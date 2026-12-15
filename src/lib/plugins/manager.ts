import type {
  PluginRecord, PluginState,
  RegisteredStatusBarItem, RegisteredToolbarButton, RegisteredViewType, RegisteredCommand,
  RegisteredDocumentAction,
  RegisteredSidebarPanel, RegisteredSettingsPanel, FileData, PluginEvent
} from './types'
import type { PluginUIRegistry } from './api-factory'
import { createPluginAPI } from './api-factory'
import { discoverPlugins, loadPlugin, injectPluginStyles, removePluginStyles, PluginLoadError } from './loader'
import { pluginEventBus } from './event-bus'

export class PluginManager {
  private plugins = new Map<string, PluginRecord>()
  private enabledPlugins = new Set<string>()
  private disabledDefaultPlugins = new Set<string>()
  private uiRegistry: PluginUIRegistry
  private getActiveDocument: () => FileData | null
  private onUpdate: () => void

  constructor(
    onUIUpdate: () => void,
    getActiveDocument: () => FileData | null
  ) {
    this.getActiveDocument = getActiveDocument
    this.onUpdate = onUIUpdate
    this.uiRegistry = {
      statusBarItems: new Map(),
      toolbarButtons: new Map(),
      documentActions: new Map(),
      sidebarPanels: new Map(),
      settingsPanels: new Map(),
      viewTypes: new Map(),
      commands: new Map(),
      onUpdate: onUIUpdate
    }
  }

  async initialize(): Promise<void> {
    const manifests = await discoverPlugins()
    for (const manifest of manifests) {
      this.plugins.get(manifest.id)?.cleanupListeners?.()
      this.plugins.set(manifest.id, { manifest, state: 'DISCOVERED' })
    }

    const pluginPrefs = await this.loadPluginPreferences()
    this.enabledPlugins = new Set(pluginPrefs.enabledPlugins)
    this.disabledDefaultPlugins = new Set(pluginPrefs.disabledDefaultPlugins)

    for (const manifest of manifests) {
      if (
        manifest.bundled &&
        manifest.defaultEnabled &&
        !this.disabledDefaultPlugins.has(manifest.id)
      ) {
        this.enabledPlugins.add(manifest.id)
      }
    }

    for (const id of [...this.enabledPlugins]) {
      if (this.plugins.has(id)) {
        await this.enablePlugin(id)
      }
    }

    pluginEventBus.emit('app:ready')
    this.onUpdate()
  }

  async enablePlugin(pluginId: string): Promise<void> {
    const record = this.plugins.get(pluginId)
    if (!record) return
    if (record.state === 'ACTIVE') return

    this.setPluginState(pluginId, 'LOADING')
    try {
      const instance = await loadPlugin(record.manifest)
      const styleElement = await injectPluginStyles(record.manifest)
      let initialSettings: Record<string, unknown> | undefined
      try {
        initialSettings = await window.electronAPI?.pluginAPI?.getSettings(pluginId) ?? undefined
      } catch { /* ignore */ }
      const api = createPluginAPI(pluginId, this.uiRegistry, this.getActiveDocument, initialSettings)
      try {
        await instance.onload(api)
      } catch (error) {
        api._cleanup()
        throw error
      }

      this.plugins.set(pluginId, { ...record, state: 'ACTIVE', error: undefined, errorCode: undefined, instance, styleElement, cleanupListeners: api._cleanup })
      this.enabledPlugins.add(pluginId)
      this.disabledDefaultPlugins.delete(pluginId)
      await this.saveEnabledPlugins()
      this.onUpdate()
    } catch (e) {
      console.error(`[PluginManager] Failed to load plugin ${pluginId}:`, e)
      this.setPluginState(pluginId, 'ERRORED', String(e), e instanceof PluginLoadError ? e.code : undefined)
    }
  }

  async disablePlugin(pluginId: string): Promise<void> {
    const record = this.plugins.get(pluginId)
    if (!record || record.state !== 'ACTIVE') return

    this.setPluginState(pluginId, 'UNLOADING')
    try {
      await record.instance?.onunload()
    } catch (e) {
      console.error(`[PluginManager] Error in onunload for ${pluginId}:`, e)
    }

    // Only the original API holds the plugin's document and language listeners.
    record.cleanupListeners?.()

    this.removePluginUIContributions(pluginId)
    removePluginStyles(record.styleElement)

    this.plugins.set(pluginId, { ...record, state: 'DISABLED', instance: undefined, styleElement: undefined, cleanupListeners: undefined })
    this.enabledPlugins.delete(pluginId)
    if (record.manifest.bundled && record.manifest.defaultEnabled) {
      this.disabledDefaultPlugins.add(pluginId)
    }
    await this.saveEnabledPlugins()
    this.onUpdate()
  }

  private removePluginUIContributions(pluginId: string): void {
    for (const key of [...this.uiRegistry.statusBarItems.keys()]) {
      if (key.startsWith(`${pluginId}:`)) this.uiRegistry.statusBarItems.delete(key)
    }
    for (const key of [...this.uiRegistry.toolbarButtons.keys()]) {
      if (key.startsWith(`${pluginId}:`)) this.uiRegistry.toolbarButtons.delete(key)
    }
    for (const key of [...this.uiRegistry.documentActions.keys()]) {
      if (key.startsWith(`${pluginId}:`)) this.uiRegistry.documentActions.delete(key)
    }
    for (const [id, panel] of [...this.uiRegistry.sidebarPanels.entries()]) {
      if (panel.pluginId === pluginId) this.uiRegistry.sidebarPanels.delete(id)
    }
    for (const [id, panel] of [...this.uiRegistry.settingsPanels.entries()]) {
      if (panel.pluginId === pluginId) this.uiRegistry.settingsPanels.delete(id)
    }
    for (const [ext, vt] of [...this.uiRegistry.viewTypes.entries()]) {
      if (vt.pluginId === pluginId) this.uiRegistry.viewTypes.delete(ext)
    }
    for (const key of [...this.uiRegistry.commands.keys()]) {
      if (key.startsWith(`${pluginId}:`)) this.uiRegistry.commands.delete(key)
    }
  }

  getInstalledPlugins(): PluginRecord[] {
    return Array.from(this.plugins.values())
  }

  isEnabled(pluginId: string): boolean {
    return this.enabledPlugins.has(pluginId)
  }

  getStatusBarItems(): RegisteredStatusBarItem[] {
    return Array.from(this.uiRegistry.statusBarItems.values())
  }

  getToolbarButtons(): RegisteredToolbarButton[] {
    return Array.from(this.uiRegistry.toolbarButtons.values())
  }

  getDocumentActions(): RegisteredDocumentAction[] {
    return Array.from(this.uiRegistry.documentActions.values())
  }

  getSidebarPanels(): RegisteredSidebarPanel[] {
    return Array.from(this.uiRegistry.sidebarPanels.values())
  }

  getSettingsPanels(): RegisteredSettingsPanel[] {
    return Array.from(this.uiRegistry.settingsPanels.values())
  }

  getViewType(extension: string): RegisteredViewType | undefined {
    return this.uiRegistry.viewTypes.get(extension.toLowerCase())
  }

  getCommands(): RegisteredCommand[] {
    return Array.from(this.uiRegistry.commands.values())
  }

  emitEvent(event: PluginEvent, data?: unknown): void {
    pluginEventBus.emit(event, data)
  }

  private setPluginState(id: string, state: PluginState, error?: string, errorCode?: PluginRecord['errorCode']): void {
    const record = this.plugins.get(id)
    if (record) {
      this.plugins.set(id, { ...record, state, error, errorCode })
      this.onUpdate()
    }
  }

  private async loadPluginPreferences(): Promise<{
    enabledPlugins: string[]
    disabledDefaultPlugins: string[]
  }> {
    try {
      const data = await window.electronAPI?.pluginAPI?.loadData('__hyperread_core__')
      return {
        enabledPlugins: Array.isArray(data?.enabledPlugins)
          ? (data.enabledPlugins as string[])
          : [],
        disabledDefaultPlugins: Array.isArray(data?.disabledDefaultPlugins)
          ? (data.disabledDefaultPlugins as string[])
          : []
      }
    } catch {
      return { enabledPlugins: [], disabledDefaultPlugins: [] }
    }
  }

  private async saveEnabledPlugins(): Promise<void> {
    try {
      await window.electronAPI?.pluginAPI?.saveData('__hyperread_core__', {
        enabledPlugins: Array.from(this.enabledPlugins),
        disabledDefaultPlugins: Array.from(this.disabledDefaultPlugins)
      })
    } catch (e) {
      console.error('[PluginManager] Failed to save enabled plugins:', e)
    }
  }
}
