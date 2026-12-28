import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowDownLeft } from 'lucide-react';
import { GROUP_METRICS } from '../data/sampleListings';

export type HeroTimeMode = 'day' | 'night';

const HERO_DAY_IMAGE = '/src/assets/images/hero_residence_day_clean_1798420978711.jpg';
const HERO_NIGHT_IMAGE = '/src/assets/images/hero_residence_night_1798420959444.jpg';

function getLocalHeroMode(date: Date = new Date()): HeroTimeMode {
  const hour = date.getHours();
  return hour >= 6 && hour < 18 ? 'day' : 'night';
}

function getMsUntilNextBoundary(date: Date = new Date()): number {
  const next = new Date(date.getTime());
  const hour = date.getHours();

  if (hour < 6) {
    next.setHours(6, 0, 0, 150);
  } else if (hour < 18) {
    next.setHours(18, 0, 0, 150);
  } else {
    next.setDate(next.getDate() + 1);
    next.setHours(6, 0, 0, 150);
  }

  return Math.max(1000, next.getTime() - date.getTime());
}

interface HeroIntroProps {
  onBrowseClick: () => void;
}

export const HeroIntro: React.FC<HeroIntroProps> = ({ onBrowseClick }) => {
  const [timeMode, setTimeMode] = useState<HeroTimeMode>(() => getLocalHeroMode());
  const [dayImgFailed, setDayImgFailed] = useState(false);
  const [nightImgFailed, setNightImgFailed] = useState(false);

  useEffect(() => {
    const syncMode = () => {
      const nextMode = getLocalHeroMode();
      setTimeMode((prev) => (prev === nextMode ? prev : nextMode));
    };

    let timeoutId: number;
    const scheduleBoundaryCheck = () => {
      timeoutId = window.setTimeout(() => {
        syncMode();
        scheduleBoundaryCheck();
      }, getMsUntilNextBoundary());
    };

    syncMode();
    scheduleBoundaryCheck();

    // Backup periodic check + visibility refresh (covers sleep/wake or timezone shifts)
    const intervalId = window.setInterval(syncMode, 60_000);
    const handleVisibility = () => {
      if (document.visibilityState === 'visible') {
        syncMode();
      }
    };
    document.addEventListener('visibilitychange', handleVisibility);

    return () => {
      window.clearTimeout(timeoutId);
      window.clearInterval(intervalId);
      document.removeEventListener('visibilitychange', handleVisibility);
    };
  }, []);

  const isNight = timeMode === 'night';

  return (
    <section id="about" aria-label="معرفی گروه املاک کسترل">
      {/* Full-bleed architectural photography hero stage */}
      <div
        className={`relative w-full min-h-[500px] sm:min-h-[560px] lg:min-h-[600px] overflow-hidden border-b transition-colors duration-700 ${
          isNight ? 'bg-[#0B1324] border-slate-800' : 'bg-[#DCE4EE] border-slate-200/80'
        }`}
      >
        {/* Background day/night architectural photos with smooth crossfade */}
        <div className="absolute inset-0">
          {!dayImgFailed ? (
            <img
              src={HERO_DAY_IMAGE}
              alt="نمای معماری مدرن یک مجتمع مسکونی لوکس در نور روز"
              referrerPolicy="no-referrer"
              onError={() => setDayImgFailed(true)}
              className={`absolute inset-0 w-full h-full object-cover object-[28%_center] sm:object-left transition-opacity duration-700 ${
                isNight ? 'opacity-0' : 'opacity-100'
              }`}
            />
          ) : (
            <div
              aria-hidden="true"
              className={`absolute inset-0 bg-gradient-to-br from-[#CBD9E8] via-[#DCE5EE] to-[#EFE8DC] transition-opacity duration-700 ${
                isNight ? 'opacity-0' : 'opacity-100'
              }`}
            />
          )}

          {!nightImgFailed ? (
            <img
              src={HERO_NIGHT_IMAGE}
              alt="نمای معماری مدرن یک مجتمع مسکونی لوکس با نورپردازی شب"
              referrerPolicy="no-referrer"
              onError={() => setNightImgFailed(true)}
              className={`absolute inset-0 w-full h-full object-cover object-[28%_center] sm:object-left transition-opacity duration-700 ${
                isNight ? 'opacity-100' : 'opacity-0'
              }`}
            />
          ) : (
            <div
              aria-hidden="true"
              className={`absolute inset-0 bg-gradient-to-br from-[#0A1120] via-[#132038] to-[#1E2E48] transition-opacity duration-700 ${
                isNight ? 'opacity-100' : 'opacity-0'
              }`}
            />
          )}
        </div>

        {/* Mobile top-to-bottom readability scrim */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 lg:hidden transition-opacity duration-700"
          style={{
            background: isNight
              ? 'linear-gradient(180deg, rgba(11,19,36,0.92) 0%, rgba(11,19,36,0.72) 52%, rgba(11,19,36,0.28) 100%)'
              : 'linear-gradient(180deg, rgba(247,248,250,0.94) 0%, rgba(247,248,250,0.76) 52%, rgba(247,248,250,0.18) 100%)',
          }}
        />

        {/* Desktop RTL right-to-left readability scrim */}
        <div
          aria-hidden="true"
          className="pointer-events-none hidden lg:block absolute inset-0 transition-opacity duration-700"
          style={{
            background: isNight
              ? 'linear-gradient(270deg, rgba(11,19,36,0.92) 0%, rgba(11,19,36,0.74) 40%, rgba(11,19,36,0.22) 70%, rgba(11,19,36,0.06) 100%)'
              : 'linear-gradient(270deg, rgba(247,248,250,0.95) 0%, rgba(247,248,250,0.78) 40%, rgba(247,248,250,0.20) 70%, rgba(247,248,250,0.03) 100%)',
          }}
        />

        {/* Foreground Hero Copy */}
        <div className="relative z-10 max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-8 py-12 sm:py-16 lg:py-20 min-h-[500px] sm:min-h-[560px] lg:min-h-[600px] flex flex-col justify-center">
          <div className="max-w-xl">
            <p
              className={`text-xs sm:text-sm font-medium mb-3 transition-colors duration-500 ${
                isNight ? 'text-amber-300/95' : 'text-[#16324F]'
              }`}
            >
              مشاوره تخصصی املاک و مستغلات · تأسیس ۱۳۹۱
            </p>
            <h1
              className={`font-display text-[clamp(1.85rem,4vw,3.2rem)] leading-[1.22] font-bold [text-wrap:balance] mb-4 sm:mb-5 transition-colors duration-500 ${
                isNight ? 'text-slate-50' : 'text-slate-900'
              }`}
            >
              فضاهای برگزیده برای زندگی، ساخت‌وساز و تجارت شهری.
            </h1>
            <p
              className={`text-sm sm:text-base leading-relaxed max-w-lg mb-7 sm:mb-8 transition-colors duration-500 ${
                isNight ? 'text-slate-200/95' : 'text-slate-700'
              }`}
            >
              گروه املاک کسترل مجموعه‌ای منتخب از آپارتمان‌های مدرن، خانه‌های ویلایی، زمین‌های سنددار و املاک تجاری را در پنج منطقه اصلی شهر معرفی می‌کند.
            </p>

            <div className="flex flex-col sm:flex-row sm:items-center gap-3 sm:gap-4">
              <button
                type="button"
                onClick={onBrowseClick}
                className={`w-full sm:w-auto inline-flex items-center justify-center gap-2 min-h-[44px] px-5 py-3 text-sm font-medium rounded-lg transition-colors duration-150 cursor-pointer whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 ${
                  isNight
                    ? 'bg-amber-400 hover:bg-amber-300 text-slate-950 focus-visible:outline-amber-300'
                    : 'bg-[#16324F] hover:bg-[#1E4266] text-white focus-visible:outline-[#16324F]'
                }`}
              >
                <span>مشاهده آخرین املاک</span>
                <ArrowDownLeft className="w-4 h-4" aria-hidden="true" />
              </button>
              <Link
                to="/calculators"
                className={`w-full sm:w-auto inline-flex items-center justify-center min-h-[44px] px-4 py-2.5 text-sm font-medium rounded-lg transition-colors whitespace-nowrap shrink-0 ${
                  isNight
                    ? 'text-slate-100 hover:text-white bg-slate-900/65 hover:bg-slate-900/85 border border-white/20'
                    : 'text-slate-800 hover:text-slate-950 bg-white/90 hover:bg-white border border-slate-300/80'
                }`}
              >
                محاسبه‌گرهای هوشمند ملکی
              </Link>
            </div>
          </div>
        </div>
      </div>

      {/* Full-Width 4-Column Market Snapshot */}
      <div className="bg-[#F7F8FA]">
        <div className="max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-x-4 gap-y-5 sm:gap-6 border-b border-slate-200/90 py-5 sm:py-6">
            {GROUP_METRICS.map((metric) => (
              <div key={metric.label} className="min-w-0">
                <div className="text-xs font-medium text-slate-500 mb-1">{metric.label}</div>
                <div className="text-base sm:text-xl font-semibold text-slate-900 tabular-nums">
                  {metric.value}
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
};
