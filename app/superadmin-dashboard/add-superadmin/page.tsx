'use client'

import { useState } from 'react'
import { useAuth } from '@/contexts/AuthContext'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Alert, AlertDescription } from '@/components/ui/alert'
import { ArrowLeft, Shield, Settings } from 'lucide-react'
import Link from 'next/link'

export default function AddSuperAdminPage() {
  const [firstName, setFirstName] = useState('')
  const [lastName, setLastName] = useState('')
  const [email, setEmail] = useState('')
  const [loading, setLoading] = useState(false)
  const [message, setMessage] = useState('')
  const [error, setError] = useState('')
  const [resetToken, setResetToken] = useState('')

  const { user } = useAuth()

  // Check for SuperAdmin role
  if (!user || (user.role !== 'SuperAdmin' && user.role !== '0' && user.roleName !== 'SuperAdmin')) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <p className="text-red-600">Access denied. SuperAdmin role required.</p>
          <p className="text-sm text-gray-500 mt-2">Current role: {user?.role || 'Not authenticated'}</p>
          <Button 
            onClick={() => window.location.href = '/login'} 
            className="mt-4"
            variant="outline"
          >
            Go to Login
          </Button>
        </div>
      </div>
    )
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoading(true)
    setError('')
    setMessage('')
    setResetToken('')

    // Validation
    if (!firstName.trim() || !lastName.trim() || !email.trim()) {
      setError('All fields are required.')
      setLoading(false)
      return
    }

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
    if (!emailRegex.test(email)) {
      setError('Please enter a valid email address.')
      setLoading(false)
      return
    }

    try {
      const response = await fetch('/api/auth/create-user', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          firstName,
          lastName,
          email,
          role: 'SuperAdmin'
        }),
        credentials: 'include'
      })

      if (response.ok) {
        const data = await response.json()
        if (data.success) {
          setMessage(`SuperAdmin "${firstName} ${lastName}" created successfully!`)
          setResetToken(data.resetToken)
          
          // Clear form
          setFirstName('')
          setLastName('')
          setEmail('')
        } else {
          setError(data.message || 'Failed to create SuperAdmin.')
        }
      } else {
        const errorData = await response.json()
        setError(errorData.message || 'Failed to create SuperAdmin. Please try again.')
      }
    } catch (error) {
      setError('Connection error. Please try again.')
      console.error('Add SuperAdmin failed:', error)
    }
    
    setLoading(false)
  }

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900">
      {/* Header */}
      <header className="bg-white dark:bg-gray-800 shadow-sm border-b">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-16">
            <div className="flex items-center space-x-4">
              <Link href="/superadmin-dashboard">
                <Button variant="ghost" size="sm">
                  <ArrowLeft className="h-4 w-4 mr-2" />
                  Back to Dashboard
                </Button>
              </Link>
              <div className="h-6 border-l border-gray-200"></div>
              <h1 className="text-xl font-semibold text-gray-900 dark:text-white">
                Add SuperAdmin
              </h1>
            </div>
            <div className="text-sm text-gray-600 dark:text-gray-300">
              {user?.firstName} {user?.lastName}
            </div>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <div className="max-w-2xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <Card className="shadow-lg">
          <CardHeader className="text-center pb-6">
            <div className="mx-auto w-16 h-16 bg-red-600 rounded-full flex items-center justify-center mb-4">
              <Shield className="h-8 w-8 text-white" />
            </div>
            <CardTitle className="text-2xl font-bold text-gray-900 dark:text-white">
              Add New SuperAdmin
            </CardTitle>
            <CardDescription className="text-gray-600 dark:text-gray-300">
              Create a new SuperAdmin account with full system privileges. They will receive credentials to set their password.
            </CardDescription>
          </CardHeader>

          <CardContent className="space-y-6">
            {/* Error Alert */}
            {error && (
              <Alert variant="destructive">
                <AlertDescription>{error}</AlertDescription>
              </Alert>
            )}

            {/* Success Message */}
            {message && (
              <Alert className="border-green-200 bg-green-50">
                <AlertDescription className="text-green-800">{message}</AlertDescription>
              </Alert>
            )}

            {/* Reset Token Display */}
            {resetToken && (
              <Alert className="border-blue-200 bg-blue-50">
                <AlertDescription className="text-blue-800">
                  <strong>Password Reset Token:</strong>
                  <br />
                  <span className="font-mono text-sm bg-blue-100 px-2 py-1 rounded mt-1 inline-block">
                    {resetToken}
                  </span>
                  <br />
                  <span className="text-sm mt-2 block">
                    Share this token with the new SuperAdmin so they can set their password.
                  </span>
                </AlertDescription>
              </Alert>
            )}

            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <Label htmlFor="firstName">First Name</Label>
                  <Input
                    id="firstName"
                    type="text"
                    value={firstName}
                    onChange={(e) => setFirstName(e.target.value)}
                    placeholder="Enter first name"
                    disabled={loading}
                    required
                  />
                </div>
                <div>
                  <Label htmlFor="lastName">Last Name</Label>
                  <Input
                    id="lastName"
                    type="text"
                    value={lastName}
                    onChange={(e) => setLastName(e.target.value)}
                    placeholder="Enter last name"
                    disabled={loading}
                    required
                  />
                </div>
              </div>

              <div>
                <Label htmlFor="email">Email Address</Label>
                <Input
                  id="email"
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="Enter email address"
                  disabled={loading}
                  required
                />
                <p className="text-sm text-gray-600 mt-1">
                  SuperAdmin will use this email to set up their account
                </p>
              </div>

              <Button
                type="submit"
                className="w-full bg-red-600 hover:bg-red-700 text-white"
                disabled={loading}
              >
                {loading ? (
                  <>
                    <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white mr-2"></div>
                    Creating SuperAdmin...
                  </>
                ) : (
                  <>
                    <Shield className="h-4 w-4 mr-2" />
                    Add SuperAdmin
                  </>
                )}
              </Button>
            </form>

            {/* How it works */}
            <div className="bg-gray-50 dark:bg-gray-800 p-4 rounded-lg">
              <h3 className="font-semibold text-gray-900 dark:text-white mb-2 flex items-center">
                <Settings className="h-4 w-4 mr-2" />
                How it works:
              </h3>
              <ul className="text-sm text-gray-600 dark:text-gray-300 space-y-1">
                <li>• SuperAdmin account is created without a password</li>
                <li>• SuperAdmin uses "Forgot Password" on login page with their email</li>
                <li>• They set their password directly (no email verification needed)</li>
                <li>• After password setup, they access the full SuperAdmin dashboard</li>
              </ul>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}