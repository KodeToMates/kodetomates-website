'use client';

import React from 'react';
import { motion, AnimatePresence, useReducedMotion } from 'framer-motion';
import { X } from 'lucide-react';

interface KizhiChatTriggerProps {
  isOpen: boolean;
  onToggle: () => void;
  hasUnread?: boolean;
}

export function KizhiChatTrigger({
  isOpen,
  onToggle,
  hasUnread = false,
}: KizhiChatTriggerProps) {
  const shouldReduceMotion = useReducedMotion();

  return (
    <motion.button
      type="button"
      onClick={onToggle}
      aria-label={isOpen ? 'Close chat with Kizhi AI' : 'Open chat with Kizhi AI'}
      aria-expanded={isOpen}
      layout
      initial={shouldReduceMotion ? { opacity: 1 } : { opacity: 0, scale: 0.85, y: 20 }}
      animate={{ opacity: 1, scale: 1, y: 0 }}
      whileHover={shouldReduceMotion ? undefined : { scale: 1.03, y: -2 }}
      whileTap={shouldReduceMotion ? undefined : { scale: 0.96 }}
      transition={{
        layout: { type: 'spring', stiffness: 420, damping: 32 },
        default: { type: 'spring', stiffness: 360, damping: 28 },
      }}
      className={`group fixed bottom-5 right-5 sm:bottom-7 sm:right-7 z-50 h-12 sm:h-[52px] rounded-full cursor-pointer select-none focus:outline-none focus-visible:ring-2 focus-visible:ring-[#E4521B] focus-visible:ring-offset-2 overflow-hidden flex items-center ${
        isOpen
          ? 'bg-[#141210] text-white border border-white/15 pl-4 pr-3.5 shadow-[0_14px_34px_rgba(0,0,0,0.38)]'
          : 'bg-[#141210] hover:bg-[#1C1815] text-white border border-[#E4521B]/35 pl-2 pr-4 sm:pr-5 shadow-[0_12px_32px_rgba(20,18,16,0.38),0_0_24px_rgba(228,82,27,0.28)] hover:shadow-[0_16px_40px_rgba(20,18,16,0.45),0_0_32px_rgba(228,82,27,0.42)]'
      }`}
    >
      {/* Subtle diagonal shimmer sweep on hover */}
      {!isOpen && !shouldReduceMotion && (
        <span
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 -translate-x-full group-hover:translate-x-full transition-transform duration-700 ease-out bg-gradient-to-r from-transparent via-white/12 to-transparent"
        />
      )}

      <AnimatePresence mode="wait" initial={false}>
        {isOpen ? (
          <motion.span
            key="trigger-close"
            initial={shouldReduceMotion ? { opacity: 1 } : { opacity: 0, rotate: -15, scale: 0.9 }}
            animate={{ opacity: 1, rotate: 0, scale: 1 }}
            exit={shouldReduceMotion ? { opacity: 0 } : { opacity: 0, rotate: 15, scale: 0.9 }}
            transition={{ duration: 0.18, ease: [0.16, 1, 0.3, 1] }}
            className="relative z-10 flex items-center gap-2 font-sans font-semibold text-[13px] sm:text-[13.5px] tracking-[-0.01em]"
          >
            <span>Close</span>
            <span className="w-6 h-6 rounded-full bg-white/12 flex items-center justify-center group-hover:bg-[#E4521B] transition-colors duration-200">
              <X className="w-3.5 h-3.5" />
            </span>
          </motion.span>
        ) : (
          <motion.span
            key="trigger-open"
            initial={shouldReduceMotion ? { opacity: 1 } : { opacity: 0, x: -6, scale: 0.94 }}
            animate={{ opacity: 1, x: 0, scale: 1 }}
            exit={shouldReduceMotion ? { opacity: 0 } : { opacity: 0, x: 6, scale: 0.94 }}
            transition={{ duration: 0.2, ease: [0.16, 1, 0.3, 1] }}
            className="relative z-10 flex items-center gap-2.5"
          >
            {/* Brand Gradient Avatar Orb with subtle breathing ring */}
            <span className="relative flex items-center justify-center w-8 h-8 sm:w-9 sm:h-9 rounded-full bg-gradient-to-tr from-[#FF914D] via-[#E4521B] to-[#AB003E] shadow-[0_4px_14px_rgba(228,82,27,0.45)] shrink-0">
              {!shouldReduceMotion && (
                <span
                  aria-hidden="true"
                  className="absolute inset-0 rounded-full bg-[#E4521B]/50 animate-ping [animation-duration:2.8s]"
                />
              )}
              <motion.span
                role="img"
                aria-hidden="true"
                className="relative z-10 text-base sm:text-[17px] leading-none"
                animate={
                  shouldReduceMotion
                    ? undefined
                    : { rotate: [0, -8, 8, -4, 0] }
                }
                transition={{
                  duration: 2.2,
                  repeat: Infinity,
                  repeatDelay: 4.5,
                  ease: 'easeInOut',
                }}
              >
                🦜
              </motion.span>

              {/* Status or Unread Dot */}
              <span
                className={`absolute -bottom-0.5 -right-0.5 w-2.5 h-2.5 rounded-full border-[1.5px] border-[#141210] ${
                  hasUnread ? 'bg-[#FF914D] animate-pulse' : 'bg-emerald-400'
                }`}
              />
            </span>

            {/* Crisp Label */}
            <span className="flex items-center gap-1.5 font-sans font-semibold text-[13px] sm:text-[14px] tracking-[-0.015em] whitespace-nowrap">
              <span>Ask Kizhi</span>
              <span className="px-1.5 py-0.5 rounded-full bg-[#E4521B]/20 text-[#FF914D] text-[10px] font-bold tracking-wider uppercase leading-none">
                AI
              </span>
            </span>
          </motion.span>
        )}
      </AnimatePresence>
    </motion.button>
  );
}
