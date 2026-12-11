import { makeHashRing, ringPitch, ringRoll } from './formations'

const cosPitch = Math.cos(ringPitch)
const sinPitch = Math.sin(ringPitch)
const cosRoll = Math.cos(ringRoll)
const sinRoll = Math.sin(ringRoll)

const points = makeHashRing(2400)
const paths = ['', '', '', '']

// Project the same geometry as the WebGL scene, grouping dots to keep the SVG small.
for (let i = 0; i < points.length; i += 4) {
  const x = points[i]
  const y = points[i + 1] * cosPitch - points[i + 2] * sinPitch
  const z = points[i + 1] * sinPitch + points[i + 2] * cosPitch
  const weight = points[i + 3]
  const perspective = 780 / (4.2 - z)
  const px = Math.round(300 + (x * cosRoll - y * sinRoll) * perspective)
  const py = Math.round(208 - (x * sinRoll + y * cosRoll) * perspective)
  const shade = weight > 0.8 ? 3 : weight + 0.1 * z > 0.6 ? 2 : z > 0 ? 1 : 0
  paths[shade] += `M${px} ${py}h.01`
}

export default function HashRingFallback({ className }: { className?: string }) {
  return (
    <svg aria-hidden="true" focusable="false" className={className} viewBox="0 0 640 480" fill="none" strokeLinecap="round">
      <path d={paths[0]} stroke="#70b891" strokeWidth="2.6" opacity=".68" />
      <path d={paths[1]} stroke="#91d4ab" strokeWidth="3.2" opacity=".76" />
      <path d={paths[2]} stroke="var(--color-ground-accent, #a9e0bf)" strokeWidth="3.8" opacity=".88" />
      <path d={paths[3]} stroke="var(--color-on-ground, #f5f2e8)" strokeWidth="4.4" opacity=".96" />
    </svg>
  )
}
