'use client'

import React from "react"

import { useState } from 'react'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Checkbox } from '@/components/ui/checkbox'
import { Mail, Lock, User, Phone } from 'lucide-react'
import { useTheme } from '@/lib/theme-context'

export default function SignupPage() {
  const router = useRouter()
  const { theme } = useTheme()
  const isDark = theme === 'dark'
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    phone: '',
    password: '',
    confirmPassword: '',
  })
  const [agreeTerms, setAgreeTerms] = useState(false)
  const [isLoading, setIsLoading] = useState(false)

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target
    setFormData((prev) => ({ ...prev, [name]: value }))
  }

  const handleSignup = async (e: React.FormEvent) => {
    e.preventDefault()
    if (formData.password !== formData.confirmPassword) {
      alert('Passwords do not match')
      return
    }
    if (!agreeTerms) {
      alert('Please agree to the terms and conditions')
      return
    }

    setIsLoading(true)
    setTimeout(() => {
      localStorage.setItem(
        'user',
        JSON.stringify({
          id: '1',
          email: formData.email,
          name: formData.name,
          phone: formData.phone,
          role: 'user',
          verificationStatus: 'pending',
        })
      )
      setIsLoading(false)
      router.push('/marketplace')
    }, 500)
  }

  const inputClass = isDark
    ? 'bg-slate-800 border-purple-900/30 text-white placeholder:text-slate-500'
    : 'bg-slate-50 border-purple-200'

  return (
    <Card className={`border-0 shadow-lg w-full ${isDark ? 'bg-slate-900 border-purple-900/30' : 'bg-white'}`}>
      <CardHeader className="space-y-2 text-center">
        <div className="flex justify-center mb-4">
          <div className="w-10 h-10 bg-gradient-to-br from-purple-600 to-purple-700 rounded-lg flex items-center justify-center">
            <span className="text-white font-bold text-base">V</span>
          </div>
        </div>
        <CardTitle className={`text-xl sm:text-2xl font-bold ${isDark ? 'text-white' : ''}`}>Create Account</CardTitle>
        <CardDescription className={`text-sm sm:text-base ${isDark ? 'text-slate-400' : ''}`}>Join Vendo and start trading digital assets</CardDescription>
      </CardHeader>
      <CardContent>
        <form onSubmit={handleSignup} className="space-y-3 sm:space-y-4">
          <div className="space-y-2">
            <Label htmlFor="name" className={`text-xs sm:text-sm font-medium ${isDark ? 'text-slate-300' : ''}`}>
              Full Name
            </Label>
            <div className="relative">
              <User className={`absolute left-3 top-2.5 sm:top-3 h-4 w-4 sm:h-5 sm:w-5 ${isDark ? 'text-slate-500' : 'text-slate-400'}`} />
              <Input
                id="name"
                name="name"
                type="text"
                placeholder="John Doe"
                value={formData.name}
                onChange={handleChange}
                required
                className={`pl-10 ${inputClass}`}
              />
            </div>
          </div>

          <div className="space-y-2">
            <Label htmlFor="email" className={`text-xs sm:text-sm font-medium ${isDark ? 'text-slate-300' : ''}`}>
              Email Address
            </Label>
            <div className="relative">
              <Mail className={`absolute left-3 top-2.5 sm:top-3 h-4 w-4 sm:h-5 sm:w-5 ${isDark ? 'text-slate-500' : 'text-slate-400'}`} />
              <Input
                id="email"
                name="email"
                type="email"
                placeholder="you@example.com"
                value={formData.email}
                onChange={handleChange}
                required
                className={`pl-10 ${inputClass}`}
              />
            </div>
          </div>

          <div className="space-y-2">
            <Label htmlFor="phone" className={`text-xs sm:text-sm font-medium ${isDark ? 'text-slate-300' : ''}`}>
              Phone Number
            </Label>
            <div className="relative">
              <Phone className={`absolute left-3 top-2.5 sm:top-3 h-4 w-4 sm:h-5 sm:w-5 ${isDark ? 'text-slate-500' : 'text-slate-400'}`} />
              <Input
                id="phone"
                name="phone"
                type="tel"
                placeholder="+216 XX XXX XXXX"
                value={formData.phone}
                onChange={handleChange}
                required
                className={`pl-10 text-sm ${inputClass}`}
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
                name="password"
                type="password"
                placeholder="••••••••"
                value={formData.password}
                onChange={handleChange}
                required
                className={`pl-10 text-sm ${inputClass}`}
              />
            </div>
          </div>

          <div className="space-y-2">
            <Label htmlFor="confirmPassword" className={`text-xs sm:text-sm font-medium ${isDark ? 'text-slate-300' : ''}`}>
              Confirm Password
            </Label>
            <div className="relative">
              <Lock className={`absolute left-3 top-2.5 sm:top-3 h-4 w-4 sm:h-5 sm:w-5 ${isDark ? 'text-slate-500' : 'text-slate-400'}`} />
              <Input
                id="confirmPassword"
                name="confirmPassword"
                type="password"
                placeholder="••••••••"
                value={formData.confirmPassword}
                onChange={handleChange}
                required
                className={`pl-10 ${inputClass}`}
              />
            </div>
          </div>

          <div className="flex items-center space-x-2">
            <Checkbox
              id="terms"
              checked={agreeTerms}
              onCheckedChange={(checked) => setAgreeTerms(checked === true)}
              className={isDark ? 'border-purple-900/30 data-[state=checked]:bg-purple-600' : ''}
            />
            <Label htmlFor="terms" className={`text-xs cursor-pointer ${isDark ? 'text-slate-400' : ''}`}>
              I agree to the{' '}
              <Link href="#" className="text-purple-500 hover:text-purple-400 hover:underline">
                Terms of Service
              </Link>{' '}
              and{' '}
              <Link href="#" className="text-purple-500 hover:text-purple-400 hover:underline">
                Privacy Policy
              </Link>
            </Label>
          </div>

          <Button
            type="submit"
            disabled={
              isLoading ||
              !formData.name ||
              !formData.email ||
              !formData.phone ||
              !formData.password ||
              !formData.confirmPassword
            }
            className="w-full bg-gradient-to-r from-purple-600 to-purple-700 hover:from-purple-700 hover:to-purple-800 text-white font-semibold text-sm sm:text-base"
          >
            {isLoading ? 'Creating Account...' : 'Create Account'}
          </Button>
        </form>

        <div className="mt-6 text-center">
          <p className={`text-xs sm:text-sm ${isDark ? 'text-slate-400' : 'text-slate-600'}`}>
            Already have an account?{' '}
            <Link href="/auth/login" className="text-purple-500 hover:text-purple-400 hover:underline font-semibold">
              Sign in
            </Link>
          </p>
        </div>
      </CardContent>
    </Card>
  )
}
