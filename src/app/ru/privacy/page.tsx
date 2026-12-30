import { PrivacyPage } from '@/components/pages/PrivacyPage'
import { pageMetadata } from '@/lib/pageMetadata'

export function generateMetadata() { return pageMetadata('ru', 'privacy') }
export default function Page() { return <PrivacyPage locale="ru" /> }
