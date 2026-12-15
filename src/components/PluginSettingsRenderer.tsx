'use client'

import { useState, useEffect, useRef } from 'react'
import { toast } from 'sonner'
import { Button } from '@/components/ui/button'
import { useTranslation } from '@/lib/i18n'
import { pluginDisplayInfo } from '@/lib/plugins/display'
import type { PluginRecord } from '@/lib/plugins/types'
import { usePlugins } from '@/contexts/PluginContext'

interface PluginSettingsRendererProps {
  plugin: PluginRecord
  onUninstalled: () => void
}

export default function PluginSettingsRenderer({ plugin, onUninstalled }: PluginSettingsRendererProps) {
  const { isEnabled, enablePlugin, disablePlugin, settingsPanels } = usePlugins()
  const { currentLanguage, t, translations } = useTranslation()
  const copy = translations.settings.plugins
  const { name, description } = pluginDisplayInfo(plugin.manifest, currentLanguage)
  const [toggling, setToggling] = useState(false)
  const [uninstalling, setUninstalling] = useState(false)
  const [showSettings, setShowSettings] = useState(false)
  const settingsContainerRef = useRef<HTMLDivElement>(null)

  const enabled = isEnabled(plugin.manifest.id)
  const busy = toggling || plugin.state === 'LOADING' || plugin.state === 'UNLOADING'
  const isBundled = plugin.manifest.bundled === true

  const panel = settingsPanels.find(p => p.pluginId === plugin.manifest.id)
  const renderLanguage = panel?.titleLocales ? currentLanguage : undefined

  // Render the first settings panel into the container when showSettings becomes true
  useEffect(() => {
    const container = settingsContainerRef.current
    if (!showSettings || !container || !panel) return

    const cleanup = panel.render(container)

    return () => {
      if (typeof cleanup === 'function') cleanup()
      container.replaceChildren()
    }
  }, [showSettings, panel, renderLanguage])

  // Cleanup when settings panel is removed (plugin disabled)
  useEffect(() => {
    if (!panel) setShowSettings(false)
  }, [panel])

  const handleToggle = async () => {
    setToggling(true)
    try {
      if (enabled) {
        await disablePlugin(plugin.manifest.id)
      } else {
        await enablePlugin(plugin.manifest.id)
      }
    } finally {
      setToggling(false)
    }
  }

  const handleUninstall = async () => {
    if (!confirm(t('settings.plugins.confirmUninstall', { name }))) return
    setUninstalling(true)
    try {
      if (enabled) await disablePlugin(plugin.manifest.id)
      await window.electronAPI?.pluginAPI?.uninstall(plugin.manifest.id)
      onUninstalled()
    } catch (e) {
      console.error('Uninstall failed:', e)
      toast.error(t('settings.plugins.uninstallFailed', { name }))
    } finally {
      setUninstalling(false)
    }
  }

  const stateColor: Record<string, string> = {
    ACTIVE: 'text-green-500',
    ERRORED: 'text-red-500',
    LOADING: 'text-yellow-500',
    UNLOADING: 'text-yellow-500',
    DISABLED: 'text-muted-foreground',
    DISCOVERED: 'text-muted-foreground',
  }

  return (
    <div className="rounded-lg border border-border/30 bg-muted/10 overflow-hidden">
      <div className="p-3">
        <div className="flex items-start justify-between gap-3">
          <div className="flex-1 min-w-0">
            <div className="flex items-center gap-2 flex-wrap">
              <span className="text-sm font-medium break-words">{name}</span>
              <span className="text-xs text-muted-foreground">v{plugin.manifest.version}</span>
              <span className={`text-xs ${stateColor[plugin.state] ?? 'text-muted-foreground'}`}>
                {copy.states[plugin.state]}
              </span>
            </div>
            {description && (
              <p className="text-xs text-muted-foreground mt-0.5">{description}</p>
            )}
            {plugin.manifest.author && (
              <p className="text-xs text-muted-foreground">{t('settings.plugins.author', { author: plugin.manifest.author })}</p>
            )}
            {plugin.errorCode ? (
              <p className="text-xs text-red-500 mt-1">{copy.loadErrors[plugin.errorCode]}</p>
            ) : plugin.error && (
              <details className="text-xs text-red-500 mt-1 break-all">
                <summary>{copy.loadErrors.details}</summary>
                {plugin.error}
              </details>
            )}
          </div>
          <div className="flex gap-1.5 flex-shrink-0">
            {panel && enabled && (
              <Button
                variant={showSettings ? 'secondary' : 'outline'}
                size="sm"
                onClick={() => setShowSettings(v => !v)}
                className="h-7 px-3 text-xs"
              >
                {t('ui.buttons.settings')}
              </Button>
            )}
            <Button
              variant={enabled ? 'outline' : 'default'}
              size="sm"
              onClick={handleToggle}
              disabled={busy || uninstalling}
              className="h-7 px-3 text-xs"
            >
              {toggling ? copy.processing : enabled ? copy.disable : copy.enable}
            </Button>
            {!isBundled && (
              <Button
                variant="ghost"
                size="sm"
                onClick={handleUninstall}
                disabled={busy || uninstalling}
                className="h-7 px-2 text-xs text-muted-foreground hover:text-red-500"
              >
                {uninstalling ? copy.uninstalling : copy.uninstall}
              </Button>
            )}
          </div>
        </div>
      </div>

      {/* Settings panel container */}
      {showSettings && panel && (
        <div className="border-t border-border/20 p-3">
          <div ref={settingsContainerRef} lang={currentLanguage} />
        </div>
      )}
    </div>
  )
}
