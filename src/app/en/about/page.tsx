import { AboutPage } from '@/components/pages/AboutPage'
import { pageMetadata } from '@/lib/pageMetadata'

export function generateMetadata() { return pageMetadata('en', 'about') }
export default function Page() { return <AboutPage locale="en" /> }
