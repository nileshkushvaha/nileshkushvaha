// Rewrites the list between the BLOG markers in README.md.
import { readFileSync, writeFileSync } from 'node:fs'

const SITE = 'https://www.cloudsoftzone.com'
const AUTHOR = 'nileshkushvaha'
const CATEGORIES = ['laravel', 'php', 'javascript', 'node-js', 'mysql', 'wordpress']

const lists = await Promise.all(
  CATEGORIES.map(async (category) => {
    const res = await fetch(`${SITE}/api/v1/posts?author=${AUTHOR}&category=${category}&pageSize=50`)
    if (!res.ok) throw new Error(`Cloudsoft Zone API returned ${res.status}`)
    return (await res.json()).data
  })
)

// The API also matches secondary categories, so keep only posts filed under these.
const bySlug = new Map(lists.flat().map((post) => [post.slug, post]))
const posts = [...bySlug.values()]
  .filter((post) => post.author.slug === AUTHOR && !post.guestPost && CATEGORIES.includes(post.category.slug))
  .sort((a, b) => b.publishedAt.localeCompare(a.publishedAt))
  .slice(0, 5)
if (!posts.length) throw new Error('No posts found; README left unchanged')

const items = posts.map((post) => `- [${post.title.replace(/[[\]<>]/g, '\\$&')}](${SITE}/blog/${post.slug})`)
const readme = readFileSync('README.md', 'utf8')
const markers = /<!-- BLOG:START -->[\s\S]*<!-- BLOG:END -->/
if (!markers.test(readme)) throw new Error('BLOG markers not found in README.md')
writeFileSync('README.md', readme.replace(markers, () => `<!-- BLOG:START -->\n${items.join('\n')}\n<!-- BLOG:END -->`))
