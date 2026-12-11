'use client'

import type { ReactNode } from 'react'

export default function GlowGroup({ className, children }: { className?: string; children: ReactNode }) {
  return (
    <div
      className={className}
      onPointerMove={(e) => {
        for (const el of e.currentTarget.querySelectorAll<HTMLElement>('[data-glow]')) {
          const r = el.getBoundingClientRect()
          el.style.setProperty('--mx', `${e.clientX - r.left}px`)
          el.style.setProperty('--my', `${e.clientY - r.top}px`)
        }
      }}
    >
      {children}
    </div>
  )
}
