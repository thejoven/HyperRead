const PANEL_ID = 'article-notebook'
const AI_PANEL_ID = 'ai-assistant'
const CONTEXT_CHARS = 80
const MAX_PROMPT_TEXT = 2400

const language = () => document.documentElement.lang.startsWith('zh') ? 'zh' : 'en'
const COPY = {
  panel: { zh: '记事本', en: 'Notebook' },
  open: { zh: '打开文章记事本', en: 'Open Article Notebook' },
  noDocument: { zh: '未打开文章', en: 'No document open' },
  autosave: { zh: '自动保存', en: 'Autosave' },
  idle: { zh: '待机', en: 'Idle' },
  empty: { zh: '没有打开的文章', en: 'No document open' },
  emptyHint: { zh: '打开文档后，这里会显示全文笔记、选区和高亮。', en: 'Open a document to see its notes, selection and highlights.' },
  highlights: { zh: '高亮', en: 'Highlights' },
  notes: { zh: '笔记', en: 'Notes' },
  written: { zh: '已写', en: 'Added' },
  blank: { zh: '空', en: 'Empty' },
  selection: { zh: '选区', en: 'Selection' },
  none: { zh: '无', en: 'None' },
  documentNote: { zh: '全文笔记', en: 'Document Notes' },
  notePlaceholder: { zh: '记录这篇文章的摘要、疑问、想法或待办...', en: 'Add a summary, questions, ideas or tasks…' },
  sendNote: { zh: '发给 AI', en: 'Send to AI' },
  copy: { zh: '复制', en: 'Copy' },
  currentSelection: { zh: '当前选区', en: 'Current Selection' },
  noSelection: { zh: '暂无选区', en: 'No text selected' },
  selectionPlaceholder: { zh: '给这段文字写一条笔记（可选）...', en: 'Add a note to this selection (optional)…' },
  color: { zh: '高亮颜色', en: 'Highlight Color' },
  highlight: { zh: '高亮', en: 'Highlight' },
  sendSelection: { zh: '发送到 AI', en: 'Send to AI' },
  clear: { zh: '清除', en: 'Clear' },
  textNotes: { zh: '文本笔记', en: 'Highlight Notes' },
  noHighlights: { zh: '还没有高亮', en: 'No highlights yet' },
  highlightPlaceholder: { zh: '给这段高亮补充笔记...', en: 'Add a note to this highlight…' },
  jump: { zh: '定位', en: 'Locate' },
  delete: { zh: '删除', en: 'Delete' },
  addNote: { zh: '记笔记', en: 'Add Note' },
  askAI: { zh: '问 AI', en: 'Ask AI' },
  view: { zh: '点击在记事本中查看', en: 'View in Notebook' },
  hasNote: { zh: '有全文笔记', en: 'Notes added' },
  noNote: { zh: '无全文笔记', en: 'No notes' },
  yellow: { zh: '黄', en: 'Yellow' },
  green: { zh: '绿', en: 'Green' },
  blue: { zh: '蓝', en: 'Blue' },
  pink: { zh: '粉', en: 'Pink' },
  noteSaved: { zh: '全文笔记已保存', en: 'Document notes saved' },
  noteCopied: { zh: '已复制全文笔记', en: 'Document notes copied' },
  highlightSaved: { zh: '文本笔记已保存', en: 'Highlight note saved' },
  selectText: { zh: '请先在正文中框选一段文字', en: 'Select text in the document first.' },
  addedBoth: { zh: '已保存高亮和文本笔记', en: 'Highlight and note saved' },
  addedHighlight: { zh: '已添加高亮', en: 'Highlight added' },
  deletedHighlight: { zh: '已删除高亮', en: 'Highlight deleted' },
  locating: { zh: '正在重新定位高亮', en: 'Locating highlight…' },
  writeFirst: { zh: '全文笔记为空，先写一点再发送给 AI', en: 'Add a note before sending it to the AI assistant.' },
  selectFirst: { zh: '请先框选一段文字', en: 'Select some text first.' },
  sent: { zh: '已发送到 AI 助手', en: 'Sent to the AI assistant' },
  analyzeNotes: {
    zh: '下面是我的全文笔记，请帮我整理结构、提炼重点、指出遗漏或可继续追问的问题。',
    en: 'Please organize my notes, summarize the key points and suggest anything I missed or could explore further.',
  },
  notesLabel: { zh: '全文笔记：', en: 'Document notes' },
  analyzeSelection: { zh: '请分析我框选的这段文字。', en: 'Please analyze the passage I selected.' },
  analyzeHighlight: { zh: '请分析我在文章中保存的这条高亮和笔记。', en: 'Please analyze the highlight and note I saved in this document.' },
  context: { zh: '上下文：', en: 'Context' },
  selectionMarker: { zh: '【框选文本】', en: '[selected text]' },
  selectionLabel: { zh: '框选文本：', en: 'Selected text' },
  noteLabel: { zh: '我的笔记：', en: 'My note' },
  questions: {
    zh: '请给出：1. 这段话的核心意思；2. 关键概念或隐含前提；3. 我可以继续追问的 3 个问题。',
    en: 'Please explain the main idea, identify key concepts or implicit assumptions and suggest three follow-up questions.',
  },
}
const t = key => COPY[key][language()]

