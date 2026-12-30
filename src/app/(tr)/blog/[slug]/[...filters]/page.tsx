import type { Query } from '@/lib/journal'
import { BlogPage } from '@/components/blog/BlogPage'
import { blogMetadata } from '@/lib/blog'

type Props = { params: Promise<{ slug: string; filters: string[] }>; searchParams: Promise<Query> }
export async function generateMetadata() {
  return { ...(await blogMetadata('tr')), robots: { index: false, follow: true } }
}
export default async function Page({ params, searchParams }: Props) {
  const { slug, filters } = await params
  return <BlogPage locale="tr" parts={[slug, ...filters]} query={searchParams} />
}
