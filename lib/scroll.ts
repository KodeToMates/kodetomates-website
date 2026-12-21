import type Lenis from 'lenis'
import type { ScrollToOptions } from 'lenis'

type LenisWindow = Omit<Window, 'lenis'> & {
  lenis?: Lenis
}

export const LENIS_READY_EVENT = 'lenis:ready'

let scrollLockCount = 0
let savedBodyOverflow = ''
let addedStoppedClass = false

/**
 * Return the active global Lenis instance when running in the browser.
 */
export function getLenis(): Lenis | undefined {
  if (typeof window === 'undefined') return undefined
  const candidate = (window as unknown as LenisWindow).lenis
  if (candidate && typeof candidate.scrollTo === 'function') {
    return candidate
  }
  return undefined
}

/**
 * Subscribe to global Lenis scroll updates without importing GSAP into the root bundle.
 * Safely handles components that mount before SmoothScrollProvider finishes initializing.
 */
export function onLenisScroll(callback: (lenis: Lenis) => void): () => void {
  if (typeof window === 'undefined') return () => {}

  let unsubscribe: (() => void) | undefined
  let disposed = false

  const attach = (instance: Lenis) => {
    if (disposed || unsubscribe) return
    unsubscribe = instance.on('scroll', callback)
  }

  const existing = getLenis()
  if (existing) {
    attach(existing)
  } else {
    const handleReady = (event: Event) => {
      const detail = (event as CustomEvent<Lenis>).detail
      if (detail) {
        attach(detail)
        window.removeEventListener(LENIS_READY_EVENT, handleReady)
      }
    }
    window.addEventListener(LENIS_READY_EVENT, handleReady)

    return () => {
      disposed = true
      window.removeEventListener(LENIS_READY_EVENT, handleReady)
      unsubscribe?.()
    }
  }

  return () => {
    disposed = true
    unsubscribe?.()
  }
}

function prefersReducedMotion(): boolean {
  if (typeof window === 'undefined' || typeof window.matchMedia !== 'function') {
    return false
  }
  return window.matchMedia('(prefers-reduced-motion: reduce)').matches
}

/**
 * Smoothly scroll to a vertical offset, selector, or element via Lenis when available,
 * falling back to native window scrolling while honoring prefers-reduced-motion.
 */
export function smoothScrollTo(
  target: number | string | HTMLElement,
  options: Pick<ScrollToOptions, 'offset' | 'duration' | 'immediate' | 'force'> & {
    onComplete?: () => void
  } = {}
): void {
  if (typeof window === 'undefined') return

  const lenis = getLenis()
  if (lenis) {
    lenis.scrollTo(target, {
      offset: options.offset ?? 0,
      duration: options.duration,
      immediate: options.immediate,
      force: options.force,
      onComplete: options.onComplete ? () => options.onComplete?.() : undefined,
    })
    return
  }

  const behavior: ScrollBehavior =
    options.immediate || prefersReducedMotion() ? 'auto' : 'smooth'

  let top = 0
  if (typeof target === 'number') {
    top = target + (options.offset ?? 0)
  } else {
    const el =
      typeof target === 'string'
        ? document.querySelector<HTMLElement>(target)
        : target
    if (!el) return
    top = el.getBoundingClientRect().top + window.scrollY + (options.offset ?? 0)
  }

  window.scrollTo({ top: Math.max(0, top), behavior })
  options.onComplete?.()
}

/**
 * Reference-counted page scroll lock synchronized with Lenis.
 * Prevents overlapping modals/preloaders from prematurely unlocking scroll.
 */
export function lockPageScroll(): void {
  if (typeof document === 'undefined') return

  if (scrollLockCount === 0) {
    savedBodyOverflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    const lenis = getLenis()
    if (lenis) {
      lenis.stop()
      addedStoppedClass = false
    } else {
      document.documentElement.classList.add('lenis-stopped')
      addedStoppedClass = true
    }
  }

  scrollLockCount += 1
}

/**
 * Release one reference-counted page scroll lock and resume Lenis when zero remain.
 */
export function unlockPageScroll(): void {
  if (typeof document === 'undefined') return
  if (scrollLockCount === 0) return

  scrollLockCount -= 1

  if (scrollLockCount === 0) {
    document.body.style.overflow = savedBodyOverflow
    savedBodyOverflow = ''
    if (addedStoppedClass) {
      document.documentElement.classList.remove('lenis-stopped')
      addedStoppedClass = false
    }
    const lenis = getLenis()
    if (lenis) {
      lenis.start()
    } else {
      document.documentElement.classList.remove('lenis-stopped')
    }
  }
}

/**
 * Re-check whether Lenis initialized after a scroll lock was acquired, and sync its stopped state.
 */
export function syncLenisLockState(): void {
  const lenis = getLenis()
  if (!lenis) return
  if (scrollLockCount > 0) {
    lenis.stop()
    addedStoppedClass = false
  } else {
    lenis.start()
  }
}