function selectionCount(state) {
  const count = state.selectedText.length
  if (!count) return t('none')
  return language() === 'zh' ? `${count} 字` : `${count} ${count === 1 ? 'char' : 'chars'}`
}

function highlightTitle(note) {
  if (!note) return t('view')
  return language() === 'zh' ? `笔记：${note}` : `Note — ${note}`
}

const HIGHLIGHT_COLORS = [
  { id: 'yellow', value: 'rgba(250, 204, 21, 0.42)' },
  { id: 'green', value: 'rgba(34, 197, 94, 0.30)' },
  { id: 'blue', value: 'rgba(59, 130, 246, 0.28)' },
  { id: 'pink', value: 'rgba(244, 114, 182, 0.30)' },
]

export default {
  state: null,

  async onload(api) {
    const state = createState(api)
    this.state = state

    const storedData = await api.loadData()
    state.data = normalizeData(storedData)
    state.currentDoc = api.getActiveDocument()

    state.sidebarHandle = api.registerSidebarPanel({
      id: PANEL_ID,
      title: t('panel'),
      titleLocales: COPY.panel,
      icon: '📝',
      render(container) {
        state.panelEl = container
        renderPanel(state)
        scheduleHighlightRender(state)
        return () => {
          state.panelEl = null
          container.innerHTML = ''
        }
      }
    })

    state.statusHandle = api.addStatusBarItem({
      id: 'article-notebook-status',
      text: t('panel') + ' · —',
      tooltip: t('open'),
      tooltipLocales: COPY.open,
      onClick: () => openPluginPanel(PANEL_ID)
    })

    state.onDocumentOpen = (fileData) => {
      state.currentDoc = fileData
      state.selectedText = ''
      state.selectionNote = ''
      state.selectedMeta = null
      state.activeHighlightId = null
      hideSelectionPopover(state)
      renderPanel(state)
      updateStatusItem(state)
      scheduleHighlightRender(state)
    }

    state.onDocumentClose = () => {
      clearRenderedHighlights()
      state.currentDoc = null
      state.selectedText = ''
      state.selectionNote = ''
      state.selectedMeta = null
      state.activeHighlightId = null
      hideSelectionPopover(state)
      renderPanel(state)
      updateStatusItem(state)
    }

    state.onLanguageChange = () => {
      updateStatusItem(state)
      if (state.panelEl && state.panelLanguage !== language()) renderPanel(state)
      if (state.popoverEl) {
        const labels = ['highlight', 'addNote', 'askAI']
        state.popoverEl.querySelectorAll('button').forEach((button, i) => { button.textContent = t(labels[i]) })
      }
      const entry = ensureDocEntry(state)
      if (entry?.highlights.length) {
        const notes = new Map(entry.highlights.map(item => [item.id, item.note]))
        document.querySelectorAll('mark[data-article-notebook-highlight]').forEach(mark => {
          mark.title = highlightTitle(notes.get(mark.dataset.articleNotebookHighlight))
        })
      }
    }
    api.on('language:change', state.onLanguageChange)
    api.on('document:open', state.onDocumentOpen)
    api.on('tab:activate', state.onDocumentOpen)
    api.on('document:close', state.onDocumentClose)

    state.onSelectionChange = () => scheduleSelectionCapture(state, false)
    state.onSelectionMouseUp = () => scheduleSelectionCapture(state, true)
    state.onSelectionKeyUp = (event) => {
      if (event.key === 'Shift' || event.key.startsWith('Arrow')) {
        scheduleSelectionCapture(state, true)
      }
    }
    state.onReaderScroll = () => hideSelectionPopover(state)

    document.addEventListener('selectionchange', state.onSelectionChange)
    document.addEventListener('mouseup', state.onSelectionMouseUp)
    document.addEventListener('keyup', state.onSelectionKeyUp)
    document.addEventListener('scroll', state.onReaderScroll, true)

    api.addCommand({
      id: 'open-article-notebook',
      name: t('open'),
      nameLocales: COPY.open,
      callback: () => openPluginPanel(PANEL_ID)
    })

    renderPanel(state)
    updateStatusItem(state)
    scheduleHighlightRender(state)
    api.log('文章记事本插件已加载')
  },

  async onunload() {
    const state = this.state
    if (!state) return

    await saveNow(state)
    clearRenderedHighlights()
    hideSelectionPopover(state)
    cleanupRootClick(state)

    state.api.off('language:change', state.onLanguageChange)
    if (state.onDocumentOpen) {
      state.api.off('document:open', state.onDocumentOpen)
      state.api.off('tab:activate', state.onDocumentOpen)
    }
    if (state.onDocumentClose) state.api.off('document:close', state.onDocumentClose)
    if (state.onSelectionChange) document.removeEventListener('selectionchange', state.onSelectionChange)
    if (state.onSelectionMouseUp) document.removeEventListener('mouseup', state.onSelectionMouseUp)
    if (state.onSelectionKeyUp) document.removeEventListener('keyup', state.onSelectionKeyUp)
    if (state.onReaderScroll) document.removeEventListener('scroll', state.onReaderScroll, true)
    if (state.selectionTimer) window.clearTimeout(state.selectionTimer)
    if (state.highlightTimer) window.clearTimeout(state.highlightTimer)
    if (state.saveTimer) window.clearTimeout(state.saveTimer)
    if (state.statusTimer) window.clearTimeout(state.statusTimer)

    state.statusHandle?.remove?.()
    state.sidebarHandle?.remove?.()
    this.state = null
  }
}

