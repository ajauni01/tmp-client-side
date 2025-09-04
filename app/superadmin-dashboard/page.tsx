'use client'

import { useState, useEffect } from 'react'
import { useAuth } from '@/contexts/AuthContext'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Alert, AlertDescription } from '@/components/ui/alert'
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table'
import { Users, GraduationCap, BookOpen, BarChart3, Settings, LogOut, UserPlus, Trash2, UserMinus, RefreshCw } from 'lucide-react'

interface User {
  id: number
  email: string
  firstName: string
  lastName: string
  role: string
  passwordSet: boolean
  createdAt: string
  lastLoginAt: string | null
  isActive: boolean
}

export default function SuperAdminDashboard() {
  const { user, logout, loading } = useAuth()
  const [users, setUsers] = useState<User[]>([])
  const [loadingUsers, setLoadingUsers] = useState(true)
  const [error, setError] = useState('')
  const [message, setMessage] = useState('')
  const [deletingUserId, setDeletingUserId] = useState<number | null>(null)

  const fetchUsers = async () => {
    try {
      setLoadingUsers(true)
      setError('')
      const response = await fetch('/api/auth/users', {
        credentials: 'include'
      })
      
      if (response.ok) {
        const userData = await response.json()
        setUsers(userData)
      } else {
        setError('Failed to load users')
      }
    } catch (error) {
      setError('Connection error while loading users')
    } finally {
      setLoadingUsers(false)
    }
  }

  const handleDeleteUser = async (userId: number, userName: string) => {
    if (!confirm(`Are you sure you want to remove ${userName}? This action cannot be undone.`)) {
      return
    }

    try {
      setDeletingUserId(userId)
      setError('')
      const response = await fetch(`/api/auth/users/${userId}`, {
        method: 'DELETE',
        credentials: 'include'
      })

      if (response.ok) {
        setMessage(`User ${userName} has been removed successfully.`)
        setUsers(users.filter(u => u.id !== userId))
        setTimeout(() => setMessage(''), 5000)
      } else {
        const errorData = await response.json()
        setError(errorData.message || 'Failed to remove user')
      }
    } catch (error) {
      setError('Connection error while removing user')
    } finally {
      setDeletingUserId(null)
    }
  }

  const getRoleBadgeColor = (role: string) => {
    switch (role) {
      case '0':
      case 'SuperAdmin':
        return 'bg-red-50 text-red-700 border-red-200'
      case '1':
      case 'Professor':
        return 'bg-blue-50 text-blue-700 border-blue-200'
      case '2':
      case 'Student':
        return 'bg-green-50 text-green-700 border-green-200'
      default:
        return 'bg-gray-50 text-gray-700 border-gray-200'
    }
  }

  const getRoleDisplayName = (role: string) => {
    switch (role) {
      case '0': return 'SuperAdmin'
      case 'SuperAdmin': return 'SuperAdmin'
      case '1': return 'Professor'
      case 'Professor': return 'Professor'
      case '2': return 'Student'
      case 'Student': return 'Student'
      default: return role
    }
  }

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric'
    })
  }

  // Move useEffect to be called unconditionally
  useEffect(() => {
    if (user && (user.role === 'SuperAdmin' || user.role === '0' || user.roleName === 'SuperAdmin')) {
      fetchUsers()
    }
  }, [user])

  // Show loading while authentication is being checked
  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600 mx-auto mb-4"></div>
          <p className="text-gray-600">Loading dashboard...</p>
        </div>
      </div>
    )
  }

  // Redirect non-SuperAdmin users  
  if (!user || (user.role !== 'SuperAdmin' && user.role !== '0' && user.roleName !== 'SuperAdmin')) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <p className="text-red-600">Access denied. SuperAdmin role required.</p>
          <p className="text-sm text-gray-500 mt-2">Current role: {user?.role || 'Not authenticated'}</p>
        </div>
      </div>
    )
  }

  const professors = users.filter(u => u.role === '1' || u.role === 'Professor')
  const students = users.filter(u => u.role === '2' || u.role === 'Student')
  const superAdmins = users.filter(u => u.role === '0' || u.role === 'SuperAdmin')

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900">
      {/* Header */}
      <header className="bg-white dark:bg-gray-800 shadow-sm border-b">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-16">
            <div className="flex items-center">
              <h1 className="text-xl font-semibold text-gray-900 dark:text-white">
                SuperAdmin Dashboard
              </h1>
            </div>
            <div className="flex items-center space-x-4">
              <div className="text-sm text-gray-600 dark:text-gray-300">
                Welcome, {user?.firstName} {user?.lastName}
              </div>
              <Badge variant="outline" className="bg-red-50 text-red-700 border-red-200">
                SuperAdmin
              </Badge>
              <Button
                variant="outline"
                size="sm"
                onClick={() => logout()}
                className="flex items-center space-x-2"
              >
                <LogOut className="h-4 w-4" />
                <span>Logout</span>
              </Button>
            </div>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Alerts */}
        {error && (
          <Alert variant="destructive" className="mb-6">
            <AlertDescription>{error}</AlertDescription>
          </Alert>
        )}
        
        {message && (
          <Alert className="mb-6 border-green-200 bg-green-50">
            <AlertDescription className="text-green-800">{message}</AlertDescription>
          </Alert>
        )}

        {/* Overview Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Total Users</CardTitle>
              <Users className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{users.length}</div>
              <p className="text-xs text-muted-foreground">Active users</p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Professors</CardTitle>
              <GraduationCap className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{professors.length}</div>
              <p className="text-xs text-muted-foreground">Teaching staff</p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Students</CardTitle>
              <BookOpen className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{students.length}</div>
              <p className="text-xs text-muted-foreground">Enrolled students</p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">SuperAdmins</CardTitle>
              <Settings className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{superAdmins.length}</div>
              <p className="text-xs text-muted-foreground">System admins</p>
            </CardContent>
          </Card>
        </div>

        {/* Quick Actions */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
          <Card className="hover:shadow-lg transition-shadow">
            <CardHeader>
              <CardTitle className="flex items-center space-x-2">
                <Users className="h-5 w-5 text-blue-600" />
                <span>User Management</span>
              </CardTitle>
              <CardDescription>
                Manage professors, students, and system users
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-2">
                <Button 
                  className="w-full justify-start" 
                  variant="outline"
                  onClick={() => window.location.href = '/superadmin-dashboard/add-professor'}
                >
                  <UserPlus className="h-4 w-4 mr-2" />
                  Add Professor
                </Button>
                <Button 
                  className="w-full justify-start" 
                  variant="outline"
                  onClick={() => window.location.href = '/superadmin-dashboard/add-student'}
                >
                  <Users className="h-4 w-4 mr-2" />
                  Add Student
                </Button>
                <Button 
                  className="w-full justify-start" 
                  variant="outline"
                  onClick={() => window.location.href = '/superadmin-dashboard/add-superadmin'}
                >
                  <Settings className="h-4 w-4 mr-2" />
                  Add SuperAdmin
                </Button>
                <Button 
                  className="w-full justify-start" 
                  variant="outline"
                  onClick={fetchUsers}
                  disabled={loadingUsers}
                >
                  <RefreshCw className={`h-4 w-4 mr-2 ${loadingUsers ? 'animate-spin' : ''}`} />
                  Refresh Users
                </Button>
              </div>
            </CardContent>
          </Card>

          <Card className="hover:shadow-lg transition-shadow">
            <CardHeader>
              <CardTitle className="flex items-center space-x-2">
                <BookOpen className="h-5 w-5 text-green-600" />
                <span>Course Management</span>
              </CardTitle>
              <CardDescription>
                Create and manage courses and batches
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-2">
                <Button className="w-full justify-start" variant="outline">
                  <BookOpen className="h-4 w-4 mr-2" />
                  Create Course
                </Button>
                <Button className="w-full justify-start" variant="outline">
                  <Users className="h-4 w-4 mr-2" />
                  Create Batch
                </Button>
              </div>
            </CardContent>
          </Card>

          <Card className="hover:shadow-lg transition-shadow">
            <CardHeader>
              <CardTitle className="flex items-center space-x-2">
                <BarChart3 className="h-5 w-5 text-purple-600" />
                <span>Analytics</span>
              </CardTitle>
              <CardDescription>
                View system statistics and reports
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-2">
                <Button className="w-full justify-start" variant="outline">
                  <BarChart3 className="h-4 w-4 mr-2" />
                  System Reports
                </Button>
                <Button className="w-full justify-start" variant="outline">
                  <Settings className="h-4 w-4 mr-2" />
                  System Settings
                </Button>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* User Management Section */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center space-x-2">
              <Users className="h-5 w-5" />
              <span>User Management</span>
            </CardTitle>
            <CardDescription>
              Manage professors, students, and system users with removal options
            </CardDescription>
          </CardHeader>
          <CardContent>
            {loadingUsers ? (
              <div className="text-center py-8">
                <RefreshCw className="h-8 w-8 animate-spin mx-auto mb-4 text-blue-600" />
                <p className="text-gray-600">Loading users...</p>
              </div>
            ) : users.length === 0 ? (
              <div className="text-center py-8 text-gray-500">
                <Users className="h-12 w-12 mx-auto mb-4 text-gray-300" />
                <p>No users found. Start by adding professors and students.</p>
                <div className="mt-4 space-x-2">
                  <Button onClick={() => window.location.href = '/superadmin-dashboard/add-professor'}>
                    Add Professor
                  </Button>
                  <Button variant="outline" onClick={() => window.location.href = '/superadmin-dashboard/add-student'}>
                    Add Student
                  </Button>
                </div>
              </div>
            ) : (
              <div className="overflow-x-auto">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Name</TableHead>
                      <TableHead>Email</TableHead>
                      <TableHead>Role</TableHead>
                      <TableHead>Status</TableHead>
                      <TableHead>Created</TableHead>
                      <TableHead>Last Login</TableHead>
                      <TableHead>Actions</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {users.map((userItem) => (
                      <TableRow key={userItem.id}>
                        <TableCell className="font-medium">
                          {userItem.firstName} {userItem.lastName}
                        </TableCell>
                        <TableCell>{userItem.email}</TableCell>
                        <TableCell>
                          <Badge variant="outline" className={getRoleBadgeColor(userItem.role)}>
                            {getRoleDisplayName(userItem.role)}
                          </Badge>
                        </TableCell>
                        <TableCell>
                          <Badge variant={userItem.passwordSet ? "default" : "secondary"}>
                            {userItem.passwordSet ? 'Active' : 'Pending Setup'}
                          </Badge>
                        </TableCell>
                        <TableCell>{formatDate(userItem.createdAt)}</TableCell>
                        <TableCell>
                          {userItem.lastLoginAt ? formatDate(userItem.lastLoginAt) : 'Never'}
                        </TableCell>
                        <TableCell>
                          {userItem.id !== user?.id && (
                            <Button
                              variant="destructive"
                              size="sm"
                              onClick={() => handleDeleteUser(userItem.id, `${userItem.firstName} ${userItem.lastName}`)}
                              disabled={deletingUserId === userItem.id}
                            >
                              {deletingUserId === userItem.id ? (
                                <RefreshCw className="h-4 w-4 animate-spin" />
                              ) : (
                                <Trash2 className="h-4 w-4" />
                              )}
                            </Button>
                          )}
                          {userItem.id === user?.id && (
                            <Badge variant="outline" className="text-xs">
                              Current User
                            </Badge>
                          )}
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  )
}