import { AboutPage } from '@/components/pages/AboutPage'
import { pageMetadata } from '@/lib/pageMetadata'

export function generateMetadata() { return pageMetadata('ru', 'about') }
export default function Page() { return <AboutPage locale="ru" /> }
