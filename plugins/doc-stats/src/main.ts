// Document Statistics for HyperRead
interface PluginAPI {
  on(event: string, handler: (data?: any) => void): void
  off(event: string, handler: (data?: any) => void): void
  addStatusBarItem(item: { id: string; text: string; tooltip?: string; tooltipLocales?: Record<string, string>; onClick?: () => void }): { update(text: string): void; remove(): void }
  getActiveDocument(): { content: string; fileName: string } | null
  log(...args: unknown[]): void
}

interface DocStats {
  paragraphs: number
  sentences: number
  chineseChars: number
  englishWords: number
  totalChars: number
  lines: number
}

const language = () => document.documentElement.lang.startsWith('zh') ? 'zh' : 'en'
const tooltip = { zh: '文档统计（点击查看详情）', en: 'Click to view document statistics' }
const labels = {
  zh: {
    title: '文档统计', paragraphs: '段落', sentences: '句子', lines: '行数',
    chineseChars: '中文字', englishWords: '英文词', totalChars: '总字符'
  },
  en: {
    title: 'Document Statistics', paragraphs: 'Paragraphs', sentences: 'Sentences', lines: 'Lines',
    chineseChars: 'Chinese characters', englishWords: 'English words', totalChars: 'Total characters'
  }
}

function analyze(text: string): DocStats {
  const lines = text.split('\n').length
  const paragraphs = text.split(/\n\s*\n/).filter(p => p.trim().length > 0).length
  const sentences = text.split(/[。！？.!?]+/).filter(s => s.trim().length > 0).length
  const chineseChars = (text.match(/[一-鿿]/g) || []).length
  const nonCn = text.replace(/[一-鿿\u3000-〿＀-￯]/g, ' ')
  const englishWords = nonCn.trim().split(/\s+/).filter(w => /[a-zA-Z]/.test(w)).length
  const totalChars = text.replace(/\s/g, '').length
  return { paragraphs, sentences, chineseChars, englishWords, totalChars, lines }
}

let detailPanel: HTMLElement | null = null

function showStats(panel: HTMLElement, stats: DocStats) {
  const locale = language()
  const copy = labels[locale]
  const fields: (keyof DocStats)[] = ['paragraphs', 'sentences', 'lines', 'chineseChars', 'englishWords', 'totalChars']
  panel.innerHTML = `
    <div style="font-weight:600;margin-bottom:8px;">📊 ${copy.title}</div>
    <div style="display:grid;grid-template-columns:auto 1fr;gap:4px 12px;">
      ${fields.map(key => `<span style="opacity:0.6">${copy[key]}</span><span>${stats[key].toLocaleString(locale)}</span>`).join('')}
    </div>
  `
}

export default {
  async onload(api: PluginAPI) {
    let stats: DocStats | null = null
    const statusItem = api.addStatusBarItem({
      id: 'doc-stats',
      text: '📊 —',
      tooltip: tooltip[language()],
      tooltipLocales: tooltip,
      onClick: showDetail
    })

    function showDetail() {
      if (!stats) return

      if (detailPanel) { detailPanel.remove(); detailPanel = null; return }

      detailPanel = document.createElement('div')
      detailPanel.className = 'doc-stats-detail'
      detailPanel.style.cssText = 'position:fixed;bottom:40px;right:16px;background:var(--background,#1e1e1e);border:1px solid var(--border,#333);border-radius:8px;padding:16px;z-index:9999;box-shadow:0 4px 12px rgba(0,0,0,0.3);font-size:13px;min-width:220px;'
      showStats(detailPanel, stats)
      document.body.appendChild(detailPanel)
      const close = (e: MouseEvent) => {
        if (detailPanel && !detailPanel.contains(e.target as Node)) {
          detailPanel.remove(); detailPanel = null
          document.removeEventListener('click', close)
        }
      }
      setTimeout(() => document.addEventListener('click', close), 50)
    }

    function displayStats() {
      if (!stats) {
        statusItem.update('📊 —')
        return
      }
      const words = stats.chineseChars + stats.englishWords
      const { paragraphs } = stats
      statusItem.update(language() === 'zh'
        ? `📊 ${words} 字 · ${paragraphs} 段`
        : `📊 ${words} ${words === 1 ? 'word' : 'words'} · ${paragraphs} ${paragraphs === 1 ? 'paragraph' : 'paragraphs'}`)
      if (detailPanel) showStats(detailPanel, stats)
    }

    function updateStats() {
      const doc = api.getActiveDocument()
      stats = doc ? analyze(doc.content) : null
      displayStats()
    }

    api.on('document:open', updateStats)
    api.on('document:close', () => {
      stats = null
      detailPanel?.remove()
      detailPanel = null
      displayStats()
    })
    api.on('language:change', displayStats)
    api.on('app:ready', updateStats)
    updateStats()
    api.log('Doc Stats plugin loaded')
  },
  async onunload() {
    if (detailPanel) { detailPanel.remove(); detailPanel = null }
  }
}
