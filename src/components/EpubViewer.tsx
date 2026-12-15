'use client'

import { useEffect, useLayoutEffect, useRef, useState, useCallback } from 'react'
import ePub, { type Book, type Location, type Rendition } from 'epubjs'
import { Button } from '@/components/ui/button'
import { ChevronLeft, ChevronRight, BookOpen } from 'lucide-react'
import { useShortcuts } from '@/contexts/ShortcutContext'
import { useTranslation, type Translations } from '@/lib/i18n'
import { epubReadingProgress, type ReadingProgress } from '@/lib/epub-reading-progress'
import type { ContentWidth } from '@/hooks/use-settings'
import { isEditableShortcutTarget, keyboardEventMatchesAnyShortcut } from '@/lib/shortcut-matcher'
import ResumeReadingDialog from './ResumeReadingDialog'

interface EpubViewerProps {
  data: string  // EPUB file path, blob URL or base64
  fileName: string
  filePath: string
  className?: string
  fontSize?: number
  contentWidth?: ContentWidth
}

type EpubError = { key: keyof Translations['epub']['errors']; detail?: string }

async function readEpubData(data: string, signal: AbortSignal): Promise<ArrayBuffer | null> {
  if (data.startsWith('blob:') || data.startsWith('/') || /^[A-Z]:\\/i.test(data)) {
    const url = data.startsWith('blob:') ? data : `file://${data.replace(/\\/g, '/')}`
    const response = await fetch(url, { signal })
    if (!response.ok) throw new Error(response.statusText || String(response.status))
    return response.arrayBuffer()
  }

  try {
    if ('fromBase64' in Uint8Array && typeof Uint8Array.fromBase64 === 'function') {
      const bytes: Uint8Array<ArrayBuffer> = Uint8Array.fromBase64(data)
      return bytes.buffer
    }
    // Older Chromium versions lack fromBase64. Avoid Array.from's per-byte callback.
    const binary = atob(data)
    const bytes = new Uint8Array(binary.length)
    for (let i = 0; i < binary.length; i++) bytes[i] = binary.charCodeAt(i)
    return bytes.buffer
  } catch {
    try {
      const response = await fetch(data, { signal })
      return await response.arrayBuffer()
    } catch {
      return null
    }
  }
}

const layouts = {
  narrow: { maxWidth: '672px', padding: '2rem 3rem' },
  medium: { maxWidth: '896px', padding: '2rem 2.5rem' },
  wide: { maxWidth: '1152px', padding: '2rem 2rem' },
  full: { maxWidth: '100%', padding: '2rem 2rem' },
}

function getThemeConfig(fontSize: number, padding: string) {
  return {
    body: {
      'font-family': '-apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, "Helvetica Neue", Arial, sans-serif !important',
      'font-size': `${fontSize}px !important`,
      'line-height': '1.7 !important',
      'color': 'var(--foreground) !important',
      'background': 'var(--background) !important',
      'padding': `${padding} !important`,
      'text-align': 'justify !important',
      'hyphens': 'auto !important',
      'word-spacing': '0.05em !important'
    },
    'p': {
      'margin': '0 0 1.2em 0 !important',
      'text-indent': '1.5em !important'
    },
    'h1, h2, h3, h4, h5, h6': {
      'margin': '1.5em 0 0.8em 0 !important',
      'line-height': '1.3 !important',
      'font-weight': '600 !important'
    },
    'h1': {
      'font-size': '1.8em !important'
    },
    'h2': {
      'font-size': '1.5em !important'
    },
    'h3': {
      'font-size': '1.3em !important'
    },
    'img': {
      'max-width': '100% !important',
      'height': 'auto !important',
      'margin': '1em auto !important',
      'display': 'block !important'
    },
    'blockquote': {
      'margin': '1em 2em !important',
      'padding-left': '1em !important',
      'border-left': '3px solid var(--border) !important',
      'font-style': 'italic !important'
    }
  }
}

