import React from "react"
import type { Metadata } from 'next'

import { LanguageProvider } from '@/lib/language-context'
import { LoadingProvider } from '@/lib/loading-context'
import { ThemeProvider } from '@/lib/theme-context'
import './globals.css'

import { Geist, Geist_Mono, Source_Serif_4 } from 'next/font/google'

// Initialize fonts
const geist = Geist({ subsets: ['latin'], weight: ["100","200","300","400","500","600","700","800","900"], variable: '--font-geist' })
const geistMono = Geist_Mono({ subsets: ['latin'], weight: ["100","200","300","400","500","600","700","800","900"], variable: '--font-geist-mono' })
const sourceSerif = Source_Serif_4({ subsets: ['latin'], weight: ["200","300","400","500","600","700","800","900"], variable: '--font-source-serif' })

export const metadata: Metadata = {
  title: 'Vendo - Digital Asset Marketplace',
  description: 'Secure digital asset marketplace for social media accounts',
  generator: 'Next.js',
  icons: {
    icon: [
      {
        url: '/icon-light-32x32.png',
        media: '(prefers-color-scheme: light)',
      },
      {
        url: '/icon-dark-32x32.png',
        media: '(prefers-color-scheme: dark)',
      },
      {
        url: '/icon.svg',
        type: 'image/svg+xml',
      },
    ],
    apple: '/apple-icon.png',
  },
}

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode
}>) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body className={`${geist.variable} ${geistMono.variable} ${sourceSerif.variable} font-sans antialiased`}>
        <ThemeProvider>
          <LoadingProvider>
            <LanguageProvider>
              {children}
            </LanguageProvider>
          </LoadingProvider>
        </ThemeProvider>
      </body>
    </html>
  )
}
