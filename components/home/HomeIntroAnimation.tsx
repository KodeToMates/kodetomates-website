'use client'

import React, { useEffect, useRef, useState, useSyncExternalStore } from 'react'
import Image from 'next/image'
import { lockPageScroll, unlockPageScroll } from '@/lib/scroll'

const LOGO_SRC = '/Image-v1/KTM_Logos/Primary-Logo.png'
const SESSION_STORAGE_KEY = 'kodetomates_preloader_seen'

const LOAD_TIMEOUT_MS = 3000
const TOTAL_ANIMATION_MS = 3200
const WATCHDOG_BUFFER_MS = 1000
const FALLBACK_TOTAL_MS = 1500

const FLIGHT_START_MS = 2020
const FLIGHT_DURATION_MS = 980
const HANDOFF_START_MS = 2900
const HANDOFF_DURATION_MS = 300

const ORANGE_HEX = 0xff5722
const NAVY_HEX = 0x111827
const ORANGE_RATIO = 0.78

type IntroPhase = 'loading' | 'playing' | 'fallback' | 'done'

const emptySubscribe = () => () => {}

function hasSeenIntroThisSession(): boolean {
  if (typeof window === 'undefined') return true
  try {
    return window.sessionStorage.getItem(SESSION_STORAGE_KEY) === 'true'
  } catch {
    return false
  }
}

function markIntroSeenThisSession(): void {
  if (typeof window === 'undefined') return
  try {
    window.sessionStorage.setItem(SESSION_STORAGE_KEY, 'true')
  } catch {
    // Ignore storage access errors in restricted environments
  }
}

function prefersReducedMotion(): boolean {
  if (typeof window === 'undefined' || typeof window.matchMedia !== 'function') {
    return false
  }
  return window.matchMedia('(prefers-reduced-motion: reduce)').matches
}

function getInitialPhase(): IntroPhase {
  if (hasSeenIntroThisSession()) return 'done'
  if (prefersReducedMotion()) return 'fallback'
  return 'loading'
}

function isWebGLAvailable(): boolean {
  if (typeof document === 'undefined') return false
  try {
    const canvas = document.createElement('canvas')
    return Boolean(
      window.WebGLRenderingContext &&
        (canvas.getContext('webgl2') ||
          canvas.getContext('webgl') ||
          canvas.getContext('experimental-webgl'))
    )
  } catch {
    return false
  }
}

function computeLogoSizePx(viewportWidth: number, viewportHeight: number): number {
  const isMobile = viewportWidth < 768
  const raw = isMobile
    ? Math.min(viewportWidth * 0.58, viewportHeight * 0.36, 230)
    : Math.min(viewportWidth * 0.42, viewportHeight * 0.42, 300)
  return Math.max(148, Math.round(raw))
}

function clamp01(value: number): number {
  if (value <= 0) return 0
  if (value >= 1) return 1
  return value
}

function easeOutCubic(t: number): number {
  return 1 - Math.pow(1 - t, 3)
}

function easeOutQuart(t: number): number {
  return 1 - Math.pow(1 - t, 4)
}

function easeInOutCubic(t: number): number {
  return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2
}

function easeInOutQuart(t: number): number {
  return t < 0.5 ? 8 * t * t * t * t : 1 - Math.pow(-2 * t + 2, 4) / 2
}

function seededRandom(seed: number): () => number {
  let s = seed % 2147483647
  if (s <= 0) s += 2147483646
  return () => {
    s = (s * 16807) % 2147483647
    return (s - 1) / 2147483646
  }
}

function loadImage(src: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const img = new window.Image()
    img.decoding = 'async'
    img.onload = () => resolve(img)
    img.onerror = () => reject(new Error('Failed to load logo image'))
    img.src = src
  })
}

interface SampledPoint {
  nx: number // normalized -0.5..0.5
  ny: number // normalized -0.5..0.5 (+Y up)
}

