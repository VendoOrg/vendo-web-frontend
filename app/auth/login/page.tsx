'use client'

import React from "react"

import { useState } from 'react'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Mail, Lock } from 'lucide-react'
import { useTheme } from '@/lib/theme-context'

export default function LoginPage() {
  const router = useRouter()
  const { theme } = useTheme()
  const isDark = theme === 'dark'
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [isLoading, setIsLoading] = useState(false)

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault()
    setIsLoading(true)

    // Simulate API call
    setTimeout(() => {
      // Store user in localStorage for demo
      localStorage.setItem(
        'user',
        JSON.stringify({
          id: '1',
          email,
          name: email.split('@')[0],
          role: 'user',
        })
      )
      setIsLoading(false)
      router.push('/marketplace')
    }, 500)
  }

  return (
    <Card className={`border-0 shadow-lg w-full ${isDark ? 'bg-slate-900 border-purple-900/30' : 'bg-white'}`}>
      <CardHeader className="space-y-2 text-center">
        <div className="flex justify-center mb-4">
          <div className="w-10 h-10 bg-gradient-to-br from-purple-600 to-purple-700 rounded-lg flex items-center justify-center">
            <span className="text-white font-bold text-base">V</span>
          </div>
        </div>
        <CardTitle className={`text-xl sm:text-2xl font-bold ${isDark ? 'text-white' : ''}`}>Welcome Back</CardTitle>
        <CardDescription className={`text-sm sm:text-base ${isDark ? 'text-slate-400' : ''}`}>Sign in to your Vendo account</CardDescription>
      </CardHeader>
      <CardContent>
        <form onSubmit={handleLogin} className="space-y-4 sm:space-y-6">
          <div className="space-y-2">
            <Label htmlFor="email" className={`text-xs sm:text-sm font-medium ${isDark ? 'text-slate-300' : ''}`}>
              Email Address
            </Label>
            <div className="relative">
              <Mail className={`absolute left-3 top-2.5 sm:top-3 h-4 w-4 sm:h-5 sm:w-5 ${isDark ? 'text-slate-500' : 'text-slate-400'}`} />
              <Input
                id="email"
                type="email"
                placeholder="you@example.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
                className={`pl-10 ${isDark ? 'bg-slate-800 border-purple-900/30 text-white placeholder:text-slate-500' : 'bg-slate-50 border-purple-200'}`}
              />
            </div>
          </div>

          <div className="space-y-2">
            <Label htmlFor="password" className={`text-xs sm:text-sm font-medium ${isDark ? 'text-slate-300' : ''}`}>
              Password
            </Label>
            <div className="relative">
              <Lock className={`absolute left-3 top-2.5 sm:top-3 h-4 w-4 sm:h-5 sm:w-5 ${isDark ? 'text-slate-500' : 'text-slate-400'}`} />
              <Input
                id="password"
                type="password"
                placeholder="••••••••"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
                className={`pl-10 ${isDark ? 'bg-slate-800 border-purple-900/30 text-white placeholder:text-slate-500' : 'bg-slate-50 border-purple-200'}`}
              />
            </div>
          </div>

          <Button
            type="submit"
            disabled={isLoading || !email || !password}
            className="w-full bg-gradient-to-r from-purple-600 to-purple-700 hover:from-purple-700 hover:to-purple-800 text-white font-semibold text-sm sm:text-base"
          >
            {isLoading ? 'Signing in...' : 'Sign In'}
          </Button>
        </form>

        <div className="mt-6 space-y-4 text-center">
          <p className={`text-sm ${isDark ? 'text-slate-400' : 'text-slate-600'}`}>
            Don't have an account?{' '}
            <Link href="/auth/signup" className="text-purple-500 hover:text-purple-400 hover:underline font-semibold">
              Sign up
            </Link>
          </p>
          <p className={`text-xs ${isDark ? 'text-slate-500' : 'text-slate-500'}`}>
            Demo: Use any email/password to continue
          </p>
        </div>
      </CardContent>
    </Card>
  )
}
