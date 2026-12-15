// 语言接口定义
export interface Language {
  code: string
  name: string
  nativeName: string
}

// Use the default locale as the schema so additional locales stay in sync.
export type Translations = typeof import('./locales/en').en

// 语言上下文接口
export interface LanguageContextType {
  currentLanguage: string
  languages: Language[]
  translations: Translations
  t: (key: string, params?: Record<string, string | number>) => string
  changeLanguage: (locale: string) => void
}

// 支持的语言列表
export const SUPPORTED_LANGUAGES: Language[] = [
  {
    code: 'zh',
    name: 'Chinese',
    nativeName: '中文'
  },
  {
    code: 'en',
    name: 'English',
    nativeName: 'English'
  }
]

// 默认语言
export const DEFAULT_LANGUAGE = 'en'

// localStorage 键名
export const LANGUAGE_STORAGE_KEY = 'docs-language'
