import { create } from 'zustand';
import { devtools } from 'zustand/middleware';

interface UIState {
  // Navigation
  mobileMenuOpen: boolean;
  showProfileModal: boolean;
  
  // Theme
  theme: 'light' | 'dark' | 'system';
  
  // Global loading states
  isGeneratingContent: boolean;
  
  // Toast notifications
  toasts: Array<{
    id: string;
    title: string;
    description?: string;
    variant?: 'default' | 'destructive' | 'success';
  }>;
  
  // Actions
  setMobileMenuOpen: (open: boolean) => void;
  setShowProfileModal: (show: boolean) => void;
  setTheme: (theme: 'light' | 'dark' | 'system') => void;
  setIsGeneratingContent: (generating: boolean) => void;
  
  // Toast actions
  addToast: (toast: Omit<UIState['toasts'][0], 'id'>) => void;
  removeToast: (id: string) => void;
  clearToasts: () => void;
}

export const useUIStore = create<UIState>()(
  devtools(
    (set, get) => ({
      // Initial state
      mobileMenuOpen: false,
      showProfileModal: false,
      theme: 'system',
      isGeneratingContent: false,
      toasts: [],
      
      // Actions
      setMobileMenuOpen: (open) => set({ mobileMenuOpen: open }),
      setShowProfileModal: (show) => set({ showProfileModal: show }),
      setTheme: (theme) => set({ theme }),
      setIsGeneratingContent: (generating) => set({ isGeneratingContent: generating }),
      
      // Toast actions
      addToast: (toast) => {
        const id = Math.random().toString(36).substring(2, 9);
        set((state) => ({
          toasts: [...state.toasts, { ...toast, id }]
        }));
        
        // Auto-remove toast after 5 seconds
        setTimeout(() => {
          get().removeToast(id);
        }, 5000);
      },
      
      removeToast: (id) => set((state) => ({
        toasts: state.toasts.filter(toast => toast.id !== id)
      })),
      
      clearToasts: () => set({ toasts: [] })
    }),
    {
      name: 'ui-store',
    }
  )
);