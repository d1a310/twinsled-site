import { useEffect, useState } from 'react'
import { ShoppingCart } from 'lucide-react'

import Cart from './components/Cart/Cart'
import CartProvider, { useCart } from './context/CartContext'
import IntroSplash from './components/IntroSplash/IntroSplash'
import Navbar from './components/Navbar/Navbar'
import Footer from './components/Footer/Footer'

import Home from './pages/Home/Home'
import Products from './pages/Products/Products'
import ProductDetail from './pages/ProductDetail/ProductDetail'
import Designer from './pages/Designer/Designer'
import Projects from './pages/Projects/Projects'
import About from './pages/About/About'
import Blog from './pages/Blog/Blog'
import FAQ from './pages/FAQ/FAQ'
import Contact from './pages/Contact/Contact'
import Checkout from './pages/Checkout/Checkout'

function AppContent() {
  const [cartOpen, setCartOpen] = useState(false)
  const { totalItems } = useCart()

  const path = window.location.pathname.toLowerCase()

  const isCheckout =
    path === '/checkout' ||
    path === '/checkout/'

  let page
  let pageTitle = 'TWINSLED | Neon Tabela & Aydınlatma'

  // ANA SAYFA
  if (path === '/' || path === '') {
    page = <Home />

  // ÜRÜNLER
  } else if (
    path === '/products' ||
    path === '/products/' ||
    path === '/urunler' ||
    path === '/urunler/'
  ) {
    page = <Products />
    pageTitle = 'Ürünler | TWINSLED'

  // ÜRÜN DETAY
  } else if (
    path.startsWith('/products/') ||
    path.startsWith('/urunler/')
  ) {
    const productId = path
      .split('/')
      .filter(Boolean)
      .pop()

    page = <ProductDetail productId={productId} />
    pageTitle = 'Ürün Detayı | TWINSLED'

  // KENDİN TASARLA
  } else if (
    path === '/designer' ||
    path === '/designer/'
  ) {
    page = <Designer />
    pageTitle = 'Kendin Tasarla | TWINSLED'

  // PROJELER
  } else if (
    path === '/projects' ||
    path === '/projects/' ||
    path === '/projeler' ||
    path === '/projeler/'
  ) {
    page = <Projects />
    pageTitle = 'Projeler | TWINSLED'

  // HAKKIMIZDA
  } else if (
    path === '/about' ||
    path === '/about/' ||
    path === '/hakkimizda' ||
    path === '/hakkimizda/'
  ) {
    page = <About />
    pageTitle = 'Hakkımızda | TWINSLED'

  // BLOG
  } else if (
    path === '/blog' ||
    path === '/blog/'
  ) {
    page = <Blog />
    pageTitle = 'Blog | TWINSLED'

  // S.S.S.
  } else if (
    path === '/faq' ||
    path === '/faq/' ||
    path === '/sss' ||
    path === '/sss/'
  ) {
    page = <FAQ />
    pageTitle = 'Sıkça Sorulan Sorular | TWINSLED'

  // İLETİŞİM
  } else if (
    path === '/contact' ||
    path === '/contact/' ||
    path === '/iletisim' ||
    path === '/iletisim/'
  ) {
    page = <Contact />
    pageTitle = 'İletişim | TWINSLED'

  // CHECKOUT
  } else if (isCheckout) {
    page = <Checkout />
    pageTitle = 'Siparişi Tamamla | TWINSLED'

  // TANIMSIZ SAYFA → ANA SAYFA
  } else {
    page = <Home />
  }

  useEffect(() => {
    document.title = pageTitle
  }, [pageTitle])

  return (
    <>
      {/* 3D NEON GİRİŞ EKRANI */}
      {!isCheckout && <IntroSplash />}

      {/* NAVBAR */}
      <Navbar />

      {/* SAYFA */}
      {page}

      {/* CHECKOUT SAYFASINDA FOOTER GÖSTERME */}
      {!isCheckout && <Footer />}

      {/* SEPET PANELİ */}
      <Cart
        isOpen={cartOpen}
        onClose={() => setCartOpen(false)}
      />

      {/* SAĞ ALT SEPET BUTONU */}
      {!isCheckout && (
        <button
          type="button"
          className="global-cart-button"
          onClick={() => setCartOpen(true)}
          aria-label={totalItems > 0 ? `Sepeti aç (${totalItems} ürün)` : 'Sepeti aç'}
        >
          <ShoppingCart size={22} />
          {totalItems > 0 && (
            <span className="global-cart-button__badge" aria-hidden="true">
              {totalItems > 99 ? '99+' : totalItems}
            </span>
          )}
        </button>
      )}
    </>
  )
}

function App() {
  return (
    <CartProvider>
      <AppContent />
    </CartProvider>
  )
}

export default App