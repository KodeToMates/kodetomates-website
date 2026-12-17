'use client'

import React from 'react'
import Image from 'next/image'
import { motion, AnimatePresence, useReducedMotion } from 'framer-motion'

export interface HeroGlitchProps {
  imageSrc: string
  imageAlt: string
  className?: string
  objectPosition?: string
}

export function HeroGlitch({
  imageSrc,
  imageAlt,
  className = '',
  objectPosition = 'object-[75%_center] sm:object-right',
}: HeroGlitchProps) {
  const shouldReduceMotion = useReducedMotion()

  return (
    <div className={`relative w-full h-full overflow-hidden ${className}`}>
      <style>{`
        /* Smooth Character Breathing Float */
        @keyframes hero-character-float {
          0%, 100% { transform: translate3d(0, 0px, 0) scale(1.02); }
          50% { transform: translate3d(0, -8px, 0) scale(1.038); }
        }

        /* Pulsing Coral Holographic Backlight */
        @keyframes hero-holo-pulse {
          0%, 100% { opacity: 0.18; transform: scale(1); }
          50% { opacity: 0.34; transform: scale(1.08); }
        }
      `}</style>

      {/* --- 1. BASE CINEMATIC CHARACTER SCENE WITH PARALLAX, FLOAT & CROSS-FADE --- */}
      <div
        className="absolute inset-0 w-full h-full overflow-hidden pointer-events-none"
        style={{
          transform: 'translate3d(var(--hero-px, 0px), var(--hero-py, 0px), 0)',
          transition: 'transform 0.28s cubic-bezier(0.16, 1, 0.3, 1)',
          willChange: 'transform',
        }}
      >
        <div
          className="absolute inset-0 w-full h-full"
          style={{
            animation: shouldReduceMotion
              ? 'none'
              : 'hero-character-float 7s ease-in-out infinite',
            willChange: 'transform',
          }}
        >
          <AnimatePresence initial={false} mode="sync">
            <motion.div
              key={imageSrc}
              initial={
                shouldReduceMotion
                  ? { opacity: 0 }
                  : { scale: 1.08, opacity: 0 }
              }
              animate={{
                scale: 1.02,
                opacity: 1,
                transition: {
                  scale: {
                    duration: 6,
                    ease: [0.16, 1, 0.3, 1],
                  },
                  opacity: {
                    duration: 1.2,
                    ease: 'easeInOut',
                  },
                },
              }}
              exit={{
                opacity: 0,
                transition: {
                  duration: 1.2,
                  ease: 'easeInOut',
                },
              }}
              className="absolute inset-0 w-full h-full"
              style={{ willChange: 'transform, opacity' }}
            >
              <Image
                src={imageSrc}
                alt={imageAlt}
                fill
                priority
                fetchPriority="high"
                sizes="100vw"
                className={`object-cover ${objectPosition} filter brightness-[0.94] contrast-[1.06]`}
              />
            </motion.div>
          </AnimatePresence>
        </div>
      </div>

      {/* Pulsing holographic coral glow behind right-side characters */}
      <div
        className="absolute top-[20%] right-[10%] w-[420px] h-[420px] rounded-full bg-[#E4521B]/20 blur-[120px] pointer-events-none z-[1]"
        style={{
          animation: shouldReduceMotion ? 'none' : 'hero-holo-pulse 4.5s ease-in-out infinite',
        }}
      />

      {/* Soft edge vignette */}
      <div
        className="absolute inset-0 pointer-events-none z-[2]"
        style={{
          background:
            'radial-gradient(ellipse at center, transparent 72%, rgba(0,0,0,0.35) 100%)',
        }}
      />
    </div>
  )
}

export default HeroGlitch
