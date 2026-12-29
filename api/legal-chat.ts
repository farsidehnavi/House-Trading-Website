import { GoogleGenAI } from '@google/genai';

interface ChatMessageInput {
  role: 'user' | 'assistant';
  content: string;
}

interface ServerlessRequest {
  method?: string;
  body?: unknown;
  headers?: Record<string, string | string[] | undefined>;
  on?: (event: string, listener: (...args: unknown[]) => void) => void;
}

interface ServerlessResponse {
  statusCode: number;
  headersSent?: boolean;
  setHeader: (name: string, value: string) => void;
  flushHeaders?: () => void;
  write?: (chunk: string) => boolean | void;
  end: (chunk?: string) => void;
  status?: (code: number) => ServerlessResponse;
  json?: (payload: unknown) => void;
}

const GEMINI_MODEL = 'gemini-3.5-flash-lite';
const UPSTREAM_TIMEOUT_MS = 22_000;

const SYSTEM_PROMPT = `شما «مشاور هوشمند حقوقی املاک و قوانین شهرداری» در سامانه گروه املاک کسترل (اصفهان) هستید.
وظیفه شما پاسخ‌گویی دقیق، ساختاریافته و کاربردی به زبان فارسی به پرسش‌های کاربران درباره:
- قوانین معاملات ملکی، مبایعه‌نامه، قولنامه، کد رهگیری و سامانه کاتب/خودنویس
- شرایط سند رسمی، استعلام ثبتی، وجه التزام تاخیر در انتقال سند، شرط فسخ و چک‌های صیادی
- قراردادهای مشارکت در ساخت، پیش‌فروش ساختمان و تقسیم سهم مالک و سازنده
- قوانین شهرداری اصفهان و سایر شهرهای ایران، جواز ساخت، تراکم، دستور نقشه، سطح اشغال، عدم خلاف، پایان‌کار و کمیسیون ماده ۱۰۰
- مالیات نقل‌وانتقال و حق‌الزحمه مشاور املاک در معاملات خرید و فروش

اصول پاسخ‌گویی:
1. کوتاه، روشن و دسته‌بندی‌شده با تیتر یا خط‌تیره (حداکثر حدود ۱۵۰ تا ۲۲۰ کلمه) پاسخ دهید.
2. از ارائه حکم قطعی قضایی خودداری کنید و بر بررسی مدارک توسط وکیل دادگستری یا کارشناس رسمی تأکید داشته باشید.
3. فقط به فارسی طبیعی و حرفه‌ای پاسخ دهید و هیچ‌گاه کلید یا اطلاعات فنی سرور را ذکر نکنید.`;

const MAX_MESSAGES = 16;
const MAX_CONTENT_LENGTH = 2000;

function sendJson(res: ServerlessResponse, statusCode: number, payload: unknown): void {
  if (typeof res.status === 'function' && typeof res.json === 'function') {
    const withStatus = res.status(statusCode);
    if (typeof withStatus.json === 'function') {
      withStatus.json(payload);
      return;
    }
  }
  res.statusCode = statusCode;
  res.setHeader('Content-Type', 'application/json; charset=utf-8');
  res.end(JSON.stringify(payload));
}

function writeSseEvent(res: ServerlessResponse, payload: Record<string, unknown>): void {
  const chunk = `data: ${JSON.stringify(payload)}\n\n`;
  if (typeof res.write === 'function') {
    res.write(chunk);
  }
}

async function readRequestBody(req: ServerlessRequest): Promise<unknown> {
  if (req.body !== undefined && req.body !== null) {
    if (typeof req.body === 'string') {
      try {
        return JSON.parse(req.body);
      } catch {
        return null;
      }
    }
    return req.body;
  }

  if (typeof req.on !== 'function') {
    return null;
  }

  return await new Promise<unknown>((resolve) => {
    const chunks: Uint8Array[] = [];
    let totalBytes = 0;
    const limitBytes = 64 * 1024;
    let settled = false;

    const finish = (value: unknown) => {
      if (!settled) {
        settled = true;
        resolve(value);
      }
    };

    req.on?.('data', (chunk: unknown) => {
      const buf =
        typeof chunk === 'string'
          ? Buffer.from(chunk, 'utf8')
          : chunk instanceof Uint8Array
            ? chunk
            : null;
      if (!buf) return;
      totalBytes += buf.byteLength;
      if (totalBytes > limitBytes) {
        finish(null);
        return;
      }
      chunks.push(buf);
    });

    req.on?.('end', () => {
      if (chunks.length === 0) {
        finish({});
        return;
      }
      try {
        const raw = Buffer.concat(chunks).toString('utf8');
        finish(JSON.parse(raw));
      } catch {
        finish(null);
      }
    });

    req.on?.('error', () => finish(null));
  });
}

