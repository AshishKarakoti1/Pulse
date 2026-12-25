import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { getSession, login, logout, register, type User } from '../api/auth'

const sessionKey = ['session'] as const

export function useSession(mode: 'guest' | 'protected' | 'settings' | 'websites') {
  return useQuery<User | null>({
    queryKey: sessionKey,
    // Only guest pages can reuse a recent signed-out result.
    staleTime: (query) => mode === 'guest' && query.state.data === null ? 10_000 : 0,
    // Settings and Websites sit inside the protected route.
    refetchOnMount: mode === 'guest' || mode === 'protected',
    networkMode: 'always',
    queryFn: ({ signal }) => getSession(signal),
    retry: false,
  })
}

function useAuthMutation<Input>(action: (input: Input) => Promise<User | null>) {
  const client = useQueryClient()

  return useMutation({
    mutationFn: action,
    retry: false,
    gcTime: 0,
    onSuccess: async (user) => {
      // Stop an older /me response from overwriting the new session.
      await client.cancelQueries({ queryKey: sessionKey })
      client.removeQueries({ queryKey: ['private'] })
      client.setQueryData<User | null>(sessionKey, user)
    },
  })
}

export function useLogin() {
  return useAuthMutation(login)
}

export function useRegister() {
  return useAuthMutation(register)
}

export function useLogout() {
  return useAuthMutation<void>(logout)
}
