import { ChatMessage, ActionLink } from '@/components/ai/types';

export const INITIAL_GREETING_MESSAGE: ChatMessage = {
  id: 'welcome-kizhi',
  sender: 'kizhi',
  text: "Vanakkam! I'm **Kizhi 🦜**, KodeToMates' AI copilot. Ask me about **website builds**, **redesigns**, **technical SEO**, or **interactive digital invitations** — I'll point you in the right direction.",
  timestamp: 'Just now',
  actionLinks: [
    { label: 'Explore Services', href: '/what-we-do' },
    { label: 'Get in Touch', href: '/contact' },
  ],
};

export const QUICK_PROMPTS = [
  {
    id: 'services',
    label: '✨ What services do you offer?',
    query: 'What services do you offer at KodeToMates?',
  },
  {
    id: 'redesign',
    label: '🔄 Website Redesign',
    query: 'How does your website redesign process work?',
  },
  {
    id: 'seo',
    label: '📈 Technical SEO',
    query: 'What is included in your technical SEO service?',
  },
  {
    id: 'invitations',
    label: '💌 Digital Invitations',
    query: 'Tell me about your interactive digital invitations.',
  },
  {
    id: 'stack',
    label: '⚡ Tech Stack',
    query: 'What technologies and frameworks do you use?',
  },
  {
    id: 'contact',
    label: '📬 Get a Quote',
    query: 'How do I start a project or request a quote?',
  },
];

interface IntentResponse {
  text: string;
  actionLinks?: ActionLink[];
}

/**
 * Local fallback response engine used only if /api/kizhi-chat is temporarily unavailable or rate-limited.
 */
function resolveFallbackResponse(query: string): IntentResponse {
  const q = query.toLowerCase().trim();

  if (q.includes('invitation') || q.includes('rsvp') || q.includes('wedding') || q.includes('event')) {
    return {
      text: "We craft interactive mobile invitations with live RSVP, Maps, calendar sync, and WhatsApp sharing — delivered in **2–3 days**.",
      actionLinks: [
        { label: 'Explore Digital Invitations', href: '/what-we-do/digital-invitation' },
        { label: 'Start Your Enquiry', href: '/contact' },
      ],
    };
  }

  if (q.includes('redesign') || q.includes('moderniz') || q.includes('dated') || q.includes('rebuild')) {
    return {
      text: "We revamp dated sites into fast **Next.js 16** platforms with modern UI/UX and zero-downtime SEO migration.",
      actionLinks: [
        { label: 'Website Redesign Scope', href: '/what-we-do/website-redesign' },
        { label: 'Request Redesign Audit', href: '/contact' },
      ],
    };
  }

  if (q.includes('seo') || q.includes('search engine') || q.includes('rank') || q.includes('google') || q.includes('traffic')) {
    return {
      text: "Our SEO covers technical audits, Core Web Vitals, JSON-LD schema, sitemaps, and high-intent keyword strategy.",
      actionLinks: [
        { label: 'Explore Technical SEO', href: '/what-we-do/seo' },
        { label: 'Request Free SEO Audit', href: '/contact' },
      ],
    };
  }

  if (q.includes('stack') || q.includes('tech') || q.includes('framework') || q.includes('next') || q.includes('react') || q.includes('code')) {
    return {
      text: "We mainly build with **Next.js 16**, **React 19**, **TypeScript**, **Tailwind CSS v4**, Framer Motion, and GSAP.",
      actionLinks: [
        { label: 'Explore Website Dev', href: '/what-we-do/website-dev' },
        { label: 'View Projects', href: '/projects' },
      ],
    };
  }

  if (q.includes('service') || q.includes('what do you do') || q.includes('offer')) {
    return {
      text: "We offer **Website Development**, **Website Redesign**, **Technical SEO**, and **Digital Invitations**.",
      actionLinks: [
        { label: 'View All Services', href: '/what-we-do' },
        { label: 'Start a Project', href: '/contact' },
      ],
    };
  }

  if (q.includes('price') || q.includes('cost') || q.includes('quote') || q.includes('hire') || q.includes('contact') || q.includes('start') || q.includes('budget')) {
    return {
      text: "Every project is custom-scoped — no fixed price list. Drop your details on our Contact page or email **kodetomates@gmail.com** for a quote within 24–48 hours.",
      actionLinks: [{ label: 'Start Your Enquiry', href: '/contact' }],
    };
  }

  if (q.includes('community') || q.includes('join') || q.includes('team') || q.includes('about')) {
    return {
      text: "**KodeToMates** is a collaborative tech community & web engineering studio in Tamil Nadu, working with clients worldwide.",
      actionLinks: [
        { label: 'About KodeToMates', href: '/about' },
        { label: 'Explore Community', href: '/community' },
      ],
    };
  }

  if (/^(hi|hello|hey|vanakkam)\b/.test(q)) {
    return {
      text: "Vanakkam! 🦜 How can I help you today — web dev, redesign, SEO, or digital invitations?",
      actionLinks: [
        { label: 'Explore Services', href: '/what-we-do' },
        { label: 'Get in Touch', href: '/contact' },
      ],
    };
  }

  return {
    text: "I'm having a brief connection hiccup. Email **kodetomates@gmail.com** or message us on our Contact page for a quick reply.",
    actionLinks: [
      { label: 'Talk to Our Team', href: '/contact' },
      { label: 'Explore Services', href: '/what-we-do' },
    ],
  };
}

/**
 * Main chat dispatch function.
 * Connects directly to the live Groq-powered Next.js API route (/api/kizhi-chat).
 * Falls back to the local response helper if offline or rate-limited.
 */
export async function sendChatMessage(query: string, history: ChatMessage[] = []): Promise<IntentResponse> {
  const isBackendEnabled = process.env.NEXT_PUBLIC_ENABLE_AI_BACKEND !== 'false';

  if (isBackendEnabled) {
    try {
      const response = await fetch('/api/kizhi-chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ message: query, history }),
      });

      if (response.ok) {
        const data = await response.json();
        if (data.reply || data.text) {
          return {
            text: data.reply || data.text,
            actionLinks: data.actionLinks,
          };
        }
      } else {
        console.warn(`Kizhi API returned ${response.status}, falling back to local response helper.`);
      }
    } catch (err) {
      console.warn('Kizhi AI API request error, falling back to local helper:', err);
    }
  }

  await new Promise((resolve) => setTimeout(resolve, 350));
  return resolveFallbackResponse(query);
}