function sampleLogoPixels(img: HTMLImageElement, maxParticles: number): SampledPoint[] {
  const sampleSize = 180
  const canvas = document.createElement('canvas')
  canvas.width = sampleSize
  canvas.height = sampleSize

  const ctx = canvas.getContext('2d', { willReadFrequently: true })
  if (!ctx) return []

  ctx.clearRect(0, 0, sampleSize, sampleSize)
  ctx.drawImage(img, 0, 0, sampleSize, sampleSize)

  const { data } = ctx.getImageData(0, 0, sampleSize, sampleSize)
  const candidates: SampledPoint[] = []
  const stride = 2

  for (let y = 0; y < sampleSize; y += stride) {
    for (let x = 0; x < sampleSize; x += stride) {
      const alpha = data[(y * sampleSize + x) * 4 + 3]
      if (alpha > 128) {
        candidates.push({
          nx: (x + 0.5) / sampleSize - 0.5,
          ny: 0.5 - (y + 0.5) / sampleSize,
        })
      }
    }
  }

  if (candidates.length === 0) return []
  if (candidates.length <= maxParticles) return candidates

  // Uniform deterministic shuffle so thinned particles preserve the whole silhouette evenly
  const rand = seededRandom(42079)
  for (let i = candidates.length - 1; i > 0; i--) {
    const j = Math.floor(rand() * (i + 1))
    const temp = candidates[i]
    candidates[i] = candidates[j]
    candidates[j] = temp
  }

  return candidates.slice(0, maxParticles)
}

function createCircleSpriteCanvas(): HTMLCanvasElement {
  const size = 64
  const canvas = document.createElement('canvas')
  canvas.width = size
  canvas.height = size
  const ctx = canvas.getContext('2d')
  if (ctx) {
    const half = size / 2
    const gradient = ctx.createRadialGradient(half, half, 0, half, half, half)
    gradient.addColorStop(0, 'rgba(255,255,255,1)')
    gradient.addColorStop(0.55, 'rgba(255,255,255,0.95)')
    gradient.addColorStop(0.85, 'rgba(255,255,255,0.45)')
    gradient.addColorStop(1, 'rgba(255,255,255,0)')
    ctx.fillStyle = gradient
    ctx.fillRect(0, 0, size, size)
  }
  return canvas
}

interface LogoFlightTarget {
  dx: number
  dy: number
  scale: number
}

function measureNavbarLogoTarget(
  overlayEl: HTMLDivElement | null,
  currentLogoPx: number
): LogoFlightTarget | null {
  if (typeof document === 'undefined' || !overlayEl || currentLogoPx <= 0) return null
  const targetEl = document.querySelector<HTMLElement>('[data-navbar-logo="true"]')
  if (!targetEl) return null

  const targetRect = targetEl.getBoundingClientRect()
  if (targetRect.width <= 0 || targetRect.height <= 0) return null

  const overlayRect = overlayEl.getBoundingClientRect()
  const startCenterX = overlayRect.left + overlayRect.width / 2
  const startCenterY = overlayRect.top + overlayRect.height / 2
  const targetCenterX = targetRect.left + targetRect.width / 2
  const targetCenterY = targetRect.top + targetRect.height / 2

  return {
    dx: targetCenterX - startCenterX,
    dy: targetCenterY - startCenterY,
    scale: targetRect.width / currentLogoPx,
  }
}

