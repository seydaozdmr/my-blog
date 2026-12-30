import { cms } from '@/lib/cms'
import type { Metadata } from 'next'
import { HomePage } from '@/components/pages/HomePage'

export default function Page() { return <HomePage locale="tr" /> }

export async function generateMetadata(): Promise<Metadata> {
  const home = (await cms())?.['home-tr'][0]
  return {
    ...(home?.seoTitle && { title: home.seoTitle }),
    ...(home?.seoDescription && { description: home.seoDescription }),
  }
}
