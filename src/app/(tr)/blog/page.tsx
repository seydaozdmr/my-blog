import { BlogPage } from '@/components/blog/BlogPage'
import { blogMetadata } from '@/lib/blog'

export function generateMetadata() { return blogMetadata('tr') }
export default function Page() { return <BlogPage locale="tr" /> }