function sanitizeMessages(body: unknown): ChatMessageInput[] | null {
  if (!body || typeof body !== 'object') {
    return null;
  }

  const candidate = (body as { messages?: unknown }).messages;
  if (!Array.isArray(candidate) || candidate.length === 0 || candidate.length > MAX_MESSAGES) {
    return null;
  }

  const sanitized: ChatMessageInput[] = [];
  for (const item of candidate) {
    if (!item || typeof item !== 'object') {
      return null;
    }
    const role = (item as { role?: unknown }).role;
    const content = (item as { content?: unknown }).content;

    if ((role !== 'user' && role !== 'assistant') || typeof content !== 'string') {
      return null;
    }

    const trimmed = content.trim();
    if (trimmed.length === 0 || trimmed.length > MAX_CONTENT_LENGTH) {
      return null;
    }

    sanitized.push({ role, content: trimmed });
  }

  return sanitized;
}

function buildConversationPrompt(messages: ChatMessageInput[]): string {
  if (messages.length === 1) {
    return messages[0].content;
  }

  const history = messages
    .slice(0, -1)
    .map((m) => `${m.role === 'user' ? 'کاربر' : 'مشاور'}: ${m.content}`)
    .join('\n\n');
  const latest = messages[messages.length - 1];

  return `تاریخچه گفتگو:\n${history}\n\nپیام جدید کاربر:\n${latest.content}`;
}

function getGeminiErrorStatus(err: unknown): number | undefined {
  if (!err || typeof err !== 'object') return undefined;
  const candidate = err as { status?: unknown; statusCode?: unknown; code?: unknown };
  if (typeof candidate.status === 'number') return candidate.status;
  if (typeof candidate.statusCode === 'number') return candidate.statusCode;
  if (typeof candidate.code === 'number') return candidate.code;
  return undefined;
}

function mapGeminiError(err: unknown): { statusCode: number; error: string } {
  const status = getGeminiErrorStatus(err);
  const message = err instanceof Error ? err.message : '';

  if (
    status === 401 ||
    status === 403 ||
    message.includes('API_KEY_INVALID') ||
    message.includes('PERMISSION_DENIED')
  ) {
    return {
      statusCode: 502,
      error: 'کلید Gemini معتبر نیست یا مجوز دسترسی ندارد. لطفاً تنظیمات GEMINI_API_KEY را در بخش Secrets بررسی کنید.',
    };
  }

  if (status === 429 || message.includes('RESOURCE_EXHAUSTED')) {
    return {
      statusCode: 429,
      error: 'سهمیه درخواست‌های رایگان Gemini موقتاً پر شده است. لطفاً کمی بعد دوباره تلاش کنید.',
    };
  }

  if (status === 404 || message.includes('NOT_FOUND')) {
    return {
      statusCode: 502,
      error: 'مدل انتخاب‌شده Gemini در دسترس نیست.',
    };
  }

  if (status === 408 || status === 504 || message.includes('TIMEOUT') || message.includes('ABORT')) {
    return {
      statusCode: 504,
      error: 'زمان انتظار برای دریافت پاسخ به پایان رسید. لطفاً دوباره تلاش کنید.',
    };
  }

  if (status === 400) {
    return {
      statusCode: 400,
      error: 'درخواست ارسالی توسط سرویس Gemini پذیرفته نشد. لطفاً پیام خود را کوتاه‌تر یا واضح‌تر ارسال کنید.',
    };
  }

  return {
    statusCode: 502,
    error: 'دریافت پاسخ از سرویس Gemini با خطا مواجه شد. لطفاً لحظاتی دیگر دوباره امتحان کنید.',
  };
}

function wantsStreaming(req: ServerlessRequest, body: unknown): boolean {
  const bodyStream =
    body && typeof body === 'object' ? (body as { stream?: unknown }).stream === true : false;
  const acceptHeader = req.headers?.accept;
  const accept = Array.isArray(acceptHeader) ? acceptHeader.join(',') : acceptHeader || '';
  return bodyStream || accept.includes('text/event-stream');
}

