'use client'

import React from "react"

import { useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'
import Link from 'next/link'
import { Button } from '@/components/ui/button'
import { LogOut, Plus, User } from 'lucide-react'
import { useLanguage } from '@/lib/language-context'
import { useTheme } from '@/lib/theme-context'
import { LanguageSelector } from '@/components/language-selector'
import { ThemeToggle } from '@/components/theme-toggle'
import { VendoLogo } from '@/components/vendo-logo'

export default function MarketplaceLayout({
  children,
}: {
  children: React.ReactNode
}) {
  const router = useRouter()
  const { t, isRTL } = useLanguage()
  const { theme } = useTheme()
  const [user, setUser] = useState<any>(null)
  const isDark = theme === 'dark'

  useEffect(() => {
    const userData = localStorage.getItem('user')
    if (!userData) {
      router.push('/auth/login')
    } else {
      const parsedUser = JSON.parse(userData)
      setUser(parsedUser)
      // Also store in vendo_user for profile page compatibility
      localStorage.setItem('vendo_user', JSON.stringify(parsedUser))
    }
  }, [router])

  const handleLogout = () => {
    localStorage.removeItem('user')
    localStorage.removeItem('vendo_user')
    router.push('/auth/login')
  }

  if (!user) return null

  return (
    <div className={`min-h-screen ${isDark ? 'bg-slate-950' : 'bg-slate-50'} ${isRTL ? 'rtl' : 'ltr'}`} dir={isRTL ? 'rtl' : 'ltr'}>
      {/* Navigation */}
      <nav className={`sticky top-0 z-50 ${isDark ? 'bg-slate-900 border-purple-900/30' : 'bg-white border-purple-200'} border-b`}>
        <div className="max-w-7xl mx-auto px-3 sm:px-4 lg:px-6 xl:px-8">
          <div className="flex items-center justify-between h-14 sm:h-16 gap-2">
            {/* Logo */}
            <Link href="/marketplace" className="flex-shrink-0">
              <VendoLogo size="sm" showText={true} />
            </Link>

            {/* Nav Items - Hidden on mobile */}
            <div className="hidden sm:flex items-center gap-4 md:gap-6">
              <Link href="/marketplace" className={`font-medium text-xs sm:text-sm ${isDark ? 'text-slate-400 hover:text-white' : 'text-slate-600 hover:text-slate-900'}`}>
                {t('navigation.marketplace')}
              </Link>
              <Link href="/marketplace/my-listings" className={`font-medium text-xs sm:text-sm ${isDark ? 'text-slate-400 hover:text-white' : 'text-slate-600 hover:text-slate-900'}`}>
                {t('navigation.myListings')}
              </Link>
            </div>

            {/* Right Side */}
            <div className="flex items-center gap-2 sm:gap-3">
              <ThemeToggle />
              <LanguageSelector />
              <Link href="/marketplace/create">
                <Button size="sm" className="gap-1 sm:gap-2 bg-gradient-to-r from-purple-600 to-purple-700 hover:from-purple-700 hover:to-purple-800 text-white text-xs sm:text-sm py-1.5 sm:py-2 px-2 sm:px-3">
                  <Plus className="h-3 w-3 sm:h-4 sm:w-4" />
                  <span className="hidden sm:inline">{t('create.title')}</span>
                  <span className="sm:hidden">New</span>
                </Button>
              </Link>

              {/* User Profile & Logout */}
              <div className={`hidden sm:flex items-center gap-2 px-3 py-2 rounded-lg ${isDark ? 'bg-slate-800' : 'bg-purple-50'}`}>
                <Link
                  href="/marketplace/profile"
                  className={`flex items-center gap-2 text-xs sm:text-sm font-medium hover:opacity-80 transition-opacity ${isDark ? 'text-white' : 'text-slate-900'}`}
                >
                  <User className={`h-4 w-4 ${isDark ? 'text-purple-400' : 'text-purple-600'}`} />
                  <span className="truncate max-w-24">{user.name || user.email}</span>
                </Link>
                <div className={`w-px h-4 ${isDark ? 'bg-slate-700' : 'bg-purple-200'}`} />
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={handleLogout}
                  className={`h-7 w-7 sm:h-8 sm:w-8 p-0 flex-shrink-0 ${isDark ? 'text-slate-400 hover:text-white hover:bg-slate-700' : 'text-slate-600 hover:text-slate-900 hover:bg-purple-100'}`}
                >
                  <LogOut className="h-3.5 w-3.5 sm:h-4 sm:w-4" />
                </Button>
              </div>

              {/* Mobile: Profile icon */}
              <Link href="/marketplace/profile" className="sm:hidden">
                <Button variant="ghost" size="sm" className={`h-8 w-8 p-0 ${isDark ? 'text-slate-400 hover:text-white' : 'text-slate-600 hover:text-slate-900'}`}>
                  <User className="h-4 w-4" />
                </Button>
              </Link>

              {/* Mobile logout button */}
              <Button
                variant="ghost"
                size="sm"
                onClick={handleLogout}
                className={`sm:hidden h-8 w-8 p-0 ${isDark ? 'text-slate-400 hover:text-white' : 'text-slate-600 hover:text-slate-900'}`}
              >
                <LogOut className="h-4 w-4" />
              </Button>
            </div>
          </div>
        </div>
      </nav>

      {/* Main Content */}
      <main className="max-w-7xl mx-auto px-3 sm:px-4 lg:px-6 xl:px-8 py-6 sm:py-8">
        {children}
      </main>
    </div>
  )
}
