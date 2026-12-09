import { useEffect, useId, useLayoutEffect, useRef, useState, type CSSProperties } from 'react'
import { ArrowUpRight, BookOpen, CalendarDays, Mouse, Play, UserRound, Users } from 'lucide-react'
import campusImage from '../../assets/hero/cec-campus.webp'
import campusMobile from '../../assets/hero/cec-campus-mobile.webp'
import desktopArtwork from '../../assets/hero/cec-hero-art-plate.webp'
import communityAvatars from '../../assets/hero/reference-avatars.webp'
import './Hero.css'

const features = [
  { label: 'Events', detail: 'Be part of what’s next.', more: 'Hands-on workshops, campus meetups and build sessions.', icon: CalendarDays },
  { label: 'Communities', detail: 'Connect. Collaborate.', more: 'Find peers to learn with and work on projects together.', icon: Users },
  { label: 'Resources', detail: 'Learn. Build. Explore.', more: 'Find learning paths and starter material for your next build.', icon: BookOpen },
]

const campusShape = "M .49 .075 C .59 .029 .77 .027 .91 .045 Q .97 .054 .96 .125 C .95 .18 .88 .225 .88 .32 C .88 .40 .91 .44 .90 .53 C .88 .71 .73 .87 .56 .923 C .37 .984 .16 .969 .104 .829 C .045 .68 .18 .53 .28 .403 C .39 .263 .41 .122 .49 .075 Z"
const campusSweep = "M .45 0 H 1 V .22 C .91 .25 .85 .32 .85 .43 C .85 .61 .72 .79 .54 .90 C .35 1.015 .12 1.01 .076 .86 C .035 .72 .148 .59 .259 .462 C .368 .337 .427 .161 .45 0 Z"
type OrbitPoint = { x: number; y: number }
type OrbitGeometry = { width: number; height: number; rear: string; front: string; loop: string; beads?: OrbitPoint[]; rearCover?: [number, number] }

function cardCenter(card: HTMLElement): OrbitPoint {
  const [tx, ty] = getComputedStyle(card).translate.split(' ')
  const shift = (value = '0', size: number) =>
    (Number.parseFloat(value) || 0) * (value.endsWith('%') ? size / 100 : 1)
  return {
    x: card.offsetLeft + card.offsetWidth / 2 + shift(tx, card.offsetWidth),
    y: card.offsetTop + card.offsetHeight / 2 + shift(ty, card.offsetHeight),
  }
}

function connectCards(events: OrbitPoint, communities: OrbitPoint, resources: OrbitPoint, w: number, h: number): OrbitGeometry {
  const point = ({ x, y }: OrbitPoint) => `${x} ${y}`
  const left = `C ${events.x - w * .19} ${events.y + h * .12}
    ${resources.x - w * .13} ${resources.y - h * .15} ${point(resources)}`
  const face = `C ${resources.x + w * .24} ${resources.y + h * .22}
    ${communities.x - w * .23} ${communities.y + h * .17} ${point(communities)}`
  const top = `C ${communities.x + w * .24} ${communities.y - h * .29}
    ${communities.x + w * .11} ${events.y - h * .32}
    ${events.x + w * .56} ${events.y - h * .28}
    S ${events.x + w * .18} ${events.y - h * .11} ${point(events)}`
  return {
    width: w,
    height: h,
    rear: `M ${point(communities)} ${top}`,
    front: `M ${point(events)} ${left} ${face}`,
    loop: `M ${point(events)} ${left} ${face} ${top} Z`,
  }
}

// Coordinates traced against the supplied 1672 x 832 hero, below its navbar.
const desktopCardPositions = [[954, 177], [1518, 297], [928, 526]] as const

function referenceOrbit(art: HTMLDivElement, hero: HTMLElement, cards: HTMLElement[]): OrbitGeometry {
  const stage = art.getBoundingClientRect()
  const frame = hero.getBoundingClientRect()
  const locate = (x: number, y: number) => ({
    x: (x / 1672) * frame.width + frame.left - stage.left,
    y: (y / 832) * frame.height + frame.top - stage.top,
  })
  const pt = (x: number, y: number) => {
    const p = locate(x, y)
    return `${p.x.toFixed(2)} ${p.y.toFixed(2)}`
  }
  desktopCardPositions.forEach(([x, y], index) => {
    const p = locate(x, y)
    const safeRight = frame.right - stage.left - cards[index].offsetWidth / 2 - 14
    art.style.setProperty(`--hero-card-${index + 1}-x`, `${Math.min(p.x, safeRight).toFixed(2)}px`)
    art.style.setProperty(`--hero-card-${index + 1}-y`, `${p.y.toFixed(2)}px`)
  })

  const from = pt(1355, 142)
  const join = pt(838, 375)
  const front = `C ${pt(1450, 89)} ${pt(1535, 71)} ${pt(1584, 109)}
    C ${pt(1612, 132)} ${pt(1618, 157)} ${pt(1609, 184)}
    C ${pt(1602, 266)} ${pt(1511, 378)} ${pt(1386, 455)}
    C ${pt(1281, 521)} ${pt(1151, 571)} ${pt(1024, 588)}
    C ${pt(917, 605)} ${pt(858, 585)} ${pt(828, 514)}
    C ${pt(809, 464)} ${pt(821, 411)} ${join}`
  const rear = `C ${pt(862, 316)} ${pt(920, 269)} ${pt(999, 228)}
    C ${pt(1114, 168)} ${pt(1246, 199)} ${from}`
  return {
    width: art.clientWidth,
    height: art.clientHeight,
    front: `M ${from} ${front}`,
    rear: `M ${join} ${rear}`,
    loop: `M ${from} ${front} ${rear} Z`,
    beads: [locate(838, 375), locate(1609, 184)],
    rearCover: [locate(1104, 0).x, locate(1353, 0).x],
  }
}

