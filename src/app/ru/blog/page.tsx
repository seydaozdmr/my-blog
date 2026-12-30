import type { Query } from '@/lib/journal'
import { BlogPage } from '@/components/blog/BlogPage'
import { blogMetadata } from '@/lib/blog'

export function generateMetadata() {
  return blogMetadata('ru')
}
export default function Page({ searchParams }: { searchParams: Promise<Query> }) {
  return <BlogPage query={searchParams} locale="ru" />
}
