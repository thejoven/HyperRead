'use client'

import React, {
  createContext,
  memo,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
} from 'react'
import ReactMarkdown from 'react-markdown'
import remarkGfm from 'remark-gfm'
import rehypeHighlight from 'rehype-highlight'
import rehypeRaw from 'rehype-raw'
import LocalImage from './LocalImage'
import { Card, CardContent } from '@/components/ui/card'
import { cn } from '@/lib/utils'
import { useT } from '@/lib/i18n'
import { createHeadingIdFactory, createHeadingSlug, scrollToHeadingById } from '@/lib/toc-utils'
import { createSearchPattern, type SearchOptions } from '@/lib/search/search-engine'
import { LinkProvider } from './LinkContext'

const remarkPlugins = [remarkGfm]
const rehypePlugins = [rehypeHighlight, rehypeRaw]

interface MarkdownContentProps {
  content: string
  fontSize?: number
  className?: string
  filePath?: string
  onFileNavigation?: (targetPath: string, currentPath?: string) => void
  searchQuery?: string
  searchOptions?: SearchOptions
}

interface MarkdownRendererContextValue {
  fontSize: number
  filePath?: string
  onFileNavigation?: MarkdownContentProps['onFileNavigation']
  searchPattern: RegExp | null
  scrollToAnchor: (hash: string) => boolean
}

const MarkdownRendererContext = createContext<MarkdownRendererContextValue | null>(null)
const HeadingIdContext = createContext<((children: React.ReactNode | string) => string) | null>(null)

function useMarkdownRenderer() {
  const context = useContext(MarkdownRendererContext)
  if (!context) throw new Error('Markdown renderer context is missing')
  return context
}

function HeadingIdProvider({ children }: { children: React.ReactNode }) {
  const createHeadingId = useMemo(() => {
    const factory = createHeadingIdFactory()
    return (node: React.ReactNode | string) => factory(extractPlainText(node))
  }, [])

  return <HeadingIdContext.Provider value={createHeadingId}>{children}</HeadingIdContext.Provider>
}

function highlightSearchText(text: string, regex: RegExp): React.ReactNode {
  const parts: React.ReactNode[] = []
  let lastIndex = 0
  let match: RegExpExecArray | null
  regex.lastIndex = 0

  while ((match = regex.exec(text)) !== null) {
    if (match.index > lastIndex) parts.push(text.substring(lastIndex, match.index))

    parts.push(
      <mark key={`${match.index}-${match[0]}`} className="bg-yellow-200/80 dark:bg-yellow-500/20 text-foreground px-0.5 rounded">
        {match[0]}
      </mark>
    )

    lastIndex = match.index + match[0].length
    if (match.index === regex.lastIndex) regex.lastIndex++
  }

  if (lastIndex < text.length) parts.push(text.substring(lastIndex))
  return parts.length > 0 ? <>{parts}</> : text
}

function processChildren(children: React.ReactNode, searchPattern: RegExp | null): React.ReactNode {
  if (!searchPattern) return children
  if (typeof children === 'string') return highlightSearchText(children, searchPattern)

  if (Array.isArray(children)) {
    return children.map((child, index) => {
      if (typeof child === 'string') {
        return <span key={index}>{highlightSearchText(child, searchPattern)}</span>
      }
      return child
    })
  }

  return children
}

function extractPlainText(node: React.ReactNode): string {
  if (typeof node === 'string') return node
  if (typeof node === 'number') return String(node)
  if (Array.isArray(node)) return node.map(extractPlainText).join('')
  if (React.isValidElement<{ children?: React.ReactNode }>(node)) {
    return extractPlainText(node.props.children)
  }
  return ''
}

interface MarkdownHeadingProps {
  level: 1 | 2 | 3 | 4 | 5 | 6
  baseSize: number
  className: string
  children?: React.ReactNode
}

function MarkdownHeading({ level, baseSize, className, children }: MarkdownHeadingProps) {
  const { fontSize, searchPattern } = useMarkdownRenderer()
  const createHeadingId = useContext(HeadingIdContext)
  const idRef = useRef<string | null>(null)
  if (!createHeadingId) throw new Error('Heading ID context is missing')
  if (idRef.current === null) idRef.current = createHeadingId(children ?? '')

  return React.createElement(
    `h${level}`,
    {
      id: idRef.current,
      className,
      style: { fontSize: `${Math.round(baseSize * fontSize / 16)}px` },
    },
    processChildren(children, searchPattern)
  )
}

