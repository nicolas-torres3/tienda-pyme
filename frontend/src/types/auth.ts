export interface User {
  id: number
  email: string
  first_name: string
  last_name: string
  is_staff: boolean
}

export interface LoginPayload {
  email: string
  password: string
}

export interface RegisterPayload {
  email: string
  password: string
  first_name: string
  last_name: string
}

export interface LoginResponse {
  access: string
  refresh: string
  user: User
}
