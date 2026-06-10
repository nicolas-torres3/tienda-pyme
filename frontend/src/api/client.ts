import axios, { AxiosError, type InternalAxiosRequestConfig } from 'axios'

import { useAuthStore } from '../store/auth'

const baseURL = import.meta.env.VITE_API_URL ?? 'http://localhost:8000/api'

export const apiClient = axios.create({
  baseURL,
  headers: { 'Content-Type': 'application/json' },
})

apiClient.interceptors.request.use((config) => {
  const token = useAuthStore.getState().accessToken
  if (token) {
    config.headers.Authorization = `Bearer ${token}`
  }
  return config
})

type RetriableConfig = InternalAxiosRequestConfig & { _retry?: boolean }

let isRefreshing = false
let pending: { resolve: (token: string) => void; reject: (error: unknown) => void }[] = []

function flushPending(error: unknown, token: string | null) {
  pending.forEach((p) => (token ? p.resolve(token) : p.reject(error)))
  pending = []
}

apiClient.interceptors.response.use(
  (response) => response,
  async (error: AxiosError) => {
    const original = error.config as RetriableConfig | undefined
    const status = error.response?.status
    const { refreshToken, setTokens, logout } = useAuthStore.getState()

    const canRetry =
      status === 401 &&
      original != null &&
      !original._retry &&
      Boolean(refreshToken) &&
      !original.url?.includes('/auth/refresh')

    if (!canRetry || !original) {
      return Promise.reject(error)
    }

    if (isRefreshing) {
      return new Promise((resolve, reject) => {
        pending.push({
          resolve: (token) => {
            original.headers.Authorization = `Bearer ${token}`
            resolve(apiClient(original))
          },
          reject,
        })
      })
    }

    original._retry = true
    isRefreshing = true
    try {
      const { data } = await axios.post<{ access: string; refresh?: string }>(
        `${baseURL}/auth/refresh/`,
        { refresh: refreshToken },
      )
      setTokens(data.access, data.refresh)
      flushPending(null, data.access)
      original.headers.Authorization = `Bearer ${data.access}`
      return apiClient(original)
    } catch (refreshError) {
      flushPending(refreshError, null)
      logout()
      return Promise.reject(refreshError)
    } finally {
      isRefreshing = false
    }
  },
)
