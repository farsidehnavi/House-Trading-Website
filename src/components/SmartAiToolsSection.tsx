import React, { useMemo, useState } from 'react';
import {
  AlertTriangle,
  ArrowUpLeft,
  Check,
  Copy,
  FileText,
  Scale,
  ShieldCheck,
  Sparkles,
  Target,
} from 'lucide-react';
import {
  NEIGHBORHOOD_OPTIONS,
  PROPERTY_TYPE_LABELS,
} from '../data/sampleListings';
import { Neighborhood, PropertyListing, PropertyType } from '../types/realEstate';
import {
  formatPersianNumber,
  formatTomanCompact,
  parseNumericInput,
  toPersianDigits,
} from '../utils/persianFormat';
import { MacWindow } from './MacWindow';
import { PropertyMedia } from './PropertyMedia';
import { SegmentedControl } from './SegmentedControl';

type AiToolTab = 'matcher' | 'legal' | 'adgen';
type AdTone = 'luxury' | 'social' | 'investment';

interface SmartAiToolsSectionProps {
  listings: PropertyListing[];
  onSelectListing: (listing: PropertyListing) => void;
}

interface MatchedResult {
  listing: PropertyListing;
  score: number;
  reasons: string[];
}

interface LegalAnalysisResult {
  topicTitle: string;
  riskLevel: 'بالا' | 'متوسط' | 'استاندارد';
  summary: string;
  risks: string[];
  checklist: string[];
  suggestedClause: string;
}

const LEGAL_PRESETS: { label: string; text: string }[] = [
  {
    label: 'وجه التزام تاخیر سند',
    text: 'در صورت تاخیر فروشنده در تنظیم سند رسمی انتقال در دفترخانه، روزانه مبلغ ثابتی به عنوان وجه التزام تعیین نشده و صرفاً ذکر شده است طرفین توافق خواهند کرد.',
  },
  {
    label: 'شرط فسخ و چک ثمن معامله',
    text: 'خریدار الباقی ثمن معامله را طی دو فقره چک بانکی پرداخت می‌کند، ولی در قرارداد قید نشده که در صورت برگشت خوردن چک، فروشنده حق فسخ یک‌طرفه دارد یا خیر.',
  },
  {
    label: 'مشارکت در ساخت و بلاعوض',
    text: 'قرارداد مشارکت در ساخت بدون جدول زمان‌بندی مراحل سفت‌کاری، نازک‌کاری و اخذ پایان‌کار تنظیم شده و ضمانت اجرایی برای تاخیر سازنده در نظر گرفته نشده است.',
  },
  {
    label: 'پیش‌خرید واحد بدون پایان‌کار',
    text: 'آپارتمان در مرحله سفت‌کاری به صورت قولنامه‌ای پیش‌خرید می‌شود و کد رهگیری و گواهی عدم خلاف شهرداری در قرارداد ذکر نشده است.',
  },
];

const AD_FEATURE_OPTIONS = [
  'نورگیر جنوبی',
  'پارکینگ سندی',
  'آسانسور',
  'تراس قابل چیدمان',
  'سند تک‌برگ',
  'لابی و نگهبانی',
  'بازسازی کامل',
  'انباری اختصاصی',
];

