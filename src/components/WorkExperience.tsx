import { formatMonth } from '@/lib/dates'
import type { TimelineEntry } from '@/lib/firebase-portfolio'
import styles from './WorkExperience.module.css'

const logoFiles = new Map([
  ['grab', 'grab.svg'],
  ['nab vietnam', 'nab.png'],
  ['sotatek', 'sotatek.png'],
  ['microsoft', 'microsoft.jpg'],
])

function logoFor({ companyName, image }: TimelineEntry) {
  const file = logoFiles.get(companyName.toLowerCase())
  if (file) return `/images/logos/${file}`
  return image
}

function TimelineDate({ value }: { value: string }) {
  const month = value.replace(/^(0[1-9]|1[0-2])\/(\d{4})$/, '$2-$1')
  if (/^\d{4}-(0[1-9]|1[0-2])$/.test(month)) return <time dateTime={month}>{formatMonth(month)}</time>
  if (/^\d{4}$/.test(value)) return <time dateTime={value}>{value}</time>
  return <>{value}</>
}

function TimelineDates({ from, to }: { from: string; to?: string }) {
  return (
    <p className={styles.dates}>
      <TimelineDate value={from} />
      {to !== from && (
        <>
          {' – '}
          {to ? <TimelineDate value={to} /> : 'Present'}
        </>
      )}
    </p>
  )
}

export default function WorkExperience({ timeline }: { timeline: TimelineEntry[] }) {
  const entries = timeline.map((entry) => ({ ...entry, logo: logoFor(entry) }))
  return (
    <ol className={styles.timeline} role="list" data-rail>
      {entries.map(({ companyName, logo, title, timeStart, timeEnd, description, order }) => (
        <li key={`${companyName}-${order}`} data-reveal className={logo ? `${styles.milestone} ${styles.work}` : styles.milestone}>
          <div className={styles.timelineWhen}>
            <TimelineDates from={timeStart} to={timeEnd} />
            {!logo && companyName && <p className={styles.organization}>{companyName}</p>}
          </div>
          {logo ? (
            <div className={styles.card}>
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={logo} alt="" width={56} height={56} loading="lazy" />
              <div>
                <h3>{companyName}</h3>
                <p className={styles.role}>{[title, description].filter(Boolean).join(' · ')}</p>
              </div>
            </div>
          ) : (
            <div className={styles.timelineDetails}>
              <h3>{title}</h3>
              {description && <p>{description}</p>}
            </div>
          )}
        </li>
      ))}
    </ol>
  )
}