function createState(api) {
  return {
    api,
    data: { documents: {} },
    currentDoc: null,
    panelEl: null,
    panelLanguage: null,
    selectedText: '',
    selectedMeta: null,
    selectedColor: HIGHLIGHT_COLORS[0].value,
    activeHighlightId: null,
    sidebarHandle: null,
    statusHandle: null,
    statusKey: '',
    selectionNote: '',
    statusTimer: null,
    saveTimer: null,
    selectionTimer: null,
    highlightTimer: null,
    popoverEl: null,
    rootClickEl: null,
    rootClickHandler: null,
    onLanguageChange: null,
    onDocumentOpen: null,
    onDocumentClose: null,
    onSelectionChange: null,
    onSelectionMouseUp: null,
    onSelectionKeyUp: null,
    onReaderScroll: null,
  }
}

function normalizeData(data) {
  if (!data || typeof data !== 'object') return { documents: {} }
  const documents = data.documents && typeof data.documents === 'object' ? data.documents : {}

  for (const entry of Object.values(documents)) {
    if (!entry || typeof entry !== 'object') continue
    entry.articleNote = typeof entry.articleNote === 'string' ? entry.articleNote : ''
    entry.highlights = Array.isArray(entry.highlights) ? entry.highlights : []
  }

  return { documents }
}

function getDocKey(doc) {
  const source = doc?.filePath || `${doc?.fileName || 'untitled'}:${hashString(doc?.content || '')}`
  return btoa(encodeURIComponent(source)).replace(/[/+=]/g, '_')
}

function ensureDocEntry(state) {
  if (!state.currentDoc) return null

  const key = getDocKey(state.currentDoc)
  if (!state.data.documents[key]) {
    state.data.documents[key] = {
      filePath: state.currentDoc.filePath,
      fileName: state.currentDoc.fileName,
      fileType: state.currentDoc.fileType,
      articleNote: '',
      highlights: [],
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    }
  }

  const entry = state.data.documents[key]
  entry.filePath = state.currentDoc.filePath
  entry.fileName = state.currentDoc.fileName
  entry.fileType = state.currentDoc.fileType
  entry.highlights = Array.isArray(entry.highlights) ? entry.highlights : []
  entry.articleNote = typeof entry.articleNote === 'string' ? entry.articleNote : ''
  return entry
}

function hashString(text) {
  let hash = 0
  for (let index = 0; index < text.length; index++) {
    hash = ((hash << 5) - hash) + text.charCodeAt(index)
    hash |= 0
  }
  return Math.abs(hash).toString(36)
}

function saveSoon(state) {
  if (state.saveTimer) window.clearTimeout(state.saveTimer)
  state.saveTimer = window.setTimeout(() => saveNow(state), 250)
}

async function saveNow(state) {
  if (state.saveTimer) {
    window.clearTimeout(state.saveTimer)
    state.saveTimer = null
  }
  await state.api.saveData(state.data)
}