function analyzeLegalInput(rawText: string): LegalAnalysisResult {
  const text = rawText.trim();

  if (!text) {
    return {
      topicTitle: 'تحلیل عمومی قرارداد ملکی',
      riskLevel: 'متوسط',
      summary:
        'برای بررسی دقیق‌تر، متن یک بند از مبایعه‌نامه یا پرسش حقوقی خود را وارد کنید یا از نمونه‌های آماده بالا استفاده نمایید.',
      risks: [
        'عدم درج مشخصات دقیق پلاک ثبتی و کد پستی ملک',
        'نبود تاریخ دقیق حضور در دفترخانه و تعیین وجه التزام روزانه',
      ],
      checklist: [
        'استعلام ثبتی سند، بازداشتی نبودن ملک و انطباق مشخصات مالک با کارت ملی',
        'ثبت قرارداد در سامانه کاتب / خودنویس و دریافت کد رهگیری معتبر',
      ],
      suggestedClause:
        'فروشنده متعهد است در تاریخ مقرر با در دست داشتن مفاصاحساب دارایی، شهرداری و استعلام ثبت در دفترخانه حاضر شود؛ در غیر این صورت برای هر روز تاخیر مبلغ مقطوعی به عنوان خسارت تاخیر تادیه به خریدار پرداخت خواهد کرد.',
    };
  }

  if (
    text.includes('سند') ||
    text.includes('وجه التزام') ||
    text.includes('تاخیر') ||
    text.includes('دفترخانه')
  ) {
    return {
      topicTitle: 'ریسک تاخیر در انتقال سند رسمی و وجه التزام',
      riskLevel: 'بالا',
      summary:
        'مبهم بودن یا نبودن وجه التزام روزانه در قرارداد، پیگیری حقوقی تاخیر در انتقال سند را بسیار دشوار می‌کند و انگیزه فروشنده برای آماده کردن مدارک شهرداری و دارایی را کاهش می‌دهد.',
      risks: [
        'عبارت کلی «توافق طرفین» از نظر دادگاه قابلیت مطالبه خسارت روزانه ایجاد نمی‌کند.',
        'در صورت عدم صدور گواهی عدم حضور در دفترخانه، امکان اثبات تخلف فروشنده از بین می‌رود.',
        'نگه‌داشتن مبلغ کم برای روز انتقال سند ممکن است هزینه تاخیر را پوشش ندهد.',
      ],
      checklist: [
        'درج عدد مشخص وجه التزام به ازای هر روز تاخیر (مثلاً ۰٫۱ درصد ارزش معامله یا رقم مقطوع روزانه)',
        'نگه‌داشتن حداقل ۱۵ تا ۲۰ درصد ثمن معامله برای زمان تنظیم سند رسمی در دفترخانه',
        'درج نام و شماره دقیق دفترخانه اسناد رسمی و ساعت حضور طرفین در قرارداد',
      ],
      suggestedClause:
        'چنانچه هر یک از طرفین در تاریخ مقرر جهت امضای سند رسمی در دفترخانه تعیین‌شده حاضر نشود یا مدارک لازم را ارائه نکند، طرف مقابل مکلف به اخذ گواهی عدم حضور بوده و متخلف ملزم به پرداخت مبلغ روزانه ۱۰٬۰۰۰٬۰۰۰ تومان به عنوان وجه التزام عدم انجام تعهد و بدون اسقاط تعهد اصلی خواهد بود.',
    };
  }

  if (text.includes('چک') || text.includes('فسخ') || text.includes('ثمن') || text.includes('برگشت')) {
    return {
      topicTitle: 'ضمانت پرداخت ثمن و حق فسخ در مبایعه‌نامه',
      riskLevel: 'بالا',
      summary:
        'بر اساس رویه قضایی، اگر در قرارداد تصریح نشود که پاس نشدن چک موجب «فسخ قرارداد» است، فروشنده فقط می‌تواند وجه چک را مطالبه کند و نمی‌تواند معامله را برهم بزند.',
      risks: [
        'بدون شرط صریح خیار تخلف از شرط، برگشت خوردن چک به خودی خود قرارداد را منحل نمی‌کند.',
        'نبود مهلت محدود برای اعمال حق فسخ می‌تواند باعث اختلافات طولانی ثبتی شود.',
        'شماره صیادی ۱۶ رقمی چک‌ها باید حتماً در متن قرارداد ثبت و تایید سیستمی شود.',
      ],
      checklist: [
        'ثبت تمام چک‌ها در سامانه صیاد به نام فروشنده و قید شناسه ۱۶ رقمی در قرارداد',
        'درج شرط صریح حق فسخ یک‌طرفه برای فروشنده ظرف ۵ روز کاری پس از صدور گواهی عدم پرداخت',
        'تعیین تکلیف وضعیت تصرف ملک و استرداد مبالغ دریافتی در صورت اعمال فسخ',
      ],
      suggestedClause:
        'توافق گردید چنانچه هر یک از چک‌های ثمن معامله در سررسید به هر دلیل وصول نشود و گواهی عدم پرداخت صادر گردد، فروشنده حق دارد ظرف حداکثر ۵ روز کاری پس از سررسید، قرارداد را به صورت یک‌طرفه از طریق ارسال اظهارنامه رسمی فسخ نماید.',
    };
  }

  if (
    text.includes('مشارکت') ||
    text.includes('سازنده') ||
    text.includes('بلاعوض') ||
    text.includes('تراکم')
  ) {
    return {
      topicTitle: 'تضامین فنی و زمان‌بندی در قرارداد مشارکت در ساخت',
      riskLevel: 'بالا',
      summary:
        'قراردادهای مشارکت بدون جدول پیشرفت فیزیکی (فازبندی) و فهرست متریال دقیق، بیشترین پرونده‌های اختلافی بین مالکین و سازندگان را ایجاد می‌کنند.',
      risks: [
        'انتقال سند قدرالسهم مالک به نام سازنده پیش از تکمیل مراحل اجرایی پرریسک است.',
        'نبود لیست مشخصات فنی (تاسیسات، آسانسور، سنگ و پنجره) منجر به افت کیفیت ساخت می‌شود.',
        'عدم تعیین تکلیف اسکان موقت مالک و خسارت تاخیر تحویل پروژه.',
      ],
      checklist: [
        'منوط کردن انتقال سند سهم سازنده به تایید ناظر پروژه در ۳ مرحله (سفت‌کاری، نازک‌کاری، پایان‌کار)',
        'پیوست کردن جدول متریال با ذکر برند، درجه کیفی و استاندارد اجرایی',
        'تعیین حق فسخ یا تعدیل در صورت تاخیر بیش از ۶ ماه غیرموجه در اخذ جواز یا تحویل',
      ],
      suggestedClause:
        'انتقال قدرالسهم سازنده از پلاک ثبتی صرفاً در سه قسط مساوی متناسب با پیشرفت فیزیکی کار (اخذ جواز و اتمام اسکلت، اتمام نازک‌کاری، و اخذ گواهی پایان‌کار و تفکیک) با تایید مکتوب مهندس ناظر طرفین انجام خواهد شد.',
    };
  }

  if (
    text.includes('پیش') ||
    text.includes('پایان‌کار') ||
    text.includes('عدم خلاف') ||
    text.includes('قولنامه')
  ) {
    return {
      topicTitle: 'بررسی حقوقی پیش‌خرید و انطباق با قانون پیش‌فروش ساختمان',
      riskLevel: 'متوسط',
      summary:
        'پیش‌خرید ملک صرفاً با مبایعه‌نامه عادی بدون استعلام پروانه ساختمانی، نقشه مصوب و تعهد مشخص متراژ مفید، خریدار را در معرض تغییر نقشه یا کسری مساحت قرار می‌دهد.',
      risks: [
        'احتمال فروش هم‌زمان یک واحد به چند نفر در نبود قرارداد رسمی یا کد رهگیری معتبر',
        'اختلاف در مساحت نهایی واحد هنگام اخذ صورتمجلس تفکیکی بدون فرمول تعدیل قیمت',
        'عدم وجود گواهی عدم خلاف شهرداری یا وجود بدهی جریمه ماده ۱۰۰',
      ],
      checklist: [
        'رویت اصل پروانه ساختمانی، شناسنامه فنی ساختمان و نقشه ممهور نظام مهندسی',
        'درج شماره واحد، طبقه، جهت نورگیری، پارکینگ و انباری طبق نقشه مصوب',
        'تعیین فرمول محاسبه مابه‌التفاوت متراژ تا سقف تلورانس ۳ تا ۵ درصد',
      ],
      suggestedClause:
        'چنانچه پس از اخذ صورتمجلس تفکیکی ثبتی، مساحت مفید واحد بیش از ۳ درصد با متراژ مندرج در این قرارداد اختلاف داشته باشد، مابه‌التفاوت بر اساس نرخ پایه هر مترمربع مندرج در قرارداد محاسبه و هم‌زمان با تنظیم سند رسمی تسویه می‌گردد.',
    };
  }

  return {
    topicTitle: 'ارزیابی حقوقی بند قراردادی واردشده',
    riskLevel: 'استاندارد',
    summary:
      'متن بررسی شد. برای کاهش ریسک معاملاتی، اطمینان از شفافیت اعداد، تاریخ‌ها، تعهدات طرفین و ضمانت اجرا در متن بند ضروری است.',
    risks: [
      'وجود عبارات تفسیربردار بدون زمان‌بندی دقیق یا عدد مشخص می‌تواند اجرای تعهد را کند کند.',
      'تضمین شود کلیه الحاقات و توافقات شفاهی با امضای طرفین و دو شاهد در قرارداد مکتوب شوند.',
    ],
    checklist: [
      'تطبیق هویت امضاکننده با مالک رسمی یا وکیل دارای وکالت‌نامه فروش و اخذ ثمن',
      'تعیین دقیق مسئولیت پرداخت مالیات نقل‌وانتقال، عوارض شهرداری، شارژ معوقه و هزینه‌های دفترخانه',
      'گرفتن کد رهگیری و تاییدیه سیستمی هم‌زمان با امضای قرارداد',
    ],
    suggestedClause:
      'کلیه هزینه‌های مربوط به استعلامات، مفاصاحساب دارایی، عوارض شهرداری و تسویه قبوض مصرفی و شارژ ساختمان تا روز تحویل و تنظیم سند رسمی بر عهده فروشنده بوده و حق‌التحریر دفترخانه مطابق عرف / بالمناصفه پرداخت می‌گردد.',
  };
}

