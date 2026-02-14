'use client'

import { useTheme } from '@/lib/theme-context'
import { Button } from '@/components/ui/button'
import { Moon, Sun } from 'lucide-react'
import { motion } from 'framer-motion'

export function ThemeToggle() {
  const { theme, toggleTheme } = useTheme()

  return (
    <motion.div whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.95 }}>
      <Button
        variant="ghost"
        size="sm"
        onClick={toggleTheme}
        className={`${
          theme === 'dark'
            ? 'text-slate-200 hover:text-white hover:bg-purple-700/20'
            : 'text-slate-600 hover:text-slate-900 hover:bg-purple-100'
        }`}
      >
        {theme === 'dark' ? (
          <Sun className="h-4 w-4" />
        ) : (
          <Moon className="h-4 w-4" />
        )}
      </Button>
    </motion.div>
  )
}
