'use client'

import { useEffect, useRef } from 'react'
import { useTranslation } from '@/lib/i18n'
import type { RegisteredSidebarPanel } from '@/lib/plugins/types'

interface Props {
  panel: RegisteredSidebarPanel
}

/**
 * Mounts a plugin-registered sidebar panel.
 * The plugin's render(container) fn receives a real DOM div and can use
 * any vanilla JS / DOM API to build its UI inside it.
 */
export default function PluginSidebarPanel({ panel }: Props) {
  const { currentLanguage } = useTranslation()
  const containerRef = useRef<HTMLDivElement>(null)
  // Legacy panels may keep unsaved form state only in the DOM.
  const renderLanguage = panel.titleLocales ? currentLanguage : undefined

  useEffect(() => {
    const el = containerRef.current
    if (!el) return
    // Hand the container to the plugin
    const cleanup = panel.render(el)
    return () => {
      cleanup?.()
      // Clear leftover DOM so a re-mount starts fresh
      el.innerHTML = ''
    }
  }, [panel, renderLanguage])

  return (
    <div
      ref={containerRef}
      lang={currentLanguage}
      className="h-full w-full overflow-auto"
      data-plugin-panel={panel.id}
    />
  )
}