export const SmartAiToolsSection: React.FC<SmartAiToolsSectionProps> = ({
  listings,
  onSelectListing,
}) => {
  const [activeTab, setActiveTab] = useState<AiToolTab>('matcher');
  const [isExpanded, setIsExpanded] = useState(false);

  // --- Tab 1: Smart Matcher State ---
  const [matcherBudgetInput, setMatcherBudgetInput] = useState('22');
  const [matcherNeighborhood, setMatcherNeighborhood] = useState<Neighborhood | 'all'>('all');
  const [matcherType, setMatcherType] = useState<PropertyType | 'all'>('all');
  const [matcherMinAreaInput, setMatcherMinAreaInput] = useState('140');
  const [matcherMinBedrooms, setMatcherMinBedrooms] = useState<number>(0);

  // --- Tab 2: Legal Assistant State ---
  const [legalQuery, setLegalQuery] = useState(LEGAL_PRESETS[0].text);
  const [submittedLegalText, setSubmittedLegalText] = useState(LEGAL_PRESETS[0].text);

  // --- Tab 3: Auto-Listing Generator State ---
  const [adType, setAdType] = useState<PropertyType>('apartment');
  const [adNeighborhood, setAdNeighborhood] = useState<Neighborhood>('چهارباغ بالا و جلفا');
  const [adAreaInput, setAdAreaInput] = useState('145');
  const [adFloorInput, setAdFloorInput] = useState('4');
  const [adBedrooms, setAdBedrooms] = useState(3);
  const [adYearBuiltInput, setAdYearBuiltInput] = useState('1402');
  const [adPriceBillionInput, setAdPriceBillionInput] = useState('16');
  const [adTone, setAdTone] = useState<AdTone>('luxury');
  const [adFeatures, setAdFeatures] = useState<string[]>([
    'نورگیر جنوبی',
    'پارکینگ سندی',
    'آسانسور',
    'سند تک‌برگ',
  ]);
  const [copiedAd, setCopiedAd] = useState(false);
  const [copiedClause, setCopiedClause] = useState(false);

  // --- Smart Matcher Computation ---
  const matchedResults = useMemo<MatchedResult[]>(() => {
    const budgetToman = Math.max(1, parseNumericInput(matcherBudgetInput)) * 1_000_000_000;
    const minArea = Math.max(0, parseNumericInput(matcherMinAreaInput));

    return listings.map((listing) => {
      let score = 0;
      const reasons: string[] = [];

      // 1. Budget score (40 pts)
      if (listing.price <= budgetToman) {
        const utilization = listing.price / budgetToman;
        score += utilization >= 0.55 ? 40 : 34;
        reasons.push('قیمت در سقف بودجه پیشنهادی شما قرار دارد');
      } else {
        const overRatio = (listing.price - budgetToman) / budgetToman;
        if (overRatio <= 0.18) {
          score += 24;
          reasons.push(
            `تنها حدود ${formatPersianNumber(Math.round(overRatio * 100))}٪ بالاتر از بودجه هدف`
          );
        } else {
          score += 6;
        }
      }

      // 2. Neighborhood score (25 pts)
      if (matcherNeighborhood === 'all') {
        score += 20;
      } else if (listing.neighborhood === matcherNeighborhood) {
        score += 25;
        reasons.push(`واقع در محله منتخب شما (${listing.neighborhood})`);
      } else {
        score += 5;
      }

      // 3. Property type score (20 pts)
      if (matcherType === 'all') {
        score += 17;
      } else if (listing.type === matcherType) {
        score += 20;
        reasons.push(`منطبق با کاربری ${PROPERTY_TYPE_LABELS[listing.type]}`);
      } else {
        score += 3;
      }

      // 4. Area score (10 pts)
      if (minArea <= 0 || listing.areaSqm >= minArea) {
        score += 10;
        if (minArea > 0) {
          reasons.push(`متراژ (${listing.areaLabel}) بیش از حداقل درخواستی`);
        }
      } else if (listing.areaSqm >= minArea * 0.85) {
        score += 5;
      }

      // 5. Bedrooms score (5 pts)
      if (matcherMinBedrooms === 0) {
        score += 5;
      } else if ((listing.bedrooms ?? 0) >= matcherMinBedrooms) {
        score += 5;
        reasons.push(`دارای ${formatPersianNumber(listing.bedrooms ?? 0)} اتاق خواب`);
      }

      const clampedScore = Math.min(99, Math.max(25, Math.round(score)));
      return {
        listing,
        score: clampedScore,
        reasons:
          reasons.length > 0
            ? reasons.slice(0, 3)
            : [`گزینه جایگزین مناسب در ${listing.neighborhood}`],
      };
    })
      .sort((a, b) => b.score - a.score)
      .slice(0, 3);
  }, [
    listings,
    matcherBudgetInput,
    matcherNeighborhood,
    matcherType,
    matcherMinAreaInput,
    matcherMinBedrooms,
  ]);

  // --- Legal Analysis ---
  const legalAnalysis = useMemo(
    () => analyzeLegalInput(submittedLegalText),
    [submittedLegalText]
  );

  // --- Auto-Listing Generator ---
  const generatedAd = useMemo(() => {
    const area = Math.max(20, Math.round(parseNumericInput(adAreaInput) || 120));
    const floor = Math.max(0, Math.round(parseNumericInput(adFloorInput) || 1));
    const yearBuilt = Math.max(1360, Math.round(parseNumericInput(adYearBuiltInput) || 1402));
    const priceBillion = Math.max(0.5, parseNumericInput(adPriceBillionInput) || 20);
    const totalToman = priceBillion * 1_000_000_000;
    const perSqmToman = Math.round(totalToman / Math.max(area, 1));
    const typeLabel = PROPERTY_TYPE_LABELS[adType];
    const age = Math.max(0, 1405 - yearBuilt);
    const agePhrase = age === 0 ? 'نوساز کلیدنخورده' : `${formatPersianNumber(age)} سال ساخت (${toPersianDigits(yearBuilt)})`;

    const featuresJoined =
      adFeatures.length > 0 ? adFeatures.join('، ') : 'امکانات کامل رفاهی و سند معتبر';

    let headline = '';
    let body = '';

    if (adTone === 'luxury') {
      headline = `${typeLabel} ${formatPersianNumber(area)} متری خوش‌نقشه در ${adNeighborhood} · ${agePhrase}`;
      body = `واحدی کم‌نظیر و خوش‌چیدمان در یکی از بهترین فرعی‌های ${adNeighborhood} با ${formatPersianNumber(
        area
      )} متر مربع زیربنای مفید در طبقه ${formatPersianNumber(floor)}${
        adType === 'apartment' || adType === 'house'
          ? ` و ${formatPersianNumber(adBedrooms)} اتاق خواب استاندارد`
          : ''
      }. این ملک با برخورداری از ${featuresJoined}، انتخابی مطمئن برای سکونت آرام یا سرمایه‌گذاری هوشمند است.`;
    } else if (adTone === 'social') {
      headline = `فروش ویژه ${typeLabel} ${formatPersianNumber(area)} متری · ${adNeighborhood}`;
      body = `یک گزینه تمیز و آماده انتقال در ${adNeighborhood}! طبقه ${formatPersianNumber(
        floor
      )}، ${agePhrase}${
        adType === 'apartment' || adType === 'house'
          ? `، ${formatPersianNumber(adBedrooms)} خواب`
          : ''
      }. امکانات کلیدی: ${featuresJoined}. قیمت مناسب نسبت به فایل‌های مشابه منطقه و آماده بازدید با هماهنگی قبلی.`;
    } else {
      headline = `فرصت سرمایه‌گذاری ${typeLabel} ${formatPersianNumber(area)} متری در ${adNeighborhood} (متری ${formatTomanCompact(perSqmToman)})`;
      body = `ارزیابی ارزش: این فایل در محدوده ${adNeighborhood} با قیمت پایه هر مترمربع ${formatTomanCompact(
        perSqmToman
      )} عرضه شده و از نظر نقدشوندگی در سطح مطلوبی قرار دارد. مشخصات کلیدی شامل ${agePhrase}، طبقه ${formatPersianNumber(
        floor
      )} و ویژگی‌هایی نظیر ${featuresJoined} است.`;
    }

    const specLines = [
      `• موقعیت: ${adNeighborhood}`,
      `• نوع و متراژ: ${typeLabel} ${formatPersianNumber(area)} متر مربع`,
      adType !== 'land' ? `• طبقه و سال ساخت: طبقه ${formatPersianNumber(floor)} · ${agePhrase}` : `• سال تنظیم مدارک: ${toPersianDigits(yearBuilt)}`,
      ...(adType === 'apartment' || adType === 'house'
        ? [`• تعداد خواب: ${formatPersianNumber(adBedrooms)} خواب`]
        : []),
      `• امکانات شاخص: ${featuresJoined}`,
      `• قیمت کل پیشنهادی: ${formatTomanCompact(totalToman)} (متری ${formatTomanCompact(perSqmToman)})`,
    ];

    const fullText = `${headline}\n\n${body}\n\nمشخصات کلیدی:\n${specLines.join('\n')}\n\nجهت دریافت اطلاعات تکمیلی و هماهنگی بازدید تماس بگیرید.`;

    return {
      headline,
      body,
      specLines,
      perSqmToman,
      totalToman,
      fullText,
    };
  }, [
    adType,
    adNeighborhood,
    adAreaInput,
    adFloorInput,
    adBedrooms,
    adYearBuiltInput,
    adPriceBillionInput,
    adTone,
    adFeatures,
  ]);

  const toggleAdFeature = (feat: string) => {
    setAdFeatures((prev) =>
      prev.includes(feat) ? prev.filter((item) => item !== feat) : [...prev, feat]
    );
  };

  const handleCopyText = async (text: string, which: 'ad' | 'clause') => {
    try {
      await navigator.clipboard.writeText(text);
    } catch {
      // Clipboard fallback ignored cleanly
    }
    if (which === 'ad') {
      setCopiedAd(true);
      window.setTimeout(() => setCopiedAd(false), 2400);
    } else {
      setCopiedClause(true);
      window.setTimeout(() => setCopiedClause(false), 2400);
    }
  };

  const tabs: { id: AiToolTab; label: string; icon: React.ReactNode }[] = [
    {
      id: 'matcher',
      label: 'تطبیق خودکار خریدار و ملک',
      icon: <Target className="w-4 h-4 shrink-0" aria-hidden="true" />,
    },
    {
      id: 'legal',
      label: 'وکیل هوشمند ملکی',
      icon: <Scale className="w-4 h-4 shrink-0" aria-hidden="true" />,
    },
    {
      id: 'adgen',
      label: 'تولید خودکار آگهی حرفه‌ای',
      icon: <FileText className="w-4 h-4 shrink-0" aria-hidden="true" />,
    },
  ];

  const handleResetActiveTool = () => {
    if (activeTab === 'matcher') {
      setMatcherBudgetInput('22');
      setMatcherNeighborhood('all');
      setMatcherType('all');
      setMatcherMinAreaInput('140');
      setMatcherMinBedrooms(0);
    } else if (activeTab === 'legal') {
      setLegalQuery(LEGAL_PRESETS[0].text);
      setSubmittedLegalText(LEGAL_PRESETS[0].text);
    } else {
      setAdType('apartment');
      setAdNeighborhood('چهارباغ بالا و جلفا');
      setAdAreaInput('145');
      setAdFloorInput('4');
      setAdBedrooms(3);
      setAdYearBuiltInput('1402');
      setAdPriceBillionInput('16');
      setAdTone('luxury');
      setAdFeatures(['نورگیر جنوبی', 'پارکینگ سندی', 'آسانسور', 'سند تک‌برگ']);
    }
  };

  const activeToolMeta = tabs.find((t) => t.id === activeTab) ?? tabs[0];

  return (
    <section
      id="ai-tools"
      aria-label="دستیار هوشمند املاک"
      className="pt-6 sm:pt-8 pb-8 scroll-mt-20"
    >
      <div
        className={`mx-auto px-3 sm:px-6 lg:px-8 transition-[max-width] duration-200 ${
          isExpanded ? 'max-w-[1440px]' : 'max-w-[1280px]'
        }`}
      >
        <div className="max-w-2xl mb-6">
          <div className="inline-flex items-center gap-1.5 text-xs font-semibold text-blue-700 dark:text-sky-300 mb-1.5">
            <Sparkles className="w-4 h-4" aria-hidden="true" />
            <span>دستیار هوشمند املاک</span>
          </div>
          <h1 className="font-display text-2xl sm:text-3xl font-bold tracking-tight text-slate-900 dark:text-white">
            ابزارهای هوشمند تطبیق، حقوقی و تولید آگهی
          </h1>
          <p className="text-sm text-slate-600 dark:text-slate-300 mt-1.5">
            نیاز خرید خود را وارد کنید تا بهترین فایل‌ها امتیازدهی شوند، بندهای قرارداد را بررسی کنید یا آگهی حرفه‌ای بسازید.
          </p>
        </div>

        {/* Tool Tabs (macOS Segmented Control) */}
        <div className="mb-5">
          <SegmentedControl
            options={tabs.map((t) => ({ value: t.id, label: t.label, icon: t.icon }))}
            value={activeTab}
            onChange={setActiveTab}
            layoutId="ai-tools-tabs-pill"
            ariaLabel="ابزارهای دستیار هوشمند"
            role="tablist"
            size="md"
            fullWidthOnMobile
          />
        </div>

        <MacWindow
          title={activeToolMeta.label}
          subtitle="دستیار هوشمند املاک کسترل"
          onMinimize={handleResetActiveTool}
          minimizeLabel="بازنشانی مقادیر این ابزار"
          onToggleExpand={() => setIsExpanded((v) => !v)}
          isExpanded={isExpanded}
          expandLabel={isExpanded ? 'عرض استاندارد' : 'بزرگ‌نمایی پنجره'}
          bodyClassName="p-4 sm:p-7"
        >

        {/* TAB 1: Smart Buyer–Property Matcher */}
        {activeTab === 'matcher' && (
          <div>
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 sm:gap-8">
              {/* Preferences Form */}
              <div className="lg:col-span-5 space-y-5">
                <div>
                  <h3 className="text-base sm:text-lg font-semibold text-slate-900 dark:text-white">
                    مشخصات ملک مورد نظر خریدار
                  </h3>
                  <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300 mt-1">
                    الگوریتم تطبیق، بودجه، منطقه، کاربری و متراژ را با فایل‌های فعال مقایسه می‌کند.
                  </p>
                </div>

                <div>
                  <label
                    htmlFor="matcher-budget"
                    className="block text-xs font-medium text-slate-600 dark:text-slate-300 mb-1.5"
                  >
                    سقف بودجه (میلیارد تومان)
                  </label>
                  <input
                    id="matcher-budget"
                    type="text"
                    inputMode="decimal"
                    value={matcherBudgetInput}
                    onChange={(e) => setMatcherBudgetInput(e.target.value)}
                    className="w-full h-11 px-3.5 text-base sm:text-sm glass-input rounded-xl tabular-nums"
                  />
                  <div className="flex flex-wrap gap-1.5 mt-2">
                    {[10, 18, 28, 45].map((preset) => (
                      <button
                        key={preset}
                        type="button"
                        onClick={() => setMatcherBudgetInput(String(preset))}
                        className="px-2.5 py-1 text-xs font-medium text-slate-700 dark:text-slate-200 bg-slate-900/[0.06] dark:bg-white/[0.08] hover:bg-slate-900/[0.12] dark:hover:bg-white/[0.14] rounded-md transition-colors cursor-pointer tabular-nums"
                      >
                        {formatPersianNumber(preset)} میلیارد
                      </button>
                    ))}
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label
                      htmlFor="matcher-hood"
                      className="block text-xs font-medium text-slate-600 dark:text-slate-300 mb-1.5"
                    >
                      محله مدنظر
                    </label>
                    <select
                      id="matcher-hood"
                      value={matcherNeighborhood}
                      onChange={(e) =>
                        setMatcherNeighborhood(e.target.value as Neighborhood | 'all')
                      }
                      className="w-full h-11 px-3 text-base sm:text-sm glass-input rounded-xl"
                    >
                      <option value="all" className="text-slate-900 bg-white dark:text-slate-100 dark:bg-slate-900">همه محله‌ها</option>
                      {NEIGHBORHOOD_OPTIONS.map((hood) => (
                        <option
                          key={hood.name}
                          value={hood.name}
                          className="text-slate-900 bg-white dark:text-slate-100 dark:bg-slate-900"
                        >
                          {hood.name}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label
                      htmlFor="matcher-type"
                      className="block text-xs font-medium text-slate-600 dark:text-slate-300 mb-1.5"
                    >
                      نوع ملک
                    </label>
                    <select
                      id="matcher-type"
                      value={matcherType}
                      onChange={(e) => setMatcherType(e.target.value as PropertyType | 'all')}
                      className="w-full h-11 px-3 text-base sm:text-sm glass-input rounded-xl"
                    >
                      <option value="all" className="text-slate-900 bg-white dark:text-slate-100 dark:bg-slate-900">همه انواع ملک</option>
                      {Object.entries(PROPERTY_TYPE_LABELS).map(([key, label]) => (
                        <option
                          key={key}
                          value={key}
                          className="text-slate-900 bg-white dark:text-slate-100 dark:bg-slate-900"
                        >
                          {label}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label
                      htmlFor="matcher-area"
                      className="block text-xs font-medium text-slate-600 dark:text-slate-300 mb-1.5"
                    >
                      حداقل متراژ (متر مربع)
                    </label>
                    <input
                      id="matcher-area"
                      type="text"
                      inputMode="numeric"
                      value={matcherMinAreaInput}
                      onChange={(e) => setMatcherMinAreaInput(e.target.value)}
                      className="w-full h-11 px-3.5 text-base sm:text-sm glass-input rounded-xl tabular-nums"
                    />
                  </div>

                  <div>
                    <span className="block text-xs font-medium text-slate-600 dark:text-slate-300 mb-1.5">
                      حداقل تعداد خواب
                    </span>
                    <div className="grid grid-cols-4 gap-1.5">
                      {[
                        { val: 0, label: 'همه' },
                        { val: 2, label: '۲+' },
                        { val: 3, label: '۳+' },
                        { val: 4, label: '۴+' },
                      ].map((opt) => (
                        <button
                          key={opt.val}
                          type="button"
                          onClick={() => setMatcherMinBedrooms(opt.val)}
                          className={`h-11 text-xs font-medium rounded-lg border transition-colors cursor-pointer ${
                            matcherMinBedrooms === opt.val
                              ? 'bg-gradient-to-l from-blue-600 to-indigo-600 text-white border-transparent shadow-sm'
                              : 'bg-white/65 dark:bg-slate-800/55 text-slate-700 dark:text-slate-200 border-slate-300/60 dark:border-white/12 hover:bg-white dark:hover:bg-slate-800'
                          }`}
                        >
                          {opt.label}
                        </button>
                      ))}
                    </div>
                  </div>
                </div>
              </div>

              {/* Ranked Matching Results */}
              <div className="lg:col-span-7 space-y-3.5">
                <div className="flex items-center justify-between gap-2 pb-2 border-b border-slate-900/[0.08] dark:border-white/[0.1]">
                  <span className="text-sm font-semibold text-slate-900 dark:text-white">
                    برترین فایل‌های منطبق با معیارهای شما
                  </span>
                  <span className="text-xs text-slate-500 dark:text-slate-400 tabular-nums">
                    نمایش {formatPersianNumber(matchedResults.length)} پیشنهاد اول از {formatPersianNumber(listings.length)} ملک
                  </span>
                </div>

                {matchedResults.map(({ listing, score, reasons }, index) => (
                  <div
                    key={listing.id}
                    className="glass-subtle rounded-2xl p-3.5 sm:p-4 flex flex-col sm:flex-row gap-4 items-stretch"
                  >
                    <div className="w-full sm:w-40 aspect-[16/10] sm:aspect-[4/3] rounded-lg overflow-hidden bg-slate-200 dark:bg-slate-800 shrink-0">
                      <PropertyMedia
                        imageUrl={listing.imageUrl}
                        imageAlt={listing.imageAlt}
                        plateType={listing.plateType}
                        title={listing.title}
                        referenceCode={listing.referenceCode}
                      />
                    </div>

                    <div className="flex-1 min-w-0 flex flex-col justify-between gap-2">
                      <div>
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <span className="text-xs font-medium text-slate-500 dark:text-slate-400">
                            اولویت {formatPersianNumber(index + 1)} · {PROPERTY_TYPE_LABELS[listing.type]} · {listing.neighborhood}
                          </span>
                          <span className="text-xs sm:text-sm font-bold text-blue-700 dark:text-sky-300 tabular-nums">
                            تطبیق {formatPersianNumber(score)}٪
                          </span>
                        </div>

                        <h4 className="text-sm sm:text-base font-semibold text-slate-900 dark:text-white mt-1 break-words">
                          {listing.title}
                        </h4>

                        <ul className="mt-2 space-y-1 text-xs text-slate-600 dark:text-slate-300">
                          {reasons.map((reason) => (
                            <li key={reason} className="flex items-start gap-1.5">
                              <span className="text-blue-700 dark:text-sky-300 font-semibold" aria-hidden="true">
                                –
                              </span>
                              <span>{reason}</span>
                            </li>
                          ))}
                        </ul>
                      </div>

                      <div className="pt-2 border-t border-slate-900/[0.08] dark:border-white/[0.1] flex flex-wrap items-center justify-between gap-2">
                        <span className="text-sm font-semibold text-slate-900 dark:text-white tabular-nums">
                          {formatTomanCompact(listing.price)} · {listing.areaLabel}
                        </span>
                        <button
                          type="button"
                          onClick={() => onSelectListing(listing)}
                          className="inline-flex items-center gap-1 text-xs font-semibold text-blue-700 dark:text-sky-300 hover:underline underline-offset-4 cursor-pointer"
                        >
                          <span>مشاهده جزئیات ملک</span>
                          <ArrowUpLeft className="w-3.5 h-3.5" aria-hidden="true" />
                        </button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* TAB 2: Smart Legal & Contract Assistant */}
        {activeTab === 'legal' && (
          <div>
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 sm:gap-8">
              <div className="lg:col-span-5 space-y-4">
                <div>
                  <h3 className="text-base sm:text-lg font-semibold text-slate-900 dark:text-white">
                    بررسی متن مبایعه‌نامه و پرسش حقوقی
                  </h3>
                  <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300 mt-1">
                    متن یک بند قراردادی یا سوال حقوقی ملکی را وارد کنید تا ریسک‌های احتمالی و بند پیشنهادی اصلاحی نمایش داده شود.
                  </p>
                </div>

                <div>
                  <div className="text-xs font-medium text-slate-600 dark:text-slate-300 mb-2">
                    نمونه پرسش‌ها و بندهای پرتکرار:
                  </div>
                  <div className="flex flex-wrap gap-1.5">
                    {LEGAL_PRESETS.map((preset) => (
                      <button
                        key={preset.label}
                        type="button"
                        onClick={() => {
                          setLegalQuery(preset.text);
                          setSubmittedLegalText(preset.text);
                        }}
                        className="min-h-[34px] px-2.5 py-1 text-xs font-medium text-slate-700 dark:text-slate-200 bg-slate-900/[0.06] dark:bg-white/[0.08] hover:bg-slate-900/[0.12] dark:hover:bg-white/[0.14] rounded-md transition-colors cursor-pointer"
                      >
                        {preset.label}
                      </button>
                    ))}
                  </div>
                </div>

                <form
                  onSubmit={(e) => {
                    e.preventDefault();
                    setSubmittedLegalText(legalQuery);
                  }}
                  className="space-y-3"
                >
                  <div>
                    <label
                      htmlFor="legal-clause-input"
                      className="block text-xs font-medium text-slate-600 dark:text-slate-300 mb-1.5"
                    >
                      متن بند قرارداد یا سوال شما
                    </label>
                    <textarea
                      id="legal-clause-input"
                      rows={5}
                      value={legalQuery}
                      onChange={(e) => setLegalQuery(e.target.value)}
                      placeholder="مثال: در صورت تاخیر در تحویل ملک یا انتقال سند، وجه التزام چگونه محاسبه شود؟"
                      className="w-full p-3.5 text-base sm:text-sm leading-relaxed glass-input rounded-xl"
                    />
                  </div>

                  <button
                    type="submit"
                    className="w-full sm:w-auto inline-flex items-center justify-center gap-2 min-h-[44px] px-5 py-2.5 text-sm font-medium mac-btn-primary rounded-lg transition-colors cursor-pointer"
                  >
                    <Scale className="w-4 h-4" aria-hidden="true" />
                    <span>تحلیل حقوقی و بررسی ریسک</span>
                  </button>
                </form>

                <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed pt-1">
                  نکته: این ابزار پاسخ‌های آموزشی و چک‌لیست‌های قراردادی ارائه می‌دهد و جایگزین مشاوره وکیل دادگستری یا سردفتر رسمی نیست.
                </p>
              </div>

              <div className="lg:col-span-7 glass-subtle rounded-2xl p-4 sm:p-6 space-y-5">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-4 border-b border-slate-900/[0.08] dark:border-white/[0.1]">
                  <h4 className="text-base sm:text-lg font-semibold text-slate-900 dark:text-white">
                    {legalAnalysis.topicTitle}
                  </h4>
                  <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-800 dark:text-slate-100 shrink-0">
                    {legalAnalysis.riskLevel === 'بالا' ? (
                      <AlertTriangle className="w-4 h-4 text-amber-600 dark:text-amber-400" aria-hidden="true" />
                    ) : (
                      <ShieldCheck className="w-4 h-4 text-blue-700 dark:text-sky-300" aria-hidden="true" />
                    )}
                    <span>سطح ریسک حقوقی: {legalAnalysis.riskLevel}</span>
                  </span>
                </div>

                <p className="text-sm leading-relaxed text-slate-700 dark:text-slate-200">{legalAnalysis.summary}</p>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div className="bg-white/65 dark:bg-slate-800/55 border border-white/75 dark:border-white/10 rounded-2xl p-4">
                    <div className="text-xs font-semibold text-slate-900 dark:text-white mb-2.5">
                      نقاط آسیب‌پذیر و ریسک‌ها
                    </div>
                    <ul className="space-y-2 text-xs leading-relaxed text-slate-600 dark:text-slate-300">
                      {legalAnalysis.risks.map((risk) => (
                        <li key={risk} className="flex items-start gap-2">
                          <span className="text-amber-600 dark:text-amber-400 font-bold" aria-hidden="true">
                            !
                          </span>
                          <span>{risk}</span>
                        </li>
                      ))}
                    </ul>
                  </div>

                  <div className="bg-white/65 dark:bg-slate-800/55 border border-white/75 dark:border-white/10 rounded-2xl p-4">
                    <div className="text-xs font-semibold text-slate-900 dark:text-white mb-2.5">
                      چک‌لیست پیشگیری قبل از امضا
                    </div>
                    <ul className="space-y-2 text-xs leading-relaxed text-slate-600 dark:text-slate-300">
                      {legalAnalysis.checklist.map((item) => (
                        <li key={item} className="flex items-start gap-2">
                          <Check className="w-3.5 h-3.5 text-blue-700 dark:text-sky-300 mt-0.5 shrink-0" aria-hidden="true" />
                          <span>{item}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                </div>

                <div className="bg-white/65 dark:bg-slate-800/55 border border-white/75 dark:border-white/10 rounded-2xl p-4">
                  <div className="flex items-center justify-between gap-2 mb-2">
                    <span className="text-xs font-semibold text-blue-700 dark:text-sky-300">
                      متن پیشنهادی جهت درج در قرارداد
                    </span>
                    <button
                      type="button"
                      onClick={() => handleCopyText(legalAnalysis.suggestedClause, 'clause')}
                      className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-700 dark:text-slate-200 hover:text-slate-900 dark:hover:text-white cursor-pointer"
                    >
                      {copiedClause ? (
                        <>
                          <Check className="w-3.5 h-3.5 text-blue-700 dark:text-sky-300" aria-hidden="true" />
                          <span>کپی شد</span>
                        </>
                      ) : (
                        <>
                          <Copy className="w-3.5 h-3.5" aria-hidden="true" />
                          <span>کپی متن پیشنهادی</span>
                        </>
                      )}
                    </button>
                  </div>
                  <p className="text-xs sm:text-sm leading-relaxed text-slate-700 dark:text-slate-200">
                    «{legalAnalysis.suggestedClause}»
                  </p>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* TAB 3: Auto-Listing Generator */}
        {activeTab === 'adgen' && (
          <div>
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 sm:gap-8">
              {/* Seller Property Facts */}
              <div className="lg:col-span-6 space-y-4">
                <div>
                  <h3 className="text-base sm:text-lg font-semibold text-slate-900 dark:text-white">
                    مشخصات ملک برای نگارش خودکار آگهی
                  </h3>
                  <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300 mt-1">
                    اطلاعات پایه را وارد کنید تا عنوان، متن تخصصی و خلاصه مشخصات آماده انتشار تولید شود.
                  </p>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label
                      htmlFor="ad-type"
                      className="block text-xs font-medium text-slate-600 dark:text-slate-300 mb-1.5"
                    >
                      نوع ملک
                    </label>
                    <select
                      id="ad-type"
                      value={adType}
                      onChange={(e) => setAdType(e.target.value as PropertyType)}
                      className="w-full h-11 px-3 text-base sm:text-sm glass-input rounded-xl"
                    >
                      {Object.entries(PROPERTY_TYPE_LABELS).map(([key, label]) => (
                        <option
                          key={key}
                          value={key}
                          className="text-slate-900 bg-white dark:text-slate-100 dark:bg-slate-900"
                        >
                          {label}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label
                      htmlFor="ad-hood"
                      className="block text-xs font-medium text-slate-600 dark:text-slate-300 mb-1.5"
                    >
                      محله
                    </label>
                    <select
                      id="ad-hood"
                      value={adNeighborhood}
                      onChange={(e) => setAdNeighborhood(e.target.value as Neighborhood)}
                      className="w-full h-11 px-3 text-base sm:text-sm glass-input rounded-xl"
                    >
                      {NEIGHBORHOOD_OPTIONS.map((hood) => (
                        <option
                          key={hood.name}
                          value={hood.name}
                          className="text-slate-900 bg-white dark:text-slate-100 dark:bg-slate-900"
                        >
                          {hood.name}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>

                <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                  <div>
                    <label
                      htmlFor="ad-area"
                      className="block text-xs font-medium text-slate-600 dark:text-slate-300 mb-1.5"
                    >
                      متراژ (متر)
                    </label>
                    <input
                      id="ad-area"
                      type="text"
                      inputMode="numeric"
                      value={adAreaInput}
                      onChange={(e) => setAdAreaInput(e.target.value)}
                      className="w-full h-11 px-3 text-base sm:text-sm glass-input rounded-xl tabular-nums"
                    />
                  </div>
                  <div>
                    <label
                      htmlFor="ad-floor"
                      className="block text-xs font-medium text-slate-600 dark:text-slate-300 mb-1.5"
                    >
                      طبقه
                    </label>
                    <input
                      id="ad-floor"
                      type="text"
                      inputMode="numeric"
                      value={adFloorInput}
                      onChange={(e) => setAdFloorInput(e.target.value)}
                      className="w-full h-11 px-3 text-base sm:text-sm glass-input rounded-xl tabular-nums"
                    />
                  </div>
                  <div>
                    <label
                      htmlFor="ad-year"
                      className="block text-xs font-medium text-slate-600 dark:text-slate-300 mb-1.5"
                    >
                      سال ساخت
                    </label>
                    <input
                      id="ad-year"
                      type="text"
                      inputMode="numeric"
                      value={adYearBuiltInput}
                      onChange={(e) => setAdYearBuiltInput(e.target.value)}
                      className="w-full h-11 px-3 text-base sm:text-sm glass-input rounded-xl tabular-nums"
                    />
                  </div>
                  <div>
                    <label
                      htmlFor="ad-price"
                      className="block text-xs font-medium text-slate-600 dark:text-slate-300 mb-1.5"
                    >
                      قیمت (میلیارد)
                    </label>
                    <input
                      id="ad-price"
                      type="text"
                      inputMode="decimal"
                      value={adPriceBillionInput}
                      onChange={(e) => setAdPriceBillionInput(e.target.value)}
                      className="w-full h-11 px-3 text-base sm:text-sm glass-input rounded-xl tabular-nums"
                    />
                  </div>
                </div>

                {(adType === 'apartment' || adType === 'house') && (
                  <div>
                    <span className="block text-xs font-medium text-slate-600 dark:text-slate-300 mb-1.5">
                      تعداد اتاق خواب
                    </span>
                    <div className="grid grid-cols-5 gap-1.5">
                      {[1, 2, 3, 4, 5].map((count) => (
                        <button
                          key={count}
                          type="button"
                          onClick={() => setAdBedrooms(count)}
                          className={`h-10 text-xs font-medium rounded-lg border transition-colors cursor-pointer tabular-nums ${
                            adBedrooms === count
                              ? 'bg-gradient-to-l from-blue-600 to-indigo-600 text-white border-transparent shadow-sm'
                              : 'bg-white/65 dark:bg-slate-800/55 text-slate-700 dark:text-slate-200 border-slate-300/60 dark:border-white/12 hover:bg-white dark:hover:bg-slate-800'
                          }`}
                        >
                          {formatPersianNumber(count)} خواب
                        </button>
                      ))}
                    </div>
                  </div>
                )}

                <div>
                  <span className="block text-xs font-medium text-slate-600 dark:text-slate-300 mb-1.5">
                    امکانات و نقاط قوت ملک
                  </span>
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                    {AD_FEATURE_OPTIONS.map((feat) => {
                      const active = adFeatures.includes(feat);
                      return (
                        <button
                          key={feat}
                          type="button"
                          onClick={() => toggleAdFeature(feat)}
                          className={`min-h-[38px] px-2.5 py-1.5 text-xs font-medium rounded-lg border transition-colors cursor-pointer ${
                            active
                              ? 'bg-gradient-to-l from-blue-600 to-indigo-600 text-white border-transparent shadow-sm'
                              : 'bg-white/65 dark:bg-slate-800/55 text-slate-700 dark:text-slate-200 border-slate-300/60 dark:border-white/12 hover:bg-white dark:hover:bg-slate-800'
                          }`}
                        >
                          {feat}
                        </button>
                      );
                    })}
                  </div>
                </div>

                <div>
                  <span className="block text-xs font-medium text-slate-600 dark:text-slate-300 mb-1.5">
                    لحن نگارش آگهی
                  </span>
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                    {[
                      { id: 'luxury' as AdTone, label: 'رسمی و لوکس' },
                      { id: 'social' as AdTone, label: 'کوتاه و شبکه‌های اجتماعی' },
                      { id: 'investment' as AdTone, label: 'تحلیلی و سرمایه‌گذاری' },
                    ].map((tone) => (
                      <button
                        key={tone.id}
                        type="button"
                        onClick={() => setAdTone(tone.id)}
                        className={`min-h-[40px] px-3 py-1.5 text-xs font-medium rounded-lg border transition-colors cursor-pointer ${
                          adTone === tone.id
                            ? 'bg-gradient-to-l from-blue-600 to-indigo-600 text-white border-transparent shadow-sm'
                            : 'bg-white/65 dark:bg-slate-800/55 text-slate-700 dark:text-slate-200 border-slate-300/60 dark:border-white/12 hover:bg-white dark:hover:bg-slate-800'
                        }`}
                      >
                        {tone.label}
                      </button>
                    ))}
                  </div>
                </div>
              </div>

              {/* Generated Ad Output */}
              <div className="lg:col-span-6 glass-subtle rounded-2xl p-4 sm:p-6 flex flex-col justify-between gap-5">
                <div className="space-y-4">
                  <div className="flex items-center justify-between gap-3 pb-3 border-b border-slate-900/[0.08] dark:border-white/[0.1]">
                    <span className="text-xs font-semibold text-slate-500 dark:text-slate-400">
                      پیش‌نمایش آگهی آماده انتشار
                    </span>
                    <button
                      type="button"
                      onClick={() => handleCopyText(generatedAd.fullText, 'ad')}
                      className="inline-flex items-center gap-1.5 min-h-[36px] px-3 py-1.5 text-xs font-medium mac-btn-primary rounded-lg transition-colors cursor-pointer whitespace-nowrap"
                    >
                      {copiedAd ? (
                        <>
                          <Check className="w-3.5 h-3.5" aria-hidden="true" />
                          <span>کپی کامل انجام شد</span>
                        </>
                      ) : (
                        <>
                          <Copy className="w-3.5 h-3.5" aria-hidden="true" />
                          <span>کپی کامل آگهی</span>
                        </>
                      )}
                    </button>
                  </div>

                  <h4 className="text-base sm:text-lg font-semibold text-slate-900 dark:text-white leading-snug">
                    {generatedAd.headline}
                  </h4>

                  <p className="text-sm leading-relaxed text-slate-700 dark:text-slate-200">{generatedAd.body}</p>

                  <div className="bg-white/65 dark:bg-slate-800/55 border border-white/75 dark:border-white/10 rounded-2xl p-4 space-y-2">
                    <div className="text-xs font-semibold text-slate-900 dark:text-white mb-1">
                      خلاصه مشخصات فنی
                    </div>
                    {generatedAd.specLines.map((line) => (
                      <div key={line} className="text-xs sm:text-sm text-slate-700 dark:text-slate-200 tabular-nums">
                        {line}
                      </div>
                    ))}
                  </div>
                </div>

                <div className="pt-3 border-t border-slate-900/[0.08] dark:border-white/[0.1] flex flex-wrap items-center justify-between gap-2 text-xs text-slate-500 dark:text-slate-400 tabular-nums">
                  <span>قیمت محاسبه‌شده هر متر مربع:</span>
                  <span className="font-semibold text-slate-900 dark:text-white">
                    {formatTomanCompact(generatedAd.perSqmToman)}
                  </span>
                </div>
              </div>
            </div>
          </div>
        )}
        </MacWindow>
      </div>
    </section>
  );
};
