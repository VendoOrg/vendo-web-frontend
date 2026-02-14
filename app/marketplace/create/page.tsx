'use client'

import React from "react"
import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Alert, AlertDescription } from '@/components/ui/alert'
import { ArrowLeft, CheckCircle, AlertCircle, Info } from 'lucide-react'

const PLATFORMS = [
  { id: 'youtube', name: 'YouTube', icon: '▶️', color: 'bg-red-50' },
  { id: 'tiktok', name: 'TikTok', icon: '♪', color: 'bg-black/5' },
  { id: 'instagram', name: 'Instagram', icon: '📷', color: 'bg-purple-50' },
  { id: 'meta', name: 'Meta (Facebook)', icon: 'f', color: 'bg-blue-50' },
]

const NICHES = [
  'Technology',
  'Fashion & Lifestyle',
  'Food & Travel',
  'Beauty & Cosmetics',
  'Entertainment',
  'Gaming',
  'Business & Finance',
  'Health & Wellness',
  'Education',
  'Sports',
]

interface FormError {
  field: string
  message: string
}

export default function CreateListingPage() {
  const router = useRouter()
  const [step, setStep] = useState(1)
  const [formData, setFormData] = useState({
    platform: '',
    title: '',
    description: '',
    niche: '',
    subscribers: '',
    monthlyViews: '',
    monthlyEarnings: '',
    saleType: 'fixed', // 'fixed' or 'auction'
    askingPrice: '',
    startingBidPrice: '',
    engagementRate: '',
    contentPolicy: false,
    analytics: false,
  })
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [listingCreated, setListingCreated] = useState(false)
  const [errors, setErrors] = useState<FormError[]>([])

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
    const { name, value, type } = e.target
    const checkboxValue = (e.target as HTMLInputElement).checked
    setFormData((prev) => ({
      ...prev,
      [name]: type === 'checkbox' ? checkboxValue : value,
    }))
    // Clear error for this field when user starts editing
    setErrors((prev) => prev.filter((err) => err.field !== name))
  }

  const handlePlatformSelect = (platformId: string) => {
    const platform = PLATFORMS.find((p) => p.id === platformId)
    setFormData((prev) => ({
      ...prev,
      platform: platform?.name || '',
    }))
    setErrors((prev) => prev.filter((err) => err.field !== 'platform'))
  }

  const validateStep = (stepNum: number): boolean => {
    const newErrors: FormError[] = []

    if (stepNum === 1) {
      if (!formData.platform) {
        newErrors.push({ field: 'platform', message: 'Please select a platform' })
      }
    } else if (stepNum === 2) {
      if (!formData.title) {
        newErrors.push({ field: 'title', message: 'Account title is required' })
      }
      if (!formData.description) {
        newErrors.push({ field: 'description', message: 'Description is required' })
      }
      if (!formData.niche) {
        newErrors.push({ field: 'niche', message: 'Please select a niche' })
      }
    } else if (stepNum === 3) {
      if (!formData.subscribers) {
        newErrors.push({ field: 'subscribers', message: 'Subscriber count is required' })
      }
      if (!formData.monthlyViews) {
        newErrors.push({ field: 'monthlyViews', message: 'Monthly views is required' })
      }
      if (!formData.monthlyEarnings) {
        newErrors.push({ field: 'monthlyEarnings', message: 'Monthly earnings is required' })
      }
    } else if (stepNum === 4) {
      if (formData.saleType === 'fixed' && !formData.askingPrice) {
        newErrors.push({ field: 'askingPrice', message: 'Asking price is required' })
      }
      if (formData.saleType === 'auction' && !formData.startingBidPrice) {
        newErrors.push({ field: 'startingBidPrice', message: 'Starting bid price is required' })
      }
      if (!formData.contentPolicy) {
        newErrors.push({ field: 'contentPolicy', message: 'You must confirm content policy compliance' })
      }
      if (!formData.analytics) {
        newErrors.push({ field: 'analytics', message: 'You must agree to share analytics' })
      }
    }

    setErrors(newErrors)
    return newErrors.length === 0
  }

  const handleNext = () => {
    if (validateStep(step)) {
      setStep(step + 1)
    }
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!validateStep(4)) {
      return
    }

    setIsSubmitting(true)
    setTimeout(() => {
      setIsSubmitting(false)
      setListingCreated(true)
    }, 1500)
  }

  const hasFieldError = (fieldName: string) => {
    return errors.some((err) => err.field === fieldName)
  }

  const getFieldError = (fieldName: string) => {
    return errors.find((err) => err.field === fieldName)?.message
  }

  if (listingCreated) {
    return (
      <div className="max-w-2xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center py-8 sm:py-12 space-y-4 sm:space-y-6">
          <div className="flex justify-center">
            <div className="w-14 h-14 sm:w-16 sm:h-16 bg-green-100 rounded-full flex items-center justify-center">
              <CheckCircle className="h-7 w-7 sm:h-8 sm:w-8 text-green-600" />
            </div>
          </div>
          <div className="space-y-2">
            <h1 className="text-2xl sm:text-3xl font-bold text-gray-900">Listing Created Successfully!</h1>
            <p className="text-sm sm:text-base lg:text-lg text-gray-600">Your account listing has been created and is pending verification</p>
          </div>

          <Card className="bg-blue-50 border-blue-200">
            <CardContent className="pt-6 space-y-3">
              <div className="text-left space-y-3">
                <div className="flex items-start gap-3">
                  <CheckCircle className="h-5 w-5 text-green-600 flex-shrink-0 mt-0.5" />
                  <div>
                    <p className="font-medium text-gray-900">Listing Created</p>
                    <p className="text-sm text-gray-600">{formData.title}</p>
                  </div>
                </div>
                <div className="flex items-start gap-3">
                  <AlertCircle className="h-5 w-5 text-yellow-600 flex-shrink-0 mt-0.5" />
                  <div>
                    <p className="font-medium text-gray-900">Pending Verification</p>
                    <p className="text-sm text-gray-600">Our team will verify your account within 24-48 hours</p>
                  </div>
                </div>
                <div className="flex items-start gap-3">
                  <Info className="h-5 w-5 text-blue-600 flex-shrink-0 mt-0.5" />
                  <div>
                    <p className="font-medium text-gray-900">Sale Type: {formData.saleType === 'fixed' ? 'Fixed Price' : 'Auction'}</p>
                    <p className="text-sm text-gray-600">
                      {formData.saleType === 'fixed'
                        ? `Listed at ${formData.askingPrice} DT`
                        : `Starting bid at ${formData.startingBidPrice} DT`}
                    </p>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>

          <Alert className="bg-green-50 border-green-200">
            <CheckCircle className="h-4 w-4 text-green-600" />
            <AlertDescription className="text-green-900">
              Check your email for verification instructions. You'll receive updates on your listing status.
            </AlertDescription>
          </Alert>

          <div className="flex gap-4 justify-center pt-6">
            <Button onClick={() => router.push('/marketplace/my-listings')} className="bg-blue-600 hover:bg-blue-700">
              View My Listings
            </Button>
            <Button onClick={() => router.push('/marketplace')} variant="outline">
              Browse Marketplace
            </Button>
          </div>
        </div>
      </div>
    )
  }

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
      <button
        onClick={() => router.back()}
        className="flex items-center gap-2 text-blue-600 hover:text-blue-700 font-medium mb-4 sm:mb-6 text-sm sm:text-base"
      >
        <ArrowLeft className="h-4 w-4 sm:h-5 sm:w-5" />
        Back to Marketplace
      </button>

      <div className="space-y-6 sm:space-y-8">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Create New Listing</h1>
          <p className="text-gray-600 mt-2">List your social media account for sale in minutes</p>
        </div>

        {/* Progress Steps */}
        <div className="flex items-center justify-between">
          {[1, 2, 3, 4].map((s) => (
            <div key={s} className="flex items-center flex-1">
              <div
                className={`w-10 h-10 rounded-full flex items-center justify-center font-semibold transition-all ${
                  s === step
                    ? 'bg-blue-600 text-white'
                    : s < step
                      ? 'bg-green-600 text-white'
                      : 'bg-gray-200 text-gray-600'
                }`}
              >
                {s < step ? '✓' : s}
              </div>
              {s < 4 && (
                <div className={`flex-1 h-1 mx-2 ${s < step ? 'bg-green-600' : 'bg-gray-200'}`} />
              )}
            </div>
          ))}
        </div>

        {/* Global Errors Display */}
        {errors.length > 0 && (
          <Alert className="bg-amber-50 border-amber-200">
            <AlertCircle className="h-4 w-4 text-amber-600" />
            <AlertDescription className="text-amber-900">
              <p className="font-semibold mb-1">Please fix the following issues:</p>
              <ul className="space-y-1 text-sm">
                {errors.map((err, i) => (
                  <li key={i} className="flex items-center gap-2">
                    <span className="w-1 h-1 bg-amber-600 rounded-full" />
                    {err.message}
                  </li>
                ))}
              </ul>
            </AlertDescription>
          </Alert>
        )}

        <form onSubmit={handleSubmit} className="space-y-6">
          {/* Step 1: Platform Selection */}
          {step === 1 && (
            <Card>
              <CardHeader>
                <CardTitle>Select Platform</CardTitle>
                <CardDescription>Which platform is your account on?</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                  {PLATFORMS.map((platform) => (
                    <button
                      key={platform.id}
                      type="button"
                      onClick={() => handlePlatformSelect(platform.id)}
                      className={`p-6 rounded-lg border-2 transition-all ${
                        formData.platform === platform.name
                          ? 'border-blue-500 bg-blue-50'
                          : 'border-gray-200 hover:border-gray-300'
                      }`}
                    >
                      <div className="text-3xl mb-2">{platform.icon}</div>
                      <p className="font-semibold text-gray-900">{platform.name}</p>
                    </button>
                  ))}
                </div>
              </CardContent>
            </Card>
          )}

          {/* Step 2: Account Details */}
          {step === 2 && (
            <div className="space-y-6">
              <Card>
                <CardHeader>
                  <CardTitle>Account Details</CardTitle>
                  <CardDescription>Tell us about your {formData.platform} account</CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div>
                    <label className="text-sm font-medium text-gray-900 block mb-2">
                      Account Title
                    </label>
                    <input
                      type="text"
                      name="title"
                      placeholder="e.g., YouTube Channel - 150K Tech Reviews"
                      value={formData.title}
                      onChange={handleChange}
                      className={`w-full px-3 py-2 border rounded-lg focus:outline-none focus:ring-2 transition-colors ${
                        hasFieldError('title')
                          ? 'border-amber-200 bg-amber-50 focus:ring-amber-300'
                          : 'border-gray-200 focus:ring-blue-500'
                      }`}
                    />
                    {hasFieldError('title') && (
                      <p className="text-sm text-amber-700 mt-1 flex items-center gap-1">
                        <AlertCircle className="h-3.5 w-3.5" />
                        {getFieldError('title')}
                      </p>
                    )}
                  </div>

                  <div>
                    <label className="text-sm font-medium text-gray-900 block mb-2">
                      Description
                    </label>
                    <textarea
                      name="description"
                      placeholder="Describe your account, content style, audience demographics, etc."
                      value={formData.description}
                      onChange={handleChange}
                      rows={4}
                      className={`w-full px-3 py-2 border rounded-lg focus:outline-none focus:ring-2 transition-colors ${
                        hasFieldError('description')
                          ? 'border-amber-200 bg-amber-50 focus:ring-amber-300'
                          : 'border-gray-200 focus:ring-blue-500'
                      }`}
                    />
                    {hasFieldError('description') && (
                      <p className="text-sm text-amber-700 mt-1 flex items-center gap-1">
                        <AlertCircle className="h-3.5 w-3.5" />
                        {getFieldError('description')}
                      </p>
                    )}
                  </div>

                  <div>
                    <label className="text-sm font-medium text-gray-900 block mb-2">
                      Niche / Category
                    </label>
                    <select
                      name="niche"
                      value={formData.niche}
                      onChange={handleChange}
                      className={`w-full px-3 py-2 border rounded-lg focus:outline-none focus:ring-2 transition-colors ${
                        hasFieldError('niche')
                          ? 'border-amber-200 bg-amber-50 focus:ring-amber-300'
                          : 'border-gray-200 focus:ring-blue-500'
                      }`}
                    >
                      <option value="">Select a niche</option>
                      {NICHES.map((niche) => (
                        <option key={niche} value={niche}>
                          {niche}
                        </option>
                      ))}
                    </select>
                    {hasFieldError('niche') && (
                      <p className="text-sm text-amber-700 mt-1 flex items-center gap-1">
                        <AlertCircle className="h-3.5 w-3.5" />
                        {getFieldError('niche')}
                      </p>
                    )}
                  </div>
                </CardContent>
              </Card>
            </div>
          )}

          {/* Step 3: Metrics & Analytics */}
          {step === 3 && (
            <div className="space-y-6">
              <Card>
                <CardHeader>
                  <CardTitle>Account Metrics</CardTitle>
                  <CardDescription>Provide your account's performance data</CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                      <label className="text-sm font-medium text-gray-900 block mb-2">
                        Total Followers / Subscribers
                      </label>
                      <input
                        type="text"
                        name="subscribers"
                        placeholder="e.g., 150000"
                        value={formData.subscribers}
                        onChange={handleChange}
                        className={`w-full px-3 py-2 border rounded-lg focus:outline-none focus:ring-2 transition-colors ${
                          hasFieldError('subscribers')
                            ? 'border-amber-200 bg-amber-50 focus:ring-amber-300'
                            : 'border-gray-200 focus:ring-blue-500'
                        }`}
                      />
                      {hasFieldError('subscribers') && (
                        <p className="text-sm text-amber-700 mt-1 flex items-center gap-1">
                          <AlertCircle className="h-3.5 w-3.5" />
                          {getFieldError('subscribers')}
                        </p>
                      )}
                    </div>

                    <div>
                      <label className="text-sm font-medium text-gray-900 block mb-2">
                        Monthly Views / Impressions
                      </label>
                      <input
                        type="text"
                        name="monthlyViews"
                        placeholder="e.g., 500000"
                        value={formData.monthlyViews}
                        onChange={handleChange}
                        className={`w-full px-3 py-2 border rounded-lg focus:outline-none focus:ring-2 transition-colors ${
                          hasFieldError('monthlyViews')
                            ? 'border-amber-200 bg-amber-50 focus:ring-amber-300'
                            : 'border-gray-200 focus:ring-blue-500'
                        }`}
                      />
                      {hasFieldError('monthlyViews') && (
                        <p className="text-sm text-amber-700 mt-1 flex items-center gap-1">
                          <AlertCircle className="h-3.5 w-3.5" />
                          {getFieldError('monthlyViews')}
                        </p>
                      )}
                    </div>

                    <div>
                      <label className="text-sm font-medium text-gray-900 block mb-2">
                        Average Engagement Rate (%)
                      </label>
                      <input
                        type="text"
                        name="engagementRate"
                        placeholder="e.g., 8.5"
                        value={formData.engagementRate}
                        onChange={handleChange}
                        className="w-full px-3 py-2 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                      />
                    </div>

                    <div>
                      <label className="text-sm font-medium text-gray-900 block mb-2">
                        Monthly Earnings (Estimated)
                      </label>
                      <input
                        type="text"
                        name="monthlyEarnings"
                        placeholder="e.g., $2500"
                        value={formData.monthlyEarnings}
                        onChange={handleChange}
                        className={`w-full px-3 py-2 border rounded-lg focus:outline-none focus:ring-2 transition-colors ${
                          hasFieldError('monthlyEarnings')
                            ? 'border-amber-200 bg-amber-50 focus:ring-amber-300'
                            : 'border-gray-200 focus:ring-blue-500'
                        }`}
                      />
                      {hasFieldError('monthlyEarnings') && (
                        <p className="text-sm text-amber-700 mt-1 flex items-center gap-1">
                          <AlertCircle className="h-3.5 w-3.5" />
                          {getFieldError('monthlyEarnings')}
                        </p>
                      )}
                    </div>
                  </div>

                  <Alert className="bg-blue-50 border-blue-200">
                    <AlertCircle className="h-4 w-4 text-blue-600" />
                    <AlertDescription className="text-blue-900">
                      Be honest with your metrics. We verify all claims during the review process.
                    </AlertDescription>
                  </Alert>
                </CardContent>
              </Card>
            </div>
          )}

          {/* Step 4: Sale Type & Pricing */}
          {step === 4 && (
            <div className="space-y-6">
              <Card>
                <CardHeader>
                  <CardTitle>Sale Type</CardTitle>
                  <CardDescription>Choose how you want to sell your account</CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="space-y-3">
                    <label className="flex items-center p-4 border-2 border-gray-200 rounded-lg cursor-pointer hover:border-gray-300 transition-colors"
                      style={formData.saleType === 'fixed' ? { borderColor: '#3b82f6', backgroundColor: '#eff6ff' } : {}}
                    >
                      <input
                        type="radio"
                        name="saleType"
                        value="fixed"
                        checked={formData.saleType === 'fixed'}
                        onChange={handleChange}
                        className="w-4 h-4 accent-blue-600"
                      />
                      <div className="ml-3">
                        <p className="font-semibold text-gray-900">Fixed Price</p>
                        <p className="text-sm text-gray-600">Set a fixed price and wait for a buyer</p>
                      </div>
                    </label>

                    <label className="flex items-center p-4 border-2 border-gray-200 rounded-lg cursor-pointer hover:border-gray-300 transition-colors"
                      style={formData.saleType === 'auction' ? { borderColor: '#3b82f6', backgroundColor: '#eff6ff' } : {}}
                    >
                      <input
                        type="radio"
                        name="saleType"
                        value="auction"
                        checked={formData.saleType === 'auction'}
                        onChange={handleChange}
                        className="w-4 h-4 accent-blue-600"
                      />
                      <div className="ml-3">
                        <p className="font-semibold text-gray-900">Auction</p>
                        <p className="text-sm text-gray-600">Set a starting bid and let buyers bid up</p>
                      </div>
                    </label>
                  </div>
                </CardContent>
              </Card>

              {/* Fixed Price */}
              {formData.saleType === 'fixed' && (
                <Card>
                  <CardHeader>
                    <CardTitle>Asking Price</CardTitle>
                    <CardDescription>Set your asking price in Tunisian Dinars</CardDescription>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    <div>
                      <label className="text-sm font-medium text-gray-900 block mb-2">
                        Asking Price (DT)
                      </label>
                      <div className="relative">
                        <span className="absolute left-3 top-2.5 text-gray-600 font-semibold">DT</span>
                        <input
                          type="number"
                          name="askingPrice"
                          placeholder="15000"
                          value={formData.askingPrice}
                          onChange={handleChange}
                          className={`w-full pl-12 px-3 py-2 border rounded-lg focus:outline-none focus:ring-2 transition-colors ${
                            hasFieldError('askingPrice')
                              ? 'border-amber-200 bg-amber-50 focus:ring-amber-300'
                              : 'border-gray-200 focus:ring-blue-500'
                          }`}
                        />
                      </div>
                      {hasFieldError('askingPrice') && (
                        <p className="text-sm text-amber-700 mt-1 flex items-center gap-1">
                          <AlertCircle className="h-3.5 w-3.5" />
                          {getFieldError('askingPrice')}
                        </p>
                      )}
                    </div>

                    <div className="space-y-3 p-4 bg-blue-50 rounded-lg">
                      <h4 className="font-semibold text-gray-900">Price Recommendation</h4>
                      <p className="text-sm text-gray-700">
                        Based on your account metrics, we recommend listing between{' '}
                        <span className="font-semibold text-blue-600">12,000 - 18,000 DT</span>
                      </p>
                    </div>
                  </CardContent>
                </Card>
              )}

              {/* Auction */}
              {formData.saleType === 'auction' && (
                <Card>
                  <CardHeader>
                    <CardTitle>Auction Details</CardTitle>
                    <CardDescription>Set the starting bid price for your account</CardDescription>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    <div>
                      <label className="text-sm font-medium text-gray-900 block mb-2">
                        Starting Bid Price (DT)
                      </label>
                      <div className="relative">
                        <span className="absolute left-3 top-2.5 text-gray-600 font-semibold">DT</span>
                        <input
                          type="number"
                          name="startingBidPrice"
                          placeholder="10000"
                          value={formData.startingBidPrice}
                          onChange={handleChange}
                          className={`w-full pl-12 px-3 py-2 border rounded-lg focus:outline-none focus:ring-2 transition-colors ${
                            hasFieldError('startingBidPrice')
                              ? 'border-amber-200 bg-amber-50 focus:ring-amber-300'
                              : 'border-gray-200 focus:ring-blue-500'
                          }`}
                        />
                      </div>
                      {hasFieldError('startingBidPrice') && (
                        <p className="text-sm text-amber-700 mt-1 flex items-center gap-1">
                          <AlertCircle className="h-3.5 w-3.5" />
                          {getFieldError('startingBidPrice')}
                        </p>
                      )}
                    </div>

                    <Alert className="bg-blue-50 border-blue-200">
                      <Info className="h-4 w-4 text-blue-600" />
                      <AlertDescription className="text-blue-900">
                        You'll be notified whenever someone places a new bid. The auction runs for 7 days from the date it goes live after verification.
                      </AlertDescription>
                    </Alert>
                  </CardContent>
                </Card>
              )}

              <Card>
                <CardHeader>
                  <CardTitle>Verification & Compliance</CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="flex items-start gap-3">
                    <input
                      type="checkbox"
                      id="contentPolicy"
                      name="contentPolicy"
                      checked={formData.contentPolicy}
                      onChange={handleChange}
                      className="mt-1 w-4 h-4 accent-blue-600"
                    />
                    <label htmlFor="contentPolicy" className="text-sm text-gray-700 cursor-pointer">
                      My account complies with platform content policies and community guidelines
                    </label>
                  </div>
                  {hasFieldError('contentPolicy') && (
                    <p className="text-sm text-amber-700 flex items-center gap-1 -mt-3">
                      <AlertCircle className="h-3.5 w-3.5" />
                      {getFieldError('contentPolicy')}
                    </p>
                  )}

                  <div className="flex items-start gap-3">
                    <input
                      type="checkbox"
                      id="analytics"
                      name="analytics"
                      checked={formData.analytics}
                      onChange={handleChange}
                      className="mt-1 w-4 h-4 accent-blue-600"
                    />
                    <label htmlFor="analytics" className="text-sm text-gray-700 cursor-pointer">
                      I agree to share analytics and account ownership documentation for verification
                    </label>
                  </div>
                  {hasFieldError('analytics') && (
                    <p className="text-sm text-amber-700 flex items-center gap-1 -mt-3">
                      <AlertCircle className="h-3.5 w-3.5" />
                      {getFieldError('analytics')}
                    </p>
                  )}

                  <Alert className="bg-green-50 border-green-200">
                    <CheckCircle className="h-4 w-4 text-green-600" />
                    <AlertDescription className="text-green-900">
                      All listings are verified before being published. This typically takes 24-48 hours.
                    </AlertDescription>
                  </Alert>
                </CardContent>
              </Card>
            </div>
          )}

          {/* Navigation Buttons */}
          <div className="flex gap-4 justify-between pt-6">
            <Button
              type="button"
              variant="outline"
              onClick={() => setStep(Math.max(1, step - 1))}
              disabled={step === 1}
            >
              Previous
            </Button>

            {step < 4 ? (
              <Button
                type="button"
                onClick={handleNext}
                className="bg-blue-600 hover:bg-blue-700"
              >
                Next
              </Button>
            ) : (
              <Button
                type="submit"
                disabled={isSubmitting}
                className="bg-green-600 hover:bg-green-700"
              >
                {isSubmitting ? 'Creating Listing...' : 'Create Listing'}
              </Button>
            )}
          </div>
        </form>
      </div>
    </div>
  )
}