function HomeIntroAnimationContent() {
  const [phase, setPhase] = useState<IntroPhase>(() => getInitialPhase())
  const overlayRef = useRef<HTMLDivElement | null>(null)
  const bgRef = useRef<HTMLDivElement | null>(null)
  const canvasHostRef = useRef<HTMLDivElement | null>(null)
  const logoWrapRef = useRef<HTMLDivElement | null>(null)
  const [logoPx, setLogoPx] = useState<number>(() =>
    computeLogoSizePx(window.innerWidth, window.innerHeight)
  )

  // Clear the synchronous pre-paint veil once React commits our overlay (or determines intro is already done)
  useEffect(() => {
    document.documentElement.classList.remove('ktm-intro-pending')
  }, [])

  // Reduced-motion / WebGL-failure simple logo fade (~1.5s total)
  useEffect(() => {
    if (phase !== 'fallback') return

    let rafId = 0
    let done = false
    const startTime = performance.now()
    markIntroSeenThisSession()
    lockPageScroll()

    const finish = () => {
      if (done) return
      done = true
      cancelAnimationFrame(rafId)
      window.clearTimeout(watchdogId)
      unlockPageScroll()
      setPhase('done')
    }

    const watchdogId = window.setTimeout(finish, FALLBACK_TOTAL_MS + 400)

    const tick = (now: number) => {
      if (done) return
      const elapsed = now - startTime
      const overlay = overlayRef.current
      const bg = bgRef.current
      const logoWrap = logoWrapRef.current

      if (logoWrap) {
        const fadeIn = easeOutCubic(clamp01(elapsed / 500))
        const exitProgress = easeInOutCubic(clamp01((elapsed - 1000) / 500))
        const scale = 0.96 + fadeIn * 0.04 + exitProgress * 0.045
        logoWrap.style.opacity = String(fadeIn * (1 - exitProgress))
        logoWrap.style.transform = `scale(${scale.toFixed(4)})`
      }

      if (bg) {
        const overlayFade = easeInOutCubic(clamp01((elapsed - 1000) / 500))
        bg.style.opacity = String(1 - overlayFade)
      }

      if (overlay) {
        overlay.style.pointerEvents = elapsed >= 1000 ? 'none' : 'auto'
      }

      if (elapsed >= FALLBACK_TOTAL_MS) {
        finish()
        return
      }

      rafId = requestAnimationFrame(tick)
    }

    rafId = requestAnimationFrame(tick)

    return () => {
      done = true
      cancelAnimationFrame(rafId)
      window.clearTimeout(watchdogId)
      unlockPageScroll()
    }
  }, [phase])

  // Main Three.js particle assembly intro (~2.05s total, 3s load timeout)
  useEffect(() => {
    if (phase !== 'loading') return

    let cancelled = false
    let finished = false
    let disposed = false
    let rafId = 0
    let loadTimeoutId = 0
    let watchdogId = 0
    let resizeHandler: (() => void) | null = null
    let contextLostHandler: ((event: Event) => void) | null = null
    let lockReleased = false

    let disposeThreeFn: (() => void) | null = null

    const releaseScrollLock = () => {
      if (lockReleased) return
      lockReleased = true
      unlockPageScroll()
    }

    const cleanupThree = () => {
      if (disposed) return
      disposed = true
      cancelAnimationFrame(rafId)
      if (resizeHandler) {
        window.removeEventListener('resize', resizeHandler)
        resizeHandler = null
      }
      disposeThreeFn?.()
      disposeThreeFn = null
    }

    const dropToHomepage = () => {
      if (finished || cancelled) return
      finished = true
      cancelled = true
      window.clearTimeout(loadTimeoutId)
      window.clearTimeout(watchdogId)
      markIntroSeenThisSession()
      cleanupThree()
      releaseScrollLock()
      setPhase('done')
    }

    const switchToFallback = () => {
      if (finished || cancelled) return
      cancelled = true
      window.clearTimeout(loadTimeoutId)
      window.clearTimeout(watchdogId)
      cleanupThree()
      releaseScrollLock()
      setPhase('fallback')
    }

    lockPageScroll()

    // Strict 3-second cap for loading Three.js + logo image + WebGL init
    loadTimeoutId = window.setTimeout(() => {
      dropToHomepage()
    }, LOAD_TIMEOUT_MS)

    const run = async () => {
      if (!isWebGLAvailable()) {
        switchToFallback()
        return
      }

      const host = canvasHostRef.current
      if (!host) {
        dropToHomepage()
        return
      }

      const [THREE, logoImg] = await Promise.all([
        import('three'),
        loadImage(LOGO_SRC),
      ])

      if (cancelled || finished) return

      const viewportWidth = window.innerWidth
      const viewportHeight = window.innerHeight
      const isMobile = viewportWidth < 768
      const lowCoreDevice =
        typeof navigator !== 'undefined' &&
        typeof navigator.hardwareConcurrency === 'number' &&
        navigator.hardwareConcurrency <= 4

      const maxParticles = isMobile ? 1350 : lowCoreDevice ? 2200 : 3400
      const sampledPoints = sampleLogoPixels(logoImg, maxParticles)

      if (sampledPoints.length === 0) {
        switchToFallback()
        return
      }

      const renderer = new THREE.WebGLRenderer({
        antialias: !isMobile,
        alpha: true,
        powerPreference: 'high-performance',
      })

      const canvasEl = renderer.domElement
      const dpr = Math.min(window.devicePixelRatio || 1, isMobile ? 1.5 : 2)
      renderer.setPixelRatio(dpr)
      renderer.setSize(viewportWidth, viewportHeight, false)
      renderer.setClearColor(0xffffff, 0)
      canvasEl.style.width = '100%'
      canvasEl.style.height = '100%'
      canvasEl.style.display = 'block'

      const scene = new THREE.Scene()
      const fov = 45
      const cameraZ = 6
      const camera = new THREE.PerspectiveCamera(fov, viewportWidth / viewportHeight, 0.1, 100)
      camera.position.z = cameraZ

      const getVisibleHeight = () => 2 * cameraZ * Math.tan(THREE.MathUtils.degToRad(fov / 2))
      const currentLogoPx = computeLogoSizePx(viewportWidth, viewportHeight)
      setLogoPx(currentLogoPx)
      const logoWorldSize = (currentLogoPx / viewportHeight) * getVisibleHeight()

      const count = sampledPoints.length
      const positions = new Float32Array(count * 3)
      const startPositions = new Float32Array(count * 3)
      const targetPositions = new Float32Array(count * 3)
      const swirls = new Float32Array(count * 2)
      const delays = new Float32Array(count)
      const colors = new Float32Array(count * 3)

      const orange = new THREE.Color(ORANGE_HEX)
      const navy = new THREE.Color(NAVY_HEX)
      const rand = seededRandom(13379)

      const visibleHeight = getVisibleHeight()
      const visibleWidth = visibleHeight * (viewportWidth / viewportHeight)

      for (let i = 0; i < count; i++) {
        const p = sampledPoints[i]
        const tx = p.nx * logoWorldSize
        const ty = p.ny * logoWorldSize
        const tz = (rand() - 0.5) * 0.04

        targetPositions[i * 3] = tx
        targetPositions[i * 3 + 1] = ty
        targetPositions[i * 3 + 2] = tz

        // Random start positions with strong depth spread (behind & in front of logo plane)
        const angle = rand() * Math.PI * 2
        const radius = (0.35 + rand() * 0.95) * Math.max(visibleWidth, visibleHeight) * 0.65
        const sx = Math.cos(angle) * radius * (0.85 + rand() * 0.3)
        const sy = Math.sin(angle) * radius * (0.7 + rand() * 0.35)
        const sz = (rand() < 0.55 ? 1 : -1) * (1.1 + rand() * 3.1)

        startPositions[i * 3] = sx
        startPositions[i * 3 + 1] = sy
        startPositions[i * 3 + 2] = sz

        positions[i * 3] = sx
        positions[i * 3 + 1] = sy
        positions[i * 3 + 2] = sz

        swirls[i * 2] = (rand() - 0.5) * 1.15
        swirls[i * 2 + 1] = (rand() - 0.5) * 1.15

        // Gentle stagger so edges and inner strokes coalesce smoothly within 1.48s
        const distFromCenter = Math.hypot(p.nx, p.ny)
        delays[i] = Math.min(280, distFromCenter * 240 + rand() * 160)

        const c = rand() < ORANGE_RATIO ? orange : navy
        colors[i * 3] = c.r
        colors[i * 3 + 1] = c.g
        colors[i * 3 + 2] = c.b
      }

      const geometry = new THREE.BufferGeometry()
      const positionAttr = new THREE.BufferAttribute(positions, 3)
      geometry.setAttribute('position', positionAttr)
      geometry.setAttribute('color', new THREE.BufferAttribute(colors, 3))

      const spriteCanvas = createCircleSpriteCanvas()
      const spriteTexture = new THREE.CanvasTexture(spriteCanvas)

      const baseParticleSize = isMobile
        ? (logoWorldSize / 230) * 6.8
        : (logoWorldSize / 300) * 6.8

      const material = new THREE.PointsMaterial({
        size: baseParticleSize,
        map: spriteTexture,
        vertexColors: true,
        transparent: true,
        opacity: 1,
        depthWrite: false,
        sizeAttenuation: true,
      })

      const points = new THREE.Points(geometry, material)
      scene.add(points)

      host.appendChild(canvasEl)

      disposeThreeFn = () => {
        if (contextLostHandler) {
          canvasEl.removeEventListener('webglcontextlost', contextLostHandler)
          contextLostHandler = null
        }
        scene.remove(points)
        geometry.dispose()
        material.dispose()
        spriteTexture.dispose()
        renderer.dispose()
        try {
          renderer.forceContextLoss()
        } catch {
          // Ignore if context is already lost
        }
        if (canvasEl.parentNode) {
          canvasEl.parentNode.removeChild(canvasEl)
        }
      }

      contextLostHandler = (event: Event) => {
        event.preventDefault()
        switchToFallback()
      }
      canvasEl.addEventListener('webglcontextlost', contextLostHandler, false)

      let activeLogoPx = currentLogoPx
      let flightTarget: LogoFlightTarget | null = null

      resizeHandler = () => {
        if (disposed || finished) return
        const w = window.innerWidth
        const h = window.innerHeight
        camera.aspect = w / h
        camera.updateProjectionMatrix()
        renderer.setSize(w, h, false)
        activeLogoPx = computeLogoSizePx(w, h)
        setLogoPx(activeLogoPx)
        flightTarget = null
      }
      window.addEventListener('resize', resizeHandler, { passive: true })

      // Loading succeeded within 3s: clear load timeout and start animation
      window.clearTimeout(loadTimeoutId)
      markIntroSeenThisSession()
      setPhase('playing')

      const startTime = performance.now()
      const initTiltXRad = THREE.MathUtils.degToRad(11)
      const initTiltYRad = THREE.MathUtils.degToRad(-14)

      // Watchdog guarantees removal even if rAF is throttled in a background tab
      watchdogId = window.setTimeout(() => {
        dropToHomepage()
      }, TOTAL_ANIMATION_MS + WATCHDOG_BUFFER_MS)

      const animate = (now: number) => {
        if (cancelled || finished || disposed) return

        const elapsed = now - startTime
        const overlay = overlayRef.current
        const bg = bgRef.current
        const logoWrap = logoWrapRef.current

        // Phase 2: Particles glide in slowly & smoothly from 3D depth (0ms -> 1480ms)
        const assemblyActive = elapsed <= 1850
        if (assemblyActive) {
          for (let i = 0; i < count; i++) {
            const delay = delays[i]
            const duration = 1480 - delay
            const localT = clamp01((elapsed - delay) / duration)
            const eased = easeOutQuart(localT)
            const arc = Math.sin(localT * Math.PI)

            const i3 = i * 3
            const i2 = i * 2
            positions[i3] =
              startPositions[i3] +
              (targetPositions[i3] - startPositions[i3]) * eased +
              swirls[i2] * arc * (1 - localT)
            positions[i3 + 1] =
              startPositions[i3 + 1] +
              (targetPositions[i3 + 1] - startPositions[i3 + 1]) * eased +
              swirls[i2 + 1] * arc * (1 - localT)
            positions[i3 + 2] =
              startPositions[i3 + 2] +
              (targetPositions[i3 + 2] - startPositions[i3 + 2]) * eased
          }
          positionAttr.needsUpdate = true
        }

        // Subtle 3D tilt settling smoothly flat by 1900ms (mirrored in CSS for the sharp logo)
        const tiltProgress = easeOutCubic(clamp01((elapsed - 750) / 1150))
        const rotX = initTiltXRad * (1 - tiltProgress)
        const rotY = initTiltYRad * (1 - tiltProgress)
        points.rotation.x = rotX
        points.rotation.y = rotY

        // Fade particles out smoothly as the sharp logo fades in (1250ms -> 1780ms)
        const particleFadeOut = easeInOutCubic(clamp01((elapsed - 1250) / 530))
        material.opacity = 1 - particleFadeOut

        // Phase 4: Sharp logo fades in gently with synced 3D tilt (1220ms -> 1800ms)
        const logoFadeIn = easeOutCubic(clamp01((elapsed - 1220) / 580))

        // Phase 5: White backdrop clears while sharp logo glides smoothly into the Navbar logo
        const flightT = easeInOutQuart(
          clamp01((elapsed - FLIGHT_START_MS) / FLIGHT_DURATION_MS)
        )
        const bgFadeT = easeInOutCubic(
          clamp01((elapsed - FLIGHT_START_MS) / (FLIGHT_DURATION_MS * 0.86))
        )
        const handoffFadeT = easeInOutCubic(
          clamp01((elapsed - HANDOFF_START_MS) / HANDOFF_DURATION_MS)
        )

        if (elapsed >= FLIGHT_START_MS && !flightTarget) {
          flightTarget = measureNavbarLogoTarget(overlay, activeLogoPx)
        }

        if (logoWrap) {
          const rotXDeg = THREE.MathUtils.radToDeg(rotX)
          const rotYDeg = THREE.MathUtils.radToDeg(rotY)

          if (elapsed >= FLIGHT_START_MS && flightTarget) {
            const tx = flightTarget.dx * flightT
            const ty = flightTarget.dy * flightT
            const scale = 1 + (flightTarget.scale - 1) * flightT
            logoWrap.style.opacity = String(1 - handoffFadeT)
            logoWrap.style.transform = `translate3d(${tx.toFixed(2)}px, ${ty.toFixed(2)}px, 0) scale(${scale.toFixed(4)})`
          } else {
            const scale = 0.985 + logoFadeIn * 0.015 + flightT * 0.065
            logoWrap.style.opacity = String(logoFadeIn * (1 - handoffFadeT))
            logoWrap.style.transform = `translate3d(0, 0, 0) perspective(900px) rotateX(${rotXDeg.toFixed(2)}deg) rotateY(${rotYDeg.toFixed(2)}deg) scale(${scale.toFixed(4)})`
          }
        }

        if (bg) {
          bg.style.opacity = String(1 - bgFadeT)
        }

        if (overlay) {
          overlay.style.pointerEvents = elapsed >= FLIGHT_START_MS ? 'none' : 'auto'
        }

        // Render Three.js only while particles are still visible
        if (material.opacity > 0.005) {
          renderer.render(scene, camera)
        } else if (canvasEl.style.visibility !== 'hidden') {
          canvasEl.style.visibility = 'hidden'
        }

        if (elapsed >= TOTAL_ANIMATION_MS) {
          dropToHomepage()
          return
        }

        rafId = requestAnimationFrame(animate)
      }

      // Draw initial frame synchronously before transitioning overlay state
      renderer.render(scene, camera)
      rafId = requestAnimationFrame(animate)
    }

    run().catch(() => {
      switchToFallback()
    })

    return () => {
      cancelled = true
      window.clearTimeout(loadTimeoutId)
      window.clearTimeout(watchdogId)
      cleanupThree()
      releaseScrollLock()
    }
    // Run once for the initial 'loading' phase; transitions are managed inside callbacks
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  if (phase === 'done') return null

  return (
    <div
      ref={overlayRef}
      aria-hidden="true"
      className="fixed inset-0 z-[99999] flex items-center justify-center overflow-hidden select-none"
    >
      {/* White backdrop fades separately so the flying logo stays crisp above the page */}
      <div
        ref={bgRef}
        className="absolute inset-0 bg-white pointer-events-none will-change-[opacity]"
        style={{ opacity: 1 }}
      />

      {/* Three.js particle canvas layer */}
      <div
        ref={canvasHostRef}
        className="absolute inset-0 pointer-events-none"
      />

      {/* Sharp logo fade-in layer with synced 3D tilt, flying directly into the Navbar logo */}
      <div
        ref={logoWrapRef}
        className="relative z-10 pointer-events-none will-change-[transform,opacity]"
        style={{
          width: `${logoPx}px`,
          height: `${logoPx}px`,
          opacity: 0,
          transform: 'translate3d(0, 0, 0) perspective(900px) rotateX(11deg) rotateY(-14deg) scale(0.985)',
          transformStyle: 'preserve-3d',
        }}
      >
        <Image
          src={LOGO_SRC}
          alt=""
          width={logoPx}
          height={logoPx}
          priority
          unoptimized
          draggable={false}
          className="w-full h-full object-contain select-none"
        />
      </div>
    </div>
  )
}

export function HomeIntroAnimation() {
  const isClient = useSyncExternalStore(
    emptySubscribe,
    () => true,
    () => false
  )

  if (!isClient) return null

  return <HomeIntroAnimationContent />
}

export default HomeIntroAnimation
