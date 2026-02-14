'use client'

import React from "react"

import { useState } from 'react'
import { useParams, useRouter } from 'next/navigation'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { Alert, AlertDescription } from '@/components/ui/alert'
import { ArrowLeft, CheckCircle, Heart, Share2, AlertCircle, TrendingUp } from 'lucide-react'
import { useTheme } from '@/lib/theme-context'

const MOCK_LISTING = {
  id: '1',
  title: 'YouTube Channel - 150K Subscribers',
  platform: 'YouTube',
  subscribers: '150,000',
  niche: 'Technology',
  monthlyViews: '500,000',
  monthlyEarnings: '$2,500',
  saleType: 'auction', // or 'fixed'
  askingPrice: 15000,
  startingBidPrice: 12000,
  currentHighestBid: 14500,
  currentBidder: 'Anonymous Buyer', // Don't show real identity
  bidsCount: 8,
  auctionEndsAt: '2024-02-20T18:00:00Z',
  sellerRating: 4.8,
  sellerReviews: 24,
  verified: true,
  createdAt: '2023-03-15',
  description: 'Professional YouTube channel focused on technology reviews and tutorials. Well-established audience with high engagement rates.',

  analytics: {
    engagementRate: '8.5%',
    avgViewDuration: '4:32',
    subscriberGrowth: '+2,500/month',
    topVideos: [
      { title: 'Top Video 1', views: '150K' },
      { title: 'Top Video 2', views: '125K' },
      { title: 'Top Video 3', views: '98K' },
    ],
  },

  verification: {
    analyticsVerified: true,
    ownershipVerified: true,
    monetizationVerified: true,
    contentAuditPassed: true,
  },

  requirements: [
    'Valid account ownership documentation',
    'Analytics screenshot verification',
    'Content policy compliance confirmation',
    'Banking information for payment setup',
  ],
}