export default function EpubViewer({ data, fileName, filePath, className, fontSize = 16, contentWidth = 'medium' }: EpubViewerProps) {
  const { epub, shortcuts: { space } } = useTranslation().translations
  const viewerRef = useRef<HTMLDivElement>(null)
  const renditionRef = useRef<Rendition | null>(null)
  const layout = layouts[contentWidth] ?? layouts.medium
  const themeRef = useRef({ fontSize, layout })
  const [isLoading, setIsLoading] = useState(true)
  const [error, setError] = useState<EpubError | null>(null)
  const [currentPage, setCurrentPage] = useState(1)
  const [totalPages, setTotalPages] = useState(0)
  const [isResizing, setIsResizing] = useState(false)
  const [savedProgress, setSavedProgress] = useState<ReadingProgress | null>(null)
  const showResumeDialogRef = useRef(false)

  // Keep iframe events from overwriting the saved position while the dialog is open.
  const updateResumeDialog = useCallback((progress: ReadingProgress | null) => {
    showResumeDialogRef.current = !!progress
    setSavedProgress(progress)
  }, [])

  // Disconnect epub.js observers before React removes their iframe.
  useLayoutEffect(() => {
    const container = viewerRef.current
    setIsResizing(false)
    setTotalPages(0)
    updateResumeDialog(null)
    if (!data || !container) {
      setError({ key: !data ? 'emptyPath' : 'noContainer' })
      setIsLoading(false)
      return
    }

    const controller = new AbortController()
    const { signal } = controller
    let book: Book | undefined
    setIsLoading(true)
    setError(null)

    const loadEpub = async () => {
      try {
        const epubData = await readEpubData(data, signal)
        if (signal.aborted) return
        if (!epubData) {
          setError({ key: 'unreadable' })
          setIsLoading(false)
          return
        }

        book = ePub(epubData)
        await book.ready
        if (signal.aborted) return

        const newRendition = book.renderTo(container, {
          width: '100%',
          height: '100%',
          spread: 'none',
          flow: 'paginated',
          snap: true,
          manager: 'default',
          allowScriptedContent: true
        })
        renditionRef.current = newRendition
        const theme = themeRef.current
        newRendition.themes.default(getThemeConfig(theme.fontSize, theme.layout.padding))
        await newRendition.display()
        if (signal.aborted) return

        // epub.js appends character-based locations. They are independent of layout.
        const locations = await book.locations.generate(1600)
        if (signal.aborted) return

        const lastLocation = locations.length - 1
        const progress = epubReadingProgress.getProgress(filePath)
        if (progress?.cfi) updateResumeDialog(progress)
        setIsLoading(false)

        newRendition.on('relocated', ({ start }: Location) => {
          if (signal.aborted) return
          if (lastLocation <= 0) {
            setCurrentPage(start.displayed.page || 1)
            setTotalPages(start.displayed.total || 1)
            return
          }

          // Rendition.located() already looked up the CFI's index.
          const page = start.location || 1
          setCurrentPage(page)
          setTotalPages(lastLocation)
          if (!showResumeDialogRef.current && start.cfi) {
            epubReadingProgress.saveProgress(filePath, fileName, start.cfi, page, lastLocation)
          }
        })

        // Add keyboard event listener to iframe content
        newRendition.on('keydown', (e: KeyboardEvent) => {
          // Skip if resume dialog is showing
          if (signal.aborted || showResumeDialogRef.current) return

          const key = e.key
          const noModifiers = !e.shiftKey && !e.ctrlKey && !e.metaKey && !e.altKey

          // Previous page
          if ((key === 'ArrowLeft' || key === 'PageUp' || key === 'k') && noModifiers) {
            newRendition.prev()
            return
          }

          // Next page
          if ((key === 'ArrowRight' || key === 'PageDown' || key === 'j' || key === ' ') && noModifiers) {
            newRendition.next()
            return
          }

          // Previous page with Shift+Space
          if (key === ' ' && e.shiftKey && !e.ctrlKey && !e.metaKey && !e.altKey) {
            newRendition.prev()
            return
          }

          // First page
          if (key === 'Home' && noModifiers) {
            newRendition.display(0)
            return
          }

          // Last page
          if (key === 'End' && noModifiers) {
            newRendition.display(newRendition.book.spine.last().href)
          }
        })
      } catch (err) {
        if (signal.aborted) return
        setError({ key: 'failed', detail: err instanceof Error ? err.message : String(err) })
        setIsLoading(false)
      }
    }

    // Keep decoding out of the synchronous layout effect.
    const loadTimer = setTimeout(loadEpub, 0)

    return () => {
      clearTimeout(loadTimer)
      controller.abort()
      renditionRef.current = null
      try {
        // Book.destroy() also tears down its rendition.
        book?.destroy()
      } catch {
        // A partially loaded book may already have released its resources.
      }
    }
  }, [data, fileName, filePath, updateResumeDialog])

  useEffect(() => {
    themeRef.current = { fontSize, layout }
    const rendition = renditionRef.current
    if (!rendition) return

    const currentCfi = rendition.location?.start.cfi
    rendition.themes.default(getThemeConfig(fontSize, layout.padding))
    if (!currentCfi) return

    setIsResizing(true)
    let cancelled = false
    const timer = setTimeout(async () => {
      if (renditionRef.current !== rendition) return
      try {
        // epub.js accepts omitted dimensions to preserve the percentage-based size.
        const responsive: { resize(width?: number, height?: number): void } = rendition
        responsive.resize()
        await rendition.display(currentCfi)
      } catch {
        // The current chapter can change while a layout update is pending.
      } finally {
        if (!cancelled && renditionRef.current === rendition) setIsResizing(false)
      }
    }, 150)

    return () => {
      cancelled = true
      clearTimeout(timer)
    }
  }, [fontSize, layout])

  const goToPrev = () => renditionRef.current?.prev().catch(() => {})
  const goToNext = () => renditionRef.current?.next().catch(() => {})

  // Get shortcuts from context
  const { shortcuts } = useShortcuts()

  // Check if event matches any of the shortcut's keys
  const matchesShortcut = useCallback((e: KeyboardEvent, shortcutId: string): boolean => {
    const shortcut = shortcuts.find(s => s.id === shortcutId)
    if (!shortcut || !shortcut.enabled) return false
    return keyboardEventMatchesAnyShortcut(e, shortcut.keys)
  }, [shortcuts])

  // Keyboard navigation with configurable shortcuts
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      const rendition = renditionRef.current
      if (!rendition || showResumeDialogRef.current || isEditableShortcutTarget(e.target)) return

      // Previous page shortcuts
      if (
        matchesShortcut(e, 'reading-prev-page') ||
        matchesShortcut(e, 'reading-prev-page-vim') ||
        matchesShortcut(e, 'reading-prev-page-space')
      ) {
        e.preventDefault()
        rendition.prev()
        return
      }

      // Next page shortcuts
      if (
        matchesShortcut(e, 'reading-next-page') ||
        matchesShortcut(e, 'reading-next-page-vim') ||
        matchesShortcut(e, 'reading-next-page-space')
      ) {
        e.preventDefault()
        rendition.next()
        return
      }

      // First page
      if (matchesShortcut(e, 'reading-first-page')) {
        e.preventDefault()
        rendition.display(0)
        return
      }

      // Last page
      if (matchesShortcut(e, 'reading-last-page')) {
        e.preventDefault()
        rendition.display(rendition.book.spine.last().href)
      }
    }

    // Add event listener with passive: false to allow preventDefault
    window.addEventListener('keydown', handleKeyDown, { passive: false })
    return () => window.removeEventListener('keydown', handleKeyDown)
  }, [matchesShortcut])

  // Handle resume reading - jump to saved position
  const handleResumeReading = async () => {
    const rendition = renditionRef.current
    if (rendition && savedProgress) {
      try {
        await rendition.display(savedProgress.cfi)
      } catch {
        // ignore navigation errors
      }
    }
    if (renditionRef.current === rendition) updateResumeDialog(null)
  }

  return (
    <div className={`flex flex-col h-full ${className}`}>
      {/* Navigation bar */}
      <div className="flex items-center justify-between px-4 py-2 border-b border-border bg-background/95 backdrop-blur-sm sticky top-0 z-10">
        <Button
          variant="ghost"
          size="sm"
          onClick={goToPrev}
          className="size-7 p-0"
          title={`${epub.previousPage} (← / PageUp / K / Shift+${space})`}
          disabled={isLoading || !!error}
        >
          <ChevronLeft className="size-4" />
        </Button>

        <div className="flex items-center gap-2">
          <span className="text-xs text-muted-foreground truncate max-w-[200px]" title={fileName}>
            {fileName}
          </span>
          {totalPages > 0 && !isLoading && !error && (
            <span className="text-xs text-muted-foreground">
              ({currentPage}/{totalPages})
            </span>
          )}
        </div>

        <Button
          variant="ghost"
          size="sm"
          onClick={goToNext}
          className="size-7 p-0"
          title={`${epub.nextPage} (→ / PageDown / J / ${space})`}
          disabled={isLoading || !!error}
        >
          <ChevronRight className="size-4" />
        </Button>
      </div>

      {/* EPUB content container - always rendered */}
      <div className="flex-1 relative overflow-hidden flex justify-center">
        <div
          ref={viewerRef}
          className="h-full overflow-hidden"
          style={{
            position: 'relative',
            background: 'var(--background)',
            display: 'flex',
            justifyContent: 'center',
            alignItems: 'center',
            width: '100%',
            maxWidth: layout.maxWidth
          }}
        />

        {/* Loading overlay */}
        {isLoading && (
          <div className="absolute inset-0 flex items-center justify-center bg-background/95 z-50">
            <div className="text-center p-8 max-w-md">
              <div className="inline-block animate-spin rounded-full size-8 border-b-2 border-primary mb-4"></div>
              <div className="text-muted-foreground text-sm mb-2">{epub.loading}</div>
              <div className="text-xs text-muted-foreground mb-3">
                <BookOpen className="inline size-4 mr-1" />
                {fileName}
              </div>
              <div className="text-xs text-muted-foreground/70 italic">
                {epub.paginating}
              </div>
            </div>
          </div>
        )}

        {/* Resizing overlay */}
        {isResizing && !isLoading && (
          <div className="absolute inset-0 flex items-center justify-center bg-background/80 z-40">
            <div className="text-center p-6">
              <div className="inline-block animate-spin rounded-full size-6 border-b-2 border-primary mb-3"></div>
              <div className="text-muted-foreground text-sm">{epub.adjusting}</div>
            </div>
          </div>
        )}

        {/* Error overlay */}
        {error && (
          <div className="absolute inset-0 flex items-center justify-center bg-background/95 z-50">
            <div className="text-center p-8 max-w-2xl">
              <div className="text-red-500 text-lg mb-2">{epub.errorTitle}</div>
              <div className="text-muted-foreground text-sm mb-4">{epub.errors[error.key]} {error.detail}</div>
              <div className="text-xs text-muted-foreground mb-4">
                <div>{epub.fileName} {fileName}</div>
                <div>{epub.filePath} {filePath}</div>
              </div>
              <Button onClick={() => window.location.reload()} className="mt-4">
                {epub.reload}
              </Button>
            </div>
          </div>
        )}
      </div>

      {/* Resume Reading Dialog */}
      <ResumeReadingDialog
        isOpen={!!savedProgress}
        onResume={handleResumeReading}
        onStartOver={() => updateResumeDialog(null)}
        progress={savedProgress}
      />
    </div>
  )
}
