import Image from 'next/image'
import { BookingWidgetHero } from './BookingWidgetHero'
import { getCities } from '@/lib/actions/public-data'

export async function HeroSection() {
  const cities = await getCities()
  return (
    <section className="hero-section">
      <div className="hero-inner">
        {/* ── Left: copy ── */}
        <div className="hero-copy">
          <div className="hero-eyebrow">
            <span className="hero-eyebrow-pill">Estate 2026</span>
            <span>Prenotazioni aperte · <strong>Venezia, Milano, Bologna, Padova, Parma</strong></span>
          </div>

          <h1 className="hero-h1">
            Il contratto scade.<br />
            <span className="hero-hl">Le tue cose no.</span>
          </h1>

          <p className="hero-lede">
            Svuoti la stanza a giugno, <strong>noi custodiamo le tue scatole</strong> fino
            a settembre. Tu pensa all&apos;estate — ci vediamo quando torni.{' '}
            <strong>Zero sbatti</strong>, paghi solo alla riconsegna.
          </p>

          <BookingWidgetHero cities={cities} />

          <div className="hero-trust">
            <span className="hero-trust-chip">
              <span className="hero-trust-dot" />
              +200 studenti nel 2025
            </span>
            <span className="hero-trust-chip">
              <span className="hero-trust-stars">
                {[...Array(5)].map((_, i) => (
                  <svg key={i} viewBox="0 0 24 24" fill="currentColor">
                    <path d="M12 2l2.9 6.9L22 10l-5.5 4.8L18 22l-6-3.5L6 22l1.5-7.2L2 10l7.1-1.1L12 2z" />
                  </svg>
                ))}
              </span>
              4,3 su Trustpilot
            </span>
          </div>
        </div>

        {/* ── Right: illustration ── */}
        <div className="hero-illus" aria-hidden="true">
          <div className="hero-illus-circle" />
          {/* Floating tag 1 — sicuro */}
          <div className="hero-tag hero-tag-1">
            <span className="hero-tag-glyph blue">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
                <rect x="4" y="10" width="16" height="11" rx="2" />
                <path d="M8 10V7a4 4 0 0 1 8 0v3" />
              </svg>
            </span>
            <div className="hero-tag-label">
              <strong>Al sicuro</strong>
              <small>magazzino vigilato 24/7</small>
            </div>
          </div>

          {/* Floating tag 2 — date */}
          <div className="hero-tag hero-tag-2">
            <span className="hero-tag-glyph orange">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
                <rect x="3" y="4" width="18" height="18" rx="2" />
                <path d="M16 2v4M8 2v4M3 10h18" />
              </svg>
            </span>
            <div className="hero-tag-label">
              <strong>Giugno → Settembre</strong>
              <small>tutta l&apos;estate inclusa</small>
            </div>
          </div>

          {/* Floating tag 3 — pagamento */}
          <div className="hero-tag hero-tag-3">
            <span className="hero-tag-glyph green">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
                <path d="M12 2v20M17 5H9.5a3.5 3.5 0 0 0 0 7h5a3.5 3.5 0 0 1 0 7H6" />
              </svg>
            </span>
            <div className="hero-tag-label">
              <strong>Paghi a settembre</strong>
              <small>cash alla riconsegna</small>
            </div>
          </div>

          <Image
            src="/boxes.png"
            alt="Scatole Deposito Studenti"
            width={2730}
            height={1536}
            className="hero-illus-img"
            priority
          />
        </div>
      </div>
    </section>
  )
}
