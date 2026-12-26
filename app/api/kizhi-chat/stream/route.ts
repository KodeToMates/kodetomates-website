import { NextRequest } from 'next/server';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

function encodeSseEvent(event: string, data: unknown): string {
  return `event: ${event}\ndata: ${JSON.stringify(data)}\n\n`;
}

/**
 * Proxies Server-Sent Events from the Rust AI backend (`/v1/chat/stream`).
 * If the Rust backend is unavailable, falls back cleanly to `/api/kizhi-chat`
 * and emits the same `meta` / `delta` / `done` SSE event contract.
 */
export async function POST(req: NextRequest) {
  let body: {
    message?: unknown;
    history?: unknown;
    conversationId?: unknown;
    sessionId?: unknown;
  };

  try {
    body = await req.json();
  } catch {
    return new Response(JSON.stringify({ error: 'Invalid JSON body.' }), {
      status: 400,
      headers: { 'Content-Type': 'application/json' },
    });
  }

  const trimmedMessage =
    typeof body.message === 'string' ? body.message.trim().slice(0, 1500) : '';
  if (!trimmedMessage) {
    return new Response(JSON.stringify({ error: 'Message cannot be empty.' }), {
      status: 400,
      headers: { 'Content-Type': 'application/json' },
    });
  }

  const rustAiUrl = process.env.RUST_AI_URL?.trim().replace(/\/+$/, '');
  if (rustAiUrl) {
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 30_000);
    try {
      const rustHeaders: Record<string, string> = {
        'Content-Type': 'application/json',
        Accept: 'text/event-stream',
      };
      const rustApiKey = process.env.RUST_AI_API_KEY?.trim();
      if (rustApiKey) {
        rustHeaders['X-AI-Service-Key'] = rustApiKey;
      }
      const forwardedFor = req.headers.get('x-forwarded-for') || req.headers.get('x-real-ip');
      if (forwardedFor) {
        rustHeaders['X-Forwarded-For'] = forwardedFor;
      }

      const rustRes = await fetch(`${rustAiUrl}/v1/chat/stream`, {
        method: 'POST',
        headers: rustHeaders,
        signal: controller.signal,
        body: JSON.stringify({
          message: trimmedMessage,
          history: Array.isArray(body.history) ? body.history : [],
          conversation_id:
            typeof body.conversationId === 'string' ? body.conversationId : undefined,
          session_id: typeof body.sessionId === 'string' ? body.sessionId : undefined,
        }),
      });

      if (rustRes.ok && rustRes.body) {
        clearTimeout(timeout);
        return new Response(rustRes.body, {
          status: 200,
          headers: {
            'Content-Type': 'text/event-stream; charset=utf-8',
            'Cache-Control': 'no-cache, no-transform',
            Connection: 'keep-alive',
            'X-Kizhi-Backend': 'rust-ai-stream',
          },
        });
      }

      console.warn(
        `[Kizhi Stream Proxy] Rust stream returned ${rustRes.status}, falling back to /api/kizhi-chat.`
      );
    } catch (err) {
      console.warn(
        '[Kizhi Stream Proxy] Rust stream unreachable, falling back to /api/kizhi-chat:',
        err
      );
    } finally {
      clearTimeout(timeout);
    }
  }

  // Fallback: call single-shot /api/kizhi-chat and emit compatible SSE events
  const fallbackUrl = new URL('/api/kizhi-chat', req.url);
  const encoder = new TextEncoder();

  const stream = new ReadableStream({
    async start(streamController) {
      try {
        const res = await fetch(fallbackUrl, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            message: trimmedMessage,
            history: Array.isArray(body.history) ? body.history : [],
            conversationId: body.conversationId,
            sessionId: body.sessionId,
          }),
        });

        if (!res.ok) {
          const errText = await res.text().catch(() => 'Upstream error');
          streamController.enqueue(
            encoder.encode(encodeSseEvent('error', { error: errText }))
          );
          streamController.close();
          return;
        }

        const data = await res.json();
        const reply: string = data.reply || '';

        streamController.enqueue(
          encoder.encode(
            encodeSseEvent('meta', {
              conversationId: data.conversationId,
              model: data.model,
              actionLinks: data.actionLinks ?? [],
              sources: data.sources ?? [],
              backend: data.backend ?? 'fallback',
            })
          )
        );

        if (reply) {
          streamController.enqueue(
            encoder.encode(encodeSseEvent('delta', { text: reply }))
          );
        }

        streamController.enqueue(
          encoder.encode(
            encodeSseEvent('done', {
              reply,
              model: data.model,
              actionLinks: data.actionLinks ?? [],
              sources: data.sources ?? [],
              conversationId: data.conversationId,
              messageId: data.messageId,
              latencyMs: data.latencyMs,
            })
          )
        );
      } catch (err) {
        const msg = err instanceof Error ? err.message : 'Stream fallback failed';
        streamController.enqueue(encoder.encode(encodeSseEvent('error', { error: msg })));
      } finally {
        streamController.close();
      }
    },
  });

  return new Response(stream, {
    status: 200,
    headers: {
      'Content-Type': 'text/event-stream; charset=utf-8',
      'Cache-Control': 'no-cache, no-transform',
      Connection: 'keep-alive',
      'X-Kizhi-Backend': 'fallback-stream',
    },
  });
}
