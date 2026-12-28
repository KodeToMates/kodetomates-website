'use client'

import dynamic from 'next/dynamic'
import { Navbar } from '@/components/layout/Navbar'
import { MobileExperienceDisclaimer } from '@/components/common/MobileExperienceDisclaimer'
import { RouteProgressBar } from '@/components/ui/feedback/RouteProgressBar'
import { KizhiChatWidget } from '@/components/ai'

const Footer = dynamic(
  () => import('@/components/layout/Footer').then((m) => m.Footer)
)

export function SiteLayout({ children }: { children: React.ReactNode }) {
  return (
    <>
      <RouteProgressBar />
      <Navbar />
      <main className="min-h-screen flex flex-col">{children}</main>
      <Footer />
      <KizhiChatWidget />
      <MobileExperienceDisclaimer />
    </>
  )
}

