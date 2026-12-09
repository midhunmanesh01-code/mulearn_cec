import { useEffect, useState } from 'react'
import { AnimatePresence, motion, useReducedMotion } from 'motion/react'
import { ArrowUpRight, Menu, X } from 'lucide-react'
import mulearnLogo from '../../assets/logos/mulearn-logo.svg'
import ThemeToggle from '../ui/ThemeToggle'
import ScrollProgress from '../ui/ScrollProgress'

const navigation = [
  { label: 'Home', href: '#home' },
  { label: 'About', href: '#about' },
  { label: 'Interest Groups', href: '#interest-groups' },
  { label: 'Events', href: '#events' },
  { label: 'Team', href: '#team' },
]

const COMPACT_ENTER_Y = 88
const COMPACT_EXIT_Y = 56

function Navbar() {
  const [menuOpen, setMenuOpen] = useState(false)
  const [activeHref, setActiveHref] = useState(() => window.location.hash || '#home')
  const [compact, setCompact] = useState(() => window.scrollY > COMPACT_ENTER_Y)
  const reduceMotion = useReducedMotion()

  useEffect(() => {
    const updateCompactState = () => {
      const scrollY = window.scrollY
      setCompact((wasCompact) =>
        wasCompact ? scrollY > COMPACT_EXIT_Y : scrollY > COMPACT_ENTER_Y,
      )
    }

    window.addEventListener('scroll', updateCompactState, { passive: true })
    return () => window.removeEventListener('scroll', updateCompactState)
  }, [])

  useEffect(() => {
    if (!menuOpen) return

    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === 'Escape') setMenuOpen(false)
    }

    window.addEventListener('keydown', handleKeyDown)
    return () => window.removeEventListener('keydown', handleKeyDown)
  }, [menuOpen])

  useEffect(() => {
    const syncActiveLink = () => setActiveHref(window.location.hash || '#home')
    window.addEventListener('hashchange', syncActiveLink)
    return () => window.removeEventListener('hashchange', syncActiveLink)
  }, [])

  const closeMenu = () => setMenuOpen(false)

  return (
    <>
    <header className={`site-header${compact ? ' site-header--compact' : ''}`}>
      <motion.nav
        className={`navbar${compact ? ' navbar--compact' : ''}`}
        aria-label="Main navigation"
        animate={{ borderRadius: compact ? 14 : 0 }}
        transition={{ duration: reduceMotion ? 0 : 0.35, ease: [0.22, 1, 0.36, 1] }}
      >
        <div className="navbar__row">
        <a className="brand" href="#home" onClick={closeMenu} aria-label="\u03bcLearn CEC Campus Chapter home">
          <img className="brand__logo" src={mulearnLogo} alt="" width="153" height="36" />
          <span className="brand__chapter">
            <span className="brand__chapter-code">CEC</span>
            <span className="brand__chapter-label">CAMPUS CHAPTER</span>
          </span>
        </a>

        <div className="navbar__links" aria-label="Primary">
          {navigation.map((item) => (
            <a
              className={`nav-link${activeHref === item.href ? ' nav-link--active' : ''}`}
              href={item.href}
              key={item.href}
              aria-current={activeHref === item.href ? 'location' : undefined}
            >
              {item.label}
            </a>
          ))}
        </div>

        <div className="navbar__actions navbar__actions--desktop">
          <ThemeToggle />
          <a className="join-button" href="#join">
            <span>Join {'\u03bc'}Learn</span>
            <ArrowUpRight className="join-button__arrow" size={16} aria-hidden="true" />
          </a>
        </div>

        <div className="navbar__actions navbar__actions--mobile">
          <ThemeToggle />
          <button
            className="menu-toggle"
            type="button"
            aria-label={menuOpen ? 'Close navigation menu' : 'Open navigation menu'}
            aria-expanded={menuOpen}
            aria-controls="mobile-navigation"
            onClick={() => setMenuOpen((open) => !open)}
          >
            <AnimatePresence mode="wait" initial={false}>
              <motion.span
                key={menuOpen ? 'close' : 'open'}
                className="menu-toggle__icon"
                initial={reduceMotion ? false : { opacity: 0, rotate: -25, scale: 0.85 }}
                animate={{ opacity: 1, rotate: 0, scale: 1 }}
                exit={reduceMotion ? { opacity: 1 } : { opacity: 0, rotate: 25, scale: 0.85 }}
                transition={{ duration: reduceMotion ? 0 : 0.14, ease: 'easeOut' }}
                aria-hidden="true"
              >
                {menuOpen ? <X size={20} /> : <Menu size={20} />}
              </motion.span>
            </AnimatePresence>
          </button>
        </div>
        </div>
      </motion.nav>
      <ScrollProgress visible={compact} />

      <AnimatePresence initial={false}>
        {menuOpen && (
          <motion.div
            id="mobile-navigation"
            className="mobile-menu"
            initial={reduceMotion ? false : { opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={reduceMotion ? { opacity: 1, height: 'auto' } : { opacity: 0, height: 0 }}
            transition={{ duration: reduceMotion ? 0 : 0.2, ease: 'easeOut' }}
          >
            <div className="mobile-menu__content">
              {navigation.map((item) => (
                <a
                  className={`mobile-menu__link${activeHref === item.href ? ' mobile-menu__link--active' : ''}`}
                  href={item.href}
                  key={item.href}
                  onClick={closeMenu}
                  aria-current={activeHref === item.href ? 'location' : undefined}
                >
                  {item.label}
                </a>
              ))}
              <a className="join-button mobile-menu__join" href="#join" onClick={closeMenu}>
                Join {'\u03bc'}Learn
                <ArrowUpRight className="join-button__arrow" size={16} aria-hidden="true" />
              </a>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
    <div className="site-header-spacer" aria-hidden="true" />
    </>
  )
}

export default Navbar





