'use client'
import { useEffect } from 'react'

export default function Reveal() {
  useEffect(() => {
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) return
    const root = document.documentElement
    root.setAttribute('data-armed', '')
    const items = document.querySelectorAll<HTMLElement>('[data-reveal]')
    const io = new IntersectionObserver((entries) => {
      for (const e of entries) if (e.isIntersecting) { e.target.setAttribute('data-in', ''); io.unobserve(e.target) }
    }, { rootMargin: '0px 0px -12% 0px' })
    items.forEach((el) => io.observe(el))
    const rails = document.querySelectorAll<HTMLElement>('[data-rail]')
    const update = () => {
      for (const rail of rails) {
        const r = rail.getBoundingClientRect()
        const p = (innerHeight * 0.6 - r.top) / r.height
        rail.style.setProperty('--rail-progress', String(Math.min(1, Math.max(0, p))))
      }
    }
    update()
    addEventListener('scroll', update, { passive: true })
    addEventListener('resize', update)
    return () => { io.disconnect(); removeEventListener('scroll', update); removeEventListener('resize', update); root.removeAttribute('data-armed') }
  }, [])
  return null
}
