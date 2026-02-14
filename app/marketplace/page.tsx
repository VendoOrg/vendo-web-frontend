"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Search,
  TrendingUp,
  Heart,
  ShoppingCart,
  Gavel,
  Tag,
} from "lucide-react";
import { useLoading } from "@/lib/loading-context";
import { useTheme } from "@/lib/theme-context";

const MOCK_LISTINGS = [
  {
    id: "1",
    title: "YouTube Channel - 150K Subscribers",
    platform: "YouTube",
    subscribers: "150K",
    niche: "Technology",
    monthlyViews: "500K",
    monthlyEarnings: "$2,500",
    type: "fixed" as const,
    price: 15000,
    image: "/youtube-channel.jpg",
    seller: "Ahmed M.",
    rating: 4.8,
    reviews: 24,
    verified: true,
  },
  {
    id: "2",
    title: "TikTok Account - 500K Followers",
    platform: "TikTok",
    subscribers: "500K",
    niche: "Fashion & Lifestyle",
    monthlyViews: "2M",
    monthlyEarnings: "$3,500",
    type: "auction" as const,
    startingBid: 20000,
    currentBid: 21500,
    bidsCount: 12,
    endsAt: new Date(Date.now() + 3 * 24 * 60 * 60 * 1000),
    image: "/tiktok-account.jpg",
    seller: "Fatima Z.",
    rating: 4.9,
    reviews: 42,
    verified: true,
  },
  {
    id: "3",
    title: "Instagram Account - 250K Followers",
    platform: "Instagram",
    subscribers: "250K",
    niche: "Food & Travel",
    monthlyViews: "1.2M",
    monthlyEarnings: "$2,800",
    type: "fixed" as const,
    price: 18500,
    image: "/instagram-account.jpg",
    seller: "Karim B.",
    rating: 4.7,
    reviews: 18,
    verified: true,
  },
  {
    id: "4",
    title: "YouTube Channel - Tech Reviews",
    platform: "YouTube",
    subscribers: "75K",
    niche: "Technology",
    monthlyViews: "300K",
    monthlyEarnings: "$1,200",
    type: "auction" as const,
    startingBid: 8500,
    currentBid: 9200,
    bidsCount: 5,
    endsAt: new Date(Date.now() + 5 * 24 * 60 * 60 * 1000),
    image: "/youtube-tech.jpg",
    seller: "Mohamed S.",
    rating: 4.6,
    reviews: 15,
    verified: false,
  },
  {
    id: "5",
    title: "Instagram Account - Beauty",
    platform: "Instagram",
    subscribers: "180K",
    niche: "Beauty & Cosmetics",
    monthlyViews: "900K",
    monthlyEarnings: "$2,100",
    type: "fixed" as const,
    price: 14000,
    image: "/instagram-beauty.jpg",
    seller: "Leila H.",
    rating: 4.5,
    reviews: 22,
    verified: true,
  },
  {
    id: "6",
    title: "TikTok Account - Comedy",
    platform: "TikTok",
    subscribers: "350K",
    niche: "Entertainment",
    monthlyViews: "1.8M",
    monthlyEarnings: "$2,900",
    type: "fixed" as const,
    price: 19500,
    image: "/tiktok-comedy.jpg",
    seller: "Riadh K.",
    rating: 4.8,
    reviews: 31,
    verified: true,
  },
];

const PLATFORM_COLORS: Record<
  string,
  { bg: string; darkBg: string; badge: string; darkBadge: string }
> = {
  YouTube: {
    bg: "bg-red-50",
    darkBg: "bg-red-950/30",
    badge: "bg-red-100",
    darkBadge: "bg-red-900/50",
  },
  TikTok: {
    bg: "bg-slate-100",
    darkBg: "bg-slate-800/50",
    badge: "bg-slate-200",
    darkBadge: "bg-slate-700",
  },
  Instagram: {
    bg: "bg-purple-50",
    darkBg: "bg-purple-950/30",
    badge: "bg-purple-100",
    darkBadge: "bg-purple-900/50",
  },
};

