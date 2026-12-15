/**
 * Search Engine for Full-Text Search in Markdown Documents
 * Supports regex patterns, case-sensitive/insensitive search, and whole word matching
 */

export interface SearchOptions {
  caseSensitive: boolean
  useRegex: boolean
  wholeWord: boolean
}

export interface SearchMatch {
  lineNumber: number
  lineContent: string
  matchStart: number
  matchEnd: number
  beforeContext: string
  afterContext: string
}

export interface SearchResult {
  matches: SearchMatch[]
  searchTime: number
}

export interface DebouncedFunction<T extends (...args: any[]) => any> {
  (...args: Parameters<T>): void
  cancel: () => void
}

/** Debounce calls and allow stale work to be cancelled on unmount. */
export function debounce<T extends (...args: any[]) => any>(
  func: T,
  wait: number
): DebouncedFunction<T> {
  let timeout: ReturnType<typeof setTimeout> | null = null

  const executedFunction = (...args: Parameters<T>) => {
    if (timeout) clearTimeout(timeout)
    timeout = setTimeout(() => {
      timeout = null
      func(...args)
    }, wait)
  }

  executedFunction.cancel = () => {
    if (timeout) clearTimeout(timeout)
    timeout = null
  }

  return executedFunction
}

function escapeRegex(str: string): string {
  return str.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')
}

/** Compile a query once and reuse it for every line or rendered text node. */
export function createSearchPattern(query: string, options: SearchOptions): RegExp | null {
  if (!query) return null

  try {
    let pattern = options.useRegex ? query : escapeRegex(query)
    if (options.wholeWord) pattern = `\\b${pattern}\\b`
    return new RegExp(pattern, options.caseSensitive ? 'g' : 'gi')
  } catch {
    return null
  }
}

function findLineEnd(content: string, start: number): number {
  const newline = content.indexOf('\n', start)
  return newline < 0 ? content.length : newline
}

function makeMatch(line: string, lineNumber: number, matchStart: number, matchEnd: number): SearchMatch {
  let beforeContext = ''
  let afterContext = ''
  // Only long lines show the preview. Slice directly to its final bounds.
  if (line.length > 100) {
    const contextLength = 40
    beforeContext = matchStart > contextLength
      ? '...' + line.slice(matchStart - contextLength + 3, matchStart)
      : line.slice(0, matchStart)
    afterContext = line.length - matchEnd > contextLength
      ? line.slice(matchEnd, matchEnd + contextLength)
      : line.slice(matchEnd, -3) + '...'
  }
  return { lineNumber, lineContent: line, matchStart, matchEnd, beforeContext, afterContext }
}

/** Return line-local matches without splitting the entire document into strings. */
export function searchInContent(
  content: string,
  query: string,
  options: SearchOptions
): SearchResult {
  const startTime = performance.now()
  const pattern = createSearchPattern(query, options)

  if (!pattern || (!options.useRegex && query.includes('\n'))) {
    return { matches: [], searchTime: performance.now() - startTime }
  }

  const matches: SearchMatch[] = []
  let match: RegExpExecArray | null
  let lineStart = 0

  if (options.useRegex) {
    // Anchors and lookarounds must still evaluate each line independently.
    for (let lineNumber = 1; lineStart <= content.length; lineNumber++) {
      const lineEnd = findLineEnd(content, lineStart)
      const line = content.slice(lineStart, lineEnd)
      while ((match = pattern.exec(line)) !== null) {
        matches.push(makeMatch(line, lineNumber, match.index, pattern.lastIndex))
        if (match.index === pattern.lastIndex) pattern.lastIndex++
      }
      lineStart = lineEnd + 1
    }
  } else {
    // Literals cannot cross a newline. Only materialize lines with hits.
    let lineNumber = 0
    let lineEnd = -1
    let line = ''
    while ((match = pattern.exec(content)) !== null) {
      if (match.index > lineEnd) {
        do {
          lineNumber++
          lineStart = lineEnd + 1
          lineEnd = findLineEnd(content, lineStart)
        } while (match.index > lineEnd)
        line = content.slice(lineStart, lineEnd)
      }
      matches.push(makeMatch(line, lineNumber, match.index - lineStart, pattern.lastIndex - lineStart))
    }
  }

  return { matches, searchTime: performance.now() - startTime }
}
