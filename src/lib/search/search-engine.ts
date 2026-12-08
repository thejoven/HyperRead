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

function getContext(line: string, matchStart: number, matchEnd: number, contextLength = 40) {
  const before = line.substring(Math.max(0, matchStart - contextLength), matchStart)
  const after = line.substring(matchEnd, Math.min(line.length, matchEnd + contextLength))

  return {
    before: before.length < matchStart ? '...' + before.substring(3) : before,
    after: after.length < line.length - matchEnd ? after : after.substring(0, after.length - 3) + '...'
  }
}

const EMPTY_CONTEXT = { before: '', after: '' }

/** Search through markdown content one line at a time. */
export function searchInContent(
  content: string,
  query: string,
  options: SearchOptions
): SearchResult {
  const startTime = performance.now()
  const pattern = createSearchPattern(query, options)

  if (!pattern) {
    return { matches: [], searchTime: performance.now() - startTime }
  }

  const lines = content.split('\n')
  const matches: SearchMatch[] = []

  for (let index = 0; index < lines.length; index++) {
    const line = lines[index]
    pattern.lastIndex = 0

    let match: RegExpExecArray | null
    while ((match = pattern.exec(line)) !== null) {
      const matchStart = match.index
      const matchEnd = match.index + match[0].length
      // The preview only renders context for long lines. Avoid two substrings
      // and an object allocation for every match in ordinary short lines.
      const context = line.length > 100
        ? getContext(line, matchStart, matchEnd)
        : EMPTY_CONTEXT

      matches.push({
        lineNumber: index + 1,
        lineContent: line,
        matchStart,
        matchEnd,
        beforeContext: context.before,
        afterContext: context.after,
      })

      if (match.index === pattern.lastIndex) pattern.lastIndex++
    }
  }

  return { matches, searchTime: performance.now() - startTime }
}
