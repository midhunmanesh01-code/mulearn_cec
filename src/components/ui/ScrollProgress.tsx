import { useEffect, useRef } from 'react'
import { motion, useReducedMotion } from 'motion/react'

type ScrollProgressProps = {
  visible: boolean
}

const WIDTH = 1000
const CENTER_Y = 12
const MAX_AMPLITUDE = 2.2
const IDLE_AMPLITUDE = 0.65

function getDocumentProgress() {
  const pageHeight = Math.max(
    document.documentElement.scrollHeight,
    document.body.scrollHeight,
  )
  const scrollRange = pageHeight - window.innerHeight
  return scrollRange > 0 ? Math.min(1, Math.max(0, window.scrollY / scrollRange)) : 0
}

function ScrollProgress({ visible }: ScrollProgressProps) {
  const pathRef = useRef<SVGPathElement>(null)
  const svgRef = useRef<SVGSVGElement>(null)
  const reduceMotion = useReducedMotion()

  useEffect(() => {
    let frame = 0
    let targetProgress = getDocumentProgress()
    let currentProgress = targetProgress
    let targetAmplitude = 0
    let currentAmplitude = 0
    let phase = 0
    let lastY = window.scrollY
    let lastTime = performance.now()
    let lastInputTime = lastTime

    const draw = () => {
      const end = Math.max(0, Math.min(WIDTH, currentProgress * WIDTH))
      const path = pathRef.current
      if (!path) return

      let data = `M0 ${CENTER_Y}`
      if (reduceMotion) {
        data += ` L${end.toFixed(1)} ${CENTER_Y}`
      } else {
        for (let x = 2; x <= end; x += 2) {
          const envelope = Math.max(0, Math.min(1, x / 12, (end - x) / 12))
          const y = CENTER_Y + Math.sin(x / 5 - phase) * envelope * currentAmplitude
          data += ` L${x.toFixed(1)} ${y.toFixed(2)}`
        }
        if (end > 0 && end % 2 !== 0) data += ` L${end.toFixed(1)} ${CENTER_Y}`
      }
      path.setAttribute('d', data)
      svgRef.current?.setAttribute('aria-valuenow', String(Math.round(currentProgress * 100)))
    }

    const animate = (now: number) => {
      const elapsed = Math.max(1, now - lastTime)
      lastTime = now
      const scrolling = now - lastInputTime < 90
      const amplitudeGoal = !visible || reduceMotion
        ? 0
        : scrolling
          ? targetAmplitude
          : IDLE_AMPLITUDE
      currentProgress += (targetProgress - currentProgress) * (reduceMotion ? 1 : 0.24)
      currentAmplitude += (amplitudeGoal - currentAmplitude) * 0.2
      if (visible && !reduceMotion) phase += elapsed * 0.018
      draw()

      const progressSettled = Math.abs(targetProgress - currentProgress) < 0.001
      const waveSettled = Math.abs(currentAmplitude - amplitudeGoal) < 0.025
      if (!progressSettled || !waveSettled || scrolling || (visible && !reduceMotion)) {
        frame = requestAnimationFrame(animate)
      } else {
        currentProgress = targetProgress
        currentAmplitude = 0
        draw()
        frame = 0
      }
    }

    const startAnimation = () => {
      if (!frame) frame = requestAnimationFrame(animate)
    }

    const onScroll = () => {
      const now = performance.now()
      const delta = Math.abs(window.scrollY - lastY)
      const elapsed = Math.max(16, now - lastTime)
      lastY = window.scrollY
      targetProgress = getDocumentProgress()
      targetAmplitude = reduceMotion ? 0 : Math.min(MAX_AMPLITUDE, 0.9 + (delta / elapsed) * 0.32)
      lastInputTime = now
      startAnimation()
    }

    const onResize = () => {
      targetProgress = getDocumentProgress()
      startAnimation()
    }

    draw()
    if (visible && !reduceMotion) startAnimation()
    window.addEventListener('scroll', onScroll, { passive: true })
    window.addEventListener('resize', onResize)
    return () => {
      cancelAnimationFrame(frame)
      window.removeEventListener('scroll', onScroll)
      window.removeEventListener('resize', onResize)
    }
  }, [reduceMotion, visible])

  return (
    <motion.svg
      ref={svgRef}
      className="navbar__progress"
      viewBox="0 0 1000 24"
      preserveAspectRatio="none"
      role="progressbar"
      aria-label="Page scroll progress"
      aria-valuemin={0}
      aria-valuemax={100}
      aria-valuenow={0}
      initial={false}
      animate={{ opacity: visible ? 1 : 0, height: visible ? 18 : 0 }}
      transition={{ duration: reduceMotion ? 0 : 0.25, ease: 'easeOut' }}
    >
      <path className="navbar__progress-track" d="M0 12 H1000" />
      <path ref={pathRef} className="navbar__progress-fill" d="M0 12" />
    </motion.svg>
  )
}

export default ScrollProgress


