'use client'

import React, { useEffect, useRef } from 'react'
import { usePathname } from 'next/navigation'
import Lenis from 'lenis'
import { LENIS_READY_EVENT, syncLenisLockState } from '@/lib/scroll'

const DEFAULT_ANCHOR_OFFSET = -96

function getAnchorOffset(el: HTMLElement): number {
  const scrollMargin = Number.parseFloat(window.getComputedStyle(el).scrollMarginTop)
  if (Number.isFinite(scrollMargin) && scrollMargin > 0) {
    return -scrollMargin
  }
  return DEFAULT_ANCHOR_OFFSET
}

export function SmoothScrollProvider({ children }: { children: React.ReactNode }) {
  const pathname = usePathname()
  const lenisRef = useRef<Lenis | null>(null)

  useEffect(() => {
    const lenis = new Lenis({
      duration: 1.1,
      easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
      orientation: 'vertical',
      gestureOrientation: 'vertical',
      smoothWheel: true,
      wheelMultiplier: 0.9,
      touchMultiplier: 1.5,
      allowNestedScroll: true,
      stopInertiaOnNavigate: true,
      respectReducedMotion: true,
    })

    lenisRef.current = lenis
    ;(window as unknown as { lenis?: Lenis }).lenis = lenis
    syncLenisLockState()
    window.dispatchEvent(new CustomEvent(LENIS_READY_EVENT, { detail: lenis }))

    // Handle plain same-page hash links without conflicting with custom onClick handlers
    const handleAnchorClick = (event: MouseEvent) => {
      if (
        event.defaultPrevented ||
        event.button !== 0 ||
        event.metaKey ||
        event.ctrlKey ||
        event.shiftKey ||
        event.altKey
      ) {
        return
      }

      const targetNode = event.target as HTMLElement | null
      const anchor = targetNode?.closest('a[href]') as HTMLAnchorElement | null
      if (!anchor || anchor.target === '_blank' || anchor.hasAttribute('download')) {
        return
      }

      let url: URL
      try {
        url = new URL(anchor.href, window.location.href)
      } catch {
        return
      }

      if (
        url.origin !== window.location.origin ||
        url.pathname !== window.location.pathname ||
        url.hash.length <= 1
      ) {
        return
      }

      const decodedId = decodeURIComponent(url.hash.slice(1))
      if (decodedId === 'top') {
        event.preventDefault()
        lenis.scrollTo(0, { duration: 1.0 })
        try {
          window.history.pushState(null, '', '#top')
        } catch {
          // ignore
        }
        return
      }

      const targetEl = document.getElementById(decodedId)
      if (!targetEl) return

      event.preventDefault()
      lenis.scrollTo(targetEl, {
        offset: getAnchorOffset(targetEl),
        duration: 1.0,
      })
      try {
        window.history.pushState(null, '', `#${encodeURIComponent(decodedId)}`)
      } catch {
        // ignore
      }
    }

    document.addEventListener('click', handleAnchorClick)

    let rafId: number
    const raf = (time: number) => {
      lenis.raf(time)
      rafId = requestAnimationFrame(raf)
    }
    rafId = requestAnimationFrame(raf)

    return () => {
      cancelAnimationFrame(rafId)
      document.removeEventListener('click', handleAnchorClick)
      lenis.destroy()
      lenisRef.current = null
      delete (window as unknown as { lenis?: Lenis }).lenis
    }
  }, [])

  // Reset scroll to top (or jump to hash target) on route change
  useEffect(() => {
    if (typeof window === 'undefined') return

    const lenis = lenisRef.current
    const hash = window.location.hash

    if (hash.length > 1) {
      const rafId = requestAnimationFrame(() => {
        const decodedId = decodeURIComponent(hash.slice(1))
        if (decodedId === 'top') {
          lenis?.scrollTo(0, { immediate: true, force: true })
          window.scrollTo(0, 0)
          return
        }
        const targetEl = document.getElementById(decodedId)
        if (!targetEl) return
        if (lenis) {
          lenis.scrollTo(targetEl, {
            offset: getAnchorOffset(targetEl),
            immediate: true,
            force: true,
          })
        } else {
          targetEl.scrollIntoView()
        }
      })
      return () => cancelAnimationFrame(rafId)
    }

    if (lenis) {
      lenis.scrollTo(0, { immediate: true, force: true })
    }
    window.scrollTo(0, 0)
  }, [pathname])

  return <>{children}</>
}
