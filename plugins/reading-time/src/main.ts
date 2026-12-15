// Reading Time Estimator for HyperRead
interface PluginAPI {
  on(event: string, handler: (data?: any) => void): void
  off(event: string, handler: (data?: any) => void): void
  addStatusBarItem(item: { id: string; text: string; tooltip?: string; tooltipLocales?: Record<string, string> }): { update(text: string): void; remove(): void }
  getActiveDocument(): { content: string; fileName: string } | null
  getSetting<T>(key: string): T | undefined
  log(...args: unknown[]): void
}

const tooltip = { zh: '预计阅读时间', en: 'Estimated Reading Time' }
const language = () => document.documentElement.lang.startsWith('zh') ? 'zh' : 'en'

function estimateReadingTime(text: string, cnSpeed: number, enSpeed: number): number {
  const chineseChars = (text.match(/[一-鿿]/g) || []).length
  const nonChineseText = text.replace(/[一-鿿\u3000-〿＀-￯]/g, ' ')
  const enWordCount = nonChineseText.trim().split(/\s+/).filter(w => /[a-zA-Z]/.test(w)).length

  return chineseChars / cnSpeed + enWordCount / enSpeed
}

function formatTime(totalMinutes: number): string {
  const zh = language() === 'zh'
  if (totalMinutes < 1) return zh ? '不到 1 分钟' : 'Under 1 min'
  if (totalMinutes < 60) return Math.ceil(totalMinutes) + (zh ? ' 分钟' : ' min')
  const hours = Math.floor(totalMinutes / 60)
  const mins = Math.ceil(totalMinutes % 60)
  return zh ? `${hours} 小时 ${mins} 分钟` : `${hours} hr ${mins} min`
}

export default {
  async onload(api: PluginAPI) {
    const statusItem = api.addStatusBarItem({
      id: 'reading-time',
      text: '⏱ —',
      tooltip: tooltip[language()],
      tooltipLocales: tooltip
    })

    let minutes: number | null = null
    function displayTime() {
      statusItem.update(minutes === null ? '⏱ —' : '⏱ ' + formatTime(minutes))
    }

    function updateTime() {
      const doc = api.getActiveDocument()
      if (doc) {
        const cnSpeed = api.getSetting<number>('chineseCharsPerMin') || 400
        const enSpeed = api.getSetting<number>('englishWordsPerMin') || 200
        minutes = estimateReadingTime(doc.content, cnSpeed, enSpeed)
      } else {
        minutes = null
      }
      displayTime()
    }

    api.on('document:open', updateTime)
    api.on('document:close', () => { minutes = null; displayTime() })
    api.on('language:change', displayTime)
    api.on('app:ready', updateTime)
    updateTime()
    api.log('Reading Time plugin loaded')
  },
  async onunload() {}
}
