import React, { useState, useEffect, useMemo } from 'react';
import { Product, Language, LeasingParams, PaymentScheduleItem } from '../types';
import { formatPrice, parsePriceNumber, getLocalizedText } from '../services/api';
import { generateLeasingPdf } from '../utils/pdfGenerator';
import { Calculator, Download, Table, CheckCircle, RefreshCw, AlertCircle } from 'lucide-react';

interface LeasingCalculatorProps {
  product?: Product | null;
  productsList?: Product[];
  currentLang: Language;
  onSelectProductFromCalc?: (product: Product) => void;
}

export const LeasingCalculator: React.FC<LeasingCalculatorProps> = ({
  product = null,
  productsList = [],
  currentLang,
  onSelectProductFromCalc,
}) => {
  const [selectedProduct, setSelectedProduct] = useState<Product | null>(product);

  const initialPrice = useMemo(() => {
    if (selectedProduct) {
      const p = parsePriceNumber(selectedProduct.price);
      if (p > 0) return p;
    }
    if (product) {
      const p = parsePriceNumber(product.price);
      if (p > 0) return p;
    }
    return 500000000;
  }, [selectedProduct, product]);

  const [customPrice, setCustomPrice] = useState<number>(initialPrice);
  const [termMonths, setTermMonths] = useState<number>(36);
  const [downPaymentPercent, setDownPaymentPercent] = useState<number>(25);
  const [interestRateAnnual, setInterestRateAnnual] = useState<number>(20);
  const [insuranceRateAnnual, setInsuranceRateAnnual] = useState<number>(0.7);
  const [showSchedule, setShowSchedule] = useState<boolean>(true);

  // Sync when prop product changes
  useEffect(() => {
    if (product) {
      setSelectedProduct(product);
      const p = parsePriceNumber(product.price);
      if (p > 0) setCustomPrice(p);
    }
  }, [product]);

  // Annuity calculations
  const calculations = useMemo(() => {
    const price = customPrice > 0 ? customPrice : 1000000;
    const downPayment = price * (downPaymentPercent / 100);
    const leasingAmount = price - downPayment;

    const r = (interestRateAnnual / 100) / 12;
    const n = termMonths;

    let pmtPrincipal = 0;
    if (r > 0 && n > 0) {
      pmtPrincipal = leasingAmount * ((r * Math.pow(1 + r, n)) / (Math.pow(1 + r, n) - 1));
    } else {
      pmtPrincipal = leasingAmount / (n || 1);
    }

    const totalInsurance = price * (insuranceRateAnnual / 100) * (n / 12);
    const monthlyInsurance = totalInsurance / (n || 1);
    const totalMonthlyPayment = pmtPrincipal + monthlyInsurance;

    const totalInterest = (pmtPrincipal * n) - leasingAmount;
    const totalCost = downPayment + (pmtPrincipal * n) + totalInsurance;

    // Monthly schedule
    const schedule: PaymentScheduleItem[] = [];
    let currentBalance = leasingAmount;

    for (let month = 1; month <= n; month++) {
      const interestPayment = currentBalance * r;
      const principalPayment = pmtPrincipal - interestPayment;
      const endingBalance = Math.max(0, currentBalance - principalPayment);

      schedule.push({
        month,
        startingBalance: currentBalance,
        principalPayment,
        interestPayment,
        insurancePayment: monthlyInsurance,
        totalMonthlyPayment,
        endingBalance,
      });

      currentBalance = endingBalance;
    }

    return {
      price,
      downPayment,
      leasingAmount,
      monthlyPayment: totalMonthlyPayment,
      monthlyPrincipal: pmtPrincipal,
      monthlyInsurance,
      totalInterest,
      totalInsurance,
      totalCost,
      schedule,
    };
  }, [customPrice, termMonths, downPaymentPercent, interestRateAnnual, insuranceRateAnnual]);

  const handleExportPdf = () => {
    const params: LeasingParams = {
      termMonths,
      downPaymentPercent,
      interestRateAnnual,
      insuranceRateAnnual,
      productPrice: customPrice,
    };

    generateLeasingPdf(product, params, calculations.schedule, calculations, currentLang);
  };

  const t = {
    title: currentLang === 'uz' ? 'Lizing Kalkulyatori' : (currentLang === 'en' ? 'Leasing Calculator' : 'Калькулятор лизинга'),
    subtitle: currentLang === 'uz'
      ? "Lizing shartlarini hisoblang va oylik toʻlovlar jadvalini oling"
      : (currentLang === 'en'
        ? "Calculate leasing terms and get your monthly amortization schedule"
        : "Рассчитайте условия лизинга и получите график ежемесячных платежей"),
    productLabel: currentLang === 'uz' ? 'Tanlangan mahsulot' : (currentLang === 'en' ? 'Selected Product' : 'Выбранный продукт'),
    priceLabel: currentLang === 'uz' ? 'Texnika qiymati (UZS)' : (currentLang === 'en' ? 'Equipment Price (UZS)' : 'Стоимость техники (UZS)'),
    termLabel: currentLang === 'uz' ? 'Lizing muddati (oy)' : (currentLang === 'en' ? 'Lease Term (months)' : 'Срок лизинга (мес)'),
    downPaymentLabel: currentLang === 'uz' ? 'Boshlangʻich toʻlov (Avans %)' : (currentLang === 'en' ? 'Down Payment (%)' : 'Первоначальный взнос (%)'),
    interestRateLabel: currentLang === 'uz' ? 'Yillik foiz stavkasi (%)' : (currentLang === 'en' ? 'Annual Interest Rate (%)' : 'Годовая процентная ставка (%)'),
    insuranceRateLabel: currentLang === 'uz' ? 'Yillik sugʻurta stavkasi (%)' : (currentLang === 'en' ? 'Annual Insurance (%)' : 'Годовая страховка (%)'),
    
    // Outputs
    downPaymentAmount: currentLang === 'uz' ? 'Avans summasi' : (currentLang === 'en' ? 'Down Payment Amount' : 'Сумма аванса'),
    leasingAmount: currentLang === 'uz' ? 'Lizing summasi' : (currentLang === 'en' ? 'Leasing Amount' : 'Сумма лизинга'),
    monthlyPayment: currentLang === 'uz' ? 'Oylik toʻlov' : (currentLang === 'en' ? 'Monthly Payment' : 'Ежемесячный платеж'),
    totalInterest: currentLang === 'uz' ? 'Jami foizlar' : (currentLang === 'en' ? 'Total Interest' : 'Всего процентов'),
    totalInsurance: currentLang === 'uz' ? 'Jami sugʻurta' : (currentLang === 'en' ? 'Total Insurance' : 'Всего страховка'),
    totalCost: currentLang === 'uz' ? 'Jami toʻlov summasi' : (currentLang === 'en' ? 'Total Payment Cost' : 'Итоговая сумма выплат'),
    
    scheduleTitle: currentLang === 'uz' ? 'Oylik toʻlovlar jadvali' : (currentLang === 'en' ? 'Monthly Payment Schedule' : 'График ежемесячных платежей'),
    exportPdf: currentLang === 'uz' ? 'Jadvalni PDF yuklab olish' : (currentLang === 'en' ? 'Export Schedule (PDF)' : 'Скачать график (PDF)'),
  };

  return (
    <div className="w-full bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl p-6 sm:p-8 shadow-sm">
      
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-6 border-b border-slate-200 dark:border-slate-800">
        <div className="flex items-center gap-3">
          <div className="w-12 h-12 rounded-2xl bg-emerald-600 text-white flex items-center justify-center shadow-lg shadow-emerald-500/20">
            <Calculator className="w-6 h-6" />
          </div>
          <div>
            <h2 className="text-xl font-extrabold text-slate-900 dark:text-white">
              {t.title}
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              {t.subtitle}
            </p>
          </div>
        </div>

        <button
          onClick={handleExportPdf}
          className="px-5 py-3 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs flex items-center justify-center gap-2 shadow-md shadow-emerald-500/20 transition-all"
        >
          <Download className="w-4 h-4" />
          <span>{t.exportPdf}</span>
        </button>
      </div>

      {/* Main Grid: Controls vs Summary */}
      <div className="mt-8 grid grid-cols-1 lg:grid-cols-12 gap-8">
        
        {/* Controls Column */}
        <div className="lg:col-span-7 space-y-6">
          
          {/* Select Product Dropdown if list provided */}
          {productsList.length > 0 && (
            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400 mb-2">
                {t.productLabel}
              </label>
              <select
                value={selectedProduct?.id || ''}
                onChange={(e) => {
                  const val = e.target.value;
                  if (!val) {
                    setSelectedProduct(null);
                  } else {
                    const found = productsList.find((p) => p.id === val);
                    if (found) {
                      setSelectedProduct(found);
                      const p = parsePriceNumber(found.price);
                      if (p > 0) {
                        setCustomPrice(p);
                      }
                      if (onSelectProductFromCalc) {
                        onSelectProductFromCalc(found);
                      }
                    }
                  }
                }}
                className="w-full p-3.5 bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl text-slate-900 dark:text-white text-sm font-semibold focus:ring-2 focus:ring-emerald-500"
              >
                <option value="">
                  {currentLang === 'uz' ? '-- Erkin narx (Kiritish) --' : (currentLang === 'en' ? '-- Custom Price --' : '-- Произвольная цена --')}
                </option>
                {productsList.map((p) => {
                  const title = getLocalizedText(p, 'title', currentLang) || p.titleRu || p.titleUz;
                  return (
                    <option key={p.id} value={p.id}>
                      {title} ({formatPrice(p.price, currentLang)})
                    </option>
                  );
                })}
              </select>
            </div>
          )}

          {/* Equipment Price Input & Quick Pills */}
          <div>
            <div className="flex items-center justify-between mb-2">
              <label className="text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                {t.priceLabel}
              </label>
              <span className="text-sm font-extrabold text-blue-600 dark:text-blue-400">
                {formatPrice(customPrice, currentLang)}
              </span>
            </div>
            <input
              type="number"
              value={customPrice}
              onChange={(e) => setCustomPrice(Math.max(0, Number(e.target.value)))}
              step="10000000"
              className="w-full p-3.5 bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl text-slate-900 dark:text-white text-base font-bold focus:ring-2 focus:ring-emerald-500"
            />
          </div>

          {/* Term Slider */}
          <div>
            <div className="flex items-center justify-between mb-1.5">
              <label className="text-[10px] font-bold uppercase tracking-wider text-slate-400 dark:text-slate-500">
                {t.termLabel}
              </label>
              <span className="text-xs font-black text-slate-900 dark:text-white">
                {termMonths} {currentLang === 'uz' ? 'oy' : 'мес'}
              </span>
            </div>
            <input
              type="range"
              min="12"
              max="60"
              step="6"
              value={termMonths}
              onChange={(e) => setTermMonths(Number(e.target.value))}
              className="w-full h-1 bg-blue-200 dark:bg-slate-800 rounded-lg appearance-none cursor-pointer accent-blue-600"
            />
            <div className="flex justify-between text-[10px] font-semibold text-slate-400 mt-1">
              <span>12 oy</span>
              <span>24 oy</span>
              <span>36 oy</span>
              <span>48 oy</span>
              <span>60 oy</span>
            </div>
          </div>

          {/* Down Payment % */}
          <div>
            <div className="flex items-center justify-between mb-1.5">
              <label className="text-[10px] font-bold uppercase tracking-wider text-slate-400 dark:text-slate-500">
                {t.downPaymentLabel}
              </label>
              <span className="text-xs font-black text-slate-900 dark:text-white">
                {downPaymentPercent}% ({formatPrice(calculations.downPayment, currentLang)})
              </span>
            </div>
            <input
              type="range"
              min="10"
              max="50"
              step="5"
              value={downPaymentPercent}
              onChange={(e) => setDownPaymentPercent(Number(e.target.value))}
              className="w-full h-1 bg-blue-200 dark:bg-slate-800 rounded-lg appearance-none cursor-pointer accent-blue-600"
            />
            <div className="flex justify-between text-[10px] font-semibold text-slate-400 mt-1">
              <span>10%</span>
              <span>25% (Standard)</span>
              <span>50%</span>
            </div>
          </div>

          {/* Interest Rate & Insurance Rate */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400 mb-2">
                {t.interestRateLabel}
              </label>
              <input
                type="number"
                min="5"
                max="40"
                step="0.5"
                value={interestRateAnnual}
                onChange={(e) => setInterestRateAnnual(Number(e.target.value))}
                className="w-full p-3 bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl text-slate-900 dark:text-white text-sm font-bold"
              />
            </div>

            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400 mb-2">
                {t.insuranceRateLabel}
              </label>
              <input
                type="number"
                min="0"
                max="5"
                step="0.1"
                value={insuranceRateAnnual}
                onChange={(e) => setInsuranceRateAnnual(Number(e.target.value))}
                className="w-full p-3 bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl text-slate-900 dark:text-white text-sm font-bold"
              />
            </div>
          </div>

        </div>

        {/* Results Column */}
        <div className="lg:col-span-5 bg-slate-50 dark:bg-slate-950/70 border border-slate-200 dark:border-slate-800 rounded-2xl p-6 flex flex-col justify-between">
          <div className="space-y-4">
            <h3 className="text-sm font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400 pb-3 border-b border-slate-200 dark:border-slate-800">
              {currentLang === 'uz' ? 'Hisob-kitob natijalari' : 'Результаты расчета'}
            </h3>

            {/* Monthly Payment Hero Box */}
            <div className="p-5 bg-emerald-600 text-white rounded-2xl shadow-lg shadow-emerald-500/20">
              <span className="block text-xs uppercase font-bold text-emerald-100 tracking-wider mb-1">
                {t.monthlyPayment}
              </span>
              <span className="text-2xl sm:text-3xl font-extrabold tracking-tight">
                {formatPrice(calculations.monthlyPayment, currentLang)}
              </span>
              <span className="block text-[11px] text-emerald-100 mt-2">
                (Annuitet: {formatPrice(calculations.monthlyPrincipal, currentLang)} + Sugʻurta: {formatPrice(calculations.monthlyInsurance, currentLang)})
              </span>
            </div>

            {/* Breakdown List */}
            <div className="space-y-2.5 text-xs sm:text-sm pt-2">
              <div className="flex justify-between py-2 border-b border-slate-200/80 dark:border-slate-800">
                <span className="text-slate-600 dark:text-slate-400">{t.downPaymentAmount} ({downPaymentPercent}%):</span>
                <span className="font-bold text-slate-900 dark:text-white">{formatPrice(calculations.downPayment, currentLang)}</span>
              </div>

              <div className="flex justify-between py-2 border-b border-slate-200/80 dark:border-slate-800">
                <span className="text-slate-600 dark:text-slate-400">{t.leasingAmount}:</span>
                <span className="font-bold text-slate-900 dark:text-white">{formatPrice(calculations.leasingAmount, currentLang)}</span>
              </div>

              <div className="flex justify-between py-2 border-b border-slate-200/80 dark:border-slate-800">
                <span className="text-slate-600 dark:text-slate-400">{t.totalInterest} ({interestRateAnnual}%):</span>
                <span className="font-bold text-slate-900 dark:text-white">{formatPrice(calculations.totalInterest, currentLang)}</span>
              </div>

              <div className="flex justify-between py-2 border-b border-slate-200/80 dark:border-slate-800">
                <span className="text-slate-600 dark:text-slate-400">{t.totalInsurance} ({insuranceRateAnnual}%):</span>
                <span className="font-bold text-slate-900 dark:text-white">{formatPrice(calculations.totalInsurance, currentLang)}</span>
              </div>

              <div className="flex justify-between py-3 pt-3 text-base font-extrabold text-blue-600 dark:text-blue-400">
                <span>{t.totalCost}:</span>
                <span>{formatPrice(calculations.totalCost, currentLang)}</span>
              </div>
            </div>
          </div>

          <div className="mt-6 pt-4 border-t border-slate-200 dark:border-slate-800">
            <button
              onClick={() => setShowSchedule(!showSchedule)}
              className="w-full py-3 px-4 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-slate-800 dark:text-slate-200 font-bold text-xs flex items-center justify-center gap-2 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
            >
              <Table className="w-4 h-4 text-emerald-600" />
              <span>{showSchedule ? 'Jadvalni yashirish' : 'Toʻlovlar jadvalini koʻrish'}</span>
            </button>
          </div>

        </div>

      </div>

      {/* Payment Schedule Table */}
      {showSchedule && (
        <div className="mt-10 pt-8 border-t border-slate-200 dark:border-slate-800">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-base font-bold text-slate-900 dark:text-white flex items-center gap-2">
              <Table className="w-5 h-5 text-emerald-600" />
              <span>{t.scheduleTitle}</span>
            </h3>
            <span className="text-xs font-semibold text-slate-500 dark:text-slate-400">
              {calculations.schedule.length} {currentLang === 'uz' ? 'oy' : 'мес'}
            </span>
          </div>

          <div className="overflow-x-auto rounded-2xl border border-slate-200 dark:border-slate-800">
            <table className="w-full text-left text-xs">
              <thead className="bg-slate-100 dark:bg-slate-800/80 text-slate-700 dark:text-slate-300 font-extrabold uppercase tracking-wider">
                <tr>
                  <th className="p-3.5">Oy</th>
                  <th className="p-3.5">Boshlangʻich Qoldiq</th>
                  <th className="p-3.5">Asosiy Qarz</th>
                  <th className="p-3.5">Foiz Toʻlovi</th>
                  <th className="p-3.5">Sugʻurta</th>
                  <th className="p-3.5 text-right">Oylik Toʻlov</th>
                  <th className="p-3.5 text-right">Yakuniy Qoldiq</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800 text-slate-800 dark:text-slate-200 font-medium">
                {calculations.schedule.map((row) => (
                  <tr key={row.month} className="hover:bg-slate-50 dark:hover:bg-slate-800/40 transition-colors">
                    <td className="p-3.5 font-bold">{row.month}</td>
                    <td className="p-3.5">{formatPrice(row.startingBalance, currentLang)}</td>
                    <td className="p-3.5 text-emerald-600 dark:text-emerald-400 font-semibold">{formatPrice(row.principalPayment, currentLang)}</td>
                    <td className="p-3.5 text-amber-600 dark:text-amber-400">{formatPrice(row.interestPayment, currentLang)}</td>
                    <td className="p-3.5 text-slate-500">{formatPrice(row.insurancePayment, currentLang)}</td>
                    <td className="p-3.5 text-right font-extrabold text-blue-600 dark:text-blue-400">{formatPrice(row.totalMonthlyPayment, currentLang)}</td>
                    <td className="p-3.5 text-right">{formatPrice(row.endingBalance, currentLang)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

    </div>
  );
};
