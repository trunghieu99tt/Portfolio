export type Post = { title: string; link: string; date: string; description: string }

const decode = (s: string) =>
  s.replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&quot;/g, '"').replace(/&apos;/g, "'").replace(/&amp;/g, '&')

function field(item: string, tag: string) {
  const raw = item.match(new RegExp(`<${tag}>([\\s\\S]*?)</${tag}>`))?.[1].trim()
  if (raw === undefined) return undefined
  const cdata = raw.match(/^<!\[CDATA\[([\s\S]*?)\]\]>$/)
  return (cdata ? cdata[1] : decode(raw)).trim()
}

export function parseRss(xml: string): Post[] {
  const posts: Post[] = []
  for (const [, item] of xml.matchAll(/<item>([\s\S]*?)<\/item>/g)) {
    const title = field(item, 'title')
    const link = field(item, 'link')
    const pubDate = field(item, 'pubDate')
    const time = pubDate ? Date.parse(pubDate) : NaN
    if (!title || !link?.startsWith('https://blog.hieunt.me/') || Number.isNaN(time)) continue
    posts.push({ title, link, date: new Date(time).toISOString(), description: field(item, 'description') ?? '' })
  }
  return posts.sort((a, b) => b.date.localeCompare(a.date))
}

export async function getLatestPosts(limit = 6): Promise<Post[]> {
  try {
    const res = await fetch('https://blog.hieunt.me/rss.xml', {
      next: { revalidate: 3600 },
      signal: AbortSignal.timeout(5000),
    })
    if (!res.ok) return []
    return parseRss(await res.text()).slice(0, limit)
  } catch {
    return []
  }
}
