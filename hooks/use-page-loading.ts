'use client'

import { useRouter } from 'next/navigation'
import { useCallback, useEffect, useState } from 'react'

export function usePageLoading(minDuration = 800) {
  const router = useRouter()
  const [isLoading, setIsLoading] = useState(false)
  const [showImmediately, setShowImmediately] = useState(false)

  useEffect(() => {
    const handleStart = () => {
      setShowImmediately(false)
      setIsLoading(true)
    }

    const handleComplete = () => {
      setTimeout(() => {
        setIsLoading(false)
      }, minDuration)
    }

    // Intercept navigation
    window.addEventListener('beforeunload', handleStart)

    return () => {
      window.removeEventListener('beforeunload', handleStart)
    }
  }, [minDuration])

  const navigateWithLoader = useCallback(
    (href: string, showLoader = true) => {
      if (!showLoader) {
        router.push(href)
        return
      }

      setShowImmediately(false)
      setIsLoading(true)

      setTimeout(() => {
        router.push(href)
        setTimeout(() => {
          setIsLoading(false)
        }, minDuration)
      }, minDuration)
    },
    [router, minDuration]
  )

  const startLoading = useCallback(() => {
    setShowImmediately(false)
    setIsLoading(true)
  }, [])

  const stopLoading = useCallback(() => {
    setTimeout(() => {
      setIsLoading(false)
    }, minDuration)
  }, [minDuration])

  return {
    isLoading,
    showImmediately,
    navigateWithLoader,
    startLoading,
    stopLoading,
  }
}