const headingStyles = {
  h1: 'font-bold text-foreground mb-8 pb-4 border-b-2 border-border scroll-mt-20 break-words',
  h2: 'font-semibold text-foreground mt-10 mb-6 pb-3 border-b border-border scroll-mt-20 break-words',
  h3: 'font-semibold text-foreground mt-8 mb-4 scroll-mt-20 break-words',
  h4: 'font-semibold text-foreground mt-6 mb-3 scroll-mt-20 break-words',
  h5: 'font-semibold text-foreground mt-5 mb-2 scroll-mt-20 break-words',
  h6: 'font-semibold text-foreground mt-4 mb-2 scroll-mt-20 break-words',
} as const

function H1({ children }: { children?: React.ReactNode }) {
  return <MarkdownHeading level={1} baseSize={36} className={headingStyles.h1}>{children}</MarkdownHeading>
}
function H2({ children }: { children?: React.ReactNode }) {
  return <MarkdownHeading level={2} baseSize={28} className={headingStyles.h2}>{children}</MarkdownHeading>
}
function H3({ children }: { children?: React.ReactNode }) {
  return <MarkdownHeading level={3} baseSize={24} className={headingStyles.h3}>{children}</MarkdownHeading>
}
function H4({ children }: { children?: React.ReactNode }) {
  return <MarkdownHeading level={4} baseSize={20} className={headingStyles.h4}>{children}</MarkdownHeading>
}
function H5({ children }: { children?: React.ReactNode }) {
  return <MarkdownHeading level={5} baseSize={18} className={headingStyles.h5}>{children}</MarkdownHeading>
}
function H6({ children }: { children?: React.ReactNode }) {
  return <MarkdownHeading level={6} baseSize={16} className={headingStyles.h6}>{children}</MarkdownHeading>
}

function Paragraph({ children }: { children?: React.ReactNode }) {
  const { searchPattern } = useMarkdownRenderer()
  return (
    <p className="text-muted-foreground leading-7 mb-6 break-words overflow-wrap-anywhere">
      {processChildren(children, searchPattern)}
    </p>
  )
}

function ListItem({ children }: { children?: React.ReactNode }) {
  const { searchPattern } = useMarkdownRenderer()
  return <li className="text-muted-foreground leading-6 break-words">{processChildren(children, searchPattern)}</li>
}

function Blockquote({ children }: { children?: React.ReactNode }) {
  const { searchPattern } = useMarkdownRenderer()
  return (
    <Card className="my-6 border-l border-l-primary border-t-0 border-r-0 border-b-0 rounded-l-none bg-muted/20">
      <CardContent className="p-6 py-4">
        <div className="text-muted-foreground italic break-words overflow-wrap-anywhere">
          {processChildren(children, searchPattern)}
        </div>
      </CardContent>
    </Card>
  )
}

// Resolve the renderer separately from the document's Suspense boundary so
// the chart can appear as soon as its local dependencies are ready.
function MermaidBlock({ chart }: { chart: string }) {
  const t = useT()
  const [diagram, setDiagram] = useState<React.ReactElement | null>(null)
  useEffect(() => {
    let active = true
    import('./MermaidDiagram').then(async ({ loadMermaidDiagram }) => {
      if (!active) return
      const element = await loadMermaidDiagram({ chart })
      if (active) setDiagram(element)
    }).catch(() => {
      if (active) setDiagram(<pre>{chart}</pre>)
    })
    return () => { active = false }
  }, [chart])

  return diagram ?? <div className="flex items-center justify-center p-4 text-muted-foreground">{t('mermaid.loading')}</div>
}

function Code({ className, children, ...props }: any) {
  const { searchPattern } = useMarkdownRenderer()
  const inline = !className
  const match = /language-(\w+)/.exec(className || '')
  const language = match ? match[1] : ''

  if (!inline && (language === 'mermaid' || language === 'mmd')) {
    const codeString = String(children).replace(/\n$/, '')
    return <MermaidBlock key={codeString} chart={codeString} />
  }

  return !inline && match ? (
    <Card className="my-6 overflow-hidden">
      <CardContent className="p-0">
        <div className="bg-muted px-4 py-2 border-b border-border">
          <span className="text-xs font-mono text-muted-foreground uppercase">{language}</span>
        </div>
        <pre className="bg-card text-card-foreground p-6 overflow-x-auto text-sm whitespace-pre-wrap break-all">
          <code className={cn(className, 'break-all whitespace-pre-wrap')} {...props}>{children}</code>
        </pre>
      </CardContent>
    </Card>
  ) : (
    <code className="bg-muted text-muted-foreground px-2 py-1 rounded text-sm font-mono break-all whitespace-pre-wrap" {...props}>
      {processChildren(children, searchPattern)}
    </code>
  )
}

