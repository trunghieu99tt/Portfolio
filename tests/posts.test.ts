import { test } from 'node:test'
import assert from 'node:assert/strict'
import { parseRss } from '../src/lib/posts.ts'

const item = (title: string, link: string, date: string, desc = 'd') =>
  `<item><title>${title}</title><link>${link}</link><pubDate>${date}</pubDate><description>${desc}</description></item>`

test('parseRss', () => {
  const xml = `<rss><channel>
    ${item('<![CDATA[Old <b> post]]>', 'https://blog.hieunt.me/blog/a', 'Mon, 01 Jan 2024 00:00:00 GMT', '<![CDATA[Raw &amp; kept]]>')}
    ${item('Tom &amp; Jerry &lt;3 &quot;x&quot; &apos;y&apos; &gt;', 'https://blog.hieunt.me/blog/b', 'Tue, 02 Jan 2024 00:00:00 GMT', 'A &amp;amp; B')}
    <item><title>No link</title><pubDate>Tue, 02 Jan 2024 00:00:00 GMT</pubDate></item>
    ${item('Foreign', 'https://example.com/x', 'Wed, 03 Jan 2024 00:00:00 GMT')}
    ${item('Bad date', 'https://blog.hieunt.me/blog/c', 'nope')}
    </channel></rss>`
  const posts = parseRss(xml)
  assert.deepEqual(posts.map((p) => p.title), ['Tom & Jerry <3 "x" \'y\' >', 'Old <b> post'])
  assert.equal(posts[0].description, 'A &amp; B')
  assert.equal(posts[1].description, 'Raw &amp; kept')
  assert.equal(posts[0].date, '2024-01-02T00:00:00.000Z')
  assert.deepEqual(parseRss('not xml'), [])
})
