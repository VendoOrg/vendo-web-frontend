'use client'

import React from "react"

import { useState } from 'react'
import { useParams, useRouter } from 'next/navigation'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Alert, AlertDescription } from '@/components/ui/alert'
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group'
import { Checkbox } from '@/components/ui/checkbox'
import { ArrowLeft, CreditCard, Smartphone, DollarSign, ShieldCheck, CheckCircle, AlertCircle, Info } from 'lucide-react'
import { useLoading } from '@/lib/loading-context'

const LISTING_DETAILS = {
  id: '1',
  title: 'YouTube Channel - 150K Subscribers',
  price: 15000,
  platform: 'YouTube',
  saleType: 'auction', // or 'fixed'
  currentHighestBid: 14500,
  startingBidPrice: 12000,
}

const PAYMENT_METHODS = [
  {
    id: 'clictopay',
    name: 'Clictopay (Card)',
    description: 'Pay with Visa or MasterCard',
    icon: CreditCard,
    fee: 0,
  },
  {
    id: 'flouci',
    name: 'Flouci Wallet',
    description: 'Mobile money wallet transfer',
    icon: Smartphone,
    fee: 0,
  },
  {
    id: 'manual',
    name: 'Bank Transfer / USSD',
    description: 'Direct bank transfer or USSD code',
    icon: DollarSign,
    fee: 0,
  },
]

interface FormError {
  field: string
  message: string
}

