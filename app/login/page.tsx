'use client'

import { useState, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import { useAuth } from '@/contexts/AuthContext'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Alert, AlertDescription } from '@/components/ui/alert'
import { useToast } from '@/hooks/use-toast'
import { Eye, EyeOff, LogIn, Lock } from 'lucide-react'
import Link from 'next/link'

export default function LoginPage() {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [showPassword, setShowPassword] = useState(false)
  const [submitting, setSubmitting] = useState(false)
  const [error, setError] = useState('')
  
  const { login, user, loading } = useAuth()
  const router = useRouter()
  const { toast } = useToast()

  // Temporarily disable redirects to debug navigation issues
  // useEffect(() => {
  //   if (loading) return // Wait for auth check to complete
  //   
  //   if (user) {
  //     switch (user.role) {
  //       case 'SuperAdmin':
  //         router.replace('/superadmin-dashboard')
  //         break
  //       case 'Professor':
  //         router.replace('/professor-dashboard')
  //         break
  //       case 'Student':
  //         router.replace('/student-dashboard')
  //         break
  //       default:
  //         router.replace('/')
  //     }
  //   }
  // }, [user, loading, router])

  // Show loading state while checking authentication
  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
      </div>
    )
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setSubmitting(true)
    setError('')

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
        if (data.success && data.user) {
          // Role-based redirect
          const userRole = data.user.role;
          switch (userRole) {
            case '0': // SuperAdmin
            case 'SuperAdmin':
              window.location.href = '/superadmin-dashboard'
              break;
            case '1': // Professor  
            case 'Professor':
              window.location.href = '/professor-dashboard'
              break;
            case '2': // Student
            case 'Student':
              window.location.href = '/dashboard' // Students go to startup builder platform
              break;
            default:
              setError('Login successful, but unknown role: ' + userRole)
          }
          return
        } else {
          setError(data.message)
        }
      } else {
        try {
          const errorData = await response.json()
          console.error('Login server error:', errorData)
          
          // Show specific toast messages based on error type
          switch (errorData.errorType) {
            case 'email_not_found':
              toast({
                variant: "destructive",
                title: "Email Not Found",
                description: "No account found with this email address. Please check your email or create a new account.",
              })
              break
            case 'password_not_set':
              toast({
                variant: "destructive", 
                title: "Password Not Set",
                description: "Your account exists but no password is set. Please use 'Forgot Password' to set your password.",
              })
              break
            case 'wrong_password':
              toast({
                variant: "destructive",
                title: "Incorrect Password", 
                description: "The password you entered is incorrect. Please try again or use 'Forgot Password' if needed.",
              })
              break
            case 'server_error':
              toast({
                variant: "destructive",
                title: "Connection Error",
                description: "Server connection error. Please try again in a moment.",
              })
              break
            default:
              toast({
                variant: "destructive",
                title: "Login Failed",
                description: errorData.message || "Login failed. Please try again.",
              })
          }
          
          setError(errorData.message || 'Login failed. Please try again.')
        } catch (parseError) {
          console.error('Failed to parse error response:', parseError)
          toast({
            variant: "destructive",
            title: "Connection Error",
            description: "Server connection error. Please try again in a moment.",
          })
          setError('Server connection error. Please try again in a moment.')
        }
      }
    } catch (error) {
      console.error('Login failed:', error)
      toast({
        variant: "destructive",
        title: "Connection Error",
        description: "Unable to connect to server. Please check your internet connection and try again.",
      })
      setError('Login failed. Please try again.')
    }
    
    setSubmitting(false)
  }

  const handleDevLogin = async () => {
    setSubmitting(true)
    setError('')

    try {
      const response = await fetch('/api/auth/dev-signin', {
        method: 'POST',
        credentials: 'include'
      })

      if (response.ok) {
        const data = await response.json()
        if (data.success) {
          // Direct redirect to SuperAdmin dashboard
          window.location.href = '/superadmin-dashboard'
        } else {
          setError(data.message)
        }
      } else {
        setError('Development login failed')
      }
    } catch (error) {
      setError('Development login failed')
    }
    
    setSubmitting(false)
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-slate-900 via-blue-950 to-indigo-950">
      {/* Background elements */}
      <div className="absolute inset-0 overflow-hidden">
        <div className="absolute -top-40 -right-32 w-80 h-80 bg-blue-600/15 rounded-full blur-3xl animate-pulse"></div>
        <div className="absolute top-40 -left-32 w-80 h-80 bg-indigo-600/15 rounded-full blur-3xl animate-pulse delay-1000"></div>
      </div>
      
      <div className="relative w-full max-w-md px-4">
        <div className="flex items-center justify-center space-x-3 mb-8">
          <div className="w-12 h-12 bg-gradient-to-r from-blue-500 to-indigo-600 rounded-xl flex items-center justify-center">
            <LogIn className="h-7 w-7 text-white" />
          </div>
          <h1 className="text-3xl font-bold bg-gradient-to-r from-white to-blue-200 bg-clip-text text-transparent">
            FoundrLab
          </h1>
        </div>
        
        <Card className="bg-white/10 backdrop-blur-md border-white/20 text-white">
          <CardHeader className="text-center pb-6">
            <CardTitle className="text-2xl font-bold text-white">
              Welcome Back
            </CardTitle>
            <CardDescription className="text-white/60">
              Sign in to your FoundrLab account
            </CardDescription>
          </CardHeader>
          
          <CardContent className="space-y-4">
            {error && (
              <Alert variant="destructive">
                <AlertDescription>{error}</AlertDescription>
              </Alert>
            )}
            
            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="email">Email Address</Label>
                <Input
                  id="email"
                  type="email"
                  placeholder="Enter your email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  required
                  disabled={submitting}
                  className="h-11"
                />
              </div>
              
              <div className="space-y-2">
                <Label htmlFor="password">Password</Label>
                <div className="relative">
                  <Input
                    id="password"
                    type={showPassword ? 'text' : 'password'}
                    placeholder="Enter your password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    required
                    disabled={submitting}
                    className="h-11 pr-10"
                  />
                  <Button
                    type="button"
                    variant="ghost"
                    size="sm"
                    className="absolute right-0 top-0 h-full px-3 py-2 hover:bg-transparent"
                    onClick={() => setShowPassword(!showPassword)}
                    disabled={submitting}
                  >
                    {showPassword ? (
                      <EyeOff className="h-4 w-4 text-gray-400" />
                    ) : (
                      <Eye className="h-4 w-4 text-gray-400" />
                    )}
                  </Button>
                </div>
              </div>
              
              <div className="flex items-center justify-between">
                <div className="text-sm">
                  <Link 
                    href="/forgot-password" 
                    className="text-blue-300 hover:text-blue-200 font-medium"
                  >
                    Forgot password?
                  </Link>
                </div>
              </div>
              
              <Button 
                type="submit" 
                className="w-full h-11 bg-gradient-to-r from-blue-600 to-indigo-700 hover:from-blue-700 hover:to-indigo-800 text-white border-0 rounded-xl font-semibold" 
                disabled={submitting}
              >
                {submitting ? (
                  <div className="flex items-center space-x-2">
                    <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white"></div>
                    <span>Signing in...</span>
                  </div>
                ) : (
                  <div className="flex items-center space-x-2">
                    <LogIn className="h-4 w-4" />
                    <span>Sign In</span>
                  </div>
                )}
              </Button>
            </form>

            {error.includes('Server connection error') && (
              <div className="mt-4 p-3 bg-yellow-50 border border-yellow-200 rounded-lg">
                <p className="text-sm text-yellow-800 mb-2">Database connection issue detected.</p>
                <Button
                  onClick={handleDevLogin}
                  variant="outline"
                  className="w-full h-10 border-yellow-300 text-yellow-800 hover:bg-yellow-100"
                  disabled={submitting}
                >
                  Use Development Login (SuperAdmin)
                </Button>
              </div>
            )}


            
            <div className="pt-4 text-center">
              <div className="text-sm text-white/60">
                Don't have an account? Contact your administrator.
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}