function renderPanel(state) {
  const container = state.panelEl
  if (!container) return

  state.panelLanguage = language()
  container.innerHTML = ''
  const root = createEl('div', 'an-root')
  container.append(root)

  const header = createEl('div', 'an-header')
  const titleWrap = createEl('div', 'an-title-wrap')
  titleWrap.append(
    createEl('div', 'an-title', t('panel')),
    createEl('div', 'an-subtitle', state.currentDoc ? state.currentDoc.fileName : t('noDocument'))
  )
  header.append(titleWrap)

  const entry = ensureDocEntry(state)
  const highlightCount = entry?.highlights.length || 0
  header.append(createEl('div', 'an-pill', state.currentDoc ? t('autosave') : t('idle')))
  root.append(header)

  if (!state.currentDoc || !entry) {
    const empty = createEl('div', 'an-empty')
    empty.append(
      createEl('div', 'an-empty-title', t('empty')),
      createEl('div', 'an-empty-text', t('emptyHint'))
    )
    root.append(empty)
    return
  }

  root.append(renderOverview(state, entry, highlightCount))
  root.append(renderArticleNoteSection(state, entry))
  root.append(renderSelectionSection(state, entry))
  root.append(renderHighlightsSection(state, entry))

  const status = createEl('div', 'an-status', state.statusKey ? t(state.statusKey) : '')
  root.append(status)
}

function renderOverview(state, entry, highlightCount) {
  const overview = createEl('div', 'an-overview')
  overview.append(
    renderStat(t('highlights'), String(highlightCount)),
    renderStat(t('notes'), entry.articleNote.trim() ? t('written') : t('blank')),
    renderStat(t('selection'), selectionCount(state))
  )
  return overview
}

function renderStat(label, value) {
  const item = createEl('div', 'an-stat')
  item.append(createEl('span', 'an-stat-label', label), createEl('strong', 'an-stat-value', value))
  return item
}

function renderArticleNoteSection(state, entry) {
  const section = createEl('section', 'an-section an-section-note')
  const header = createEl('div', 'an-section-header')
  header.append(createEl('div', 'an-section-title', t('documentNote')), createEl('div', 'an-muted', t('autosave')))
  section.append(header)

  const textarea = document.createElement('textarea')
  textarea.className = 'an-doc-note'
  textarea.value = entry.articleNote
  textarea.placeholder = t('notePlaceholder')
  textarea.addEventListener('input', () => {
    entry.articleNote = textarea.value
    entry.updatedAt = new Date().toISOString()
    setStatus(state, 'noteSaved')
    updateStatusItem(state)
    saveSoon(state)
  })
  section.append(textarea)

  const actions = createEl('div', 'an-actions')
  const sendBtn = createButton(t('sendNote'), 'an-btn primary')
  sendBtn.addEventListener('click', () => sendArticleNoteToAI(state, entry))
  actions.append(sendBtn)

  const copyBtn = createButton(t('copy'), 'an-btn')
  copyBtn.addEventListener('click', async () => {
    await navigator.clipboard.writeText(entry.articleNote || '')
    setStatus(state, 'noteCopied')
  })
  actions.append(copyBtn)

  section.append(actions)
  return section
}

function renderSelectionSection(state) {
  const section = createEl('section', 'an-section')
  const header = createEl('div', 'an-section-header')
  header.append(createEl('div', 'an-section-title', t('currentSelection')), createEl('div', 'an-muted', selectionCount(state)))
  section.append(header)

  if (!state.selectedText) {
    const empty = createEl('div', 'an-inline-empty', t('noSelection'))
    section.append(empty)
    return section
  }

  const card = createEl('div', 'an-selection-card')
  card.append(createEl('div', 'an-text-preview', clampText(state.selectedText, 900)))

  const note = document.createElement('textarea')
  note.className = 'an-note-input'
  note.placeholder = t('selectionPlaceholder')
  note.value = state.selectionNote
  note.addEventListener('input', () => { state.selectionNote = note.value })
  card.append(note)

  const colorRow = createEl('div', 'an-color-row')
  colorRow.append(createEl('span', 'an-color-label', t('color')))
  HIGHLIGHT_COLORS.forEach(color => {
    const swatch = document.createElement('button')
    swatch.className = `an-swatch${state.selectedColor === color.value ? ' active' : ''}`
    swatch.title = t(color.id)
    swatch.style.background = color.value
    swatch.addEventListener('click', () => {
      state.selectedColor = color.value
      renderPanel(state)
    })
    colorRow.append(swatch)
  })
  card.append(colorRow)

  const actions = createEl('div', 'an-actions')
  const highlightBtn = createButton(t('highlight'), 'an-btn primary')
  highlightBtn.addEventListener('click', () => addHighlightFromSelection(state, note.value.trim()))
  actions.append(highlightBtn)

  const aiBtn = createButton(t('sendSelection'), 'an-btn')
  aiBtn.addEventListener('click', () => sendSelectionToAI(state, note.value.trim()))
  actions.append(aiBtn)

  const clearBtn = createButton(t('clear'), 'an-btn')
  clearBtn.addEventListener('click', () => {
    state.selectedText = ''
    state.selectionNote = ''
    state.selectedMeta = null
    hideSelectionPopover(state)
    renderPanel(state)
  })
  actions.append(clearBtn)

  card.append(actions)
  section.append(card)
  return section
}

