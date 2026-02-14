'use client'

import { useState } from 'react'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { Alert, AlertDescription } from '@/components/ui/alert'
import { Eye, Edit, Trash2, TrendingUp, AlertCircle, CheckCircle, Clock } from 'lucide-react'
import { useTheme } from '@/lib/theme-context'

// Mock data for user's listings
const MY_LISTINGS = [
  {
    id: '7',
    title: 'YouTube Channel - 150K Subscribers',
    platform: 'YouTube',
    status: 'active',
    price: 15000,
    views: 342,
    inquiries: 12,
    createdAt: '2024-01-15',
  },
  {
    id: '8',
    title: 'TikTok Account - 500K Followers',
    platform: 'TikTok',
    status: 'pending',
    price: 22000,
    views: 0,
    inquiries: 0,
    createdAt: '2024-01-20',
  },
  {
    id: '9',
    title: 'Instagram Beauty Account',
    platform: 'Instagram',
    status: 'sold',
    price: 14000,
    soldPrice: 14500,
    views: 512,
    inquiries: 18,
    soldDate: '2024-01-18',
  },
]

// Mock data for purchases
const MY_PURCHASES = [
  {
    id: 'p1',
    title: 'YouTube Channel - 250K Subscribers',
    platform: 'YouTube',
    seller: 'Karim B.',
    price: 18500,
    purchaseDate: '2024-01-10',
    status: 'transferred',
  },
  {
    id: 'p2',
    title: 'Instagram Lifestyle Account',
    platform: 'Instagram',
    seller: 'Leila H.',
    price: 12000,
    purchaseDate: '2024-01-05',
    status: 'in-progress',
  },
]

const STATUS_CONFIG = {
  active: { light: 'bg-green-100 text-green-800', dark: 'bg-green-900/50 text-green-300', label: 'Active' },
  pending: { light: 'bg-yellow-100 text-yellow-800', dark: 'bg-yellow-900/50 text-yellow-300', label: 'Pending Review' },
  sold: { light: 'bg-purple-100 text-purple-800', dark: 'bg-purple-900/50 text-purple-300', label: 'Sold' },
  transferred: { light: 'bg-green-100 text-green-800', dark: 'bg-green-900/50 text-green-300', label: 'Transferred' },
  'in-progress': { light: 'bg-yellow-100 text-yellow-800', dark: 'bg-yellow-900/50 text-yellow-300', label: 'In Progress' },
}

