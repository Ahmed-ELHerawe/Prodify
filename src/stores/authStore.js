import { create } from 'zustand'
import { persist } from 'zustand/middleware'

export const useAuthStore = create(
  persist(
    (set, get) => ({
      user: null,
      users: [], // local "db" of registered users
      isAuthenticated: false,
      theme: 'dark',

      register: (data) => {
        const existing = get().users.find((u) => u.email === data.email)
        if (existing) return { success: false, error: 'Email already registered' }
        const newUser = {
          id: Date.now().toString(),
          name: data.name,
          email: data.email,
          password: data.password, // in real app → hash this
          avatar: data.name.charAt(0).toUpperCase(),
          createdAt: new Date().toISOString(),
        }
        set((state) => ({
          users: [...state.users, newUser],
          user: newUser,
          isAuthenticated: true,
        }))
        return { success: true }
      },

      login: (email, password) => {
        const found = get().users.find((u) => u.email === email && u.password === password)
        if (!found) return { success: false, error: 'Invalid email or password' }
        set({ user: found, isAuthenticated: true })
        return { success: true }
      },

      logout: () => set({ user: null, isAuthenticated: false }),

      updateProfile: (updates) => {
        set((state) => ({
          user: { ...state.user, ...updates },
          users: state.users.map((u) =>
            u.id === state.user.id ? { ...u, ...updates } : u
          ),
        }))
      },

      toggleTheme: () => set((state) => ({ theme: state.theme === 'dark' ? 'light' : 'dark' })),
      setTheme: (theme) => set({ theme }),
    }),
    { name: 'prodify-auth' }
  )
)
