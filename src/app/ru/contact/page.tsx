import { ContactPage } from '@/components/pages/ContactPage'
import { pageMetadata } from '@/lib/pageMetadata'

export function generateMetadata() { return pageMetadata('ru', 'contact') }
export default function Page() { return <ContactPage locale="ru" /> }
