import { create } from 'zustand';
import { persist } from 'zustand/middleware';

const useAuthStore = create(
  persist(
    (set, get) => ({
      token: null,
      email: null,
      role: null,
      isAuthenticated: false,
      
      login: (token, email, role) => {
        set({
          token,
          email,
          role,
          isAuthenticated: true,
        });
      },
      
      logout: () => {
        set({
          token: null,
          email: null,
          role: null,
          isAuthenticated: false,
        });
      },
      
      getToken: () => get().token,
    }),
    {
      name: 'mehta-food-hub-auth',
    }
  )
);

export default useAuthStore;
