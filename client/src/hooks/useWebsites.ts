import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { ApiError, request } from '../api/request'
import { useSession } from './useAuth'

export type WebsiteDraft = { name: string; domain: string }
export type Website = WebsiteDraft & {
  id: string
  trackingId: string
  lastEventAt: string | null
  status: 'Waiting' | 'Active' | 'Inactive'
}

export function useWebsites() {
  const client = useQueryClient()
  const { data: user } = useSession('websites')
  const queryKey = ['private', user?.id, 'websites'] as const

  function handleSessionError(error: unknown) {
    if (error instanceof ApiError && error.status === 401) {
      client.removeQueries({ queryKey: ['private'] })
      client.setQueryData(['session'], null)
    }
  }

  const list = useQuery({
    queryKey,
    enabled: !!user,
    retry: false,
    networkMode: 'always',
    queryFn: async ({ signal }) => {
      try {
        const result = await request<{ websites: Website[] }>('/websites', { signal })
        return result.websites
      } catch (error) {
        if (!signal.aborted) handleSessionError(error)
        throw error
      }
    },
  })

  const save = useMutation({
    retry: false,
    networkMode: 'always',
    gcTime: 0,
    mutationFn: ({ id, ...body }: WebsiteDraft & { id?: string }) =>
      request<{ website: Website }>(id ? `/websites/${id}` : '/websites', {
        method: id ? 'PATCH' : 'POST', body,
      }),
    onSuccess: () => client.invalidateQueries({ queryKey }),
    onError: handleSessionError,
  })

  const remove = useMutation({
    retry: false,
    networkMode: 'always',
    gcTime: 0,
    mutationFn: (id: string) =>
      request<{ success: true }>(`/websites/${id}`, { method: 'DELETE' }),
    onSuccess: () => client.invalidateQueries({ queryKey }),
    onError: handleSessionError,
  })

  return { list, save, remove, userId: user?.id }
}
