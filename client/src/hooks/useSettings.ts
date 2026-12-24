import { useMutation, useQueryClient } from '@tanstack/react-query'
import { changePassword, updateProfile } from '../api/auth'
import { ApiError } from '../api/request'

export function useSettings() {
  const client = useQueryClient()

  async function handleError(error: Error) {
    if (error instanceof ApiError && (error.status === 401 || error.code === 'SESSION_START_FAILED')) {
      await client.invalidateQueries({ queryKey: ['session'] })
    }
  }

  const profile = useMutation({
    mutationFn: updateProfile,
    networkMode: 'always',
    onError: handleError,
    onSuccess: async (user) => {
      await client.cancelQueries({ queryKey: ['session'] })
      client.setQueryData(['session'], user)
    },
  })

  const password = useMutation({
    mutationFn: changePassword,
    networkMode: 'always',
    gcTime: 0,
    onError: handleError,
  })

  return { profile, password }
}
