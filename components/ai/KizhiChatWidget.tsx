'use client';

import React, { useState, useRef, useEffect, useCallback } from 'react';
import dynamic from 'next/dynamic';
import { KizhiChatTrigger } from './KizhiChatTrigger';
import { FloatingInstagramButton } from '@/components/common/FloatingInstagramButton';
import { ChatMessage } from './types';
import { INITIAL_GREETING_MESSAGE, sendChatMessageStream } from '@/lib/ai/kizhiService';

const KizhiChatWindow = dynamic(
  () => import('./KizhiChatWindow').then((m) => m.KizhiChatWindow),
  { ssr: false }
);

export function KizhiChatWidget() {
  const [isOpen, setIsOpen] = useState(false);
  const [hasOpened, setHasOpened] = useState(false);
  const [messages, setMessages] = useState<ChatMessage[]>([INITIAL_GREETING_MESSAGE]);
  const [isLoading, setIsLoading] = useState(false);
  const [hasUnread, setHasUnread] = useState(false);

  // Refs prevent stale closures on rapid sends, mid-flight resets, or closing while thinking
  const isOpenRef = useRef(isOpen);
  const messagesRef = useRef(messages);
  const requestIdRef = useRef(0);
  const sessionIdRef = useRef<string | null>(null);
  const conversationIdRef = useRef<string | undefined>(undefined);

  const getSessionId = () => {
    if (sessionIdRef.current) return sessionIdRef.current;
    if (typeof window === 'undefined') return 'ssr-session';
    const key = 'kizhi_session_id';
    try {
      const existing = sessionStorage.getItem(key);
      if (existing) {
        sessionIdRef.current = existing;
        return existing;
      }
      const created =
        typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function'
          ? crypto.randomUUID()
          : `sess-${Date.now()}-${Math.random().toString(36).slice(2, 10)}`;
      sessionStorage.setItem(key, created);
      sessionIdRef.current = created;
      return created;
    } catch {
      const fallback = `sess-${Date.now()}`;
      sessionIdRef.current = fallback;
      return fallback;
    }
  };

  useEffect(() => {
    isOpenRef.current = isOpen;
  }, [isOpen]);

  useEffect(() => {
    messagesRef.current = messages;
  }, [messages]);

  const formatCurrentTime = () =>
    new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });

  const handleClose = useCallback(() => {
    setIsOpen(false);
  }, []);

  const handleToggle = useCallback(() => {
    setIsOpen((prev) => {
      const next = !prev;
      if (next) {
        setHasUnread(false);
        setHasOpened(true);
      }
      return next;
    });
  }, []);

  const handleSendMessage = useCallback(async (text: string) => {
    const trimmed = text.trim();
    if (!trimmed) return;

    const currentRequestId = ++requestIdRef.current;
    const historySnapshot = messagesRef.current;
    const nowLabel = formatCurrentTime();
    const assistantMsgId = `kizhi-${Date.now()}-${currentRequestId}`;
    let streamBubbleMounted = false;

    const userMsg: ChatMessage = {
      id: `user-${Date.now()}-${currentRequestId}`,
      sender: 'user',
      text: trimmed,
      timestamp: nowLabel,
    };

    setMessages((prev) => [...prev, userMsg]);
    setIsLoading(true);

    try {
      const reply = await sendChatMessageStream(
        trimmed,
        historySnapshot,
        {
          sessionId: getSessionId(),
          conversationId: conversationIdRef.current,
        },
        {
          onMeta: (meta) => {
            if (requestIdRef.current !== currentRequestId) return;
            if (meta.conversationId) {
              conversationIdRef.current = meta.conversationId;
            }
          },
          onDelta: (delta) => {
            if (requestIdRef.current !== currentRequestId) return;
            if (!streamBubbleMounted) {
              streamBubbleMounted = true;
              setIsLoading(false);
              setMessages((prev) => [
                ...prev,
                {
                  id: assistantMsgId,
                  sender: 'kizhi',
                  text: delta,
                  timestamp: formatCurrentTime(),
                  isStreaming: true,
                },
              ]);
            } else {
              setMessages((prev) =>
                prev.map((m) =>
                  m.id === assistantMsgId ? { ...m, text: m.text + delta } : m
                )
              );
            }
          },
        }
      );

      if (requestIdRef.current !== currentRequestId) return;

      if (reply.conversationId) {
        conversationIdRef.current = reply.conversationId;
      }

      if (streamBubbleMounted) {
        setMessages((prev) =>
          prev.map((m) =>
            m.id === assistantMsgId
              ? {
                  ...m,
                  text: reply.text,
                  actionLinks: reply.actionLinks,
                  sources: reply.sources,
                  messageId: reply.messageId,
                  isStreaming: false,
                }
              : m
          )
        );
      } else {
        setMessages((prev) => [
          ...prev,
          {
            id: assistantMsgId,
            sender: 'kizhi',
            text: reply.text,
            timestamp: formatCurrentTime(),
            actionLinks: reply.actionLinks,
            sources: reply.sources,
            messageId: reply.messageId,
            isStreaming: false,
          },
        ]);
      }

      if (!isOpenRef.current) {
        setHasUnread(true);
      }
    } catch (err) {
      if (requestIdRef.current !== currentRequestId) return;
      console.error('Failed to get Kizhi chat response:', err);
      const errorText =
        "I ran into a brief hiccup. Please try again or email **kodetomates@gmail.com**.";
      if (streamBubbleMounted) {
        setMessages((prev) =>
          prev.map((m) =>
            m.id === assistantMsgId
              ? {
                  ...m,
                  text: errorText,
                  actionLinks: [{ label: 'Contact Us', href: '/contact' }],
                  isStreaming: false,
                }
              : m
          )
        );
      } else {
        setMessages((prev) => [
          ...prev,
          {
            id: assistantMsgId,
            sender: 'kizhi',
            text: errorText,
            timestamp: formatCurrentTime(),
            actionLinks: [{ label: 'Contact Us', href: '/contact' }],
          },
        ]);
      }
      if (!isOpenRef.current) {
        setHasUnread(true);
      }
    } finally {
      if (requestIdRef.current === currentRequestId) {
        setIsLoading(false);
      }
    }
  }, []);

  const handleReset = useCallback(() => {
    requestIdRef.current += 1;
    conversationIdRef.current = undefined;
    setIsLoading(false);
    setHasUnread(false);
    setMessages([
      {
        ...INITIAL_GREETING_MESSAGE,
        id: `welcome-${Date.now()}`,
        timestamp: formatCurrentTime(),
      },
    ]);
  }, []);

  // Close popup on Escape key
  useEffect(() => {
    if (!isOpen) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setIsOpen(false);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen]);

  return (
    <>
      <FloatingInstagramButton isVisible={!isOpen} />

      <KizhiChatTrigger
        isOpen={isOpen}
        onToggle={handleToggle}
        hasUnread={hasUnread}
      />

      {hasOpened && (
        <KizhiChatWindow
          isOpen={isOpen}
          onClose={handleClose}
          messages={messages}
          onSendMessage={handleSendMessage}
          onReset={handleReset}
          isLoading={isLoading}
        />
      )}
    </>
  );
}

export default KizhiChatWidget;