function renderHighlightsSection(state, entry) {
  const section = createEl('section', 'an-section an-section-highlights')
  const header = createEl('div', 'an-section-header')
  header.append(createEl('div', 'an-section-title', t('textNotes')), createEl('div', 'an-muted', language() === 'zh' ? `${entry.highlights.length} 条` : String(entry.highlights.length)))
  section.append(header)

  if (entry.highlights.length === 0) {
    const empty = createEl('div', 'an-inline-empty', t('noHighlights'))
    section.append(empty)
    return section
  }

  const list = createEl('div', 'an-highlight-list')
  entry.highlights.slice().reverse().forEach(highlight => {
    const card = createEl('div', `an-highlight-card${state.activeHighlightId === highlight.id ? ' active' : ''}`)
    const meta = createEl('div', 'an-highlight-meta')
    meta.append(createEl('span', '', formatDate(highlight.createdAt)))
    const colorDot = createEl('span', 'an-color-dot')
    colorDot.style.background = highlight.color
    meta.append(colorDot)
    card.append(meta)

    card.append(createEl('div', 'an-text-preview', clampText(highlight.text, 700)))

    const note = document.createElement('textarea')
    note.className = 'an-note-input'
    note.value = highlight.note || ''
    note.placeholder = t('highlightPlaceholder')
    note.addEventListener('input', () => {
      highlight.note = note.value
      highlight.updatedAt = new Date().toISOString()
      entry.updatedAt = highlight.updatedAt
      setStatus(state, 'highlightSaved')
      saveSoon(state)
    })
    card.append(note)

    const actions = createEl('div', 'an-actions')
    const jumpBtn = createButton(t('jump'), 'an-btn')
    jumpBtn.addEventListener('click', () => scrollToHighlight(state, highlight.id))
    actions.append(jumpBtn)

    const aiBtn = createButton(t('sendSelection'), 'an-btn')
    aiBtn.addEventListener('click', () => sendHighlightToAI(state, highlight))
    actions.append(aiBtn)

    const delBtn = createButton(t('delete'), 'an-btn danger')
    delBtn.addEventListener('click', () => deleteHighlight(state, entry, highlight.id))
    actions.append(delBtn)

    card.append(actions)
    list.append(card)
  })

  section.append(list)
  return section
}

function createEl(tag, className, text) {
  const el = document.createElement(tag)
  if (className) el.className = className
  if (text !== undefined) el.textContent = text
  return el
}

function createButton(text, className) {
  const button = document.createElement('button')
  button.type = 'button'
  button.className = className
  button.textContent = text
  return button
}

function scheduleSelectionCapture(state, showPopover) {
  if (state.selectionTimer) window.clearTimeout(state.selectionTimer)
  state.selectionTimer = window.setTimeout(() => captureSelection(state, showPopover), 80)
}

function captureSelection(state, showPopover) {
  const root = getReaderRoot()
  const selection = window.getSelection()
  if (!root || !selection || selection.rangeCount === 0 || selection.isCollapsed) {
    hideSelectionPopover(state)
    return
  }

  const range = selection.getRangeAt(0)
  if (!rangeIntersectsRoot(range, root)) {
    hideSelectionPopover(state)
    return
  }

  const text = range.toString().trim()
  if (!text || text.length < 1) {
    hideSelectionPopover(state)
    return
  }

  const meta = buildSelectionMeta(root, range, text)
  if (state.selectedText !== meta.text || state.selectedMeta?.startOffset !== meta.startOffset) {
    state.selectionNote = ''
  }
  state.selectedText = meta.text
  state.selectedMeta = meta
  renderPanel(state)

  if (showPopover) showSelectionPopover(state, range)
}

function buildSelectionMeta(root, range, text) {
  const rootText = root.textContent || ''
  let startOffset = 0

  try {
    const preRange = document.createRange()
    preRange.selectNodeContents(root)
    preRange.setEnd(range.startContainer, range.startOffset)
    startOffset = preRange.toString().length
    preRange.detach?.()
  } catch {
    startOffset = Math.max(0, rootText.indexOf(text))
  }

  const endOffset = startOffset + text.length
  return {
    text,
    prefix: rootText.slice(Math.max(0, startOffset - CONTEXT_CHARS), startOffset),
    suffix: rootText.slice(endOffset, endOffset + CONTEXT_CHARS),
    startOffset,
  }
}

