import { sampleNow } from './sampleTraffic.ts'

export type DateRange = { label: string; from: string; to: string }

export function sampleDate(daysAgo: number) {
  const date = new Date(sampleNow)
  date.setUTCDate(date.getUTCDate() - daysAgo)
  return date.toISOString().slice(0, 10)
}

export const today = sampleDate(0)
export const earliest = sampleDate(179)

export const defaultRange: DateRange = { label: 'Last 30 days', from: sampleDate(29), to: today }

export const presets: DateRange[] = [
  { label: 'Today', from: today, to: today },
  { label: 'Yesterday', from: sampleDate(1), to: sampleDate(1) },
  { label: 'Last 7 days', from: sampleDate(6), to: today },
  defaultRange,
  { label: 'Last 90 days', from: sampleDate(89), to: today },
]

export function daysAgo(date: string) {
  return (Date.parse(today) - Date.parse(date)) / 86_400_000
}
