import { useId, useState, type CSSProperties } from 'react'
import { ArrowUpRight, BookOpen, CalendarDays, Mouse, Play, UserRound, Users } from 'lucide-react'
import campusImage from '../../assets/hero/cec-campus.webp'
import campusMobile from '../../assets/hero/cec-campus-mobile.webp'
import './Hero.css'

const features = [
  { label: 'Events', detail: 'Be part of what’s next.', more: 'Hands-on workshops, campus meetups and build sessions.', icon: CalendarDays },
  { label: 'Communities', detail: 'Connect. Collaborate.', more: 'Find peers to learn with and work on projects together.', icon: Users },
  { label: 'Resources', detail: 'Learn. Build. Explore.', more: 'Find learning paths and starter material for your next build.', icon: BookOpen },
]

export default function Hero() {
  const [openCard, setOpenCard] = useState<string | null>(null)
  const heroId = useId()
  const maskId = `${heroId}-campus-mask`
  const sweepId = `${heroId}-campus-sweep`
  const orbitId = `${heroId}-orbit`

  return (
    <section className="campus-hero" aria-labelledby="campus-hero-title">
      <div className="campus-hero__inner">
        <div className="campus-hero__copy">
          <p className="campus-hero__badge">μLearn SBC <span aria-hidden="true">·</span> CEC</p>
          <h1 id="campus-hero-title">Learn. Collaborate. <em>Grow.</em></h1>
          <p className="campus-hero__description">
            A community-driven ecosystem for learners, builders and innovators at College of Engineering Chengannur.
          </p>
          <div className="campus-hero__actions">
            <a className="campus-hero__cta" href="https://mulearn.org/">
              Explore μLearn <ArrowUpRight size={17} aria-hidden="true" />
            </a>
            <a className="campus-hero__intro" href="https://www.youtube.com/watch?v=ehdSEL_s050">
              <span><Play size={16} fill="currentColor" aria-hidden="true" /></span>
              Watch Intro
            </a>
          </div>
        </div>

        <div className="campus-hero__art">
          <svg className="campus-hero__shape" aria-hidden="true" width="0" height="0">
            <defs>
              <clipPath id={maskId} clipPathUnits="objectBoundingBox">
                <path d="M .49 .075 C .59 .029 .77 .027 .91 .045 Q .97 .054 .96 .125 C .95 .18 .88 .225 .88 .32 C .88 .40 .91 .44 .90 .53 C .88 .71 .73 .87 .56 .923 C .37 .984 .16 .969 .104 .829 C .045 .68 .18 .53 .28 .403 C .39 .263 .41 .122 .49 .075 Z" />
              </clipPath>
              <clipPath id={sweepId} clipPathUnits="objectBoundingBox">
                <path d="M .45 0 H 1 V .22 C .91 .25 .85 .32 .85 .43 C .85 .61 .72 .79 .54 .90 C .35 1.015 .12 1.01 .076 .86 C .035 .72 .148 .59 .259 .462 C .368 .337 .427 .161 .45 0 Z" />
              </clipPath>
            </defs>
          </svg>
          <svg className="campus-hero__orbit campus-hero__orbit--back" viewBox="0 0 640 600" aria-hidden="true">
            <path d="M104 402 C41 381 53 267 124 223 C221 164 506 98 568 161 C598 192 578 248 534 297" />
            <circle cx="103" cy="240" r="4.5" />
          </svg>
          <picture className="campus-hero__photo" style={{ '--campus-mask': `url(#${maskId})`, '--campus-sweep': `url(#${sweepId})` } as CSSProperties}>
            <source media="(max-width: 700px)" srcSet={campusMobile} />
            <img src={campusImage} alt="College of Engineering Chengannur campus" width={1400} height={1412} fetchPriority="high" />
          </picture>
          <svg className="campus-hero__orbit campus-hero__orbit--front" viewBox="0 0 640 600" aria-hidden="true">
            <defs>
              <linearGradient id={orbitId} x1="0%" y1="100%" x2="100%" y2="0%">
                <stop offset="0%" stopColor="#88abf0" />
                <stop offset="48%" stopColor="#eef5ff" />
                <stop offset="100%" stopColor="#aec9ff" />
              </linearGradient>
            </defs>
            <path d="M534 297 C479 372 325 465 174 476 C105 482 61 452 104 402" stroke={`url(#${orbitId})`} />
            <circle cx="96" cy="457" r="4.5" />
            <circle cx="556" cy="270" r="5" />
          </svg>
          <span className="campus-hero__spark campus-hero__spark--one" aria-hidden="true" />
          <span className="campus-hero__spark campus-hero__spark--two" aria-hidden="true" />
          <ul className="campus-hero__features" aria-label="Explore the community">
            {features.map(({ label, detail, more, icon: Icon }, index) => {
              const open = openCard === label
              const detailId = `${heroId}-detail-${index}`
              return (
                <li className="campus-hero__card" key={label} data-open={open}>
                  <button
                    className="campus-hero__card-button"
                    type="button"
                    aria-expanded={open}
                    aria-controls={detailId}
                    onClick={() => setOpenCard(open ? null : label)}
                    onKeyDown={(event) => {
                      if (event.key === 'Escape' && open) setOpenCard(null)
                    }}
                  >
                    <Icon size={23} strokeWidth={2.3} aria-hidden="true" />
                    <span><strong>{label}</strong><small>{detail}</small></span>
                    <ArrowUpRight className="campus-hero__card-arrow" size={13} aria-hidden="true" />
                  </button>
                  <p className="campus-hero__card-detail" id={detailId} hidden={!open}>{more}</p>
                </li>
              )
            })}
          </ul>
        </div>
      </div>
      <div className="campus-hero__footer">
        <div className="campus-hero__community">
          <span className="campus-hero__avatars" aria-hidden="true">
            {[0, 1, 2, 3].map((n) => <UserRound key={n} size={25} />)}
          </span>
          <span>Learners in our community</span>
        </div>
        <div className="campus-hero__scroll" aria-hidden="true"><Mouse size={24} />Scroll to explore</div>
        <p className="campus-hero__credit">Powered by μLearn SBC, CEC</p>
      </div>
    </section>
  )
}
