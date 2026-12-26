'use client';

import React, { useState, useRef, useEffect } from 'react';
import Link from 'next/link';
import { motion, AnimatePresence, useReducedMotion } from 'framer-motion';
import {
  Send,
  X,
  RotateCcw,
  ArrowUpRight,
  User,
} from 'lucide-react';
import { ChatMessage, QuickPrompt } from './types';
import { QUICK_PROMPTS } from '@/lib/ai/kizhiService';

interface KizhiChatWindowProps {
  isOpen: boolean;
  onClose: () => void;
  messages: ChatMessage[];
  onSendMessage: (text: string) => void;
  onReset: () => void;
  isLoading: boolean;
}

export function KizhiChatWindow({
  isOpen,
  onClose,
  messages,
  onSendMessage,
  onReset,
  isLoading,
}: KizhiChatWindowProps) {
  const [inputText, setInputText] = useState('');
  const [resetSpinKey, setResetSpinKey] = useState(0);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const wasLoadingRef = useRef(false);
  const shouldReduceMotion = useReducedMotion();

  const focusInputIfFinePointer = () => {
    if (typeof window === 'undefined') return;
    if (window.matchMedia('(pointer: fine)').matches) {
      inputRef.current?.focus({ preventScroll: true });
    }
  };

  const hasUserMessages = messages.some((m) => m.sender === 'user');

  // Auto-scroll to bottom when messages change, loading toggles, or window opens
  useEffect(() => {
    if (!isOpen) return;
    const id = requestAnimationFrame(() => {
      messagesEndRef.current?.scrollIntoView({
        behavior: shouldReduceMotion ? 'auto' : 'smooth',
      });
    });
    return () => cancelAnimationFrame(id);
  }, [messages, isLoading, isOpen, shouldReduceMotion]);

  // Auto-focus input after the open animation settles
  useEffect(() => {
    if (!isOpen) return;
    const timer = setTimeout(() => {
      inputRef.current?.focus({ preventScroll: true });
    }, 220);
    return () => clearTimeout(timer);
  }, [isOpen]);

  // Keep desktop cursor ready in the input right after Kizhi finishes replying
  useEffect(() => {
    if (wasLoadingRef.current && !isLoading && isOpen) {
      const id = requestAnimationFrame(() => {
        focusInputIfFinePointer();
      });
      wasLoadingRef.current = isLoading;
      return () => cancelAnimationFrame(id);
    }
    wasLoadingRef.current = isLoading;
  }, [isLoading, isOpen]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!inputText.trim() || isLoading) return;
    onSendMessage(inputText.trim());
    setInputText('');
    requestAnimationFrame(() => {
      inputRef.current?.focus({ preventScroll: true });
    });
  };

  const handleQuickPromptClick = (prompt: QuickPrompt) => {
    if (isLoading) return;
    onSendMessage(prompt.query);
    requestAnimationFrame(() => {
      focusInputIfFinePointer();
    });
  };

  const handleResetClick = () => {
    setResetSpinKey((k) => k + 1);
    onReset();
    requestAnimationFrame(() => {
      focusInputIfFinePointer();
    });
  };

  return (
    <AnimatePresence>
      {isOpen && (
          /* Soft Mobile Scrim (tap outside to close on small screens without dimming desktop) */
          <motion.div
            key="kizhi-mobile-scrim"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.22 }}
            onClick={onClose}
            aria-hidden="true"
            className="fixed inset-0 z-40 bg-black/30 backdrop-blur-[2px] sm:hidden"
          />
      )}
      {isOpen && (
          /* Main Floating Chat Window — blooms directly out of the bottom-right launcher */
          <motion.div
            key="kizhi-chat-window"
            role="dialog"
            aria-labelledby="kizhi-chat-title"
            aria-modal="true"
            initial={
              shouldReduceMotion
                ? { opacity: 0 }
                : {
                    opacity: 0,
                    scale: 0.78,
                    y: 26,
                    clipPath: 'inset(14% 0% 0% 0% round 28px)',
                    filter: 'blur(6px)',
                  }
            }
            animate={
              shouldReduceMotion
                ? { opacity: 1 }
                : {
                    opacity: 1,
                    scale: 1,
                    y: 0,
                    clipPath: 'inset(0% 0% 0% 0% round 28px)',
                    filter: 'blur(0px)',
                  }
            }
            exit={
              shouldReduceMotion
                ? { opacity: 0 }
                : {
                    opacity: 0,
                    scale: 0.84,
                    y: 18,
                    clipPath: 'inset(12% 0% 0% 0% round 28px)',
                    filter: 'blur(4px)',
                  }
            }
            transition={{
              type: 'spring',
              stiffness: 340,
              damping: 28,
              mass: 0.85,
              opacity: { duration: 0.22, ease: [0.16, 1, 0.3, 1] },
              filter: { duration: 0.22, ease: [0.16, 1, 0.3, 1] },
              clipPath: { duration: 0.32, ease: [0.16, 1, 0.3, 1] },
            }}
            style={{ transformOrigin: 'calc(100% - 36px) calc(100% + 28px)' }}
            className="fixed bottom-20 right-4 sm:bottom-[92px] sm:right-7 z-50 w-[calc(100vw-2rem)] sm:w-[416px] h-[560px] sm:h-[600px] max-h-[calc(100dvh-7rem)] rounded-[28px] overflow-hidden bg-white border border-[#E8E2D9] shadow-[0_28px_80px_rgba(20,18,16,0.28),0_8px_28px_rgba(228,82,27,0.14)] flex flex-col will-change-transform select-text"
          >
            {/* ========================================================
                1. OBSIDIAN BRAND HEADER WITH AMBIENT CORAL AURA
               ======================================================== */}
            <div className="relative px-5 py-4 bg-[#141210] text-white flex items-center justify-between overflow-hidden shrink-0">
              {/* Ambient animated sunset-to-berry glow */}
              <motion.div
                aria-hidden="true"
                className="pointer-events-none absolute -top-12 -left-10 w-48 h-48 rounded-full blur-3xl opacity-45"
                style={{
                  background:
                    'radial-gradient(circle, #FF914D 0%, #E4521B 45%, #AB003E 100%)',
                }}
                animate={
                  shouldReduceMotion
                    ? undefined
                    : { x: [0, 18, 0], scale: [1, 1.12, 1], opacity: [0.4, 0.55, 0.4] }
                }
                transition={{ duration: 7, repeat: Infinity, ease: 'easeInOut' }}
              />
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-x-0 bottom-0 h-px bg-gradient-to-r from-transparent via-[#E4521B]/60 to-transparent"
              />

              <motion.div
                initial={shouldReduceMotion ? false : { opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.08, duration: 0.28, ease: [0.16, 1, 0.3, 1] }}
                className="relative z-10 flex items-center gap-3"
              >
                {/* Kizhi Avatar Badge with playful greeting wiggle on open */}
                <motion.div
                  initial={shouldReduceMotion ? false : { scale: 0.6, rotate: -18 }}
                  animate={
                    shouldReduceMotion
                      ? { scale: 1, rotate: 0 }
                      : { scale: 1, rotate: [0, -10, 8, -4, 0] }
                  }
                  transition={{
                    scale: { type: 'spring', stiffness: 420, damping: 20, delay: 0.1 },
                    rotate: { duration: 0.75, delay: 0.18, ease: 'easeInOut' },
                  }}
                  className="relative flex items-center justify-center w-11 h-11 rounded-2xl bg-gradient-to-tr from-[#FF914D] via-[#E4521B] to-[#AB003E] text-[22px] shadow-[0_8px_20px_rgba(228,82,27,0.45)] shrink-0 ring-1 ring-white/20"
                >
                  <span role="img" aria-label="Kizhi Parrot" className="leading-none">
                    🦜
                  </span>
                  <span className="absolute -bottom-0.5 -right-0.5 w-3 h-3 rounded-full bg-emerald-400 border-2 border-[#141210]" />
                </motion.div>

                <div>
                  <div className="flex items-center gap-2">
                    <h3
                      id="kizhi-chat-title"
                      className="font-sans font-bold text-[15.5px] text-white tracking-[-0.02em] leading-tight"
                    >
                      Kizhi
                    </h3>
                    <span className="px-1.5 py-0.5 rounded-full text-[9.5px] font-sans font-bold uppercase tracking-wider bg-[#E4521B]/25 text-[#FF914D] border border-[#FF914D]/30 leading-none">
                      AI Copilot
                    </span>
                  </div>
                  <p className="font-sans text-[11.5px] text-white/65 mt-0.5 flex items-center gap-1.5">
                    <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
                    <span>KodeToMates • Ready to help</span>
                  </p>
                </div>
              </motion.div>

              {/* Header Controls */}
              <div className="relative z-10 flex items-center gap-1">
                <button
                  type="button"
                  onClick={handleResetClick}
                  title="Restart conversation"
                  aria-label="Restart conversation"
                  className="p-2 rounded-xl text-white/65 hover:text-white hover:bg-white/10 transition-colors cursor-pointer"
                >
                  <motion.span
                    key={resetSpinKey}
                    initial={resetSpinKey === 0 || shouldReduceMotion ? false : { rotate: -360 }}
                    animate={{ rotate: 0 }}
                    transition={{ duration: 0.45, ease: [0.16, 1, 0.3, 1] }}
                    className="block"
                  >
                    <RotateCcw className="w-4 h-4" />
                  </motion.span>
                </button>

                <button
                  type="button"
                  onClick={onClose}
                  title="Close chat"
                  aria-label="Close chat"
                  className="p-2 rounded-xl text-white/65 hover:text-white hover:bg-white/10 transition-colors cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
            </div>

            {/* ========================================================
                2. MESSAGES STREAM (Warm Paper Surface)
               ======================================================== */}
            <div
              data-lenis-prevent
              className="flex-1 overflow-y-auto px-4 sm:px-5 py-4 space-y-4 font-sans text-sm bg-gradient-to-b from-[#FAF8F5] via-white to-[#FAF8F5]"
            >
              <AnimatePresence initial={true}>
                {messages.map((msg, idx) => {
                  const isUser = msg.sender === 'user';
                  const isInitialGreeting = idx === 0 && !isUser;

                  return (
                    <motion.div
                      key={msg.id}
                      layout="position"
                      initial={
                        shouldReduceMotion
                          ? { opacity: 0 }
                          : { opacity: 0, y: 12, scale: 0.96 }
                      }
                      animate={{ opacity: 1, y: 0, scale: 1 }}
                      transition={{
                        type: 'spring',
                        stiffness: 380,
                        damping: 28,
                        delay: isInitialGreeting ? 0.14 : 0,
                      }}
                      style={{
                        transformOrigin: isUser ? 'bottom right' : 'bottom left',
                      }}
                      className={`flex flex-col ${isUser ? 'items-end' : 'items-start'} space-y-1`}
                    >
                      <div
                        className={`flex items-end gap-2 max-w-[88%] ${
                          isUser ? 'flex-row-reverse' : 'flex-row'
                        }`}
                      >
                        {/* Sender Avatar */}
                        <div
                          className={`w-6.5 h-6.5 rounded-lg flex items-center justify-center shrink-0 text-xs shadow-xs ${
                            isUser
                              ? 'bg-[#141210] text-white'
                              : 'bg-gradient-to-tr from-[#FF914D] via-[#E4521B] to-[#AB003E] text-white'
                          }`}
                        >
                          {isUser ? <User className="w-3.5 h-3.5" /> : '🦜'}
                        </div>

                        {/* Message Bubble */}
                        <div
                          className={`px-4 py-3 text-[13.5px] sm:text-[14px] leading-relaxed ${
                            isUser
                              ? 'rounded-2xl rounded-br-sm bg-gradient-to-br from-[#E4521B] to-[#C83F0E] text-white shadow-[0_6px_18px_rgba(228,82,27,0.28)] font-medium'
                              : 'rounded-2xl rounded-bl-sm bg-white text-[#161413] border border-[#E8E2D9] shadow-[0_4px_16px_rgba(20,18,16,0.05)]'
                          }`}
                        >
                          <div className="space-y-1.5">
                            {renderFormattedText(msg.text, isUser, onClose)}
                            {msg.isStreaming && (
                              <span
                                aria-hidden="true"
                                className="inline-block w-1.5 h-3.5 rounded-[2px] bg-[#E4521B] animate-pulse align-middle ml-1"
                              />
                            )}
                          </div>

                          {/* RAG Source Chips */}
                          {!msg.isStreaming && msg.sources && msg.sources.length > 0 && (
                            <div className="mt-2.5 flex flex-wrap items-center gap-1">
                              <span className="text-[10px] font-sans font-semibold uppercase tracking-wider text-[#9A9188] mr-0.5">
                                Sources:
                              </span>
                              {msg.sources.map((src, srcIdx) =>
                                src.url && src.url.startsWith('/') ? (
                                  <Link
                                    key={`${msg.id}-src-${srcIdx}`}
                                    href={src.url}
                                    onClick={onClose}
                                    className="px-2 py-0.5 rounded-md text-[10.5px] font-sans font-medium bg-[#FAF8F5] text-[#6B645E] hover:text-[#E4521B] border border-[#E8E2D9] hover:border-[#E4521B]/40 transition-colors"
                                  >
                                    {src.title}
                                  </Link>
                                ) : (
                                  <span
                                    key={`${msg.id}-src-${srcIdx}`}
                                    className="px-2 py-0.5 rounded-md text-[10.5px] font-sans font-medium bg-[#FAF8F5] text-[#6B645E] border border-[#E8E2D9]"
                                  >
                                    {src.title}
                                  </span>
                                )
                              )}
                            </div>
                          )}

                          {/* Action Link Pills */}
                          {!msg.isStreaming && msg.actionLinks && msg.actionLinks.length > 0 && (
                            <div className="mt-3 pt-2.5 border-t border-[#F0EBE1] flex flex-wrap gap-1.5">
                              {msg.actionLinks.map((link, linkIdx) => (
                                <Link
                                  key={`${msg.id}-link-${linkIdx}`}
                                  href={link.href}
                                  onClick={onClose}
                                  className="group/link inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[11.5px] font-semibold bg-[#FAF8F5] hover:bg-[#E4521B] text-[#E4521B] hover:text-white transition-all duration-200 border border-[#E4521B]/25 hover:border-[#E4521B] shadow-2xs cursor-pointer"
                                >
                                  <span>{link.label}</span>
                                  <ArrowUpRight className="w-3 h-3 transition-transform duration-200 group-hover/link:translate-x-0.5 group-hover/link:-translate-y-0.5" />
                                </Link>
                              ))}
                            </div>
                          )}
                        </div>
                      </div>

                      <span className="text-[10px] font-mono text-[#948B82] px-9">
                        {msg.timestamp}
                      </span>
                    </motion.div>
                  );
                })}
              </AnimatePresence>

              {/* Inline Topic Starter Grid (before the user sends their first message) */}
              <AnimatePresence>
                {!hasUserMessages && !isLoading && (
                  <motion.div
                    key="kizhi-starter-grid"
                    initial={shouldReduceMotion ? { opacity: 0 } : { opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={shouldReduceMotion ? { opacity: 0 } : { opacity: 0, y: -6, scale: 0.98 }}
                    transition={{ duration: 0.28, ease: [0.16, 1, 0.3, 1], delay: 0.18 }}
                    className="pl-8 pt-1"
                  >
                    <p className="text-[11px] font-sans font-semibold uppercase tracking-wider text-[#9A9188] mb-2">
                      Popular questions
                    </p>
                    <div className="flex flex-wrap gap-1.5">
                      {QUICK_PROMPTS.map((prompt, idx) => (
                        <motion.button
                          key={prompt.id}
                          type="button"
                          onClick={() => handleQuickPromptClick(prompt)}
                          initial={shouldReduceMotion ? false : { opacity: 0, y: 8 }}
                          animate={{ opacity: 1, y: 0 }}
                          transition={{
                            delay: 0.22 + idx * 0.04,
                            duration: 0.26,
                            ease: [0.16, 1, 0.3, 1],
                          }}
                          whileHover={shouldReduceMotion ? undefined : { y: -1.5, scale: 1.02 }}
                          whileTap={shouldReduceMotion ? undefined : { scale: 0.97 }}
                          className="px-3 py-1.5 rounded-full bg-white hover:bg-[#141210] text-[#161413] hover:text-white text-[12px] font-sans font-medium transition-colors duration-200 border border-[#E8E2D9] hover:border-[#141210] shadow-[0_2px_8px_rgba(20,18,16,0.04)] cursor-pointer"
                        >
                          {prompt.label}
                        </motion.button>
                      ))}
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>

              {/* Thinking Indicator */}
              <AnimatePresence>
                {isLoading && (
                  <motion.div
                    key="kizhi-typing"
                    initial={shouldReduceMotion ? { opacity: 0 } : { opacity: 0, y: 10, scale: 0.95 }}
                    animate={{ opacity: 1, y: 0, scale: 1 }}
                    exit={shouldReduceMotion ? { opacity: 0 } : { opacity: 0, y: 6, scale: 0.95 }}
                    transition={{ type: 'spring', stiffness: 400, damping: 28 }}
                    className="flex items-center gap-2 text-xs text-[#8C847C]"
                  >
                    <div className="w-6.5 h-6.5 rounded-lg bg-gradient-to-tr from-[#FF914D] via-[#E4521B] to-[#AB003E] text-white flex items-center justify-center text-xs shrink-0 shadow-xs">
                      🦜
                    </div>
                    <div className="px-4 py-2.5 rounded-2xl rounded-bl-sm bg-white border border-[#E8E2D9] flex items-center gap-2 shadow-[0_4px_14px_rgba(20,18,16,0.05)]">
                      <span className="flex items-center gap-1" aria-hidden="true">
                        <span className="w-1.5 h-1.5 rounded-full bg-[#FF914D] animate-bounce [animation-delay:-0.3s]" />
                        <span className="w-1.5 h-1.5 rounded-full bg-[#E4521B] animate-bounce [animation-delay:-0.15s]" />
                        <span className="w-1.5 h-1.5 rounded-full bg-[#AB003E] animate-bounce" />
                      </span>
                      <span className="text-[12px] font-sans font-medium text-[#6B645E]">
                        Kizhi is thinking…
                      </span>
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>

              <div ref={messagesEndRef} />
            </div>

            {/* ========================================================
                3. COMPACT QUICK CHIPS (after conversation starts)
               ======================================================== */}
            <AnimatePresence>
              {hasUserMessages && (
                <motion.div
                  key="kizhi-compact-chips"
                  initial={shouldReduceMotion ? { opacity: 0 } : { opacity: 0, height: 0 }}
                  animate={{ opacity: 1, height: 'auto' }}
                  exit={shouldReduceMotion ? { opacity: 0 } : { opacity: 0, height: 0 }}
                  transition={{ duration: 0.22, ease: [0.16, 1, 0.3, 1] }}
                  data-lenis-prevent
                  className="px-4 py-2 border-t border-[#F0EBE1] bg-white overflow-x-auto [scrollbar-width:none] [&::-webkit-scrollbar]:hidden flex items-center gap-1.5 shrink-0 select-none"
                >
                  {QUICK_PROMPTS.map((prompt) => (
                    <button
                      key={prompt.id}
                      type="button"
                      onClick={() => handleQuickPromptClick(prompt)}
                      disabled={isLoading}
                      className="shrink-0 px-3 py-1 rounded-full bg-[#FAF8F5] hover:bg-[#E4521B] text-[#554E48] hover:text-white text-[11.5px] font-sans font-medium transition-colors border border-[#E8E2D9] hover:border-[#E4521B] cursor-pointer disabled:opacity-45"
                    >
                      {prompt.label}
                    </button>
                  ))}
                </motion.div>
              )}
            </AnimatePresence>

            {/* ========================================================
                4. TACTILE COMPOSER BAR
               ======================================================== */}
            <form
              onSubmit={handleSubmit}
              className="p-3 sm:p-3.5 bg-white border-t border-[#F0EBE1] shrink-0"
            >
              <div className="relative flex items-center rounded-2xl bg-[#FAF8F5] border border-[#E8E2D9] focus-within:border-[#E4521B] focus-within:bg-white focus-within:shadow-[0_0_0_3px_rgba(228,82,27,0.12)] transition-all duration-200">
                <input
                  ref={inputRef}
                  type="text"
                  value={inputText}
                  onChange={(e) => setInputText(e.target.value)}
                  placeholder="Ask Kizhi about services, SEO, or quotes…"
                  aria-busy={isLoading}
                  className="w-full pl-4 pr-12 py-3 bg-transparent text-[13.5px] text-[#161413] placeholder:text-[#9A9188] outline-none font-sans"
                />
                <motion.button
                  type="submit"
                  disabled={!inputText.trim() || isLoading}
                  aria-label="Send message"
                  whileHover={
                    !inputText.trim() || isLoading || shouldReduceMotion
                      ? undefined
                      : { scale: 1.06 }
                  }
                  whileTap={
                    !inputText.trim() || isLoading || shouldReduceMotion
                      ? undefined
                      : { scale: 0.92 }
                  }
                  className={`absolute right-1.5 w-9 h-9 rounded-xl flex items-center justify-center transition-all duration-200 cursor-pointer disabled:cursor-not-allowed ${
                    inputText.trim() && !isLoading
                      ? 'bg-gradient-to-tr from-[#E4521B] to-[#FF914D] text-white shadow-[0_4px_12px_rgba(228,82,27,0.38)]'
                      : 'bg-[#EDE8E0] text-[#A69E96]'
                  }`}
                >
                  <Send className="w-3.5 h-3.5" />
                </motion.button>
              </div>

              <p className="text-[10px] text-center text-[#999086] mt-2 font-sans tracking-wide">
                Powered by <span className="font-semibold text-[#6B645E]">Kizhi AI (Demo)</span> • KodeToMates
              </p>
            </form>
          </motion.div>
      )}
    </AnimatePresence>
  );
}

/**
 * Lightweight markdown renderer for headings, bullets (•, -, *), numbered lists,
 * bold, italic, inline code, and safe links.
 */
function renderFormattedText(text: string, isUser: boolean, onClose: () => void) {
  const lines = text.split('\n');

  return lines.map((rawLine, idx) => {
    const trimmed = rawLine.trim();

    if (!trimmed) {
      return <div key={idx} className="h-1.5" aria-hidden="true" />;
    }

    // Skip markdown table separator rows if emitted
    if (/^\|[\s:-]+\|/.test(trimmed)) {
      return null;
    }

    // Markdown headings (#, ##, ###)
    const headingMatch = trimmed.match(/^#{1,4}\s+(.*)/);
    if (headingMatch) {
      return (
        <p
          key={idx}
          className={`font-bold text-[13.5px] tracking-[-0.01em] pt-1 ${
            isUser ? 'text-white' : 'text-[#161413]'
          }`}
        >
          {parseInlineMarkdown(headingMatch[1], isUser, onClose)}
        </p>
      );
    }

    // Bullet item (• , - , or * )
    const bulletMatch = trimmed.match(/^(?:•|-|\*)\s+(.*)/);
    if (bulletMatch) {
      return (
        <div key={idx} className="flex items-start gap-2 pl-0.5">
          <span className={`${isUser ? 'text-white' : 'text-[#E4521B]'} font-bold leading-relaxed`}>
            •
          </span>
          <span className="flex-1 min-w-0">
            {parseInlineMarkdown(bulletMatch[1], isUser, onClose)}
          </span>
        </div>
      );
    }

    // Numbered list
    const numMatch = trimmed.match(/^(\d+)\.\s+(.*)/);
    if (numMatch) {
      return (
        <div key={idx} className="flex items-start gap-2 pl-0.5">
          <span
            className={`${
              isUser ? 'text-white/90' : 'text-[#E4521B]'
            } font-mono font-bold text-xs mt-0.5 shrink-0`}
          >
            {numMatch[1]}.
          </span>
          <span className="flex-1 min-w-0">
            {parseInlineMarkdown(numMatch[2], isUser, onClose)}
          </span>
        </div>
      );
    }

    // Graceful rendering for simple markdown table rows
    if (trimmed.startsWith('|') && trimmed.endsWith('|')) {
      const cells = trimmed
        .slice(1, -1)
        .split('|')
        .map((c) => c.trim())
        .filter(Boolean);
      return (
        <p key={idx} className="leading-relaxed">
          {parseInlineMarkdown(cells.join(' · '), isUser, onClose)}
        </p>
      );
    }

    return (
      <p key={idx} className="leading-relaxed">
        {parseInlineMarkdown(trimmed, isUser, onClose)}
      </p>
    );
  });
}

function isSafeHref(href: string): boolean {
  return (
    href.startsWith('/') ||
    href.startsWith('https://') ||
    href.startsWith('http://') ||
    href.startsWith('mailto:')
  );
}

const INLINE_MD_REGEX = /(\*\*[^*]+\*\*|\*[^*\n]+\*|`[^`]+`|\[[^\]]+\]\([^)\s]+\))/g;

function parseInlineMarkdown(
  text: string,
  isUser: boolean,
  onClose: () => void
): React.ReactNode[] {
  const segments = text.split(INLINE_MD_REGEX);

  return segments.map((seg, i) => {
    if (!seg) return null;

    if (seg.startsWith('**') && seg.endsWith('**') && seg.length > 4) {
      return (
        <strong
          key={i}
          className={`font-semibold ${isUser ? 'text-white' : 'text-[#141210]'}`}
        >
          {seg.slice(2, -2)}
        </strong>
      );
    }

    if (seg.startsWith('*') && seg.endsWith('*') && seg.length > 2) {
      return (
        <em key={i} className="italic">
          {seg.slice(1, -1)}
        </em>
      );
    }

    if (seg.startsWith('`') && seg.endsWith('`') && seg.length > 2) {
      return (
        <code
          key={i}
          className={`px-1 py-0.5 rounded font-mono text-[12px] ${
            isUser
              ? 'bg-white/20 text-white'
              : 'bg-[#EDE8E0] text-[#161413]'
          }`}
        >
          {seg.slice(1, -1)}
        </code>
      );
    }

    const linkMatch = seg.match(/^\[([^\]]+)\]\(([^)\s]+)\)$/);
    if (linkMatch) {
      const [, label, href] = linkMatch;
      if (!isSafeHref(href)) return label;

      if (href.startsWith('/')) {
        return (
          <Link
            key={i}
            href={href}
            onClick={onClose}
            className={`underline underline-offset-2 font-medium ${
              isUser ? 'text-white hover:text-white/80' : 'text-[#E4521B] hover:text-[#CC420F]'
            }`}
          >
            {label}
          </Link>
        );
      }

      return (
        <a
          key={i}
          href={href}
          target={href.startsWith('mailto:') ? undefined : '_blank'}
          rel={href.startsWith('mailto:') ? undefined : 'noopener noreferrer'}
          className={`underline underline-offset-2 font-medium ${
            isUser ? 'text-white hover:text-white/80' : 'text-[#E4521B] hover:text-[#CC420F]'
          }`}
        >
          {label}
        </a>
      );
    }

    return <React.Fragment key={i}>{seg}</React.Fragment>;
  });
}
