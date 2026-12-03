import { CheckoutPage } from './ui/CheckoutPage.tsx'
import { HomePage } from './ui/HomePage.tsx'
import { OrderPage } from './ui/OrderPage.tsx'
import { ProductPage } from './ui/ProductPage.tsx'
import { Shell } from './ui/Shell.tsx'
import { Link } from './ui/router.tsx'
import { useRouter } from './ui/useRouter.ts'

export default function App() {
  const { path } = useRouter()
  return <Shell>{pageFor(path)}</Shell>
}

function pageFor(path: string) {
  if (path === '/') return <HomePage />
  if (path.startsWith('/p/')) {
    const slug = decodeURIComponent(path.slice('/p/'.length))
    if (slug) return <ProductPage slug={slug} />
  }
  if (path.startsWith('/checkout/')) {
    const slug = decodeURIComponent(path.slice('/checkout/'.length))
    if (slug) return <CheckoutPage slug={slug} />
  }
  if (path.startsWith('/pedido/')) {
    const code = decodeURIComponent(path.slice('/pedido/'.length))
    if (code) return <OrderPage code={code} />
  }
  return <NotFound />
}

function NotFound() {
  return (
    <section className="band">
      <h1>Esa página no está.</h1>
      <p className="lede">El catálogo sigue en el inicio.</p>
      <Link to="/" className="btn">Ir al catálogo</Link>
    </section>
  )
}
