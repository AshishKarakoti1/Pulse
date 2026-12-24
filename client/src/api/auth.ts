import { ApiError, request } from './request'

export type User = { id: string; name: string; email: string }
export type LoginInput = { email: string; password: string }
export type RegisterInput = LoginInput & { name: string; confirmPassword: string }
type UserResponse = { success: true; user: User }

export async function getSession(signal?: AbortSignal): Promise<User | null> {
  try {
    const result = await request<UserResponse>('/auth/me', { signal })
    return result.user
  } catch (error) {
    if (error instanceof ApiError && error.status === 401 && error.code === 'UNAUTHENTICATED') {
      return null
    }
    throw error
  }
}

export async function login(body: LoginInput) {
  const result = await request<UserResponse>('/auth/login', { method: 'POST', body })
  return result.user
}

export async function register(body: RegisterInput) {
  const result = await request<UserResponse>('/auth/register', { method: 'POST', body })
  return result.user
}

export async function logout() {
  await request<{ success: true; message: string }>('/auth/logout', { method: 'POST' })
  return null
}

export type PasswordChange = {
  currentPassword: string
  newPassword: string
  confirmPassword: string
}

export async function updateProfile(name: string) {
  const result = await request<UserResponse>('/auth/profile', {
    method: 'PATCH', body: { name },
  })
  return result.user
}

export async function changePassword(body: PasswordChange) {
  await request<{ success: true; message: string }>('/auth/password', {
    method: 'PATCH', body,
  })
}
