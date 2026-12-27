import { useQuery, useQueryClient } from '@tanstack/react-query'
import { getActiveVisitors, getAnalytics } from '../api/analytics'
import { ApiError } from '../api/request'
import type { DateRange } from '../data/dateRange'
import { useSession } from './useAuth'

function useAnalyticsRequest(websiteId: string) {
  const client = useQueryClient()
  const { data: user } = useSession('websites')

  async function run<T>(signal: AbortSignal, fetchData: () => Promise<T>) {
    try {
      return await fetchData()
    } catch (error) {
      if (!signal.aborted && error instanceof ApiError && error.status === 401) {
        client.removeQueries({ queryKey: ['private'] })
        client.setQueryData(['session'], null)
      }
      throw error
    }
  }

  return {
    key: ['private', user?.id, 'analytics', websiteId] as const,
    enabled: Boolean(user?.id && websiteId),
    run,
  }
}

export function useAnalytics(websiteId: string, range: DateRange, compare: boolean) {
  const { key, enabled, run } = useAnalyticsRequest(websiteId)
  return useQuery({
    queryKey: [...key, 'report', range.from, range.to, compare],
    enabled,
    retry: false,
    networkMode: 'always',
    queryFn: ({ signal }) => run(signal, () => getAnalytics(websiteId, range, compare, signal)),
  })
}

export function useActiveVisitors(websiteId: string) {
  const { key, enabled, run } = useAnalyticsRequest(websiteId)
  return useQuery({
    // Historical filters never affect the rolling five-minute window.
    queryKey: [...key, 'active'],
    enabled,
    retry: false,
    networkMode: 'always',
    refetchInterval: 30_000,
    refetchIntervalInBackground: false,
    queryFn: ({ signal }) => run(signal, () => getActiveVisitors(websiteId, signal)),
  })
}
