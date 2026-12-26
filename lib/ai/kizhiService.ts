import { ChatMessage, ActionLink, SourceRef } from '@/components/ai/types';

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
  sources?: SourceRef[];
  conversationId?: string;
  messageId?: number;
  backend?: string;
}

export interface StreamHandlers {
  onMeta?: (meta: {
    conversationId?: string;
    actionLinks?: ActionLink[];
    sources?: SourceRef[];
    backend?: string;
  }) => void;
  onDelta?: (text: string) => void;
}

export interface ChatContextIds {
  sessionId?: string;
  conversationId?: string;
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
 * Routes through Next.js /api/kizhi-chat (which proxies to the Rust AI backend when
 * RUST_AI_URL is configured, and falls back to direct Groq or local responses).
 */
export async function sendChatMessage(
  query: string,
  history: ChatMessage[] = [],
  context: ChatContextIds = {}
): Promise<IntentResponse> {
  const isBackendEnabled = process.env.NEXT_PUBLIC_ENABLE_AI_BACKEND !== 'false';

  if (isBackendEnabled) {
    try {
      const response = await fetch('/api/kizhi-chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          message: query,
          history,
          sessionId: context.sessionId,
          conversationId: context.conversationId,
        }),
      });

      if (response.ok) {
        const data = await response.json();
        if (data.reply || data.text) {
          return {
            text: data.reply || data.text,
            actionLinks: data.actionLinks,
            sources: data.sources,
            conversationId: data.conversationId,
            messageId: data.messageId,
            backend: data.backend,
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

/**
 * Streaming SSE chat dispatch via `/api/kizhi-chat/stream` (Rust AI `/v1/chat/stream`).
 * Calls `onDelta` token-by-token as words arrive, falling back cleanly if unavailable.
 */
export async function sendChatMessageStream(
  query: string,
  history: ChatMessage[] = [],
  context: ChatContextIds = {},
  handlers: StreamHandlers = {}
): Promise<IntentResponse> {
  const isBackendEnabled = process.env.NEXT_PUBLIC_ENABLE_AI_BACKEND !== 'false';
  if (!isBackendEnabled) {
    await new Promise((resolve) => setTimeout(resolve, 300));
    const fallback = resolveFallbackResponse(query);
    handlers.onDelta?.(fallback.text);
    return fallback;
  }

  try {
    const response = await fetch('/api/kizhi-chat/stream', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Accept: 'text/event-stream',
      },
      body: JSON.stringify({
        message: query,
        history,
        sessionId: context.sessionId,
        conversationId: context.conversationId,
      }),
    });

    if (!response.ok || !response.body) {
      return sendChatMessage(query, history, context);
    }

    const reader = response.body.getReader();
    const decoder = new TextDecoder();
    let buffer = '';
    let accumulated = '';
    let finalMeta: IntentResponse = { text: '' };
    let sawError = false;

    const processBlock = (block: string) => {
      let eventName = 'message';
      const dataLines: string[] = [];

      for (const rawLine of block.split('\n')) {
        const line = rawLine.trimEnd();
        if (line.startsWith('event:')) {
          eventName = line.slice(6).trim();
        } else if (line.startsWith('data:')) {
          dataLines.push(line.slice(5).trim());
        }
      }

      if (dataLines.length === 0) return;
      let parsed: Record<string, unknown>;
      try {
        parsed = JSON.parse(dataLines.join('\n')) as Record<string, unknown>;
      } catch {
        return;
      }

      if (eventName === 'meta') {
        const meta = {
          conversationId:
            typeof parsed.conversationId === 'string' ? parsed.conversationId : undefined,
          actionLinks: Array.isArray(parsed.actionLinks)
            ? (parsed.actionLinks as ActionLink[])
            : undefined,
          sources: Array.isArray(parsed.sources) ? (parsed.sources as SourceRef[]) : undefined,
          backend: typeof parsed.backend === 'string' ? parsed.backend : undefined,
        };
        finalMeta = { ...finalMeta, ...meta };
        handlers.onMeta?.(meta);
      } else if (eventName === 'delta') {
        if (typeof parsed.text === 'string' && parsed.text.length > 0) {
          accumulated += parsed.text;
          handlers.onDelta?.(parsed.text);
        }
      } else if (eventName === 'done') {
        const reply =
          typeof parsed.reply === 'string' && parsed.reply.trim()
            ? parsed.reply
            : accumulated;
        finalMeta = {
          text: reply,
          actionLinks: Array.isArray(parsed.actionLinks)
            ? (parsed.actionLinks as ActionLink[])
            : finalMeta.actionLinks,
          sources: Array.isArray(parsed.sources)
            ? (parsed.sources as SourceRef[])
            : finalMeta.sources,
          conversationId:
            typeof parsed.conversationId === 'string'
              ? parsed.conversationId
              : finalMeta.conversationId,
          messageId: typeof parsed.messageId === 'number' ? parsed.messageId : undefined,
          backend: finalMeta.backend,
        };
      } else if (eventName === 'error') {
        sawError = true;
      }
    };

    while (true) {
      const { value, done } = await reader.read();
      if (done) break;
      buffer += decoder.decode(value, { stream: true }).replace(/\r\n/g, '\n');

      let sepIndex = buffer.indexOf('\n\n');
      while (sepIndex !== -1) {
        const block = buffer.slice(0, sepIndex).trim();
        buffer = buffer.slice(sepIndex + 2);
        if (block) processBlock(block);
        sepIndex = buffer.indexOf('\n\n');
      }
    }

    if (buffer.trim()) {
      processBlock(buffer.trim());
    }

    const finalText = (finalMeta.text || accumulated).trim();
    if (sawError && !finalText) {
      return sendChatMessage(query, history, context);
    }
    if (!finalText) {
      return sendChatMessage(query, history, context);
    }

    return { ...finalMeta, text: finalText };
  } catch (err) {
    console.warn('Kizhi stream error, falling back to single-shot chat:', err);
    return sendChatMessage(query, history, context);
  }
}
