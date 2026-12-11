'use client'

import { useEffect, useState } from 'react'
import styles from './ProjectRail.module.css'

export default function ProjectRail({ items }: { items: { id: string; title: string }[] }) {
  const [current, setCurrent] = useState(-1)

  useEffect(() => {
    const els = items.map((i) => document.getElementById(i.id) as HTMLElement)
    const io = new IntersectionObserver(
      (entries) => {
        for (const e of entries) {
          const index = els.indexOf(e.target as HTMLElement)
          setCurrent((c) => (e.isIntersecting ? index : c === index ? -1 : c))
        }
      },
      { rootMargin: '-50% 0px -50% 0px' },
    )
    els.forEach((el) => io.observe(el))
    return () => io.disconnect()
  }, [items])

  return (
    <nav aria-label="Projects" className={styles.rail} data-visible={current >= 0}>
      {items.map((item, i) => (
        <a key={item.id} href={`#${item.id}`} aria-label={item.title} aria-current={i === current ? 'true' : undefined} data-ground>
          <span />
        </a>
      ))}
    </nav>
  )
}
