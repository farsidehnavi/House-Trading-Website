import React, { useEffect, useRef, useState } from 'react';
import {
  AlertCircle,
  MessageSquareText,
  Scale,
  SendHorizontal,
  Trash2,
  X,
} from 'lucide-react';

interface ChatMessage {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  mode?: 'live' | 'demo';
  isError?: boolean;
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

export const LegalChatbotWidget: React.FC = () => {
  const [isOpen, setIsOpen] = useState(false);
  const [messages, setMessages] = useState<ChatMessage[]>([INITIAL_WELCOME]);
  const [inputValue, setInputValue] = useState('');
  const [isLoading, setIsLoading] = useState(false);

  const listEndRef = useRef<HTMLDivElement | null>(null);
  const inputRef = useRef<HTMLTextAreaElement | null>(null);

  useEffect(() => {
    if (!isOpen) return;
    listEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, isLoading, isOpen]);

  useEffect(() => {
    if (!isOpen) return;
    const timer = window.setTimeout(() => inputRef.current?.focus(), 80);

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setIsOpen(false);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => {
      window.clearTimeout(timer);
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [isOpen]);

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

    // Send only valid conversation history (exclude welcome/error bubbles)
    const apiMessages = nextMessages
      .filter((msg) => msg.id !== 'welcome' && !msg.isError)
      .slice(-14)
      .map((msg) => ({ role: msg.role, content: msg.content }));

    try {
      const response = await fetch('/api/legal-chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ messages: apiMessages }),
      });

      const data = (await response.json().catch(() => ({}))) as {
        reply?: string;
        mode?: 'live' | 'demo';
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
          id: `a-${Date.now()}`,
          role: 'assistant',
          content: data.reply as string,
          mode: data.mode === 'demo' ? 'demo' : 'live',
        },
      ]);
    } catch {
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
      setIsLoading(false);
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

  const hasUserMessages = messages.some((m) => m.role === 'user');

  return (
    <div className="fixed bottom-4 left-4 sm:bottom-6 sm:left-6 z-40 flex flex-col items-start gap-3">
      {/* Chat Window */}
      {isOpen && (
        <section
          role="dialog"
          aria-modal="false"
          aria-label="چت‌بات مشاوره حقوقی املاک و شهرداری"
          className="w-[calc(100vw-2rem)] sm:w-[400px] h-[min(78dvh,560px)] bg-white border border-slate-200 rounded-2xl shadow-2xl flex flex-col overflow-hidden text-right"
        >
          {/* Header */}
          <div className="px-4 py-3 bg-[#16324F] text-white flex items-center justify-between gap-2 shrink-0">
            <div className="flex items-center gap-2.5 min-w-0">
              <div className="w-8 h-8 rounded-lg bg-white/15 flex items-center justify-center shrink-0">
                <Scale className="w-4 h-4" aria-hidden="true" />
              </div>
              <div className="min-w-0">
                <h2 className="text-sm font-semibold truncate">مشاور حقوقی املاک و شهرداری</h2>
              </div>
            </div>

            <div className="flex items-center gap-1 shrink-0">
              {hasUserMessages && (
                <button
                  type="button"
                  onClick={() => setMessages([INITIAL_WELCOME])}
                  aria-label="پاک کردن گفتگو"
                  title="شروع گفتگوی جدید"
                  className="w-8 h-8 rounded-lg inline-flex items-center justify-center text-white/80 hover:text-white hover:bg-white/15 transition-colors cursor-pointer"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              )}
              <button
                type="button"
                onClick={() => setIsOpen(false)}
                aria-label="بستن پنجره گفتگو"
                className="w-8 h-8 rounded-lg inline-flex items-center justify-center text-white/85 hover:text-white hover:bg-white/15 transition-colors cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
          </div>

          {/* Disclaimer */}
          <div className="px-4 py-2 bg-slate-50 border-b border-slate-200/80 text-[11px] leading-relaxed text-slate-600 shrink-0">
            پاسخ‌ها صرفاً جهت آگاهی عمومی هستند و مشاوره حقوقی رسمی یا جایگزین نظر وکیل دادگستری نیستند.
          </div>

          {/* Messages */}
          <div className="flex-1 overflow-y-auto px-4 py-4 space-y-3.5 bg-[#F7F8FA]">
            {messages.map((msg) => (
              <div
                key={msg.id}
                className={`flex flex-col ${msg.role === 'user' ? 'items-start' : 'items-end'}`}
              >
                <div
                  className={`max-w-[88%] rounded-2xl px-3.5 py-2.5 text-xs sm:text-sm leading-relaxed whitespace-pre-line break-words ${
                    msg.role === 'user'
                      ? 'bg-[#16324F] text-white rounded-br-sm'
                      : msg.isError
                        ? 'bg-red-50 text-red-900 border border-red-200 rounded-bl-sm'
                        : 'bg-white text-slate-800 border border-slate-200/90 rounded-bl-sm'
                  }`}
                >
                  {msg.isError && (
                    <span className="inline-flex items-center gap-1 font-semibold mb-1 text-red-800">
                      <AlertCircle className="w-3.5 h-3.5" aria-hidden="true" />
                      <span>خطا در پاسخ‌گویی</span>
                    </span>
                  )}
                  {msg.isError ? <div>{msg.content}</div> : msg.content}
                </div>

                {msg.mode === 'demo' && (
                  <span className="mt-1 px-1 text-[11px] font-medium text-amber-800">
                    پاسخ نمایشی · کلید DeepSeek روی سرور تنظیم نشده است
                  </span>
                )}
              </div>
            ))}

            {!hasUserMessages && (
              <div className="pt-1 space-y-2">
                <div className="text-[11px] font-medium text-slate-500">پرسش‌های پرتکرار:</div>
                <div className="flex flex-col gap-1.5">
                  {STARTER_QUESTIONS.map((question) => (
                    <button
                      key={question}
                      type="button"
                      onClick={() => void sendMessage(question)}
                      className="text-right text-xs text-[#16324F] bg-white border border-slate-200/90 hover:border-[#16324F]/45 hover:bg-slate-50 rounded-xl px-3 py-2 transition-colors cursor-pointer"
                    >
                      {question}
                    </button>
                  ))}
                </div>
              </div>
            )}

            {isLoading && (
              <div className="flex items-end flex-col">
                <div className="bg-white border border-slate-200/90 rounded-2xl rounded-bl-sm px-3.5 py-2.5 text-xs text-slate-500">
                  در حال بررسی و نگارش پاسخ...
                </div>
              </div>
            )}

            <div ref={listEndRef} />
          </div>

          {/* Input Composer */}
          <form
            onSubmit={handleSubmit}
            className="p-3 bg-white border-t border-slate-200/90 flex items-end gap-2 shrink-0"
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
              className="flex-1 min-h-[42px] max-h-28 resize-none px-3 py-2.5 text-base sm:text-sm text-slate-900 bg-[#F7F8FA] border border-slate-200 rounded-xl focus:outline-none focus:bg-white focus:border-[#16324F]"
            />
            <button
              type="submit"
              disabled={!inputValue.trim() || isLoading}
              aria-label="ارسال سوال"
              className="w-11 h-11 rounded-xl bg-[#16324F] hover:bg-[#1E4266] text-white inline-flex items-center justify-center shrink-0 transition-colors cursor-pointer disabled:opacity-45 disabled:cursor-not-allowed"
            >
              <SendHorizontal className="w-4 h-4 rotate-180" aria-hidden="true" />
            </button>
          </form>
        </section>
      )}

      {/* Floating Toggle Button */}
      <button
        type="button"
        onClick={() => setIsOpen((prev) => !prev)}
        aria-expanded={isOpen}
        aria-label={isOpen ? 'بستن مشاور حقوقی' : 'باز کردن مشاور حقوقی'}
        className="inline-flex items-center justify-center gap-2 min-h-[48px] px-4 py-2.5 rounded-full bg-[#16324F] hover:bg-[#1E4266] text-white shadow-lg border border-white/15 transition-all duration-150 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#16324F]"
      >
        {isOpen ? (
          <>
            <X className="w-5 h-5" aria-hidden="true" />
            <span className="text-xs sm:text-sm font-medium whitespace-nowrap">بستن مشاوره</span>
          </>
        ) : (
          <>
            <MessageSquareText className="w-5 h-5" aria-hidden="true" />
            <span className="text-xs sm:text-sm font-medium whitespace-nowrap">مشاور حقوقی</span>
          </>
        )}
      </button>
    </div>
  );
};
