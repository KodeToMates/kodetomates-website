'use client';

import React, { useState, useRef, useEffect, useCallback } from 'react';
import { KizhiChatTrigger } from './KizhiChatTrigger';
import { KizhiChatWindow } from './KizhiChatWindow';
import { FloatingInstagramButton } from '@/components/common/FloatingInstagramButton';
import { ChatMessage } from './types';
import { INITIAL_GREETING_MESSAGE, sendChatMessage } from '@/lib/ai/kizhiService';

export function KizhiChatWidget() {
  const [isOpen, setIsOpen] = useState(false);
  const [messages, setMessages] = useState<ChatMessage[]>([INITIAL_GREETING_MESSAGE]);
  const [isLoading, setIsLoading] = useState(false);
  const [hasUnread, setHasUnread] = useState(false);

  // Refs prevent stale closures on rapid sends, mid-flight resets, or closing while thinking
  const isOpenRef = useRef(isOpen);
  const messagesRef = useRef(messages);
  const requestIdRef = useRef(0);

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
      if (next) setHasUnread(false);
      return next;
    });
  }, []);

  const handleSendMessage = useCallback(async (text: string) => {
    const trimmed = text.trim();
    if (!trimmed) return;

    const currentRequestId = ++requestIdRef.current;
    const historySnapshot = messagesRef.current;

    const userMsg: ChatMessage = {
      id: `user-${Date.now()}-${currentRequestId}`,
      sender: 'user',
      text: trimmed,
      timestamp: formatCurrentTime(),
    };

    setMessages((prev) => [...prev, userMsg]);
    setIsLoading(true);

    try {
      const reply = await sendChatMessage(trimmed, historySnapshot);

      // Ignore responses from conversations that were reset mid-flight
      if (requestIdRef.current !== currentRequestId) return;

      const kizhiMsg: ChatMessage = {
        id: `kizhi-${Date.now()}-${currentRequestId}`,
        sender: 'kizhi',
        text: reply.text,
        timestamp: formatCurrentTime(),
        actionLinks: reply.actionLinks,
      };

      setMessages((prev) => [...prev, kizhiMsg]);

      if (!isOpenRef.current) {
        setHasUnread(true);
      }
    } catch (err) {
      if (requestIdRef.current !== currentRequestId) return;
      console.error('Failed to get Kizhi chat response:', err);
      const fallbackMsg: ChatMessage = {
        id: `kizhi-error-${Date.now()}-${currentRequestId}`,
        sender: 'kizhi',
        text: "I ran into a brief hiccup. Please try again or email **kodetomates@gmail.com**.",
        timestamp: formatCurrentTime(),
        actionLinks: [{ label: 'Contact Us', href: '/contact' }],
      };
      setMessages((prev) => [...prev, fallbackMsg]);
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

      <KizhiChatWindow
        isOpen={isOpen}
        onClose={handleClose}
        messages={messages}
        onSendMessage={handleSendMessage}
        onReset={handleReset}
        isLoading={isLoading}
      />
    </>
  );
}

export default KizhiChatWidget;