export default function MarketplacePage() {
  const navigate = useRouter();
  const { startLoading, stopLoading } = useLoading();
  const { theme } = useTheme();
  const isDark = theme === "dark";
  const [search, setSearch] = useState("");
  const [platform, setPlatform] = useState("all");
  const [listingType, setListingType] = useState("all");
  const [listings, setListings] = useState(MOCK_LISTINGS);
  const [wishlist, setWishlist] = useState<string[]>([]);

  useEffect(() => {
    startLoading();
    const timer = setTimeout(() => {
      let filtered = MOCK_LISTINGS;
      if (search) {
        filtered = filtered.filter(
          (l) =>
            l.title.toLowerCase().includes(search.toLowerCase()) ||
            l.niche.toLowerCase().includes(search.toLowerCase()),
        );
      }
      if (platform !== "all") {
        filtered = filtered.filter((l) => l.platform === platform);
      }
      if (listingType !== "all") {
        filtered = filtered.filter((l) => l.type === listingType);
      }
      setListings(filtered);
      stopLoading();
    }, 300);

    return () => clearTimeout(timer);
  }, [search, platform, listingType, startLoading, stopLoading]);

  const toggleWishlist = (id: string) => {
    setWishlist((prev) =>
      prev.includes(id) ? prev.filter((i) => i !== id) : [...prev, id],
    );
  };

  const getPlatformColor = (plat: string) =>
    PLATFORM_COLORS[plat] || {
      bg: "bg-slate-50",
      darkBg: "bg-slate-800/50",
      badge: "bg-slate-100",
      darkBadge: "bg-slate-700",
    };

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="space-y-2">
        <h1
          className={`text-3xl font-bold ${isDark ? "text-white" : "text-slate-900"}`}
        >
          Digital Asset Marketplace
        </h1>
        <p className={isDark ? "text-slate-400" : "text-slate-600"}>
          Discover and acquire profitable social media accounts
        </p>
      </div>

      {/* Filters */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
        <div className="relative">
          <Search
            className={`absolute left-3 top-3 h-5 w-5 ${isDark ? "text-slate-500" : "text-slate-400"}`}
          />
          <Input
            placeholder="Search by title or niche..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className={`pl-10 ${isDark ? "bg-slate-800 border-purple-900/30 text-white placeholder:text-slate-500" : "bg-white border-purple-200"}`}
          />
        </div>
        <Select value={platform} onValueChange={setPlatform}>
          <SelectTrigger
            className={
              isDark
                ? "bg-slate-800 border-purple-900/30 text-white"
                : "bg-white border-purple-200"
            }
          >
            <SelectValue placeholder="Platform" />
          </SelectTrigger>
          <SelectContent
            className={isDark ? "bg-slate-800 border-purple-900/30" : ""}
          >
            <SelectItem value="all">All Platforms</SelectItem>
            <SelectItem value="YouTube">YouTube</SelectItem>
            <SelectItem value="TikTok">TikTok</SelectItem>
            <SelectItem value="Instagram">Instagram</SelectItem>
          </SelectContent>
        </Select>
        <Select value={listingType} onValueChange={setListingType}>
          <SelectTrigger
            className={
              isDark
                ? "bg-slate-800 border-purple-900/30 text-white"
                : "bg-white border-purple-200"
            }
          >
            <SelectValue placeholder="Listing Type" />
          </SelectTrigger>
          <SelectContent
            className={isDark ? "bg-slate-800 border-purple-900/30" : ""}
          >
            <SelectItem value="all">All Types</SelectItem>
            <SelectItem value="fixed">Fixed Price</SelectItem>
            <SelectItem value="auction">Auction</SelectItem>
          </SelectContent>
        </Select>
        <div
          className={`flex items-center gap-2 text-sm justify-end lg:justify-start ${isDark ? "text-slate-400" : "text-slate-600"}`}
        >
          <TrendingUp className="h-5 w-5" />
          {listings.length} listings
        </div>
      </div>

      {/* Listings Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-6">
        {listings.map((listing) => {
          const colors = getPlatformColor(listing.platform);
          const isWishlisted = wishlist.includes(listing.id);

          return (
            <Link key={listing.id} href={`/marketplace/${listing.id}`}>
              <Card
                className={`h-full hover:shadow-lg transition-shadow cursor-pointer overflow-hidden ${isDark ? "bg-slate-900 border-purple-900/30 hover:border-purple-700/50" : "border-purple-100 hover:border-purple-300"}`}
              >
                {/* Image Container */}
                <div
                  className={`h-40 sm:h-48 ${isDark ? colors.darkBg : colors.bg} relative group`}
                >
                  <div className="absolute inset-0 bg-gradient-to-b from-transparent to-black/20 flex items-end p-4">
                    <div className="flex items-center justify-between w-full">
                      <Badge
                        className={`${isDark ? colors.darkBadge + " text-white" : colors.badge + " text-slate-900"} border-0`}
                      >
                        {listing.platform}
                      </Badge>
                      <button
                        onClick={(e) => {
                          e.preventDefault();
                          toggleWishlist(listing.id);
                        }}
                        className={`p-2 rounded-full shadow-md ${isDark ? "bg-slate-800 hover:bg-slate-700" : "bg-white hover:bg-slate-100"}`}
                      >
                        <Heart
                          className={`h-5 w-5 ${isWishlisted ? "fill-red-500 text-red-500" : isDark ? "text-slate-400" : "text-slate-400"}`}
                        />
                      </button>
                    </div>
                  </div>
                </div>

                <CardHeader className="pb-2 sm:pb-3">
                  <div className="flex items-start justify-between gap-2 mb-2 flex-col sm:flex-row">
                    <CardTitle
                      className={`text-sm sm:text-base lg:text-lg line-clamp-2 ${isDark ? "text-white" : ""}`}
                    >
                      {listing.title}
                    </CardTitle>
                    {listing.type === "fixed" ? (
                      <div
                        className={`flex items-center gap-1 px-2 py-1 rounded text-xs font-semibold whitespace-nowrap ${isDark ? "bg-purple-900/50 text-purple-300" : "bg-purple-100 text-purple-700"}`}
                      >
                        <Tag className="h-3 w-3" />
                        Fixed Price
                      </div>
                    ) : (
                      <div
                        className={`flex items-center gap-1 px-2 py-1 rounded text-xs font-semibold whitespace-nowrap ${isDark ? "bg-amber-900/50 text-amber-300" : "bg-amber-100 text-amber-700"}`}
                      >
                        <Gavel className="h-3 w-3" />
                        Auction
                      </div>
                    )}
                  </div>
                  <CardDescription
                    className={`text-sm ${isDark ? "text-slate-400" : "text-slate-500"}`}
                  >
                    {listing.niche}
                  </CardDescription>
                </CardHeader>

                <CardContent className="space-y-4 pb-6">
                  {/* Stats */}
                  <div className="grid grid-cols-2 gap-3">
                    <div className="space-y-1">
                      <p
                        className={`text-xs font-medium ${isDark ? "text-slate-500" : "text-slate-500"}`}
                      >
                        Followers
                      </p>
                      <p
                        className={`text-lg font-bold ${isDark ? "text-white" : "text-slate-900"}`}
                      >
                        {listing.subscribers}
                      </p>
                    </div>
                    <div className="space-y-1">
                      <p
                        className={`text-xs font-medium ${isDark ? "text-slate-500" : "text-slate-500"}`}
                      >
                        Monthly Views
                      </p>
                      <p
                        className={`text-lg font-bold ${isDark ? "text-white" : "text-slate-900"}`}
                      >
                        {listing.monthlyViews}
                      </p>
                    </div>
                    <div className="space-y-1">
                      <p
                        className={`text-xs font-medium ${isDark ? "text-slate-500" : "text-slate-500"}`}
                      >
                        Monthly Earnings
                      </p>
                      <p
                        className={`text-lg font-bold ${isDark ? "text-white" : "text-slate-900"}`}
                      >
                        {listing.monthlyEarnings}
                      </p>
                    </div>
                    <div className="space-y-1">
                      {listing.type === "fixed" ? (
                        <>
                          <p
                            className={`text-xs font-medium ${isDark ? "text-slate-500" : "text-slate-500"}`}
                          >
                            Fixed Price
                          </p>
                          <p className="text-lg font-bold text-purple-500">
                            {listing.price.toLocaleString()} DT
                          </p>
                        </>
                      ) : (
                        <>
                          <p
                            className={`text-xs font-medium ${isDark ? "text-slate-500" : "text-slate-500"}`}
                          >
                            Current Bid
                          </p>
                          <p className="text-lg font-bold text-amber-500">
                            {listing.currentBid.toLocaleString()} DT
                          </p>
                          <p
                            className={`text-xs ${isDark ? "text-slate-500" : "text-slate-500"}`}
                          >
                            {listing.bidsCount} bids
                          </p>
                        </>
                      )}
                    </div>
                  </div>

                  {/* Seller Info */}
                  <div
                    className={`flex items-center justify-between pt-3 border-t ${isDark ? "border-purple-900/30" : "border-purple-100"}`}
                  >
                    <div>
                      <p
                        className={`text-sm font-medium ${isDark ? "text-white" : "text-slate-900"}`}
                      >
                        {listing.seller}
                      </p>
                      <p
                        className={`text-xs ${isDark ? "text-slate-500" : "text-slate-500"}`}
                      >
                        ⭐ {listing.rating} ({listing.reviews})
                      </p>
                    </div>
                    {listing.verified && (
                      <Badge
                        className={`border-0 ${isDark ? "bg-green-900/50 text-green-300" : "bg-green-100 text-green-800"}`}
                      >
                        Verified
                      </Badge>
                    )}
                  </div>

                  {/* CTA */}
                  <Button
                    onClick={(e) => {
                      e.preventDefault();
                      navigate.push(`/marketplace/${listing.id}`);
                    }}
                    className="w-full bg-gradient-to-r from-purple-600 to-purple-700 hover:from-purple-700 hover:to-purple-800 text-white gap-2"
                  >
                    <ShoppingCart className="h-4 w-4" />
                    View Details
                  </Button>
                </CardContent>
              </Card>
            </Link>
          );
        })}
      </div>

      {/* Empty State */}
      {listings.length === 0 && (
        <div className="text-center py-12">
          <Search
            className={`h-12 w-12 mx-auto mb-4 ${isDark ? "text-slate-700" : "text-slate-300"}`}
          />
          <h3
            className={`text-lg font-semibold mb-2 ${isDark ? "text-white" : "text-slate-900"}`}
          >
            No listings found
          </h3>
          <p className={`mb-6 ${isDark ? "text-slate-400" : "text-slate-600"}`}>
            Try adjusting your search or filters
          </p>
          <Button
            onClick={() => {
              setSearch("");
              setPlatform("all");
            }}
            variant="outline"
            className={
              isDark ? "border-purple-900/30 text-white hover:bg-slate-800" : ""
            }
          >
            Clear Filters
          </Button>
        </div>
      )}
    </div>
  );
}
