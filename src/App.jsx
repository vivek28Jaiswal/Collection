import { useEffect, useLayoutEffect, useRef, useState } from 'react'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import Lenis from 'lenis'
import { ArrowDownRight } from '@phosphor-icons/react'

import Header from './components/Header'
import IntroStatement from './components/IntroStatement'
import ThresholdFilter from './components/Morph/ThresholdFilter'
import ProjectCarousel from './components/ProjectCarousel'
import ProjectDetail from './components/ProjectDetail'
import { PROJECTS } from './data/projects'
import { getCardTransform, getWrappedOffset } from './utils/carouselMath'

gsap.registerPlugin(ScrollTrigger)
ScrollTrigger.config({ ignoreMobileResize: true })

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
  const carouselFadeRef = useRef(null)
  const visitRef = useRef(null)
  const visitFadeRef = useRef(null)
  const detailDotRef = useRef(null)
  const detailRef = useRef(null)
  const cardRefs = useRef([])

  const lenisRef = useRef(null)
  const introTlRef = useRef(null)
  const transitionTlRef = useRef(null)
  const savedScrollYRef = useRef(0)
  const isDetailOpenRef = useRef(false)
  const isTransitioningRef = useRef(false)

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
  const [selectedVisible, setSelectedVisible] = useState(false)
  const [selectedProject, setSelectedProject] = useState(null)
  const [headerProject, setHeaderProject] = useState(null)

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
    lenisRef.current = lenis

    lenis.on('scroll', ScrollTrigger.update)

    const updateCarouselCards = () => {
      const state = carouselPosRef.current
      const ease = dragRef.current.active ? 0.25 : 0.09
      state.current += (state.target - state.current) * ease

      const vminPx = Math.min(window.innerWidth, window.innerHeight) / 100
      const isCompact = window.innerWidth < 640
      const total = PROJECTS.length

      cardRefs.current.forEach((el, idx) => {
        if (!el) return
        const offset = getWrappedOffset(idx, state.current, total)
        const tf = getCardTransform(offset, vminPx, isCompact)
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
      const getTargetDiameter = () => Math.min(window.innerWidth, window.innerHeight) * 0.96
      const getMaxTravel = () => {
        const headerEl = headerRef.current
        const readyEl = readyRef.current
        if (!headerEl || !readyEl) return 0
        const headerStyle = getComputedStyle(headerEl)
        const innerWidth =
          headerEl.clientWidth -
          parseFloat(headerStyle.paddingLeft) -
          parseFloat(headerStyle.paddingRight)
        return Math.max(0, innerWidth - readyEl.offsetWidth)
      }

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
          scrub: 1.5,
          invalidateOnRefresh: true,
          onUpdate: (self) => {
            introProgressRef.current = self.progress
            const isShown = self.progress >= 0.34
            setSelectedVisible((prev) => (prev !== isShown ? isShown : prev))
          },
        },
      })
      introTlRef.current = tl

      // Phase 0: "READY TO EXPLORE?" slides smoothly left -> right end
      tl.to(readyRef.current, { x: getMaxTravel, duration: 1.1, ease: 'sine.inOut' }, 0)

      // Phase 1: Circle zoom + header swap
      tl.to(
        dotRef.current,
        {
          width: getTargetDiameter,
          height: getTargetDiameter,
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
      tl.to(
        textWrapRef.current,
        {
          y: () => -Math.min(window.innerWidth, window.innerHeight) * 0.52,
          duration: 0.85,
          ease: 'power2.inOut',
        },
        3.85
      )
        .to(textWrapRef.current, { opacity: 0, duration: 0.35, ease: 'power2.in' }, 4.35)
        .to(carouselWrapRef.current, { y: 0, opacity: 1, duration: 0.7, ease: 'power2.out' }, 4.25)
        .to(visitRef.current, { opacity: 1, duration: 0.5, ease: 'power2.out' }, 4.4)
    }, containerRef)

    let wheelSnapTimer = null
    const onWheel = (e) => {
      if (isDetailOpenRef.current || isTransitioningRef.current) return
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
      transitionTlRef.current?.kill()
      ctx.revert()
      gsap.ticker.remove(onTick)
      lenis.destroy()
      lenisRef.current = null
    }
  }, [])

  // Animate ProjectDetail in once it mounts and reset main outer scroll to top
  useLayoutEffect(() => {
    if (!selectedProject || !detailRef.current) return

    window.scrollTo(0, 0)
    lenisRef.current?.scrollTo(0, { immediate: true })
    lenisRef.current?.start()

    gsap.fromTo(
      detailRef.current,
      { opacity: 0, y: 18 },
      { opacity: 1, y: 0, duration: 0.45, ease: 'power3.out', delay: 0.12 }
    )
  }, [selectedProject])

  const setPinSpacerHidden = (hidden) => {
    const mainEl = containerRef.current
    if (!mainEl) return
    const target = mainEl.parentElement?.classList.contains('pin-spacer')
      ? mainEl.parentElement
      : mainEl
    target.style.display = hidden ? 'none' : ''
  }

  const openProjectDetail = (project) => {
    if (isDetailOpenRef.current || isTransitioningRef.current) return
    isTransitioningRef.current = true
    isDetailOpenRef.current = true
    savedScrollYRef.current = window.scrollY
    lenisRef.current?.stop()
    setHeaderProject(project)

    const maxD = Math.max(window.innerWidth, window.innerHeight) * 1.5
    const startScale = (Math.min(window.innerWidth, window.innerHeight) * 0.96) / maxD
    const dotScale = 20 / maxD

    transitionTlRef.current?.kill()
    gsap.set(detailDotRef.current, {
      scale: startScale,
      opacity: 1,
    })
    // Hide ScrollTrigger's circle underneath so shrinking reveals the green background
    gsap.set(dotRef.current, { opacity: 0 })

    const tl = gsap.timeline({
      onComplete: () => {
        setPinSpacerHidden(true)
        setSelectedProject(project)
        isTransitioningRef.current = false
      },
    })
    transitionTlRef.current = tl

    // 1. Completely fade out carousel & visit link BEFORE shrinking circle
    tl.to([carouselFadeRef.current, visitFadeRef.current], {
      opacity: 0,
      duration: 0.18,
      ease: 'power2.out',
    })
      // 2. Shrink white circle to center dot (nothing peeks out around it)
      .to(detailDotRef.current, {
        scale: dotScale,
        duration: 0.3,
        ease: 'power3.in',
      })
      // 3. Snap-expand white circle to cover the full screen
      .to(detailDotRef.current, {
        scale: 1,
        duration: 0.58,
        ease: 'expo.out',
      })
  }

  const closeProjectDetail = () => {
    if (!isDetailOpenRef.current || isTransitioningRef.current) return
    isTransitioningRef.current = true
    lenisRef.current?.stop()

    const maxD = Math.max(window.innerWidth, window.innerHeight) * 1.5
    const targetScale = (Math.min(window.innerWidth, window.innerHeight) * 0.96) / maxD
    const dotScale = 20 / maxD

    transitionTlRef.current?.kill()
    const tl = gsap.timeline({
      onComplete: () => {
        gsap.set(dotRef.current, { opacity: 1 })
        gsap.set(detailDotRef.current, { opacity: 0 })
        isDetailOpenRef.current = false
        isTransitioningRef.current = false
        lenisRef.current?.start()
      },
    })
    transitionTlRef.current = tl

    tl.to(detailRef.current, {
      opacity: 0,
      y: 12,
      duration: 0.18,
      ease: 'power2.in',
      onComplete: () => {
        // Restore pin-spacer & exact scroll position synchronously behind the solid white circle
        setPinSpacerHidden(false)
        window.scrollTo(0, savedScrollYRef.current)
        lenisRef.current?.scrollTo(savedScrollYRef.current, { immediate: true })
        introTlRef.current?.progress(1)
        ScrollTrigger.update()
        setSelectedProject(null)
        setHeaderProject(null)
      },
    })
      .to(
        detailDotRef.current,
        {
          scale: dotScale,
          duration: 0.24,
          ease: 'power3.in',
        },
        '+=0.02'
      )
      .to(detailDotRef.current, {
        scale: targetScale,
        duration: 0.36,
        ease: 'power3.out',
      })
      .set(dotRef.current, { opacity: 1 })
      .to(
        detailDotRef.current,
        {
          opacity: 0,
          duration: 0.16,
          ease: 'power2.out',
        },
        '<'
      )
      .to(
        [carouselFadeRef.current, visitFadeRef.current],
        {
          opacity: 1,
          duration: 0.28,
          ease: 'power2.out',
        },
        '<'
      )
  }

  useEffect(() => {
    const onKeyDown = (e) => {
      if (e.key === 'Escape' && isDetailOpenRef.current) {
        closeProjectDetail()
      }
    }
    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
  }, [])

  const handlePointerDown = (e) => {
    if (isDetailOpenRef.current || isTransitioningRef.current) return
    if (e.target.closest('a')) return
    dragRef.current = {
      active: true,
      moved: false,
      captured: false,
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
    if (Math.abs(dx) > 6) {
      drag.moved = true
      if (!drag.captured) {
        drag.captured = true
        e.currentTarget.setPointerCapture?.(e.pointerId)
      }
    }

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
    if (drag.captured && e.currentTarget.hasPointerCapture?.(e.pointerId)) {
      e.currentTarget.releasePointerCapture(e.pointerId)
    }

    if (drag.moved) {
      const momentum = Math.max(-0.8, Math.min(0.8, drag.vx * 0.12))
      carouselPosRef.current.target = Math.round(carouselPosRef.current.target + momentum)
    }
  }

  const handleCardClick = (idx) => {
    if (dragRef.current.moved) return
    openProjectDetail(PROJECTS[idx])
  }

  const activeProject = PROJECTS[activeIndex]

  return (
    <>
      <ThresholdFilter />

      <Header
        headerRef={headerRef}
        readyRef={readyRef}
        selectedRef={selectedRef}
        yearRef={yearRef}
        selectedVisible={selectedVisible}
        activeDetailProject={headerProject}
        detailReady={Boolean(selectedProject)}
      />

      <main
        ref={containerRef}
        className={`relative h-dvh w-full overflow-hidden bg-[#01CC60] font-inter select-none ${
          selectedProject ? 'invisible pointer-events-none' : ''
        }`}
      >
        <div className="pointer-events-none absolute inset-0 flex items-center justify-center">
          <div ref={dotRef} className="h-5 w-5 shrink-0 rounded-full bg-[#CFCFCF]" />
        </div>

        <div
          className={`absolute inset-0 z-10 flex items-center justify-center ${
            selectedProject ? 'invisible pointer-events-none' : ''
          }`}
        >
          <div
            ref={textClipRef}
            className="relative flex h-[96vmin] w-[96vmin] items-center justify-center overflow-hidden rounded-full"
          >
            <IntroStatement textWrapRef={textWrapRef} lineFillRefs={lineFillRefs} />

            <div
              ref={carouselFadeRef}
              className={`absolute inset-0 ${selectedProject ? 'invisible pointer-events-none' : ''}`}
            >
              <ProjectCarousel
                carouselWrapRef={carouselWrapRef}
                cardRefs={cardRefs}
                cardMotionRef={cardMotionRef}
                paused={Boolean(selectedProject)}
                onPointerDown={handlePointerDown}
                onPointerMove={handlePointerMove}
                onPointerUp={handlePointerUp}
                onCardClick={handleCardClick}
              />
            </div>
          </div>
        </div>

        <div
          ref={visitFadeRef}
          className={`absolute bottom-5 left-5 z-30 sm:bottom-6 sm:left-7 ${
            selectedProject ? 'invisible pointer-events-none' : ''
          }`}
        >
          <a
            ref={visitRef}
            href={`https://${activeProject.url}`}
            target="_blank"
            rel="noreferrer"
            className="flex flex-col text-black opacity-0 transition-opacity hover:opacity-75"
          >
            <span className="inline-flex items-center gap-1 text-lg font-medium leading-none tracking-tight sm:text-xl">
              visit
              <ArrowDownRight size={18} weight="bold" aria-hidden="true" />
            </span>
            <span className="mt-1 text-sm font-medium leading-none tracking-tight sm:text-base">
              {activeProject.url}
            </span>
          </a>
        </div>
      </main>

      {/* Dedicated viewport-fixed white circle for GPU-composited detail snap transition */}
      <div className="pointer-events-none fixed inset-0 z-[15] flex items-center justify-center overflow-hidden">
        <div
          ref={detailDotRef}
          className="h-[150vmax] w-[150vmax] shrink-0 rounded-full bg-white opacity-0 will-change-transform"
        />
      </div>

      <ProjectDetail
        project={selectedProject}
        detailRef={detailRef}
        onClose={closeProjectDetail}
      />
    </>
  )
}
