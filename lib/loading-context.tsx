'use client'

import { VendoLoader } from '@/components/vendo-loader'
import { useRouter } from 'next/navigation'
import { createContext, useCallback, useContext, useEffect, useState } from 'react'

interface LoadingContextType {
  isLoading: boolean
  startLoading: () => void
  stopLoading: () => void
  navigateWithLoader: (href: string) => void
}

const LoadingContext = createContext<LoadingContextType | undefined>(undefined)

export function LoadingProvider({ children }: { children: React.ReactNode }) {
  const router = useRouter()
  const [isLoading, setIsLoading] = useState(false)
  const [showImmediately, setShowImmediately] = useState(false)
  const minDuration = 800

  const startLoading = useCallback(() => {
    setShowImmediately(false)
    setIsLoading(true)
  }, [])

  const stopLoading = useCallback(() => {
    setTimeout(() => {
      setIsLoading(false)
    }, minDuration)
  }, [])

  const navigateWithLoader = useCallback(
    (href: string) => {
      startLoading()
      setTimeout(() => {
        router.push(href)
        stopLoading()
      }, minDuration / 2)
    },
    [router, startLoading, stopLoading]
  )

  useEffect(() => {
    // Show loader immediately for slow page loads
    const timer = setTimeout(() => {
      if (isLoading) {
        setShowImmediately(true)
      }
    }, 500)

    return () => clearTimeout(timer)
  }, [isLoading])

  return (
    <LoadingContext.Provider value={{ isLoading, startLoading, stopLoading, navigateWithLoader }}>
      <VendoLoader isLoading={isLoading} showImmediately={showImmediately} />
      {children}
    </LoadingContext.Provider>
  )
}

export function useLoading() {
  const context = useContext(LoadingContext)
  if (!context) {
    throw new Error('useLoading must be used within LoadingProvider')
  }
  return context
}
