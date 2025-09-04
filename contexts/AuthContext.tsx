'use client'

import React, { createContext, useContext, useEffect, useState } from 'react'

export interface User {
  id: number
  email: string
  firstName: string
  lastName: string
  role: 'SuperAdmin' | 'Professor' | 'Student'
  roleName: string
  passwordSet: boolean
  lastLoginAt?: string
}

interface AuthContextType {
  user: User | null
  loading: boolean
  login: (email: string, password: string) => Promise<{ success: boolean; message: string }>
  logout: () => Promise<void>
  requestPasswordReset: (email: string) => Promise<{ success: boolean; message: string; resetLink?: string }>
  resetPassword: (email: string, token: string, newPassword: string) => Promise<{ success: boolean; message: string }>
  checkAuth: () => Promise<void>
  isAuthenticated: boolean
  isRole: (role: string) => boolean
}

const AuthContext = createContext<AuthContextType | undefined>(undefined)

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User | null>(null)
  const [loading, setLoading] = useState(true)
  const [mounted, setMounted] = useState(false)

  const checkAuth = async () => {
    if (!mounted) return
    
    try {
      const response = await fetch('/api/auth/me', {
        credentials: 'include'
      })
      
      if (response.ok) {
        const userData = await response.json()
        // Transform role number to string for backward compatibility
        const mappedUser = {
          ...userData,
          role: userData.role === 0 || userData.role === '0' ? 'SuperAdmin' : 
                userData.role === 1 || userData.role === '1' ? 'Professor' : 
                userData.role === 2 || userData.role === '2' ? 'Student' : userData.role,
          roleName: userData.role === 0 || userData.role === '0' ? 'SuperAdmin' : 
                   userData.role === 1 || userData.role === '1' ? 'Professor' : 
                   userData.role === 2 || userData.role === '2' ? 'Student' : userData.role
        }
        console.log('Auth check - Original userData:', userData)
        console.log('Auth check - Mapped user:', mappedUser)
        setUser(mappedUser)
      } else {
        console.log('Auth check failed - Response not ok:', response.status)
        setUser(null)
      }
    } catch (error) {
      console.error('Auth check failed:', error)
      setUser(null)
    } finally {
      setLoading(false)
    }
  }

  const login = async (email: string, password: string) => {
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
          await checkAuth() // Refresh user data
          return { success: true, message: data.message }
        } else {
          return { success: false, message: data.message }
        }
      } else {
        // Handle server errors (like database connection issues)
        const errorText = await response.text()
        console.error('Login server error:', errorText)
        return { 
          success: false, 
          message: 'Server connection error. Please try again in a moment.' 
        }
      }
    } catch (error) {
      console.error('Login failed:', error)
      return { success: false, message: 'Login failed. Please try again.' }
    }
  }

  const logout = async () => {
    try {
      await fetch('/api/auth/logout', {
        method: 'POST',
        credentials: 'include'
      })
    } catch (error) {
      console.error('Logout failed:', error)
    } finally {
      setUser(null)
      window.location.href = '/'
    }
  }

  const requestPasswordReset = async (email: string) => {
    try {
      const response = await fetch('/api/auth/request-reset', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({ email })
      })

      const data = await response.json()
      return {
        success: data.success,
        message: data.message,
        resetLink: data.resetLink
      }
    } catch (error) {
      console.error('Password reset request failed:', error)
      return {
        success: false,
        message: 'Password reset request failed. Please try again.'
      }
    }
  }

  const resetPassword = async (email: string, token: string, newPassword: string) => {
    try {
      const response = await fetch('/api/auth/reset-password', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({ email, token, newPassword })
      })

      const data = await response.json()
      return {
        success: data.success,
        message: data.message
      }
    } catch (error) {
      console.error('Password reset failed:', error)
      return {
        success: false,
        message: 'Password reset failed. Please try again.'
      }
    }
  }

  const isAuthenticated = !!user
  const isRole = (role: string) => user?.role === role

  useEffect(() => {
    setMounted(true)
  }, [])

  useEffect(() => {
    if (mounted) {
      checkAuth()
    }
  }, [mounted])

  // Ensure loading doesn't persist indefinitely for homepage visitors
  useEffect(() => {
    const timeoutId = setTimeout(() => {
      if (loading) {
        setLoading(false)
      }
    }, 2000) // 2 second timeout

    return () => clearTimeout(timeoutId)
  }, [loading])

  const value = {
    user,
    loading,
    login,
    logout,
    requestPasswordReset,
    resetPassword,
    checkAuth,
    isAuthenticated,
    isRole
  }

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  )
}

export function useAuth() {
  const context = useContext(AuthContext)
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider')
  }
  return context
}