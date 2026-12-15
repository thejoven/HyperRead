// Font Resizer for HyperRead
interface PluginAPI {
  on(event: string, handler: (data?: any) => void): void
  addToolbarButton(btn: { id: string; icon: string; tooltip?: string; tooltipLocales?: Record<string, string>; onClick: () => void }): { remove(): void }
  addCommand(cmd: { id: string; name: string; nameLocales?: Record<string, string>; shortcut?: string; callback: () => void }): void
  addStatusBarItem(item: { id: string; text: string; tooltip?: string; tooltipLocales?: Record<string, string> }): { update(text: string): void; remove(): void }
  getSetting<T>(key: string): T | undefined
  log(...args: unknown[]): void
}

const labels = {
  current: { zh: '当前字号', en: 'Current Font Size' },
  decrease: { zh: '缩小字号', en: 'Decrease Font Size' },
  increase: { zh: '放大字号', en: 'Increase Font Size' },
  reset: { zh: '重置字号', en: 'Reset Font Size' }
}

let currentSize = 16

function applyFontSize(size: number) {
  // Target common document viewer containers
  const selectors = '[class*="viewer"], [class*="content"], [class*="document"], article, .markdown-body, [class*="markdown"], [class*="epub"], [class*="reader"]'
  const containers = document.querySelectorAll(selectors)
  containers.forEach(el => {
    (el as HTMLElement).style.fontSize = size + 'px'
  })
  // Set CSS variable as fallback
  document.documentElement.style.setProperty('--hyperread-doc-font-size', size + 'px')
}

export default {
  async onload(api: PluginAPI) {
    const language = document.documentElement.lang.startsWith('zh') ? 'zh' : 'en'
    const defaultSize = api.getSetting<number>('defaultSize') || 16
    const step = api.getSetting<number>('step') || 2
    const minSize = api.getSetting<number>('minSize') || 10
    const maxSize = api.getSetting<number>('maxSize') || 32
    currentSize = defaultSize

    const statusItem = api.addStatusBarItem({
      id: 'font-size',
      text: '🔤 ' + currentSize + 'px',
      tooltip: labels.current[language],
      tooltipLocales: labels.current
    })

    function setSize(s: number) {
      currentSize = Math.max(minSize, Math.min(maxSize, s))
      applyFontSize(currentSize)
      statusItem.update('🔤 ' + currentSize + 'px')
    }

    // Toolbar buttons
    api.addToolbarButton({
      id: 'font-decrease',
      icon: 'A−',
      tooltip: labels.decrease[language],
      tooltipLocales: labels.decrease,
      onClick: () => setSize(currentSize - step)
    })
    api.addToolbarButton({
      id: 'font-increase',
      icon: 'A+',
      tooltip: labels.increase[language],
      tooltipLocales: labels.increase,
      onClick: () => setSize(currentSize + step)
    })
    api.addToolbarButton({
      id: 'font-reset',
      icon: '↺',
      tooltip: labels.reset[language],
      tooltipLocales: labels.reset,
      onClick: () => setSize(defaultSize)
    })

    // Keyboard shortcuts
    api.addCommand({
      id: 'font-increase',
      name: labels.increase[language],
      nameLocales: labels.increase,
      shortcut: 'CmdOrCtrl+=',
      callback: () => setSize(currentSize + step)
    })
    api.addCommand({
      id: 'font-decrease',
      name: labels.decrease[language],
      nameLocales: labels.decrease,
      shortcut: 'CmdOrCtrl+-',
      callback: () => setSize(currentSize - step)
    })
    api.addCommand({
      id: 'font-reset',
      name: labels.reset[language],
      nameLocales: labels.reset,
      shortcut: 'CmdOrCtrl+0',
      callback: () => setSize(defaultSize)
    })

    // Reset on new document
    api.on('document:open', () => setSize(defaultSize))

    applyFontSize(currentSize)
    api.log('Font Resizer plugin loaded')
  },
  async onunload() {}
}
