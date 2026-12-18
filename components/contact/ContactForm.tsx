'use client'

import React, { useState, useRef } from 'react'
import Image from 'next/image'
import {
  motion,
  AnimatePresence,
  useMotionValue,
  useSpring,
  useTransform,
  useReducedMotion,
} from 'framer-motion'
import {
  CheckCircle2,
  AlertCircle,
  Loader2,
  Sparkles,
  Copy,
  Check,
  Send,
  Rocket,
  Hand,
  MessageCircle,
  Clock,
} from 'lucide-react'
import {
  ContactFormData,
  ContactRequestPayload,
  CONTACT_SUBJECT_OPTIONS,
  initialContactFormData,
} from '@/types/contact'
import { validateContactForm } from '@/lib/validations/contact'
import { submitContactRequest } from '@/lib/api/contact'
import { TurnstileWidget, useTurnstileField } from '@/components/common/TurnstileWidget'

const TOPIC_META: Record<
  (typeof CONTACT_SUBJECT_OPTIONS)[number],
  {
    icon: React.ComponentType<{ className?: string }>
    placeholder: string
    hint: string
  }
> = {
  'Build a Project': {
    icon: Rocket,
    placeholder:
      'Tell us about what you want to build, your goals, timeline, or any links...',
    hint: 'Share your product idea, tech stack, or target launch window.',
  },
  'Just Hi': {
    icon: Hand,
    placeholder:
      'Say hello! Tell us what you are working on or what brought you to KodeToMates...',
    hint: 'Always happy to connect with fellow builders and creatives.',
  },
  Other: {
    icon: MessageCircle,
    placeholder:
      'Share your question, feedback, or anything else on your mind...',
    hint: 'We read every message and route it straight to our team.',
  },
}

