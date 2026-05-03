'use client'

import { useState, useRef, useEffect } from 'react'
import { createPortal } from 'react-dom'
import { useRouter } from 'next/navigation'

type City = { id: string; name: string; slug: string }

function PinIcon({ className }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor"
      strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M20 10c0 4.4-8 12-8 12s-8-7.6-8-12a8 8 0 1 1 16 0z"/>
      <circle cx="12" cy="10" r="3"/>
    </svg>
  )
}

export function BookingWidgetHero({ cities }: { cities: City[] }) {
  const [isOpen, setIsOpen] = useState(false)
  const [selected, setSelected] = useState('')
  const [query, setQuery] = useState('')
  const [dropdownStyle, setDropdownStyle] = useState<React.CSSProperties>({})
  const [mounted, setMounted] = useState(false)
  const router = useRouter()
  const searchRef = useRef<HTMLInputElement>(null)
  const fieldRef = useRef<HTMLDivElement>(null)
  const dropdownRef = useRef<HTMLDivElement>(null)

  const selectedCity = cities.find(c => c.slug === selected)
  const filtered = cities.filter(c =>
    !query || c.name.toLowerCase().includes(query.toLowerCase())
  )

  useEffect(() => { setMounted(true) }, [])

  function updatePosition() {
    if (!fieldRef.current) return
    const rect = fieldRef.current.getBoundingClientRect()
    setDropdownStyle({
      position: 'fixed',
      bottom: window.innerHeight - rect.top + 10,
      left: rect.left,
      width: rect.width,
      zIndex: 9999,
    })
  }

  function open() {
    updatePosition()
    setIsOpen(true)
    setQuery('')
    setTimeout(() => searchRef.current?.focus(), 80)
  }

  function close() {
    setIsOpen(false)
    setQuery('')
  }

  function selectCity(slug: string) {
    setSelected(slug)
    close()
  }

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    if (!selected) { open(); return }
    router.push(`/prenota?city=${selected}`)
  }

  // Close on outside click
  useEffect(() => {
    if (!isOpen) return
    function onMouseDown(e: MouseEvent) {
      const target = e.target as Node
      if (!fieldRef.current?.contains(target) && !dropdownRef.current?.contains(target)) {
        close()
      }
    }
    document.addEventListener('mousedown', onMouseDown)
    return () => document.removeEventListener('mousedown', onMouseDown)
  }, [isOpen])

  // Reposition on scroll/resize
  useEffect(() => {
    if (!isOpen) return
    window.addEventListener('scroll', updatePosition, true)
    window.addEventListener('resize', updatePosition)
    return () => {
      window.removeEventListener('scroll', updatePosition, true)
      window.removeEventListener('resize', updatePosition)
    }
  }, [isOpen])

  const dropdown = mounted ? createPortal(
    <div
      ref={dropdownRef}
      className={`cs-dropdown${isOpen ? ' open' : ''}`}
      style={dropdownStyle}
      role="listbox"
    >
      <div className="cs-search-wrap">
        <div className="cs-search-row">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"
            strokeLinecap="round" strokeLinejoin="round">
            <circle cx="11" cy="11" r="8"/><path d="m21 21-4.35-4.35"/>
          </svg>
          <input
            ref={searchRef}
            type="text"
            placeholder="Cerca città…"
            value={query}
            onChange={e => setQuery(e.target.value)}
            onClick={e => e.stopPropagation()}
            onKeyDown={e => {
              if (e.key === 'Escape') { e.stopPropagation(); close() }
              if (e.key === 'Enter' && filtered.length > 0) {
                e.preventDefault(); selectCity(filtered[0].slug)
              }
            }}
            autoComplete="off"
            spellCheck={false}
          />
        </div>
      </div>

      <ul className="cs-list">
        {filtered.map(city => (
          <li
            key={city.slug}
            className={`cs-option${selected === city.slug ? ' selected' : ''}`}
            onMouseDown={e => { e.preventDefault(); selectCity(city.slug) }}
            role="option"
            aria-selected={selected === city.slug}
            tabIndex={-1}
          >
            <div className="cs-option-pin">
              <PinIcon />
            </div>
            <div className="cs-option-text">
              <span className="cs-option-name">{city.name}</span>
              <span className="cs-option-sub">disponibile</span>
            </div>
            <svg className="cs-option-check" viewBox="0 0 24 24" fill="none"
              stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
              <path d="M20 6 9 17l-5-5"/>
            </svg>
          </li>
        ))}
      </ul>

      {filtered.length === 0 && (
        <div className="cs-empty">Nessuna città trovata 🤔</div>
      )}
    </div>,
    document.body
  ) : null

  return (
    <form className="hero-booking" onSubmit={handleSubmit}>
      <div
        ref={fieldRef}
        className={`cs-field${isOpen ? ' open' : ''}`}
        onClick={open}
        role="combobox"
        aria-expanded={isOpen}
        aria-haspopup="listbox"
        tabIndex={0}
        onKeyDown={e => {
          if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); isOpen ? close() : open() }
          if (e.key === 'Escape') close()
        }}
      >
        <PinIcon className={`cs-pin-icon${isOpen ? ' open' : ''}`} />

        <div className="cs-labels">
          <span className="cs-eyebrow">Dove studi</span>
          <span className={`cs-value${!selected ? ' placeholder' : ''}`}>
            {selectedCity ? selectedCity.name : 'Seleziona la città'}
          </span>
        </div>

        <svg className={`cs-chevron${isOpen ? ' open' : ''}`} viewBox="0 0 24 24" fill="none"
          stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
          <path d="m6 9 6 6 6-6"/>
        </svg>
      </div>

      {dropdown}

      <button type="submit" className="hero-booking-submit">
        Trova il deposito
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5"
          strokeLinecap="round" strokeLinejoin="round">
          <path d="M5 12h14"/><path d="m13 6 6 6-6 6"/>
        </svg>
      </button>
    </form>
  )
}
