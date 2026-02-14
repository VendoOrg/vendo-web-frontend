'use client'

import React from "react"
import { useLanguage } from "@/lib/language-context"
import { useTheme } from "@/lib/theme-context"
import { LanguageSelector } from "@/components/language-selector"
import { ThemeToggle } from "@/components/theme-toggle"

export default function AuthLayout({
  children,
}: {
  children: React.ReactNode
}) {
  const { isRTL } = useLanguage()
  const { theme } = useTheme()
  const isDark = theme === 'dark'

  return (
    <div
      className={`min-h-screen flex items-center justify-center p-4 ${isRTL ? 'rtl' : 'ltr'} ${
        isDark
          ? 'bg-gradient-to-br from-slate-950 via-purple-950/20 to-slate-950'
          : 'bg-gradient-to-br from-purple-50 via-white to-purple-50'
      }`}
      dir={isRTL ? 'rtl' : 'ltr'}
    >
      <div className="absolute top-4 right-4 flex items-center gap-2">
        <ThemeToggle />
        <LanguageSelector />
      </div>
      <div className="w-full max-w-md">
        {children}
      </div>
    </div>
  )
}
