import { Hero } from '@/components/home/Hero'
import { HomeIntroAnimation } from '@/components/home/HomeIntroAnimation'
import { HeroTicker } from '@/components/home/HeroTicker'
import { FloatingBackground } from '@/components/home/FloatingBackground'
import { WhatIsKodeToMates } from '@/components/home/WhatIsKodeToMates'
import { WhatWeDo } from '@/components/home/WhatWeDo'
import { BuiltByKodeToMates } from '@/components/home/BuiltByKodeToMates'
import { OurClientsWebsites } from '@/components/home/OurClientsWebsites'
// import { TestimonialsSection } from '@/components/home/TestimonialsSection'
import { DataLivePartnerSection } from '@/components/home/DataLivePartnerSection'
import { TechnologiesSection } from '@/components/home/TechnologiesSection'
import { FinalCTASection } from '@/components/home/FinalCTASection'
import { FAQSection } from '@/components/home/FAQSection'
import { HomeContactSection } from '@/components/home/HomeContactSection'
import { HomePageSchema } from '@/components/schema'
import { LazySection } from '@/components/ui'

export default function HomePage() {
  return (
    <div className="relative min-h-screen w-full bg-[linear-gradient(135deg,#FEF3E5_0%,#FDE6D0_100%)] overflow-x-clip overflow-y-visible selection:bg-[#E4521B]/20 selection:text-[#E4521B]">
      {/* One-time-per-session Three.js logo particle intro (non-blocking for SSR/SEO) */}
      <HomeIntroAnimation />

      {/* Search Engine Optimization: Structured Data JSON-LD Graph */}
      <HomePageSchema />

      {/* Dynamic Background with Ambient Glows & Noise Texture */}
      <FloatingBackground />

      {/* Hero Section */}
      <Hero />

      {/* Engineering & Ecosystem Ticker Bar */}
      <HeroTicker />

      {/* Section 1: What Is KodeToMates? */}
      <WhatIsKodeToMates />

      {/* Section 2: What We Do */}
      <LazySection
        title="What We Do"
        tag="SERVICES:EXPLORATION"
        minHeight="540px"
        skeletonCards={4}
      >
        <WhatWeDo />
      </LazySection>

      {/* Section: Technologies We Are Using */}
      <LazySection
        title="Technologies We Are Using"
        tag="TECH:ECOSYSTEM"
        minHeight="560px"
        skeletonCards={4}
      >
        <TechnologiesSection />
      </LazySection>

      {/* Section 3: Built by KodeToMates */}
      <BuiltByKodeToMates />

      {/* Section 3.5: Our Clients' Websites */}
      <LazySection
        title="Our Clients' Websites"
        tag="CLIENTS:SHOWCASE"
        minHeight="520px"
        skeletonCards={2}
      >
        <OurClientsWebsites />
      </LazySection>

      {/* Section 4: Testimonials (temporarily hidden) */}
      {/* <LazySection
        title="Testimonials"
        tag="COMMUNITY:VOICES"
        minHeight="600px"
        skeletonCards={1}
      >
        <TestimonialsSection wrapperBg="bg-[#12111A]" />
      </LazySection> */}

      {/* Section 5: Power BI & BI Partner Spotlight (DataLive Intelligence) */}
      <LazySection
        title="Power BI & BI Partner"
        tag="PARTNER:DATALIVE"
        minHeight="480px"
        skeletonCards={1}
      >
        <DataLivePartnerSection />
      </LazySection>

      {/* Section 6: Frequently Asked Questions (FAQ) — rendered immediately in SSR HTML before final CTA */}
      <LazySection
        title="FAQ"
        tag="KNOWLEDGE:FAQ"
        minHeight="460px"
        skeletonCards={2}
        immediate={true}
      >
        <FAQSection />
      </LazySection>

      {/* Section 7: Join KodeToMates CTA */}
      <LazySection
        title="Join KodeToMates"
        tag="COMMUNITY:ONBOARDING"
        minHeight="380px"
        skeletonCards={1}
      >
        <FinalCTASection />
      </LazySection>

      {/* Section 8: Contact Us (Directly above/before the footer) */}
      <LazySection
        title="Contact Us"
        tag="COMMUNITY:CONTACT"
        minHeight="580px"
        skeletonCards={1}
      >
        <HomeContactSection />
      </LazySection>
    </div>
  )
}
