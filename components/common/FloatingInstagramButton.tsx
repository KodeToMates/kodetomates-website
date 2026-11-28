'use client'

import React from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { siteConfig } from '@/config/site'

interface FloatingInstagramButtonProps {
  href?: string
  handle?: string
  label?: string
  isVisible?: boolean
}

/**
 * Floating circular Instagram Direct Message trigger stacked directly above the
 * bottom-right Kizhi AI chat trigger, hiding cleanly while the chat window is open.
 */
export function FloatingInstagramButton({
  href = siteConfig.links.instagramDm,
  handle = siteConfig.links.instagramHandle,
  label = 'DM us on Instagram',
  isVisible = true,
}: FloatingInstagramButtonProps) {
  return (
    <AnimatePresence>
      {isVisible && (
        <motion.a
          key="floating-instagram-dm"
          href={href}
          target="_blank"
          rel="noopener noreferrer"
          aria-label={`${label} (@${handle})`}
          initial={{ opacity: 0, scale: 0.85, y: 12 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.85, y: 12 }}
          whileHover={{ scale: 1.06, y: -2 }}
          whileTap={{ scale: 0.95 }}
          transition={{ duration: 0.22, ease: 'easeOut' }}
          className="group fixed bottom-20 right-5 sm:bottom-22 sm:right-7 z-40 flex items-center justify-center w-13 h-13 sm:w-14 sm:h-14 rounded-full cursor-pointer select-none focus:outline-none focus-visible:ring-2 focus-visible:ring-[#E4521B] focus-visible:ring-offset-2 shadow-[0_8px_24px_rgba(214,36,159,0.38),0_2px_8px_rgba(0,0,0,0.12)] hover:shadow-[0_12px_32px_rgba(214,36,159,0.55),0_4px_14px_rgba(0,0,0,0.16)] transition-shadow duration-300"
          style={{
            background:
              'radial-gradient(circle at 30% 107%, #fdf497 0%, #fdf497 5%, #fd5949 45%, #d6249f 60%, #285AEB 90%)',
          }}
        >
          {/* Subtle ambient glow halo matching floating launcher aesthetic */}
          <span
            aria-hidden="true"
            className="absolute -inset-1 rounded-full opacity-25 blur-md group-hover:opacity-45 transition-opacity duration-300 -z-10 pointer-events-none"
            style={{
              background: 'linear-gradient(135deg, #fd5949 0%, #d6249f 55%, #285AEB 100%)',
            }}
          />

          {/* Instagram Logo Glyph */}
          <svg
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2.1"
            strokeLinecap="round"
            strokeLinejoin="round"
            className="w-6 h-6 sm:w-7 sm:h-7 text-white relative z-10 transition-transform duration-300 group-hover:scale-105"
            aria-hidden="true"
          >
            <rect width="18" height="18" x="3" y="3" rx="5" ry="5" />
            <circle cx="12" cy="12" r="4" />
            <circle cx="17.5" cy="6.5" r="1.15" fill="currentColor" stroke="none" />
          </svg>

          {/* Desktop Hover Tooltip (opens to the left of the right-aligned button) */}
          <span
            aria-hidden="true"
            className="hidden sm:flex items-center gap-1.5 absolute right-full mr-3 top-1/2 -translate-y-1/2 px-3.5 py-1.5 rounded-xl bg-[#141210] text-white border border-white/10 shadow-[0_8px_24px_rgba(0,0,0,0.22)] font-sans font-semibold text-[12.5px] tracking-[-0.01em] whitespace-nowrap opacity-0 translate-x-1.5 group-hover:opacity-100 group-hover:translate-x-0 group-focus-visible:opacity-100 group-focus-visible:translate-x-0 transition-all duration-200 pointer-events-none"
          >
            <span>{label}</span>
            <span className="text-[#FF914D]">@{handle}</span>
          </span>
        </motion.a>
      )}
    </AnimatePresence>
  )
}

export default FloatingInstagramButton
