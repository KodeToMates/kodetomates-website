import React from 'react'
import Link from 'next/link'
import { ArrowUpRight, Calendar, Mail, MapPin, ShieldCheck, FileText } from 'lucide-react'

export interface LegalBullet {
  label?: string
  text: string
}

export interface LegalSection {
  id: string
  title: string
  paragraphs: string[]
  bullets?: LegalBullet[]
  note?: string
}

export interface LegalPageLayoutProps {
  eyebrow: string
  titleStart: string
  titleAccent: string
  subtitle: string
  lastUpdated: string
  effectiveDate: string
  activeDoc: 'privacy' | 'terms'
  highlights: string[]
  sections: LegalSection[]
  contactEmail?: string
}

/**
 * Shared legal document layout for KodeToMates (/privacy and /terms).
 * Follows AGENTS.md typography strictly (font-sans Plus Jakarta Sans only).
 */
export function LegalPageLayout({
  eyebrow,
  titleStart,
  titleAccent,
  subtitle,
  lastUpdated,
  effectiveDate,
  activeDoc,
  highlights,
  sections,
  contactEmail = 'kodetomates@gmail.com',
}: LegalPageLayoutProps) {
  return (
    <div className="relative w-full min-h-screen bg-white selection:bg-[#E4521B]/20 selection:text-[#161413]">
      {/* 1. Editorial Header Band */}
      <header className="relative w-full bg-[#FAF8F5] border-b border-[#E8E2D9] pt-28 sm:pt-32 lg:pt-36 pb-12 sm:pb-16 px-4 sm:px-6 lg:px-8">
        <div className="max-w-[1200px] mx-auto">
          {/* Breadcrumb */}
          <nav aria-label="Breadcrumb" className="mb-4 flex items-center gap-2 font-sans text-xs font-medium text-[#6B645E]">
            <Link href="/" className="hover:text-[#E4521B] transition-colors">
              Home
            </Link>
            <span aria-hidden="true">/</span>
            <span className="text-[#161413] font-semibold">
              {activeDoc === 'privacy' ? 'Privacy Policy' : 'Terms of Service'}
            </span>
          </nav>

          {/* Eyebrow */}
          <span className="font-sans font-semibold text-xs sm:text-[13px] tracking-wider uppercase text-[#E4521B] block mb-3">
            {eyebrow}
          </span>

          {/* H1 */}
          <h1 className="font-sans font-bold tracking-[-0.03em] leading-[1.08] text-4xl sm:text-5xl lg:text-[54px] text-[#161413] max-w-3xl">
            {titleStart} <span className="text-[#E4521B]">{titleAccent}</span>
          </h1>

          {/* Subtitle */}
          <p className="mt-4 font-sans text-[15px] sm:text-base text-[#6B645E] leading-relaxed max-w-2xl">
            {subtitle}
          </p>

          {/* Metadata Pills + Quick Document Switcher */}
          <div className="mt-7 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
            <div className="flex flex-wrap items-center gap-2.5 font-sans text-xs text-[#554E48]">
              <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-white border border-[#E8E2D9] font-medium">
                <Calendar className="w-3.5 h-3.5 text-[#E4521B]" aria-hidden="true" />
                <span>Last Updated: {lastUpdated}</span>
              </span>
              <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-white border border-[#E8E2D9] font-medium">
                <span>Effective: {effectiveDate}</span>
              </span>
              <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-white border border-[#E8E2D9] font-medium">
                <MapPin className="w-3.5 h-3.5 text-[#E4521B]" aria-hidden="true" />
                <span>Tamil Nadu, India</span>
              </span>
            </div>

            <div className="inline-flex items-center p-1 rounded-full bg-white border border-[#E8E2D9] self-start sm:self-auto">
              <Link
                href="/privacy"
                className={`inline-flex items-center gap-1.5 px-4 py-1.5 rounded-full font-sans text-xs font-semibold transition-all ${
                  activeDoc === 'privacy'
                    ? 'bg-[#141210] text-white shadow-xs'
                    : 'text-[#6B645E] hover:text-[#161413]'
                }`}
              >
                <ShieldCheck className="w-3.5 h-3.5" aria-hidden="true" />
                <span>Privacy Policy</span>
              </Link>
              <Link
                href="/terms"
                className={`inline-flex items-center gap-1.5 px-4 py-1.5 rounded-full font-sans text-xs font-semibold transition-all ${
                  activeDoc === 'terms'
                    ? 'bg-[#141210] text-white shadow-xs'
                    : 'text-[#6B645E] hover:text-[#161413]'
                }`}
              >
                <FileText className="w-3.5 h-3.5" aria-hidden="true" />
                <span>Terms of Service</span>
              </Link>
            </div>
          </div>

          {/* Plain-English Key Takeaways Box */}
          {highlights.length > 0 && (
            <div className="mt-8 rounded-2xl bg-white border border-[#E8E2D9] p-5 sm:p-6 shadow-[0_6px_24px_rgba(22,20,19,0.03)]">
              <div className="font-sans font-bold text-xs uppercase tracking-wider text-[#E4521B] mb-3">
                At a Glance
              </div>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-3 sm:gap-5">
                {highlights.map((item) => (
                  <div key={item} className="flex items-start gap-2.5 font-sans text-[13.5px] text-[#554E48] leading-relaxed">
                    <span className="mt-1.5 w-1.5 h-1.5 rounded-full bg-[#E4521B] shrink-0" aria-hidden="true" />
                    <span>{item}</span>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </header>

      {/* 2. Main 2-Column Reading Grid */}
      <div className="max-w-[1200px] mx-auto px-4 sm:px-6 lg:px-8 py-12 sm:py-16 lg:py-20">
        {/* Mobile Quick-Jump Strip */}
        <div className="lg:hidden mb-8 -mx-4 px-4 overflow-x-auto">
          <div className="flex items-center gap-2 w-max pb-2">
            {sections.map((sec, idx) => (
              <a
                key={sec.id}
                href={`#${sec.id}`}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-[#FAF8F5] border border-[#E8E2D9] font-sans text-xs font-medium text-[#161413] hover:border-[#E4521B] hover:text-[#E4521B] whitespace-nowrap transition-colors"
              >
                <span className="font-semibold text-[#E4521B]">{String(idx + 1).padStart(2, '0')}</span>
                <span>{sec.title}</span>
              </a>
            ))}
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-start">
          {/* Desktop Sticky Table of Contents */}
          <aside className="hidden lg:block lg:col-span-4 lg:sticky lg:top-28">
            <div className="rounded-2xl bg-[#FAF8F5] border border-[#E8E2D9] p-5 sm:p-6">
              <h2 className="font-sans font-bold tracking-[-0.02em] text-sm uppercase text-[#161413] mb-4">
                Contents
              </h2>
              <nav aria-label="Section navigation" className="space-y-1">
                {sections.map((sec, idx) => (
                  <a
                    key={sec.id}
                    href={`#${sec.id}`}
                    className="group flex items-baseline gap-2.5 py-1.5 px-2.5 rounded-lg font-sans text-[13.5px] text-[#6B645E] hover:text-[#161413] hover:bg-white transition-all"
                  >
                    <span className="font-mono text-[11px] font-semibold text-[#E4521B] shrink-0">
                      {String(idx + 1).padStart(2, '0')}
                    </span>
                    <span className="group-hover:translate-x-0.5 transition-transform">
                      {sec.title}
                    </span>
                  </a>
                ))}
              </nav>

              <div className="mt-5 pt-4 border-t border-[#E8E2D9] font-sans text-xs text-[#6B645E] leading-relaxed">
                Questions about this policy? Email{' '}
                <a
                  href={`mailto:${contactEmail}`}
                  className="font-semibold text-[#E4521B] hover:underline"
                >
                  {contactEmail}
                </a>
                .
              </div>
            </div>
          </aside>

          {/* Policy / Terms Content Cards */}
          <div className="lg:col-span-8 space-y-6 sm:space-y-8">
            {sections.map((sec, idx) => (
              <article
                key={sec.id}
                id={sec.id}
                className="scroll-mt-28 rounded-2xl sm:rounded-3xl bg-white border border-[#E8E2D9] p-6 sm:p-8 shadow-[0_6px_24px_rgba(22,20,19,0.03)]"
              >
                <div className="flex items-center gap-3 mb-3">
                  <span className="inline-flex items-center justify-center w-7 h-7 rounded-lg bg-[#E4521B]/10 font-mono text-xs font-bold text-[#E4521B] shrink-0">
                    {String(idx + 1).padStart(2, '0')}
                  </span>
                  <h2 className="font-sans font-bold tracking-[-0.03em] text-xl sm:text-2xl text-[#161413]">
                    {sec.title}
                  </h2>
                </div>

                <div className="space-y-3.5">
                  {sec.paragraphs.map((para, pIdx) => (
                    <p
                      key={pIdx}
                      className="font-sans text-[14.5px] sm:text-[15.5px] text-[#6B645E] leading-relaxed"
                    >
                      {para}
                    </p>
                  ))}
                </div>

                {sec.bullets && sec.bullets.length > 0 && (
                  <ul className="mt-4 space-y-2.5">
                    {sec.bullets.map((bullet, bIdx) => (
                      <li
                        key={bIdx}
                        className="flex items-start gap-2.5 font-sans text-[14.5px] sm:text-[15px] text-[#6B645E] leading-relaxed"
                      >
                        <span
                          className="mt-2 w-1.5 h-1.5 rounded-full bg-[#E4521B] shrink-0"
                          aria-hidden="true"
                        />
                        <span>
                          {bullet.label && (
                            <strong className="font-semibold text-[#161413]">
                              {bullet.label}:{' '}
                            </strong>
                          )}
                          {bullet.text}
                        </span>
                      </li>
                    ))}
                  </ul>
                )}

                {sec.note && (
                  <div className="mt-4 rounded-r-xl bg-[#FAF8F5] border-l-2 border-[#E4521B] p-4 font-sans text-[13.5px] text-[#554E48] leading-relaxed">
                    {sec.note}
                  </div>
                )}
              </article>
            ))}

            {/* Bottom Contact / Grievance Card */}
            <section
              aria-label="Legal and privacy contact"
              className="rounded-3xl bg-[#12111A] text-white p-6 sm:p-8 border border-white/10 shadow-[0_20px_50px_rgba(12,11,10,0.18)]"
            >
              <span className="font-sans font-semibold text-xs tracking-wider uppercase text-[#FF914D] block mb-2">
                Contact &amp; Grievance Redressal
              </span>
              <h3 className="font-sans font-bold tracking-[-0.02em] text-xl sm:text-2xl text-white">
                Need clarification, data deletion, or assistance?
              </h3>
              <p className="mt-2 font-sans text-sm text-[#D4CDC6] leading-relaxed max-w-xl">
                Reach out directly to our team in Tamil Nadu, India for any privacy requests,
                grievances, or questions regarding these terms. We aim to respond within 24–48 business hours.
              </p>

              <div className="mt-6 flex flex-col sm:flex-row flex-wrap items-stretch sm:items-center gap-3">
                <a
                  href={`mailto:${contactEmail}`}
                  className="inline-flex items-center justify-center gap-2 rounded-full bg-[#E4521B] hover:bg-[#CC420F] px-5 py-3 font-sans font-semibold text-sm text-white transition-all"
                >
                  <Mail className="w-4 h-4 shrink-0" aria-hidden="true" />
                  <span>{contactEmail}</span>
                </a>

                <Link
                  href="/contact"
                  className="inline-flex items-center justify-center gap-2 rounded-full bg-white/10 hover:bg-white hover:text-[#12111A] border border-white/15 px-5 py-3 font-sans font-semibold text-sm text-white transition-all"
                >
                  <span>Open Contact Page</span>
                  <ArrowUpRight className="w-4 h-4 shrink-0" aria-hidden="true" />
                </Link>
              </div>
            </section>
          </div>
        </div>
      </div>
    </div>
  )
}

export default LegalPageLayout
