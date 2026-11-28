'use client'

import React from 'react'
import Image from 'next/image'
import { motion, useReducedMotion } from 'framer-motion'
import { ArrowUpRight, BarChart3, Database, Phone, Workflow } from 'lucide-react'

const DATALIVE_WEBSITE_URL = 'https://dd-front-end.vercel.app/'
const DATALIVE_PHONE_DISPLAY = '+91 63817 71021'
const DATALIVE_PHONE_HREF = 'tel:+916381771021'

const BI_HIGHLIGHTS = [
  { label: 'Live Power BI & DAX', icon: BarChart3 },
  { label: 'Automated Daily MIS', icon: Workflow },
  { label: 'SQL & Tally / ERP ETL', icon: Database },
] as const

/**
 * Home page cross-promotion section introducing DataLive Intelligence for
 * Power BI dashboards, automated MIS reporting, and BI consulting.
 */
export function DataLivePartnerSection() {
  const shouldReduceMotion = useReducedMotion()

  return (
    <section
      id="powerbi-partner"
      aria-labelledby="powerbi-partner-heading"
      className="relative z-10 w-full bg-[#FAF8F5] py-16 sm:py-20 lg:py-24 px-4 sm:px-6 lg:px-8 border-y border-[#E8E2D9] selection:bg-[#E4521B]/20 selection:text-[#E4521B]"
    >
      <motion.div
        initial={shouldReduceMotion ? { opacity: 1 } : { opacity: 0, y: 24 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, margin: '-60px' }}
        transition={{ duration: 0.65, ease: [0.16, 1, 0.3, 1] }}
        className="max-w-[1320px] mx-auto rounded-[28px] sm:rounded-[36px] bg-white border border-[#E8E2D9] p-6 sm:p-10 lg:p-14 shadow-[0_16px_48px_rgba(22,20,19,0.05)]"
      >
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-center">
          {/* Left Column: Context & Action Buttons */}
          <div className="lg:col-span-6 flex flex-col items-start text-left">
            <span className="font-sans font-semibold text-xs sm:text-[13px] tracking-wider uppercase text-[#E4521B] mb-3">
              BI &amp; Analytics Partner
            </span>

            <h2
              id="powerbi-partner-heading"
              className="font-sans font-bold tracking-[-0.03em] text-[#161413] text-3xl sm:text-4xl lg:text-[42px] leading-[1.12]"
            >
              Want to build{' '}
              <span className="text-[#E4521B]">Power BI dashboards</span> &amp;
              automated MIS reporting?
            </h2>

            <p className="mt-4 font-sans text-[14.5px] sm:text-base text-[#6B645E] leading-relaxed max-w-xl">
              Turn scattered spreadsheets, Tally ledgers, and ERP exports into
              real-time executive Power BI dashboards, automated SQL pipelines,
              and scheduled daily MIS engineered by our business intelligence
              partner, <strong className="font-semibold text-[#161413]">DataLive Intelligence</strong>.
            </p>

            {/* Capability Highlights */}
            <div className="mt-6 flex flex-wrap gap-2.5">
              {BI_HIGHLIGHTS.map((item) => {
                const Icon = item.icon
                return (
                  <span
                    key={item.label}
                    className="inline-flex items-center gap-2 px-3.5 py-2 rounded-full bg-[#FAF8F5] border border-[#E8E2D9] font-sans font-medium text-xs sm:text-[13px] text-[#161413]"
                  >
                    <Icon className="w-3.5 h-3.5 text-[#E4521B] shrink-0" aria-hidden="true" />
                    <span>{item.label}</span>
                  </span>
                )
              })}
            </div>

            {/* Dual CTA Row */}
            <div className="mt-8 flex flex-col sm:flex-row sm:flex-wrap items-stretch sm:items-center gap-3.5 w-full sm:w-auto">
              <a
                href={DATALIVE_WEBSITE_URL}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center justify-center gap-2 rounded-full bg-[#E4521B] hover:bg-[#CC420F] px-6 py-3.5 font-sans font-semibold text-sm text-white shadow-[0_8px_22px_rgba(228,82,27,0.3)] hover:-translate-y-0.5 transition-all"
              >
                <span>Visit DataLive Website</span>
                <ArrowUpRight className="w-4 h-4 shrink-0" aria-hidden="true" />
              </a>

              <a
                href={DATALIVE_PHONE_HREF}
                className="inline-flex items-center justify-center gap-2 rounded-full bg-white hover:bg-[#FAF8F5] border border-[#E8E2D9] hover:border-[#E4521B] px-6 py-3.5 font-sans font-semibold text-sm text-[#161413] transition-all"
              >
                <Phone className="w-4 h-4 text-[#E4521B] shrink-0" aria-hidden="true" />
                <span>Call {DATALIVE_PHONE_DISPLAY}</span>
              </a>
            </div>

            <p className="mt-3.5 font-sans text-xs text-[#6B645E]">
              Direct BI consultation line: {DATALIVE_PHONE_DISPLAY} &middot; Mon&ndash;Sat, 9 AM &ndash; 7 PM IST
            </p>
          </div>

          {/* Right Column: Existing Analytics Visual */}
          <div className="lg:col-span-6 w-full">
            <div className="relative aspect-[16/10] w-full rounded-[24px] sm:rounded-[28px] overflow-hidden border border-[#E8E2D9] bg-[#0C0B0A] shadow-[0_18px_50px_rgba(22,20,19,0.12)]">
              <Image
                src="/images/clients/datalive-preview.jpg"
                alt="Real-time Power BI dashboards and business intelligence workstation by DataLive Intelligence"
                fill
                sizes="(max-width: 1024px) 100vw, 50vw"
                className="object-cover"
              />
              <div
                aria-hidden="true"
                className="absolute inset-0 bg-gradient-to-t from-black/55 via-transparent to-transparent pointer-events-none"
              />

              {/* Floating Partner Identity Badge */}
              <div className="absolute bottom-4 left-4 right-4 sm:right-auto flex items-center gap-3 rounded-2xl bg-[#12111A]/85 backdrop-blur-md border border-white/15 px-3.5 py-2.5 shadow-lg">
                <div className="w-8 h-8 rounded-xl bg-white/95 flex items-center justify-center p-1 shrink-0">
                  <Image
                    src="/images/clients/datalive-intelligence.png"
                    alt="DataLive Intelligence logo"
                    width={24}
                    height={24}
                    className="object-contain"
                  />
                </div>
                <div className="min-w-0">
                  <div className="font-sans font-bold text-xs sm:text-[13px] text-white tracking-[-0.01em] truncate">
                    DataLive Intelligence
                  </div>
                  <div className="font-sans text-[11px] text-[#D4CDC6] truncate">
                    Power BI &middot; SQL &middot; Automated MIS
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </motion.div>
    </section>
  )
}

export default DataLivePartnerSection
