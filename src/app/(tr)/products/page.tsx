import { ProductsPage } from '@/components/pages/ProductsPage'
import { pageMetadata } from '@/lib/pageMetadata'

export function generateMetadata() { return pageMetadata('tr', 'products') }
export default function Page() { return <ProductsPage locale="tr" /> }
