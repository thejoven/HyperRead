// Example Word Count plugin for HyperRead
// Build: esbuild src/main.ts --bundle --format=esm --outfile=main.js

interface PluginAPI {
  on(event: string, handler: (data?: any) => void): void
  addStatusBarItem(item: { id: string; text: string; tooltip?: string; tooltipLocales?: Record<string, string> }): { update(text: string): void; remove(): void }
  getActiveDocument(): { content: string; fileName: string } | null
  log(...args: unknown[]): void
}

function countWords(text: string): number {
  return text.trim().split(/\s+/).filter(Boolean).length
}

function countChars(text: string): number {
  return text.replace(/\s/g, '').length
}

export default {
  async onload(api: PluginAPI) {
    const statusItem = api.addStatusBarItem({
      id: 'word-count',
      text: 'W: —',
      tooltip: 'Word count',
      tooltipLocales: { zh: '字数统计' }
    })

    let counts: { words: number; chars: number } | null = null

    function displayCount() {
      const zh = document.documentElement.lang === 'zh'
      if (!counts) return statusItem.update(zh ? '词数：—' : 'W: —')
      const { words, chars } = counts
      statusItem.update(zh
        ? `词数：${words.toLocaleString('zh')} | 字符：${chars.toLocaleString('zh')}`
        : `W: ${words.toLocaleString('en')} | C: ${chars.toLocaleString('en')}`)
    }

    function updateCount() {
      const doc = api.getActiveDocument()
      counts = doc ? { words: countWords(doc.content), chars: countChars(doc.content) } : null
      displayCount()
    }

    api.on('document:open', updateCount)
    api.on('document:close', () => { counts = null; displayCount() })
    api.on('language:change', displayCount)
    api.on('app:ready', updateCount)

    updateCount()
    api.log('Word Count plugin loaded')
  },

  async onunload() {
    // Cleanup is handled automatically by the plugin manager
  }
}
