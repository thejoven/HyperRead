import type { PluginManifest } from './types'

// Keep the original manifest intact for the plugin manager and storage.
export function pluginDisplayInfo(manifest: PluginManifest, language: string) {
  const localized = manifest.locales?.[language]
  return {
    name: typeof localized?.name === 'string' && localized.name.trim() ? localized.name : manifest.name,
    description: typeof localized?.description === 'string' && localized.description.trim()
      ? localized.description
      : manifest.description,
  }
}
