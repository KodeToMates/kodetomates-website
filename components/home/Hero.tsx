'use client'

import React, { useState, useEffect, useRef } from 'react'
import Link from 'next/link'
import { motion, AnimatePresence, useReducedMotion } from 'framer-motion'
import { HeroSparks } from './HeroSparks'
import { HeroGlitch } from './HeroGlitch'
import { ArrowUpRight } from 'lucide-react'

interface HeadingItem {
  lines: React.ReactNode[]
  imageSrc: string
  imageAlt: string
  objectPosition?: string
}

const HEADINGS: HeadingItem[] = [
  {
    lines: [
      'Product Engineering',
      <span key="s1" className="text-[#E4521B]">&amp; AI Solutions</span>,
      <>Built to Scale<span className="text-[#E4521B]">.</span></>,
    ],
    imageSrc: '/image-v2/home/hero-character-1.jpg',
    imageAlt: 'KodeToMates Male and Female Characters Collaborating on Product Engineering',
    objectPosition: 'object-[75%_center] sm:object-right',
  },
  {
    lines: [
      <>Intelligent Software<span className="text-[#E4521B]">.</span></>,
      <span key="s2" className="text-[#E4521B]">Autonomous Agents.</span>,
      <>Shipped Fast<span className="text-[#E4521B]">.</span></>,
    ],
    imageSrc: '/image-v2/home/hero-character-2.jpg',
    imageAlt: 'KodeToMates Characters Orchestrating Autonomous AI Agents',
    objectPosition: 'object-[75%_center] sm:object-right',
  },
  {
    lines: [
      'Architecting',
      <span key="s3" className="text-[#E4521B]">Digital Products</span>,
      <>That Perform<span className="text-[#E4521B]">.</span></>,
    ],
    imageSrc: '/image-v2/home/hero-character-3.jpg',
    imageAlt: 'KodeToMates Characters Launching Cloud & SaaS Products',
    objectPosition: 'object-[75%_center] sm:object-right',
  },
]