const BEAD_LAP_MS = 18_000

function OrbitBeads({ geometry, fill }: { geometry: OrbitGeometry; fill: string }) {
  const route = useRef<SVGPathElement>(null)
  const layer = useRef<SVGGElement>(null)
  const elapsed = useRef(0)

  useEffect(() => {
    const path = route.current
    const group = layer.current
    if (!path || !group || !geometry.beads) return
    const beads = Array.from(group.querySelectorAll<SVGGElement>('.campus-hero__moving-bead'))
    const home = geometry.beads
    const length = path.getTotalLength()
    const frontLength = group.ownerSVGElement?.querySelector<SVGPathElement>('.campus-hero__orbit-track')?.getTotalLength() ?? length
    const motion = window.matchMedia('(prefers-reduced-motion: reduce)')
    let frame = 0
    let lastTime = 0
    let visible = true

    const place = (bead: SVGGElement, point: OrbitPoint, opacity = 1) => {
      bead.setAttribute('transform', `translate(${point.x.toFixed(2)} ${point.y.toFixed(2)})`)
      bead.setAttribute('opacity', opacity.toFixed(2))
    }

    const tick = (now: number) => {
      elapsed.current = (elapsed.current + (lastTime ? now - lastTime : 0)) % BEAD_LAP_MS
      lastTime = now
      const progress = elapsed.current / BEAD_LAP_MS
      beads.forEach((bead, index) => {
        const distance = ((progress + index * .5) % 1) * length
        const point = path.getPointAtLength(distance)
        const cover = geometry.rearCover
        const depth = distance > frontLength && cover
          ? Math.max(0, Math.min(1, (point.x - cover[0]) / 22, (cover[1] - point.x) / 22))
          : 0
        place(bead, point, 1 - depth)
      })
      frame = requestAnimationFrame(tick)
    }

    const sync = () => {
      cancelAnimationFrame(frame)
      lastTime = 0
      if (motion.matches) {
        beads.forEach((bead, index) => place(bead, home[index]))
      } else if (visible && !document.hidden) {
        frame = requestAnimationFrame(tick)
      }
    }

    const observer = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting
      sync()
    })
    if (group.ownerSVGElement) observer.observe(group.ownerSVGElement)
    motion.addEventListener('change', sync)
    document.addEventListener('visibilitychange', sync)
    sync()
    return () => {
      cancelAnimationFrame(frame)
      observer.disconnect()
      motion.removeEventListener('change', sync)
      document.removeEventListener('visibilitychange', sync)
    }
  }, [geometry])

  return (
    <g ref={layer}>
      <path ref={route} d={geometry.loop} fill="none" stroke="none" />
      {geometry.beads?.map(({ x, y }, index) => (
        <g className="campus-hero__moving-bead" key={index} transform={`translate(${x} ${y})`}>
          <circle r={9.5} fill="#84bcff" opacity=".22" />
          <circle className="campus-hero__moving-bead-core" r={6.2} fill={`url(#${fill})`} />
        </g>
      ))}
    </g>
  )
}

function CampusOrbit({ geometry, id }: { geometry: OrbitGeometry; id: string }) {
  const { width, height, rear, front, loop, beads } = geometry
  const viewBox = `0 0 ${width} ${height}`
  const track = `${id}-front-track`
  const gradient = `${id}-orbit-light`
  const beadFill = `${id}-orbit-bead`
  return (
    <>
      <svg className="campus-hero__orbit campus-hero__orbit--rear" viewBox={viewBox} aria-hidden="true">
        <path className="campus-hero__orbit-track" d={rear} />
        {!beads && <path className="campus-hero__orbit-pulse" d={loop} pathLength={100} />}
      </svg>
      <svg className="campus-hero__orbit campus-hero__orbit--front" viewBox={viewBox} aria-hidden="true">
        <defs>
          <mask id={track} x={-width / 2} y={-height / 2} width={width * 2} height={height * 2} maskUnits="userSpaceOnUse">
            <path d={front} fill="none" stroke="white" strokeWidth={9} strokeLinecap="round" />
          </mask>
          <radialGradient id={beadFill} cx="32%" cy="24%">
            <stop offset="0%" stopColor="#ddf0ff" />
            <stop offset="40%" stopColor="#73acf4" />
            <stop offset="100%" stopColor="#265ac8" />
          </radialGradient>
          <linearGradient id={gradient} x1="8%" y1="15%" x2="89%" y2="75%">
            <stop offset="0%" stopColor="#86a9ed" />
            <stop offset="47%" stopColor="#eef5ff" />
            <stop offset="100%" stopColor="#9abbfb" />
          </linearGradient>
        </defs>
        <path className="campus-hero__orbit-track" d={front} style={{ stroke: `url(#${gradient})` }} />
        {beads ? <OrbitBeads geometry={geometry} fill={beadFill} />
          : <path className="campus-hero__orbit-pulse" d={loop} pathLength={100} mask={`url(#${track})`} />}
      </svg>
    </>
  )
}