function TableHeader({ children }: { children?: React.ReactNode }) {
  const { searchPattern } = useMarkdownRenderer()
  return (
    <th className="px-6 py-4 text-left text-sm font-semibold text-foreground bg-muted break-words min-w-0">
      {processChildren(children, searchPattern)}
    </th>
  )
}

function TableCell({ children }: { children?: React.ReactNode }) {
  const { searchPattern } = useMarkdownRenderer()
  return (
    <td className="px-6 py-4 text-sm text-muted-foreground break-words min-w-0">
      {processChildren(children, searchPattern)}
    </td>
  )
}

function Anchor({ href, children }: { href?: string; children?: React.ReactNode }) {
  const t = useT()
  const { filePath, onFileNavigation, scrollToAnchor } = useMarkdownRenderer()
  if (!href) return <span>{children}</span>

  const isExternal = href.startsWith('http') || href.startsWith('//')
  const isAnchor = href.startsWith('#')

  if (isExternal) {
    return (
      <LinkProvider value={true}>
        <a
          href={href}
          className="text-primary hover:text-foreground underline font-medium hover:no-underline transition-colors break-all"
          onClick={(event) => {
            event.preventDefault()
            event.stopPropagation()
            if (window.electronAPI?.openExternal) {
              try {
                window.electronAPI.openExternal(href)
              } catch (error) {
                console.error('Failed to open external link:', error)
              }
            } else {
              window.open(href, '_blank', 'noopener,noreferrer')
            }
          }}
        >
          {children}
        </a>
      </LinkProvider>
    )
  }

  if (isAnchor) {
    return (
      <a
        href={href}
        className="text-primary hover:text-foreground underline font-medium hover:no-underline transition-colors break-all"
        onClick={(event) => {
          event.preventDefault()
          try {
            scrollToAnchor(href)
          } catch (error) {
            console.warn('Failed to navigate to anchor:', href, error)
          }
        }}
      >
        {children}
      </a>
    )
  }

  const isLocalFile = (
    href.endsWith('.md') ||
    href.endsWith('.markdown') ||
    href.endsWith('.txt') ||
    href.includes('.md#') ||
    href.includes('.markdown#')
  )

  if (isLocalFile && onFileNavigation) {
    return (
      <a
        href={href}
        className="text-primary hover:text-foreground underline font-medium hover:no-underline transition-colors cursor-pointer break-all"
        onClick={(event) => {
          event.preventDefault()
          event.stopPropagation()
          const [rawTargetPath, anchor] = href.split('#')
          let targetPath: string
          try {
            targetPath = decodeURIComponent(rawTargetPath)
          } catch {
            targetPath = rawTargetPath
          }

          onFileNavigation(targetPath, filePath)
          if (anchor) setTimeout(() => scrollToAnchor(anchor), 100)
        }}
        title={t('viewers.openFile', { path: href })}
      >
        {children}
      </a>
    )
  }

  return (
    <span className="text-muted-foreground underline cursor-not-allowed" title={t('viewers.unavailableLink')}>
      {children}
    </span>
  )
}

function Strong({ children }: { children?: React.ReactNode }) {
  const { searchPattern } = useMarkdownRenderer()
  return <strong className="font-bold text-foreground">{processChildren(children, searchPattern)}</strong>
}

function Emphasis({ children }: { children?: React.ReactNode }) {
  const { searchPattern } = useMarkdownRenderer()
  return <em className="italic text-muted-foreground">{processChildren(children, searchPattern)}</em>
}

function Image({ src, alt, title, ...props }: any) {
  const { filePath } = useMarkdownRenderer()
  if (!src) return null
  return <LocalImage src={src} alt={alt} title={title} markdownFilePath={filePath} {...props} />
}

