import React, { useState, useEffect, useRef } from 'react';
import { Product, Language } from '../types';
import { getLocalizedText, parsePriceNumber } from '../services/api';
import { X, Download, Calculator } from 'lucide-react';
import html2canvas from 'html2canvas';
import { jsPDF } from 'jspdf';

interface LeasingCalculatorModalProps {
  isOpen: boolean;
  onClose: () => void;
  product?: Product | null;
  currentLang: Language;
}

const UI_TEXT = {
  uz: {
    btn: "Lizing hisoblash",
    title: "LIZING KALKULYATORI",
    subtitle: "bitim bo'yicha xarajatlarning dastlabki hisob-kitobi (yakuniy grafik shartnoma tuzishda aniqlanadi)",
    objName: "Lizing ob'ekti nomi",
    price: "Lizing ob'ekti summasi, QQS bilan (so'm)",
    term: "Lizing muddati (oy)",
    prepay: "Avans to'lovi",
    rate: "Lizing foiz stavkasi %",
    ins: "Sug'urta TC (%) yillik",
    banner: "ANNUITET HISOB-KITOBI",
    summaryTotal: "Bitim bo'yicha JAMI to'lovlar *)",
    summary1: "1. Lizing ob'ekti qiymati",
    summary2: "2. Lizing to'lovlari (foizlar)",
    summary3: "3. Sug'urta",
    summary4: "4. Ko'rib chiqish komissiyasi",
    summary5: "5. Sun'iy yo'ldosh monitoringi (GPS)",
    scheduleTitle: "To'lovlar grafigi",
    tableMonth: "Mec",
    tableYear: "Yil",
    tableRem: "Asosiy qarz qoldig'i",
    tablePrincipal: "Asosiy qarz",
    tableInt: "Lizing kompaniyasi xizmatlari",
    tableTotal: "Oylik to'lov",
    download: "PDF YUKLAB OLISH",
    inPrice: "to'lov tarkibida",
    total: "JAMI:"
  },
  ru: {
    btn: "Рассчитать лизинг",
    title: "ЛИЗИНГОВЫЙ КАЛЬКУЛЯТОР",
    subtitle: "предварительный расчет расходов по лизинговой сделке (окончательный расчет будет при заключении договора)",
    objName: "Наименование объекта лизинга",
    price: "Сумма объекта лизинга, с НДС (сум)",
    term: "Срок лизинга (мес.)",
    prepay: "Авансовый платеж",
    rate: "Процентная ставка лизинга %",
    ins: "Страхование ТС (%) годовых",
    banner: "РАВНОМЕРНЫЙ РАСЧЕТ",
    summaryTotal: "ИТОГО платежи по сделке *)",
    summary1: "1. Стоимость объекта лизинга",
    summary2: "2. Лизинговые платежи (проценты)",
    summary3: "3. Страхование",
    summary4: "4. Комиссия за рассмотрение",
    summary5: "5. Спутниковый мониторинг (GPS)",
    scheduleTitle: "График платежей",
    tableMonth: "Мес",
    tableYear: "Год",
    tableRem: "Остаток основного долга",
    tablePrincipal: "Основной долг",
    tableInt: "Услуги лизинговой компании",
    tableTotal: "Ежемесячный платеж",
    download: "СКАЧАТЬ В PDF",
    inPrice: "в стоимости платежа",
    total: "ИТОГО:"
  },
  en: {
    btn: "Calculate Leasing",
    title: "LEASING CALCULATOR",
    subtitle: "preliminary calculation of costs under the leasing transaction (final schedule determined upon contract)",
    objName: "Leasing subject name",
    price: "Leasing subject total price incl. VAT (UZS)",
    term: "Leasing term (months)",
    prepay: "Down payment",
    rate: "Leasing interest rate %",
    ins: "Vehicle insurance (%) annual",
    banner: "ANNUITY CALCULATION",
    summaryTotal: "TOTAL payments under transaction *)",
    summary1: "1. Cost of leasing object",
    summary2: "2. Leasing payments (interest)",
    summary3: "3. Insurance",
    summary4: "4. Processing commission",
    summary5: "5. Satellite GPS tracking",
    scheduleTitle: "Payment Schedule",
    tableMonth: "Mth",
    tableYear: "Year",
    tableRem: "Remaining principal balance",
    tablePrincipal: "Principal payment",
    tableInt: "Leasing company service fee",
    tableTotal: "Monthly payment",
    download: "DOWNLOAD PDF",
    inPrice: "included in payment",
    total: "TOTAL:"
  }
};