export default function ListingDetailsPage() {
  const router = useRouter()
  const params = useParams()
  const { theme } = useTheme()
  const isDark = theme === 'dark'
  const [isWishlisted, setIsWishlisted] = useState(false)

  const handlePurchaseClick = () => {
    router.push(`/marketplace/${params.id}/checkout`)
  }

  const getTimeRemaining = () => {
    const endDate = new Date(MOCK_LISTING.auctionEndsAt)
    const now = new Date()
    const diff = endDate.getTime() - now.getTime()
    const days = Math.floor(diff / (1000 * 60 * 60 * 24))
    const hours = Math.floor((diff % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60))
    return `${days}d ${hours}h`
  }

  return (
    <div className="space-y-6 sm:space-y-8">
      <button
        onClick={() => router.back()}
        className={`flex items-center gap-2 font-medium text-sm sm:text-base ${isDark ? 'text-purple-400 hover:text-purple-300' : 'text-purple-600 hover:text-purple-700'}`}
      >
        <ArrowLeft className="h-4 w-4 sm:h-5 sm:w-5" />
        Back to Listings
      </button>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 sm:gap-8">
        {/* Main Content */}
        <div className="lg:col-span-2 space-y-5 sm:space-y-6">
          {/* Header */}
          <div className="space-y-4">
            <div className="flex items-start justify-between gap-3 sm:gap-4">
              <div className="space-y-2 flex-1 min-w-0">
                <Badge className={`border-0 w-fit text-xs sm:text-sm ${isDark ? 'bg-red-900/50 text-red-300' : 'bg-red-100 text-red-800'}`}>
                  {MOCK_LISTING.platform}
                </Badge>
                <h1 className={`text-xl sm:text-2xl lg:text-3xl font-bold line-clamp-2 ${isDark ? 'text-white' : 'text-slate-900'}`}>{MOCK_LISTING.title}</h1>
                <p className={`text-xs sm:text-sm lg:text-base ${isDark ? 'text-slate-400' : 'text-slate-600'}`}>{MOCK_LISTING.niche}</p>
              </div>
              <button
                onClick={() => setIsWishlisted(!isWishlisted)}
                className={`p-2 sm:p-3 rounded-full transition-colors flex-shrink-0 ${isDark ? 'hover:bg-slate-800' : 'hover:bg-slate-100'}`}
              >
                <Heart
                  className={`h-5 w-5 sm:h-6 sm:w-6 ${isWishlisted ? 'fill-red-500 text-red-500' : isDark ? 'text-slate-400' : 'text-slate-400'}`}
                />
              </button>
            </div>

            {/* Seller Credibility */}
            <div className="flex flex-col sm:flex-row sm:items-center gap-3 sm:gap-4 pt-2">
              <div>
                <p className={`text-xs sm:text-sm ${isDark ? 'text-slate-400' : 'text-slate-600'}`}>Seller Rating</p>
                <p className={`font-medium text-sm sm:text-base ${isDark ? 'text-white' : 'text-slate-900'}`}>⭐ {MOCK_LISTING.sellerRating}/5 ({MOCK_LISTING.sellerReviews} reviews)</p>
              </div>
              {MOCK_LISTING.verified && (
                <Badge className={`border-0 ${isDark ? 'bg-green-900/50 text-green-300' : 'bg-green-100 text-green-800'}`}>
                  <CheckCircle className="h-4 w-4 mr-1" />
                  Verified Seller
                </Badge>
              )}
            </div>
          </div>

          {/* Pricing Card - Dynamic based on sale type */}
          {MOCK_LISTING.saleType === 'fixed' ? (
            <Card className={`border-2 ${isDark ? 'border-purple-700/50 bg-purple-950/30' : 'border-purple-200 bg-purple-50'}`}>
              <CardContent className="pt-6">
                <div className="flex items-end justify-between gap-4">
                  <div>
                    <p className={`text-sm mb-1 ${isDark ? 'text-slate-400' : 'text-slate-600'}`}>Fixed Price</p>
                    <p className="text-4xl font-bold text-purple-500">
                      {MOCK_LISTING.askingPrice.toLocaleString()} DT
                    </p>
                  </div>
                  <div className="text-right">
                    <p className={`text-sm mb-1 ${isDark ? 'text-slate-400' : 'text-slate-600'}`}>Monthly Revenue</p>
                    <p className={`text-2xl font-bold ${isDark ? 'text-white' : 'text-slate-900'}`}>
                      {MOCK_LISTING.monthlyEarnings}
                    </p>
                  </div>
                </div>
              </CardContent>
            </Card>
          ) : (
            <Card className={`border-2 ${isDark ? 'border-amber-700/50 bg-amber-950/30' : 'border-amber-200 bg-amber-50'}`}>
              <CardContent className="pt-6 space-y-4">
                <div className="grid grid-cols-3 gap-4">
                  <div>
                    <p className={`text-xs mb-1 ${isDark ? 'text-slate-400' : 'text-slate-600'}`}>Starting Bid</p>
                    <p className={`text-2xl font-bold ${isDark ? 'text-white' : 'text-slate-900'}`}>
                      {MOCK_LISTING.startingBidPrice.toLocaleString()} DT
                    </p>
                  </div>
                  <div>
                    <p className={`text-xs mb-1 ${isDark ? 'text-slate-400' : 'text-slate-600'}`}>Current Highest Bid</p>
                    <p className="text-2xl font-bold text-amber-500">
                      {MOCK_LISTING.currentHighestBid.toLocaleString()} DT
                    </p>
                    <p className={`text-xs mt-1 ${isDark ? 'text-slate-500' : 'text-slate-600'}`}>{MOCK_LISTING.bidsCount} bids</p>
                  </div>
                  <div>
                    <p className={`text-xs mb-1 ${isDark ? 'text-slate-400' : 'text-slate-600'}`}>Time Remaining</p>
                    <p className="text-2xl font-bold text-amber-500">
                      {getTimeRemaining()}
                    </p>
                  </div>
                </div>
              </CardContent>
            </Card>
          )}

          {/* Key Metrics */}
          <Card className={isDark ? 'bg-slate-900 border-purple-900/30' : ''}>
            <CardHeader>
              <CardTitle className={isDark ? 'text-white' : ''}>Account Metrics</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                <div className={`space-y-1 p-3 rounded-lg ${isDark ? 'bg-slate-800' : 'bg-slate-50'}`}>
                  <p className={`text-xs font-medium ${isDark ? 'text-slate-400' : 'text-slate-600'}`}>Followers</p>
                  <p className={`text-lg font-bold ${isDark ? 'text-white' : ''}`}>{MOCK_LISTING.subscribers}</p>
                </div>
                <div className={`space-y-1 p-3 rounded-lg ${isDark ? 'bg-slate-800' : 'bg-slate-50'}`}>
                  <p className={`text-xs font-medium ${isDark ? 'text-slate-400' : 'text-slate-600'}`}>Monthly Views</p>
                  <p className={`text-lg font-bold ${isDark ? 'text-white' : ''}`}>{MOCK_LISTING.monthlyViews}</p>
                </div>
                <div className={`space-y-1 p-3 rounded-lg ${isDark ? 'bg-slate-800' : 'bg-slate-50'}`}>
                  <p className={`text-xs font-medium ${isDark ? 'text-slate-400' : 'text-slate-600'}`}>Engagement Rate</p>
                  <p className={`text-lg font-bold ${isDark ? 'text-white' : ''}`}>{MOCK_LISTING.analytics.engagementRate}</p>
                </div>
                <div className={`space-y-1 p-3 rounded-lg ${isDark ? 'bg-slate-800' : 'bg-slate-50'}`}>
                  <p className={`text-xs font-medium ${isDark ? 'text-slate-400' : 'text-slate-600'}`}>Subscriber Growth</p>
                  <p className="text-lg font-bold text-green-500">
                    {MOCK_LISTING.analytics.subscriberGrowth}
                  </p>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Tabs */}
          <Tabs defaultValue="overview" className="space-y-6">
            <TabsList className={`grid w-full grid-cols-3 ${isDark ? 'bg-slate-800' : ''}`}>
              <TabsTrigger value="overview">Overview</TabsTrigger>
              <TabsTrigger value="analytics">Analytics</TabsTrigger>
              <TabsTrigger value="verification">Verification</TabsTrigger>
            </TabsList>

            <TabsContent value="overview" className="space-y-4">
              <Card className={isDark ? 'bg-slate-900 border-purple-900/30' : ''}>
                <CardHeader>
                  <CardTitle className={isDark ? 'text-white' : ''}>About This Account</CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  <p className={isDark ? 'text-slate-300' : 'text-slate-700'}>{MOCK_LISTING.description}</p>

                  <div className="space-y-3 pt-4">
                    <h4 className={`font-semibold ${isDark ? 'text-white' : 'text-slate-900'}`}>What You'll Get:</h4>
                    <ul className="space-y-2">
                      <li className="flex items-start gap-3">
                        <CheckCircle className="h-5 w-5 text-green-500 flex-shrink-0 mt-0.5" />
                        <span className={isDark ? 'text-slate-300' : 'text-slate-700'}>Full account ownership transfer</span>
                      </li>
                      <li className="flex items-start gap-3">
                        <CheckCircle className="h-5 w-5 text-green-500 flex-shrink-0 mt-0.5" />
                        <span className={isDark ? 'text-slate-300' : 'text-slate-700'}>All credentials and access information</span>
                      </li>
                      <li className="flex items-start gap-3">
                        <CheckCircle className="h-5 w-5 text-green-500 flex-shrink-0 mt-0.5" />
                        <span className={isDark ? 'text-slate-300' : 'text-slate-700'}>Monetization setup assistance</span>
                      </li>
                      <li className="flex items-start gap-3">
                        <CheckCircle className="h-5 w-5 text-green-500 flex-shrink-0 mt-0.5" />
                        <span className={isDark ? 'text-slate-300' : 'text-slate-700'}>30-day money-back guarantee</span>
                      </li>
                    </ul>
                  </div>
                </CardContent>
              </Card>
            </TabsContent>

            <TabsContent value="analytics" className="space-y-4">
              <Card className={isDark ? 'bg-slate-900 border-purple-900/30' : ''}>
                <CardHeader>
                  <CardTitle className={isDark ? 'text-white' : ''}>Performance Analytics</CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="space-y-4">
                    <div>
                      <p className={`font-medium mb-2 ${isDark ? 'text-white' : 'text-slate-900'}`}>Top Performing Videos</p>
                      <div className="space-y-2">
                        {MOCK_LISTING.analytics.topVideos.map((video, i) => (
                          <div key={i} className={`flex items-center justify-between p-3 rounded-lg ${isDark ? 'bg-slate-800' : 'bg-slate-50'}`}>
                            <span className={isDark ? 'text-slate-300' : 'text-slate-700'}>{video.title}</span>
                            <span className={`font-semibold ${isDark ? 'text-white' : 'text-slate-900'}`}>{video.views} views</span>
                          </div>
                        ))}
                      </div>
                    </div>
                    <div className="grid grid-cols-2 gap-4 pt-2">
                      <div className={`p-3 rounded-lg ${isDark ? 'bg-purple-950/50' : 'bg-purple-50'}`}>
                        <p className={`text-xs ${isDark ? 'text-slate-400' : 'text-slate-600'}`}>Avg Video Duration</p>
                        <p className="text-lg font-bold text-purple-500">
                          {MOCK_LISTING.analytics.avgViewDuration}
                        </p>
                      </div>
                      <div className={`p-3 rounded-lg ${isDark ? 'bg-green-950/50' : 'bg-green-50'}`}>
                        <p className={`text-xs ${isDark ? 'text-slate-400' : 'text-slate-600'}`}>Engagement Rate</p>
                        <p className="text-lg font-bold text-green-500">
                          {MOCK_LISTING.analytics.engagementRate}
                        </p>
                      </div>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </TabsContent>

            <TabsContent value="verification" className="space-y-4">
              <Card className={isDark ? 'bg-slate-900 border-purple-900/30' : ''}>
                <CardHeader>
                  <CardTitle className={isDark ? 'text-white' : ''}>Verification Status</CardTitle>
                </CardHeader>
                <CardContent className="space-y-3">
                  {Object.entries(MOCK_LISTING.verification).map(([key, verified]) => (
                    <div key={key} className={`flex items-center justify-between p-3 rounded-lg ${isDark ? 'bg-slate-800' : 'bg-slate-50'}`}>
                      <span className={`font-medium ${isDark ? 'text-slate-300' : 'text-slate-700'}`}>
                        {key.replace(/([A-Z])/g, ' $1').trim()}
                      </span>
                      {verified ? (
                        <Badge className={`border-0 ${isDark ? 'bg-green-900/50 text-green-300' : 'bg-green-100 text-green-800'}`}>
                          <CheckCircle className="h-4 w-4 mr-1" />
                          Verified
                        </Badge>
                      ) : (
                        <Badge className={`border-0 ${isDark ? 'bg-yellow-900/50 text-yellow-300' : 'bg-yellow-100 text-yellow-800'}`}>Pending</Badge>
                      )}
                    </div>
                  ))}
                </CardContent>
              </Card>

              <Alert className={isDark ? 'bg-slate-800 border-purple-900/30' : ''}>
                <AlertCircle className={`h-4 w-4 ${isDark ? 'text-purple-400' : ''}`} />
                <AlertDescription className={isDark ? 'text-slate-300' : ''}>
                  All accounts go through a thorough verification process to ensure authenticity and compliance with platform policies.
                </AlertDescription>
              </Alert>
            </TabsContent>
          </Tabs>
        </div>

        {/* Sidebar */}
        <div className="space-y-4">
          {/* CTA Card */}
          <Card className={`sticky top-24 border-2 ${isDark ? 'border-purple-700/50 bg-gradient-to-br from-purple-950/50 to-slate-900' : 'border-purple-200 bg-gradient-to-br from-purple-50 to-purple-100'}`}>
            <CardContent className="pt-6 space-y-4">
              <Button
                onClick={handlePurchaseClick}
                className="w-full h-11 bg-gradient-to-r from-purple-600 to-purple-700 hover:from-purple-700 hover:to-purple-800 text-white font-semibold text-base"
              >
                {MOCK_LISTING.saleType === 'auction' ? 'Place Bid' : 'Buy Now'}
              </Button>
              <Button variant="ghost" className={`w-full h-11 gap-2 ${isDark ? 'text-slate-300 hover:text-white hover:bg-slate-800' : ''}`}>
                <Share2 className="h-4 w-4" />
                Share Listing
              </Button>
            </CardContent>
          </Card>

          {/* Seller Credibility Card */}
          <Card className={isDark ? 'bg-slate-900 border-purple-900/30' : ''}>
            <CardHeader>
              <CardTitle className={`text-lg ${isDark ? 'text-white' : ''}`}>Seller Credibility</CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              <div>
                <p className={`text-xs mb-1 ${isDark ? 'text-slate-400' : 'text-slate-600'}`}>Seller Rating</p>
                <p className={`font-medium ${isDark ? 'text-white' : 'text-slate-900'}`}>⭐ {MOCK_LISTING.sellerRating}/5</p>
              </div>
              <div>
                <p className={`text-xs mb-1 ${isDark ? 'text-slate-400' : 'text-slate-600'}`}>Positive Reviews</p>
                <p className={`font-medium ${isDark ? 'text-white' : 'text-slate-900'}`}>{MOCK_LISTING.sellerReviews} verified reviews</p>
              </div>
              {MOCK_LISTING.verified && (
                <div className={`pt-2 border-t ${isDark ? 'border-purple-900/30' : 'border-slate-200'}`}>
                  <div className="flex items-center gap-2">
                    <CheckCircle className="h-5 w-5 text-green-500" />
                    <span className="text-sm font-medium text-green-500">Verified Seller</span>
                  </div>
                </div>
              )}
            </CardContent>
          </Card>

          {/* Auction Info Card - Only for auctions */}
          {MOCK_LISTING.saleType === 'auction' && (
            <Card className={`${isDark ? 'border-amber-700/50 bg-amber-950/30' : 'border-amber-200 bg-amber-50'}`}>
              <CardHeader>
                <CardTitle className={`text-lg flex items-center gap-2 ${isDark ? 'text-white' : ''}`}>
                  <TrendingUp className="h-5 w-5 text-amber-500" />
                  Auction Activity
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-3">
                <div>
                  <p className={`text-xs mb-1 ${isDark ? 'text-slate-400' : 'text-slate-600'}`}>Total Bids</p>
                  <p className="font-bold text-lg text-amber-500">{MOCK_LISTING.bidsCount} active bids</p>
                </div>
                <div>
                  <p className={`text-xs mb-1 ${isDark ? 'text-slate-400' : 'text-slate-600'}`}>Time Left</p>
                  <p className="font-bold text-lg text-amber-500">{getTimeRemaining()}</p>
                </div>
                <Alert className={`${isDark ? 'bg-slate-900 border-amber-700/50' : 'bg-white border-amber-200'}`}>
                  <AlertCircle className="h-4 w-4 text-amber-500" />
                  <AlertDescription className={`text-sm ${isDark ? 'text-amber-200' : 'text-amber-900'}`}>
                    Bidding is active. Your current highest bid is {MOCK_LISTING.currentHighestBid.toLocaleString()} DT.
                  </AlertDescription>
                </Alert>
              </CardContent>
            </Card>
          )}

          {/* Requirements Card */}
          <Card className={isDark ? 'bg-slate-900 border-purple-900/30' : ''}>
            <CardHeader>
              <CardTitle className={`text-lg ${isDark ? 'text-white' : ''}`}>Purchase Requirements</CardTitle>
            </CardHeader>
            <CardContent>
              <ul className="space-y-2">
                {MOCK_LISTING.requirements.map((req, i) => (
                  <li key={i} className="flex items-start gap-2 text-sm">
                    <CheckCircle className="h-4 w-4 text-purple-500 flex-shrink-0 mt-0.5" />
                    <span className={isDark ? 'text-slate-300' : 'text-slate-700'}>{req}</span>
                  </li>
                ))}
              </ul>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  )
}
