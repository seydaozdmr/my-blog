import { ArticlePage } from '@/components/blog/BlogPage'
import { blogMetadata } from '@/lib/blog'

type Props = { params: Promise<{ slug: string }> }

export async function generateMetadata({ params }: Props) {
  return blogMetadata('tr', (await params).slug)
}
export default async function Page({ params }: Props) {
  return <ArticlePage locale="tr" slug={(await params).slug} />
}
