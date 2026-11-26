import { apiClient, createApiError, toApiError } from '@/lib/api-client'

type AuthResult = { token: string }

export type SignInPayload = { email: string; password: string }
export type SignUpPayload = { name: string; email: string; password: string }

export const signIn = async (payload: SignInPayload): Promise<AuthResult> => {
  try {
    const response = await apiClient
      .client()
      .post<AuthResult>('/auth/sign-in/email', payload)

    if (!response.ok) {
      throw createApiError(response.message, response.status)
    }

    return response.data
  } catch (error) {
    throw toApiError(error, 'Failed to sign in')
  }
}

export const signUp = async (payload: SignUpPayload): Promise<AuthResult> => {
  try {
    const response = await apiClient
      .client()
      .post<AuthResult>('/auth/sign-up/email', payload)

    if (!response.ok) {
      throw createApiError(response.message, response.status)
    }

    return response.data
  } catch (error) {
    throw toApiError(error, 'Failed to create the account')
  }
}

export const signOut = async (): Promise<void> => {
  try {
    const response = await apiClient.client().post('/auth/sign-out')

    if (!response.ok) {
      throw createApiError(response.message, response.status)
    }
  } catch (error) {
    throw toApiError(error, 'Failed to log out')
  }
}
