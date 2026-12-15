import test from 'node:test'
import assert from 'node:assert/strict'
import React from 'react'
import { renderToString } from 'react-dom/server'
import { createServer } from 'vite'

test('Markdown renders stable heading IDs, highlighting and external links', async () => {
  const server = await createServer({
    appType: 'custom',
    logLevel: 'silent',
    server: { middlewareMode: true },
  })

  try {
    const { default: MarkdownContent } = await server.ssrLoadModule('/src/components/MarkdownContent.tsx')
    const { LanguageProvider } = await server.ssrLoadModule('/src/lib/i18n/context.tsx')
    const document = React.createElement(MarkdownContent, {
      content: '# Repeat\n\n## Repeat\n\nA needle in text.\n\n[Example](https://example.com)',
      filePath: '/tmp/document.md',
      searchQuery: 'needle',
      searchOptions: { caseSensitive: false, useRegex: false, wholeWord: false },
    })
    const html = renderToString(React.createElement(LanguageProvider, null, document))

    assert.match(html, /<h1[^>]*id="repeat"/)
    assert.match(html, /<h2[^>]*id="repeat-1"/)
    assert.match(html, /<mark[^>]*>needle<\/mark>/)
    assert.match(html, /href="https:\/\/example.com"/)
  } finally {
    await server.close()
  }
})
