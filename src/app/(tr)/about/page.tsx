import { AboutPage } from '@/components/pages/AboutPage'
import { pageMetadata } from '@/lib/pageMetadata'

export function generateMetadata() { return pageMetadata('tr', 'about') }
export default function Page() { return <AboutPage locale="tr" /> }
