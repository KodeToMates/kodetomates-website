import React from 'react'
import type { Metadata } from 'next'
import { LegalPageLayout, type LegalSection } from '@/components/legal'
import { BreadcrumbSchema } from '@/components/schema'
import { siteConfig } from '@/config/site'

export const metadata: Metadata = {
  title: 'Privacy Policy',
  description:
    'Learn how KodeToMates collects, uses, stores, and protects information submitted through our website, inquiry forms, and Kizhi AI assistant.',
  alternates: {
    canonical: '/privacy',
  },
}

const PRIVACY_SECTIONS: LegalSection[] = [
  {
    id: 'overview',
    title: 'Overview & Scope',
    paragraphs: [
      'KodeToMates ("KodeToMates", "we", "our", or "us") operates https://www.kodetomates.in as a digital engineering studio and collaborative technology community based in Tamil Nadu, India.',
      'This Privacy Policy explains what information we collect when you browse our website, submit project or community inquiries, or interact with our Kizhi AI copilot, as well as how we process and safeguard that data.',
    ],
  },
  {
    id: 'information-we-collect',
    title: 'Information We Collect',
    paragraphs: [
      'We only collect personal information that you voluntarily share with us through our website forms or interactive features, along with standard technical logs needed to keep the site reliable and secure.',
    ],
    bullets: [
      {
        label: 'Contact & Project Inquiry Forms',
        text: 'When you submit an inquiry via our Contact page, Home Contact section, or Join KodeToMates modal, we collect your full name, email address, and optional details such as phone number, company name, subject, and message.',
      },
      {
        label: 'SEO Audit Requests',
        text: 'When you submit the Technical SEO inquiry form, we collect your name, email address, target website URL, primary SEO goal, estimated monthly traffic tier, and project notes.',
      },
      {
        label: 'Kizhi AI Copilot Conversations',
        text: 'When you chat with Kizhi AI, your prompt and up to the last six messages in your active chat window are sent to our backend route (/api/kizhi-chat) so the assistant can generate a contextual reply.',
      },
      {
        label: 'Server & Security Logs',
        text: 'Our hosting and API infrastructure may temporarily record technical metadata such as IP address, browser type, timestamps, and error diagnostics to protect against abuse and maintain uptime.',
      },
    ],
  },
  {
    id: 'how-we-use-data',
    title: 'How We Use Your Information',
    paragraphs: [
      'We use the information you provide strictly for legitimate studio, community, and communication purposes:',
    ],
    bullets: [
      {
        label: 'Responding to Inquiries',
        text: 'Reviewing project scopes, preparing quotes, conducting website/SEO audits, and replying to your messages.',
      },
      {
        label: 'Community Collaboration',
        text: 'Evaluating and onboarding builders, contributors, and partners who reach out to collaborate with KodeToMates.',
      },
      {
        label: 'Operating Interactive Features',
        text: 'Delivering answers via Kizhi AI and keeping website forms functional, responsive, and protected against spam.',
      },
    ],
    note: 'We do not sell, rent, or trade your personal contact details to data brokers or third-party advertisers.',
  },
  {
    id: 'ai-processing',
    title: 'Kizhi AI Copilot & Automated Processing',
    paragraphs: [
      'Our on-site assistant ("Kizhi 🦜") connects to third-party AI inference services (Groq API) via our server endpoint to generate answers about KodeToMates services, architecture, and inquiries.',
      'Chat history in Kizhi is kept only within your active browser state and is not permanently published to a public feed. However, please avoid entering sensitive passwords, banking credentials, government ID numbers, or confidential proprietary source code into the chat window.',
    ],
  },
  {
    id: 'cookies-storage',
    title: 'Cookies & Browser Storage',
    paragraphs: [
      'We keep client-side storage minimal and avoid intrusive cross-site advertising trackers.',
    ],
    bullets: [
      {
        label: 'Session Storage (Essential UI State)',
        text: 'Our website uses browser sessionStorage strictly to remember UI states within your current browsing session — specifically whether you have already seen the initial preloader animation (kodetomates_preloader_seen) or dismissed the mobile experience notice (ktm_mobile_disclaimer_dismissed).',
      },
      {
        label: 'No Advertising Cookies',
        text: 'We do not deploy third-party behavioral ad cookies or sell browsing profiles across external websites.',
      },
    ],
  },
  {
    id: 'third-party-links',
    title: 'Third-Party Services & External Links',
    paragraphs: [
      'Our website includes links to external platforms and partner websites — including our official Instagram account and direct messaging link (instagram.com / ig.me) as well as partner or client showcases such as DataLive Intelligence.',
      'Once you click an external link and leave kodetomates.in, your interaction is governed by the privacy policy and terms of that external service or platform.',
    ],
  },
  {
    id: 'retention-security',
    title: 'Data Retention & Security',
    paragraphs: [
      'Inquiry records sent to our backend API (api.kodetomates.in) and team inbox are retained only as long as reasonably necessary to respond to your inquiry, manage ongoing project communication, or comply with applicable legal obligations.',
      'We use HTTPS encryption in transit and apply reasonable technical safeguards to restrict unauthorized access to inquiry submissions.',
    ],
  },
  {
    id: 'your-rights',
    title: 'Your Privacy Rights',
    paragraphs: [
      'In alignment with applicable Indian data protection principles (including the Digital Personal Data Protection Act, 2023) and international privacy best practices, you may request at any time to:',
    ],
    bullets: [
      {
        label: 'Access & Correction',
        text: 'Request confirmation of the personal details you submitted via our forms and ask us to correct inaccurate information.',
      },
      {
        label: 'Deletion & Consent Withdrawal',
        text: 'Request deletion of your inquiry data or withdraw consent for follow-up communication, unless retention is required by law or an active service contract.',
      },
    ],
  },
  {
    id: 'grievance-contact',
    title: 'Grievance Redressal & Contact',
    paragraphs: [
      'If you have any questions about this Privacy Policy, wish to exercise your data rights, or want to report a privacy concern, please contact our team at kodetomates@gmail.com.',
      'Please include "Privacy Request" in your email subject line along with the email address you used on our site so we can locate and process your request promptly.',
    ],
  },
  {
    id: 'policy-updates',
    title: 'Changes to This Policy',
    paragraphs: [
      'We may update this Privacy Policy periodically as our website, services, or applicable regulations evolve. Any updates will appear on this page with an updated "Last Updated" date.',
    ],
  },
]

export default function PrivacyPolicyPage() {
  const baseUrl = siteConfig.url
  const breadcrumbs = [
    { name: 'Home', url: baseUrl },
    { name: 'Privacy Policy', url: `${baseUrl}/privacy` },
  ]

  return (
    <>
      <BreadcrumbSchema items={breadcrumbs} id={`${baseUrl}/privacy/#breadcrumb`} />
      <LegalPageLayout
        eyebrow="Legal & Trust"
        titleStart="Privacy"
        titleAccent="Policy"
        subtitle="Clear, plain-English disclosure of what information KodeToMates collects through our forms, Kizhi AI copilot, and browser storage — and how we protect it."
        lastUpdated="November 28, 2026"
        effectiveDate="November 28, 2026"
        activeDoc="privacy"
        highlights={[
          'We only collect contact details you explicitly submit in inquiry or SEO audit forms.',
          'No third-party ad tracking cookies; only essential sessionStorage UI flags are used.',
          'Request access, correction, or deletion anytime via kodetomates@gmail.com.',
        ]}
        sections={PRIVACY_SECTIONS}
        contactEmail="kodetomates@gmail.com"
      />
    </>
  )
}
