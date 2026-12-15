'use client'

import { useState, useEffect, useCallback, useRef, useMemo } from 'react'
import { Card, CardContent } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Button } from '@/components/ui/button'
import { X, Search, ChevronDown, ChevronUp, Type, Regex, FileSearch } from 'lucide-react'
import { searchInContent, debounce, SearchOptions, SearchMatch } from '@/lib/search/search-engine'
import SearchResultItem from './SearchResultItem'
import { useT } from '@/lib/i18n'
import { useShortcuts } from '@/contexts/ShortcutContext'
import { keyboardEventMatchesAnyShortcut } from '@/lib/shortcut-matcher'

interface SearchPanelProps {
  onClose: () => void
  content: string
  onSearchQueryChange?: (query: string, options: SearchOptions) => void
}

export default function SearchPanel({ onClose, content, onSearchQueryChange }: SearchPanelProps) {
  const t = useT()
  const { shortcuts } = useShortcuts()
  const [query, setQuery] = useState('')
  const [searchOptions, setSearchOptions] = useState<SearchOptions>({
    caseSensitive: false,
    useRegex: false,
    wholeWord: false
  })
  const [matches, setMatches] = useState<SearchMatch[]>([])
  const [currentMatchIndex, setCurrentMatchIndex] = useState(0)
  const [isSearching, setIsSearching] = useState(false)
  const [searchTime, setSearchTime] = useState(0)

  const inputRef = useRef<HTMLInputElement>(null)
  const resultsContainerRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const timeout = setTimeout(() => inputRef.current?.focus(), 100)
    return () => clearTimeout(timeout)
  }, [])

  // Only count lines while search is mounted. Avoid materializing every line.
  const lineCount = useMemo(() => {
    let count = 1
    for (let i = content.indexOf('\n'); i !== -1; i = content.indexOf('\n', i + 1)) count++
    return count
  }, [content])

  // Run result search and Markdown highlighting through the same debounce
  // pipeline so each keystroke does not synchronously reparse the document.
  const debouncedSearch = useMemo(
    () =>
      debounce((searchQuery: string, options: SearchOptions) => {
        onSearchQueryChange?.(searchQuery, options)

        if (!searchQuery.trim()) {
          setMatches([])
          setCurrentMatchIndex(0)
          setSearchTime(0)
          setIsSearching(false)
          return
        }

        setIsSearching(true)
        const result = searchInContent(content, searchQuery, options)
        setMatches(result.matches)
        setCurrentMatchIndex(result.matches.length > 0 ? 0 : -1)
        setSearchTime(result.searchTime)
        setIsSearching(false)
      }, 300),
    [content, onSearchQueryChange]
  )

  useEffect(() => {
    debouncedSearch(query, searchOptions)
  }, [query, searchOptions, debouncedSearch])

  useEffect(() => () => debouncedSearch.cancel(), [debouncedSearch])

  const handleResultClick = useCallback((index: number) => {
    setCurrentMatchIndex(index)
    const lineNumber = matches[index].lineNumber
    const container = document.querySelector('.content-scroll')
    if (container && lineNumber <= lineCount) {
      container.scrollTo({ top: container.scrollHeight * ((lineNumber - 1) / lineCount), behavior: 'smooth' })
    }
  }, [matches, lineCount])

  const stepMatch = useCallback((direction: 1 | -1) => {
    if (!matches.length) return
    const index = (currentMatchIndex + direction + matches.length) % matches.length
    handleResultClick(index)
    const item = resultsContainerRef.current?.children[index]
    item?.scrollIntoView({ behavior: 'smooth', block: 'nearest' })
  }, [matches.length, currentMatchIndex, handleResultClick])

  // Handle keyboard shortcuts
  useEffect(() => {
    const matchesShortcut = (e: KeyboardEvent, id: string) => {
      const shortcut = shortcuts.find(item => item.id === id)
      if (!shortcut || !shortcut.enabled) return false
      return keyboardEventMatchesAnyShortcut(e, shortcut.keys)
    }

    const handleKeyDown = (e: KeyboardEvent) => {
      if (matchesShortcut(e, 'search-close')) {
        e.preventDefault()
        onClose()
        return
      }

      if (matchesShortcut(e, 'search-prev')) {
        e.preventDefault()
        stepMatch(-1)
        return
      }

      if (matchesShortcut(e, 'search-next')) {
        e.preventDefault()
        stepMatch(1)
      }
    }

    window.addEventListener('keydown', handleKeyDown)
    return () => window.removeEventListener('keydown', handleKeyDown)
  }, [onClose, stepMatch, shortcuts])

  // Toggle search options
  const toggleOption = (option: keyof SearchOptions) => {
    setSearchOptions(prev => ({
      ...prev,
      [option]: !prev[option]
    }))
  }

  return (
    <div
      className="animate-in slide-in-from-top duration-300"
      role="dialog"
      aria-label={t('search.panel')}
      aria-modal="true"
    >
      <Card className="shadow-lg border border-border/50 bg-background/95 backdrop-blur-sm">
        <CardContent className="p-4">
            {/* Search Input Section */}
            <div className="flex items-center gap-2 mb-3">
              <div className="flex-1 relative">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 size-4 text-muted-foreground" />
                <Input
                  ref={inputRef}
                  type="text"
                  placeholder={t('search.placeholders.document')}
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  className="pl-10 pr-4 h-9 text-sm bg-muted/50 border-border/50 focus:bg-background"
                  aria-label={t('search.query')}
                />
              </div>

              {/* Navigation Buttons */}
              <div className="flex items-center gap-1">
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => stepMatch(-1)}
                  disabled={matches.length === 0}
                  className="size-9 p-0 hover:bg-muted"
                  title={t('search.shortcuts.previousHint')}
                  aria-label={t('search.previousMatch')}
                >
                  <ChevronUp className="size-4" />
                </Button>
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => stepMatch(1)}
                  disabled={matches.length === 0}
                  className="size-9 p-0 hover:bg-muted"
                  title={t('search.shortcuts.nextHint')}
                  aria-label={t('search.nextMatch')}
                >
                  <ChevronDown className="size-4" />
                </Button>
              </div>

              {/* Close Button */}
              <Button
                variant="ghost"
                size="sm"
                onClick={onClose}
                className="size-9 p-0 hover:bg-muted"
                title={`${t('search.actions.close')} (Esc)`}
                aria-label={t('search.close')}
              >
                <X className="size-4" />
              </Button>
            </div>

            {/* Search Options */}
            <div className="flex items-center justify-between mb-3 pb-3 border-b border-border/50">
              <div className="flex items-center gap-1.5">
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => toggleOption('caseSensitive')}
                  className={`h-7 px-2.5 text-xs ${searchOptions.caseSensitive ? 'bg-muted text-foreground' : 'text-muted-foreground'}`}
                  title={t('search.options.caseSensitive')}
                  aria-label={t('search.options.caseSensitive')}
                  aria-pressed={searchOptions.caseSensitive}
                >
                  <Type className="size-3 mr-1" />
                  Aa
                </Button>
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => toggleOption('wholeWord')}
                  className={`h-7 px-2.5 text-xs ${searchOptions.wholeWord ? 'bg-muted text-foreground' : 'text-muted-foreground'}`}
                  title={t('search.options.wholeWord')}
                  aria-label={t('search.options.wholeWord')}
                  aria-pressed={searchOptions.wholeWord}
                >
                  <FileSearch className="size-3 mr-1" />
                  {t('search.options.wholeWordShort')}
                </Button>
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => toggleOption('useRegex')}
                  className={`h-7 px-2.5 text-xs ${searchOptions.useRegex ? 'bg-muted text-foreground' : 'text-muted-foreground'}`}
                  title={t('search.options.regex')}
                  aria-label={t('search.options.regex')}
                  aria-pressed={searchOptions.useRegex}
                >
                  <Regex className="size-3 mr-1" />
                  .*
                </Button>
              </div>

              {/* Result Count */}
              <div className="text-xs text-muted-foreground font-mono">
                {isSearching ? (
                  <span>{t('search.status.searching')}</span>
                ) : query ? (
                  <span>
                    {matches.length === 0 ? t('search.status.noResultsFound') : matches.length === 1
                      ? t('search.status.oneResult')
                      : t('search.status.resultsCount', { count: matches.length })}
                    {matches.length > 0 && ` · ${currentMatchIndex + 1}/${matches.length}`}
                    {searchTime > 0 && (
                      <span className="ml-2 opacity-60">
                        {t('search.elapsed', { time: searchTime.toFixed(0) })}
                      </span>
                    )}
                  </span>
                ) : (
                  <span>{t('search.status.enterSearchTerm')}</span>
                )}
              </div>
            </div>

            {/* Results List */}
            <div
              ref={resultsContainerRef}
              className="max-h-80 overflow-y-auto space-y-0.5"
              style={{ scrollbarWidth: 'thin' }}
              role="list"
              aria-label={t('search.results')}
            >
              {matches.length === 0 && query && !isSearching ? (
                <div className="text-center py-12 text-muted-foreground">
                  <Search className="size-10 mx-auto mb-3 opacity-40" />
                  <p className="text-sm font-medium">{t('search.messages.noMatchesFound')}</p>
                  <p className="text-xs mt-1 opacity-70">{t('search.messages.tryDifferentTerms')}</p>
                </div>
              ) : matches.length === 0 && !query ? (
                <div className="text-center py-12 text-muted-foreground">
                  <Search className="size-10 mx-auto mb-3 opacity-40" />
                  <p className="text-sm font-medium">{t('search.messages.startSearching')}</p>
                  <p className="text-xs mt-2 opacity-70 space-x-1">
                    <kbd className="px-1.5 py-0.5 bg-muted rounded text-xs font-mono">Enter</kbd>
                    <span>{t('search.shortcuts.next')}</span>
                    <span>·</span>
                    <kbd className="px-1.5 py-0.5 bg-muted rounded text-xs font-mono">Shift+Enter</kbd>
                    <span>{t('search.shortcuts.previous')}</span>
                  </p>
                </div>
              ) : (
                matches.map((match, index) => (
                  <SearchResultItem
                    key={`${match.lineNumber}-${index}`}
                    match={match}
                    index={index}
                    isActive={index === currentMatchIndex}
                    onSelect={handleResultClick}
                  />
                ))
              )}
            </div>
        </CardContent>
      </Card>
    </div>
  )
}
