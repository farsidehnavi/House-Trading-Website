import React, { useMemo, useState } from 'react';
import { Building, Calculator, Hammer, TrendingUp } from 'lucide-react';
import { NEIGHBORHOOD_OPTIONS } from '../data/sampleListings';
import { Neighborhood } from '../types/realEstate';
import {
  formatPersianDecimal,
  formatPersianNumber,
  formatTomanCompact,
  formatTomanExact,
  parseNumericInput,
  toPersianDigits,
} from '../utils/persianFormat';

type CalculatorTab = 'commission' | 'estimator' | 'investment' | 'construction';
type TransactionMode = 'sale' | 'rent';
type LightingDirection = 'north' | 'south' | 'dual';

export const SmartCalculatorsSection: React.FC = () => {
  const [activeTab, setActiveTab] = useState<CalculatorTab>('commission');

  // --- Tab 1: Commission Calculator State ---
  const [txMode, setTxMode] = useState<TransactionMode>('sale');
  const [salePriceBillionInput, setSalePriceBillionInput] = useState('25');
  const [commissionRatePct, setCommissionRatePct] = useState(0.5);
  const [depositMillionInput, setDepositMillionInput] = useState('1200');
  const [monthlyRentMillionInput, setMonthlyRentMillionInput] = useState('45');

  // --- Tab 2: Property Value Estimator State ---
  const [estNeighborhood, setEstNeighborhood] = useState<Neighborhood>('شهرک غرب');
  const [estAreaInput, setEstAreaInput] = useState('135');
  const [estAgeYears, setEstAgeYears] = useState(4);
  const [estFloor, setEstFloor] = useState(3);
  const [estLighting, setEstLighting] = useState<LightingDirection>('south');
  const [hasParking, setHasParking] = useState(true);
  const [hasElevator, setHasElevator] = useState(true);
  const [hasStorage, setHasStorage] = useState(true);
  const [hasLobby, setHasLobby] = useState(false);

  // --- Tab 3: Investment Profit Calculator State ---
  const [invPurchaseBillionInput, setInvPurchaseBillionInput] = useState('20');
  const [invCostBillionInput, setInvCostBillionInput] = useState('1.2');
  const [invAppreciationPct, setInvAppreciationPct] = useState(28);
  const [invRentalYieldPct, setInvRentalYieldPct] = useState(4.5);
  const [invYears, setInvYears] = useState(3);

  // --- Tab 4: Construction & Partnership Calculator State ---
  const [landAreaInput, setLandAreaInput] = useState('400');
  const [landPricePerSqmMillionInput, setLandPricePerSqmMillionInput] = useState('220');
  const [permittedFloors, setPermittedFloors] = useState(5);
  const [coveragePct, setCoveragePct] = useState(60);
  const [constructionCostPerSqmMillion, setConstructionCostPerSqmMillion] = useState(34);
  const [ownerSharePct, setOwnerSharePct] = useState(60);
  const [finishedUnitPriceMillionInput, setFinishedUnitPriceMillionInput] = useState('210');

  // --- Calculations ---
  const commissionResults = useMemo(() => {
    const vatRate = 0.1;
    if (txMode === 'sale') {
      const priceBillion = parseNumericInput(salePriceBillionInput);
      const totalDealToman = priceBillion * 1_000_000_000;
      const feePerSide = totalDealToman * (commissionRatePct / 100);
      const vatPerSide = feePerSide * vatRate;
      const totalPerSide = feePerSide + vatPerSide;
      return {
        primaryLabel: 'حق‌الزحمه نهایی هر طرف (با مالیات)',
        primaryValue: totalPerSide,
        rows: [
          { label: 'مبلغ کل معامله', value: formatTomanCompact(totalDealToman) },
          {
            label: `کمیسیون پایه هر طرف (${formatPersianDecimal(commissionRatePct)}٪)`,
            value: formatTomanExact(feePerSide),
          },
          { label: 'مالیات بر ارزش افزوده (۱۰٪)', value: formatTomanExact(vatPerSide) },
          { label: 'مجموع کمیسیون دو طرف', value: formatTomanExact(totalPerSide * 2) },
        ],
      };
    }

    const depositToman = parseNumericInput(depositMillionInput) * 1_000_000;
    const rentToman = parseNumericInput(monthlyRentMillionInput) * 1_000_000;
    const convertedRent = (depositToman / 1_000_000) * 30_000;
    const equivalentMonthlyRent = rentToman + convertedRent;
    const feePerSide = equivalentMonthlyRent * 0.25;
    const vatPerSide = feePerSide * vatRate;
    const totalPerSide = feePerSide + vatPerSide;

    return {
      primaryLabel: 'مبلغ نهایی کمیسیون هر طرف (موجر / مستأجر)',
      primaryValue: totalPerSide,
      rows: [
        { label: 'اجاره معادل ماهانه (با تبدیل رهن)', value: formatTomanExact(equivalentMonthlyRent) },
        { label: 'کمیسیون پایه هر طرف (۲۵٪ اجاره معادل)', value: formatTomanExact(feePerSide) },
        { label: 'مالیات بر ارزش افزوده (۱۰٪)', value: formatTomanExact(vatPerSide) },
        { label: 'مجموع حق‌الزحمه قرارداد', value: formatTomanExact(totalPerSide * 2) },
      ],
    };
  }, [txMode, salePriceBillionInput, commissionRatePct, depositMillionInput, monthlyRentMillionInput]);

  const estimatorResults = useMemo(() => {
    const hood = NEIGHBORHOOD_OPTIONS.find((item) => item.name === estNeighborhood) ?? NEIGHBORHOOD_OPTIONS[0];
    const areaSqm = Math.max(25, Math.min(1200, parseNumericInput(estAreaInput) || 0));

    // Age adjustment: newer buildings command modest premium, older ones depreciate smoothly up to 28%
    const ageFactor = Math.max(0.72, 1.03 - estAgeYears * 0.012);
    const floorBonus = 1 + Math.min(estFloor - 1, 8) * 0.012;
    const lightingBonus = estLighting === 'dual' ? 1.06 : estLighting === 'south' ? 1.03 : 0.97;
    const amenityBonus =
      1 +
      (hasParking ? 0.045 : -0.06) +
      (hasElevator ? 0.03 : -0.05) +
      (hasStorage ? 0.015 : 0) +
      (hasLobby ? 0.04 : 0);

    const estimatedPerSqm = Math.round(
      hood.basePricePerSqm * ageFactor * floorBonus * lightingBonus * amenityBonus
    );
    const estimatedTotal = estimatedPerSqm * areaSqm;
    const minRange = estimatedTotal * 0.95;
    const maxRange = estimatedTotal * 1.05;

    return {
      basePerSqm: hood.basePricePerSqm,
      estimatedPerSqm,
      estimatedTotal,
      minRange,
      maxRange,
      areaSqm,
    };
  }, [
    estNeighborhood,
    estAreaInput,
    estAgeYears,
    estFloor,
    estLighting,
    hasParking,
    hasElevator,
    hasStorage,
    hasLobby,
  ]);

  const investmentResults = useMemo(() => {
    const purchaseToman = parseNumericInput(invPurchaseBillionInput) * 1_000_000_000;
    const extraCostToman = parseNumericInput(invCostBillionInput) * 1_000_000_000;
    const totalInvested = purchaseToman + extraCostToman;

    const growthMultiplier = Math.pow(1 + invAppreciationPct / 100, invYears);
    const futureValue = purchaseToman * growthMultiplier;

    // Cumulative annual rental yield compounding along with property value growth
    let totalRentIncome = 0;
    for (let y = 0; y < invYears; y++) {
      const yearPropertyVal = purchaseToman * Math.pow(1 + invAppreciationPct / 100, y);
      totalRentIncome += yearPropertyVal * (invRentalYieldPct / 100);
    }

    const totalEndAsset = futureValue + totalRentIncome;
    const netProfit = totalEndAsset - totalInvested;
    const roiPct = totalInvested > 0 ? (netProfit / totalInvested) * 100 : 0;

    return {
      totalInvested,
      futureValue,
      totalRentIncome,
      netProfit,
      roiPct,
    };
  }, [
    invPurchaseBillionInput,
    invCostBillionInput,
    invAppreciationPct,
    invRentalYieldPct,
    invYears,
  ]);

  const constructionResults = useMemo(() => {
    const landArea = Math.max(80, parseNumericInput(landAreaInput) || 0);
    const landPriceSqm = parseNumericInput(landPricePerSqmMillionInput) * 1_000_000;
    const buildCostSqm = constructionCostPerSqmMillion * 1_000_000;
    const finishedPriceSqm = parseNumericInput(finishedUnitPriceMillionInput) * 1_000_000;

    const netSellableArea = Math.round(landArea * (coveragePct / 100) * permittedFloors);
    const grossBuiltArea = Math.round(netSellableArea * 1.28);

    const landValue = landArea * landPriceSqm;
    const totalConstructionCost = grossBuiltArea * buildCostSqm;
    const totalContribution = landValue + totalConstructionCost;

    const fairOwnerSharePct =
      totalContribution > 0 ? (landValue / totalContribution) * 100 : 50;

    const ownerSqm = netSellableArea * (ownerSharePct / 100);
    const builderSqm = netSellableArea - ownerSqm;

    const ownerValue = ownerSqm * finishedPriceSqm;
    const builderValue = builderSqm * finishedPriceSqm;
    const builderProfit = builderValue - totalConstructionCost;

    const totalFinishedValue = netSellableArea * finishedPriceSqm;
    const fairOwnerValue = totalFinishedValue * (fairOwnerSharePct / 100);
    const suggestedBalaAvaz = fairOwnerValue - ownerValue;

    return {
      netSellableArea,
      grossBuiltArea,
      landValue,
      totalConstructionCost,
      fairOwnerSharePct,
      ownerSqm,
      builderSqm,
      ownerValue,
      builderValue,
      builderProfit,
      suggestedBalaAvaz,
    };
  }, [
    landAreaInput,
    landPricePerSqmMillionInput,
    permittedFloors,
    coveragePct,
    constructionCostPerSqmMillion,
    ownerSharePct,
    finishedUnitPriceMillionInput,
  ]);

  const TABS: Array<{ id: CalculatorTab; label: string; icon: React.ReactNode }> = [
    {
      id: 'commission',
      label: 'کمیسیون معاملات',
      icon: <Calculator className="w-4 h-4" aria-hidden="true" />,
    },
    {
      id: 'estimator',
      label: 'تخمین قیمت روز',
      icon: <Building className="w-4 h-4" aria-hidden="true" />,
    },
    {
      id: 'investment',
      label: 'سود سرمایه‌گذاری',
      icon: <TrendingUp className="w-4 h-4" aria-hidden="true" />,
    },
    {
      id: 'construction',
      label: 'مشارکت و هزینه ساخت',
      icon: <Hammer className="w-4 h-4" aria-hidden="true" />,
    },
  ];

  return (
    <section
      id="calculators"
      aria-label="محاسبه‌گرهای هوشمند ملکی"
      className="py-12 sm:py-16 border-t border-slate-200/80 bg-[#F7F8FA] scroll-mt-16"
    >
      <div className="max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-8">
        <div className="mb-7">
          <h2 className="font-display text-2xl sm:text-3xl font-semibold tracking-tight text-slate-900">
            محاسبه‌گرهای هوشمند ملکی
          </h2>
          <p className="text-sm text-slate-600 mt-1.5 max-w-2xl">
            ابزارهای دقیق و سریع برای محاسبه حق‌الزحمه قانونی مشاور املاک، برآورد ارزش روز آپارتمان بر اساس میانگین منطقه و تحلیل سود سرمایه‌گذاری.
          </p>
        </div>

        {/* Calculator Tabs */}
        <div
          role="tablist"
          aria-label="انتخاب نوع محاسبه‌گر"
          className="flex flex-wrap items-center gap-1.5 p-1.5 bg-white border border-slate-200/90 rounded-xl w-full lg:w-fit mb-6"
        >
          {TABS.map((tab) => {
            const isActive = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                role="tab"
                aria-selected={isActive}
                onClick={() => setActiveTab(tab.id)}
                className={`flex-1 sm:flex-none inline-flex items-center justify-center gap-2 min-h-[44px] px-4 py-2 text-xs sm:text-sm font-medium rounded-lg transition-colors cursor-pointer whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-[#16324F] ${
                  isActive
                    ? 'bg-[#16324F] text-white'
                    : 'text-slate-600 hover:text-slate-900 hover:bg-slate-50'
                }`}
              >
                {tab.icon}
                <span>{tab.label}</span>
              </button>
            );
          })}
        </div>

        {/* Calculator Surface */}
        <div className="bg-white border border-slate-200/90 rounded-2xl p-4 sm:p-7">
          {activeTab === 'commission' && (
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-10">
              <div className="lg:col-span-7 space-y-5">
                <div>
                  <span className="block text-xs font-medium text-slate-600 mb-2">نوع قرارداد</span>
                  <div className="inline-flex p-1 bg-slate-100 rounded-lg w-full sm:w-auto">
                    <button
                      type="button"
                      onClick={() => setTxMode('sale')}
                      className={`flex-1 sm:flex-none min-h-[40px] px-5 py-2 text-xs font-medium rounded-md transition-colors cursor-pointer whitespace-nowrap ${
                        txMode === 'sale'
                          ? 'bg-white text-slate-900 shadow-xs'
                          : 'text-slate-600 hover:text-slate-900'
                      }`}
                    >
                      خرید و فروش
                    </button>
                    <button
                      type="button"
                      onClick={() => setTxMode('rent')}
                      className={`flex-1 sm:flex-none min-h-[40px] px-5 py-2 text-xs font-medium rounded-md transition-colors cursor-pointer whitespace-nowrap ${
                        txMode === 'rent'
                          ? 'bg-white text-slate-900 shadow-xs'
                          : 'text-slate-600 hover:text-slate-900'
                      }`}
                    >
                      رهن و اجاره
                    </button>
                  </div>
                </div>

                {txMode === 'sale' ? (
                  <>
                    <div>
                      <label htmlFor="calc-sale-price" className="block text-xs font-medium text-slate-700 mb-1.5">
                        مبلغ کل معامله (میلیارد تومان)
                      </label>
                      <input
                        id="calc-sale-price"
                        type="text"
                        inputMode="decimal"
                        value={salePriceBillionInput}
                        onChange={(e) => setSalePriceBillionInput(e.target.value)}
                        className="w-full h-11 px-3.5 text-base sm:text-sm text-slate-900 bg-slate-50/70 border border-slate-200 rounded-lg focus:outline-none focus:bg-white focus:border-[#16324F] tabular-nums"
                      />
                      <div className="flex flex-wrap gap-2 mt-2.5">
                        {['12', '25', '40', '60'].map((preset) => (
                          <button
                            key={preset}
                            type="button"
                            onClick={() => setSalePriceBillionInput(preset)}
                            className="px-3 py-1.5 text-xs font-medium bg-slate-100 hover:bg-slate-200/80 text-slate-700 rounded-md transition-colors cursor-pointer tabular-nums"
                          >
                            {toPersianDigits(preset)} میلیارد
                          </button>
                        ))}
                      </div>
                    </div>

                    <div>
                      <div className="flex items-center justify-between mb-1.5">
                        <label htmlFor="calc-rate" className="text-xs font-medium text-slate-700">
                          نرخ کمیسیون هر طرف
                        </label>
                        <span className="text-xs font-semibold text-[#16324F] tabular-nums">
                          {formatPersianDecimal(commissionRatePct)}٪
                        </span>
                      </div>
                      <input
                        id="calc-rate"
                        type="range"
                        min={0.25}
                        max={1}
                        step={0.05}
                        value={commissionRatePct}
                        onChange={(e) => setCommissionRatePct(Number(e.target.value))}
                        className="w-full accent-[#16324F] cursor-pointer"
                      />
                      <p className="text-xs text-slate-500 mt-1">
                        نرخ متعارف اتحادیه املاک برای معاملات خرید و فروش معادل ۰٫۵٪ از هر طرف است.
                      </p>
                    </div>
                  </>
                ) : (
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label htmlFor="calc-deposit" className="block text-xs font-medium text-slate-700 mb-1.5">
                        مبلغ ودیعه / رهن (میلیون تومان)
                      </label>
                      <input
                        id="calc-deposit"
                        type="text"
                        inputMode="decimal"
                        value={depositMillionInput}
                        onChange={(e) => setDepositMillionInput(e.target.value)}
                        className="w-full h-11 px-3.5 text-base sm:text-sm text-slate-900 bg-slate-50/70 border border-slate-200 rounded-lg focus:outline-none focus:bg-white focus:border-[#16324F] tabular-nums"
                      />
                    </div>
                    <div>
                      <label htmlFor="calc-rent" className="block text-xs font-medium text-slate-700 mb-1.5">
                        اجاره ماهانه (میلیون تومان)
                      </label>
                      <input
                        id="calc-rent"
                        type="text"
                        inputMode="decimal"
                        value={monthlyRentMillionInput}
                        onChange={(e) => setMonthlyRentMillionInput(e.target.value)}
                        className="w-full h-11 px-3.5 text-base sm:text-sm text-slate-900 bg-slate-50/70 border border-slate-200 rounded-lg focus:outline-none focus:bg-white focus:border-[#16324F] tabular-nums"
                      />
                    </div>
                    <p className="sm:col-span-2 text-xs text-slate-500">
                      مبنای محاسبه: تبدیل هر ۱ میلیون تومان رهن به ۳۰ هزار تومان اجاره، و دریافت ۲۵٪ اجاره معادل از هر طرف به علاوه ۱۰٪ مالیات بر ارزش افزوده.
                    </p>
                  </div>
                )}
              </div>

              {/* Results Card */}
              <div className="lg:col-span-5 bg-[#F7F8FA] border border-slate-200/80 rounded-xl p-5 sm:p-6 flex flex-col justify-between">
                <div>
                  <div className="text-xs font-medium text-slate-500">
                    {commissionResults.primaryLabel}
                  </div>
                  <div className="text-2xl sm:text-3xl font-semibold text-[#16324F] mt-1.5 tabular-nums">
                    {formatTomanExact(commissionResults.primaryValue)}
                  </div>

                  <div className="mt-6 pt-5 border-t border-slate-200/80 space-y-3">
                    {commissionResults.rows.map((row) => (
                      <div key={row.label} className="flex items-center justify-between gap-3 text-xs sm:text-sm">
                        <span className="text-slate-600">{row.label}</span>
                        <span className="font-semibold text-slate-900 tabular-nums shrink-0">
                          {row.value}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          )}

          {activeTab === 'estimator' && (
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-10">
              <div className="lg:col-span-7 space-y-5">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label htmlFor="est-neighborhood" className="block text-xs font-medium text-slate-700 mb-1.5">
                      منطقه و محله
                    </label>
                    <select
                      id="est-neighborhood"
                      value={estNeighborhood}
                      onChange={(e) => setEstNeighborhood(e.target.value as Neighborhood)}
                      className="w-full h-11 px-3.5 text-base sm:text-sm text-slate-900 bg-slate-50/70 border border-slate-200 rounded-lg focus:outline-none focus:bg-white focus:border-[#16324F] cursor-pointer"
                    >
                      {NEIGHBORHOOD_OPTIONS.map((hood) => (
                        <option key={hood.name} value={hood.name}>
                          {hood.name}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label htmlFor="est-area" className="block text-xs font-medium text-slate-700 mb-1.5">
                      متراژ مفید آپارتمان (متر مربع)
                    </label>
                    <input
                      id="est-area"
                      type="text"
                      inputMode="numeric"
                      value={estAreaInput}
                      onChange={(e) => setEstAreaInput(e.target.value)}
                      className="w-full h-11 px-3.5 text-base sm:text-sm text-slate-900 bg-slate-50/70 border border-slate-200 rounded-lg focus:outline-none focus:bg-white focus:border-[#16324F] tabular-nums"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <div className="flex items-center justify-between mb-1.5">
                      <label htmlFor="est-age" className="text-xs font-medium text-slate-700">
                        سن بنا
                      </label>
                      <span className="text-xs font-semibold text-[#16324F] tabular-nums">
                        {estAgeYears === 0 ? 'نوساز (کلید نخورده)' : `${formatPersianNumber(estAgeYears)} سال`}
                      </span>
                    </div>
                    <input
                      id="est-age"
                      type="range"
                      min={0}
                      max={25}
                      value={estAgeYears}
                      onChange={(e) => setEstAgeYears(Number(e.target.value))}
                      className="w-full accent-[#16324F] cursor-pointer"
                    />
                  </div>

                  <div>
                    <div className="flex items-center justify-between mb-1.5">
                      <label htmlFor="est-floor" className="text-xs font-medium text-slate-700">
                        طبقه واحد
                      </label>
                      <span className="text-xs font-semibold text-[#16324F] tabular-nums">
                        طبقه {formatPersianNumber(estFloor)}
                      </span>
                    </div>
                    <input
                      id="est-floor"
                      type="range"
                      min={1}
                      max={12}
                      value={estFloor}
                      onChange={(e) => setEstFloor(Number(e.target.value))}
                      className="w-full accent-[#16324F] cursor-pointer"
                    />
                  </div>
                </div>

                <div>
                  <span className="block text-xs font-medium text-slate-700 mb-2">جهت نورگیری</span>
                  <div className="inline-flex flex-wrap gap-1 p-1 bg-slate-100 rounded-lg w-full sm:w-auto">
                    {(
                      [
                        { value: 'south', label: 'جنوبی (آفتاب‌گیر)' },
                        { value: 'dual', label: 'دونبش / دوکله' },
                        { value: 'north', label: 'شمالی' },
                      ] as const
                    ).map((item) => (
                      <button
                        key={item.value}
                        type="button"
                        onClick={() => setEstLighting(item.value)}
                        className={`flex-1 sm:flex-none min-h-[38px] px-3.5 py-1.5 text-xs font-medium rounded-md transition-colors cursor-pointer whitespace-nowrap ${
                          estLighting === item.value
                            ? 'bg-white text-slate-900 shadow-xs'
                            : 'text-slate-600 hover:text-slate-900'
                        }`}
                      >
                        {item.label}
                      </button>
                    ))}
                  </div>
                </div>

                <div>
                  <span className="block text-xs font-medium text-slate-700 mb-2">امکانات ملک</span>
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
                    {[
                      { label: 'پارکینگ سندی', checked: hasParking, toggle: () => setHasParking((v) => !v) },
                      { label: 'آسانسور', checked: hasElevator, toggle: () => setHasElevator((v) => !v) },
                      { label: 'انباری مجزا', checked: hasStorage, toggle: () => setHasStorage((v) => !v) },
                      { label: 'لابی و روف‌گاردن', checked: hasLobby, toggle: () => setHasLobby((v) => !v) },
                    ].map((opt) => (
                      <label
                        key={opt.label}
                        className={`flex items-center gap-2 px-3 py-2.5 rounded-lg border text-xs font-medium cursor-pointer transition-colors ${
                          opt.checked
                            ? 'bg-[#16324F]/5 border-[#16324F] text-slate-900'
                            : 'bg-white border-slate-200 text-slate-600'
                        }`}
                      >
                        <input
                          type="checkbox"
                          checked={opt.checked}
                          onChange={opt.toggle}
                          className="accent-[#16324F] w-4 h-4 rounded"
                        />
                        <span>{opt.label}</span>
                      </label>
                    ))}
                  </div>
                </div>
              </div>

              {/* Estimator Output */}
              <div className="lg:col-span-5 bg-[#F7F8FA] border border-slate-200/80 rounded-xl p-5 sm:p-6 flex flex-col justify-between">
                <div>
                  <div className="text-xs font-medium text-slate-500">
                    ارزش تخمینی روز آپارتمان ({formatPersianNumber(estimatorResults.areaSqm)} متر)
                  </div>
                  <div className="text-2xl sm:text-3xl font-semibold text-[#16324F] mt-1.5 tabular-nums">
                    {formatTomanCompact(estimatorResults.estimatedTotal)}
                  </div>
                  <p className="text-xs text-slate-600 mt-1.5 tabular-nums">
                    بازه قیمتی منطقی: {formatTomanCompact(estimatorResults.minRange)} تا{' '}
                    {formatTomanCompact(estimatorResults.maxRange)}
                  </p>

                  <div className="mt-6 pt-5 border-t border-slate-200/80 space-y-3">
                    <div className="flex items-center justify-between gap-3 text-xs sm:text-sm">
                      <span className="text-slate-600">قیمت تخمینی هر متر مربع</span>
                      <span className="font-semibold text-slate-900 tabular-nums">
                        {formatTomanCompact(estimatorResults.estimatedPerSqm)}
                      </span>
                    </div>
                    <div className="flex items-center justify-between gap-3 text-xs sm:text-sm">
                      <span className="text-slate-600">میانگین پایه منطقه ({estNeighborhood})</span>
                      <span className="font-medium text-slate-700 tabular-nums">
                        {formatTomanCompact(estimatorResults.basePerSqm)}
                      </span>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          )}

          {activeTab === 'investment' && (
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-10">
              <div className="lg:col-span-7 space-y-5">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label htmlFor="inv-purchase" className="block text-xs font-medium text-slate-700 mb-1.5">
                      قیمت خرید فعلی (میلیارد تومان)
                    </label>
                    <input
                      id="inv-purchase"
                      type="text"
                      inputMode="decimal"
                      value={invPurchaseBillionInput}
                      onChange={(e) => setInvPurchaseBillionInput(e.target.value)}
                      className="w-full h-11 px-3.5 text-base sm:text-sm text-slate-900 bg-slate-50/70 border border-slate-200 rounded-lg focus:outline-none focus:bg-white focus:border-[#16324F] tabular-nums"
                    />
                  </div>
                  <div>
                    <label htmlFor="inv-cost" className="block text-xs font-medium text-slate-700 mb-1.5">
                      هزینه بازسازی و انتقال سند (میلیارد تومان)
                    </label>
                    <input
                      id="inv-cost"
                      type="text"
                      inputMode="decimal"
                      value={invCostBillionInput}
                      onChange={(e) => setInvCostBillionInput(e.target.value)}
                      className="w-full h-11 px-3.5 text-base sm:text-sm text-slate-900 bg-slate-50/70 border border-slate-200 rounded-lg focus:outline-none focus:bg-white focus:border-[#16324F] tabular-nums"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <div className="flex items-center justify-between mb-1.5">
                      <label htmlFor="inv-growth" className="text-xs font-medium text-slate-700">
                        پیش‌بینی رشد سالانه قیمت ملک
                      </label>
                      <span className="text-xs font-semibold text-[#16324F] tabular-nums">
                        {formatPersianNumber(invAppreciationPct)}٪
                      </span>
                    </div>
                    <input
                      id="inv-growth"
                      type="range"
                      min={5}
                      max={50}
                      value={invAppreciationPct}
                      onChange={(e) => setInvAppreciationPct(Number(e.target.value))}
                      className="w-full accent-[#16324F] cursor-pointer"
                    />
                  </div>

                  <div>
                    <div className="flex items-center justify-between mb-1.5">
                      <label htmlFor="inv-yield" className="text-xs font-medium text-slate-700">
                        بازده اجاره سالانه خالص
                      </label>
                      <span className="text-xs font-semibold text-[#16324F] tabular-nums">
                        {formatPersianDecimal(invRentalYieldPct)}٪
                      </span>
                    </div>
                    <input
                      id="inv-yield"
                      type="range"
                      min={0}
                      max={10}
                      step={0.5}
                      value={invRentalYieldPct}
                      onChange={(e) => setInvRentalYieldPct(Number(e.target.value))}
                      className="w-full accent-[#16324F] cursor-pointer"
                    />
                  </div>
                </div>

                <div>
                  <div className="flex items-center justify-between mb-1.5">
                    <label htmlFor="inv-years" className="text-xs font-medium text-slate-700">
                      افق سرمایه‌گذاری (تعداد سال)
                    </label>
                    <span className="text-xs font-semibold text-[#16324F] tabular-nums">
                      {formatPersianNumber(invYears)} سال
                    </span>
                  </div>
                  <input
                    id="inv-years"
                    type="range"
                    min={1}
                    max={10}
                    value={invYears}
                    onChange={(e) => setInvYears(Number(e.target.value))}
                    className="w-full accent-[#16324F] cursor-pointer"
                  />
                </div>
              </div>

              {/* Investment Output */}
              <div className="lg:col-span-5 bg-[#F7F8FA] border border-slate-200/80 rounded-xl p-5 sm:p-6 flex flex-col justify-between">
                <div>
                  <div className="text-xs font-medium text-slate-500">
                    سود خالص تخمینی در پایان {formatPersianNumber(invYears)} سال
                  </div>
                  <div className="text-2xl sm:text-3xl font-semibold text-[#16324F] mt-1.5 tabular-nums">
                    {formatTomanCompact(investmentResults.netProfit)}
                  </div>
                  <p className="text-xs text-slate-600 mt-1.5 tabular-nums">
                    بازده کل سرمایه‌گذاری (ROI):{' '}
                    <span className="font-semibold text-slate-900">
                      {formatPersianDecimal(investmentResults.roiPct)}٪
                    </span>
                  </p>

                  <div className="mt-6 pt-5 border-t border-slate-200/80 space-y-3">
                    <div className="flex items-center justify-between gap-3 text-xs sm:text-sm">
                      <span className="text-slate-600">سرمایه کل وارد شده</span>
                      <span className="font-medium text-slate-900 tabular-nums">
                        {formatTomanCompact(investmentResults.totalInvested)}
                      </span>
                    </div>
                    <div className="flex items-center justify-between gap-3 text-xs sm:text-sm">
                      <span className="text-slate-600">ارزش ملک در پایان دوره</span>
                      <span className="font-semibold text-slate-900 tabular-nums">
                        {formatTomanCompact(investmentResults.futureValue)}
                      </span>
                    </div>
                    <div className="flex items-center justify-between gap-3 text-xs sm:text-sm">
                      <span className="text-slate-600">مجموع درآمد اجاره دوره</span>
                      <span className="font-semibold text-slate-900 tabular-nums">
                        {formatTomanCompact(investmentResults.totalRentIncome)}
                      </span>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          )}

          {activeTab === 'construction' && (
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-10">
              <div className="lg:col-span-7 space-y-5">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label htmlFor="const-land-area" className="block text-xs font-medium text-slate-700 mb-1.5">
                      مساحت زمین (متر مربع)
                    </label>
                    <input
                      id="const-land-area"
                      type="text"
                      inputMode="numeric"
                      value={landAreaInput}
                      onChange={(e) => setLandAreaInput(e.target.value)}
                      className="w-full h-11 px-3.5 text-base sm:text-sm text-slate-900 bg-slate-50/70 border border-slate-200 rounded-lg focus:outline-none focus:bg-white focus:border-[#16324F] tabular-nums"
                    />
                  </div>
                  <div>
                    <label htmlFor="const-land-price" className="block text-xs font-medium text-slate-700 mb-1.5">
                      قیمت هر متر زمین (میلیون تومان)
                    </label>
                    <input
                      id="const-land-price"
                      type="text"
                      inputMode="decimal"
                      value={landPricePerSqmMillionInput}
                      onChange={(e) => setLandPricePerSqmMillionInput(e.target.value)}
                      className="w-full h-11 px-3.5 text-base sm:text-sm text-slate-900 bg-slate-50/70 border border-slate-200 rounded-lg focus:outline-none focus:bg-white focus:border-[#16324F] tabular-nums"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <div className="flex items-center justify-between mb-1.5">
                      <label htmlFor="const-floors" className="text-xs font-medium text-slate-700">
                        تعداد طبقات مسکونی مجاز
                      </label>
                      <span className="text-xs font-semibold text-[#16324F] tabular-nums">
                        {formatPersianNumber(permittedFloors)} طبقه
                      </span>
                    </div>
                    <input
                      id="const-floors"
                      type="range"
                      min={2}
                      max={10}
                      value={permittedFloors}
                      onChange={(e) => setPermittedFloors(Number(e.target.value))}
                      className="w-full accent-[#16324F] cursor-pointer"
                    />
                  </div>

                  <div>
                    <div className="flex items-center justify-between mb-1.5">
                      <label htmlFor="const-coverage" className="text-xs font-medium text-slate-700">
                        سطح اشغال مجاز
                      </label>
                      <span className="text-xs font-semibold text-[#16324F] tabular-nums">
                        {formatPersianNumber(coveragePct)}٪
                      </span>
                    </div>
                    <input
                      id="const-coverage"
                      type="range"
                      min={45}
                      max={70}
                      step={5}
                      value={coveragePct}
                      onChange={(e) => setCoveragePct(Number(e.target.value))}
                      className="w-full accent-[#16324F] cursor-pointer"
                    />
                  </div>
                </div>

                <div>
                  <div className="flex flex-wrap items-center justify-between gap-2 mb-2">
                    <span className="text-xs font-medium text-slate-700">
                      هزینه ساخت هر متر زیربنای کل (میلیون تومان)
                    </span>
                    <span className="text-xs font-semibold text-[#16324F] tabular-nums">
                      متری {formatPersianNumber(constructionCostPerSqmMillion)} میلیون تومان
                    </span>
                  </div>
                  <div className="inline-flex flex-wrap gap-1.5 p-1 bg-slate-100 rounded-lg w-full sm:w-auto mb-2.5">
                    {[
                      { cost: 26, label: 'اقتصادی (۲۶ م)' },
                      { cost: 34, label: 'استاندارد (۳۴ م)' },
                      { cost: 48, label: 'لوکس و ممتاز (۴۸ م)' },
                    ].map((preset) => (
                      <button
                        key={preset.cost}
                        type="button"
                        onClick={() => setConstructionCostPerSqmMillion(preset.cost)}
                        className={`flex-1 sm:flex-none min-h-[36px] px-3 py-1.5 text-xs font-medium rounded-md transition-colors cursor-pointer whitespace-nowrap ${
                          constructionCostPerSqmMillion === preset.cost
                            ? 'bg-white text-slate-900 shadow-xs'
                            : 'text-slate-600 hover:text-slate-900'
                        }`}
                      >
                        {preset.label}
                      </button>
                    ))}
                  </div>
                  <input
                    id="const-cost-slider"
                    type="range"
                    min={20}
                    max={65}
                    value={constructionCostPerSqmMillion}
                    onChange={(e) => setConstructionCostPerSqmMillion(Number(e.target.value))}
                    className="w-full accent-[#16324F] cursor-pointer"
                  />
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <div className="flex items-center justify-between mb-1.5">
                      <label htmlFor="const-owner-share" className="text-xs font-medium text-slate-700">
                        نسبت سهم مالک / سازنده
                      </label>
                      <span className="text-xs font-semibold text-[#16324F] tabular-nums">
                        {formatPersianNumber(ownerSharePct)}٪ مالک / {formatPersianNumber(100 - ownerSharePct)}٪ سازنده
                      </span>
                    </div>
                    <input
                      id="const-owner-share"
                      type="range"
                      min={40}
                      max={70}
                      value={ownerSharePct}
                      onChange={(e) => setOwnerSharePct(Number(e.target.value))}
                      className="w-full accent-[#16324F] cursor-pointer"
                    />
                  </div>

                  <div>
                    <label htmlFor="const-finished-price" className="block text-xs font-medium text-slate-700 mb-1.5">
                      قیمت فروش نوساز هر متر (میلیون تومان)
                    </label>
                    <input
                      id="const-finished-price"
                      type="text"
                      inputMode="decimal"
                      value={finishedUnitPriceMillionInput}
                      onChange={(e) => setFinishedUnitPriceMillionInput(e.target.value)}
                      className="w-full h-11 px-3.5 text-base sm:text-sm text-slate-900 bg-slate-50/70 border border-slate-200 rounded-lg focus:outline-none focus:bg-white focus:border-[#16324F] tabular-nums"
                    />
                  </div>
                </div>
              </div>

              {/* Construction & Partnership Output */}
              <div className="lg:col-span-5 bg-[#F7F8FA] border border-slate-200/80 rounded-xl p-5 sm:p-6 flex flex-col justify-between">
                <div>
                  <div className="text-xs font-medium text-slate-500">
                    ارزش نهایی سهم مالک ({formatPersianDecimal(constructionResults.ownerSqm)} متر مفید)
                  </div>
                  <div className="text-2xl sm:text-3xl font-semibold text-[#16324F] mt-1.5 tabular-nums">
                    {formatTomanCompact(constructionResults.ownerValue)}
                  </div>
                  <p className="text-xs text-slate-600 mt-1.5 tabular-nums">
                    ارزش سهم سازنده ({formatPersianDecimal(constructionResults.builderSqm)} متر):{' '}
                    <span className="font-semibold text-slate-900">
                      {formatTomanCompact(constructionResults.builderValue)}
                    </span>
                  </p>

                  <div className="mt-6 pt-5 border-t border-slate-200/80 space-y-3">
                    <div className="flex items-center justify-between gap-3 text-xs sm:text-sm">
                      <span className="text-slate-600">زیربنای کل / مفید قابل فروش</span>
                      <span className="font-semibold text-slate-900 tabular-nums">
                        {formatPersianNumber(constructionResults.grossBuiltArea)} / {formatPersianNumber(constructionResults.netSellableArea)} متر
                      </span>
                    </div>
                    <div className="flex items-center justify-between gap-3 text-xs sm:text-sm">
                      <span className="text-slate-600">آورده مالک (ارزش روز زمین)</span>
                      <span className="font-medium text-slate-900 tabular-nums">
                        {formatTomanCompact(constructionResults.landValue)}
                      </span>
                    </div>
                    <div className="flex items-center justify-between gap-3 text-xs sm:text-sm">
                      <span className="text-slate-600">آورده سازنده (کل هزینه ساخت)</span>
                      <span className="font-medium text-slate-900 tabular-nums">
                        {formatTomanCompact(constructionResults.totalConstructionCost)}
                      </span>
                    </div>
                    <div className="flex items-center justify-between gap-3 text-xs sm:text-sm">
                      <span className="text-slate-600">سود خالص تخمینی سازنده</span>
                      <span className="font-semibold text-[#16324F] tabular-nums">
                        {formatTomanCompact(constructionResults.builderProfit)}
                      </span>
                    </div>
                    <div className="pt-2 border-t border-slate-200/70 text-xs text-slate-600 leading-relaxed tabular-nums">
                      سهم عادلانه بر اساس آورده: <span className="font-semibold text-slate-900">{formatPersianDecimal(constructionResults.fairOwnerSharePct)}٪</span> مالک.
                      {constructionResults.suggestedBalaAvaz > 50_000_000 ? (
                        <span>
                          {' '}مبلغ بلاعوض پیشنهادی سازنده به مالک: <strong className="text-slate-900">{formatTomanCompact(constructionResults.suggestedBalaAvaz)}</strong>
                        </span>
                      ) : (
                        <span> نسبت سهم فعلی متعادل است.</span>
                      )}
                    </div>
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </section>
  );
};
