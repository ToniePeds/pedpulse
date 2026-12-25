/* Opens every published address and exits 1 if any is missing.
   Usage: node scripts/check-routes.mjs http://localhost:3111 [list.json]
   Reads public rows only, with the site's own public key from the environment. */
import fs from 'node:fs'
const site = process.argv[2]
const db = process.env.NEXT_PUBLIC_SUPABASE_URL
const apikey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY
if (!site || !db || !apikey) throw new Error('Needs a site address and the two NEXT_PUBLIC_SUPABASE values')

const rows = async (q) => {
  const res = await fetch(`${db}/rest/v1/${q}`, { headers: { apikey } })
  if (!res.ok) throw new Error(`${q}: ${res.status}`)
  return res.json()
}
const [tools, episodes, posts] = await Promise.all([
  rows('tools?select=slug,title&status=eq.published'),
  rows('episodes?select=slug,title'),
  rows('posts?select=slug,title&status=eq.published'),
])
const { BUILTIN_TOOLS } = await import('../src/lib/builtinTools.ts')
const list = [
  ...tools.map((t) => ({ kind: 'tool', path: `/tools/${t.slug}`, title: t.title.trim() })),
  ...episodes.map((e) => ({ kind: 'episode', path: `/episodes/${e.slug}`, title: e.title.trim() })),
  ...posts.map((p) => ({ kind: 'post', path: `/blog/${p.slug}`, title: p.title.trim() })),
  ...BUILTIN_TOOLS.map((t) => ({ kind: 'view', path: `/tools/view?src=/tools/${t.file}.html`, title: t.title })),
  ...BUILTIN_TOOLS.map((t) => ({ kind: 'file', path: `/tools/${t.file}.html`, title: '' })),
]
if (process.argv[3]) fs.writeFileSync(process.argv[3], JSON.stringify(list))
const fixed = ['/', '/stories', '/shift', '/tools', '/episodes', '/blog', '/about', '/login', '/auth/callback', '/admin', '/admin/new', '/admin/tools', '/admin/blog', '/admin/blog/new'].map((path) => ({ kind: 'page', path }))
const expect = [...list, ...fixed].map((r) => ({ ...r, status: 200 })).concat({ kind: 'missing', path: '/tools/not-a-real-tool', status: 404 }, { kind: 'missing', path: '/stories/not-a-story', status: 404 }, { kind: 'missing', path: '/not-a-page', status: 404 })

let bad = 0
for (let i = 0; i < expect.length; i += 6) {
  await Promise.all(expect.slice(i, i + 6).map(async (r) => {
    const got = await fetch(site + r.path).then((x) => x.status, (e) => e.message)
    if (got !== r.status) { bad++; console.log(`FAIL ${r.path}: ${got}, wanted ${r.status}`) }
  }))
}
console.log(`${tools.length} tools, ${episodes.length} episodes, ${posts.length} posts, ${BUILTIN_TOOLS.length} bundled modules. ${expect.length - bad} of ${expect.length} addresses correct.`)
process.exit(bad ? 1 : 0)
