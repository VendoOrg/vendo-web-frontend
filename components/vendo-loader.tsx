'use client'

import { motion } from 'framer-motion'
import { useEffect, useState, useContext } from 'react'
import { ThemeContext } from '@/lib/theme-context'

interface VendoLoaderProps {
  isLoading?: boolean
  showImmediately?: boolean
}

export function VendoLoader({ isLoading = true, showImmediately = false }: VendoLoaderProps) {
  const [displayFinal, setDisplayFinal] = useState(showImmediately)
  const themeContext = useContext(ThemeContext)
  const theme = themeContext?.theme ?? 'light'
  const isDark = theme === 'dark'

  useEffect(() => {
    if (showImmediately) {
      setDisplayFinal(true)
    }
  }, [showImmediately])

  if (!isLoading) return null

  const containerVariants = {
    initial: { opacity: 0 },
    animate: { opacity: 1 },
    exit: { opacity: 0 },
  }

  const dotVariants = {
    initial: { y: 0 },
    animate: (custom: number) => ({
      y: [0, -10, 0],
      transition: {
        delay: custom * 0.1,
        duration: 0.8,
        ease: 'easeInOut',
        times: [0, 0.5, 1],
      },
    }),
  }

  const rippleVariants = {
    initial: { scale: 1, opacity: 1 },
    animate: {
      scale: [1, 1.8],
      opacity: [0.8, 0],
      transition: {
        duration: 1.8,
        ease: 'easeOut',
        times: [0, 1],
      },
    },
  }

  const fluidFillVariants = {
    initial: {
      clipPath: 'inset(100% 0 0 0)',
    },
    animate: {
      clipPath: displayFinal ? 'inset(0% 0 0 0)' : 'inset(100% 0 0 0)',
      transition: {
        duration: displayFinal ? 0 : 2,
        ease: 'easeInOut',
      },
    },
  }

  const logoVariants = {
    initial: {
      opacity: 0,
      scale: 0.5,
    },
    animate: {
      opacity: displayFinal ? 1 : 0,
      scale: displayFinal ? 1 : 0.5,
      transition: {
        delay: displayFinal ? 0 : 1.5,
        duration: 0.5,
        ease: 'easeOut',
      },
    },
  }

  // Purple color for ripples: purple-600 is rgb(147, 51, 234)
  const rippleColor = isDark ? 'rgba(168, 85, 247, 0.4)' : 'rgba(147, 51, 234, 0.4)'

  return (
    <motion.div
      variants={containerVariants}
      initial="initial"
      animate="animate"
      exit="exit"
      className={`fixed inset-0 flex flex-col items-center justify-center z-50 ${
        isDark ? 'bg-slate-950' : 'bg-white'
      }`}
    >
      {/* Ripple and Circle Container */}
      <div className="relative flex items-center justify-center" style={{ width: 280, height: 280 }}>
        {/* Ripples - each wrapped in a centered container */}
        {[0, 1, 2].map((index) => (
          <div
            key={index}
            className="absolute inset-0 flex items-center justify-center pointer-events-none"
          >
            <motion.div
              variants={rippleVariants}
              initial="initial"
              animate="animate"
              style={{
                width: 160 + index * 60,
                height: 160 + index * 60,
                border: `2px solid ${rippleColor}`,
                borderRadius: '50%',
              }}
              transition={{ delay: index * 0.2, repeat: Infinity, repeatDelay: 0.5 }}
            />
          </div>
        ))}

        {/* Main Circle Container */}
        <div className={`relative w-40 h-40 rounded-full shadow-2xl overflow-hidden flex items-center justify-center ${
          isDark
            ? 'bg-gradient-to-br from-purple-950 to-purple-900'
            : 'bg-gradient-to-br from-purple-50 to-purple-100'
        }`}>
          {/* Fluid Fill Background */}
          <motion.div
            variants={fluidFillVariants}
            initial="initial"
            animate="animate"
            className="absolute inset-0 bg-gradient-to-t from-purple-600 to-purple-500"
          />

          {/* Logo */}
          <motion.div
            variants={logoVariants}
            initial="initial"
            animate="animate"
            className="relative z-10 text-5xl font-bold text-white drop-shadow-lg"
          >
            V
          </motion.div>
        </div>
      </div>

      {/* Bouncing Dots */}
      <div className="mt-16 flex gap-2">
        {[0, 1, 2].map((index) => (
          <motion.div
            key={index}
            custom={index}
            variants={dotVariants}
            initial="initial"
            animate="animate"
            className="w-2 h-2 bg-purple-600 rounded-full"
          />
        ))}
      </div>

      {/* Loading Text */}
      <motion.p
        initial={{ opacity: 0 }}
        animate={{ opacity: displayFinal ? 0 : 0.6 }}
        transition={{ delay: 0.5, duration: 0.3 }}
        className={`mt-8 text-sm font-medium ${isDark ? 'text-slate-400' : 'text-gray-500'}`}
      >
        Loading...
      </motion.p>
    </motion.div>
  )
}
