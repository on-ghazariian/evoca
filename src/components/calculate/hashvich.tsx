import React, { useEffect, useMemo, useState } from "react";

type TabType = "loan" | "deposit";
type ScheduleType = "differentiated" | "annuity";

interface LoanRow {
  month: number;
  interest: number;
  principal: number;
  totalPayment: number;
}

interface LoanCalculationResult {
  amount: number;
  annualRate: number;
  months: number;
  scheduleType: ScheduleType;
  rows: LoanRow[];
  totalInterest: number;
  totalPrincipal: number;
  totalPaid: number;
}

const round2 = (value: number): number => Math.floor(value * 100) / 100;

// Dot format (loan tab): 180000 -> "180.000"
const formatDotNumber = (value: number): string => {
  const safe = Math.max(0, value);
  const intPart = Math.floor(safe)
    .toString()
    .replace(/\B(?=(\d{3})+(?!\d))/g, ".");
  const decimalRaw = safe - Math.floor(safe);
  const hasDecimals = Math.abs(decimalRaw) > 0.0001;

  if (!hasDecimals) return intPart;

  const fixedDec = round2(safe).toFixed(2).split(".")[1];
  return `${intPart},${fixedDec}`;
};

const parseDotNumber = (raw: string): number => {
  const cleaned = raw.replace(/[^\d]/g, "");
  return cleaned ? Number(cleaned) : 0;
};

// Comma format (deposit tab): 4930000 -> "4,930,000"
const formatComma = (value: number): string =>
  Math.floor(Math.max(0, value))
    .toString()
    .replace(/\B(?=(\d{3})+(?!\d))/g, ",");

// Money with 2 decimals: 159921.09 -> "159,921.09"
const formatMoney = (value: number): string => {
  const [int, dec] = Math.max(0, value).toFixed(2).split(".");
  return `${int.replace(/\B(?=(\d{3})+(?!\d))/g, ",")}.${dec}`;
};

// Filled (purple) part of the deposit sliders
const sliderBg = (value: number, min: number, max: number): string => {
  const pct = Math.min(100, Math.max(0, ((value - min) / (max - min)) * 100));
  return `linear-gradient(to right, #6912e5 ${pct}%, #e6e3f0 ${pct}%)`;
};

function calculateLoanSchedule(
  amount: number,
  annualRate: number,
  months: number,
  scheduleType: ScheduleType
): LoanCalculationResult {
  const safeAmount = Math.max(0, amount);
  const safeRate = Math.max(0, annualRate);
  const safeMonths = Math.max(0, Math.floor(months));

  if (safeMonths === 0 || safeAmount === 0) {
    return {
      amount: safeAmount,
      annualRate: safeRate,
      months: safeMonths,
      scheduleType,
      rows: [],
      totalInterest: 0,
      totalPrincipal: round2(safeAmount),
      totalPaid: round2(safeAmount),
    };
  }

  const monthlyRate = safeRate / 100 / 12;
  const rows: LoanRow[] = [];
  let remainingPrincipal = safeAmount;

  if (scheduleType === "differentiated") {
    const basePrincipal = safeAmount / safeMonths;

    for (let month = 1; month <= safeMonths; month++) {
      const rawInterest = remainingPrincipal * monthlyRate;
      const interest = round2(rawInterest);
      const principal =
        month === safeMonths ? remainingPrincipal : round2(basePrincipal);
      const totalPayment = round2(interest + principal);

      rows.push({ month, interest, principal, totalPayment });

      remainingPrincipal = Math.max(0, remainingPrincipal - principal);
    }
  } else {
    const annuityPayment =
      monthlyRate === 0
        ? safeAmount / safeMonths
        : (safeAmount *
            (monthlyRate * Math.pow(1 + monthlyRate, safeMonths))) /
          (Math.pow(1 + monthlyRate, safeMonths) - 1);

    for (let month = 1; month <= safeMonths; month++) {
      const rawInterest = remainingPrincipal * monthlyRate;
      const interest = round2(rawInterest);
      const principal =
        month === safeMonths
          ? round2(remainingPrincipal)
          : round2(annuityPayment - interest);
      const totalPayment = round2(principal + interest);

      rows.push({ month, interest, principal, totalPayment });

      remainingPrincipal = Math.max(0, remainingPrincipal - principal);
    }
  }

  const totalInterest = round2(
    rows.reduce((sum, item) => sum + item.interest, 0)
  );
  const totalPrincipal = round2(safeAmount);
  const totalPaid = round2(totalPrincipal + totalInterest);

  return {
    amount: safeAmount,
    annualRate: safeRate,
    months: safeMonths,
    scheduleType,
    rows,
    totalInterest,
    totalPrincipal,
    totalPaid,
  };
}

