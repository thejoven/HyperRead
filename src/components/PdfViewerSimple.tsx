'use client'

import { useMemo } from 'react'
import { useT } from '@/lib/i18n'

interface PdfViewerSimpleProps {
  data: string  // PDF file path (in Electron)
  fileName: string
  className?: string
}

function encodeFilePath(filePath: string) {
  return filePath
    .replace(/\\/g, '/')
    .split('/')
    .map((segment, index) => {
      if (index === 0 && segment === '') return ''
      if (index === 0 && /^[A-Za-z]:$/.test(segment)) return segment
      return encodeURIComponent(segment)
    })
    .join('/')
}

function createPdfUrl(data: string) {
  if (data.startsWith('blob:') || data.startsWith('file:')) {
    return data
  }

  if (data.startsWith('/') || data.match(/^[A-Z]:\\/i)) {
    const encodedPath = encodeFilePath(data)
    return encodedPath.match(/^[A-Z]:\//i)
      ? `file:///${encodedPath}`
      : `file://${encodedPath}`
  }

  return ''
}

export default function PdfViewerSimple({ data, fileName, className }: PdfViewerSimpleProps) {
  const t = useT()
  const pdfUrl = useMemo(() => createPdfUrl(data), [data])

  if (!pdfUrl) {
    return (
      <div className={`flex items-center justify-center h-full ${className}`}>
        <div className="text-center p-8">
          <div className="text-muted-foreground text-sm">{t('viewers.pdfLoading')}</div>
        </div>
      </div>
    )
  }

  return (
    <div className={`h-full w-full ${className}`}>
      <iframe
        src={pdfUrl}
        className="w-full h-full border-0"
        title={fileName}
      />
    </div>
  )
}