export function ContactForm() {
  const [formData, setFormData] = useState<ContactFormData>({
    ...initialContactFormData,
    subject: CONTACT_SUBJECT_OPTIONS[0],
  })
  const [status, setStatus] = useState<'idle' | 'submitting' | 'success' | 'error'>('idle')
  const [errorMessage, setErrorMessage] = useState('')
  const [serverSuccessMessage, setServerSuccessMessage] = useState('')
  const [copied, setCopied] = useState(false)
  const shouldReduceMotion = useReducedMotion()

  // 3D Tilt Motion Values for the Studio Illustration Card
  const cardRef = useRef<HTMLDivElement>(null)
  const mouseX = useMotionValue(0)
  const mouseY = useMotionValue(0)
  const rotateX = useSpring(useTransform(mouseY, [-0.5, 0.5], [5, -5]), {
    stiffness: 180,
    damping: 22,
  })
  const rotateY = useSpring(useTransform(mouseX, [-0.5, 0.5], [-5, 5]), {
    stiffness: 180,
    damping: 22,
  })

  const {
    widgetRef: turnstileRef,
    token: turnstileToken,
    handleTokenChange: handleTurnstileTokenChange,
    reset: resetTurnstile,
  } = useTurnstileField(() => {
    if (status === 'error') {
      setStatus('idle')
      setErrorMessage('')
    }
  })

  const handleStageMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    if (shouldReduceMotion || !cardRef.current) return
    const rect = cardRef.current.getBoundingClientRect()
    const xPct = (e.clientX - rect.left) / rect.width - 0.5
    const yPct = (e.clientY - rect.top) / rect.height - 0.5
    mouseX.set(xPct)
    mouseY.set(yPct)
  }

  const handleStageMouseLeave = () => {
    mouseX.set(0)
    mouseY.set(0)
  }

  const handleCopyEmail = () => {
    navigator.clipboard.writeText('kodetomates@gmail.com')
    setCopied(true)
    setTimeout(() => setCopied(false), 2000)
  }

  const handleTopicSelect = (topic: string) => {
    setFormData((prev) => ({ ...prev, subject: topic }))
    if (status === 'error') {
      setStatus('idle')
      setErrorMessage('')
    }
  }

  const handleChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>
  ) => {
    const { name, value } = e.target
    setFormData((prev) => ({ ...prev, [name]: value }))
    if (status === 'error') {
      setStatus('idle')
      setErrorMessage('')
    }
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()

    const validation = validateContactForm(formData)
    if (!validation.isValid) {
      setStatus('error')
      setErrorMessage(validation.firstError || 'Please complete all required fields.')
      return
    }

    if (!turnstileToken) {
      setStatus('error')
      setErrorMessage('Please complete the "Verify you are human" check before submitting.')
      return
    }

    setStatus('submitting')
    setErrorMessage('')

    const payload: ContactRequestPayload = {
      fullName: formData.name.trim(),
      email: formData.email.trim(),
      subject: formData.subject.trim() || undefined,
      message: formData.message.trim() || formData.subject.trim(),
      leadSource: 'KodeToMates Website (/contact)',
      tenantName: 'Kodetomates Website',
      turnstileToken,
      turnstileAction: 'contact-page',
    }

    if (formData.phone.trim()) {
      payload.phone = formData.phone.trim()
    }
    if (formData.company.trim()) {
      payload.company = formData.company.trim()
    }

    try {
      const response = await submitContactRequest(payload)
      setServerSuccessMessage(response.message || 'Contact request submitted successfully')
      setStatus('success')
    } catch (err) {
      const message =
        err instanceof Error
          ? err.message
          : 'Failed to submit contact request. Please try again later.'
      setStatus('error')
      setErrorMessage(message)
    } finally {
      resetTurnstile()
    }
  }

  const handleReset = () => {
    setFormData({
      ...initialContactFormData,
      subject: CONTACT_SUBJECT_OPTIONS[0],
    })
    setStatus('idle')
    setErrorMessage('')
    setServerSuccessMessage('')
    resetTurnstile()
  }

  const activeTopicKey = (CONTACT_SUBJECT_OPTIONS.includes(
    formData.subject as (typeof CONTACT_SUBJECT_OPTIONS)[number]
  )
    ? formData.subject
    : CONTACT_SUBJECT_OPTIONS[0]) as (typeof CONTACT_SUBJECT_OPTIONS)[number]
  const activeMeta = TOPIC_META[activeTopicKey]

  return (
    <motion.div
      initial={shouldReduceMotion ? false : { opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.55, ease: [0.16, 1, 0.3, 1] }}
      className="relative w-full rounded-[32px] sm:rounded-[38px] bg-white/70 backdrop-blur-2xl border border-white/70 shadow-[0_24px_70px_rgba(22,20,19,0.07),inset_0_1px_0_rgba(255,255,255,0.85)] p-6 sm:p-10 lg:p-12 overflow-hidden"
    >
      {/* Ambient studio glow blobs */}
      <div className="pointer-events-none absolute -top-28 -right-24 w-80 h-80 rounded-full bg-gradient-to-br from-[#FF914D]/15 to-[#AB003E]/10 blur-3xl" />
      <div className="pointer-events-none absolute -bottom-28 -left-24 w-80 h-80 rounded-full bg-[#E4521B]/10 blur-3xl" />

      {/* ========================================================
          KINETIC HEADER BAR
         ======================================================== */}
      <div className="relative z-10 flex flex-col lg:flex-row lg:items-end justify-between gap-6 pb-8 sm:pb-10 border-b border-[#F1ECE4] mb-8 sm:mb-10">
        <div className="space-y-3">


          <h1 className="font-sans text-[clamp(2.2rem,4.5vw,3.75rem)] font-bold text-[#161413] leading-[1.08] tracking-[-0.03em]">
            Have an idea?{' '}
            <span className="bg-gradient-to-r from-[#FF914D] via-[#E4521B] to-[#AB003E] bg-clip-text text-transparent">
              Let&apos;s talk!
            </span>
          </h1>
        </div>

        {/* Animated Paper-Plane Flight Path + Response Pill */}
        <div className="flex items-center gap-4 self-start lg:self-end px-4 py-3 rounded-2xl bg-[#FAF8F5] border border-[#EBE6DC]">
          <svg
            width="84"
            height="34"
            viewBox="0 0 84 34"
            fill="none"
            className="overflow-visible shrink-0"
            aria-hidden="true"
          >
            <motion.path
              d="M3 26 C 24 4, 48 30, 70 10"
              stroke="#E4521B"
              strokeWidth="2"
              strokeDasharray="5 5"
              strokeLinecap="round"
              initial={shouldReduceMotion ? false : { pathLength: 0, opacity: 0.4 }}
              animate={{ pathLength: 1, opacity: 1 }}
              transition={{ duration: 1.4, ease: 'easeOut' }}
            />
            <motion.path
              d="M68 4 L81 9 L71 17 L73 10 Z"
              fill="#E4521B"
              animate={
                shouldReduceMotion
                  ? undefined
                  : { y: [0, -3, 0], rotate: [0, -4, 0] }
              }
              transition={{ duration: 3, repeat: Infinity, ease: 'easeInOut' }}
            />
          </svg>
          <div>
            <p className="font-sans font-bold text-xs sm:text-[13px] text-[#161413] flex items-center gap-1.5">
              <Clock className="w-3.5 h-3.5 text-[#E4521B]" />
              <span>Reply under 24h</span>
            </p>
            <p className="font-sans text-xs text-[#6B645E]">
              Direct to KodeToMates team
            </p>
          </div>
        </div>
      </div>

      <AnimatePresence mode="wait">
        {status === 'success' ? (
          <motion.div
            key="success-card"
            initial={{ opacity: 0, scale: 0.94, y: 18 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.95 }}
            transition={{ duration: 0.45, ease: [0.16, 1, 0.3, 1] }}
            className="relative z-10 flex flex-col items-center justify-center text-center py-12 sm:py-16"
          >
            <motion.div
              initial={shouldReduceMotion ? false : { scale: 0.5, rotate: -15 }}
              animate={{ scale: 1, rotate: 0 }}
              transition={{ type: 'spring', stiffness: 260, damping: 18 }}
              className="w-20 h-20 rounded-full bg-gradient-to-tr from-[#10B981]/20 to-[#34D399]/20 border border-[#10B981]/40 flex items-center justify-center mb-6 shadow-[0_12px_30px_rgba(16,185,129,0.2)] text-[#059669]"
            >
              <CheckCircle2 className="w-11 h-11" />
            </motion.div>

            <h2 className="font-sans text-2xl sm:text-3xl font-bold tracking-[-0.03em] text-[#161413] mb-3">
              Signal Received!
            </h2>

            <p className="font-sans text-[15px] sm:text-[16px] text-[#6B645E] max-w-md mb-8 leading-relaxed">
              Thank you, <span className="font-semibold text-[#161413]">{formData.name}</span>!{' '}
              {serverSuccessMessage}. We&apos;ve received your note regarding{' '}
              <span className="font-semibold text-[#E4521B]">&ldquo;{formData.subject}&rdquo;</span>{' '}
              and will get back to you at{' '}
              <span className="font-semibold text-[#161413]">{formData.email}</span> within 24 hours.
            </p>

            <button
              type="button"
              onClick={handleReset}
              className="inline-flex items-center gap-2 px-7 py-3 rounded-full bg-[#161413] hover:bg-[#2B2724] text-white font-sans font-semibold text-sm tracking-wide transition-all duration-200 shadow-sm hover:shadow-md cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#E4521B] focus-visible:ring-offset-2"
            >
              <Sparkles className="w-4 h-4 text-[#FF914D]" />
              <span>Send Another Message</span>
            </button>
          </motion.div>
        ) : (
          <div className="relative z-10 grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-start">
            {/* ========================================================
                LEFT COLUMN: 3D Tilt Studio Illustration & Quick Dock
               ======================================================== */}
            <div className="lg:col-span-5 flex flex-col gap-4">
              <motion.div
                ref={cardRef}
                onMouseMove={handleStageMouseMove}
                onMouseLeave={handleStageMouseLeave}
                style={shouldReduceMotion ? undefined : { rotateX, rotateY, transformPerspective: 900 }}
                className="relative rounded-[28px] bg-white/55 backdrop-blur-xl border border-white/75 p-4 sm:p-5 shadow-[0_14px_36px_rgba(22,20,19,0.06),inset_0_1px_0_rgba(255,255,255,0.8)] overflow-hidden group"
              >
                {/* Floating Top-Left Live Status Pill */}
                <motion.div
                  animate={shouldReduceMotion ? undefined : { y: [0, -6, 0] }}
                  transition={{ duration: 4, repeat: Infinity, ease: 'easeInOut' }}
                  className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white/95 border border-[#EBE6DC] shadow-sm text-xs font-sans font-semibold text-[#161413] mb-3"
                >
                  <span className="w-2 h-2 rounded-full bg-emerald-500" />
                  <span>Builders Online</span>
                </motion.div>

                {/* Crisp Uncropped 3D Workspace Illustration */}
                <div className="relative w-full aspect-[16/10] rounded-2xl overflow-hidden bg-white border border-[#F1ECE4]">
                  <Image
                    src="/image-v2/Contact/lets-connect-workspace.jpg"
                    alt="Friendly KodeToMates developer workspace saying Have an idea? Let's talk! with robot holding Let's Connect!"
                    fill
                    sizes="(max-width: 1024px) 100vw, 40vw"
                    className="object-contain object-center transition-transform duration-500 group-hover:scale-[1.03]"
                    priority
                  />
                </div>

                {/* Floating Bottom-Right Brand Pill */}
                <div className="flex items-center justify-between gap-2 mt-3.5">
                  <span className="font-sans text-xs font-medium text-[#6B645E]">
                    Kode<span className="text-[#E4521B] font-bold">To</span>Mates Studio
                  </span>
                  <motion.span
                    animate={shouldReduceMotion ? undefined : { y: [0, 4, 0] }}
                    transition={{ duration: 4.5, repeat: Infinity, ease: 'easeInOut' }}
                    className="px-3 py-1 rounded-full bg-[#161413] text-white font-sans text-xs font-semibold shadow-sm"
                  >
                    &lt;/&gt; Let&apos;s Connect!
                  </motion.span>
                </div>
              </motion.div>

              {/* Direct Email Copy Card */}
              <motion.div
                whileHover={shouldReduceMotion ? undefined : { y: -2 }}
                className="p-4 sm:p-5 rounded-2xl bg-white/60 backdrop-blur-xl border border-white/75 shadow-[0_8px_24px_rgba(22,20,19,0.04),inset_0_1px_0_rgba(255,255,255,0.8)] flex items-center justify-between gap-3"
              >
                <div className="min-w-0">
                  <p className="font-sans font-semibold text-xs uppercase tracking-wider text-[#E4521B]">
                    Direct Inbox
                  </p>
                  <p className="font-sans font-bold text-sm text-[#161413] truncate mt-0.5">
                    kodetomates@gmail.com
                  </p>
                </div>
                <button
                  type="button"
                  onClick={handleCopyEmail}
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full bg-white hover:bg-[#FFF4EE] border border-[#EBE6DC] text-[#161413] font-sans text-xs font-semibold transition-colors cursor-pointer shrink-0 shadow-2xs"
                >
                  {copied ? (
                    <>
                      <Check className="w-3.5 h-3.5 text-emerald-600" />
                      <span className="text-emerald-700">Copied</span>
                    </>
                  ) : (
                    <>
                      <Copy className="w-3.5 h-3.5 text-[#E4521B]" />
                      <span>Copy</span>
                    </>
                  )}
                </button>
              </motion.div>
            </div>

            {/* ========================================================
                RIGHT COLUMN: Intent-Morphing Kinetic Composer
               ======================================================== */}
            <form
              onSubmit={handleSubmit}
              noValidate
              className="lg:col-span-7 flex flex-col gap-5 rounded-[28px] bg-white/55 backdrop-blur-xl border border-white/75 shadow-[0_12px_32px_rgba(22,20,19,0.04),inset_0_1px_0_rgba(255,255,255,0.8)] p-5 sm:p-7"
            >
              {/* Error Banner */}
              <AnimatePresence>
                {status === 'error' && errorMessage && (
                  <motion.div
                    initial={{ opacity: 0, y: -8 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -8 }}
                    className="flex items-center gap-3 p-3.5 rounded-2xl bg-red-50 border border-red-200/80 text-red-700 text-sm font-medium"
                    role="alert"
                  >
                    <AlertCircle className="w-5 h-5 shrink-0 text-red-600" />
                    <span>{errorMessage}</span>
                  </motion.div>
                )}
              </AnimatePresence>

              {/* Interactive Topic Pills (Build a Project / Just Hi / Other) */}
              <div className="space-y-2.5">
                <div className="flex items-center justify-between gap-2">
                  <span className="font-sans font-semibold text-xs sm:text-[13px] text-[#161413]">
                    Subject <span className="text-[#E4521B]">*</span>
                  </span>
                  <span className="font-sans text-xs text-[#6B645E]">
                    {activeMeta.hint}
                  </span>
                </div>

                <div className="flex flex-wrap gap-2.5" role="radiogroup" aria-label="Subject">
                  {CONTACT_SUBJECT_OPTIONS.map((topic) => {
                    const isActive = formData.subject === topic
                    const Icon = TOPIC_META[topic].icon
                    return (
                      <button
                        key={topic}
                        type="button"
                        role="radio"
                        aria-checked={isActive}
                        disabled={status === 'submitting'}
                        onClick={() => handleTopicSelect(topic)}
                        className={`relative inline-flex items-center gap-2 px-4 py-2.5 rounded-full font-sans text-xs sm:text-[13px] font-semibold transition-colors cursor-pointer disabled:opacity-60 ${isActive
                          ? 'text-white'
                          : 'bg-white border border-[#E6DFD5] text-[#161413] hover:border-[#E4521B]/50'
                          }`}
                      >
                        {isActive && (
                          <motion.span
                            layoutId="activeContactTopicPill"
                            transition={{ type: 'spring', stiffness: 360, damping: 28 }}
                            className="absolute inset-0 rounded-full bg-gradient-to-r from-[#FF914D] via-[#E4521B] to-[#AB003E] shadow-[0_6px_18px_rgba(228,82,27,0.28)]"
                          />
                        )}
                        <Icon className="relative z-10 w-3.5 h-3.5" />
                        <span className="relative z-10">{topic}</span>
                      </button>
                    )
                  })}
                </div>
              </div>

              {/* Row 1: Name & Email */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="flex flex-col gap-1.5">
                  <label
                    htmlFor="contact-name"
                    className="font-sans font-semibold text-xs sm:text-[13px] text-[#161413]"
                  >
                    Name <span className="text-[#E4521B]">*</span>
                  </label>
                  <input
                    id="contact-name"
                    name="name"
                    type="text"
                    value={formData.name}
                    onChange={handleChange}
                    placeholder="Your full name"
                    required
                    disabled={status === 'submitting'}
                    className="w-full px-4 py-3 rounded-2xl bg-white border border-[#E6DFD5] text-[#161413] text-sm placeholder-neutral-400 font-sans transition-all duration-200 focus:outline-none focus:border-[#E4521B] focus:ring-3 focus:ring-[#E4521B]/10 disabled:opacity-60"
                  />
                </div>

                <div className="flex flex-col gap-1.5">
                  <label
                    htmlFor="contact-email"
                    className="font-sans font-semibold text-xs sm:text-[13px] text-[#161413]"
                  >
                    Email <span className="text-[#E4521B]">*</span>
                  </label>
                  <input
                    id="contact-email"
                    name="email"
                    type="email"
                    value={formData.email}
                    onChange={handleChange}
                    placeholder="you@example.com"
                    required
                    disabled={status === 'submitting'}
                    className="w-full px-4 py-3 rounded-2xl bg-white border border-[#E6DFD5] text-[#161413] text-sm placeholder-neutral-400 font-sans transition-all duration-200 focus:outline-none focus:border-[#E4521B] focus:ring-3 focus:ring-[#E4521B]/10 disabled:opacity-60"
                  />
                </div>
              </div>

              {/* Row 2: Phone & Company */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="flex flex-col gap-1.5">
                  <label
                    htmlFor="contact-phone"
                    className="font-sans font-semibold text-xs sm:text-[13px] text-[#161413]"
                  >
                    Phone Number
                  </label>
                  <input
                    id="contact-phone"
                    name="phone"
                    type="tel"
                    value={formData.phone}
                    onChange={handleChange}
                    placeholder="+91 98765 43210 (Optional)"
                    disabled={status === 'submitting'}
                    className="w-full px-4 py-3 rounded-2xl bg-white border border-[#E6DFD5] text-[#161413] text-sm placeholder-neutral-400 font-sans transition-all duration-200 focus:outline-none focus:border-[#E4521B] focus:ring-3 focus:ring-[#E4521B]/10 disabled:opacity-60"
                  />
                </div>

                <div className="flex flex-col gap-1.5">
                  <label
                    htmlFor="contact-company"
                    className="font-sans font-semibold text-xs sm:text-[13px] text-[#161413]"
                  >
                    Company / Organisation
                  </label>
                  <input
                    id="contact-company"
                    name="company"
                    type="text"
                    value={formData.company}
                    onChange={handleChange}
                    placeholder="Startup, Studio, or Independent"
                    disabled={status === 'submitting'}
                    className="w-full px-4 py-3 rounded-2xl bg-white border border-[#E6DFD5] text-[#161413] text-sm placeholder-neutral-400 font-sans transition-all duration-200 focus:outline-none focus:border-[#E4521B] focus:ring-3 focus:ring-[#E4521B]/10 disabled:opacity-60"
                  />
                </div>
              </div>

              {/* Message */}
              <div className="flex flex-col gap-1.5">
                <label
                  htmlFor="contact-message"
                  className="font-sans font-semibold text-xs sm:text-[13px] text-[#161413]"
                >
                  Message <span className="text-[#E4521B]">*</span>
                </label>
                <textarea
                  id="contact-message"
                  name="message"
                  rows={4}
                  value={formData.message}
                  onChange={handleChange}
                  placeholder={activeMeta.placeholder}
                  required
                  disabled={status === 'submitting'}
                  className="w-full px-4 py-3 rounded-2xl bg-white border border-[#E6DFD5] text-[#161413] text-sm placeholder-neutral-400 font-sans transition-all duration-200 resize-none focus:outline-none focus:border-[#E4521B] focus:ring-3 focus:ring-[#E4521B]/10 disabled:opacity-60"
                />
              </div>

              {/* Cloudflare Turnstile Bot Verification */}
              <TurnstileWidget
                ref={turnstileRef}
                action="contact-page"
                theme="light"
                onTokenChange={handleTurnstileTokenChange}
                onError={() => {
                  setStatus('error')
                  setErrorMessage('Human verification widget failed to load. Please refresh and try again.')
                }}
              />

              {/* Submit Button with Paper-Plane Launch */}
              <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
                <motion.button
                  type="submit"
                  disabled={status === 'submitting' || !turnstileToken}
                  whileHover={shouldReduceMotion ? undefined : { scale: 1.02 }}
                  whileTap={shouldReduceMotion ? undefined : { scale: 0.98 }}
                  className="group inline-flex items-center justify-center gap-2.5 px-7 py-3.5 rounded-full bg-gradient-to-r from-[#FF914D] via-[#E4521B] to-[#AB003E] text-white font-sans font-semibold text-sm sm:text-[15px] shadow-[0_10px_25px_rgba(228,82,27,0.25)] hover:shadow-[0_14px_30px_rgba(228,82,27,0.35)] transition-all disabled:opacity-60 disabled:cursor-not-allowed cursor-pointer"
                >
                  {status === 'submitting' ? (
                    <>
                      <Loader2 className="w-4 h-4 animate-spin text-white" />
                      <span>Launching Signal...</span>
                    </>
                  ) : (
                    <>
                      <span>Launch Message</span>
                      <Send className="w-4 h-4 transition-transform duration-300 group-hover:translate-x-1 group-hover:-translate-y-1" />
                    </>
                  )}
                </motion.button>

                <span className="font-sans text-xs text-[#6B645E]">
                  No spam, ever. Direct reply within 24h.
                </span>
              </div>
            </form>
          </div>
        )}
      </AnimatePresence>
    </motion.div>
  )
}
