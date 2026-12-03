import React, { useEffect, useRef, useState } from 'react';
import {
  X,
  Send,
  RotateCcw,
  ArrowRight,
  Phone,
  Mail,
  Move,
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { AiFaceAvatar } from './AiFaceAvatar';
import { publicApi } from '../lib/api';
import { Link } from '../lib/router';
import type { PublicAiConfig, SiteSettings } from '../types';

interface ChatItem {
  role: 'user' | 'assistant';
  content: string;
}

interface LakshyaAiWidgetProps {
  aiConfig: PublicAiConfig;
  settings: SiteSettings;
  isOpenExternal?: boolean;
  onToggleExternal?: (open: boolean) => void;
}

const SUGGESTED_QUESTIONS = [
  'What services do you offer?',
  'Show me your live projects',
  'How do I request a quote?',
  'What is your working process?',
];

export function LakshyaAiWidget({
  aiConfig,
  settings,
  isOpenExternal,
  onToggleExternal,
}: LakshyaAiWidgetProps) {
  const [internalOpen, setInternalOpen] = useState(false);
  const isOpen = isOpenExternal ?? internalOpen;
  const setOpen = (val: boolean) => {
    if (onToggleExternal) onToggleExternal(val);
    else setInternalOpen(val);
  };

  const [resetKey, setResetKey] = useState(0);
  const [hasMoved, setHasMoved] = useState(false);

  const [messages, setMessages] = useState<ChatItem[]>([
    { role: 'assistant', content: aiConfig.greeting },
  ]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [mode, setMode] = useState<'live' | 'demo'>(aiConfig.geminiConfigured ? 'live' : 'demo');
  const [error, setError] = useState('');
  const bottomRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    setMessages((prev) => {
      if (prev.length === 1 && prev[0].role === 'assistant') {
        return [{ role: 'assistant', content: aiConfig.greeting }];
      }
      return prev;
    });
  }, [aiConfig.greeting]);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, loading, isOpen]);

  if (!aiConfig.enabled) {
    return null;
  }

  const sendMessage = async (text: string) => {
    const trimmed = text.trim();
    if (!trimmed || loading) return;
    setError('');
    const nextMessages: ChatItem[] = [...messages, { role: 'user', content: trimmed }];
    setMessages(nextMessages);
    setInput('');
    setLoading(true);

    try {
      const res = await publicApi.sendAiMessage(nextMessages);
      setMode(res.mode);
      setMessages((prev) => [...prev, { role: 'assistant', content: res.reply }]);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to reach Lakshya AI right now.');
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    void sendMessage(input);
  };

  const clearChat = () => {
    setMessages([{ role: 'assistant', content: aiConfig.greeting }]);
    setError('');
  };

  const handleResetPosition = (e?: React.MouseEvent) => {
    e?.stopPropagation();
    setResetKey((prev) => prev + 1);
    setHasMoved(false);
  };

  return (
    <motion.div
      key={resetKey}
      drag
      dragMomentum={false}
      dragElastic={0.06}
      onDragStart={() => setHasMoved(true)}
      className="fixed bottom-5 right-5 z-50 flex flex-col items-end gap-3 touch-none"
    >
      {/* Expanded Chat Box */}
      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ opacity: 0, y: 14, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 12, scale: 0.95 }}
            transition={{ duration: 0.2, ease: [0.16, 1, 0.3, 1] }}
            className="flex flex-col bg-[#0B1122] border border-white/10 rounded-2xl shadow-2xl overflow-hidden w-[calc(100vw-2.5rem)] sm:w-[410px] h-[min(560px,80vh)]"
          >
            {/* Draggable Window Header */}
            <div
              className="flex items-center justify-between gap-2 px-3.5 py-3 bg-[#0F1730] border-b border-white/[0.08] cursor-grab active:cursor-grabbing select-none"
              title="Drag anywhere on screen"
            >
              <div className="flex items-center gap-2.5 min-w-0">
                <div
                  className="p-1 rounded text-slate-400 hover:text-white hover:bg-white/[0.08] transition-colors"
                  title="Drag anywhere"
                >
                  <Move className="w-4 h-4 text-blue-400 shrink-0" />
                </div>
                <AiFaceAvatar size="sm" showOnlineDot={true} />
                <div className="min-w-0">
                  <div className="flex items-center gap-1.5">
                    <h3 className="font-display text-sm font-semibold text-white truncate">
                      {aiConfig.assistantName}
                    </h3>
                    <span className="text-[10px] uppercase tracking-wider font-mono px-1.5 py-0.5 rounded bg-blue-500/20 text-blue-300">
                      Movable
                    </span>
                  </div>
                  <p className="text-[11px] text-slate-400 truncate">
                    {mode === 'live' ? 'Online · Studio Assistant' : 'Demo Mode · Gemini'}
                  </p>
                </div>
              </div>

              <div
                className="flex items-center gap-1 shrink-0"
                onPointerDown={(e) => e.stopPropagation()}
              >
                {hasMoved && (
                  <button
                    type="button"
                    onClick={handleResetPosition}
                    title="Reset to bottom corner"
                    aria-label="Reset to bottom corner"
                    className="px-2 py-1 rounded text-[11px] font-medium text-slate-400 hover:text-white hover:bg-white/[0.08] transition-colors"
                  >
                    Dock 📍
                  </button>
                )}
                <button
                  type="button"
                  onClick={clearChat}
                  title="Clear chat"
                  aria-label="Clear chat"
                  className="w-8 h-8 rounded-lg text-slate-400 hover:text-white hover:bg-white/[0.06] flex items-center justify-center transition-colors"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                </button>
                <button
                  type="button"
                  onClick={() => setOpen(false)}
                  title="Close assistant"
                  aria-label="Close assistant"
                  className="w-8 h-8 rounded-lg text-slate-400 hover:text-white hover:bg-white/[0.06] flex items-center justify-center transition-colors"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
            </div>

            {/* Chat Messages Body - Stop propagation so scrolling and selecting text works cleanly */}
            <div
              onPointerDown={(e) => e.stopPropagation()}
              className="flex-1 overflow-y-auto p-4 space-y-3 cursor-auto"
            >
              {messages.map((msg, idx) => (
                <div
                  key={idx}
                  className={`flex items-end gap-2 ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}
                >
                  {msg.role === 'assistant' && (
                    <AiFaceAvatar size="xs" showOnlineDot={false} className="mb-0.5 shrink-0" />
                  )}
                  <div
                    className={`max-w-[85%] rounded-2xl px-3.5 py-2.5 text-sm leading-relaxed whitespace-pre-wrap ${
                      msg.role === 'user'
                        ? 'bg-blue-600 text-white rounded-br-sm'
                        : 'bg-[#121B36] text-slate-200 border border-white/[0.06] rounded-bl-sm'
                    }`}
                  >
                    {msg.content}
                  </div>
                </div>
              ))}

              {loading && (
                <div className="flex items-end gap-2 justify-start">
                  <AiFaceAvatar size="xs" showOnlineDot={false} className="mb-0.5 shrink-0" />
                  <div className="rounded-2xl rounded-bl-sm bg-[#121B36] border border-white/[0.06] px-4 py-2.5 text-xs text-slate-400">
                    Thinking...
                  </div>
                </div>
              )}

              {error && (
                <div className="rounded-lg bg-red-500/10 border border-red-500/30 p-3 text-xs text-red-200">
                  {error}
                </div>
              )}

              {messages.length <= 2 && !loading && (
                <div className="pt-2 space-y-2">
                  <p className="text-xs text-slate-400">Suggested questions</p>
                  <div className="flex flex-wrap gap-1.5">
                    {SUGGESTED_QUESTIONS.map((q) => (
                      <button
                        key={q}
                        type="button"
                        onClick={() => void sendMessage(q)}
                        className="text-left text-xs px-3 py-1.5 rounded-lg bg-white/[0.05] hover:bg-blue-600/20 border border-white/10 text-slate-200 transition-colors"
                      >
                        {q}
                      </button>
                    ))}
                  </div>
                </div>
              )}

              <div ref={bottomRef} />
            </div>

            {/* Contact quick links */}
            <div
              onPointerDown={(e) => e.stopPropagation()}
              className="px-4 py-2 border-t border-white/[0.06] bg-[#080D1D] flex items-center justify-between gap-2 text-xs text-slate-400"
            >
              <div className="flex items-center gap-3">
                <a
                  href={`tel:${settings.contactPhone.replace(/[^+\d]/g, '')}`}
                  className="inline-flex items-center gap-1 hover:text-white transition-colors"
                >
                  <Phone className="w-3 h-3 text-blue-400" />
                  <span>Call</span>
                </a>
                <a
                  href={`mailto:${settings.contactEmail}`}
                  className="inline-flex items-center gap-1 hover:text-white transition-colors"
                >
                  <Mail className="w-3 h-3 text-blue-400" />
                  <span>Email</span>
                </a>
              </div>
              <Link
                to="/start-project"
                onClick={() => setOpen(false)}
                className="inline-flex items-center gap-1 text-blue-400 hover:text-blue-300 font-medium"
              >
                <span>Inquiry Form</span>
                <ArrowRight className="w-3 h-3" />
              </Link>
            </div>

            {/* Input Form */}
            <form
              onSubmit={handleSubmit}
              onPointerDown={(e) => e.stopPropagation()}
              className="p-3 border-t border-white/[0.08] bg-[#0C1224] flex items-center gap-2"
            >
              <input
                type="text"
                value={input}
                onChange={(e) => setInput(e.target.value)}
                placeholder="Ask about services, projects, or quotes..."
                aria-label="Message Lakshya AI"
                className="flex-1 rounded-lg bg-[#070B18] border border-white/10 px-3 py-2 min-h-[40px] text-sm text-white placeholder:text-slate-500 focus:outline-none focus:border-blue-500"
              />
              <button
                type="submit"
                disabled={!input.trim() || loading}
                aria-label="Send message"
                className="w-10 h-10 rounded-lg bg-blue-600 hover:bg-blue-500 disabled:opacity-50 text-white flex items-center justify-center transition-colors shrink-0"
              >
                <Send className="w-4 h-4" />
              </button>
            </form>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Circular ⭕ Floating Action Button with Direct Drag Anywhere */}
      <div className="relative group select-none">
        {/* Tooltip hint on hover when closed */}
        {!isOpen && (
          <div className="pointer-events-none absolute right-full top-1/2 -translate-y-1/2 mr-3 opacity-0 group-hover:opacity-100 transition-opacity duration-200 whitespace-nowrap px-3 py-1.5 rounded-lg bg-[#0F1730]/95 backdrop-blur-sm border border-white/10 text-xs text-white shadow-xl shadow-black/40">
            <span className="font-medium">{aiConfig.assistantName}</span>
            <span className="text-slate-400 text-[11px] ml-1.5">· Drag anywhere ✥</span>
          </div>
        )}

        <motion.button
          type="button"
          whileHover={{ scale: 1.08 }}
          whileTap={{ scale: 0.92 }}
          onClick={() => setOpen(!isOpen)}
          aria-label={isOpen ? 'Close Lakshya AI' : 'Open Lakshya AI'}
          title="Lakshya AI · Drag anywhere on screen"
          className="relative w-14 h-14 sm:w-16 sm:h-16 rounded-full bg-gradient-to-tr from-cyan-400 via-blue-600 to-violet-600 p-[2.5px] shadow-2xl shadow-blue-500/40 hover:shadow-blue-500/70 cursor-grab active:cursor-grabbing flex items-center justify-center transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-400 select-none group"
        >
          {isOpen ? (
            <div className="w-full h-full rounded-full bg-[#080E21] flex items-center justify-center text-white">
              <X className="w-6 h-6 text-white group-hover:rotate-90 transition-transform duration-200" />
            </div>
          ) : (
            <div className="w-full h-full rounded-full bg-[#080E21] flex items-center justify-center overflow-hidden">
              <AiFaceAvatar size="xl" showOnlineDot={true} />
            </div>
          )}
        </motion.button>
      </div>
    </motion.div>
  );
}
