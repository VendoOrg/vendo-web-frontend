'use client'

import React from "react"

import { createContext, useContext, useEffect, useState } from 'react'
import { Language, SUPPORTED_LANGUAGES, DEFAULT_LANGUAGE, LANGUAGE_COOKIE, loadTranslations, getBrowserLanguage, getNestedValue, isRTL } from './i18n'

interface LanguageContextType {
  language: Language
  translations: Record<string, any>
  setLanguage: (lang: Language) => void
  t: (key: string) => string
  isRTL: boolean
}

const LanguageContext = createContext<LanguageContextType | undefined>(undefined)

export function LanguageProvider({ children }: { children: React.ReactNode }) {
  const [language, setLanguageState] = useState<Language>(DEFAULT_LANGUAGE)
  const [translations, setTranslations] = useState<Record<string, any>>({})
  const [isLoading, setIsLoading] = useState(true)

  useEffect(() => {
    const initializeLanguage = async () => {
      let savedLanguage: Language = DEFAULT_LANGUAGE

      const cookieValue = getCookie(LANGUAGE_COOKIE)
      if (cookieValue && cookieValue in SUPPORTED_LANGUAGES) {
        savedLanguage = cookieValue as Language
      } else {
        savedLanguage = getBrowserLanguage()
      }

      setLanguageState(savedLanguage)
      const trans = await loadTranslations(savedLanguage)
      setTranslations(trans)
      updateHtmlAttributes(savedLanguage)
      setIsLoading(false)
    }

    initializeLanguage()
  }, [])

  const setLanguage = async (lang: Language) => {
    if (lang === language) return

    setLanguageState(lang)
    setCookie(LANGUAGE_COOKIE, lang, 365)

    const trans = await loadTranslations(lang)
    setTranslations(trans)
    updateHtmlAttributes(lang)
  }

  const updateHtmlAttributes = (lang: Language) => {
    const html = document.documentElement
    html.lang = lang
    html.dir = isRTL(lang) ? 'rtl' : 'ltr'
  }

  const t = (key: string): string => {
    return getNestedValue(translations, key)
  }

  if (isLoading) {
    return null
  }

  return (
    <LanguageContext.Provider
      value={{
        language,
        translations,
        setLanguage,
        t,
        isRTL: isRTL(language),
      }}
    >
      {children}
    </LanguageContext.Provider>
  )
}

export function useLanguage() {
  const context = useContext(LanguageContext)
  if (context === undefined) {
    throw new Error('useLanguage must be used within a LanguageProvider')
  }
  return context
}

function getCookie(name: string): string | null {
  if (typeof document === 'undefined') return null

  const value = `; ${document.cookie}`
  const parts = value.split(`; ${name}=`)
  if (parts.length === 2) return parts.pop()?.split(';').shift() || null
  return null
}

function setCookie(name: string, value: string, days: number) {
  const date = new Date()
  date.setTime(date.getTime() + days * 24 * 60 * 60 * 1000)
  const expires = `expires=${date.toUTCString()}`
  document.cookie = `${name}=${value};${expires};path=/`
}
