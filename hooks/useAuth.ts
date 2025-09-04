import { useQuery } from '@tanstack/react-query'
import { apiRequest } from '@/lib/queryClient'

export interface User {
  id: string
  username: string
  email: string | null
  firstName: string | null
  lastName: string | null
  bio: string | null
  profileImageUrl: string | null
  createdAt: string
  updatedAt: string
}

// Dev user for testing
const DEV_USER: User = {
  id: 'dev-user',
  username: 'dev',
  email: 'dev@example.com',
  firstName: 'Dev',
  lastName: 'User',
  bio: 'Development user',
  profileImageUrl: null,
  createdAt: new Date().toISOString(),
  updatedAt: new Date().toISOString(),
}

export function useAuth() {
  const { data: user, isLoading, error } = useQuery<User>({
    queryKey: ['/api/auth/user'],
    retry: false,
    staleTime: 5 * 60 * 1000,
    queryFn: async () => {
      const response = await fetch("/api/auth/user", {
        credentials: 'include'
      });
      if (!response.ok) {
        throw new Error('Failed to fetch user');
      }
      return response.json();
    },
  })

  // For development, assume authentication works
  const isDev = process.env.NODE_ENV === 'development'
  
  return {
    user: isDev ? DEV_USER : user,
    isLoading: isDev ? false : isLoading,
    isAuthenticated: isDev ? true : !!user,
    error: isDev ? null : error,
  }
}