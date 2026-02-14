'use client'

import { useTheme } from '@/lib/theme-context'
import { motion } from 'framer-motion'

interface VendoLogoProps {
  size?: 'sm' | 'md' | 'lg'
  showText?: boolean
  className?: string
}

export function VendoLogo({ size = 'md', showText = true, className = '' }: VendoLogoProps) {
  const { theme } = useTheme()
  
  const sizeMap = {
    sm: { box: 'h-6 w-6', text: 'text-sm' },
    md: { box: 'h-8 w-8', text: 'text-lg' },
    lg: { box: 'h-10 w-10', text: 'text-2xl' },
  }

  const { box, text } = sizeMap[size]
  const isDark = theme === 'dark'

  return (
    <motion.div
      className={`flex items-center gap-2 ${className}`}
      whileHover={{ scale: 1.05 }}
      transition={{ type: 'spring', stiffness: 300 }}
    >
      <motion.div
        className={`${box} rounded-lg bg-gradient-to-br from-purple-600 to-purple-700 flex items-center justify-center text-white font-bold`}
        whileHover={{ rotate: 10, scale: 1.1 }}
        transition={{ type: 'spring', stiffness: 300 }}
      >
        V
      </motion.div>
      {showText && (
        <span className={`${text} font-bold ${isDark ? 'text-white' : 'text-slate-900'}`}>
          Vendo
        </span>
      )}
    </motion.div>
  )
}
