import { create } from 'zustand';
import { devtools } from 'zustand/middleware';

interface User {
  id: string;
  email: string;
  firstName: string;
  lastName: string;
  profileImageUrl: string;
  createdAt: string;
}

interface AuthState {
  user: User | null;
  isLoading: boolean;
  isAuthenticated: boolean;
  
  // Actions
  setUser: (user: User | null) => void;
  setLoading: (loading: boolean) => void;
  logout: () => void;
  
  // Computed values
  getDisplayName: () => string;
  getInitials: () => string;
}

export const useAuthStore = create<AuthState>()(
  devtools(
    (set, get) => ({
      user: null,
      isLoading: true,
      isAuthenticated: false,
      
      setUser: (user) => set({ 
        user, 
        isAuthenticated: !!user,
        isLoading: false 
      }),
      
      setLoading: (loading) => set({ isLoading: loading }),
      
      logout: () => {
        set({ user: null, isAuthenticated: false });
        window.location.href = "/api/logout";
      },
      
      getDisplayName: () => {
        const { user } = get();
        if (user?.firstName && user?.lastName) {
          return `${user.firstName} ${user.lastName}`;
        } else if (user?.firstName) {
          return user.firstName;
        } else if (user?.email) {
          return user.email.split('@')[0];
        }
        return "User";
      },
      
      getInitials: () => {
        const { user } = get();
        if (user?.firstName && user?.lastName) {
          return `${user.firstName[0]}${user.lastName[0]}`.toUpperCase();
        } else if (user?.firstName) {
          return user.firstName[0].toUpperCase();
        } else if (user?.email) {
          return user.email[0].toUpperCase();
        }
        return "U";
      }
    }),
    {
      name: 'auth-store',
    }
  )
);