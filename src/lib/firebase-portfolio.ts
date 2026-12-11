export type TimelineEntry = {
  companyName: string
  title: string
  description?: string
  timeStart: string
  timeEnd?: string
  image?: string
  order: number
}

type Award = { title: string; href: string; rank?: string; date?: string }
type Certification = { title: string; href?: string; date: string; image?: string }
type ContactLink = { label: string; href: string }

type FirebasePortfolio = {
  timeline?: TimelineEntry[]
  awards?: Award[]
  certifications?: Certification[]
  contact?: ContactLink[]
  email?: string
}

const publicDatabaseUrl = 'https://messenger-app-9e350.firebaseio.com'
const monthYear = new Intl.DateTimeFormat('en-US', { month: 'short', year: 'numeric', timeZone: 'UTC' })

function text(value: unknown) {
  return typeof value === 'string' ? value.trim() || undefined : undefined
}

function httpUrl(value: unknown) {
  const raw = text(value)
  if (!raw) return undefined
  try {
    const url = new URL(raw)
    if ((url.protocol === 'https:' || url.protocol === 'http:') && !url.username && !url.password) return raw
  } catch {
    return undefined
  }
}

function imageUrl(value: unknown) {
  const raw = text(value)
  if (raw && /^data:image\/(?:png|jpeg|gif|webp|avif);base64,[a-z\d+/]+=*$/i.test(raw)) return raw
  return httpUrl(raw)
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return value !== null && typeof value === 'object' && !Array.isArray(value)
}

function records(value: unknown) {
  return Array.isArray(value) || isRecord(value) ? Object.values(value).filter(isRecord) : []
}

function mapRows<T>(raw: unknown, parse: (row: Record<string, unknown>) => T | undefined) {
  return records(raw).flatMap((row) => {
    const item = parse(row)
    return item === undefined ? [] : [item]
  })
}

function parseTimeline(row: Record<string, unknown>): TimelineEntry | undefined {
  const companyName = text(row.companyName)
  const title = text(row.title)
  const timeStart = text(row.timeStart)
  const order = row.order
  if (!companyName || !title || !timeStart || typeof order !== 'number' || !Number.isFinite(order)) return undefined

  return {
    companyName,
    title,
    timeStart,
    order,
    description: text(row.description),
    timeEnd: text(row.timeEnd),
    image: imageUrl(row.image),
  }
}

function parseAward(row: Record<string, unknown>): Award | undefined {
  const name = text(row.title)
  const href = httpUrl(row.url)
  if (!name || !href) return undefined

  const suffix = /\s(?:\((\d{4})\)|(\d{4}))$/.exec(name)
  const date = suffix?.[1] ?? suffix?.[2]
  const datedTitle = suffix ? name.slice(0, suffix.index) : name
  const prefix = /^(Champion in|Third Prize|Top \d+)\s+(?:[-–—]\s*)?/i.exec(datedTitle)
  if (!prefix) return { title: datedTitle, href, date }

  const rank = ({ 'champion in': '1st', 'third prize': '3rd' } as Record<string, string>)[prefix[1].toLowerCase()] ?? prefix[1]
  return { title: datedTitle.slice(prefix[0].length), href, rank, date }
}

function parseCertification(row: Record<string, unknown>) {
  const title = text(row.title)
  if (!title) return undefined
  const rawDate = text(row.date) ?? ''
  const dateValue = Date.parse(rawDate)
  const date = Number.isFinite(dateValue) && /^\d{4}-\d{2}/.test(rawDate) ? monthYear.format(dateValue) : rawDate
  const item: Certification = {
    title,
    href: httpUrl(row.credentialUrl),
    date,
    image: imageUrl(row.image),
  }
  return { item, dateValue: Number.isFinite(dateValue) ? dateValue : -Infinity }
}

function parseContact(raw: unknown) {
  const links: ContactLink[] = []
  let email: string | undefined
  for (const row of records(raw)) {
    const name = text(row.name)?.toLowerCase()
    const title = text(row.title)
    const service = title?.toLowerCase()
    if (name === 'envelope' || service === 'email') {
      const address = text(row.description)
      if (address && /^[a-z\d._%+\-]+@[a-z\d.-]+\.[a-z]{2,}$/i.test(address)) email = address
      continue
    }
    const href = httpUrl(row.url)
    const label = name === 'github' || service === 'github' ? 'GitHub' :
      name === 'linkedin-in' || service === 'linkedin' ? 'LinkedIn' : title
    if (label && href) links.push({ label, href })
  }
  return { contact: links.length ? links : undefined, email }
}

export async function getFirebasePortfolio(): Promise<FirebasePortfolio> {
  const configuredUrl = process.env.FIREBASE_DATABASEURL?.trim() ||
    process.env.NEXT_PUBLIC_FIREBASE_DATABASEURL?.trim() ||
    process.env.REACT_APP_FIREBASE_DATABASEURL?.trim() ||
    publicDatabaseUrl
  const base = httpUrl(configuredUrl)
  if (!base) return {}

  const read = async (path: string): Promise<unknown> => {
    const url = new URL(base)
    url.pathname = `${url.pathname.replace(/\/+$/, '')}/${path}.json`
    try {
      const res = await fetch(url, {
        next: { revalidate: 3600 },
        signal: AbortSignal.timeout(5000),
      })
      return res.ok ? await res.json() : undefined
    } catch {
      return undefined
    }
  }

  const [history, honors, credentials, contacts] = await Promise.all([
    read('timeline'), read('awards'), read('certifications'), read('contact'),
  ])
  const timeline = mapRows(history, parseTimeline).sort((a, b) => b.order - a.order)
  const awards = mapRows(honors, parseAward)
  const certifications = mapRows(credentials, parseCertification)
    .sort((a, b) => b.dateValue - a.dateValue)
    .map((entry) => entry.item)

  return {
    timeline: timeline.length ? timeline : undefined,
    awards: awards.length ? awards : undefined,
    certifications: certifications.length ? certifications : undefined,
    ...parseContact(contacts),
  }
}