// Helper to convert OKLCH color strings to RGB for html2canvas compatibility
function oklchToRgb(oklchStr: string): string {
  const match = oklchStr.match(/oklch\(\s*([\d.%]+)\s+([\d.]+)\s+([\d.]+)(?:\s*\/\s*([\d.%]+))?\s*\)/i);
  if (!match) return 'rgb(30, 41, 59)';
  let l = parseFloat(match[1]);
  if (match[1].endsWith('%')) l = l / 100;
  const c = parseFloat(match[2]);
  const h = parseFloat(match[3]);
  const alpha = match[4] ? parseFloat(match[4]) : 1;

  const hRad = (h * Math.PI) / 180;
  const a = c * Math.cos(hRad);
  const b = c * Math.sin(hRad);

  const l_ = l + 0.3963377774 * a + 0.2158037573 * b;
  const m_ = l - 0.1055613458 * a - 0.0638541728 * b;
  const s_ = l - 0.0894841775 * a - 1.291485548 * b;

  const l3 = l_ * l_ * l_;
  const m3 = m_ * m_ * m_;
  const s3 = s_ * s_ * s_;

  let r = +4.0767416621 * l3 - 3.3077115913 * m3 + 0.2309699292 * s3;
  let g = -1.2684380046 * l3 + 2.6097574011 * m3 - 0.3413193965 * s3;
  let blue = +0.0041960863 * l3 - 0.7034186147 * m3 + 1.707614701 * s3;

  r = r > 0.0031308 ? 1.055 * Math.pow(r, 1 / 2.4) - 0.055 : 12.92 * r;
  g = g > 0.0031308 ? 1.055 * Math.pow(g, 1 / 2.4) - 0.055 : 12.92 * g;
  blue = blue > 0.0031308 ? 1.055 * Math.pow(blue, 1 / 2.4) - 0.055 : 12.92 * blue;

  const clamp = (val: number) => Math.max(0, Math.min(255, Math.round(val * 255)));
  if (alpha < 1) {
    return `rgba(${clamp(r)}, ${clamp(g)}, ${clamp(blue)}, ${alpha})`;
  }
  return `rgb(${clamp(r)}, ${clamp(g)}, ${clamp(blue)})`;
}

