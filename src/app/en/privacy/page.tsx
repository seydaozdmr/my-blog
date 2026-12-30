import { PrivacyPage } from '@/components/pages/PrivacyPage'
import { pageMetadata } from '@/lib/pageMetadata'

export function generateMetadata() { return pageMetadata('en', 'privacy') }
export default function Page() { return <PrivacyPage locale="en" /> }