function rangeIntersectsRoot(range, root) {
  const ancestor = range.commonAncestorContainer
  if (root.contains(ancestor.nodeType === Node.ELEMENT_NODE ? ancestor : ancestor.parentElement)) return true

  try {
    return range.intersectsNode(root)
  } catch {
    return false
  }
}

function showSelectionPopover(state, range) {
  hideSelectionPopover(state)
  if (!state.selectedText) return

  const rect = range.getBoundingClientRect()
  if (!rect || (rect.width === 0 && rect.height === 0)) return

  const popover = createEl('div', 'article-notebook-popover')
  popover.addEventListener('mousedown', event => event.preventDefault())

  const highlightBtn = createButton(t('highlight'), '')
  highlightBtn.addEventListener('click', () => addHighlightFromSelection(state, ''))

  const noteBtn = createButton(t('addNote'), '')
  noteBtn.addEventListener('click', () => {
    openPluginPanel(PANEL_ID)
    addHighlightFromSelection(state, '')
  })

  const aiBtn = createButton(t('askAI'), '')
  aiBtn.addEventListener('click', () => sendSelectionToAI(state, ''))

  popover.append(highlightBtn, noteBtn, aiBtn)
  document.body.append(popover)

  const top = Math.max(8, rect.top - popover.offsetHeight - 8)
  const left = Math.min(window.innerWidth - popover.offsetWidth - 8, Math.max(8, rect.left + rect.width / 2 - popover.offsetWidth / 2))
  popover.style.top = `${top}px`
  popover.style.left = `${left}px`
  state.popoverEl = popover
}

function hideSelectionPopover(state) {
  state.popoverEl?.remove()
  state.popoverEl = null
}

