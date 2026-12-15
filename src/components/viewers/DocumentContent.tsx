'use client'

import React, { Suspense } from 'react'
import { useT } from '@/lib/i18n'
import type { SearchOptions } from '@/lib/search/search-engine'
import SearchPanel from '@/components/SearchPanel'
import type { FileData } from '@/types/file'
import type { ContentWidth } from '@/hooks/use-settings'

const MarkdownContentWrapper = React.lazy(() => import('@/components/MarkdownContentWrapper'))
const PdfViewerSimple = React.lazy(() => import('@/components/PdfViewerSimple'))
const EpubViewer = React.lazy(() => import('@/components/EpubViewer'))
const HtmlViewer = React.lazy(() => import('@/components/HtmlViewer'))

function LoadingFallback() {
  const t = useT()
  return (
    <div role="status" aria-label={t('file.operations.loading')} className="flex items-center justify-center h-full">
      <div className="animate-spin rounded-full size-8 border-b-2 border-primary" />
    </div>
  )
}

interface DocumentContentProps {
  fileData: FileData
  fontSize: number
  contentWidth: ContentWidth
  maxWidthClass: string
  showSearch: boolean
  searchQuery: string
  searchOptions: SearchOptions
  onCloseSearch: () => void
  onSearchChange: (query: string, options: SearchOptions) => void
  onFileNavigation: (targetPath: string, currentPath?: string) => void
  className?: string
}

export default function DocumentContent(props: DocumentContentProps) {
  return (
    <Suspense fallback={<LoadingFallback />}>
      <Viewer {...props} />
    </Suspense>
  )
}

function Viewer({
  fileData,
  fontSize,
  contentWidth,
  maxWidthClass,
  showSearch,
  searchQuery,
  searchOptions,
  onCloseSearch,
  onSearchChange,
  onFileNavigation,
  className = ''
}: DocumentContentProps) {
  // PDF Viewer
  if (fileData.fileType === 'pdf') {
    return (
      <PdfViewerSimple
        data={fileData.content}
        fileName={fileData.fileName}
        className={`h-full ${className}`}
      />
    )
  }

  // EPUB Viewer
  if (fileData.fileType === 'epub') {
    return (
      <EpubViewer
        data={fileData.content}
        fileName={fileData.fileName}
        filePath={fileData.filePath}
        className={`h-full ${className}`}
        fontSize={fontSize}
        contentWidth={contentWidth}
      />
    )
  }

  // HTML Viewer
  if (fileData.fileType === 'html') {
    return (
      <HtmlViewer
        content={fileData.content}
        fileName={fileData.fileName}
        filePath={fileData.filePath}
        className={`h-full ${className}`}
      />
    )
  }

  // Markdown Viewer (default)
  const highlight = showSearch && searchQuery.trim()
  return (
    <div className={`h-full ${className}`}>
      {/* Search Panel - positioned above content */}
      {showSearch && (
        <div className="absolute top-0 left-0 right-0 z-50 p-4">
          <div className={`${maxWidthClass} mx-auto`}>
            <SearchPanel
              onClose={onCloseSearch}
              content={fileData.content}
              onSearchQueryChange={onSearchChange}
            />
          </div>
        </div>
      )}
      <MarkdownContentWrapper
        fileData={fileData}
        fontSize={fontSize}
        onFileNavigation={onFileNavigation}
        searchQuery={highlight ? searchQuery : undefined}
        searchOptions={highlight ? searchOptions : undefined}
        className={`${maxWidthClass} mx-auto px-4 py-6`}
      />
    </div>
  )
}
