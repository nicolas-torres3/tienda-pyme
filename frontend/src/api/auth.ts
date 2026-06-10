import { useMutation, useQueryClient } from '@tanstack/react-query'

import { apiClient } from './client'
import { mergeGuestCart } from './cart'
import { useAuthStore } from '../store/auth'
import type { LoginPayload, LoginResponse, RegisterPayload, User } from '../types/auth'

export function useLogin() {
  const setAuth = useAuthStore((s) => s.setAuth)
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: async (payload: LoginPayload) => {
      const { data } = await apiClient.post<LoginResponse>('/auth/login/', payload)
      return data
    },
    onSuccess: async (data) => {
      setAuth(data.user, data.access, data.refresh)
      await mergeGuestCart()
      queryClient.invalidateQueries({ queryKey: ['cart'] })
    },
  })
}

export function useRegister() {
  return useMutation({
    mutationFn: async (payload: RegisterPayload) => {
      const { data } = await apiClient.post<User>('/auth/register/', payload)
      return data
    },
  })
}

export async function performLogout() {
  const { refreshToken, logout } = useAuthStore.getState()
  try {
    if (refreshToken) {
      await apiClient.post('/auth/logout/', { refresh: refreshToken })
    }
  } catch {
    // noop
  }
  logout()
}