function addHighlightFromSelection(state, note) {
  const entry = ensureDocEntry(state)
  const meta = state.selectedMeta
  if (!entry || !meta?.text) {
    setStatus(state, 'selectText')
    return
  }

  const now = new Date().toISOString()
  const highlight = {
    id: `hl-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
    text: meta.text,
    prefix: meta.prefix,
    suffix: meta.suffix,
    startOffset: meta.startOffset,
    note: note || '',
    color: state.selectedColor || HIGHLIGHT_COLORS[0].value,
    createdAt: now,
    updatedAt: now,
  }

  state.selectionNote = ''
  entry.highlights.push(highlight)
  entry.updatedAt = now
  state.activeHighlightId = highlight.id

  saveSoon(state)
  updateStatusItem(state)
  renderPanel(state)
  scheduleHighlightRender(state)
  hideSelectionPopover(state)
  openPluginPanel(PANEL_ID)
  setStatus(state, note ? 'addedBoth' : 'addedHighlight')
}

function deleteHighlight(state, entry, id) {
  entry.highlights = entry.highlights.filter(item => item.id !== id)
  entry.updatedAt = new Date().toISOString()
  if (state.activeHighlightId === id) state.activeHighlightId = null
  saveSoon(state)
  updateStatusItem(state)
  renderPanel(state)
  scheduleHighlightRender(state)
  setStatus(state, 'deletedHighlight')
}

function scheduleHighlightRender(state) {
  if (state.highlightTimer) window.clearTimeout(state.highlightTimer)
  state.highlightTimer = window.setTimeout(() => applyHighlights(state), 120)
}

function applyHighlights(state) {
  clearRenderedHighlights()
  const root = getReaderRoot()
  const entry = ensureDocEntry(state)
  if (!root || !entry || entry.highlights.length === 0) {
    cleanupRootClick(state)
    return
  }

  bindRootClick(state, root)

  const nodeInfos = collectTextNodeInfos(root)
  const fullText = nodeInfos.map(info => info.text).join('')
  if (!fullText) return

  const occupied = []
  const matches = []
  for (const highlight of entry.highlights) {
    const match = findBestMatch(fullText, highlight, occupied)
    if (!match) continue
    occupied.push(match)
    matches.push({ ...match, highlight })
  }

  if (matches.length === 0) return

  const segmentsByNode = new Map()
  for (const match of matches) {
    for (const info of nodeInfos) {
      if (match.end <= info.start) break
      if (match.start >= info.end) continue

      const localStart = Math.max(0, match.start - info.start)
      const localEnd = Math.min(info.text.length, match.end - info.start)
      if (localEnd <= localStart) continue

      if (!segmentsByNode.has(info.node)) segmentsByNode.set(info.node, [])
      segmentsByNode.get(info.node).push({
        start: localStart,
        end: localEnd,
        highlight: match.highlight,
        active: state.activeHighlightId === match.highlight.id,
      })
    }
  }

  for (const info of nodeInfos) {
    const segments = segmentsByNode.get(info.node)
    if (segments?.length) replaceTextNodeWithSegments(info.node, segments)
  }
}

function clearRenderedHighlights() {
  const marks = document.querySelectorAll('mark.article-notebook-highlight[data-article-notebook-highlight]')
  marks.forEach(mark => {
    const text = document.createTextNode(mark.textContent || '')
    mark.replaceWith(text)
    text.parentElement?.normalize()
  })
}

function collectTextNodeInfos(root) {
  const infos = []
  let offset = 0
  const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT, {
    acceptNode(node) {
      if (!node.nodeValue) return NodeFilter.FILTER_REJECT
      const parent = node.parentElement
      if (!parent) return NodeFilter.FILTER_REJECT
      if (parent.closest('pre, code, textarea, input, button, select, script, style, .article-notebook-popover')) {
        return NodeFilter.FILTER_REJECT
      }
      return NodeFilter.FILTER_ACCEPT
    }
  })

  let node = walker.nextNode()
  while (node) {
    const text = node.nodeValue || ''
    infos.push({ node, text, start: offset, end: offset + text.length })
    offset += text.length
    node = walker.nextNode()
  }

  return infos
}

function findBestMatch(fullText, highlight, occupied) {
  const needle = highlight.text
  if (!needle) return null

  let index = fullText.indexOf(needle)
  let best = null

  while (index !== -1) {
    const end = index + needle.length
    if (!rangesOverlap(index, end, occupied)) {
      const prefix = highlight.prefix || ''
      const suffix = highlight.suffix || ''
      const before = fullText.slice(Math.max(0, index - prefix.length), index)
      const after = fullText.slice(end, end + suffix.length)

      let score = 0
      if (prefix && before === prefix) score += prefix.length * 2
      else if (prefix && before.endsWith(prefix.slice(-Math.min(prefix.length, 24)))) score += 24
      if (suffix && after === suffix) score += suffix.length * 2
      else if (suffix && after.startsWith(suffix.slice(0, Math.min(suffix.length, 24)))) score += 24
      if (typeof highlight.startOffset === 'number') {
        score -= Math.abs(index - highlight.startOffset) / 1000
      }

      if (!best || score > best.score) best = { start: index, end, score }
    }
    index = fullText.indexOf(needle, index + Math.max(needle.length, 1))
  }

  return best ? { start: best.start, end: best.end } : null
}

function rangesOverlap(start, end, ranges) {
  return ranges.some(range => start < range.end && end > range.start)
}

function replaceTextNodeWithSegments(node, segments) {
  const text = node.nodeValue || ''
  const cleanSegments = []
  const sortedSegments = segments
    .slice()
    .sort((a, b) => a.start - b.start)

  let lastEnd = 0
  for (const segment of sortedSegments) {
    if (segment.end <= segment.start || segment.start < lastEnd) continue
    cleanSegments.push(segment)
    lastEnd = segment.end
  }

  const fragment = document.createDocumentFragment()
  let cursor = 0

  cleanSegments.forEach(segment => {
    if (segment.start > cursor) {
      fragment.append(document.createTextNode(text.slice(cursor, segment.start)))
    }

    const mark = document.createElement('mark')
    mark.className = `article-notebook-highlight${segment.active ? ' active' : ''}`
    mark.dataset.articleNotebookHighlight = segment.highlight.id
    mark.style.setProperty('--an-highlight-color', segment.highlight.color || HIGHLIGHT_COLORS[0].value)
    mark.title = highlightTitle(segment.highlight.note)
    mark.textContent = text.slice(segment.start, segment.end)
    fragment.append(mark)
    cursor = segment.end
  })

  if (cursor < text.length) {
    fragment.append(document.createTextNode(text.slice(cursor)))
  }

  node.replaceWith(fragment)
}

function bindRootClick(state, root) {
  if (state.rootClickEl === root && state.rootClickHandler) return
  cleanupRootClick(state)

  state.rootClickEl = root
  state.rootClickHandler = (event) => {
    const mark = event.target?.closest?.('mark.article-notebook-highlight[data-article-notebook-highlight]')
    if (!mark) return

    state.activeHighlightId = mark.dataset.articleNotebookHighlight
    openPluginPanel(PANEL_ID)
    renderPanel(state)
  }
  root.addEventListener('click', state.rootClickHandler)
}

function cleanupRootClick(state) {
  if (state.rootClickEl && state.rootClickHandler) {
    state.rootClickEl.removeEventListener('click', state.rootClickHandler)
  }
  state.rootClickEl = null
  state.rootClickHandler = null
}

function scrollToHighlight(state, id) {
  const selector = `mark.article-notebook-highlight[data-article-notebook-highlight="${cssEscape(id)}"]`
  const mark = document.querySelector(selector)
  if (!mark) {
    scheduleHighlightRender(state)
    setStatus(state, 'locating')
    return
  }

  state.activeHighlightId = id
  mark.scrollIntoView({ behavior: 'smooth', block: 'center' })
  document
    .querySelectorAll('mark.article-notebook-highlight.active')
    .forEach(item => item.classList.remove('active'))
  document
    .querySelectorAll(selector)
    .forEach(item => {
      item.classList.add('active', 'flash')
      window.setTimeout(() => item.classList.remove('flash'), 1300)
    })
  renderPanel(state)
}

function sendArticleNoteToAI(state, entry) {
  if (!entry.articleNote.trim()) {
    setStatus(state, 'writeFirst')
    return
  }

  const prompt = [
    language() === 'zh' ? `我正在阅读《${state.currentDoc.fileName}》。` : `I'm reading “${state.currentDoc.fileName}”.`,
    t('analyzeNotes'),
    '',
    t('notesLabel'),
    entry.articleNote.trim(),
  ].join('\n')
  sendToAI(state, prompt)
}

