import { HomePage } from '@/components/pages/HomePage'
import { pageMetadata } from '@/lib/pageMetadata'

export function generateMetadata() { return pageMetadata('ru', 'home') }
export default function Page() { return <HomePage locale="ru" /> }
