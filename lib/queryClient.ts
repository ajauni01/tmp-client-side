import { QueryClient, type QueryFunction } from '@tanstack/react-query'

// Default query function for all queries
const defaultQueryFn: QueryFunction = async ({ queryKey }) => {
  const url = queryKey[0] as string
  const response = await apiRequest('GET', url)
  return response.json()
}

// Create query client with default query function
export const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      staleTime: 5 * 60 * 1000, // 5 minutes
      retry: 1,
      queryFn: defaultQueryFn,
    },
  },
})

// API request helper
export async function apiRequest(
  method: 'GET' | 'POST' | 'PUT' | 'DELETE',
  url: string,
  data?: any
) {
  const options: RequestInit = {
    method,
    headers: {
      'Content-Type': 'application/json',
    },
    credentials: 'include', // Include cookies for authentication
  }

  if (data && method !== 'GET') {
    options.body = JSON.stringify(data)
  }

  const response = await fetch(url, options)
  
  if (!response.ok) {
    const errorData = await response.text()
    throw new Error(errorData || `HTTP error! status: ${response.status}`)
  }

  return response
}

