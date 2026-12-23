import {
  ArrowUp,
  ArrowUpRight,
  MapPin,
  MessageCircle,
  Phone,
  Sparkles,
} from 'lucide-react'

import './Footer.css'

function Footer() {
  const scrollToTop = () => {
    window.scrollTo({
      top: 0,
      behavior: 'smooth',
    })
  }

  const goTo = (path) => {
    window.location.href = path
  }

  return (
    <footer className="site-footer">
      <div className="footer-orbit footer-orbit-one" />
      <div className="footer-orbit footer-orbit-two" />
      <div className="footer-scanline" />

      <div className="footer-container">
        <div className="footer-cta">
          <div className="footer-cta-glow" />

          <div className="footer-cta-content">
            <div className="footer-eyebrow">
              <Sparkles size={16} />
              <span>TWINSLED</span>
            </div>

            <h2>
              Işığı sen
              <span> tasarla.</span>
            </h2>

            <p>
              Mekânına özel neon tasarımlar, tabela çözümleri ve
              profesyonel aydınlatma sistemleri.
            </p>
          </div>

          <button
            type="button"
            className="footer-main-button"
            onClick={() => goTo('/contact')}
          >
            Teklif Al
            <ArrowUpRight size={19} />
          </button>
        </div>

        <div className="footer-grid">
          <div className="footer-brand-column">
            <button
              type="button"
              className="footer-logo"
              onClick={() => goTo('/')}
              aria-label="TWINSLED ana sayfa"
            >
              <span className="footer-logo-mark">
                <img
                  src="/twinsled-logo.png"
                  alt=""
                  className="footer-logo-img"
                  draggable="false"
                />
              </span>

              <span className="footer-logo-text">
                TWINSLED
              </span>
            </button>

            <p className="footer-description">
              Neonun modern dünyasını tasarım, teknoloji ve
              estetik ile birleştiriyoruz.
            </p>

            <div className="footer-socials">
              <a
                href="https://wa.me/905439103247"
                target="_blank"
                rel="noopener noreferrer"
                aria-label="WhatsApp 1 (0543 910 32 47)"
                title="WhatsApp 1: 0543 910 32 47"
                className="footer-social"
              >
                <MessageCircle size={18} />
              </a>

              <a
                href="https://wa.me/905439103246"
                target="_blank"
                rel="noopener noreferrer"
                aria-label="WhatsApp 2 (0543 910 32 46)"
                title="WhatsApp 2: 0543 910 32 46"
                className="footer-social"
              >
                <Phone size={17} />
              </a>

              <a
                href="https://www.instagram.com/twins.led/"
                target="_blank"
                rel="noopener noreferrer"
                aria-label="TWINSLED Instagram (@twins.led)"
                title="Instagram: @twins.led"
                className="footer-social"
              >
                <svg
                  width="18"
                  height="18"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  aria-hidden="true"
                >
                  <rect width="20" height="20" x="2" y="2" rx="5" ry="5" />
                  <path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z" />
                  <line x1="17.5" x2="17.51" y1="6.5" y2="6.5" />
                </svg>
              </a>
            </div>

            <div className="footer-phones">
              <a href="tel:+905439103247">0543 910 32 47</a>
              <span>•</span>
              <a href="tel:+905439103246">0543 910 32 46</a>
            </div>
          </div>

          <div className="footer-column">
            <h3>Keşfet</h3>

            <button
              type="button"
              onClick={() => goTo('/')}
            >
              Ana Sayfa
            </button>

            <button
              type="button"
              onClick={() => goTo('/products')}
            >
              Ürünler
            </button>

            <button
              type="button"
              onClick={() => goTo('/designer')}
            >
              Kendin Tasarla
            </button>

            <button
              type="button"
              onClick={() => goTo('/projects')}
            >
              Projeler
            </button>
          </div>

          <div className="footer-column">
            <h3>TWINSLED</h3>

            <button
              type="button"
              onClick={() => goTo('/about')}
            >
              Hakkımızda
            </button>

            <button
              type="button"
              onClick={() => goTo('/blog')}
            >
              Blog
            </button>

            <button
              type="button"
              onClick={() => goTo('/faq')}
            >
              S.S.S.
            </button>

            <button
              type="button"
              onClick={() => goTo('/contact')}
            >
              İletişim
            </button>
          </div>

          <div className="footer-column footer-location-column">
            <h3>Lokasyonlar</h3>

            <div className="footer-location">
              <MapPin size={17} />
              <div>
                <strong>Osman Kavuncu</strong>
                <span>Kayseri</span>
              </div>
            </div>

            <div className="footer-location">
              <MapPin size={17} />
              <div>
                <strong>Eski Sanayi</strong>
                <span>Kayseri</span>
              </div>
            </div>
          </div>
        </div>

        <div className="footer-bottom">
          <div>
            © {new Date().getFullYear()} TWINSLED. Tüm hakları saklıdır.
          </div>

          <div className="footer-bottom-links">
            <span>Neon • LED • Tasarım</span>
            <span className="footer-bottom-sep" aria-hidden="true">•</span>
            <a
              href="https://www.esmora.com.tr/"
              target="_blank"
              rel="noopener"
              title="ESMORA Yazılım — Kayseri Web Tasarım ve Yazılım"
              className="footer-credit-link"
            >
              <span className="footer-credit-dot" aria-hidden="true" />
              <span className="footer-credit-prefix">Designed by</span>
              <strong>ESMORA Yazılım</strong>
              <ArrowUpRight size={12} className="footer-credit-arrow" />
            </a>
          </div>

          <button
            type="button"
            className="footer-top-button"
            onClick={scrollToTop}
            aria-label="Yukarı çık"
          >
            <ArrowUp size={18} />
          </button>
        </div>
      </div>
    </footer>
  )
}

export default Footer