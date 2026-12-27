export type DateRange = { label: string; from: string; to: string }

export function createCalendar(now = new Date()) {
  function dateAtOffset(daysAgo: number) {
    const date = new Date(now)
    date.setUTCDate(date.getUTCDate() - daysAgo)
    return date.toISOString().slice(0, 10)
  }

  const today = dateAtOffset(0)
  const earliest = dateAtOffset(179)

  const defaultRange: DateRange = { label: 'Last 30 days', from: dateAtOffset(29), to: today }

  const presets: DateRange[] = [
    { label: 'Today', from: today, to: today },
    { label: 'Yesterday', from: dateAtOffset(1), to: dateAtOffset(1) },
    { label: 'Last 7 days', from: dateAtOffset(6), to: today },
    defaultRange,
    { label: 'Last 90 days', from: dateAtOffset(89), to: today },
  ]

  function daysAgo(date: string) {
    return (Date.parse(today) - Date.parse(date)) / 86_400_000
  }

  const cutoff = now.toISOString().slice(11, 16)
  return { now: now.toISOString(), today, earliest, cutoff, defaultRange, presets, daysAgo, dateAtOffset }
}

export type Calendar = ReturnType<typeof createCalendar>