function useHeroEntrance() {
  const [phase, setPhase] = useState<'loading' | 'entering' | 'ready'>(() =>
    typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'ready' : 'loading',
  )

  useEffect(() => {
    const motion = window.matchMedia('(prefers-reduced-motion: reduce)')
    if (motion.matches) return

    const desktop = window.matchMedia('(min-width: 1050px)').matches
    const narrow = window.matchMedia('(max-width: 700px)').matches
    const sources = desktop ? [desktopArtwork, communityAvatars] : [narrow ? campusMobile : campusImage]
    const decoded = sources.map((source) => {
      const image = new Image()
      image.src = source
      return image.decode().catch(() => undefined)
    })
    let mounted = true
    let finish = 0
    // If an asset stalls or fails, keep the page usable rather than hiding its content.
    const fallback = window.setTimeout(() => { if (mounted) setPhase('ready') }, 4500)
    void Promise.all([...decoded, document.fonts.ready]).then(() => {
      if (!mounted) return
      window.clearTimeout(fallback)
      setPhase((current) => current === 'loading' ? 'entering' : current)
      finish = window.setTimeout(() => { if (mounted) setPhase('ready') }, 1400)
    })
    return () => {
      mounted = false
      window.clearTimeout(fallback)
      window.clearTimeout(finish)
    }
  }, [])

  return phase
}

export default function Hero() {
  const [openCard, setOpenCard] = useState<string | null>(null)
  const heroId = useId()
  const entrance = useHeroEntrance()
  const maskId = `${heroId}-campus-mask`
  const sweepId = `${heroId}-campus-sweep`

  const artRef = useRef<HTMLDivElement>(null)
  const [orbit, setOrbit] = useState<OrbitGeometry | null>(null)

  useLayoutEffect(() => {
    const art = artRef.current
    if (!art) return
    const cards = Array.from(art.querySelectorAll<HTMLElement>('.campus-hero__card'))
    const hero = art.closest<HTMLElement>('.campus-hero')
    if (cards.length !== 3 || !hero) return

    const measure = () => {
      const desktop = window.matchMedia('(min-width: 1050px)').matches
      const [events, communities, resources] = cards.map(cardCenter)
      const next = desktop ? referenceOrbit(art, hero, cards)
        : connectCards(events, communities, resources, art.clientWidth, art.clientHeight)
      setOrbit((previous) =>
        previous?.loop === next.loop && previous.width === next.width && previous.height === next.height
          ? previous : next)
    }

    measure()
    const observer = new ResizeObserver(measure)
    observer.observe(art)
    observer.observe(hero)
    cards.forEach((card) => observer.observe(card))
    window.addEventListener('resize', measure)
    return () => {
      observer.disconnect()
      window.removeEventListener('resize', measure)
    }
  }, [])

  return (
    <section className="campus-hero" data-entrance={entrance} aria-labelledby="campus-hero-title">
      <div className="campus-hero__inner">
        <div className="campus-hero__copy">
          <p className="campus-hero__badge">μLearn CEC <span aria-hidden="true">·</span> CHN</p>
          <h1 id="campus-hero-title">Learn. Collaborate. <em>Grow.</em></h1>
          <p className="campus-hero__description">
            A community-driven ecosystem for learners,<br className="campus-hero__desktop-break" /> builders and innovators at College of Engineering Chengannur.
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

        <div className="campus-hero__art" ref={artRef}>
          <svg className="campus-hero__shape" aria-hidden="true" width="0" height="0">
            <defs>
              <clipPath id={maskId} clipPathUnits="objectBoundingBox">
                <path d={campusShape} />
              </clipPath>
              <clipPath id={sweepId} clipPathUnits="objectBoundingBox">
                <path d={campusSweep} />
              </clipPath>
            </defs>
          </svg>
          <picture className="campus-hero__photo" style={{ '--campus-mask': `url(#${maskId})`, '--campus-sweep': `url(#${sweepId})` } as CSSProperties}>
            <source media="(max-width: 700px)" srcSet={campusMobile} />
            <img src={campusImage} alt="College of Engineering Chengannur campus" width={1400} height={1412} fetchPriority="high" />
          </picture>
          {orbit && <CampusOrbit geometry={orbit} id={heroId} />}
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
          <img className="campus-hero__reference-avatars" src={communityAvatars} alt="" width={114} height={36} loading="lazy" />
          <span className="campus-hero__community-meta"><strong>1K+</strong> Learners in our community</span>
        </div>
        
        <p className="campus-hero__credit">Powered by μLearn CEC, CHN</p>
      </div>
    </section>
  )
}
