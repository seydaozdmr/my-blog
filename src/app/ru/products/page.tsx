import { ProductsPage } from '@/components/pages/ProductsPage'
import { pageMetadata } from '@/lib/pageMetadata'

export function generateMetadata() { return pageMetadata('ru', 'products') }
export default function Page() { return <ProductsPage locale="ru" /> }
