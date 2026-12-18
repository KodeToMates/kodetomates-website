'use client'

import React, { useState } from 'react'
import { motion } from 'framer-motion'
import { Mail, Clock, MessageSquare, Globe, Copy, Check } from 'lucide-react'

export function ContactInfo() {
  const [copied, setCopied] = useState(false)

  const handleCopyEmail = () => {
    navigator.clipboard.writeText('kodetomates@gmail.com')
    setCopied(true)
    setTimeout(() => setCopied(false), 2000)
  }

  const contactChannels = [
    {
      icon: Mail,
      iconColor: 'text-white',
      iconBg: 'bg-white/20 border border-white/25',
      title: 'Email Directly',
      value: 'kodetomates@gmail.com',
      description: 'For project inquiries and general questions.',
      action: (
        <button
          type="button"
          onClick={handleCopyEmail}
          className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[11px] font-semibold bg-white hover:bg-white/90 text-[#E4521B] shadow-2xs transition-all cursor-pointer"
          title="Copy email address"
        >
          {copied ? (
            <>
              <Check className="w-3 h-3 text-emerald-600" />
              <span className="text-emerald-700">Copied</span>
            </>
          ) : (
            <>
              <Copy className="w-3 h-3" />
              <span>Copy</span>
            </>
          )}
        </button>
      ),
    },
    {
      icon: Clock,
      iconColor: 'text-white',
      iconBg: 'bg-white/20 border border-white/25',
      title: 'Response Promise',
      value: 'Under 24 Hours',
      description: 'Every inquiry is routed directly to a team lead.',
    },
    {
      icon: MessageSquare,
      iconColor: 'text-white',
      iconBg: 'bg-white/20 border border-white/25',
      title: 'Live Community',
      value: 'Discord & Forums',
      description: 'Connect with 500+ builders and collaborators.',
    },
    {
      icon: Globe,
      iconColor: 'text-white',
      iconBg: 'bg-white/20 border border-white/25',
      title: 'Global & Remote',
      value: 'Every Time Zone',
      description: 'Peer collaboration happening 24/7 across the globe.',
    },
  ]

  return (
    <div className="w-full">
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-5">
        {contactChannels.map((channel, idx) => {
          const Icon = channel.icon
          return (
            <motion.div
              key={channel.title}
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              whileHover={{ y: -4 }}
              transition={{ duration: 0.4, delay: idx * 0.06 }}
              className="relative overflow-hidden p-5 sm:p-6 rounded-2xl bg-gradient-to-br from-[#FF914D]/82 via-[#E4521B]/84 to-[#AB003E]/78 backdrop-blur-xl border border-white/35 text-white shadow-[0_14px_34px_rgba(228,82,27,0.22),inset_0_1px_0_rgba(255,255,255,0.45)] hover:shadow-[0_20px_42px_rgba(228,82,27,0.32),inset_0_1px_0_rgba(255,255,255,0.6)] transition-shadow duration-200 flex flex-col justify-between"
            >
              <div className="pointer-events-none absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-white/65 to-transparent" />
              <div>
                <div className="flex items-center justify-between mb-3">
                  <div className={`w-9 h-9 rounded-xl ${channel.iconBg} flex items-center justify-center shrink-0`}>
                    <Icon className={`w-4 h-4 ${channel.iconColor}`} />
                  </div>
                  {channel.action}
                </div>

                <h3 className="font-sans font-semibold text-[11.5px] text-white/85 uppercase tracking-wider mb-1">
                  {channel.title}
                </h3>
                <p className="font-sans font-bold tracking-[-0.02em] text-[15px] sm:text-[16px] text-white">
                  {channel.value}
                </p>
              </div>

              <p className="font-sans text-xs text-white/90 mt-2.5 leading-relaxed">
                {channel.description}
              </p>
            </motion.div>
          )
        })}
      </div>
    </div>
  )
}
