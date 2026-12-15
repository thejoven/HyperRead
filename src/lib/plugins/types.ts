import type { FileData } from '@/types/file'
export type { FileData }

export type PluginEvent = 'document:open' | 'document:close' | 'tab:activate' | 'tab:close' | 'theme:change' | 'language:change' | 'app:ready'

export interface PluginManifest {
  id: string
  name: string
  version: string
  bundled?: boolean
  defaultEnabled?: boolean
  minAppVersion?: string
  apiVersion: number
  author?: string
  description?: string
  locales?: Record<string, { name?: string; description?: string }>
  main: string
  styles?: string
  permissions?: string[]
  settings?: PluginSettingDef[]
}

export interface PluginSettingDef {
  id: string
  type: 'string' | 'number' | 'boolean' | 'select'
  title: string
  description?: string
  locales?: Record<string, { title?: string; description?: string }>
  options?: string[]
  default?: unknown
}

export interface StatusBarItem {
  id: string
  text: string
  tooltip?: string
  tooltipLocales?: Record<string, string>
  onClick?: () => void
}

export interface StatusBarHandle {
  update(text: string): void
  remove(): void
}

export interface ToolbarButton {
  id: string
  icon: string
  tooltip?: string
  tooltipLocales?: Record<string, string>
  onClick: () => void
}

export interface ToolbarHandle {
  remove(): void
}

export interface DocumentActionContext {
  fileData: FileData
}

export interface DocumentActionDef {
  id: string
  title: string
  titleLocales?: Record<string, string>
  icon: string
  fileTypes: string[]
  onClick: (context: DocumentActionContext) => void | Promise<void>
}

export interface DocumentActionHandle {
  remove(): void
}

export interface SidebarPanelDef {
  id: string
  title: string
  titleLocales?: Record<string, string>
  icon?: string  // emoji or single char
  /** Called when the panel becomes visible. Return a cleanup fn or void. */
  render: (container: HTMLElement) => (() => void) | void
}

export interface SidebarHandle {
  remove(): void
}

export interface SettingsPanelDef {
  id: string
  title: string
  titleLocales?: Record<string, string>
  icon?: string
  render: (container: HTMLElement) => (() => void) | void
}

export interface SettingsHandle {
  remove(): void
}

export interface RegisteredSettingsPanel extends SettingsPanelDef {
  pluginId: string
}

export interface RegisteredSidebarPanel extends SidebarPanelDef {
  pluginId: string
}

export interface ViewTypeDef {
  extensions: string[]
  render: (fileData: FileData, container: HTMLElement) => void | (() => void)
}

export interface ViewTypeHandle {
  remove(): void
}

export interface CommandDef {
  id: string
  name: string
  nameLocales?: Record<string, string>
  shortcut?: string
  callback: () => void
}

export interface PluginAPI {
  on(event: PluginEvent, handler: (data?: unknown) => void): void
  off(event: PluginEvent, handler: (data?: unknown) => void): void
  addCommand(cmd: CommandDef): void
  removeCommand(id: string): void
  addStatusBarItem(item: StatusBarItem): StatusBarHandle
  addToolbarButton(btn: ToolbarButton): ToolbarHandle
  registerDocumentAction(action: DocumentActionDef): DocumentActionHandle
  registerSidebarPanel(panel: SidebarPanelDef): SidebarHandle
  registerSettingsPanel(panel: SettingsPanelDef): SettingsHandle
  registerViewType(view: ViewTypeDef): ViewTypeHandle
  getSetting<T>(key: string): T | undefined
  setSetting<T>(key: string, value: T): void
  loadData(): Promise<Record<string, unknown>>
  saveData(data: Record<string, unknown>): Promise<void>
  getActiveDocument(): FileData | null
  readFile(path: string): Promise<FileData>
  openMarkdownEditor(options: { filePath: string }): Promise<void>
  log(...args: unknown[]): void
}

export interface HyperReadPlugin {
  onload(api: PluginAPI): void | Promise<void>
  onunload(): void | Promise<void>
}

export type PluginState = 'DISCOVERED' | 'LOADING' | 'ACTIVE' | 'UNLOADING' | 'DISABLED' | 'ERRORED'

export interface PluginRecord {
  manifest: PluginManifest
  state: PluginState
  instance?: HyperReadPlugin
  cleanupListeners?: () => void
  error?: string
  errorCode?: 'entry' | 'invalid'
  styleElement?: HTMLStyleElement
}

export interface RegisteredStatusBarItem extends StatusBarItem {
  pluginId: string
}

export interface RegisteredToolbarButton extends ToolbarButton {
  pluginId: string
}

export interface RegisteredDocumentAction extends DocumentActionDef {
  pluginId: string
}

export interface RegisteredViewType extends ViewTypeDef {
  pluginId: string
}

export interface RegisteredCommand extends CommandDef {
  pluginId: string
}
