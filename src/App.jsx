import { useLayoutEffect, useRef, useState } from 'react'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import Lenis from 'lenis'
import { ArrowDownRight } from '@phosphor-icons/react'

import Header from './components/Header'
import IntroStatement from './components/IntroStatement'
import ProjectCarousel from './components/ProjectCarousel'
import { PROJECTS } from './data/projects'
import { getCardTransform, getWrappedOffset } from './utils/carouselMath'

gsap.registerPlugin(ScrollTrigger)

export default function App() {
  const containerRef = useRef(null)
  const headerRef = useRef(null)
  const dotRef = useRef(null)
  const textClipRef = useRef(null)
  const textWrapRef = useRef(null)
  const readyRef = useRef(null)
  const selectedRef = useRef(null)
  const yearRef = useRef(null)
  const lineFillRefs = useRef([])
  const carouselWrapRef = useRef(null)
  const visitRef = useRef(null)
  const cardRefs = useRef([])

  const carouselPosRef = useRef({ current: 0, target: 0 })
  const cardMotionRef = useRef(PROJECTS.map(() => ({ x: 0, y: 0 })))
  const introProgressRef = useRef(0)
  const dragRef = useRef({
    active: false,
    moved: false,
    startX: 0,
    startTarget: 0,
    lastX: 0,
    lastTime: 0,
    vx: 0,
  })
  const [activeIndex, setActiveIndex] = useState(0)

  useLayoutEffect(() => {
    if ('scrollRestoration' in window.history) {
      window.history.scrollRestoration = 'manual'
    }
    window.scrollTo(0, 0)

    const lenis = new Lenis({
      duration: 1.4,
      wheelMultiplier: 0.85,
      smoothWheel: true,
    })

    lenis.on('scroll', ScrollTrigger.update)

    const updateCarouselCards = () => {
      const state = carouselPosRef.current
      const ease = dragRef.current.active ? 0.25 : 0.09
      state.current += (state.target - state.current) * ease

      const vminPx = Math.min(window.innerWidth, window.innerHeight) / 100
      const total = PROJECTS.length

      cardRefs.current.forEach((el, idx) => {
        if (!el) return
        const offset = getWrappedOffset(idx, state.current, total)
        const tf = getCardTransform(offset, vminPx)
        el.style.transform = `translate3d(${tf.x}px, ${tf.y}px, 0) rotate(${tf.rotate}deg) scale(${tf.scale})`
        el.style.opacity = tf.opacity
        el.style.zIndex = tf.zIndex
        cardMotionRef.current[idx] = { x: tf.x, y: tf.y }
      })

      const rounded = ((Math.round(state.current) % total) + total) % total
      setActiveIndex((prev) => (prev !== rounded ? rounded : prev))
    }

    const onTick = (time) => {
      lenis.raf(time * 1000)
      updateCarouselCards()
    }
    gsap.ticker.add(onTick)
    gsap.ticker.lagSmoothing(0)

    const ctx = gsap.context(() => {
      const targetDiameter = Math.min(window.innerWidth, window.innerHeight) * 0.96

      gsap.set(dotRef.current, { width: 20, height: 20, backgroundColor: '#CFCFCF' })
      gsap.set(textClipRef.current, { clipPath: 'circle(0% at 50% 50%)' })
      gsap.set(textWrapRef.current, { y: 0, opacity: 1 })
      gsap.set(readyRef.current, { opacity: 1, y: 0 })
      gsap.set([selectedRef.current, yearRef.current], { opacity: 0, y: 12 })
      gsap.set(lineFillRefs.current, { clipPath: 'inset(0 100% 0 0)' })
      gsap.set([carouselWrapRef.current, visitRef.current], { opacity: 0 })
      gsap.set(carouselWrapRef.current, { y: 40 })

      const tl = gsap.timeline({
        scrollTrigger: {
          trigger: containerRef.current,
          start: 'top top',
          end: '+=1850',
          pin: true,
          scrub: 1.4,
          onUpdate: (self) => {
            introProgressRef.current = self.progress
          },
        },
      })

      // Phase 0: "READY TO EXPLORE?" slides smoothly left -> right end
      const headerEl = headerRef.current
      const readyEl = readyRef.current
      const headerStyle = getComputedStyle(headerEl)
      const innerWidth =
        headerEl.clientWidth -
        parseFloat(headerStyle.paddingLeft) -
        parseFloat(headerStyle.paddingRight)
      const maxTravel = Math.max(0, innerWidth - readyEl.offsetWidth)

      tl.to(readyEl, { x: maxTravel, duration: 1.1, ease: 'power1.inOut' }, 0)

      // Phase 1: Circle zoom + header swap
      tl.to(
        dotRef.current,
        {
          width: targetDiameter,
          height: targetDiameter,
          backgroundColor: '#FFFFFF',
          duration: 1,
          ease: 'power2.inOut',
        },
        1.2
      )
        .to(
          textClipRef.current,
          { clipPath: 'circle(50% at 50% 50%)', duration: 1, ease: 'power2.inOut' },
          1.2
        )
        .to(readyRef.current, { opacity: 0, y: -10, duration: 0.35, ease: 'power2.in' }, 1.2)
        .to(
          [selectedRef.current, yearRef.current],
          { opacity: 1, y: 0, duration: 0.5, ease: 'power2.out' },
          1.65
        )

      // Phase 2: Line-by-line color fill on scroll
      lineFillRefs.current.forEach((el, index) => {
        tl.to(el, { clipPath: 'inset(0 0% 0 0)', duration: 0.5, ease: 'none' }, 2.25 + index * 0.5)
      })

      // Phase 3: Center text travels up & exits, infinite angled projects enter
      const exitY = -Math.min(window.innerWidth, window.innerHeight) * 0.52

      tl.to(textWrapRef.current, { y: exitY, duration: 0.85, ease: 'power2.inOut' }, 3.85)
        .to(textWrapRef.current, { opacity: 0, duration: 0.35, ease: 'power2.in' }, 4.35)
        .to(carouselWrapRef.current, { y: 0, opacity: 1, duration: 0.7, ease: 'power2.out' }, 4.25)
        .to(visitRef.current, { opacity: 1, duration: 0.5, ease: 'power2.out' }, 4.4)
    }, containerRef)

    let wheelSnapTimer = null
    const onWheel = (e) => {
      if (introProgressRef.current >= 0.98) {
        if (e.deltaY > 0 || carouselPosRef.current.target > 0.05) {
          carouselPosRef.current.target += e.deltaY * 0.0022
          clearTimeout(wheelSnapTimer)
          wheelSnapTimer = setTimeout(() => {
            carouselPosRef.current.target = Math.round(carouselPosRef.current.target)
          }, 140)
        }
      }
    }

    window.addEventListener('wheel', onWheel, { passive: true })

    return () => {
      clearTimeout(wheelSnapTimer)
      window.removeEventListener('wheel', onWheel)
      ctx.revert()
      gsap.ticker.remove(onTick)
      lenis.destroy()
    }
  }, [])

  const handlePointerDown = (e) => {
    if (e.target.closest('a')) return
    e.currentTarget.setPointerCapture(e.pointerId)
    dragRef.current = {
      active: true,
      moved: false,
      startX: e.clientX,
      startTarget: carouselPosRef.current.target,
      lastX: e.clientX,
      lastTime: performance.now(),
      vx: 0,
    }
  }

  const handlePointerMove = (e) => {
    const drag = dragRef.current
    if (!drag.active) return

    const dx = e.clientX - drag.startX
    if (Math.abs(dx) > 6) drag.moved = true

    const stepPx = Math.min(window.innerWidth, window.innerHeight) * 0.36
    carouselPosRef.current.target = drag.startTarget - dx / stepPx

    const now = performance.now()
    const dt = Math.max((now - drag.lastTime) / 1000, 0.008)
    const instantVx = -((e.clientX - drag.lastX) / stepPx) / dt
    drag.vx = drag.vx * 0.6 + instantVx * 0.4
    drag.lastX = e.clientX
    drag.lastTime = now
  }

  const handlePointerUp = (e) => {
    const drag = dragRef.current
    if (!drag.active) return
    drag.active = false
    if (e.currentTarget.hasPointerCapture?.(e.pointerId)) {
      e.currentTarget.releasePointerCapture(e.pointerId)
    }

    const momentum = Math.max(-0.8, Math.min(0.8, drag.vx * 0.12))
    carouselPosRef.current.target = Math.round(carouselPosRef.current.target + momentum)
  }

  const handleCardClick = (idx) => {
    if (dragRef.current.moved) return
    const offset = getWrappedOffset(idx, carouselPosRef.current.target, PROJECTS.length)
    carouselPosRef.current.target = Math.round(carouselPosRef.current.target + offset)
  }

  const activeProject = PROJECTS[activeIndex]

  return (
    <main
      ref={containerRef}
      className="relative h-screen w-full overflow-hidden bg-[#01CC60] font-inter select-none"
    >
      <Header
        headerRef={headerRef}
        readyRef={readyRef}
        selectedRef={selectedRef}
        yearRef={yearRef}
      />

      <div className="absolute inset-0 flex items-center justify-center">
        <div ref={dotRef} className="h-5 w-5 rounded-full bg-[#CFCFCF]" />
      </div>

      <div className="absolute inset-0 z-10 flex items-center justify-center">
        <div
          ref={textClipRef}
          className="relative flex h-[96vmin] w-[96vmin] items-center justify-center overflow-hidden rounded-full"
        >
          <IntroStatement textWrapRef={textWrapRef} lineFillRefs={lineFillRefs} />

          <ProjectCarousel
            carouselWrapRef={carouselWrapRef}
            cardRefs={cardRefs}
            cardMotionRef={cardMotionRef}
            onPointerDown={handlePointerDown}
            onPointerMove={handlePointerMove}
            onPointerUp={handlePointerUp}
            onCardClick={handleCardClick}
          />
        </div>
      </div>

      <a
        ref={visitRef}
        href={`https://${activeProject.url}`}
        target="_blank"
        rel="noreferrer"
        className="absolute bottom-5 left-5 z-30 flex flex-col text-black opacity-0 transition-opacity hover:opacity-75 sm:bottom-6 sm:left-7"
      >
        <span className="inline-flex items-center gap-1 text-lg font-medium leading-none tracking-tight sm:text-xl">
          visit
          <ArrowDownRight size={18} weight="bold" aria-hidden="true" />
        </span>
        <span className="mt-1 text-sm font-medium leading-none tracking-tight sm:text-base">
          {activeProject.url}
        </span>
      </a>
    </main>
  )
}
