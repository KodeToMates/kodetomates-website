'use client'

import React from 'react'
import { FAQSection as CommonFAQSection } from '@/components/common/faq'
import { getPageFaq } from '@/data/faq'

export function WhatWeDoFAQ() {
  const whatWeDoFaq = getPageFaq('what-we-do')

  return (
    <CommonFAQSection
      id="faq"
      items={whatWeDoFaq.items}
      categories={whatWeDoFaq.categories}
      ticker={whatWeDoFaq.ticker}
      eyebrow={whatWeDoFaq.eyebrow ?? 'FREQUENTLY ASKED QUESTIONS'}
      headline={whatWeDoFaq.headline}
      intro={whatWeDoFaq.intro}
      showAccentLine={true}
      slit={0}
      search={true}
      searchLabel="Search services, scope & FAQs..."
      contact={{
        prompt: 'Have a custom inquiry or project idea?',
        label: 'Schedule a Consultation',
        href: '/contact',
      }}
      defaultOpen={0}
      bgColor="bg-white"
    />
  )
}
