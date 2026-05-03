'use client'

import { useState, useEffect } from 'react'

const PHRASES = [
  'Il contratto scade. Le tue cose no.',
  'Lascia la camera, non le tue cose',
  'Non riportare tutto a casa',
  'Le tue cose al sicuro fino al tuo ritorno',
]

const INTERVAL_MS = 5500

export function RotatingHeadline() {
  const [index, setIndex] = useState(0)

  useEffect(() => {
    const timer = setInterval(() => {
      setIndex((i) => (i + 1) % PHRASES.length)
    }, INTERVAL_MS)
    return () => clearInterval(timer)
  }, [])

  return (
    <h1
      key={index}
      className="text-5xl md:text-7xl font-black text-foreground text-balance leading-[1.05] animate-fade-in"
    >
      {PHRASES[index]}
    </h1>
  )
}