// Stable component identities prevent images, diagrams and their internal
// state from being remounted whenever search or typography settings change.
const markdownComponents = {
  h1: H1,
  h2: H2,
  h3: H3,
  h4: H4,
  h5: H5,
  h6: H6,
  p: Paragraph,
  ul: ({ children }: { children?: React.ReactNode }) => <ul className="list-disc pl-6 mb-6 space-y-2 text-muted-foreground">{children}</ul>,
  ol: ({ children }: { children?: React.ReactNode }) => <ol className="list-decimal pl-6 mb-6 space-y-2 text-muted-foreground">{children}</ol>,
  li: ListItem,
  blockquote: Blockquote,
  code: Code,
  table: ({ children }: { children?: React.ReactNode }) => (
    <Card className="my-6 overflow-hidden"><CardContent className="p-0"><div className="overflow-x-auto"><table className="w-full">{children}</table></div></CardContent></Card>
  ),
  thead: ({ children }: { children?: React.ReactNode }) => <thead className="bg-muted">{children}</thead>,
  tbody: ({ children }: { children?: React.ReactNode }) => <tbody className="bg-card divide-y divide-border">{children}</tbody>,
  tr: ({ children }: { children?: React.ReactNode }) => <tr className="hover:bg-muted/50 transition-colors">{children}</tr>,
  th: TableHeader,
  td: TableCell,
  a: Anchor,
  strong: Strong,
  em: Emphasis,
  hr: () => <hr className="my-8 border-t border-border" />,
  img: Image,
}

function MarkdownContent({
  content,
  fontSize = 16,
  className = '',
  filePath,
  onFileNavigation,
  searchQuery,
  searchOptions,
}: MarkdownContentProps) {
  const articleRef = useRef<HTMLElement>(null)

  const scrollToAnchor = useCallback((hash: string): boolean => {
    const article = articleRef.current
    if (!article) return false

    const decodedHash = decodeURIComponent(hash)
    const rawId = decodedHash.startsWith('#') ? decodedHash.slice(1) : decodedHash
    return (
      scrollToHeadingById(rawId, article) ||
      scrollToHeadingById(createHeadingSlug(rawId), article)
    )
  }, [])

  useEffect(() => {
    const handleAnchorClick = (event: MouseEvent) => {
      if (event.defaultPrevented) return
      const target = event.target as HTMLElement
      const anchor = target.closest('a')

      if (anchor?.href) {
        const url = new URL(anchor.href)
        const hash = url.hash
        if (hash && url.origin === window.location.origin) {
          event.preventDefault()
          try {
            scrollToAnchor(hash)
          } catch (error) {
            console.warn('Failed to navigate to anchor:', hash, error)
          }
        }
      }
    }

    const article = articleRef.current
    article?.addEventListener('click', handleAnchorClick)
    return () => article?.removeEventListener('click', handleAnchorClick)
  }, [scrollToAnchor])

  useEffect(() => {
    const article = articleRef.current
    if (!article) return
    const scrollContainer = article.closest('.content-scroll') ||
      article.closest('[class*="overflow-y-auto"]') ||
      document.documentElement

    if (scrollContainer === document.documentElement) window.scrollTo({ top: 0 })
    else scrollContainer.scrollTo({ top: 0 })
  }, [content])

  // Heading IDs reset inside a content-keyed provider while this outer
  // article stays mounted for cross-file anchor navigation.
  const caseSensitive = searchOptions?.caseSensitive
  const useRegex = searchOptions?.useRegex
  const wholeWord = searchOptions?.wholeWord
  const searchPattern = useMemo(() => {
    if (
      !searchQuery?.trim() ||
      caseSensitive === undefined ||
      useRegex === undefined ||
      wholeWord === undefined
    ) return null

    return createSearchPattern(searchQuery, { caseSensitive, useRegex, wholeWord })
  }, [searchQuery, caseSensitive, useRegex, wholeWord])

  const rendererContext = useMemo<MarkdownRendererContextValue>(() => ({
    fontSize,
    filePath,
    onFileNavigation,
    searchPattern,
    scrollToAnchor,
  }), [fontSize, filePath, onFileNavigation, searchPattern, scrollToAnchor])

  // ReactMarkdown parses and runs its complete plugin pipeline during render.
  // Reuse that work until the actual document changes; context consumers still
  // receive new highlighting and font settings without reparsing the source.
  const renderedMarkdown = useMemo(() => (
    <ReactMarkdown
      remarkPlugins={remarkPlugins}
      rehypePlugins={rehypePlugins}
      components={markdownComponents}
    >
      {content}
    </ReactMarkdown>
  ), [content])

  return (
    <div className="relative">
      <article
        ref={articleRef}
        className={cn(
          'prose prose-lg max-w-none',
          'break-words overflow-wrap-anywhere',
          'min-w-0 w-full overflow-x-hidden',
          className
        )}
        style={{ fontSize: `${fontSize}px` }}
      >
        <MarkdownRendererContext.Provider value={rendererContext}>
          <HeadingIdProvider key={content}>{renderedMarkdown}</HeadingIdProvider>
        </MarkdownRendererContext.Provider>
      </article>
    </div>
  )
}

export default memo(MarkdownContent)
