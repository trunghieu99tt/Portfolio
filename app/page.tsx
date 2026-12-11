import type { ReactNode } from 'react'
import Reveal from '@/components/Reveal'
import GlowGroup from '@/components/GlowGroup'
import WorkExperience from '@/components/WorkExperience'
import { ParticleStage } from '@/components/stage/ParticleStage'
import HashRingFallback from '@/components/stage/HashRingFallback'
import { getFirebasePortfolio } from '@/lib/firebase-portfolio'
import { getLatestPosts } from '@/lib/posts'
import { name, intro, blogUrl } from '@/lib/site'
import styles from './page.module.css'

export const revalidate = 3600

const words = name.split(' ')
const lines = [words.slice(0, 2).join(' '), words.slice(2).join(' ')]

const ext = (href: string) =>
  href.startsWith('http') ? { target: '_blank', rel: 'noopener noreferrer' } : {}

const formatDate = (date: string) =>
  new Date(date).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric', timeZone: 'UTC' })

const certificationImages: Record<string, string> = {
  'AWS Certified Developer - Associate': '/images/badges/aws-dev.png',
  'AWS Certified Solutions Architect – Professional': '/images/badges/aws-sa-pro.png',
}

function Section({ id, index, title, action, children }: { id: string; index: string; title: string; action?: ReactNode; children: ReactNode }) {
  return (
    <section id={id} aria-labelledby={`${id}-title`} className={styles.section}>
      <div className={styles.wrap}>
        <div className={styles.head}>
          <div>
            <span className={styles.index} aria-hidden>{index}</span>
            <h2 id={`${id}-title`}>{title}</h2>
          </div>
          {action}
        </div>
        {children}
      </div>
    </section>
  )
}

export default async function Home() {
  const [posts, portfolio] = await Promise.all([getLatestPosts(5), getFirebasePortfolio()])
  const [latest, ...more] = posts
  const { timeline, email, contact, awards, certifications } = portfolio
  const jobs = timeline?.filter((t) => /^(grab|nab vietnam|sotatek|microsoft)$/i.test(t.companyName)) ?? []
  const firstYear = Math.min(...jobs.map((j) => Number(j.timeStart.match(/\d{4}/)?.[0] ?? NaN)).filter(Number.isFinite))
  return (
    <>
      <Reveal />
      <section data-stage data-ground data-enter aria-labelledby="hero-title" className={styles.hero}>
        <ParticleStage className={styles.stageCanvas} />
        <div className={`${styles.wrap} ${styles.heroInner}`}>
          <div>
            <p data-hero-enter className={styles.eyebrow}><span className={styles.pulse} aria-hidden />Backend and distributed systems</p>
            <h1 id="hero-title">
              {lines.map((line) => (
                <span key={line} aria-label={line}>
                  {line.split(' ').map((word, i) => (
                    <span key={`${word}${i}`} className={styles.mask} aria-hidden>
                      <span data-word className={styles.word}>{word}</span>
                    </span>
                  ))}
                </span>
              ))}
            </h1>
            <p data-hero-enter className={styles.intro}>{intro}</p>
            <div data-hero-enter className={styles.actions}>
              <a href={blogUrl} className={styles.btn} {...ext(blogUrl)}>Read the blog</a>
              <a href="#work" className={styles.ghost}>See experience</a>
            </div>
          </div>
          <div data-ring-frame className={styles.heroVisual}><HashRingFallback className={styles.heroFallback} /></div>
        </div>
        <a href="#work" aria-label="Scroll to experience" className={styles.cue}><span /></a>
      </section>

      <div className={styles.sheet}>
        <Section
          id="work"
          index="01"
          title="Experience and education"
          action={<a href="/cv.pdf" target="_blank" rel="noopener noreferrer" className={styles.all}>View CV (PDF)</a>}
        >
          {timeline ? <WorkExperience timeline={timeline} /> : <p>Experience is currently unavailable.</p>}
        </Section>

        <Section id="writing" index="02" title="Writing" action={<a href={blogUrl} className={styles.all} {...ext(blogUrl)}>All articles</a>}>
          {latest && (
            <GlowGroup className={styles.posts}>
              <article data-glow data-ground className={`${styles.glow} ${styles.latest}`}>
                <h3><a href={latest.link}>{latest.title}</a></h3>
                <p>{latest.description}</p>
                <time dateTime={latest.date}>{formatDate(latest.date)}</time>
              </article>
              <div className={styles.more}>
                {more.map((p) => (
                  <article key={p.link} data-glow className={`${styles.glow} ${styles.post}`}>
                    <h3><a href={p.link}>{p.title}</a></h3>
                    <time dateTime={p.date}>{formatDate(p.date)}</time>
                  </article>
                ))}
              </div>
            </GlowGroup>
          )}
        </Section>

        {(awards || certifications) && (
          <Section id="awards" index="03" title="Awards and certificates">
            {awards && (
              <ul className={styles.awards}>
                {awards.map((a) => (
                  <li key={`${a.title}${a.date}${a.rank}`}>
                    {a.rank && <p className={styles.rank}>{a.rank}</p>}
                    <a href={a.href} {...ext(a.href)}>{a.title}</a>
                    {a.date && <p className={styles.year}>{a.date}</p>}
                  </li>
                ))}
              </ul>
            )}
            {certifications && (
              <GlowGroup>
                <ul className={styles.certs}>
                  {certifications.map((c) => {
                    const image = certificationImages[c.title] ?? c.image
                    return (
                      <li key={c.title} data-glow className={`${styles.glow} ${styles.cert}`}>
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        {image && <img src={image} width={72} height={72} alt="" />}
                        <div>
                          {c.href ? <a href={c.href} {...ext(c.href)}>{c.title}</a> : <strong>{c.title}</strong>}
                          <p>{c.date}</p>
                        </div>
                      </li>
                    )
                  })}
                </ul>
              </GlowGroup>
            )}
          </Section>
        )}
      </div>

      <section id="contact" data-ground aria-labelledby="contact-title" className={styles.contact}>
        <div className={styles.wrap}>
          <h2 id="contact-title">Get in touch</h2>
          {email && <a href={`mailto:${email}`} className={styles.email}>{email}</a>}
          <p className={styles.elsewhere}>
            {contact?.map((c) => (
              <a key={`${c.label}-${c.href}`} href={c.href} {...ext(c.href)}>{c.label}</a>
            ))}
            <a href={blogUrl} {...ext(blogUrl)}>Blog</a>
          </p>
        </div>
      </section>
    </>
  )
}
