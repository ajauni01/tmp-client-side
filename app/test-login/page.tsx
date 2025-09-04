'use client'

import { useState } from 'react'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import Link from 'next/link'

export default function TestLogin() {
  const [submitting, setSubmitting] = useState(false)
  const [message, setMessage] = useState('')
  const [email, setEmail] = useState('aunik15711@gmail.com')
  const [password, setPassword] = useState('aunik01Pitoefl09@')

  const handleLogin = async () => {
    setSubmitting(true)
    setMessage('')

    try {
      const response = await fetch('/api/auth/signin', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        credentials: 'include',
        body: JSON.stringify({ email, password })
      })

      if (response.ok) {
        const data = await response.json()
        if (data.success) {
          setMessage('✅ Login successful! Redirecting to dashboard...')
          setTimeout(() => {
            window.location.href = '/superadmin-dashboard'
          }, 1000)
        } else {
          setMessage('❌ ' + data.message)
        }
      } else {
        setMessage('❌ Server error: ' + response.status)
      }
    } catch (error) {
      setMessage('❌ Network error: ' + error)
    }
    
    setSubmitting(false)
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-50 dark:bg-gray-900">
      <Card className="w-full max-w-md">
        <CardHeader>
          <CardTitle className="text-2xl font-bold text-center">Test Login</CardTitle>
          <CardDescription className="text-center">
            Simple test page without authentication redirects
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="email">Email</Label>
            <Input
              id="email"
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="Enter your email"
            />
          </div>
          
          <div className="space-y-2">
            <Label htmlFor="password">Password</Label>
            <Input
              id="password"
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Enter your password"
            />
          </div>

          <Button
            onClick={handleLogin}
            className="w-full"
            disabled={submitting}
          >
            {submitting ? 'Signing in...' : 'Sign In'}
          </Button>

          {message && (
            <div className="p-3 bg-blue-50 border border-blue-200 rounded-lg text-sm">
              {message}
            </div>
          )}

          <div className="text-center pt-4 space-y-2">
            <Link href="/superadmin-dashboard" className="block text-blue-600 hover:underline">
              Go to SuperAdmin Dashboard (Direct)
            </Link>
            <Link href="/login" className="block text-gray-600 hover:underline">
              Back to Regular Login
            </Link>
            <Link href="/" className="block text-gray-600 hover:underline">
              Back to Home
            </Link>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}