export default function CheckoutPage() {
  const router = useRouter()
  const params = useParams()
  const { startLoading, stopLoading } = useLoading()
  const [paymentMethod, setPaymentMethod] = useState('clictopay')
  const [agreeTerms, setAgreeTerms] = useState(false)
  const [isProcessing, setIsProcessing] = useState(false)
  const [orderPlaced, setOrderPlaced] = useState(false)
  const [errors, setErrors] = useState<FormError[]>([])

  // For auction mode
  const [bidAmount, setBidAmount] = useState(LISTING_DETAILS.currentHighestBid + 500)

  const validateBid = () => {
    const newErrors: FormError[] = []
    const minimumBid = LISTING_DETAILS.currentHighestBid + 500

    if (bidAmount < minimumBid) {
      newErrors.push({
        field: 'bidAmount',
        message: `Your bid must be at least ${minimumBid.toLocaleString()} DT (current + 500 DT minimum increment)`,
      })
    }

    setErrors(newErrors)
    return newErrors.length === 0
  }

  const validateCheckout = () => {
    const newErrors: FormError[] = []

    if (!agreeTerms) {
      newErrors.push({
        field: 'terms',
        message: 'You must agree to the purchase agreement and terms of service',
      })
    }

    if (LISTING_DETAILS.saleType === 'auction' && !validateBid()) {
      return false
    }

    setErrors(newErrors)
    return newErrors.length === 0
  }

  const handleCheckout = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!validateCheckout()) {
      return
    }

    setIsProcessing(true)
    startLoading()
    setTimeout(() => {
      setIsProcessing(false)
      setOrderPlaced(true)
      stopLoading()
    }, 2000)
  }

  const handleBidChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setBidAmount(Number(e.target.value))
    // Clear error when user starts editing
    setErrors((prev) => prev.filter((err) => err.field !== 'bidAmount'))
  }

  if (orderPlaced) {
    return (
      <div className="max-w-2xl mx-auto">
        <div className="text-center py-12 space-y-6">
          <div className="flex justify-center">
            <div className="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center">
              <CheckCircle className="h-8 w-8 text-green-600" />
            </div>
          </div>
          <div className="space-y-2">
            <h1 className="text-3xl font-bold text-gray-900">
              {LISTING_DETAILS.saleType === 'auction' ? 'Bid Placed Successfully!' : 'Order Placed Successfully!'}
            </h1>
            <p className="text-lg text-gray-600">
              {LISTING_DETAILS.saleType === 'auction'
                ? 'Your bid has been registered. You will be notified if you are outbid.'
                : 'Your listing purchase has been confirmed'}
            </p>
          </div>

          <Card className="bg-blue-50 border-blue-200">
            <CardContent className="pt-6 space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-gray-700">
                  {LISTING_DETAILS.saleType === 'auction' ? 'Transaction ID' : 'Order ID'}:
                </span>
                <span className="font-mono font-bold">#VND-{Math.random().toString(36).substr(2, 9).toUpperCase()}</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-gray-700">
                  {LISTING_DETAILS.saleType === 'auction' ? 'Your Bid' : 'Amount'}:
                </span>
                <span className="font-bold text-lg text-blue-600">
                  {LISTING_DETAILS.saleType === 'auction' ? bidAmount.toLocaleString() : LISTING_DETAILS.price.toLocaleString()} DT
                </span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-gray-700">Status:</span>
                <Badge className="bg-green-100 text-green-800 border-0">
                  {LISTING_DETAILS.saleType === 'auction' ? 'Bid Active' : 'Confirmed'}
                </Badge>
              </div>
            </CardContent>
          </Card>

          <div className="space-y-4 pt-4">
            <Alert className="bg-blue-50 border-blue-200">
              <ShieldCheck className="h-4 w-4 text-blue-600" />
              <AlertDescription className="text-blue-900">
                {LISTING_DETAILS.saleType === 'auction'
                  ? 'You will be notified via email if you are outbid or when the auction ends. If you win, the seller will contact you within 24 hours to complete the account transfer.'
                  : 'A confirmation email has been sent to your inbox. The seller will contact you within 24 hours to complete the account transfer.'}
              </AlertDescription>
            </Alert>
          </div>

          <div className="flex gap-4 justify-center pt-6">
            <Button
              onClick={() => router.push('/marketplace')}
              className="bg-blue-600 hover:bg-blue-700"
            >
              Browse More Listings
            </Button>
            <Button
              onClick={() => router.push('/marketplace/my-listings')}
              variant="outline"
            >
              {LISTING_DETAILS.saleType === 'auction' ? 'View My Bids' : 'View My Purchases'}
            </Button>
          </div>
        </div>
      </div>
    )
  }

  return (
    <div className="max-w-4xl mx-auto">
      <button
        onClick={() => router.back()}
        className="flex items-center gap-2 text-blue-600 hover:text-blue-700 font-medium mb-6"
      >
        <ArrowLeft className="h-5 w-5" />
        Back to Listing
      </button>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Main Checkout */}
        <div className="lg:col-span-2 space-y-6">
          <h1 className="text-3xl font-bold text-gray-900">
            {LISTING_DETAILS.saleType === 'auction' ? 'Place Your Bid' : 'Complete Your Purchase'}
          </h1>

          {/* Auction Bid Section */}
          {LISTING_DETAILS.saleType === 'auction' && (
            <Card className="border-orange-200 bg-orange-50">
              <CardHeader>
                <CardTitle className="text-lg">Auction Bidding</CardTitle>
                <CardDescription>Current bidding information</CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="grid grid-cols-2 gap-4">
                  <div className="p-3 bg-white rounded-lg border border-orange-200">
                    <p className="text-xs text-gray-600 mb-1">Current Highest Bid</p>
                    <p className="text-2xl font-bold text-orange-600">{LISTING_DETAILS.currentHighestBid.toLocaleString()} DT</p>
                  </div>
                  <div className="p-3 bg-white rounded-lg border border-orange-200">
                    <p className="text-xs text-gray-600 mb-1">Minimum Bid Increment</p>
                    <p className="text-2xl font-bold text-gray-900">500 DT</p>
                  </div>
                </div>

                <div>
                  <label className="text-sm font-medium text-gray-900 block mb-2">
                    Your Bid Amount (DT)
                  </label>
                  <div className="relative">
                    <span className="absolute left-3 top-2.5 text-gray-600 font-semibold">DT</span>
                    <input
                      type="number"
                      value={bidAmount}
                      onChange={handleBidChange}
                      min={LISTING_DETAILS.currentHighestBid + 500}
                      step={500}
                      className={`w-full pl-12 px-3 py-2 border rounded-lg focus:outline-none focus:ring-2 transition-colors ${
                        errors.some((e) => e.field === 'bidAmount')
                          ? 'border-amber-200 bg-amber-50 focus:ring-amber-300'
                          : 'border-gray-200 focus:ring-blue-500'
                      }`}
                    />
                  </div>
                  {errors.find((e) => e.field === 'bidAmount') && (
                    <p className="text-sm text-amber-700 mt-1 flex items-center gap-1">
                      <AlertCircle className="h-3.5 w-3.5" />
                      {errors.find((e) => e.field === 'bidAmount')?.message}
                    </p>
                  )}
                </div>

                <Alert className="bg-blue-50 border-blue-200">
                  <Info className="h-4 w-4 text-blue-600" />
                  <AlertDescription className="text-blue-900">
                    If someone places a higher bid, you'll be notified via email. You can bid again to remain in the auction.
                  </AlertDescription>
                </Alert>
              </CardContent>
            </Card>
          )}

          {/* Payment Method Selection */}
          <Card>
            <CardHeader>
              <CardTitle>Select Payment Method</CardTitle>
              <CardDescription>Choose how you'd like to pay for this {LISTING_DETAILS.saleType === 'auction' ? 'bid' : 'account'}</CardDescription>
            </CardHeader>
            <CardContent>
              <RadioGroup value={paymentMethod} onValueChange={setPaymentMethod}>
                <div className="space-y-3">
                  {PAYMENT_METHODS.map((method) => {
                    const Icon = method.icon
                    return (
                      <div key={method.id}>
                        <label
                          className={`flex items-center p-4 border-2 rounded-lg cursor-pointer transition-colors ${
                            paymentMethod === method.id
                              ? 'border-blue-500 bg-blue-50'
                              : 'border-gray-200 hover:border-gray-300'
                          }`}
                        >
                          <RadioGroupItem value={method.id} id={method.id} className="mr-4" />
                          <Icon className="h-5 w-5 text-gray-600 mr-3" />
                          <div className="flex-1">
                            <p className="font-semibold text-gray-900">{method.name}</p>
                            <p className="text-sm text-gray-600">{method.description}</p>
                          </div>
                          {method.fee > 0 && (
                            <span className="text-sm font-medium text-gray-900">+{method.fee} DT</span>
                          )}
                        </label>
                      </div>
                    )
                  })}
                </div>
              </RadioGroup>
            </CardContent>
          </Card>

          {/* Payment Details by Method */}
          {paymentMethod === 'clictopay' && (
            <Card>
              <CardHeader>
                <CardTitle>Credit Card Payment</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div>
                  <label className="text-sm font-medium text-gray-900 block mb-1">
                    Cardholder Name
                  </label>
                  <input
                    type="text"
                    placeholder="Your Name"
                    className="w-full px-3 py-2 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                  />
                </div>
                <div>
                  <label className="text-sm font-medium text-gray-900 block mb-1">
                    Card Number
                  </label>
                  <input
                    type="text"
                    placeholder="1234 5678 9012 3456"
                    className="w-full px-3 py-2 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                  />
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="text-sm font-medium text-gray-900 block mb-1">
                      Expiry Date
                    </label>
                    <input
                      type="text"
                      placeholder="MM/YY"
                      className="w-full px-3 py-2 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                    />
                  </div>
                  <div>
                    <label className="text-sm font-medium text-gray-900 block mb-1">
                      CVV
                    </label>
                    <input
                      type="text"
                      placeholder="123"
                      className="w-full px-3 py-2 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                    />
                  </div>
                </div>
              </CardContent>
            </Card>
          )}

          {paymentMethod === 'flouci' && (
            <Card>
              <CardHeader>
                <CardTitle>Flouci Wallet Payment</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <Alert>
                  <Smartphone className="h-4 w-4" />
                  <AlertDescription>
                    You'll be redirected to Flouci's secure payment gateway to complete this transaction.
                  </AlertDescription>
                </Alert>
                <div>
                  <label className="text-sm font-medium text-gray-900 block mb-1">
                    Phone Number (Flouci Account)
                  </label>
                  <input
                    type="tel"
                    placeholder="+216 XX XXX XXXX"
                    className="w-full px-3 py-2 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                  />
                </div>
              </CardContent>
            </Card>
          )}

          {paymentMethod === 'manual' && (
            <Card>
              <CardHeader>
                <CardTitle>Bank Transfer / USSD Payment</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <Alert className="bg-yellow-50 border-yellow-200">
                  <AlertDescription className="text-yellow-900">
                    Our team will provide you with bank details and USSD code after you submit your order. You'll receive them via email within 1 hour.
                  </AlertDescription>
                </Alert>
                <div className="space-y-2 p-4 bg-gray-50 rounded-lg">
                  <p className="text-sm font-medium text-gray-900">Supported Methods:</p>
                  <ul className="text-sm text-gray-700 space-y-1">
                    <li>• Bank Transfer (STB, BNA, BIAT, etc.)</li>
                    <li>• Orange Money (*140#)</li>
                    <li>• Tunisie Télécom Portefeuille (*144#)</li>
                    <li>• Ooredoo Money Wallet</li>
                  </ul>
                </div>
              </CardContent>
            </Card>
          )}

          {/* Terms & Conditions */}
          <Card>
            <CardHeader>
              <CardTitle className="text-lg">Terms & Conditions</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="flex items-start gap-3">
                <Checkbox
                  id="terms"
                  checked={agreeTerms}
                  onCheckedChange={(checked) => setAgreeTerms(checked === true)}
                  className="mt-1"
                />
                <label htmlFor="terms" className="text-sm text-gray-700 cursor-pointer">
                  I agree to the{' '}
                  <a href="#" className="text-blue-600 hover:underline font-medium">
                    {LISTING_DETAILS.saleType === 'auction' ? 'Bidding Agreement' : 'Purchase Agreement'}
                  </a>
                  ,{' '}
                  <a href="#" className="text-blue-600 hover:underline font-medium">
                    Terms of Service
                  </a>
                  , and acknowledge the 30-day money-back guarantee if the account doesn't meet expectations.
                </label>
              </div>
              {errors.find((e) => e.field === 'terms') && (
                <p className="text-sm text-amber-700 mt-2 flex items-center gap-1">
                  <AlertCircle className="h-3.5 w-3.5" />
                  {errors.find((e) => e.field === 'terms')?.message}
                </p>
              )}
            </CardContent>
          </Card>
        </div>

        {/* Order Summary */}
        <div>
          <Card className="sticky top-24 border-2 border-blue-200">
            <CardHeader className="pb-3">
              <CardTitle>{LISTING_DETAILS.saleType === 'auction' ? 'Bid Summary' : 'Order Summary'}</CardTitle>
            </CardHeader>
            <CardContent className="space-y-6">
              {/* Listing Info */}
              <div className="space-y-3 pb-4 border-b border-gray-200">
                <div className="space-y-1">
                  <p className="text-sm text-gray-600">Platform</p>
                  <p className="font-semibold text-gray-900">{LISTING_DETAILS.platform}</p>
                </div>
                <div className="space-y-1">
                  <p className="text-sm text-gray-600">Account</p>
                  <p className="font-semibold text-gray-900 line-clamp-2">{LISTING_DETAILS.title}</p>
                </div>
              </div>

              {/* Pricing */}
              <div className="space-y-3">
                {LISTING_DETAILS.saleType === 'auction' ? (
                  <>
                    <div className="flex items-center justify-between">
                      <span className="text-gray-700">Current Highest Bid</span>
                      <span className="font-semibold">{LISTING_DETAILS.currentHighestBid.toLocaleString()} DT</span>
                    </div>
                    <div className="flex items-center justify-between">
                      <span className="text-gray-700">Your Bid Amount</span>
                      <span className="font-semibold text-orange-600">{bidAmount.toLocaleString()} DT</span>
                    </div>
                    <div className="flex items-center justify-between text-sm text-gray-600">
                      <span>Bid Increment</span>
                      <span className="font-semibold">{(bidAmount - LISTING_DETAILS.currentHighestBid).toLocaleString()} DT</span>
                    </div>
                  </>
                ) : (
                  <>
                    <div className="flex items-center justify-between">
                      <span className="text-gray-700">Listing Price</span>
                      <span className="font-semibold">{LISTING_DETAILS.price.toLocaleString()} DT</span>
                    </div>
                    <div className="flex items-center justify-between">
                      <span className="text-gray-700">Platform Fee</span>
                      <span className="font-semibold text-green-600">Free</span>
                    </div>
                    <div className="flex items-center justify-between text-sm text-gray-600">
                      <span>Verification Fee</span>
                      <span>Included</span>
                    </div>
                  </>
                )}
                <div className="pt-3 border-t border-gray-200 flex items-center justify-between">
                  <span className="font-semibold text-gray-900">Total Amount</span>
                  <span className="text-2xl font-bold text-blue-600">
                    {LISTING_DETAILS.saleType === 'auction' ? bidAmount.toLocaleString() : LISTING_DETAILS.price.toLocaleString()} DT
                  </span>
                </div>
              </div>

              {/* Benefits */}
              <div className="space-y-2 p-3 bg-green-50 rounded-lg">
                <p className="text-xs font-semibold text-green-900 uppercase">What You Get</p>
                <ul className="text-xs text-green-900 space-y-1">
                  <li className="flex items-center gap-2">
                    <CheckCircle className="h-3 w-3" />
                    Full Account Ownership
                  </li>
                  <li className="flex items-center gap-2">
                    <CheckCircle className="h-3 w-3" />
                    All Credentials
                  </li>
                  <li className="flex items-center gap-2">
                    <CheckCircle className="h-3 w-3" />
                    30-Day Guarantee
                  </li>
                  <li className="flex items-center gap-2">
                    <CheckCircle className="h-3 w-3" />
                    Buyer Protection
                  </li>
                </ul>
              </div>

              {/* CTA */}
              <form onSubmit={handleCheckout} className="space-y-3">
                <Button
                  type="submit"
                  disabled={isProcessing}
                  className="w-full h-11 bg-gradient-to-r from-blue-600 to-blue-700 hover:from-blue-700 hover:to-blue-800 text-white font-semibold"
                >
                  {isProcessing ? 'Processing...' : LISTING_DETAILS.saleType === 'auction' ? 'Place Bid' : 'Complete Purchase'}
                </Button>
                <Button
                  type="button"
                  onClick={() => router.back()}
                  variant="outline"
                  className="w-full"
                >
                  Cancel
                </Button>
              </form>

              {/* Security Badge */}
              <div className="flex items-center justify-center gap-2 text-xs text-gray-600 pt-3 border-t border-gray-200">
                <ShieldCheck className="h-4 w-4 text-green-600" />
                Secure SSL Encrypted
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  )
}
