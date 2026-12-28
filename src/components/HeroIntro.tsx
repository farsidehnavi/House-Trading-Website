import React, { useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  motion,
  useMotionValue,
  useScroll,
  useSpring,
  useTransform,
} from 'motion/react';
import { ArrowDownLeft, Sparkles } from 'lucide-react';
import { GROUP_METRICS } from '../data/sampleListings';
import { DayNightMode } from '../hooks/useDayNightMode';
import { useMotionCapabilities } from '../hooks/useMotionCapabilities';

const HERO_DAY_IMAGE = '/src/assets/images/hero_residence_day_clean_1798420978711.jpg';
const HERO_NIGHT_IMAGE = '/src/assets/images/hero_residence_night_1798420959444.jpg';

interface HeroIntroProps {
  onBrowseClick: () => void;
  timeMode: DayNightMode;
}

export const HeroIntro: React.FC<HeroIntroProps> = ({ onBrowseClick, timeMode }) => {
  const [dayImgFailed, setDayImgFailed] = useState(false);
  const [nightImgFailed, setNightImgFailed] = useState(false);
  const sectionRef = useRef<HTMLDivElement | null>(null);
  const { enableInteractive3D } = useMotionCapabilities();

  const isNight = timeMode === 'night';

  // Pointer parallax layers
  const mouseX = useMotionValue(0);
  const mouseY = useMotionValue(0);
  const smoothMouseX = useSpring(mouseX, { stiffness: 120, damping: 24, mass: 0.6 });
  const smoothMouseY = useSpring(mouseY, { stiffness: 120, damping: 24, mass: 0.6 });

  const bgShiftX = useTransform(smoothMouseX, [-1, 1], [-18, 18]);
  const bgShiftY = useTransform(smoothMouseY, [-1, 1], [-12, 12]);
  const copyShiftX = useTransform(smoothMouseX, [-1, 1], [10, -10]);
  const copyShiftY = useTransform(smoothMouseY, [-1, 1], [6, -6]);
  const cardShiftX = useTransform(smoothMouseX, [-1, 1], [16, -16]);
  const cardShiftY = useTransform(smoothMouseY, [-1, 1], [10, -10]);

  // Scroll parallax layers
  const { scrollYProgress } = useScroll({
    target: sectionRef,
    offset: ['start start', 'end start'],
  });
  const scrollBgY = useTransform(scrollYProgress, [0, 1], [0, 72]);
  const scrollCopyY = useTransform(scrollYProgress, [0, 1], [0, -28]);

  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    if (!enableInteractive3D || !sectionRef.current) return;
    const rect = sectionRef.current.getBoundingClientRect();
    const nx = ((e.clientX - rect.left) / rect.width) * 2 - 1;
    const ny = ((e.clientY - rect.top) / rect.height) * 2 - 1;
    mouseX.set(nx);
    mouseY.set(ny);
  };

  const handleMouseLeave = () => {
    mouseX.set(0);
    mouseY.set(0);
  };

  return (
    <section id="about" aria-label="معرفی گروه املاک کسترل" className="pt-4 sm:pt-5">
      <div className="max-w-[1280px] mx-auto px-3 sm:px-6 lg:px-8">
        {/* Floating Rounded Hero Stage with Layered Parallax */}
        <div
          ref={sectionRef}
          onMouseMove={handleMouseMove}
          onMouseLeave={handleMouseLeave}
          className={`relative w-full min-h-[470px] sm:min-h-[530px] lg:min-h-[570px] rounded-[28px] overflow-hidden border shadow-2xl transition-colors duration-700 ${
            isNight
              ? 'bg-[#0B1324] border-white/15 shadow-black/50'
              : 'bg-[#DCE8F8] border-white/85 shadow-indigo-950/15'
          }`}
        >
          {/* Background architectural photo parallax layer */}
          <motion.div
            style={
              enableInteractive3D
                ? { x: bgShiftX, y: bgShiftY, translateY: scrollBgY, scale: 1.08 }
                : undefined
            }
            className="absolute inset-0 will-change-transform"
          >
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
                className={`absolute inset-0 bg-gradient-to-br from-sky-200 via-indigo-100 to-amber-100 transition-opacity duration-700 ${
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
                className={`absolute inset-0 bg-gradient-to-br from-[#0A1120] via-[#1b2248] to-[#2e1e4b] transition-opacity duration-700 ${
                  isNight ? 'opacity-100' : 'opacity-0'
                }`}
              />
            )}
          </motion.div>

          {/* Subtle colorful atmospheric tint + readability scrim */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 lg:hidden transition-opacity duration-700"
            style={{
              background: isNight
                ? 'linear-gradient(180deg, rgba(10,16,38,0.92) 0%, rgba(16,24,54,0.74) 52%, rgba(10,16,38,0.28) 100%)'
                : 'linear-gradient(180deg, rgba(244,248,255,0.94) 0%, rgba(238,244,255,0.78) 52%, rgba(244,248,255,0.18) 100%)',
            }}
          />
          <div
            aria-hidden="true"
            className="pointer-events-none hidden lg:block absolute inset-0 transition-opacity duration-700"
            style={{
              background: isNight
                ? 'linear-gradient(270deg, rgba(9,14,34,0.92) 0%, rgba(16,23,52,0.76) 40%, rgba(20,30,68,0.24) 70%, rgba(9,14,34,0.06) 100%)'
                : 'linear-gradient(270deg, rgba(244,248,255,0.95) 0%, rgba(239,245,255,0.82) 40%, rgba(238,244,255,0.20) 70%, rgba(244,248,255,0.02) 100%)',
            }}
          />

          {/* Foreground Parallax Copy & Actions */}
          <div className="relative z-10 px-5 sm:px-10 lg:px-14 py-10 sm:py-14 lg:py-16 min-h-[470px] sm:min-h-[530px] lg:min-h-[570px] flex flex-col justify-between gap-8">
            <motion.div
              style={
                enableInteractive3D
                  ? { x: copyShiftX, y: copyShiftY, translateY: scrollCopyY }
                  : undefined
              }
              className="max-w-xl will-change-transform"
            >
              <p
                className={`inline-flex items-center gap-1.5 text-xs sm:text-sm font-semibold mb-3.5 transition-colors duration-500 ${
                  isNight ? 'text-sky-300' : 'text-blue-700'
                }`}
              >
                <Sparkles className="w-4 h-4" aria-hidden="true" />
                <span>مشاوره تخصصی املاک و مستغلات · تأسیس ۱۳۹۱</span>
              </p>

              <h1
                className={`font-display text-[clamp(1.85rem,4vw,3.15rem)] leading-[1.22] font-bold [text-wrap:balance] mb-4 sm:mb-5 transition-colors duration-500 ${
                  isNight ? 'text-white' : 'text-slate-900'
                }`}
              >
                فضاهای برگزیده برای زندگی، ساخت‌وساز و تجارت شهری.
              </h1>

              <p
                className={`text-sm sm:text-base leading-relaxed max-w-lg mb-7 transition-colors duration-500 ${
                  isNight ? 'text-slate-200/95' : 'text-slate-700'
                }`}
              >
                گروه املاک کسترل مجموعه‌ای منتخب از آپارتمان‌های مدرن، خانه‌های ویلایی، زمین‌های سنددار و املاک تجاری را در پنج منطقه اصلی شهر معرفی می‌کند.
              </p>

              <div className="flex flex-col sm:flex-row sm:items-center gap-3">
                <button
                  type="button"
                  onClick={onBrowseClick}
                  className="mac-btn-primary w-full sm:w-auto inline-flex items-center justify-center gap-2 min-h-[46px] px-6 py-3 text-sm font-semibold rounded-xl cursor-pointer whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-400"
                >
                  <span>مشاهده آخرین املاک</span>
                  <ArrowDownLeft className="w-4 h-4" aria-hidden="true" />
                </button>
                <Link
                  to="/calculators"
                  className={`w-full sm:w-auto inline-flex items-center justify-center min-h-[46px] px-5 py-2.5 text-sm font-medium rounded-xl backdrop-blur-md transition-colors whitespace-nowrap shrink-0 border ${
                    isNight
                      ? 'text-white bg-white/10 hover:bg-white/18 border-white/20'
                      : 'text-slate-900 bg-white/75 hover:bg-white/95 border-white/90 shadow-xs'
                  }`}
                >
                  محاسبه‌گرهای هوشمند ملکی
                </Link>
              </div>
            </motion.div>

            {/* Floating Glass Metrics Strip (forward parallax layer) */}
            <motion.div
              style={enableInteractive3D ? { x: cardShiftX, y: cardShiftY } : undefined}
              className="grid grid-cols-2 lg:grid-cols-4 gap-2.5 sm:gap-3.5 will-change-transform"
            >
              {GROUP_METRICS.map((metric) => (
                <div
                  key={metric.label}
                  className={`rounded-2xl px-4 py-3.5 backdrop-blur-xl border transition-colors ${
                    isNight
                      ? 'bg-slate-950/55 border-white/15 text-white'
                      : 'bg-white/72 border-white/85 text-slate-900 shadow-sm'
                  }`}
                >
                  <div
                    className={`text-[11px] sm:text-xs font-medium mb-1 ${
                      isNight ? 'text-slate-300' : 'text-slate-600'
                    }`}
                  >
                    {metric.label}
                  </div>
                  <div className="text-sm sm:text-lg font-bold tabular-nums">
                    {metric.value}
                  </div>
                </div>
              ))}
            </motion.div>
          </div>
        </div>
      </div>
    </section>
  );
};