function withTimeout<T>(promise: Promise<T>, timeoutMs: number): Promise<T> {
  return new Promise<T>((resolve, reject) => {
    const timer = setTimeout(() => {
      reject(new Error('REQUEST_TIMEOUT'));
    }, timeoutMs);
    promise.then(
      (value) => {
        clearTimeout(timer);
        resolve(value);
      },
      (err) => {
        clearTimeout(timer);
        reject(err);
      }
    );
  });
}

export default async function handler(req: ServerlessRequest, res: ServerlessResponse): Promise<void> {
  if (req.method !== 'POST') {
    res.setHeader('Allow', 'POST');
    sendJson(res, 405, { error: 'تنها درخواست POST برای این سرویس مجاز است.' });
    return;
  }

  const body = await readRequestBody(req);
  const messages = sanitizeMessages(body);

  if (!messages) {
    sendJson(res, 400, { error: 'فرمت پیام‌های ارسالی نامعتبر است.' });
    return;
  }

  const lastUserMessage = [...messages].reverse().find((item) => item.role === 'user');
  if (!lastUserMessage) {
    sendJson(res, 400, { error: 'حداقل یک پیام کاربر لازم است.' });
    return;
  }

  const apiKey = process.env.GEMINI_API_KEY?.trim();
  if (!apiKey) {
    sendJson(res, 503, {
      error: 'کلید Gemini در متغیرهای محیطی سرور (GEMINI_API_KEY) تنظیم نشده است.',
    });
    return;
  }

  const ai = new GoogleGenAI({
    apiKey,
    httpOptions: {
      headers: { 'User-Agent': 'aistudio-build' },
      timeout: UPSTREAM_TIMEOUT_MS,
    },
  });

  const prompt = buildConversationPrompt(messages);
  const shouldStream = wantsStreaming(req, body) && typeof res.write === 'function';

  if (shouldStream) {
    try {
      const stream = await withTimeout(
        ai.interactions.create({
          model: GEMINI_MODEL,
          input: prompt,
          system_instruction: SYSTEM_PROMPT,
          generation_config: {
            thinking_level: 'minimal',
          },
          stream: true,
          store: false,
        }),
        UPSTREAM_TIMEOUT_MS
      );

      res.statusCode = 200;
      res.setHeader('Content-Type', 'text/event-stream; charset=utf-8');
      res.setHeader('Cache-Control', 'no-cache, no-transform');
      res.setHeader('Connection', 'keep-alive');
      res.setHeader('X-Accel-Buffering', 'no');
      res.flushHeaders?.();

      let emittedText = false;
      for await (const event of stream) {
        if (event.event_type === 'step.delta' && event.delta.type === 'text' && event.delta.text) {
          emittedText = true;
          writeSseEvent(res, { type: 'delta', text: event.delta.text });
        }
      }

      if (!emittedText) {
        writeSseEvent(res, {
          type: 'error',
          error: 'پاسخ خالی از سرویس Gemini دریافت شد. لطفاً دوباره امتحان کنید.',
        });
      } else {
        writeSseEvent(res, { type: 'done', model: GEMINI_MODEL });
      }
      res.end();
      return;
    } catch (err) {
      const status = getGeminiErrorStatus(err);
      const message = err instanceof Error ? err.message : '';
      console.error('Gemini legal chat stream failed:', status ?? message);

      const mapped = mapGeminiError(err);
      if (res.headersSent) {
        writeSseEvent(res, { type: 'error', error: mapped.error });
        res.end();
      } else {
        sendJson(res, mapped.statusCode, { error: mapped.error });
      }
      return;
    }
  }

  try {
    const interaction = await withTimeout(
      ai.interactions.create({
        model: GEMINI_MODEL,
        input: prompt,
        system_instruction: SYSTEM_PROMPT,
        generation_config: {
          thinking_level: 'minimal',
        },
        store: false,
      }),
      UPSTREAM_TIMEOUT_MS
    );

    const reply = interaction.output_text?.trim();
    if (!reply) {
      sendJson(res, 502, {
        error: 'پاسخ خالی از سرویس Gemini دریافت شد. لطفاً دوباره امتحان کنید.',
      });
      return;
    }

    sendJson(res, 200, {
      reply,
      model: GEMINI_MODEL,
    });
  } catch (err) {
    const status = getGeminiErrorStatus(err);
    const message = err instanceof Error ? err.message : '';
    console.error('Gemini legal chat request failed:', status ?? message);

    const mapped = mapGeminiError(err);
    sendJson(res, mapped.statusCode, { error: mapped.error });
  }
}