function sendSelectionToAI(state, note) {
  const meta = state.selectedMeta
  if (!meta?.text) {
    setStatus(state, 'selectFirst')
    return
  }

  const prompt = buildTextPrompt(state.currentDoc, {
    title: t('analyzeSelection'),
    text: meta.text,
    note,
    prefix: meta.prefix,
    suffix: meta.suffix,
  })
  sendToAI(state, prompt)
}

function sendHighlightToAI(state, highlight) {
  const prompt = buildTextPrompt(state.currentDoc, {
    title: t('analyzeHighlight'),
    text: highlight.text,
    note: highlight.note,
    prefix: highlight.prefix,
    suffix: highlight.suffix,
  })
  sendToAI(state, prompt)
}

function buildTextPrompt(doc, payload) {
  const lines = [
    payload.title,
    language() === 'zh' ? `文章：${doc?.fileName || '当前文章'}` : `Document — ${doc?.fileName || 'Current document'}`,
    '',
  ]

  if (payload.prefix || payload.suffix) {
    lines.push(t('context'))
    lines.push(clampText(`${payload.prefix || ''}${t('selectionMarker')}${payload.suffix || ''}`, MAX_PROMPT_TEXT))
    lines.push('')
  }

  lines.push(t('selectionLabel'))
  lines.push(clampText(payload.text, MAX_PROMPT_TEXT))

  if (payload.note?.trim()) {
    lines.push('', t('noteLabel'), payload.note.trim())
  }

  lines.push('', t('questions'))
  return lines.join('\n')
}

function sendToAI(state, prompt) {
  openPluginPanel(AI_PANEL_ID)
  window.dispatchEvent(new CustomEvent('hyperread:ai-assistant:send', {
    detail: {
      source: PANEL_ID,
      text: prompt,
    }
  }))
  setStatus(state, 'sent')
}

function openPluginPanel(panelId) {
  window.dispatchEvent(new CustomEvent('hyperread:open-plugin-panel', {
    detail: { panelId }
  }))
}

function updateStatusItem(state) {
  const entry = ensureDocEntry(state)
  if (!state.statusHandle) return
  if (!entry) {
    state.statusHandle.update(t('panel') + ' · —')
    return
  }

  const hasArticleNote = entry.articleNote.trim().length > 0
  const noteText = hasArticleNote ? t('hasNote') : t('noNote')
  const count = entry.highlights.length
  const highlights = language() === 'zh' ? `${count} 高亮` : `${count} ${count === 1 ? 'highlight' : 'highlights'}`
  state.statusHandle.update(`${t('panel')} · ${highlights} · ${noteText}`)
}

function setStatus(state, key) {
  state.statusKey = key
  const statusEl = state.panelEl?.querySelector('.an-status')
  if (statusEl) statusEl.textContent = t(key)

  if (state.statusTimer) window.clearTimeout(state.statusTimer)
  state.statusTimer = window.setTimeout(() => {
    state.statusKey = ''
    const nextStatusEl = state.panelEl?.querySelector('.an-status')
    if (nextStatusEl) nextStatusEl.textContent = ''
  }, 2600)
}

function getReaderRoot() {
  return (
    document.querySelector('.content-scroll article') ||
    document.querySelector('.content-scroll .prose') ||
    document.querySelector('.content-scroll')
  )
}

function clampText(text, maxLength) {
  if (!text) return ''
  return text.length > maxLength ? `${text.slice(0, maxLength)}...` : text
}

function formatDate(value) {
  if (!value) return ''
  return new Date(value).toLocaleString(language(), {
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
  })
}

function cssEscape(value) {
  if (window.CSS?.escape) return window.CSS.escape(value)
  return String(value).replace(/["\\]/g, '\\$&')
}