export const LeasingCalculatorModal: React.FC<LeasingCalculatorModalProps> = ({
  isOpen,
  onClose,
  product = null,
  currentLang,
}) => {
  const t = UI_TEXT[currentLang] || UI_TEXT.uz;
  const pdfRef = useRef<HTMLDivElement>(null);

  const getInitialPrice = (p?: Product | null) => {
    if (!p) return 932848000;
    const n = parsePriceNumber(p.price);
    return n > 0 ? n : 932848000;
  };

  const [price, setPrice] = useState<number>(() => getInitialPrice(product));
  const [term, setTerm] = useState<number>(36);
  const [prepayPct, setPrepayPct] = useState<number>(25);
  const [rate, setRate] = useState<number>(20);
  const [insRate, setInsRate] = useState<number>(0.7);
  const [isExporting, setIsExporting] = useState<boolean>(false);

  useEffect(() => {
    if (product) {
      setPrice(getInitialPrice(product));
    }
  }, [product]);

  if (!isOpen) return null;

  const productName = product
    ? (getLocalizedText(product, 'title', currentLang) || product.titleRu || product.titleUz || 'KAMAZ 54901-7004-CA 4x2')
    : 'KAMAZ 54901-7004-CA 4x2';

  const advance = Math.round(price * (prepayPct / 100));
  const loanAmount = price - advance;
  const monthlyRate = (rate / 100) / 12;

  const monthlyPayment = monthlyRate > 0 && term > 0
    ? loanAmount * (monthlyRate * Math.pow(1 + monthlyRate, term)) / (Math.pow(1 + monthlyRate, term) - 1)
    : loanAmount / (term || 1);

  const totalInterest = (monthlyPayment * term) - loanAmount;
  const totalIns = (price * (insRate / 100)) * (term / 12);
  const totalDeal = price + totalInterest;

  const schedule = [];
  let currentBalance = loanAmount;

  for (let i = 1; i <= term; i++) {
    const interest = currentBalance * monthlyRate;
    const principal = monthlyPayment - interest;
    currentBalance -= principal;

    schedule.push({
      month: i,
      year: Math.ceil(i / 12),
      remaining: Math.max(0, currentBalance),
      principal,
      interest,
      total: monthlyPayment,
    });
  }

  const format = (n: number) => Math.round(n).toLocaleString('ru-RU');

  const handleDownloadPDF = async () => {
    if (!pdfRef.current) return;
    setIsExporting(true);
    try {
      const canvas = await html2canvas(pdfRef.current, {
        scale: 2,
        useCORS: true,
        logging: false,
        backgroundColor: '#ffffff',
        windowWidth: 900,
        onclone: (clonedDoc) => {
          // Set clean printable container width and clean colors in cloned DOM
          const container = clonedDoc.querySelector('#pdf-export-container') as HTMLElement;
          if (container) {
            container.style.width = '820px';
            container.style.margin = '0 auto';
            container.style.padding = '24px';
            container.style.backgroundColor = '#ffffff';
            container.style.color = '#0f172a';
          }

          // Replace oklch in all <style> tags
          clonedDoc.querySelectorAll('style').forEach((style) => {
            if (style.textContent && style.textContent.includes('oklch')) {
              style.textContent = style.textContent.replace(/oklch\([^)]+\)/gi, (m) => oklchToRgb(m));
            }
          });

          // Sanitize inline/computed styles for all elements
          clonedDoc.querySelectorAll('*').forEach((node) => {
            const el = node as HTMLElement;
            if (!el.style) return;
            const style = window.getComputedStyle(el);

            const colorProps = [
              'color',
              'background-color',
              'border-color',
              'border-top-color',
              'border-bottom-color',
              'border-left-color',
              'border-right-color',
              'outline-color',
            ];
            colorProps.forEach((prop) => {
              const val = style.getPropertyValue(prop);
              if (val && val.includes('oklch')) {
                const fixed = val.replace(/oklch\([^)]+\)/gi, (m) => oklchToRgb(m));
                el.style.setProperty(prop, fixed, 'important');
              }
            });
          });
        },
      });

      const pdf = new jsPDF('p', 'mm', 'a4');
      const pdfWidth = 210;
      const pdfHeight = 297;
      const canvasWidth = canvas.width;
      const canvasHeight = canvas.height;

      const pageCanvasHeight = (canvasWidth * pdfHeight) / pdfWidth;

      if (canvasHeight <= pageCanvasHeight) {
        const imgData = canvas.toDataURL('image/png');
        const imgHeight = (canvasHeight * pdfWidth) / canvasWidth;
        pdf.addImage(imgData, 'PNG', 0, 0, pdfWidth, imgHeight);
      } else {
        let sourceY = 0;
        let pageIndex = 0;

        while (sourceY < canvasHeight) {
          const chunkHeight = Math.min(pageCanvasHeight, canvasHeight - sourceY);

          const pageCanvas = document.createElement('canvas');
          pageCanvas.width = canvasWidth;
          pageCanvas.height = chunkHeight;
          const ctx = pageCanvas.getContext('2d');
          if (ctx) {
            ctx.fillStyle = '#ffffff';
            ctx.fillRect(0, 0, canvasWidth, chunkHeight);
            ctx.drawImage(
              canvas,
              0, sourceY, canvasWidth, chunkHeight,
              0, 0, canvasWidth, chunkHeight
            );
          }

          const pageImgData = pageCanvas.toDataURL('image/png');
          const renderedImgHeight = (chunkHeight * pdfWidth) / canvasWidth;

          if (pageIndex > 0) {
            pdf.addPage();
          }
          pdf.addImage(pageImgData, 'PNG', 0, 0, pdfWidth, renderedImgHeight);

          sourceY += chunkHeight;
          pageIndex++;
        }
      }

      pdf.save(`Lizing_Taklifi_${productName.replace(/[^a-zA-Z0-9_]/g, '_')}.pdf`);
    } catch (err) {
      console.error('PDF generation error:', err);
    } finally {
      setIsExporting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-2 sm:p-4 bg-black/60 backdrop-blur-xs overflow-y-auto">
      {/* Modal Container */}
      <div className="relative w-full max-w-5xl my-8 bg-white dark:bg-slate-900 rounded-2xl shadow-2xl border border-slate-200 dark:border-slate-800 flex flex-col max-h-[92vh] overflow-hidden">
        
        {/* Top Control Bar */}
        <div className="p-4 bg-slate-100 dark:bg-slate-950 border-b border-slate-200 dark:border-slate-800 flex flex-wrap items-center justify-between gap-3 shrink-0">
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 flex-1 min-w-[280px]">
            <div>
              <label className="block text-[11px] font-medium text-slate-500 dark:text-slate-400 mb-1 truncate">
                {t.price}
              </label>
              <input
                type="number"
                value={price}
                onChange={(e) => setPrice(Math.max(0, Number(e.target.value)))}
                className="w-full px-3 py-1.5 bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-700 rounded-lg text-xs font-bold text-slate-900 dark:text-white"
              />
            </div>

            <div>
              <label className="block text-[11px] font-medium text-slate-500 dark:text-slate-400 mb-1 truncate">
                {t.term}
              </label>
              <input
                type="number"
                value={term}
                onChange={(e) => setTerm(Math.max(1, Number(e.target.value)))}
                className="w-full px-3 py-1.5 bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-700 rounded-lg text-xs font-bold text-slate-900 dark:text-white"
              />
            </div>

            <div>
              <label className="block text-[11px] font-medium text-slate-500 dark:text-slate-400 mb-1 truncate">
                {t.prepay}%
              </label>
              <input
                type="number"
                value={prepayPct}
                onChange={(e) => setPrepayPct(Math.max(0, Math.min(100, Number(e.target.value))))}
                className="w-full px-3 py-1.5 bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-700 rounded-lg text-xs font-bold text-slate-900 dark:text-white"
              />
            </div>

            <div>
              <label className="block text-[11px] font-medium text-slate-500 dark:text-slate-400 mb-1 truncate">
                {t.rate}
              </label>
              <input
                type="number"
                value={rate}
                onChange={(e) => setRate(Math.max(0, Number(e.target.value)))}
                className="w-full px-3 py-1.5 bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-700 rounded-lg text-xs font-bold text-slate-900 dark:text-white"
              />
            </div>
          </div>

          <button
            onClick={onClose}
            className="p-2 rounded-xl bg-slate-200 dark:bg-slate-800 hover:bg-slate-300 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200 transition-colors ml-auto"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Scrollable Printable PDF Sheet Content */}
        <div className="p-4 sm:p-8 overflow-y-auto flex-1 space-y-6 bg-white text-slate-900">
          <div ref={pdfRef} id="pdf-export-container" className="p-4 sm:p-6 bg-white space-y-6 text-slate-900 font-sans">
            
            {/* Title & Subtitle */}
            <div className="text-center space-y-1 pb-2 border-b-2 border-slate-800">
              <h2 className="text-2xl sm:text-3xl font-black uppercase tracking-tight text-slate-900">
                {t.title}
              </h2>
              <p className="text-xs text-slate-700 font-medium">
                {t.subtitle}
              </p>
            </div>

            {/* Summary Table 1 */}
            <div className="overflow-x-auto border border-slate-800">
              <table className="w-full text-xs border-collapse">
                <tbody>
                  <tr className="border-b border-slate-800">
                    <td className="p-2.5 font-bold bg-[#1e293b] text-white w-1/2 border-r border-slate-800">
                      {t.objName}
                    </td>
                    <td className="p-2.5 font-black text-center bg-[#f58220] text-white w-1/2">
                      {productName}
                    </td>
                  </tr>

                  <tr className="border-b border-slate-800">
                    <td className="p-2.5 font-bold bg-[#1e293b] text-white border-r border-slate-800">
                      {t.price}
                    </td>
                    <td className="p-2.5 font-black text-center bg-[#f58220] text-white">
                      {format(price)}
                    </td>
                  </tr>

                  <tr className="border-b border-slate-800">
                    <td className="p-2.5 font-bold bg-[#1e293b] text-white border-r border-slate-800">
                      {t.term}
                    </td>
                    <td className="p-2.5 font-black text-center bg-[#f58220] text-white">
                      {term}
                    </td>
                  </tr>

                  <tr className="border-b border-slate-800">
                    <td className="p-2.5 font-bold bg-[#1e293b] text-white border-r border-slate-800">
                      {t.prepay} ({prepayPct}%)
                    </td>
                    <td className="p-2.5 font-black text-center bg-[#f58220] text-white">
                      {format(advance)}
                    </td>
                  </tr>

                  <tr className="border-b border-slate-800">
                    <td className="p-2.5 font-bold bg-[#1e293b] text-white border-r border-slate-800">
                      {t.rate}
                    </td>
                    <td className="p-2.5 font-black text-center bg-[#f58220] text-white">
                      {rate}%
                    </td>
                  </tr>

                  <tr>
                    <td className="p-2.5 font-bold bg-[#1e293b] text-white border-r border-slate-800">
                      {t.ins}
                    </td>
                    <td className="p-2.5 font-black text-center bg-[#f58220] text-white">
                      {insRate}%
                    </td>
                  </tr>
                </tbody>
              </table>
            </div>

            {/* Orange Banner */}
            <div className="w-full py-2.5 bg-[#f58220] text-white font-black text-center text-sm uppercase tracking-wider">
              {t.banner}
            </div>

            {/* Summary Table 2 */}
            <div className="overflow-x-auto">
              <table className="w-full sm:w-2/3 border-collapse border border-slate-800 text-xs">
                <tbody>
                  <tr className="border-b border-slate-800 font-bold">
                    <td className="p-2.5 border-r border-slate-800">{t.summaryTotal}</td>
                    <td className="p-2.5 text-right font-black">{format(totalDeal)}</td>
                  </tr>
                  <tr className="border-b border-slate-800">
                    <td className="p-2 border-r border-slate-800">{t.summary1}</td>
                    <td className="p-2 text-right font-bold">{format(price)}</td>
                  </tr>
                  <tr className="border-b border-slate-800">
                    <td className="p-2 border-r border-slate-800">{t.summary2}</td>
                    <td className="p-2 text-right font-bold">{format(totalInterest)}</td>
                  </tr>
                  <tr className="border-b border-slate-800">
                    <td className="p-2 border-r border-slate-800">{t.summary3}</td>
                    <td className="p-2 text-right font-bold">{format(totalIns)}</td>
                  </tr>
                  <tr className="border-b border-slate-800">
                    <td className="p-2 border-r border-slate-800">{t.summary4}</td>
                    <td className="p-2 text-right font-bold text-[#f58220]">0%</td>
                  </tr>
                  <tr>
                    <td className="p-2 border-r border-slate-800">{t.summary5}</td>
                    <td className="p-2 text-right font-semibold text-[11px] underline">{t.inPrice}</td>
                  </tr>
                </tbody>
              </table>
            </div>

            {/* Schedule Header */}
            <div className="text-center pt-2">
              <h3 className="text-base font-bold text-slate-900 uppercase">
                {t.scheduleTitle}
              </h3>
            </div>

            {/* Amortization Schedule Table */}
            <div className="overflow-x-auto border border-slate-800">
              <table className="w-full text-xs border-collapse">
                <thead>
                  <tr style={{ backgroundColor: '#1e293b', color: '#ffffff' }} className="text-center font-bold border-b border-slate-800">
                    <th style={{ backgroundColor: '#1e293b', color: '#ffffff', borderColor: '#334155' }} className="p-2 border-r w-12">{t.tableMonth}</th>
                    <th style={{ backgroundColor: '#1e293b', color: '#ffffff', borderColor: '#334155' }} className="p-2 border-r w-16">{t.tableYear}</th>
                    <th style={{ backgroundColor: '#1e293b', color: '#ffffff', borderColor: '#334155' }} className="p-2 border-r">{t.tableRem}</th>
                    <th style={{ backgroundColor: '#1e293b', color: '#ffffff', borderColor: '#334155' }} className="p-2 border-r">{t.tablePrincipal}</th>
                    <th style={{ backgroundColor: '#1e293b', color: '#ffffff', borderColor: '#334155' }} className="p-2 border-r">{t.tableInt}</th>
                    <th style={{ backgroundColor: '#f58220', color: '#ffffff' }} className="p-2 w-28">{t.tableTotal}</th>
                  </tr>
                </thead>
                <tbody>
                  {/* Down payment row */}
                  <tr style={{ backgroundColor: '#f1f5f9', color: '#0f172a' }} className="border-b-2 border-slate-800 font-bold">
                    <td colSpan={5} style={{ backgroundColor: '#f1f5f9', color: '#0f172a', borderColor: '#1e293b' }} className="p-2 text-left border-r pl-4">
                      {t.prepay}
                    </td>
                    <td style={{ backgroundColor: '#f1f5f9', color: '#0f172a' }} className="p-2 text-right font-black">
                      {format(advance)}
                    </td>
                  </tr>

                  {schedule.map((row) => {
                    const isMiddleOfMonthOfYear = row.month % 12 === 6 || (term < 6 && row.month === Math.ceil(term / 2));
                    const isYearEnd = row.month % 12 === 0;

                    return (
                      <tr
                        key={row.month}
                        style={{ backgroundColor: '#ffffff', color: '#0f172a' }}
                        className={`hover:bg-slate-50 ${isYearEnd ? 'border-b-2 border-slate-900' : 'border-b border-slate-300'}`}
                      >
                        <td style={{ color: '#0f172a', borderColor: '#1e293b' }} className="p-1.5 text-center border-r font-medium">
                          {row.month}
                        </td>

                        <td style={{ color: '#0f172a', borderColor: '#1e293b' }} className="p-1 text-center border-r font-bold text-[11px] select-none">
                          {isMiddleOfMonthOfYear ? (
                            <span className="font-bold text-[11px] text-slate-900 whitespace-nowrap">
                              {row.year}-{currentLang === 'uz' ? 'yil' : (currentLang === 'ru' ? 'год' : 'yr')}
                            </span>
                          ) : null}
                        </td>

                        <td style={{ color: '#0f172a', borderColor: '#1e293b' }} className="p-1.5 text-right border-r font-mono">
                          {format(row.remaining)}
                        </td>

                        <td style={{ color: '#0f172a', borderColor: '#1e293b' }} className="p-1.5 text-right border-r font-mono">
                          {format(row.principal)}
                        </td>

                        <td style={{ color: '#0f172a', borderColor: '#1e293b' }} className="p-1.5 text-right border-r font-mono">
                          {format(row.interest)}
                        </td>

                        <td style={{ color: '#0f172a', borderColor: '#1e293b' }} className="p-1.5 text-right font-bold font-mono">
                          {format(row.total)}
                        </td>
                      </tr>
                    );
                  })}

                  {/* Total Row */}
                  <tr style={{ backgroundColor: '#1e293b', color: '#ffffff' }} className="font-bold text-right border-t-2 border-slate-900">
                    <td colSpan={2} style={{ backgroundColor: '#1e293b', color: '#ffffff', borderColor: '#334155' }} className="p-2 border-r"></td>
                    <td style={{ backgroundColor: '#1e293b', color: '#ffffff', borderColor: '#334155' }} className="p-2 text-center border-r font-black">{t.total}</td>
                    <td style={{ backgroundColor: '#1e293b', color: '#ffffff', borderColor: '#334155' }} className="p-2 border-r font-mono">{format(loanAmount)}</td>
                    <td style={{ backgroundColor: '#1e293b', color: '#ffffff', borderColor: '#334155' }} className="p-2 border-r font-mono">{format(totalInterest)}</td>
                    <td style={{ backgroundColor: '#f58220', color: '#ffffff' }} className="p-2 font-mono font-black">{format(monthlyPayment * term)}</td>
                  </tr>
                </tbody>
              </table>
            </div>

          </div>
        </div>

        {/* Footer Action Bar */}
        <div className="p-4 bg-slate-100 dark:bg-slate-950 border-t border-slate-200 dark:border-slate-800 flex items-center justify-end shrink-0">
          <button
            onClick={handleDownloadPDF}
            disabled={isExporting}
            className="px-6 py-2.5 rounded-xl bg-[#f58220] hover:bg-[#e07318] text-white font-bold text-xs uppercase tracking-wider flex items-center gap-2 shadow-md transition-colors disabled:opacity-50"
          >
            <Download className="w-4 h-4" />
            <span>{isExporting ? 'Creating PDF...' : t.download}</span>
          </button>
        </div>

      </div>
    </div>
  );
};
