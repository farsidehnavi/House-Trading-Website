import React, { useState } from 'react';
import { ArrowDownRight, Moon, Sun } from 'lucide-react';
import { GROUP_METRICS } from '../data/sampleListings';
import { HeroLightingMode, HeroScene3D } from './HeroScene3D';

interface HeroIntroProps {
  onBrowseClick: () => void;
}

export const HeroIntro: React.FC<HeroIntroProps> = ({ onBrowseClick }) => {
  const [lightingMode, setLightingMode] = useState<HeroLightingMode>('day');
  const isDusk = lightingMode === 'dusk';

  return (
    <section id="about" aria-label="Real Estate Group Introduction">
      {/* Full-bleed interactive 3D hero stage */}
      <div
        className={`relative w-full min-h-[520px] sm:min-h-[560px] lg:min-h-[600px] overflow-hidden border-b transition-colors duration-500 ${
          isDusk ? 'bg-[#0B1324] border-slate-800' : 'bg-[#DCE4EE] border-slate-200/80'
        }`}
      >
        {/* 3D WebGL / fallback background */}
        <div className="absolute inset-0">
          <HeroScene3D mode={lightingMode} />
        </div>

        {/* Directional readability scrim (solid rgba gradients, no backdrop-blur over WebGL) */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 transition-opacity duration-500"
          style={{
            background: isDusk
              ? 'linear-gradient(180deg, rgba(11,19,36,0.88) 0%, rgba(11,19,36,0.68) 48%, rgba(11,19,36,0.28) 100%)'
              : 'linear-gradient(180deg, rgba(247,248,250,0.92) 0%, rgba(247,248,250,0.74) 48%, rgba(247,248,250,0.16) 100%)',
          }}
        />
        <div
          aria-hidden="true"
          className="pointer-events-none hidden lg:block absolute inset-0 transition-opacity duration-500"
          style={{
            background: isDusk
              ? 'linear-gradient(90deg, rgba(11,19,36,0.90) 0%, rgba(11,19,36,0.72) 38%, rgba(11,19,36,0.20) 68%, rgba(11,19,36,0.04) 100%)'
              : 'linear-gradient(90deg, rgba(247,248,250,0.94) 0%, rgba(247,248,250,0.76) 38%, rgba(247,248,250,0.18) 68%, rgba(247,248,250,0.02) 100%)',
          }}
        />

        {/* Foreground Hero Copy & Controls */}
        <div className="relative z-10 max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-8 py-10 sm:py-14 lg:py-16 min-h-[520px] sm:min-h-[560px] lg:min-h-[600px] flex flex-col justify-between gap-8">
          <div className="max-w-xl pt-2 sm:pt-4 lg:pt-8">
            <p
              className={`text-xs sm:text-sm font-medium tracking-tight mb-3 transition-colors duration-300 ${
                isDusk ? 'text-amber-300/95 tracking-[0.01em]' : 'text-[#16324F]'
              }`}
            >
              Independent Property Advisory · Est. 2012
            </p>
            <h1
              className={`font-display text-[clamp(1.95rem,4.2vw,3.4rem)] leading-[1.08] font-medium tracking-tight [text-wrap:balance] mb-4 sm:mb-5 transition-colors duration-300 ${
                isDusk ? 'text-slate-50 tracking-[0.005em]' : 'text-slate-900'
              }`}
            >
              Curated spaces for living, building, and local commerce.
            </h1>
            <p
              className={`text-sm sm:text-base leading-relaxed max-w-lg mb-6 sm:mb-7 transition-colors duration-300 ${
                isDusk ? 'text-slate-200/95' : 'text-slate-700'
              }`}
            >
              Kestrel Realty Group represents architectural residences, urban apartments, surveyed land parcels, and street-level commercial suites across five metro districts.
            </p>

            <div className="flex flex-col sm:flex-row sm:items-center gap-3 sm:gap-4">
              <button
                type="button"
                onClick={onBrowseClick}
                className={`w-full sm:w-auto inline-flex items-center justify-center gap-2 min-h-[44px] px-5 py-3 text-sm font-medium rounded-lg transition-colors duration-150 cursor-pointer whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 ${
                  isDusk
                    ? 'bg-amber-400 hover:bg-amber-300 text-slate-950 focus-visible:outline-amber-300'
                    : 'bg-[#16324F] hover:bg-[#1E4266] text-white focus-visible:outline-[#16324F]'
                }`}
              >
                <span>Browse Latest Listings</span>
                <ArrowDownRight className="w-4 h-4" aria-hidden="true" />
              </button>
              <a
                href="#neighborhoods"
                className={`w-full sm:w-auto inline-flex items-center justify-center min-h-[44px] px-4 py-2.5 text-sm font-medium rounded-lg transition-colors whitespace-nowrap shrink-0 ${
                  isDusk
                    ? 'text-slate-100 hover:text-white bg-slate-900/65 hover:bg-slate-900/85 border border-white/15'
                    : 'text-slate-800 hover:text-slate-950 bg-white/80 hover:bg-white border border-slate-300/70'
                }`}
              >
                Explore 5 Districts
              </a>
            </div>
          </div>

          {/* Bottom-aligned compact Day / Dusk Lighting Toggle */}
          <div className="flex items-center justify-between gap-4">
            <div
              role="group"
              aria-label="Scene lighting mode"
              className={`inline-flex items-center gap-1 p-1 rounded-lg border transition-colors duration-300 ${
                isDusk
                  ? 'bg-slate-900/90 border-slate-700/80'
                  : 'bg-white/95 border-slate-200/90 shadow-xs'
              }`}
            >
              <button
                type="button"
                onClick={() => setLightingMode('day')}
                aria-pressed={lightingMode === 'day'}
                className={`inline-flex items-center gap-1.5 min-h-[36px] px-3 py-1.5 text-xs font-medium rounded-md transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                  lightingMode === 'day'
                    ? 'bg-[#16324F] text-white'
                    : isDusk
                      ? 'text-slate-300 hover:text-white'
                      : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                <Sun className="w-3.5 h-3.5" aria-hidden="true" />
                <span>Day</span>
              </button>
              <button
                type="button"
                onClick={() => setLightingMode('dusk')}
                aria-pressed={lightingMode === 'dusk'}
                className={`inline-flex items-center gap-1.5 min-h-[36px] px-3 py-1.5 text-xs font-medium rounded-md transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                  lightingMode === 'dusk'
                    ? 'bg-amber-400 text-slate-950'
                    : isDusk
                      ? 'text-slate-300 hover:text-white'
                      : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                <Moon className="w-3.5 h-3.5" aria-hidden="true" />
                <span>Dusk</span>
              </button>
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
