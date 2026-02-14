'use client'

import { motion } from 'framer-motion'

export function AnimatedBackdrop() {
  return (
    <div className="fixed inset-0 -z-10 overflow-hidden">
      {/* Dark background with purple gradient */}
      <div className="absolute inset-0 bg-gradient-to-br from-slate-900 via-purple-900 to-slate-900" />
      
      {/* Purple glowing orbs */}
      <div className="absolute top-20 left-10 w-80 h-80 bg-purple-600/15 rounded-full blur-3xl" />
      
      <div className="absolute bottom-20 right-10 w-96 h-96 bg-purple-500/10 rounded-full blur-3xl" />
      
      <div className="absolute top-1/2 left-1/2 w-72 h-72 bg-purple-700/10 rounded-full blur-3xl -translate-x-1/2 -translate-y-1/2" />

      {/* Subtle stars scattered across the hero */}
      <div className="absolute inset-0 opacity-30">
        <motion.div
          className="absolute w-1 h-1 bg-purple-300 rounded-full"
          style={{ top: '15%', left: '10%' }}
          whileInView={{ opacity: [0.3, 0.8, 0.3] }}
          transition={{ duration: 3, ease: 'easeInOut' }}
          viewport={{ once: true }}
        />
        <motion.div
          className="absolute w-0.5 h-0.5 bg-purple-200 rounded-full"
          style={{ top: '25%', left: '85%' }}
          whileInView={{ opacity: [0.2, 0.6, 0.2] }}
          transition={{ duration: 4, ease: 'easeInOut', delay: 0.5 }}
          viewport={{ once: true }}
        />
        <motion.div
          className="absolute w-1 h-1 bg-purple-300 rounded-full"
          style={{ top: '60%', left: '80%' }}
          whileInView={{ opacity: [0.3, 0.7, 0.3] }}
          transition={{ duration: 3.5, ease: 'easeInOut', delay: 1 }}
          viewport={{ once: true }}
        />
        <motion.div
          className="absolute w-0.5 h-0.5 bg-purple-200 rounded-full"
          style={{ top: '45%', left: '5%' }}
          whileInView={{ opacity: [0.2, 0.5, 0.2] }}
          transition={{ duration: 3.8, ease: 'easeInOut', delay: 1.5 }}
          viewport={{ once: true }}
        />
      </div>

      {/* Grid Pattern */}
      <div className="absolute inset-0 opacity-[0.03]">
        <svg width="100%" height="100%" xmlns="http://www.w3.org/2000/svg">
          <defs>
            <pattern id="grid" width="40" height="40" patternUnits="userSpaceOnUse">
              <path d="M 40 0 L 0 0 0 40" fill="none" stroke="white" strokeWidth="0.5" />
            </pattern>
          </defs>
          <rect width="100%" height="100%" fill="url(#grid)" />
        </svg>
      </div>
    </div>
  )
}
