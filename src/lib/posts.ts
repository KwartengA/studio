import { getCollection, type CollectionEntry } from 'astro:content'

export interface Post {
  entry: CollectionEntry<'blog'>
  date: Date
}

export async function getPosts(): Promise<Post[]> {
  const entries = await getCollection('blog')
  const fallbackDate = import.meta.env.DEV ? new Date() : null

  return entries
    .flatMap((entry) => {
      const date = entry.data.date ?? fallbackDate
      return date ? [{ entry, date }] : []
    })
    .sort((a, b) => b.date.getTime() - a.date.getTime())
}
