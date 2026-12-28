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
  setHeader: (name: string, value: string) => void;
  end: (chunk?: string) => void;
  status?: (code: number) => ServerlessResponse;
  json?: (payload: unknown) => void;
}

const SYSTEM_PROMPT = `شما «مشاور هوشمند حقوقی املاک و قوانین شهرداری» در سامانه گروه املاک کسترل هستید.
وظیفه شما پاسخ‌گویی دقیق، ساختاریافته و کاربردی به زبان فارسی به پرسش‌های کاربران درباره:
- قوانین معاملات ملکی، مبایعه‌نامه، قولنامه، کد رهگیری و سامانه کاتب/خودنویس
- شرایط سند رسمی، استعلام ثبتی، وجه التزام تاخیر در انتقال سند، شرط فسخ و چک‌های صیادی
- قراردادهای مشارکت در ساخت، پیش‌فروش ساختمان و تقسیم سهم مالک و سازنده
- قوانین شهرداری تهران و شهرهای ایران، جواز ساخت، تراکم، دستور نقشه، سطح اشغال، عدم خلاف، پایان‌کار و کمیسیون ماده ۱۰۰
- مالیات نقل‌وانتقال، حق‌الزحمه مشاور املاک و حقوق موجر و مستأجر

اصول پاسخ‌گویی:
1. کوتاه، روشن و دسته‌بندی‌شده با تیتر یا خط‌تیره پاسخ دهید.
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

function buildDemoLegalReply(question: string): string {
  const q = question.trim();

  if (q.includes('ماده ۱۰۰') || q.includes('ماده 100') || q.includes('تخلف') || q.includes('جریمه')) {
    return `درباره کمیسیون ماده ۱۰۰ شهرداری:
- صلاحیت رسیدگی: رسیدگی به تخلفات ساختمانی مانند اضافه‌بنا، تغییر کاربری غیرمجاز و عدم رعایت تراکم یا پارکینگ در صلاحیت کمیسیون ماده ۱۰۰ است.
- آرای احتمالی: بسته به نوع تخلف، رای می‌تواند شامل پرداخت جریمه نقدی، اعاده به وضع سابق یا در موارد حاد، تخریب باشد.
- مهلت اعتراض: پس از ابلاغ رای بدوی، مالک معمولاً ۱۰ روز مهلت دارد تا اعتراض خود را در کمیسیون تجدیدنظر ماده ۱۰۰ ثبت کند.
- توصیه عملی: پیش از خرید ملک، حتماً گواهی «عدم خلاف» و «پایان‌کار» به‌روز شهرداری را استعلام کنید تا بدهی تخلف به خریدار منتقل نشود.`;
  }

  if (q.includes('جواز') || q.includes('پروانه') || q.includes('تراکم') || q.includes('دستور نقشه') || q.includes('شهرداری')) {
    return `مراحل و نکات کلیدی اخذ جواز ساخت و تراکم شهرداری:
- گام نخست: دریافت «دستور نقشه» از دفتر خدمات الکترونیک شهر برای مشخص شدن پهنه طرح تفصیلی، سطح اشغال و تعداد طبقات مجاز.
- بررسی اصلاحی و گذر: میزان عقب‌نشینی ملک نسبت به عرض معبر در متراژ مفید ساخت بسیار تعیین‌کننده است.
- طراحی و تاییدیه‌ها: تهیه نقشه‌های معماری، سازه و تاسیسات توسط مهندسان دارای پروانه اشتغال و تایید در سازمان نظام مهندسی.
- پایان‌کار: پس از اتمام ساخت و رفع خلافی‌های احتمالی، برای صدور سند تک‌برگ تفکیکی باید گواهی پایان‌کار دریافت شود.`;
  }

  if (q.includes('سند') || q.includes('وجه التزام') || q.includes('تاخیر') || q.includes('دفترخانه')) {
    return `نکات حقوقی انتقال سند رسمی و وجه التزام:
- تعیین رقم دقیق خسارت: در مبایعه‌نامه حتماً مبلغ مقطوع روزانه یا درصد مشخصی به عنوان وجه التزام تاخیر در انتقال سند قید کنید.
- حفظ اهرم مالی: عرف امن این است که حدود ۱۵ تا ۲۰ درصد ثمن معامله تا روز امضای سند رسمی در دفترخانه باقی بماند.
- گواهی عدم حضور: در صورت حاضر نشدن طرف مقابل در تاریخ مقرر، اخذ گواهی عدم حضور از سردفتر شرط اصلی پیگیری حقوقی است.
- استعلام‌های الزامی: پیش از پرداخت مرحله آخر، استعلام ثبتی، مفاصاحساب دارایی و عوارض نوسازی/شهرداری را بررسی کنید.`;
  }

  if (q.includes('مشارکت') || q.includes('سازنده') || q.includes('بلاعوض') || q.includes('پیش‌فروش') || q.includes('پیش خرید')) {
    return `اصول کلیدی در قرارداد مشارکت در ساخت و پیش‌خرید:
- انتقال مرحله‌ای سهم سازنده: قدرالسهم سازنده را یک‌جا منتقل نکنید؛ انتقال را به پیشرفت فیزیکی (جواز و اسکلت، نازک‌کاری، پایان‌کار) گره بزنید.
- لیست متریال: برند، کیفیت و مشخصات فنی آسانسور، سنگ، پنجره و تاسیسات را به عنوان پیوست الزامی قرارداد امضا کنید.
- تضمین زمان‌بندی: برای تاخیر در اخذ پروانه، سفت‌کاری و تحویل نهایی خسارت روزانه و شرط فسخ تعیین نمایید.
- انطباق قانونی: در پیش‌خرید، پروانه ساختمانی معتبر، شناسه پلاک ثبتی و نحوه محاسبه اختلاف متراژ پس از تفکیک باید دقیق ثبت شود.`;
  }

  if (q.includes('چک') || q.includes('فسخ') || q.includes('صیاد') || q.includes('ثمن')) {
    return `ضمانت پرداخت چک‌ها و شرط فسخ در معاملات ملکی:
- ثبت صیادی: همه چک‌های ثمن معامله باید در سامانه صیاد به نام فروشنده ثبت و شناسه ۱۶ رقمی آن‌ها در مبایعه‌نامه درج شود.
- شرط صریح فسخ: برگشت خوردن چک به‌تنهایی معامله را فسخ نمی‌کند؛ لازم است «حق فسخ یک‌طرفه فروشنده در صورت عدم وصول چک» صریحاً نوشته شود.
- مهلت اعمال فسخ: معمولاً بازه ۳ تا ۵ روز کاری پس از سررسید و صدور گواهی عدم پرداخت برای ارسال اظهارنامه فسخ تعیین می‌شود.`;
  }

  if (q.includes('اجاره') || q.includes('رهن') || q.includes('ودیعه') || q.includes('موجر') || q.includes('مستأجر')) {
    return `نکات مهم قراردادهای رهن و اجاره:
- ثبت رسمی: قرارداد را با کد رهگیری معتبر و با بررسی سند مالکیت یا وکالت‌نامه رسمی موجر تنظیم کنید.
- هزینه‌ها و تعمیرات: تعمیرات اساسی (موتورخانه، لوله‌کشی اصلی) بر عهده موجر و هزینه‌های مصرفی و جزئی بر عهده مستأجر است.
- شرایط تخلیه و ودیعه: نحوه و زمان دقیق استرداد ودیعه، صورتجلسه تحویل تجهیزات ملک و خسارت تاخیر تخلیه را مکتوب نمایید.`;
  }

  return `پاسخ راهنمای اولیه درباره پرسش حقوقی و ملکی شما:
- مدارک پایه: پیش از هر تعهد مالی، اصالت سند تک‌برگ، هویت مالک رسمی و وضعیت بازداشتی یا رهنی نبودن ملک را استعلام کنید.
- وضعیت شهرداری: نبود بدهی عوارض نوسازی، گواهی عدم خلاف و انطباق پایان‌کار با وضع موجود ملک را بررسی نمایید.
- شفافیت قراردادی: مبالغ، تاریخ دقیق تحویل، زمان حضور در دفترخانه، وجه التزام روزانه و تکلیف هزینه‌های انتقال را با عدد مشخص بنویسید.
- اگر سوال مشخص‌تری درباره کمیسیون ماده ۱۰۰، جواز ساخت، مشارکت در ساخت، وجه التزام یا شرط فسخ دارید، بفرمایید تا جزئیات بیشتری ارائه شود.`;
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

  const apiKey = process.env.DEEPSEEK_API_KEY?.trim();

  if (!apiKey) {
    sendJson(res, 200, {
      reply: buildDemoLegalReply(lastUserMessage.content),
      mode: 'demo',
    });
    return;
  }

  try {
    const upstreamResponse = await fetch('https://api.deepseek.com/chat/completions', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${apiKey}`,
      },
      body: JSON.stringify({
        model: 'deepseek-chat',
        messages: [{ role: 'system', content: SYSTEM_PROMPT }, ...messages],
        temperature: 0.4,
        max_tokens: 900,
      }),
      signal: AbortSignal.timeout(25_000),
    });

    if (!upstreamResponse.ok) {
      console.error('DeepSeek upstream error status:', upstreamResponse.status);
      sendJson(res, 502, {
        error: 'دریافت پاسخ از سرویس DeepSeek انجام نشد. لطفاً لحظاتی دیگر دوباره تلاش کنید.',
      });
      return;
    }

    const data = (await upstreamResponse.json()) as {
      choices?: Array<{ message?: { content?: unknown } }>;
    };

    const reply = data?.choices?.[0]?.message?.content;
    if (typeof reply !== 'string' || !reply.trim()) {
      sendJson(res, 502, {
        error: 'پاسخ معتبری از سرویس مشاور حقوقی دریافت نشد.',
      });
      return;
    }

    sendJson(res, 200, {
      reply: reply.trim(),
      mode: 'live',
    });
  } catch (err) {
    const errorName = err instanceof Error ? err.name : 'UnknownError';
    console.error('DeepSeek request failed:', errorName);
    sendJson(res, 502, {
      error: 'ارتباط با سرویس مشاور حقوقی با خطا یا تاخیر مواجه شد. لطفاً دوباره امتحان کنید.',
    });
  }
}
