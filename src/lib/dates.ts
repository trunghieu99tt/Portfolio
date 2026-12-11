/** Months are 'YYYY-MM'. */
const monthIndex = (month: string) => Number(month.slice(0, 4)) * 12 + Number(month.slice(5, 7))

export const monthsBetween = (from: string, to = new Date().toISOString().slice(0, 7)) =>
  monthIndex(to) - monthIndex(from) + 1

export function formatDuration(months: number) {
  const part = (n: number, unit: string) => (n ? `${n} ${unit}${n > 1 ? 's' : ''}` : '')
  return [part(Math.floor(months / 12), 'yr'), part(months % 12, 'mo')].filter(Boolean).join(' ')
}

export const formatMonth = (month: string) =>
  new Date(`${month}-01`).toLocaleDateString('en-US', { month: 'short', year: 'numeric', timeZone: 'UTC' })