export function Hero() {
  const shouldReduceMotion = useReducedMotion()
  const [currentIndex, setCurrentIndex] = useState(0)
  const sectionRef = useRef<HTMLElement | null>(null)

  const handleMouseMove = (e: React.MouseEvent<HTMLElement>) => {
    if (shouldReduceMotion || !sectionRef.current) return
    const rect = sectionRef.current.getBoundingClientRect()
    const nx = (e.clientX - rect.left) / rect.width - 0.5
    const ny = (e.clientY - rect.top) / rect.height - 0.5
    sectionRef.current.style.setProperty('--hero-px', `${(-nx * 18).toFixed(1)}px`)
    sectionRef.current.style.setProperty('--hero-py', `${(-ny * 12).toFixed(1)}px`)
  }

  const handleMouseLeave = () => {
    if (!sectionRef.current) return
    sectionRef.current.style.setProperty('--hero-px', '0px')
    sectionRef.current.style.setProperty('--hero-py', '0px')
  }

  // Auto-advance heading slowly and smoothly every 5.5 seconds
  useEffect(() => {
    const timer = setInterval(() => {
      setCurrentIndex((prev) => (prev + 1) % HEADINGS.length)
    }, 5500)

    return () => clearInterval(timer)
  }, [])

  return (
    <section
      ref={sectionRef}
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
      className="relative w-full min-h-screen lg:h-screen lg:min-h-[100vh] flex flex-col justify-between overflow-hidden bg-[#0C0B0A] selection:bg-[#E4521B]/30 selection:text-white pt-24 sm:pt-28 lg:pt-32 pb-8 sm:pb-12"
    >
      {/* --- 1. FULL-WIDTH BACKGROUND PHOTOGRAPHY & CINEMATIC ATMOSPHERE --- */}
      <div className="absolute inset-0 z-0 pointer-events-none select-none">
        {/* Main Cinematic Image: Synchronized with heading with smooth Framer Motion zoom-out */}
        <HeroGlitch
          imageSrc={HEADINGS[currentIndex].imageSrc}
          imageAlt={HEADINGS[currentIndex].imageAlt}
          objectPosition={HEADINGS[currentIndex].objectPosition}
        />

        {/* Balanced contrast overlays: bottom vignette on mobile, left-to-right on desktop */}
        <div className="absolute inset-0 bg-gradient-to-t from-[#0C0B0A]/85 via-[#0C0B0A]/35 to-transparent sm:bg-gradient-to-r sm:from-[#0C0B0A]/85 sm:via-[#0C0B0A]/45 sm:to-transparent z-10 w-full sm:w-[70%] lg:w-[55%]" />

        {/* Bottom vignette ensuring tags and action buttons are crisp and legible */}
        <div className="absolute inset-x-0 bottom-0 h-52 bg-gradient-to-t from-[#0C0B0A]/70 via-[#0C0B0A]/35 to-transparent z-10" />

        {/* Subtle top veil behind floating navbar */}
        <div className="absolute inset-x-0 top-0 h-32 bg-gradient-to-b from-[#0C0B0A]/40 to-transparent z-10" />

        {/* Subtle warm ambient highlight echoing the brand coral */}
        <div className="absolute top-1/4 right-1/4 w-[450px] h-[450px] rounded-full bg-[#E4521B]/10 blur-[130px] pointer-events-none z-10" />

        {/* Ambient Warm Spark / Ember Particle Animation */}
        <HeroSparks className="opacity-80" />
      </div>

      {/* --- 2. INNER CONTENT WRAPPER (Full-width responsive alignment, no white outline) --- */}
      <div className="relative z-20 w-full max-w-[1536px] mx-auto px-6 sm:px-10 lg:px-16 xl:px-20 h-full flex flex-col justify-between flex-1">

        {/* --- MIDDLE: GIANT EDITORIAL HEADLINE WITH ULTRA-SMOOTH SLOW FRAMER MOTION TRANSITIONS --- */}
        <div className="my-auto py-6 sm:py-8 max-w-[960px] min-h-[220px] sm:min-h-[280px] lg:min-h-[340px] flex items-center relative overflow-hidden">
          <AnimatePresence mode="wait" initial={false}>
            <motion.h1
              key={currentIndex}
              initial={
                shouldReduceMotion
                  ? { opacity: 0 }
                  : { opacity: 0, y: 20, filter: 'blur(6px)' }
              }
              animate={{ opacity: 1, y: 0, filter: 'blur(0px)' }}
              exit={
                shouldReduceMotion
                  ? { opacity: 0 }
                  : { opacity: 0, y: -18, filter: 'blur(6px)' }
              }
              transition={{
                duration: 0.55,
                ease: [0.16, 1, 0.3, 1],
              }}
              className="w-full text-white font-sans font-bold text-[clamp(40px,5.8vw,92px)] leading-[1.14] tracking-[-0.03em] drop-shadow-[0_4px_24px_rgba(0,0,0,0.65)]"
            >
              {HEADINGS[currentIndex].lines.map((line, idx) => (
                <span key={idx} className="block text-white">
                  {line}
                </span>
              ))}
            </motion.h1>
          </AnimatePresence>
        </div>

        {/* --- BOTTOM ROW: LEFT TAGS & RIGHT DESCRIPTION + ACTIONS --- */}
        <div className="pt-4 flex flex-col lg:flex-row lg:items-end justify-between gap-8 sm:gap-10">

          {/* Bottom Left: Tag Pills (+ Learn, + Build, + Collaborate) with Infinite Fade Out */}
          <motion.div
            initial={shouldReduceMotion ? { opacity: 1 } : { opacity: 0, y: 16 }}
            animate={
              shouldReduceMotion
                ? { opacity: 1, y: 0 }
                : {
                  opacity: [1, 0.18, 1],
                  y: 0,
                }
            }
            transition={{
              y: { duration: 0.7, delay: 0.25, ease: [0.16, 1, 0.3, 1] },
              opacity: {
                duration: 2.6,
                repeat: Infinity,
                ease: 'easeInOut',
                delay: 0.6,
              },
            }}
            whileHover={{ opacity: 1 }}
            className="flex items-center flex-wrap gap-6 sm:gap-10 text-white/90 text-xs sm:text-[14px] font-sans font-medium drop-shadow-[0_2px_8px_rgba(0,0,0,0.7)]"
          >
            <div className="flex items-center gap-1.5 group cursor-default">
              <span className="text-[#E4521B] font-semibold text-sm">+</span>
              <span className="text-white/90 group-hover:text-white transition-colors">Learn</span>
            </div>
            <div className="flex items-center gap-1.5 group cursor-default">
              <span className="text-[#E4521B] font-semibold text-sm">+</span>
              <span className="text-white/90 group-hover:text-white transition-colors">Build</span>
            </div>
            <div className="flex items-center gap-1.5 group cursor-default">
              <span className="text-[#E4521B] font-semibold text-sm">+</span>
              <span className="text-white/90 group-hover:text-white transition-colors">Collaborate</span>
            </div>
          </motion.div>

          {/* Bottom Right: Description Copy + Dual Action Buttons */}
          <motion.div
            initial={shouldReduceMotion ? { opacity: 1 } : { opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7, delay: 0.35, ease: [0.16, 1, 0.3, 1] }}
            className="flex flex-col items-start lg:items-end text-left lg:text-right gap-4 sm:gap-5"
          >
            {/* Description Text */}
            <div className="text-white/85 text-xs sm:text-sm md:text-[14.5px] leading-relaxed font-sans max-w-[360px] drop-shadow-[0_2px_8px_rgba(0,0,0,0.7)]">
              <p className="font-semibold text-white">Open Source Software & Products</p>
              <p className="text-white/80">Full-Stack engineering & real-world projects for modern builders.</p>
            </div>

            {/* Action Buttons: Coral Primary ("View Projects ↗") & White Secondary ("Reach Out ↗") */}
            <div className="flex items-center gap-3 pt-1">
              <Link
                href="/projects"
                className="group inline-flex items-center justify-center gap-2 px-6 sm:px-7 py-3 sm:py-3.5 rounded-full bg-[#E4521B] hover:bg-[#CC420F] text-white font-sans font-semibold text-xs sm:text-[14px] transition-all duration-300 shadow-[0_8px_20px_rgba(228,82,27,0.32)] hover:shadow-[0_12px_28px_rgba(228,82,27,0.45)] hover:scale-[1.02] active:scale-[0.98]"
              >
                <span>View Projects</span>
                <ArrowUpRight className="w-3.5 h-3.5 sm:w-4 sm:h-4 transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
              </Link>

              <Link
                href="/contact"
                className="group inline-flex items-center justify-center gap-2 px-6 sm:px-7 py-3 sm:py-3.5 rounded-full bg-white hover:bg-[#F2EFEA] text-[#141210] font-sans font-semibold text-xs sm:text-[14px] transition-all duration-300 shadow-sm hover:scale-[1.02] active:scale-[0.98]"
              >
                <span>Reach Out</span>
                <ArrowUpRight className="w-3.5 h-3.5 sm:w-4 sm:h-4 transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
              </Link>
            </div>
          </motion.div>

        </div>

      </div>
    </section>
  )
}