export default function MyListingsPage() {
  const { theme } = useTheme()
  const isDark = theme === 'dark'
  const [listings, setListings] = useState(MY_LISTINGS)
  const [purchases, setPurchases] = useState(MY_PURCHASES)
  const [selectedTab, setSelectedTab] = useState('listings')

  const handleDeleteListing = (id: string) => {
    if (window.confirm('Are you sure you want to delete this listing?')) {
      setListings(listings.filter((l) => l.id !== id))
    }
  }

  const getStatusClass = (status: string) => {
    const config = STATUS_CONFIG[status as keyof typeof STATUS_CONFIG]
    return config ? (isDark ? config.dark : config.light) : ''
  }

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="space-y-2">
        <h1 className={`text-3xl font-bold ${isDark ? 'text-white' : 'text-slate-900'}`}>My Account</h1>
        <p className={isDark ? 'text-slate-400' : 'text-slate-600'}>Manage your listings and purchases</p>
      </div>

      {/* Quick Stats */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <Card className={isDark ? 'bg-slate-900 border-purple-900/30' : ''}>
          <CardContent className="pt-6">
            <div className="space-y-2">
              <p className={`text-sm font-medium ${isDark ? 'text-slate-400' : 'text-slate-600'}`}>Active Listings</p>
              <p className={`text-3xl font-bold ${isDark ? 'text-white' : 'text-slate-900'}`}>
                {listings.filter((l) => l.status === 'active').length}
              </p>
            </div>
          </CardContent>
        </Card>
        <Card className={isDark ? 'bg-slate-900 border-purple-900/30' : ''}>
          <CardContent className="pt-6">
            <div className="space-y-2">
              <p className={`text-sm font-medium ${isDark ? 'text-slate-400' : 'text-slate-600'}`}>Total Views</p>
              <p className="text-3xl font-bold text-purple-500">
                {listings.reduce((sum, l) => sum + l.views, 0)}
              </p>
            </div>
          </CardContent>
        </Card>
        <Card className={isDark ? 'bg-slate-900 border-purple-900/30' : ''}>
          <CardContent className="pt-6">
            <div className="space-y-2">
              <p className={`text-sm font-medium ${isDark ? 'text-slate-400' : 'text-slate-600'}`}>Inquiries</p>
              <p className="text-3xl font-bold text-amber-500">
                {listings.reduce((sum, l) => sum + l.inquiries, 0)}
              </p>
            </div>
          </CardContent>
        </Card>
        <Card className={isDark ? 'bg-slate-900 border-purple-900/30' : ''}>
          <CardContent className="pt-6">
            <div className="space-y-2">
              <p className={`text-sm font-medium ${isDark ? 'text-slate-400' : 'text-slate-600'}`}>Purchases</p>
              <p className="text-3xl font-bold text-green-500">{purchases.length}</p>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Tabs */}
      <Tabs value={selectedTab} onValueChange={setSelectedTab} className="space-y-6">
        <TabsList className={`grid w-full grid-cols-2 ${isDark ? 'bg-slate-800' : ''}`}>
          <TabsTrigger value="listings">My Listings</TabsTrigger>
          <TabsTrigger value="purchases">My Purchases</TabsTrigger>
        </TabsList>

        {/* My Listings Tab */}
        <TabsContent value="listings" className="space-y-6">
          {listings.length === 0 ? (
            <Card className={isDark ? 'bg-slate-900 border-purple-900/30' : ''}>
              <CardContent className="pt-12 text-center">
                <TrendingUp className={`h-12 w-12 mx-auto mb-4 ${isDark ? 'text-slate-700' : 'text-slate-300'}`} />
                <h3 className={`text-lg font-semibold mb-2 ${isDark ? 'text-white' : 'text-slate-900'}`}>No listings yet</h3>
                <p className={`mb-6 ${isDark ? 'text-slate-400' : 'text-slate-600'}`}>Create your first listing to start selling your social media accounts</p>
                <a href="/marketplace/create">
                  <Button className="bg-gradient-to-r from-purple-600 to-purple-700 hover:from-purple-700 hover:to-purple-800 text-white">Create Listing</Button>
                </a>
              </CardContent>
            </Card>
          ) : (
            <div className="space-y-4">
              {listings.map((listing) => {
                const statusConfig = STATUS_CONFIG[listing.status as keyof typeof STATUS_CONFIG]
                return (
                  <Card key={listing.id} className={`hover:shadow-md transition-shadow ${isDark ? 'bg-slate-900 border-purple-900/30 hover:border-purple-700/50' : ''}`}>
                    <CardContent className="pt-6">
                      <div className="flex items-start justify-between gap-4">
                        <div className="flex-1 min-w-0">
                          <div className="flex items-center gap-3 mb-2">
                            <h3 className={`text-lg font-semibold line-clamp-2 ${isDark ? 'text-white' : 'text-slate-900'}`}>{listing.title}</h3>
                            <Badge className={`${getStatusClass(listing.status)} border-0 flex-shrink-0`}>
                              {statusConfig.label}
                            </Badge>
                          </div>
                          <p className={`text-sm mb-4 ${isDark ? 'text-slate-400' : 'text-slate-600'}`}>{listing.platform}</p>

                          {listing.status === 'sold' && listing.soldDate && (
                            <div className="space-y-1 mb-3 text-sm">
                              <div className="flex items-center gap-2 text-green-500">
                                <CheckCircle className="h-4 w-4" />
                                <span>Sold on {listing.soldDate}</span>
                              </div>
                              <p className={isDark ? 'text-slate-400' : 'text-slate-600'}>
                                Listed: {listing.price.toLocaleString()} DT → Sold: {listing.soldPrice?.toLocaleString()} DT
                              </p>
                            </div>
                          )}

                          <div className={`grid grid-cols-3 gap-4 p-3 rounded-lg ${isDark ? 'bg-slate-800' : 'bg-slate-50'}`}>
                            <div>
                              <p className={`text-xs ${isDark ? 'text-slate-500' : 'text-slate-600'}`}>Views</p>
                              <p className={`font-semibold ${isDark ? 'text-white' : 'text-slate-900'}`}>{listing.views}</p>
                            </div>
                            <div>
                              <p className={`text-xs ${isDark ? 'text-slate-500' : 'text-slate-600'}`}>Inquiries</p>
                              <p className={`font-semibold ${isDark ? 'text-white' : 'text-slate-900'}`}>{listing.inquiries}</p>
                            </div>
                            <div>
                              <p className={`text-xs ${isDark ? 'text-slate-500' : 'text-slate-600'}`}>Listed Price</p>
                              <p className={`font-semibold ${isDark ? 'text-white' : 'text-slate-900'}`}>{listing.price.toLocaleString()} DT</p>
                            </div>
                          </div>
                        </div>

                        {/* Actions */}
                        <div className="flex gap-2 flex-shrink-0">
                          <Button size="sm" variant="outline" className={`gap-1 ${isDark ? 'border-purple-900/30 text-white hover:bg-slate-800' : ''}`}>
                            <Eye className="h-4 w-4" />
                            View
                          </Button>
                          {listing.status !== 'sold' && (
                            <>
                              <Button size="sm" variant="outline" className={`gap-1 ${isDark ? 'border-purple-900/30 text-white hover:bg-slate-800' : ''}`}>
                                <Edit className="h-4 w-4" />
                                Edit
                              </Button>
                              <Button
                                size="sm"
                                variant="outline"
                                className={`gap-1 text-red-500 hover:text-red-400 ${isDark ? 'border-purple-900/30 hover:bg-slate-800' : ''}`}
                                onClick={() => handleDeleteListing(listing.id)}
                              >
                                <Trash2 className="h-4 w-4" />
                                Delete
                              </Button>
                            </>
                          )}
                        </div>
                      </div>

                      {listing.status === 'pending' && (
                        <Alert className={`mt-4 ${isDark ? 'bg-yellow-950/30 border-yellow-700/50' : 'bg-yellow-50 border-yellow-200'}`}>
                          <Clock className="h-4 w-4 text-yellow-500" />
                          <AlertDescription className={isDark ? 'text-yellow-200' : 'text-yellow-900'}>
                            Your listing is being reviewed. We'll notify you within 24-48 hours.
                          </AlertDescription>
                        </Alert>
                      )}
                    </CardContent>
                  </Card>
                )
              })}
            </div>
          )}
        </TabsContent>

        {/* My Purchases Tab */}
        <TabsContent value="purchases" className="space-y-6">
          {purchases.length === 0 ? (
            <Card className={isDark ? 'bg-slate-900 border-purple-900/30' : ''}>
              <CardContent className="pt-12 text-center">
                <Eye className={`h-12 w-12 mx-auto mb-4 ${isDark ? 'text-slate-700' : 'text-slate-300'}`} />
                <h3 className={`text-lg font-semibold mb-2 ${isDark ? 'text-white' : 'text-slate-900'}`}>No purchases yet</h3>
                <p className={`mb-6 ${isDark ? 'text-slate-400' : 'text-slate-600'}`}>Browse the marketplace to find social media accounts for sale</p>
                <a href="/marketplace">
                  <Button className="bg-gradient-to-r from-purple-600 to-purple-700 hover:from-purple-700 hover:to-purple-800 text-white">Browse Marketplace</Button>
                </a>
              </CardContent>
            </Card>
          ) : (
            <div className="space-y-4">
              {purchases.map((purchase) => {
                const statusConfig = STATUS_CONFIG[purchase.status as keyof typeof STATUS_CONFIG]
                return (
                  <Card key={purchase.id} className={`hover:shadow-md transition-shadow ${isDark ? 'bg-slate-900 border-purple-900/30 hover:border-purple-700/50' : ''}`}>
                    <CardContent className="pt-6">
                      <div className="flex items-start justify-between gap-4">
                        <div className="flex-1">
                          <div className="flex items-center gap-3 mb-2">
                            <h3 className={`text-lg font-semibold line-clamp-2 ${isDark ? 'text-white' : 'text-slate-900'}`}>{purchase.title}</h3>
                            <Badge className={`${getStatusClass(purchase.status)} border-0 flex-shrink-0`}>
                              {statusConfig.label}
                            </Badge>
                          </div>

                          <div className={`grid grid-cols-2 md:grid-cols-4 gap-4 p-3 rounded-lg ${isDark ? 'bg-slate-800' : 'bg-slate-50'}`}>
                            <div>
                              <p className={`text-xs ${isDark ? 'text-slate-500' : 'text-slate-600'}`}>Platform</p>
                              <p className={`font-semibold ${isDark ? 'text-white' : 'text-slate-900'}`}>{purchase.platform}</p>
                            </div>
                            <div>
                              <p className={`text-xs ${isDark ? 'text-slate-500' : 'text-slate-600'}`}>Seller</p>
                              <p className={`font-semibold ${isDark ? 'text-white' : 'text-slate-900'}`}>{purchase.seller}</p>
                            </div>
                            <div>
                              <p className={`text-xs ${isDark ? 'text-slate-500' : 'text-slate-600'}`}>Price Paid</p>
                              <p className={`font-semibold ${isDark ? 'text-white' : 'text-slate-900'}`}>{purchase.price.toLocaleString()} DT</p>
                            </div>
                            <div>
                              <p className={`text-xs ${isDark ? 'text-slate-500' : 'text-slate-600'}`}>Purchase Date</p>
                              <p className={`font-semibold ${isDark ? 'text-white' : 'text-slate-900'}`}>{purchase.purchaseDate}</p>
                            </div>
                          </div>
                        </div>

                        {/* Actions */}
                        <div className="flex gap-2 flex-shrink-0">
                          <Button size="sm" variant="outline" className={`gap-1 ${isDark ? 'border-purple-900/30 text-white hover:bg-slate-800' : ''}`}>
                            <Eye className="h-4 w-4" />
                            Details
                          </Button>
                        </div>
                      </div>

                      {purchase.status === 'in-progress' && (
                        <Alert className={`mt-4 ${isDark ? 'bg-purple-950/30 border-purple-700/50' : 'bg-purple-50 border-purple-200'}`}>
                          <AlertCircle className="h-4 w-4 text-purple-500" />
                          <AlertDescription className={isDark ? 'text-purple-200' : 'text-purple-900'}>
                            Account transfer in progress. The seller will complete the handover within 24 hours. Check your email for updates.
                          </AlertDescription>
                        </Alert>
                      )}

                      {purchase.status === 'transferred' && (
                        <Alert className={`mt-4 ${isDark ? 'bg-green-950/30 border-green-700/50' : 'bg-green-50 border-green-200'}`}>
                          <CheckCircle className="h-4 w-4 text-green-500" />
                          <AlertDescription className={isDark ? 'text-green-200' : 'text-green-900'}>
                            Account has been successfully transferred to you. You now have full ownership.
                          </AlertDescription>
                        </Alert>
                      )}
                    </CardContent>
                  </Card>
                )
              })}
            </div>
          )}
        </TabsContent>
      </Tabs>
    </div>
  )
}
