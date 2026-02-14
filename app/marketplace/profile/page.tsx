'use client'

import { useState, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import Link from 'next/link'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { ArrowLeft, Mail, Phone, MapPin, Calendar } from 'lucide-react'
import { useTheme } from '@/lib/theme-context'

export default function ProfilePage() {
  const router = useRouter()
  const { theme } = useTheme()
  const [user, setUser] = useState<any>(null)
  const [isEditing, setIsEditing] = useState(false)
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    phone: '',
    location: '',
  })

  useEffect(() => {
    const userStr = localStorage.getItem('vendo_user')
    if (!userStr) {
      router.push('/auth/login')
      return
    }
    const userData = JSON.parse(userStr)
    setUser(userData)
    setFormData({
      name: userData.name || '',
      email: userData.email || '',
      phone: userData.phone || '',
      location: userData.location || '',
    })
  }, [router])

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target
    setFormData((prev) => ({ ...prev, [name]: value }))
  }

  const handleSave = () => {
    const updatedUser = { ...user, ...formData }
    localStorage.setItem('vendo_user', JSON.stringify(updatedUser))
    setUser(updatedUser)
    setIsEditing(false)
  }

  if (!user) return null

  const isDark = theme === 'dark'

  return (
    <div className={`min-h-screen ${isDark ? 'bg-slate-950' : 'bg-slate-50'}`}>
      <div className="max-w-2xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <button
          onClick={() => router.back()}
          className={`flex items-center gap-2 font-medium mb-6 text-sm sm:text-base ${
            isDark ? 'text-purple-400 hover:text-purple-300' : 'text-purple-600 hover:text-purple-700'
          }`}
        >
          <ArrowLeft className="h-4 w-4 sm:h-5 sm:w-5" />
          Back
        </button>

        <Card className={isDark ? 'bg-slate-900 border-purple-900/30' : 'bg-white'}>
          <CardHeader>
            <CardTitle className={isDark ? 'text-white' : ''}>{isEditing ? 'Edit Profile' : 'My Profile'}</CardTitle>
            <CardDescription className={isDark ? 'text-slate-400' : ''}>
              {isEditing ? 'Update your account information' : 'View and manage your account details'}
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-6">
            {/* Profile Info Display */}
            {!isEditing && (
              <div className="space-y-4">
                <div className="flex items-center gap-4">
                  <div className={`w-16 h-16 rounded-full bg-gradient-to-br from-purple-600 to-purple-700 flex items-center justify-center text-white text-xl font-bold`}>
                    {user.name?.charAt(0).toUpperCase()}
                  </div>
                  <div>
                    <h2 className={`text-2xl font-bold ${isDark ? 'text-white' : 'text-slate-900'}`}>
                      {user.name}
                    </h2>
                    <p className={isDark ? 'text-slate-400' : 'text-slate-600'}>
                      Joined {new Date().toLocaleDateString()}
                    </p>
                  </div>
                </div>

                <div className="space-y-3 pt-4 border-t border-purple-900/30">
                  <div className="flex items-center gap-3">
                    <Mail className={`h-5 w-5 ${isDark ? 'text-purple-400' : 'text-purple-600'}`} />
                    <div>
                      <p className={`text-sm ${isDark ? 'text-slate-400' : 'text-slate-600'}`}>Email</p>
                      <p className={isDark ? 'text-white' : 'text-slate-900'}>{user.email}</p>
                    </div>
                  </div>
                  {user.phone && (
                    <div className="flex items-center gap-3">
                      <Phone className={`h-5 w-5 ${isDark ? 'text-purple-400' : 'text-purple-600'}`} />
                      <div>
                        <p className={`text-sm ${isDark ? 'text-slate-400' : 'text-slate-600'}`}>Phone</p>
                        <p className={isDark ? 'text-white' : 'text-slate-900'}>{user.phone}</p>
                      </div>
                    </div>
                  )}
                  {user.location && (
                    <div className="flex items-center gap-3">
                      <MapPin className={`h-5 w-5 ${isDark ? 'text-purple-400' : 'text-purple-600'}`} />
                      <div>
                        <p className={`text-sm ${isDark ? 'text-slate-400' : 'text-slate-600'}`}>Location</p>
                        <p className={isDark ? 'text-white' : 'text-slate-900'}>{user.location}</p>
                      </div>
                    </div>
                  )}
                </div>
              </div>
            )}

            {/* Edit Form */}
            {isEditing && (
              <form className="space-y-4">
                <div>
                  <Label className={isDark ? 'text-slate-300' : ''}>Full Name</Label>
                  <Input
                    name="name"
                    value={formData.name}
                    onChange={handleInputChange}
                    className={isDark ? 'bg-slate-800 border-purple-900/30 text-white' : ''}
                  />
                </div>
                <div>
                  <Label className={isDark ? 'text-slate-300' : ''}>Email</Label>
                  <Input
                    name="email"
                    type="email"
                    value={formData.email}
                    onChange={handleInputChange}
                    className={isDark ? 'bg-slate-800 border-purple-900/30 text-white' : ''}
                  />
                </div>
                <div>
                  <Label className={isDark ? 'text-slate-300' : ''}>Phone</Label>
                  <Input
                    name="phone"
                    type="tel"
                    value={formData.phone}
                    onChange={handleInputChange}
                    className={isDark ? 'bg-slate-800 border-purple-900/30 text-white' : ''}
                  />
                </div>
                <div>
                  <Label className={isDark ? 'text-slate-300' : ''}>Location</Label>
                  <Input
                    name="location"
                    value={formData.location}
                    onChange={handleInputChange}
                    className={isDark ? 'bg-slate-800 border-purple-900/30 text-white' : ''}
                  />
                </div>
              </form>
            )}

            <div className="flex gap-3 pt-4">
              {!isEditing ? (
                <Button
                  onClick={() => setIsEditing(true)}
                  className="bg-gradient-to-r from-purple-600 to-purple-700 hover:from-purple-700 hover:to-purple-800 text-white"
                >
                  Edit Profile
                </Button>
              ) : (
                <>
                  <Button
                    onClick={handleSave}
                    className="bg-gradient-to-r from-purple-600 to-purple-700 hover:from-purple-700 hover:to-purple-800 text-white"
                  >
                    Save Changes
                  </Button>
                  <Button
                    variant="outline"
                    onClick={() => setIsEditing(false)}
                    className={isDark ? 'border-purple-900/30 text-white hover:bg-slate-800' : ''}
                  >
                    Cancel
                  </Button>
                </>
              )}
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}
