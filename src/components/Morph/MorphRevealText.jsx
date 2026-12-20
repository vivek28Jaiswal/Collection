import { useLayoutEffect, useRef } from 'react'
import gsap from 'gsap'

/**
 * Wraps text in an SVG threshold gooey blur-to-sharp morph reveal animation.
 */
export default function MorphRevealText({
  children,
  className = '',
  containerClassName = '',
  delay = 0,
  duration = 1.35,
  triggerKey = null,
  enabled = true,
  startFraction = 0.05,
  ease = 'power2.out',
}) {
  const containerRef = useRef(null)
  const textRef = useRef(null)

  useLayoutEffect(() => {
    if (!enabled) {
      if (textRef.current) {
        textRef.current.style.opacity = '0%'
      }
      return
    }
    if (!containerRef.current || !textRef.current) return

    const containerEl = containerRef.current
    const textEl = textRef.current

    const isMobile = typeof window !== 'undefined' && window.innerWidth < 768
    const maxBlur = isMobile ? 18 : 28

    const initialFraction = Math.max(0.01, Math.min(0.98, startFraction))
    const initialBlur = Math.max(0, (1 - initialFraction) * maxBlur)
    const initialOpacity = Math.min(1, 0.4 + 0.6 * Math.pow(initialFraction, 0.5))

    containerEl.style.webkitFilter = 'url(#threshold) blur(0.5px)'
    containerEl.style.filter = 'url(#threshold) blur(0.5px)'

    textEl.style.webkitFilter = `blur(${initialBlur.toFixed(1)}px)`
    textEl.style.filter = `blur(${initialBlur.toFixed(1)}px)`
    textEl.style.opacity = `${(initialOpacity * 100).toFixed(1)}%`

    const progress = { fraction: initialFraction }

    const tween = gsap.to(progress, {
      fraction: 1,
      duration,
      delay,
      ease,
      onUpdate: () => {
        const f = progress.fraction
        const blur = Math.max(0, (1 - f) * maxBlur)
        const opacity = Math.min(1, 0.4 + 0.6 * Math.pow(f, 0.5))
        if (textEl) {
          const filterVal = blur > 0.15 ? `blur(${blur.toFixed(1)}px)` : 'none'
          textEl.style.webkitFilter = filterVal
          textEl.style.filter = filterVal
          textEl.style.opacity = `${(opacity * 100).toFixed(1)}%`
        }
      },
      onComplete: () => {
        if (textEl && containerEl) {
          textEl.style.webkitFilter = 'none'
          textEl.style.filter = 'none'
          textEl.style.opacity = '100%'
          containerEl.style.webkitFilter = 'none'
          containerEl.style.filter = 'none'
        }
      },
    })

    return () => {
      tween.kill()
      if (textEl && containerEl) {
        textEl.style.webkitFilter = 'none'
        textEl.style.filter = 'none'
        textEl.style.opacity = '100%'
        containerEl.style.webkitFilter = 'none'
        containerEl.style.filter = 'none'
      }
    }
  }, [triggerKey, delay, duration, enabled, startFraction, ease])

  return (
    <div ref={containerRef} className={`will-change-[filter] ${containerClassName}`}>
      <div ref={textRef} className={`will-change-[filter,opacity] ${className}`}>
        {children}
      </div>
    </div>
  )
}
