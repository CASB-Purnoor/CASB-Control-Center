import { create } from 'zustand'
import { persist } from 'zustand/middleware'

export interface User {
  id: string
  username: string
  role: string
  organization: string
  deviceTrust: boolean
}

export interface AuthState {
  user: User | null
  token: string | null
  isAuthenticated: boolean
  mfaVerified: boolean
  login: (user: User, token: string) => void
  logout: () => void
  setMfaVerified: (verified: boolean) => void
}

export const useAuthStore = create<AuthState>()(
  persist(
    (set) => ({
      user: null,
      token: null,
      isAuthenticated: false,
      mfaVerified: false,
      login: (user, token) => set({ 
        user, 
        token, 
        isAuthenticated: true,
        mfaVerified: false 
      }),
      logout: () => set({ 
        user: null, 
        token: null, 
        isAuthenticated: false,
        mfaVerified: false 
      }),
      setMfaVerified: (verified) => set({ mfaVerified: verified }),
    }),
    {
      name: 'casb-auth',
      partialize: (state) => ({
        user: state.user,
        token: state.token,
        isAuthenticated: state.isAuthenticated,
        mfaVerified: state.mfaVerified,
      }),
    }
  )
)
