import { useMutation } from '@tanstack/react-query'
import { useToast } from '@/hooks/use-toast'
import { useAuthStore } from '../utils'
import { signIn, signOut, signUp } from './api'

export const useSignIn = () => {
  const login = useAuthStore((state) => state.login)
  const { errorToast } = useToast()

  return useMutation({
    mutationFn: signIn,
    onSuccess: (data) => login(data.token),
    onError: (error) => errorToast(error, 'Could not sign in'),
  })
}

export const useSignUp = () => {
  const login = useAuthStore((state) => state.login)
  const { errorToast } = useToast()

  return useMutation({
    mutationFn: signUp,
    onSuccess: (data) => login(data.token),
    onError: (error) => errorToast(error, 'Could not create the account'),
  })
}

export const useSignOut = () => {
  const logout = useAuthStore((state) => state.logout)
  const { successToast, errorToast } = useToast()

  return useMutation({
    mutationFn: signOut,
    onSuccess: () => {
      logout()
      successToast('User logout successfully')
    },
    onError: (error) => errorToast(error, 'Could not log out'),
  })
}
