'use client'

import { createContext, use, useLayoutEffect, useState, type ReactNode } from 'react'
import {
  LanguageContextType,
  SUPPORTED_LANGUAGES,
  DEFAULT_LANGUAGE,
  LANGUAGE_STORAGE_KEY
} from './types'
import { locales, type SupportedLocale } from './locales'

// 创建语言上下文
const LanguageContext = createContext<LanguageContextType | undefined>(undefined)

// 工具函数：获取嵌套对象的值
function getNestedValue(obj: any, path: string): string {
  return path.split('.').reduce((current, key) => {
    return current && current[key] !== undefined ? current[key] : path
  }, obj)
}

// 工具函数：字符串插值
function interpolate(template: string, params: Record<string, string | number> = {}): string {
  return template.replace(/\{(\w+)\}/g, (match, key) => {
    return params[key]?.toString() || match
  })
}

function isSupportedLocale(locale: string): locale is SupportedLocale {
  return Object.hasOwn(locales, locale)
}

interface LanguageProviderProps {
  children: ReactNode
}

export function LanguageProvider({ children }: LanguageProviderProps) {
  const [currentLanguage, setCurrentLanguage] = useState<SupportedLocale>(() => {
    const saved = typeof window !== 'undefined' && localStorage.getItem(LANGUAGE_STORAGE_KEY)
    return saved && isSupportedLocale(saved) ? saved : DEFAULT_LANGUAGE
  })
  const translations = locales[currentLanguage]
  useLayoutEffect(() => {
    document.documentElement.lang = currentLanguage
    window.electronAPI?.setLanguage?.(currentLanguage)
  }, [currentLanguage])

  // 翻译函数
  const t = (key: string, params?: Record<string, string | number>): string => {
    const translation = getNestedValue(translations, key)
    return params ? interpolate(translation, params) : translation
  }

  // 切换语言函数
  const changeLanguage = (locale: string) => {
    if (isSupportedLocale(locale)) {
      setCurrentLanguage(locale)
      localStorage.setItem(LANGUAGE_STORAGE_KEY, locale)
    } else {
      console.warn(`Language '${locale}' is not supported`)
    }
  }

  const contextValue: LanguageContextType = {
    currentLanguage,
    languages: SUPPORTED_LANGUAGES,
    translations,
    t,
    changeLanguage
  }

  return (
    <LanguageContext.Provider value={contextValue}>
      {children}
    </LanguageContext.Provider>
  )
}

// 自定义 Hook
export function useTranslation() {
  const context = use(LanguageContext)
  if (context === undefined) {
    throw new Error('useTranslation must be used within a LanguageProvider')
  }
  return context
}

// 简化的翻译 Hook，只返回 t 函数
export function useT() {
  const { t } = useTranslation()
  return t
}
