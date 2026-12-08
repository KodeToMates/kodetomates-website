'use client'

import React, {
  forwardRef,
  useCallback,
  useEffect,
  useImperativeHandle,
  useRef,
  useState,
} from 'react'
import Script from 'next/script'

export type TurnstileWidgetId = string

interface TurnstileRenderOptions {
  sitekey: string
  action?: string
  theme?: 'light' | 'dark' | 'auto'
  size?: 'normal' | 'compact' | 'flexible'
  callback?: (token: string) => void
  'expired-callback'?: () => void
  'error-callback'?: () => void
}

interface TurnstileApi {
  render: (container: HTMLElement, options: TurnstileRenderOptions) => TurnstileWidgetId
  reset: (widgetId?: TurnstileWidgetId) => void
  remove: (widgetId: TurnstileWidgetId) => void
}

declare global {
  interface Window {
    turnstile?: TurnstileApi
  }
}

export interface TurnstileWidgetHandle {
  reset: () => void
}

export interface TurnstileWidgetProps {
  action: string
  theme?: 'light' | 'dark' | 'auto'
  size?: 'normal' | 'compact' | 'flexible'
  onTokenChange: (token: string) => void
  onError?: () => void
  className?: string
}

const DEFAULT_TURNSTILE_SITE_KEY = '0x4AAAAAAGbIhNcmzsWgFZpv'
const TURNSTILE_SCRIPT_SRC = 'https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit'

/**
 * Reusable explicit-render Cloudflare Turnstile widget.
 * Supports lazy/modal mounts, retains its own widget ID, and resets single-use tokens cleanly.
 */
export const TurnstileWidget = forwardRef<TurnstileWidgetHandle, TurnstileWidgetProps>(
  function TurnstileWidget(
    {
      action,
      theme = 'auto',
      size = 'flexible',
      onTokenChange,
      onError,
      className = '',
    },
    ref
  ) {
    const containerRef = useRef<HTMLDivElement>(null)
    const widgetIdRef = useRef<TurnstileWidgetId | null>(null)
    const onTokenChangeRef = useRef(onTokenChange)
    const onErrorRef = useRef(onError)

    useEffect(() => {
      onTokenChangeRef.current = onTokenChange
      onErrorRef.current = onError
    }, [onTokenChange, onError])

    const siteKey =
      process.env.NEXT_PUBLIC_TURNSTILE_SITE_KEY?.trim() || DEFAULT_TURNSTILE_SITE_KEY

    const renderWidget = useCallback(() => {
      if (
        !containerRef.current ||
        widgetIdRef.current !== null ||
        typeof window === 'undefined' ||
        !window.turnstile ||
        !siteKey
      ) {
        return
      }

      widgetIdRef.current = window.turnstile.render(containerRef.current, {
        sitekey: siteKey,
        action,
        theme,
        size,
        callback: (token: string) => {
          onTokenChangeRef.current(token)
        },
        'expired-callback': () => {
          onTokenChangeRef.current('')
        },
        'error-callback': () => {
          onTokenChangeRef.current('')
          onErrorRef.current?.()
        },
      })
    }, [action, siteKey, size, theme])

    useImperativeHandle(
      ref,
      () => ({
        reset: () => {
          onTokenChangeRef.current('')
          if (widgetIdRef.current !== null && typeof window !== 'undefined' && window.turnstile) {
            window.turnstile.reset(widgetIdRef.current)
          }
        },
      }),
      []
    )

    useEffect(() => {
      renderWidget()

      let pollId: ReturnType<typeof setInterval> | null = null
      if (widgetIdRef.current === null) {
        pollId = setInterval(() => {
          if (typeof window !== 'undefined' && window.turnstile) {
            renderWidget()
            if (widgetIdRef.current !== null && pollId) {
              clearInterval(pollId)
              pollId = null
            }
          }
        }, 150)
      }

      return () => {
        if (pollId) {
          clearInterval(pollId)
        }
        if (widgetIdRef.current !== null && typeof window !== 'undefined' && window.turnstile) {
          window.turnstile.remove(widgetIdRef.current)
          widgetIdRef.current = null
        }
      }
    }, [renderWidget])

    return (
      <div className={`w-full overflow-x-auto ${className}`}>
        <Script
          id="cloudflare-turnstile-api"
          src={TURNSTILE_SCRIPT_SRC}
          strategy="afterInteractive"
          onReady={renderWidget}
        />
        <div ref={containerRef} className="min-h-[65px] w-full" />
      </div>
    )
  }
)

export default TurnstileWidget

/**
 * Manages Turnstile token state, ref, error clearing, and single-use widget reset for a form.
 */
export function useTurnstileField(onClearError?: () => void) {
  const widgetRef = useRef<TurnstileWidgetHandle>(null)
  const [token, setToken] = useState('')
  const onClearErrorRef = useRef(onClearError)

  useEffect(() => {
    onClearErrorRef.current = onClearError
  }, [onClearError])

  const handleTokenChange = useCallback((nextToken: string) => {
    setToken(nextToken)
    if (nextToken) {
      onClearErrorRef.current?.()
    }
  }, [])

  const reset = useCallback(() => {
    widgetRef.current?.reset()
    setToken('')
  }, [])

  return {
    widgetRef,
    token,
    handleTokenChange,
    reset,
  }
}
