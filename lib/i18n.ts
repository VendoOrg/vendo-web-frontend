export type Language = 'en' | 'fr' | 'ar'

export const SUPPORTED_LANGUAGES: Record<Language, string> = {
  en: 'English',
  fr: 'Français',
  ar: 'العربية',
}

export const DEFAULT_LANGUAGE: Language = 'en'
export const LANGUAGE_COOKIE = 'vendo_language'
export const RTL_LANGUAGES: Language[] = ['ar']

export function isRTL(language: Language): boolean {
  return RTL_LANGUAGES.includes(language)
}

export async function loadTranslations(language: Language) {
  try {
    const response = await fetch(`/locales/${language}.json`)
    if (!response.ok) {
      throw new Error(`Failed to load translations for ${language}`)
    }
    return await response.json()
  } catch (error) {
    console.error(`Error loading translations for ${language}:`, error)
    return {}
  }
}

export function getBrowserLanguage(): Language {
  if (typeof window === 'undefined') return DEFAULT_LANGUAGE

  const browserLang = navigator.language.split('-')[0].toLowerCase()
  if (browserLang in SUPPORTED_LANGUAGES) {
    return browserLang as Language
  }
  return DEFAULT_LANGUAGE
}

export function getNestedValue(obj: any, path: string): string {
  const keys = path.split('.')
  let current = obj
  for (const key of keys) {
    if (current && typeof current === 'object' && key in current) {
      current = current[key]
    } else {
      return path
    }
  }
  return typeof current === 'string' ? current : path
}
