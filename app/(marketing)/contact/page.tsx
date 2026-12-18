import React from 'react'
import type { Metadata } from 'next'
import { ContactForm } from '@/components/contact/ContactForm'
import { ContactInfo } from '@/components/contact/ContactInfo'
import { ContactInstagramPopup } from '@/components/contact/ContactInstagramPopup'
import { ContactPageSchema } from '@/components/schema'

export const metadata: Metadata = {
  title: 'Contact Us | KodeToMates',
  description:
    'Get in touch with KodeToMates. Have a project to build, want to just say hi, or have another inquiry? Reach out today.',
}

export default function ContactPage() {
  return (
    <div className="relative min-h-screen w-full bg-gradient-to-b from-[#FFF7F2] via-[#FFFFFF] to-[#FFF4ED] pt-24 sm:pt-32 lg:pt-36 pb-20 sm:pb-28 overflow-x-clip selection:bg-[#E4521B]/20 selection:text-[#E4521B]">
      {/* Ambient background orbs for glassmorphism depth */}
      <div className="pointer-events-none absolute top-24 left-1/4 w-96 h-96 rounded-full bg-[#FF914D]/18 blur-[120px]" />
      <div className="pointer-events-none absolute bottom-20 right-1/4 w-[28rem] h-[28rem] rounded-full bg-[#E4521B]/14 blur-[130px]" />
      {/* Search Engine Optimization: Structured Data JSON-LD Graph */}
      <ContactPageSchema />

      <div className="w-full px-4 sm:px-6 lg:px-10 xl:px-14 relative z-10">
        {/* Main 2-Column Contact Card matching reference design */}
        <ContactForm />

        {/* Supporting Trust & Communication Channels Row */}
        <div className="mt-10 sm:mt-14">
          <ContactInfo />
        </div>
      </div>

      {/* First-visit-per-session Instagram DM Popup */}
      <ContactInstagramPopup />
    </div>
  )
}
