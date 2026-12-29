import React, { useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { AlertCircle, SendHorizontal, Trash2 } from 'lucide-react';
import { MacWindow } from './MacWindow';

interface ChatMessage {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  isError?: boolean;
}

interface LegalChatbotWidgetProps {
  isOpen: boolean;
  onClose: () => void;
  onMinimize: () => void;
}

const STARTER_QUESTIONS = [
  'کمیسیون ماده ۱۰۰ شهرداری چیست و چطور اعتراض کنیم؟',
  'مراحل اخذ جواز ساخت و استعلام تراکم چیست؟',
  'برای تاخیر در انتقال سند چه بند وجه التزامی بنویسیم؟',
  'نکات مهم قرارداد مشارکت در ساخت چیست؟',
];

const INITIAL_WELCOME: ChatMessage = {
  id: 'welcome',
  role: 'assistant',
  content:
    'سلام. درباره قراردادهای خرید و فروش، سند، وجه التزام، مشارکت در ساخت و قوانین شهرداری (جواز ساخت، پایان‌کار، کمیسیون ماده ۱۰۰) سوال خود را بپرسید.',
};

export const LegalChatbotWidget: React.FC<LegalChatbotWidgetProps> = ({
  isOpen,
  onClose,
  onMinimize,
}) => {
  const [messages, setMessages] = useState<ChatMessage[]>([INITIAL_WELCOME]);
  const [inputValue, setInputValue] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [isExpanded, setIsExpanded] = useState(false);

  const listEndRef = useRef<HTMLDivElement | null>(null);
  const inputRef = useRef<HTMLTextAreaElement | null>(null);
  const abortControllerRef = useRef<AbortController | null>(null);

  useEffect(() => {
    return () => {
      abortControllerRef.current?.abort();
    };
  }, []);

  useEffect(() => {
    if (!isOpen) return;
    listEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, isLoading, isOpen]);

  useEffect(() => {
    if (!isOpen) return;
    const timer = window.setTimeout(() => inputRef.current?.focus(), 120);

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        onMinimize();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => {
      window.clearTimeout(timer);
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [isOpen, onMinimize]);

  const sendMessage = async (rawText: string) => {
    const trimmed = rawText.trim();
    if (!trimmed || isLoading) return;

    const userMsg: ChatMessage = {
      id: `u-${Date.now()}`,
      role: 'user',
      content: trimmed,
    };

    const nextMessages = [...messages, userMsg];
    setMessages(nextMessages);
    setInputValue('');
    setIsLoading(true);

    const apiMessages = nextMessages
      .filter((msg) => msg.id !== 'welcome' && !msg.isError)
      .slice(-14)
      .map((msg) => ({ role: msg.role, content: msg.content }));

    const controller = new AbortController();
    abortControllerRef.current?.abort();
    abortControllerRef.current = controller;

    const assistantMsgId = `a-${Date.now()}`;

    try {
      const response = await fetch('/api/legal-chat', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Accept: 'text/event-stream, application/json',
        },
        body: JSON.stringify({ messages: apiMessages, stream: true }),
        signal: controller.signal,
      });

      const contentType = response.headers.get('content-type') || '';

      if (response.ok && contentType.includes('text/event-stream') && response.body) {
        const reader = response.body.getReader();
        const decoder = new TextDecoder('utf-8');
        let buffer = '';
        let accumulated = '';
        let createdBubble = false;
        let streamError: string | null = null;

        while (true) {
          const { value, done } = await reader.read();
          if (done) break;
          buffer += decoder.decode(value, { stream: true });

          const blocks = buffer.split('\n\n');
          buffer = blocks.pop() ?? '';

          for (const block of blocks) {
            const line = block
              .split('\n')
              .find((l) => l.startsWith('data:'));
            if (!line) continue;

            const rawJson = line.slice(5).trim();
            if (!rawJson) continue;

            let eventPayload: { type?: string; text?: string; error?: string } = {};
            try {
              eventPayload = JSON.parse(rawJson) as {
                type?: string;
                text?: string;
                error?: string;
              };
            } catch {
              continue;
            }

            if (eventPayload.type === 'delta' && eventPayload.text) {
              accumulated += eventPayload.text;
              if (!createdBubble) {
                createdBubble = true;
                setIsLoading(false);
                setMessages((prev) => [
                  ...prev,
                  { id: assistantMsgId, role: 'assistant', content: accumulated },
                ]);
              } else {
                const snapshot = accumulated;
                setMessages((prev) =>
                  prev.map((m) => (m.id === assistantMsgId ? { ...m, content: snapshot } : m))
                );
              }
            } else if (eventPayload.type === 'error' && eventPayload.error) {
              streamError = eventPayload.error;
            }
          }
        }

        if (streamError) {
          setMessages((prev) => [
            ...prev,
            {
              id: `err-${Date.now()}`,
              role: 'assistant',
              content: streamError,
              isError: true,
            },
          ]);
        } else if (!createdBubble) {
          setMessages((prev) => [
            ...prev,
            {
              id: `err-${Date.now()}`,
              role: 'assistant',
              content: 'در حال حاضر دریافت پاسخ ممکن نیست. لطفاً دوباره تلاش کنید.',
              isError: true,
            },
          ]);
        }
        return;
      }

      const data = (await response.json().catch(() => ({}))) as {
        reply?: string;
        error?: string;
      };

      if (!response.ok || !data.reply) {
        setMessages((prev) => [
          ...prev,
          {
            id: `err-${Date.now()}`,
            role: 'assistant',
            content:
              data.error ||
              'در حال حاضر دریافت پاسخ ممکن نیست. لطفاً اتصال خود را بررسی کرده و دوباره تلاش کنید.',
            isError: true,
          },
        ]);
        return;
      }

      setMessages((prev) => [
        ...prev,
        {
          id: assistantMsgId,
          role: 'assistant',
          content: data.reply as string,
        },
      ]);
    } catch (err) {
      if (err instanceof DOMException && err.name === 'AbortError') {
        return;
      }
      setMessages((prev) => [
        ...prev,
        {
          id: `err-${Date.now()}`,
          role: 'assistant',
          content: 'خطا در برقراری ارتباط با سرور. لطفاً دوباره امتحان کنید.',
          isError: true,
        },
      ]);
    } finally {
      if (abortControllerRef.current === controller) {
        abortControllerRef.current = null;
        setIsLoading(false);
      }
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    void sendMessage(inputValue);
  };

  const handleInputKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      void sendMessage(inputValue);
    }
  };

  const handleFullClose = () => {
    abortControllerRef.current?.abort();
    abortControllerRef.current = null;
    setIsLoading(false);
    setMessages([INITIAL_WELCOME]);
    setInputValue('');
    setIsExpanded(false);
    onClose();
  };

  const hasUserMessages = messages.some((m) => m.role === 'user');

  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          role="dialog"
          aria-modal="false"
          aria-label="چت‌بات مشاوره حقوقی املاک و شهرداری"
          initial={{ opacity: 0, scale: 0.84, y: 40 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.84, y: 44 }}
          transition={{ type: 'spring', stiffness: 400, damping: 30, mass: 0.72 }}
          className={`fixed z-40 left-3 right-3 sm:right-auto sm:left-6 bottom-[76px] md:bottom-[92px] origin-bottom-left transition-[width,height] duration-200 ${
            isExpanded
              ? 'sm:w-[540px] h-[min(78dvh,700px)]'
              : 'sm:w-[400px] h-[min(70dvh,540px)]'
          }`}
        >
          <MacWindow
            title="مشاور حقوقی املاک و شهرداری"
            titleIcon={
              <img
                src="/logo/kestrel-icon.svg"
                alt=""
                aria-hidden="true"
                className="w-5 h-5 shrink-0"
              />
            }
            onClose={handleFullClose}
            closeLabel="بستن و پاک‌کردن گفتگو"
            onMinimize={onMinimize}
            minimizeLabel="کوچک‌کردن به داک"
            onToggleExpand={() => setIsExpanded((prev) => !prev)}
            isExpanded={isExpanded}
            expandLabel={isExpanded ? 'بازگشت به اندازه عادی' : 'بزرگ‌نمایی پنجره گفتگو'}
            className="h-full text-right"
            bodyClassName="flex flex-col min-h-0"
            headerRight={
              hasUserMessages ? (
                <button
                  type="button"
                  onClick={() => {
                    abortControllerRef.current?.abort();
                    abortControllerRef.current = null;
                    setIsLoading(false);
                    setMessages([INITIAL_WELCOME]);
                  }}
                  aria-label="شروع گفتگوی جدید"
                  title="پاک کردن گفتگو"
                  className="w-7 h-7 rounded-lg inline-flex items-center justify-center text-slate-600 dark:text-slate-300 hover:bg-slate-900/10 dark:hover:bg-white/15 transition-colors cursor-pointer"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              ) : null
            }
          >
            {/* Disclaimer */}
            <div className="px-4 py-2 bg-slate-900/[0.04] dark:bg-white/[0.05] border-b border-slate-900/[0.06] dark:border-white/[0.08] text-[11px] leading-relaxed text-slate-600 dark:text-slate-300 shrink-0">
              پاسخ‌ها صرفاً جهت آگاهی عمومی هستند و مشاوره حقوقی رسمی یا جایگزین نظر وکیل دادگستری نیستند.
            </div>

            {/* Messages */}
            <div className="flex-1 overflow-y-auto px-4 py-4 space-y-3">
              {messages.map((msg) => (
                <div
                  key={msg.id}
                  className={`flex flex-col ${msg.role === 'user' ? 'items-start' : 'items-end'}`}
                >
                  <div
                    className={`max-w-[88%] rounded-2xl px-3.5 py-2.5 text-xs sm:text-sm leading-relaxed whitespace-pre-line break-words ${
                      msg.role === 'user'
                        ? 'bg-gradient-to-l from-blue-600 to-indigo-600 text-white rounded-br-sm shadow-sm'
                        : msg.isError
                          ? 'bg-rose-50/90 dark:bg-rose-950/60 text-rose-900 dark:text-rose-200 border border-rose-200 dark:border-rose-500/30 rounded-bl-sm'
                          : 'bg-white/80 dark:bg-slate-800/80 text-slate-800 dark:text-slate-100 border border-white/80 dark:border-white/10 rounded-bl-sm shadow-xs'
                    }`}
                  >
                    {msg.isError && (
                      <span className="inline-flex items-center gap-1 font-semibold mb-1 text-rose-700 dark:text-rose-300">
                        <AlertCircle className="w-3.5 h-3.5" aria-hidden="true" />
                        <span>خطا در پاسخ‌گویی</span>
                      </span>
                    )}
                    {msg.isError ? <div>{msg.content}</div> : msg.content}
                  </div>
                </div>
              ))}

              {!hasUserMessages && (
                <div className="pt-1 space-y-2">
                  <div className="text-[11px] font-medium text-slate-500 dark:text-slate-400">
                    پرسش‌های پرتکرار:
                  </div>
                  <div className="flex flex-col gap-1.5">
                    {STARTER_QUESTIONS.map((question) => (
                      <button
                        key={question}
                        type="button"
                        onClick={() => void sendMessage(question)}
                        className="text-right text-xs font-medium text-blue-700 dark:text-sky-200 bg-white/65 dark:bg-slate-800/60 border border-white/80 dark:border-white/10 hover:bg-white dark:hover:bg-slate-800 rounded-xl px-3 py-2 transition-colors cursor-pointer"
                      >
                        {question}
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {isLoading && (
                <div className="flex items-end flex-col">
                  <div className="bg-white/80 dark:bg-slate-800/80 border border-white/80 dark:border-white/10 rounded-2xl rounded-bl-sm px-3.5 py-2.5 text-xs text-slate-500 dark:text-slate-300">
                    در حال بررسی و نگارش پاسخ...
                  </div>
                </div>
              )}

              <div ref={listEndRef} />
            </div>

            {/* Composer */}
            <form
              onSubmit={handleSubmit}
              className="p-3 bg-white/50 dark:bg-slate-900/50 border-t border-slate-900/[0.06] dark:border-white/[0.1] flex items-end gap-2 shrink-0"
            >
              <textarea
                ref={inputRef}
                rows={1}
                value={inputValue}
                onChange={(e) => setInputValue(e.target.value)}
                onKeyDown={handleInputKeyDown}
                placeholder="سوال حقوقی یا شهرداری خود را بنویسید..."
                aria-label="پیام به مشاور حقوقی"
                maxLength={2000}
                className="glass-input flex-1 min-h-[42px] max-h-28 resize-none px-3 py-2.5 text-base sm:text-sm rounded-xl"
              />
              <button
                type="submit"
                disabled={!inputValue.trim() || isLoading}
                aria-label="ارسال سوال"
                className="mac-btn-primary w-11 h-11 rounded-xl inline-flex items-center justify-center shrink-0 cursor-pointer disabled:opacity-45 disabled:cursor-not-allowed"
              >
                <SendHorizontal className="w-4 h-4 rotate-180" aria-hidden="true" />
              </button>
            </form>
          </MacWindow>
        </motion.div>
      )}
    </AnimatePresence>
  );
};
