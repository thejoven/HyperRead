'use client'

import { Button } from '@/components/ui/button'
import { useTranslation } from '@/lib/i18n'

interface RefreshHintModalProps {
  visible: boolean
  directoryNames: string[]
  onClose: () => void
  onOpenDirectory: () => void
}

export default function RefreshHintModal({
  visible,
  directoryNames,
  onClose,
  onOpenDirectory
}: RefreshHintModalProps) {
  const { translations, currentLanguage } = useTranslation()
  const { refreshHint, buttons } = translations.ui
  if (!visible) return null

  return (
    <div className="fixed inset-0 bg-gray-950 bg-opacity-50 flex items-center justify-center z-50">
      <div className="bg-background border border-border rounded-lg p-6 m-4 max-w-md w-full glass-effect">
        <h3 className="text-lg font-semibold mb-4 text-center">
          {refreshHint.title}
        </h3>

        <div className="space-y-4">
          <p className="text-sm text-muted-foreground text-center">
            {refreshHint.description}
          </p>

          {directoryNames.length > 0 && (
            <div className="bg-muted p-3 rounded text-center">
              <p className="text-xs text-muted-foreground mb-2">{refreshHint.folders}</p>
              <p className="font-mono text-sm">{new Intl.ListFormat(currentLanguage).format(directoryNames)}</p>
            </div>
          )}

          <div className="border-2 border-dashed border-border rounded-lg p-6 text-center bg-background/50">
            <div className="text-2xl mb-2">📁</div>
            <p className="text-sm font-medium mb-1">{refreshHint.dropAgain}</p>
            <p className="text-xs text-muted-foreground">{refreshHint.useOpenFolder}</p>
          </div>

          <div className="flex gap-2">
            <Button
              variant="outline"
              size="sm"
              onClick={onClose}
              className="flex-1"
            >
              {refreshHint.later}
            </Button>
            <Button
              variant="default"
              size="sm"
              onClick={onOpenDirectory}
              className="flex-1"
            >
              {buttons.openFolder}
            </Button>
          </div>
        </div>
      </div>
    </div>
  )
}
