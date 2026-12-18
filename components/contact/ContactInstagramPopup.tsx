'use client'

import React, { useEffect, useState } from 'react'
import { motion, AnimatePresence, useReducedMotion } from 'framer-motion'
import { X, ArrowUpRight, MessageCircle } from 'lucide-react'
import { siteConfig } from '@/config/site'

const SESSION_STORAGE_KEY = 'ktm_contact_insta_popup_seen'

export function ContactInstagramPopup() {
  const [isOpen, setIsOpen] = useState(false)
  const shouldReduceMotion = useReducedMotion()

  useEffect(() => {
    try {
      const alreadySeen = sessionStorage.getItem(SESSION_STORAGE_KEY)
      if (alreadySeen) return

      const timer = setTimeout(() => {
        setIsOpen(true)
        sessionStorage.setItem(SESSION_STORAGE_KEY, '1')
      }, 600)

      return () => clearTimeout(timer)
    } catch {
      // Ignore sessionStorage access errors in restricted environments
    }
  }, [])

  const handleClose = () => {
    try {
      sessionStorage.setItem(SESSION_STORAGE_KEY, '1')
    } catch {
      // Ignore sessionStorage errors
    }
    setIsOpen(false)
  }

  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          role="dialog"
          aria-modal="false"
          aria-label="Message KodeToMates on Instagram"
          initial={shouldReduceMotion ? { opacity: 0 } : { opacity: 0, y: 24, scale: 0.95 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          exit={shouldReduceMotion ? { opacity: 0 } : { opacity: 0, y: 16, scale: 0.95 }}
          transition={{ duration: 0.35, ease: [0.16, 1, 0.3, 1] }}
          className="fixed bottom-5 right-5 sm:bottom-7 sm:right-7 z-50 w-[calc(100vw-2.5rem)] max-w-sm rounded-3xl bg-white/80 backdrop-blur-2xl border border-white/75 shadow-[0_24px_60px_rgba(22,20,19,0.16),inset_0_1px_0_rgba(255,255,255,0.9)] p-5 overflow-hidden"
        >
          {/* Subtle top brand gradient sheen */}
          <div className="pointer-events-none absolute inset-x-0 top-0 h-1 bg-gradient-to-r from-[#FF914D] via-[#E4521B] to-[#AB003E]" />

          {/* Close X Button */}
          <button
            type="button"
            onClick={handleClose}
            aria-label="Close Instagram message popup"
            className="absolute top-3.5 right-3.5 w-8 h-8 rounded-full bg-[#FAF8F5] hover:bg-[#FFF0E8] border border-[#EBE6DC] text-[#6B645E] hover:text-[#161413] flex items-center justify-center transition-colors cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>

          <div className="flex items-start gap-3.5 pr-7">
            <div className="w-11 h-11 rounded-2xl bg-gradient-to-br from-[#FF914D] via-[#E4521B] to-[#AB003E] text-white flex items-center justify-center shrink-0 shadow-[0_8px_20px_rgba(228,82,27,0.3)]">
              <svg
                className="w-5 h-5"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
                aria-hidden="true"
              >
                <rect width="20" height="20" x="2" y="2" rx="5" ry="5" />
                <path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z" />
                <line x1="17.5" x2="17.51" y1="6.5" y2="6.5" />
              </svg>
            </div>

            <div className="space-y-1">
              <span className="font-sans font-semibold text-[11px] tracking-wider uppercase text-[#E4521B] block">
                Quick DM
              </span>
              <h3 className="font-sans font-bold tracking-[-0.02em] text-base text-[#161413] leading-snug">
                Prefer Instagram? Message us directly!
              </h3>
              <p className="font-sans text-xs text-[#6B645E] leading-relaxed">
                Slide into <span className="font-semibold text-[#161413]">@{siteConfig.links.instagramHandle}</span> for fast replies on ideas or quick hellos.
              </p>
            </div>
          </div>

          <div className="mt-4 flex items-center gap-2.5">
            <a
              href={siteConfig.links.instagramDm}
              target="_blank"
              rel="noopener noreferrer"
              onClick={handleClose}
              className="flex-1 inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-full bg-gradient-to-r from-[#FF914D] via-[#E4521B] to-[#AB003E] text-white font-sans font-semibold text-xs sm:text-[13px] shadow-[0_8px_20px_rgba(228,82,27,0.25)] hover:opacity-95 transition-opacity"
            >
              <MessageCircle className="w-3.5 h-3.5" />
              <span>DM @kodetomates</span>
              <ArrowUpRight className="w-3.5 h-3.5" />
            </a>

            <button
              type="button"
              onClick={handleClose}
              className="px-3.5 py-2.5 rounded-full bg-[#FAF8F5] hover:bg-[#F1ECE4] border border-[#EBE6DC] text-[#6B645E] font-sans font-semibold text-xs transition-colors cursor-pointer"
            >
              Dismiss
            </button>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  )
}
