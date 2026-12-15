import { useMemo } from 'react'
import { useTranslation } from '@/lib/i18n'

export function useRelativeTime(compact = false) {
  const { currentLanguage, translations } = useTranslation()
  const { justNow } = translations.ui.messages

  return useMemo(() => {
    const relative = new Intl.RelativeTimeFormat(currentLanguage, { style: compact ? 'narrow' : 'long' })
    const calendar = new Intl.DateTimeFormat(currentLanguage, compact ? { month: 'short', day: 'numeric' } : undefined)

    return (date: Date) => {
      const minutes = Math.floor((Date.now() - date.getTime()) / 60_000)
      if (!Number.isFinite(minutes)) return ''
      if (minutes < 1) return justNow
      if (minutes < 60) return relative.format(-minutes, 'minute')
      const hours = Math.floor(minutes / 60)
      if (hours < 24) return relative.format(-hours, 'hour')
      const days = Math.floor(hours / 24)
      if (days < 7) return relative.format(-days, 'day')
      return calendar.format(date)
    }
  }, [compact, currentLanguage, justNow])
}