export default function Hashvich() {
  const [activeTab, setActiveTab] = useState<TabType>("loan");

  // Loan
  const [loanAmount, setLoanAmount] = useState<number>(0);
  const [loanMonths, setLoanMonths] = useState<number>(0);
  const [annualRate, setAnnualRate] = useState<number>(0);
  const [scheduleType, setScheduleType] =
    useState<ScheduleType>("differentiated");

  // Deposit (live calculation, term in days)
  const [depositAmount, setDepositAmount] = useState<number>(0);
  const [depositDays, setDepositDays] = useState<number>(91);
  const [depositRate, setDepositRate] = useState<number>(0);

  // Loan result modal
  const [isModalMounted, setIsModalMounted] = useState<boolean>(false);
  const [isClosing, setIsClosing] = useState<boolean>(false);
  const [isCalculating, setIsCalculating] = useState<boolean>(false);
  const [calculationResult, setCalculationResult] =
    useState<LoanCalculationResult | null>(null);

  const openModal = () => {
    setIsClosing(false);
    setIsModalMounted(true);
  };

  const closeModal = () => {
    if (isClosing) return;
    setIsClosing(true);
    setTimeout(() => {
      setIsModalMounted(false);
      setIsClosing(false);
    }, 240);
  };

  useEffect(() => {
    if (!isModalMounted) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") closeModal();
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [isModalMounted, isClosing]);

  const depositSummary = useMemo(() => {
    const dailyRaw = (depositAmount * (depositRate / 100)) / 365;
    const grossRaw = dailyRaw * depositDays;
    const netRaw = grossRaw * 0.9; // 10% income tax

    return {
      daily: round2(dailyRaw),
      gross: round2(grossRaw),
      net: round2(netRaw),
    };
  }, [depositAmount, depositRate, depositDays]);

  const handleCalculate = (e: React.FormEvent) => {
    e.preventDefault();
    if (activeTab !== "loan") return;

    setIsCalculating(true);

    setTimeout(() => {
      const result = calculateLoanSchedule(
        loanAmount,
        annualRate,
        loanMonths,
        scheduleType
      );
      setCalculationResult(result);
      setIsCalculating(false);
      openModal();
    }, 150);
  };

  return (
    <section className="mx-auto w-full max-w-5xl px-3 py-6 font-sans text-[#1f1b2e] sm:px-4 sm:py-10">
      <style>{`
        @keyframes modalFadeIn { from { opacity: 0; } to { opacity: 1; } }
        @keyframes modalFadeOut { from { opacity: 1; } to { opacity: 0; } }
        @keyframes modalPopIn {
          from { opacity: 0; transform: translateY(18px) scale(0.97); }
          to { opacity: 1; transform: translateY(0) scale(1); }
        }
        @keyframes modalPopOut {
          from { opacity: 1; transform: translateY(0) scale(1); }
          to { opacity: 0; transform: translateY(14px) scale(0.96); }
        }
        @keyframes rowSlideUp {
          from { opacity: 0; transform: translateY(8px); }
          to { opacity: 1; transform: translateY(0); }
        }
        .animate-backdrop-in { animation: modalFadeIn 0.22s ease-out forwards; }
        .animate-backdrop-out { animation: modalFadeOut 0.24s ease-in forwards; }
        .animate-card-in { animation: modalPopIn 0.28s cubic-bezier(0.16, 1, 0.3, 1) forwards; }
        .animate-card-out { animation: modalPopOut 0.24s cubic-bezier(0.4, 0, 1, 1) forwards; }
        .animate-row-item { animation: rowSlideUp 0.25s ease-out both; }

        @media (prefers-reduced-motion: reduce) {
          .animate-backdrop-in, .animate-backdrop-out,
          .animate-card-in, .animate-card-out, .animate-row-item {
            animation-duration: 0.01ms !important;
          }
        }

        /* Deposit sliders: thin track + triangle thumb */
        .deposit-range {
          -webkit-appearance: none;
          appearance: none;
          height: 2px;
          border-radius: 9999px;
          outline: none;
          cursor: pointer;
        }
        .deposit-range::-webkit-slider-thumb {
          -webkit-appearance: none;
          width: 0;
          height: 0;
          border-left: 6px solid transparent;
          border-right: 6px solid transparent;
          border-bottom: 10px solid #6912e5;
          background: transparent;
          margin-top: 0;
        }
        .deposit-range::-moz-range-thumb {
          width: 0;
          height: 0;
          border-left: 6px solid transparent;
          border-right: 6px solid transparent;
          border-bottom: 10px solid #6912e5;
          border-top: none;
          background: transparent;
          border-radius: 0;
        }
        /* Bigger touch area on phones */
        @media (max-width: 639px) {
          .deposit-range { height: 3px; }
          .deposit-range::-webkit-slider-thumb {
            border-left-width: 9px;
            border-right-width: 9px;
            border-bottom-width: 15px;
          }
          .deposit-range::-moz-range-thumb {
            border-left-width: 9px;
            border-right-width: 9px;
            border-bottom-width: 15px;
          }
        }
      `}</style>

      <h2 className="mb-4 text-2xl font-bold tracking-tight text-[#231f33] sm:mb-6 sm:text-3xl">
        Հաշվիչներ
      </h2>

      {/* Tabs */}
      <div className="flex items-center gap-1 sm:gap-2">
        <button
          type="button"
          onClick={() => setActiveTab("loan")}
          className={`rounded-t-xl px-5 py-2.5 text-sm font-semibold transition-all duration-200 sm:px-7 sm:py-3 ${
            activeTab === "loan"
              ? "bg-white text-[#6912e5] shadow-[0_-2px_10px_rgba(0,0,0,0.03)]"
              : "bg-transparent text-[#6f6a80] hover:text-[#231f33]"
          }`}
        >
          Վարկ
        </button>
        <button
          type="button"
          onClick={() => setActiveTab("deposit")}
          className={`rounded-t-xl px-5 py-2.5 text-sm font-semibold transition-all duration-200 sm:px-7 sm:py-3 ${
            activeTab === "deposit"
              ? "bg-white text-[#6912e5] shadow-[0_-2px_10px_rgba(0,0,0,0.03)]"
              : "bg-transparent text-[#6f6a80] hover:text-[#231f33]"
          }`}
        >
          Ավանդ
        </button>
      </div>

      {/* Main card */}
      <form
        onSubmit={handleCalculate}
        className="rounded-b-2xl rounded-tr-2xl bg-white p-4 shadow-[0_10px_35px_rgba(43,24,104,0.07)] transition-all duration-300 sm:p-6 md:p-8"
      >
        {activeTab === "loan" ? (
          <div className="grid grid-cols-1 gap-5 sm:gap-6 md:grid-cols-2">
            {/* Loan amount */}
            <div>
              <div className="flex items-center justify-between gap-3 rounded-xl border border-[#e6e3f0] bg-[#faf9fd] px-3 py-3 transition-colors duration-200 focus-within:border-[#6912e5] focus-within:bg-white sm:px-4">
                <label
                  htmlFor="loan-amount"
                  className="text-sm font-medium text-[#5f5a70]"
                >
                  Վարկի գումար
                </label>
                <input
                  id="loan-amount"
                  type="text"
                  inputMode="numeric"
                  value={formatDotNumber(loanAmount)}
                  onChange={(e) => {
                    const parsed = Math.min(
                      500000000,
                      parseDotNumber(e.target.value)
                    );
                    setLoanAmount(parsed);
                  }}
                  className="w-32 min-w-0 bg-transparent text-right text-base font-bold text-[#1f1b2e] focus:outline-none sm:w-44 sm:text-lg"
                />
              </div>
              <input
                type="range"
                min={0}
                max={500000000}
                step={1000}
                value={Math.min(500000000, Math.max(0, loanAmount))}
                onChange={(e) => setLoanAmount(Number(e.target.value))}
                className="mt-2 h-1.5 w-full cursor-pointer accent-[#6912e5]"
              />
              <div className="mt-1 flex justify-between text-xs text-[#8a849c]">
                <span>0</span>
                <span>500.000.000</span>
              </div>
            </div>

            {/* Term */}
            <div>
              <div className="flex items-center justify-between gap-3 rounded-xl border border-[#e6e3f0] bg-[#faf9fd] px-3 py-3 transition-colors duration-200 focus-within:border-[#6912e5] focus-within:bg-white sm:px-4">
                <label
                  htmlFor="loan-months"
                  className="text-sm font-medium text-[#5f5a70]"
                >
                  Ժամկետ
                </label>
                <div className="flex items-baseline gap-1.5">
                  <input
                    id="loan-months"
                    type="number"
                    min={0}
                    max={1200}
                    value={loanMonths}
                    onChange={(e) =>
                      setLoanMonths(
                        Math.min(1200, Math.max(0, Number(e.target.value) || 0))
                      )
                    }
                    className="w-16 bg-transparent text-right text-base font-bold text-[#1f1b2e] focus:outline-none sm:w-20 sm:text-lg"
                  />
                  <span className="text-sm font-semibold text-[#1f1b2e]">
                    ամիս
                  </span>
                </div>
              </div>
              <input
                type="range"
                min={0}
                max={1200}
                value={Math.min(1200, Math.max(0, loanMonths))}
                onChange={(e) => setLoanMonths(Number(e.target.value))}
                className="mt-2 h-1.5 w-full cursor-pointer accent-[#6912e5]"
              />
              <div className="mt-1 flex justify-between text-xs text-[#8a849c]">
                <span>0 ամիս</span>
                <span>1.200 ամիս</span>
              </div>
            </div>

            {/* Annual rate */}
            <div>
              <div className="flex items-center justify-between gap-3 rounded-xl border border-[#e6e3f0] bg-[#faf9fd] px-3 py-3 transition-colors duration-200 focus-within:border-[#6912e5] focus-within:bg-white sm:px-4">
                <label
                  htmlFor="annual-rate"
                  className="text-sm font-medium text-[#5f5a70]"
                >
                  Տարեկան տոկոսադրույք
                </label>
                <div className="flex items-baseline gap-1">
                  <input
                    id="annual-rate"
                    type="number"
                    min={0}
                    max={36}
                    step={0.5}
                    value={annualRate}
                    onChange={(e) =>
                      setAnnualRate(
                        Math.min(36, Math.max(0, Number(e.target.value) || 0))
                      )
                    }
                    className="w-16 bg-transparent text-right text-base font-bold text-[#1f1b2e] focus:outline-none sm:w-20 sm:text-lg"
                  />
                  <span className="text-sm font-bold text-[#1f1b2e]">%</span>
                </div>
              </div>
              <input
                type="range"
                min={0}
                max={36}
                step={0.5}
                value={Math.min(36, Math.max(0, annualRate))}
                onChange={(e) => setAnnualRate(Number(e.target.value))}
                className="mt-2 h-1.5 w-full cursor-pointer accent-[#6912e5]"
              />
              <div className="mt-1 flex justify-between text-xs text-[#8a849c]">
                <span>0 %</span>
                <span>36 %</span>
              </div>
            </div>

            {/* Schedule type */}
            <div className="flex flex-col justify-center px-1">
              <span className="mb-3 text-xs font-medium text-[#6f6a80]">
                Մարման ձև
              </span>
              <div className="flex flex-wrap items-center gap-x-8 gap-y-3">
                <label className="flex cursor-pointer items-center gap-2.5 text-sm font-semibold text-[#1f1b2e] transition-opacity hover:opacity-80">
                  <input
                    type="radio"
                    name="scheduleType"
                    value="differentiated"
                    checked={scheduleType === "differentiated"}
                    onChange={() => setScheduleType("differentiated")}
                    className="h-4 w-4 accent-[#6912e5]"
                  />
                  <span>Հաստատուն</span>
                </label>

                <label className="flex cursor-pointer items-center gap-2.5 text-sm font-semibold text-[#1f1b2e] transition-opacity hover:opacity-80">
                  <input
                    type="radio"
                    name="scheduleType"
                    value="annuity"
                    checked={scheduleType === "annuity"}
                    onChange={() => setScheduleType("annuity")}
                    className="h-4 w-4 accent-[#6912e5]"
                  />
                  <span>Անուիտետ</span>
                </label>
              </div>
            </div>
          </div>
        ) : (
          /* Deposit: sliders on the left, live results on the right */
          <div className="grid grid-cols-1 gap-8 md:grid-cols-2 md:gap-10">
            {/* Left: sliders */}
            <div className="space-y-6 sm:space-y-8">
              {/* Amount */}
              <div>
                <div className="flex items-center justify-between gap-3 rounded-xl border border-[#e6e3f0] px-3 py-3.5 focus-within:border-[#6912e5] sm:px-4 sm:py-4">
                  <label
                    htmlFor="dep-amount"
                    className="text-sm font-medium text-[#231f33]"
                  >
                    Ներդրվող գումար
                  </label>
                  <input
                    id="dep-amount"
                    type="text"
                    inputMode="numeric"
                    value={formatComma(depositAmount)}
                    onChange={(e) =>
                      setDepositAmount(
                        Math.min(50000000, parseDotNumber(e.target.value))
                      )
                    }
                    className="w-32 min-w-0 bg-transparent text-right text-base font-bold focus:outline-none sm:w-44 sm:text-lg"
                  />
                </div>
                <input
                  type="range"
                  min={0}
                  max={50000000}
                  step={1000}
                  value={depositAmount}
                  onChange={(e) => setDepositAmount(Number(e.target.value))}
                  className="deposit-range mt-3 w-full"
                  style={{ background: sliderBg(depositAmount, 0, 50000000) }}
                />
                <div className="mt-2 flex justify-between text-xs text-[#6f6a80]">
                  <span>0</span>
                  <span>50000000</span>
                </div>
              </div>

              {/* Rate */}
              <div>
                <div className="flex items-center justify-between gap-3 rounded-xl border border-[#e6e3f0] px-3 py-3.5 focus-within:border-[#6912e5] sm:px-4 sm:py-4">
                  <label
                    htmlFor="dep-rate"
                    className="text-sm font-medium text-[#231f33]"
                  >
                    Տարեկան տոկոսադրույք
                  </label>
                  <div className="flex items-baseline gap-1">
                    <input
                      id="dep-rate"
                      type="number"
                      min={0}
                      max={36}
                      step={0.5}
                      value={depositRate}
                      onChange={(e) =>
                        setDepositRate(
                          Math.min(36, Math.max(0, Number(e.target.value) || 0))
                        )
                      }
                      className="w-16 bg-transparent text-right text-base font-bold focus:outline-none sm:w-20 sm:text-lg"
                    />
                    <span className="text-base font-bold sm:text-lg">%</span>
                  </div>
                </div>
                <input
                  type="range"
                  min={0}
                  max={36}
                  step={0.5}
                  value={depositRate}
                  onChange={(e) => setDepositRate(Number(e.target.value))}
                  className="deposit-range mt-3 w-full"
                  style={{ background: sliderBg(depositRate, 0, 36) }}
                />
                <div className="mt-2 flex justify-between text-xs text-[#6f6a80]">
                  <span>0 %</span>
                  <span>36 %</span>
                </div>
              </div>

              {/* Term in days */}
              <div>
                <div className="flex items-center justify-between gap-3 rounded-xl border border-[#e6e3f0] px-3 py-3.5 focus-within:border-[#6912e5] sm:px-4 sm:py-4">
                  <label
                    htmlFor="dep-days"
                    className="text-sm font-medium text-[#231f33]"
                  >
                    Ավանդի ժամկետ
                  </label>
                  <div className="flex items-baseline gap-1.5">
                    <input
                      id="dep-days"
                      type="number"
                      min={91}
                      max={1095}
                      value={depositDays}
                      onChange={(e) =>
                        setDepositDays(
                          Math.min(
                            1095,
                            Math.max(91, Number(e.target.value) || 91)
                          )
                        )
                      }
                      className="w-16 bg-transparent text-right text-base font-bold focus:outline-none sm:w-20 sm:text-lg"
                    />
                    <span className="text-base font-bold sm:text-lg">օր</span>
                  </div>
                </div>
                <input
                  type="range"
                  min={91}
                  max={1095}
                  value={depositDays}
                  onChange={(e) => setDepositDays(Number(e.target.value))}
                  className="deposit-range mt-3 w-full"
                  style={{ background: sliderBg(depositDays, 91, 1095) }}
                />
                <div className="mt-2 flex justify-between text-xs text-[#6f6a80]">
                  <span>91 օր</span>
                  <span>1095 օր</span>
                </div>
              </div>
            </div>

            {/* Right: results */}
            <div className="divide-y divide-[#e6e3f0] border-t border-[#e6e3f0] pt-2 md:border-t-0 md:pt-0">
              <div className="flex flex-col gap-1 py-4 sm:flex-row sm:items-start sm:justify-between sm:gap-6 md:pt-0">
                <p className="text-sm text-[#231f33]">
                  Օրական կտրվածքով հաշվարկվող տոկոսագումար *
                </p>
                <span className="whitespace-nowrap text-lg font-bold sm:text-right">
                  {formatMoney(depositSummary.daily)}
                </span>
              </div>

              <div className="flex flex-col gap-1 py-4 sm:flex-row sm:items-start sm:justify-between sm:gap-6 sm:py-5">
                <p className="text-sm text-[#231f33]">
                  Ավանդային պայմանագրի գործողության ընթացքում հաշվարկվող
                  ընդհանուր տոկոսային եկամուտ
                </p>
                <span className="whitespace-nowrap text-lg font-bold sm:text-right">
                  {formatMoney(depositSummary.gross)}
                </span>
              </div>

              <div className="flex flex-col gap-1 py-4 sm:flex-row sm:items-start sm:justify-between sm:gap-6 sm:py-5">
                <p className="text-sm text-[#231f33]">
                  Ավանդային պայմանագրի գործողության ընթացքում ավանդատուին
                  փաստացի վճարվող զուտ տոկոսային եկամուտ
                </p>
                <span className="whitespace-nowrap text-lg font-bold sm:text-right">
                  {formatMoney(depositSummary.net)}
                </span>
              </div>

              <div className="flex items-center justify-between gap-4 pt-4 sm:gap-6 sm:pt-5">
                <p className="text-xs text-[#6f6a80]">
                  Ներդրված ավանդի դիմաց ստացվող տոկոսագումարներն հարկվում են՝
                  10% եկամտային հարկի չափով։
                </p>
                <span
                  title="10% եկամտային հարկ"
                  className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full border-2 border-[#8a849c] text-sm font-bold text-[#8a849c]"
                >
                  i
                </span>
              </div>
            </div>
          </div>
        )}

        {/* Bottom row: note + calculate button (loan only) */}
        <div className="mt-6 flex flex-col items-stretch justify-between gap-4 border-t border-[#f2effa] pt-5 sm:mt-8 sm:flex-row sm:items-center">
          <p className="text-xs text-[#6f6a80]">
            Բոլոր հաշվարկները կրում են մոտավոր բնույթ և չեն հանդիսանում
            հրապարակային առաջարկ:
          </p>

          {activeTab === "loan" && (
            <button
              type="submit"
              disabled={isCalculating}
              className="w-full rounded-xl bg-[#6912e5] px-9 py-3.5 text-sm font-semibold text-white shadow-md transition-all duration-200 hover:-translate-y-0.5 hover:bg-[#570ec2] hover:shadow-lg active:translate-y-0 active:scale-[0.98] disabled:opacity-70 sm:w-auto"
            >
              {isCalculating ? "Հաշվվում է..." : "Հաշվել"}
            </button>
          )}
        </div>
      </form>

      {/* Loan results modal */}
      {isModalMounted && activeTab === "loan" && calculationResult && (
        <div
          className={`fixed inset-0 z-50 flex items-end justify-center bg-black/55 p-0 backdrop-blur-[2px] sm:items-center sm:p-4 ${
            isClosing ? "animate-backdrop-out" : "animate-backdrop-in"
          }`}
          onClick={closeModal}
        >
          <div
            className={`relative max-h-[92vh] w-full max-w-4xl overflow-y-auto rounded-t-2xl bg-white p-4 shadow-2xl sm:max-h-[88vh] sm:rounded-2xl sm:p-6 md:p-8 ${
              isClosing ? "animate-card-out" : "animate-card-in"
            }`}
            onClick={(e) => e.stopPropagation()}
          >
            {/* Sticky close button */}
            <button
              type="button"
              onClick={closeModal}
              aria-label="Փակել"
              className="sticky top-0 z-20 float-right flex h-10 w-10 items-center justify-center rounded-full bg-white/90 text-2xl font-light text-[#8a849c] shadow-sm transition-all duration-200 hover:rotate-90 hover:bg-[#f4f3f7] hover:text-[#1f1b2e]"
            >
              ✕
            </button>

            <h3 className="mb-4 pr-12 text-xl font-bold text-[#231f33] sm:mb-6 sm:text-2xl">
              Վարկային հաշվիչի արդյունքներ
            </h3>

            {/* 4 summary blocks */}
            <div className="mb-6 grid grid-cols-1 divide-y divide-[#e5e2ee] rounded-md bg-[#f4f3f7] sm:mb-8 sm:grid-cols-2 sm:divide-x sm:divide-y-0 lg:grid-cols-4">
              <div className="p-4 transition-colors hover:bg-[#eceaf2] sm:max-lg:border-b sm:max-lg:border-[#e5e2ee]">
                <div className="text-xs text-[#6f6a80]">Գումար</div>
                <div className="mt-1.5 text-base font-bold text-[#1f1b2e] sm:text-lg">
                  {formatDotNumber(calculationResult.amount)}
                </div>
              </div>

              <div className="p-4 transition-colors hover:bg-[#eceaf2] sm:max-lg:border-b sm:max-lg:border-[#e5e2ee]">
                <div className="text-xs text-[#6f6a80]">
                  Տարեկան տոկոսադրույք
                </div>
                <div className="mt-1.5 text-base font-bold text-[#1f1b2e] sm:text-lg">
                  {calculationResult.annualRate}%
                </div>
              </div>

              <div className="p-4 transition-colors hover:bg-[#eceaf2]">
                <div className="text-xs text-[#6f6a80]">Վարկի ժամկետը</div>
                <div className="mt-1.5 text-base font-bold text-[#1f1b2e] sm:text-lg">
                  {calculationResult.months}
                </div>
              </div>

              <div className="p-4 transition-colors hover:bg-[#eceaf2]">
                <div className="text-xs leading-snug text-[#6f6a80]">
                  Ողջ վճարումը(Ողջ գումար + տոկոսագումարը)
                </div>
                <div className="mt-1.5 text-base font-bold text-[#1f1b2e] sm:text-lg">
                  {formatDotNumber(calculationResult.totalPaid)}
                </div>
              </div>
            </div>

            {/* Repayment schedule table */}
            <div className="-mx-4 overflow-x-auto px-4 sm:mx-0 sm:px-0">
              <table className="w-full min-w-[520px] border-collapse text-left text-xs sm:text-sm">
                <thead>
                  <tr className="border-b border-[#ece9f2] text-xs font-semibold text-[#3c374d]">
                    <th className="py-3 pr-3 sm:py-3.5 sm:pr-4">Ամիս</th>
                    <th className="px-3 py-3 sm:px-4 sm:py-3.5">
                      Վճարվելիք տոկոսագումար
                    </th>
                    <th className="px-3 py-3 sm:px-4 sm:py-3.5">
                      Վարկի մասնակի մարում
                    </th>
                    <th className="py-3 pl-3 sm:py-3.5 sm:pl-4">
                      Վարկի ամսական վճար
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#f1eff6] text-[#231f33]">
                  {calculationResult.rows.length > 0 ? (
                    calculationResult.rows.map((row, index) => (
                      <tr
                        key={row.month}
                        style={{
                          animationDelay: `${Math.min(index * 25, 350)}ms`,
                        }}
                        className="animate-row-item transition-colors hover:bg-[#faf9fd]"
                      >
                        <td className="py-3 pr-3 font-semibold sm:py-3.5 sm:pr-4">
                          {row.month}
                        </td>
                        <td className="px-3 py-3 font-medium sm:px-4 sm:py-3.5">
                          {formatDotNumber(row.interest)}
                        </td>
                        <td className="px-3 py-3 font-medium sm:px-4 sm:py-3.5">
                          {formatDotNumber(row.principal)}
                        </td>
                        <td className="py-3 pl-3 font-medium sm:py-3.5 sm:pl-4">
                          {formatDotNumber(row.totalPayment)}
                        </td>
                      </tr>
                    ))
                  ) : (
                    <tr>
                      <td
                        colSpan={4}
                        className="py-6 text-center text-xs text-[#6f6a80]"
                      >
                        Ամսական գրաֆիկ չկա՝ քանի որ գումարը կամ ժամկետը 0 է։
                      </td>
                    </tr>
                  )}

                  {/* Totals row */}
                  <tr className="border-t border-[#e2dfe9] font-bold text-[#1f1b2e]">
                    <td className="py-4 pr-3 sm:pr-4">Ընդամենը</td>
                    <td className="px-3 py-4 sm:px-4">
                      {formatDotNumber(calculationResult.totalInterest)}
                    </td>
                    <td className="px-3 py-4 sm:px-4">
                      {formatDotNumber(calculationResult.totalPrincipal)}
                    </td>
                    <td className="py-4 pl-3 sm:pl-4">
                      {formatDotNumber(calculationResult.totalPaid)}
                    </td>
                  </tr>
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}
    </section>
  );
}