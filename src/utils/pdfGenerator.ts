import { jsPDF } from 'jspdf';
import html2canvas from 'html2canvas';
import { Product, Language, LeasingParams, PaymentScheduleItem } from '../types';
import { getLocalizedText, getGroupedSpecs, formatPrice, getImageUrl } from '../services/api';

/**
 * Convert Blob to Base64 Data URL
 */
function blobToDataUrl(blob: Blob): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onloadend = () => resolve(reader.result as string);
    reader.onerror = reject;
    reader.readAsDataURL(blob);
  });
}

/**
 * Fetch image and convert to base64 data URL for html2canvas embedding
 */
async function fetchImageAsDataUrl(url: string): Promise<string | null> {
  if (!url) return null;
  const fullUrl = getImageUrl(url);

  // 1. Try direct CORS fetch
  try {
    const res = await fetch(fullUrl, { mode: 'cors' });
    if (res.ok) {
      const blob = await res.blob();
      const dataUrl = await blobToDataUrl(blob);
      if (dataUrl && dataUrl.startsWith('data:image')) {
        return dataUrl;
      }
    }
  } catch (e) {
    console.warn('Direct image fetch failed, trying image proxy:', e);
  }

  // 2. Try proxy via wsrv.nl (adds Access-Control-Allow-Origin: *)
  try {
    const proxyUrl = `https://images.weserv.nl/?url=${encodeURIComponent(fullUrl)}`;
    const res = await fetch(proxyUrl, { mode: 'cors' });
    if (res.ok) {
      const blob = await res.blob();
      const dataUrl = await blobToDataUrl(blob);
      if (dataUrl && dataUrl.startsWith('data:image')) {
        return dataUrl;
      }
    }
  } catch (e) {
    console.warn('Proxy fetch failed:', e);
  }

  // 3. Try HTMLImageElement drawing onto Canvas via CORS proxy
  try {
    const proxyUrl = `https://images.weserv.nl/?url=${encodeURIComponent(fullUrl)}`;
    const dataUrl = await new Promise<string>((resolve, reject) => {
      const img = new Image();
      img.crossOrigin = 'anonymous';
      img.onload = () => {
        try {
          const canvas = document.createElement('canvas');
          canvas.width = img.naturalWidth || img.width || 300;
          canvas.height = img.naturalHeight || img.height || 200;
          const ctx = canvas.getContext('2d');
          if (ctx) {
            ctx.drawImage(img, 0, 0);
            resolve(canvas.toDataURL('image/png'));
            return;
          }
        } catch (err) {
          reject(err);
        }
        reject(new Error('Canvas ctx failed'));
      };
      img.onerror = reject;
      img.src = proxyUrl;
    });
    if (dataUrl && dataUrl.startsWith('data:image')) {
      return dataUrl;
    }
  } catch (e) {
    console.warn('Canvas render failed:', e);
  }

  // 4. Fallback: Unsplash truck image
  try {
    const fallbackUrl = 'https://images.unsplash.com/photo-1601584115197-04ecc0da31d7?auto=format&fit=crop&w=800&q=80';
    const res = await fetch(fallbackUrl, { mode: 'cors' });
    if (res.ok) {
      const blob = await res.blob();
      return await blobToDataUrl(blob);
    }
  } catch (e) {
    console.warn('Fallback image fetch failed:', e);
  }

  return null;
}

/**
 * Helper to render an HTML string into an A4 PDF document using html2canvas & jsPDF
 * with clean top, bottom, and side page margins for multi-page documents.
 */
async function exportHtmlToPdf(htmlContent: string, fileName: string): Promise<void> {
  const container = document.createElement('div');
  container.style.position = 'fixed';
  container.style.left = '-9999px';
  container.style.top = '0';
  container.style.width = '800px';
  container.style.padding = '24px';
  container.style.backgroundColor = '#ffffff';
  container.style.color = '#0f172a';
  container.style.fontFamily = 'Arial, "Segoe UI", Roboto, "Helvetica Neue", sans-serif';
  container.style.fontSize = '13px';
  container.style.lineHeight = '1.5';
  container.style.boxSizing = 'border-box';
  container.innerHTML = htmlContent;

  document.body.appendChild(container);

  try {
    // Wait for all images inside container to be fully loaded
    const imgs = Array.from(container.querySelectorAll('img'));
    await Promise.all(
      imgs.map(
        (img) =>
          new Promise((resolve) => {
            if (img.complete) resolve(true);
            else {
              img.onload = () => resolve(true);
              img.onerror = () => resolve(true);
            }
          })
      )
    );

    const fullCanvas = await html2canvas(container, {
      scale: 2,
      useCORS: true,
      allowTaint: true,
      logging: false,
      backgroundColor: '#ffffff',
    });

    const pdf = new jsPDF('p', 'mm', 'a4');

    const pdfPageWidth = 210; // mm (A4 width)
    const pdfPageHeight = 297; // mm (A4 height)

    // Page margins for clean spacing on all pages (including page 2+)
    const marginTop = 14; // mm
    const marginBottom = 14; // mm
    const marginLeft = 12; // mm
    const printableWidth = pdfPageWidth - marginLeft * 2; // 186 mm
    const printableHeight = pdfPageHeight - marginTop - marginBottom; // 269 mm

    // Ratio to convert canvas pixels to printable mm
    const pxToMm = printableWidth / fullCanvas.width;

    // Height of one page slice in canvas pixels
    const sliceHeightPx = printableHeight / pxToMm;

    let currentYPx = 0;
    let pageIndex = 0;

    while (currentYPx < fullCanvas.height) {
      if (pageIndex > 0) {
        pdf.addPage();
      }

      // Height of current slice in canvas pixels
      const currentSliceHeightPx = Math.min(sliceHeightPx, fullCanvas.height - currentYPx);
      const currentSliceHeightMm = currentSliceHeightPx * pxToMm;

      // Slice the canvas for this page
      const sliceCanvas = document.createElement('canvas');
      sliceCanvas.width = fullCanvas.width;
      sliceCanvas.height = currentSliceHeightPx;

      const sliceCtx = sliceCanvas.getContext('2d');
      if (sliceCtx) {
        sliceCtx.fillStyle = '#ffffff';
        sliceCtx.fillRect(0, 0, sliceCanvas.width, sliceCanvas.height);
        sliceCtx.drawImage(
          fullCanvas,
          0,
          currentYPx,
          fullCanvas.width,
          currentSliceHeightPx,
          0,
          0,
          fullCanvas.width,
          currentSliceHeightPx
        );

        const sliceImgData = sliceCanvas.toDataURL('image/jpeg', 0.95);
        pdf.addImage(
          sliceImgData,
          'JPEG',
          marginLeft,
          marginTop, // Adds top margin on every page!
          printableWidth,
          currentSliceHeightMm
        );
      }

      currentYPx += sliceHeightPx;
      pageIndex++;
    }

    pdf.save(fileName);
  } catch (err) {
    console.error('PDF export error:', err);
  } finally {
    if (document.body.contains(container)) {
      document.body.removeChild(container);
    }
  }
}

export async function generateProductPdf(product: Product, lang: Language): Promise<void> {
  const title = getLocalizedText(product, 'title', lang) || product.titleRu || product.titleUz || 'Product';
  const categoryName = product.category ? getLocalizedText(product.category, 'title', lang) : '';
  const priceStr = formatPrice(product.price, lang);
  const brandName = product.brand?.name || 'UzAuto TRAILER';

  // Load product image as data URL for smooth CORS-safe rendering in PDF
  const imageDataUrl = product.image ? await fetchImageAsDataUrl(product.image) : null;

  const t = {
    headerSub: lang === 'uz' ? 'Texnik tavsif' : (lang === 'en' ? 'Technical Specification' : 'Техническое описание'),
    category: lang === 'uz' ? 'Kategoriya' : (lang === 'en' ? 'Category' : 'Категория'),
    brand: lang === 'uz' ? 'Brend' : (lang === 'en' ? 'Brand' : 'Бренд'),
    price: lang === 'uz' ? 'Narxi' : (lang === 'en' ? 'Price' : 'Цена'),
    specsHeading: lang === 'uz' ? 'Texnik koʻrsatkichlar' : (lang === 'en' ? 'Technical Specifications' : 'Технические характеристики'),
    footer: `UzAuto TRAILER • Call-center: +998 71 202 32 23 • https://uzautotrailer.uz`,
  };

  const grouped = getGroupedSpecs(product, lang);

  let specsTableHtml = '';
  grouped.forEach((group) => {
    const sectionTitle = getLocalizedText(group.section, 'title', lang) || group.section.titleRu || group.section.titleUz || '';
    
    specsTableHtml += `
      <div style="margin-bottom: 20px; page-break-inside: avoid; break-inside: avoid;">
        <div style="background-color: #f1f5f9; padding: 8px 12px; border-left: 4px solid #005AA9; font-weight: 700; font-size: 14px; color: #1e293b; border-radius: 4px; margin-bottom: 8px;">
          ${escapeHtml(sectionTitle)}
        </div>
        <table style="width: 100%; border-collapse: collapse; font-size: 12px;">
    `;

    group.specs.forEach((spec, idx) => {
      const key = getLocalizedText(spec, 'key', lang);
      const val = getLocalizedText(spec, 'val', lang);
      const bg = idx % 2 === 1 ? '#f8fafc' : '#ffffff';

      specsTableHtml += `
        <tr style="background-color: ${bg}; border-bottom: 1px solid #e2e8f0;">
          <td style="padding: 6px 12px; width: 45%; color: #475569; font-weight: 500; vertical-align: top;">${escapeHtml(key)}</td>
          <td style="padding: 6px 12px; width: 55%; color: #0f172a; font-weight: 700; vertical-align: top;">${escapeHtml(val)}</td>
        </tr>
      `;
    });

    specsTableHtml += `
        </table>
      </div>
    `;
  });

  const htmlContent = `
    <div style="width: 100%; box-sizing: border-box;">
      <!-- Header Banner -->
      <div style="background: linear-gradient(135deg, #005AA9 0%, #003B70 100%); padding: 20px 24px; border-radius: 12px; color: #ffffff; display: flex; justify-content: space-between; align-items: center; margin-bottom: 24px;">
        <div>
          <div style="font-size: 22px; font-weight: 900; letter-spacing: 0.5px;">UzAuto TRAILER</div>
          <div style="font-size: 13px; opacity: 0.9; margin-top: 2px;">${escapeHtml(t.headerSub)}</div>
        </div>
        <div style="text-align: right; font-size: 11px; opacity: 0.85;">
          ${new Date().toLocaleDateString()}
        </div>
      </div>

      <!-- Product Header Info with Image -->
      <div style="border-bottom: 2px solid #e2e8f0; padding-bottom: 20px; margin-bottom: 24px;">
        <table style="width: 100%; border-collapse: collapse;">
          <tr>
            <td style="vertical-align: top; padding-right: 16px;">
              <h1 style="margin: 0 0 14px 0; font-size: 20px; font-weight: 800; color: #0f172a; line-height: 1.3;">
                ${escapeHtml(title)}
              </h1>
              <div style="font-size: 13px; color: #334155; line-height: 1.8;">
                ${categoryName ? `<div><strong>${escapeHtml(t.category)}:</strong> ${escapeHtml(categoryName)}</div>` : ''}
                <div><strong>${escapeHtml(t.brand)}:</strong> ${escapeHtml(brandName)}</div>
                <div style="color: #005AA9; font-weight: 800; font-size: 15px; margin-top: 6px;">
                  <strong>${escapeHtml(t.price)}:</strong> ${escapeHtml(priceStr)}
                </div>
              </div>
            </td>
            ${imageDataUrl ? `
              <td style="width: 220px; vertical-align: top; text-align: right;">
                <div style="width: 220px; height: 150px; border-radius: 10px; border: 1px solid #cbd5e1; background-color: #f8fafc; display: flex; align-items: center; justify-content: center; overflow: hidden; padding: 6px; box-sizing: border-box;">
                  <img src="${imageDataUrl}" alt="${escapeHtml(title)}" style="max-width: 100%; max-height: 100%; object-fit: contain; border-radius: 6px;" />
                </div>
              </td>
            ` : ''}
          </tr>
        </table>
      </div>

      <!-- Specifications Section -->
      <h2 style="font-size: 16px; font-weight: 800; color: #0f172a; margin: 0 0 16px 0; border-bottom: 2px solid #005AA9; display: inline-block; padding-bottom: 4px;">
        ${escapeHtml(t.specsHeading)}
      </h2>

      ${specsTableHtml}

      <!-- Footer -->
      <div style="margin-top: 32px; padding-top: 16px; border-top: 1px solid #cbd5e1; text-align: center; font-size: 11px; color: #64748b; font-weight: 500;">
        ${escapeHtml(t.footer)}
      </div>
    </div>
  `;

  const fileName = `${product.slug || 'product'}-specification.pdf`;
  await exportHtmlToPdf(htmlContent, fileName);
}

export async function generateLeasingPdf(
  product: Product | null,
  params: LeasingParams,
  schedule: PaymentScheduleItem[],
  summary: {
    price: number;
    downPayment: number;
    leasingAmount: number;
    monthlyPayment: number;
    totalInterest: number;
    totalInsurance: number;
    totalCost: number;
  },
  lang: Language
): Promise<void> {
  const productTitle = product ? (getLocalizedText(product, 'title', lang) || product.titleRu || product.titleUz) : (lang === 'uz' ? 'Lizing Predmeti' : (lang === 'en' ? 'Leasing Object' : 'Предмет лизинга'));
  const imageDataUrl = product?.image ? await fetchImageAsDataUrl(product.image) : null;

  const t = {
    headerTitle: 'UzAuto TRAILER',
    headerSub: lang === 'uz' ? 'Lizing Kalkulyatsiyasi va Toʻlov Jadvali' : (lang === 'en' ? 'Leasing Calculation & Schedule' : 'Расчет лизинга и график платежей'),
    productLabel: lang === 'uz' ? 'Texnika' : (lang === 'en' ? 'Equipment' : 'Техника'),
    priceLabel: lang === 'uz' ? 'Mahsulot narxi' : (lang === 'en' ? 'Price' : 'Стоимость'),
    downPaymentLabel: lang === 'uz' ? 'Avans toʻlovi' : (lang === 'en' ? 'Down Payment' : 'Аванс'),
    leasingAmountLabel: lang === 'uz' ? 'Lizing summasi' : (lang === 'en' ? 'Leasing Amount' : 'Сумма лизинга'),
    termLabel: lang === 'uz' ? 'Lizing muddati' : (lang === 'en' ? 'Term' : 'Срок лизинга'),
    rateLabel: lang === 'uz' ? 'Yillik foiz' : (lang === 'en' ? 'Annual Rate' : 'Годовая ставка'),
    monthlyPaymentLabel: lang === 'uz' ? 'Oylik toʻlov' : (lang === 'en' ? 'Monthly Payment' : 'Ежемесячный платеж'),
    totalInterestLabel: lang === 'uz' ? 'Jami foiz' : (lang === 'en' ? 'Total Interest' : 'Всего проценты'),
    totalInsuranceLabel: lang === 'uz' ? 'Sugʻurta' : (lang === 'en' ? 'Insurance' : 'Страховка'),
    totalCostLabel: lang === 'uz' ? 'JAMI TOʻLOV' : (lang === 'en' ? 'TOTAL COST' : 'ИТОГО К УПЛАТЕ'),
    scheduleHeading: lang === 'uz' ? 'Toʻlovlar jadvali (Annuitet)' : (lang === 'en' ? 'Payment Schedule (Annuity)' : 'График платежей (Аннуитет)'),
    monthCol: lang === 'uz' ? 'Oy' : (lang === 'en' ? 'Month' : 'Мес'),
    startBalCol: lang === 'uz' ? 'Qoldiq' : (lang === 'en' ? 'Balance' : 'Остаток'),
    principalCol: lang === 'uz' ? 'Asosiy qarz' : (lang === 'en' ? 'Principal' : 'Осн. долг'),
    interestCol: lang === 'uz' ? 'Foiz' : (lang === 'en' ? 'Interest' : 'Процент'),
    insuranceCol: lang === 'uz' ? 'Sugʻurta' : (lang === 'en' ? 'Insurance' : 'Страховка'),
    totalMonthlyCol: lang === 'uz' ? 'Oylik toʻlov' : (lang === 'en' ? 'Total Payment' : 'Платеж'),
    footer: `UzAuto TRAILER • Call-center: +998 71 202 32 23 • https://uzautotrailer.uz`,
  };

  const fmt = (n: number) => new Intl.NumberFormat('ru-RU', { maximumFractionDigits: 0 }).format(Math.round(n)) + ' UZS';

  let rowsHtml = '';
  schedule.forEach((row, idx) => {
    const bg = idx % 2 === 1 ? '#f8fafc' : '#ffffff';
    rowsHtml += `
      <tr style="background-color: ${bg}; border-bottom: 1px solid #e2e8f0; font-size: 11px;">
        <td style="padding: 6px; text-align: center; font-weight: 700; color: #1e293b;">${row.month}</td>
        <td style="padding: 6px; text-align: right; color: #475569;">${fmt(row.startingBalance)}</td>
        <td style="padding: 6px; text-align: right; color: #475569;">${fmt(row.principalPayment)}</td>
        <td style="padding: 6px; text-align: right; color: #475569;">${fmt(row.interestPayment)}</td>
        <td style="padding: 6px; text-align: right; color: #475569;">${fmt(row.insurancePayment)}</td>
        <td style="padding: 6px; text-align: right; font-weight: 800; color: #059669;">${fmt(row.totalMonthlyPayment)}</td>
      </tr>
    `;
  });

  const htmlContent = `
    <div style="width: 100%; box-sizing: border-box;">
      <!-- Header Banner -->
      <div style="background: linear-gradient(135deg, #059669 0%, #047857 100%); padding: 20px 24px; border-radius: 12px; color: #ffffff; display: flex; justify-content: space-between; align-items: center; margin-bottom: 20px;">
        <div>
          <div style="font-size: 22px; font-weight: 900; letter-spacing: 0.5px;">UzAuto TRAILER</div>
          <div style="font-size: 13px; opacity: 0.9; margin-top: 2px;">${escapeHtml(t.headerSub)}</div>
        </div>
        <div style="text-align: right; font-size: 11px; opacity: 0.85;">
          ${new Date().toLocaleDateString()}
        </div>
      </div>

      <table style="width: 100%; border-collapse: collapse; margin-bottom: 20px;">
        <tr>
          <td style="vertical-align: middle;">
            <div style="font-size: 15px; font-weight: 800; color: #0f172a;">
              ${escapeHtml(t.productLabel)}: ${escapeHtml(productTitle)}
            </div>
          </td>
          ${imageDataUrl ? `
            <td style="width: 140px; text-align: right; vertical-align: middle;">
              <div style="width: 140px; height: 90px; border-radius: 8px; border: 1px solid #cbd5e1; background-color: #f8fafc; display: flex; align-items: center; justify-content: center; overflow: hidden; padding: 4px; box-sizing: border-box;">
                <img src="${imageDataUrl}" alt="${escapeHtml(productTitle)}" style="max-width: 100%; max-height: 100%; object-fit: contain;" />
              </div>
            </td>
          ` : ''}
        </tr>
      </table>

      <!-- Calculation Summary Box -->
      <div style="background-color: #f8fafc; border: 1px solid #cbd5e1; border-radius: 12px; padding: 16px; margin-bottom: 24px;">
        <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 12px; font-size: 12px;">
          <div>
            <div style="margin-bottom: 6px;"><strong>${escapeHtml(t.priceLabel)}:</strong> ${escapeHtml(formatPrice(summary.price, lang))}</div>
            <div style="margin-bottom: 6px;"><strong>${escapeHtml(t.downPaymentLabel)} (${params.downPaymentPercent}%):</strong> ${escapeHtml(formatPrice(summary.downPayment, lang))}</div>
            <div style="margin-bottom: 6px;"><strong>${escapeHtml(t.leasingAmountLabel)}:</strong> ${escapeHtml(formatPrice(summary.leasingAmount, lang))}</div>
            <div style="margin-bottom: 6px;"><strong>${escapeHtml(t.termLabel)}:</strong> ${params.termMonths} ${lang === 'uz' ? 'oy' : 'мес'}</div>
            <div><strong>${escapeHtml(t.rateLabel)}:</strong> ${params.interestRateAnnual}%</div>
          </div>
          <div>
            <div style="margin-bottom: 6px;"><strong>${escapeHtml(t.monthlyPaymentLabel)}:</strong> ${escapeHtml(formatPrice(summary.monthlyPayment, lang))}</div>
            <div style="margin-bottom: 6px;"><strong>${escapeHtml(t.totalInterestLabel)}:</strong> ${escapeHtml(formatPrice(summary.totalInterest, lang))}</div>
            <div style="margin-bottom: 6px;"><strong>${escapeHtml(t.totalInsuranceLabel)} (${params.insuranceRateAnnual}%):</strong> ${escapeHtml(formatPrice(summary.totalInsurance, lang))}</div>
            <div style="margin-top: 10px; font-size: 14px; font-weight: 900; color: #059669;">
              ${escapeHtml(t.totalCostLabel)}: ${escapeHtml(formatPrice(summary.totalCost, lang))}
            </div>
          </div>
        </div>
      </div>

      <!-- Schedule Table -->
      <h3 style="font-size: 15px; font-weight: 800; color: #0f172a; margin: 0 0 12px 0;">
        ${escapeHtml(t.scheduleHeading)}
      </h3>

      <table style="width: 100%; border-collapse: collapse; margin-bottom: 24px;">
        <thead>
          <tr style="background-color: #1e293b; color: #ffffff; font-size: 11px; text-align: left;">
            <th style="padding: 8px 6px; text-align: center; border-top-left-radius: 6px;">${escapeHtml(t.monthCol)}</th>
            <th style="padding: 8px 6px; text-align: right;">${escapeHtml(t.startBalCol)}</th>
            <th style="padding: 8px 6px; text-align: right;">${escapeHtml(t.principalCol)}</th>
            <th style="padding: 8px 6px; text-align: right;">${escapeHtml(t.interestCol)}</th>
            <th style="padding: 8px 6px; text-align: right;">${escapeHtml(t.insuranceCol)}</th>
            <th style="padding: 8px 6px; text-align: right; border-top-right-radius: 6px;">${escapeHtml(t.totalMonthlyCol)}</th>
          </tr>
        </thead>
        <tbody>
          ${rowsHtml}
        </tbody>
      </table>

      <!-- Footer -->
      <div style="margin-top: 32px; padding-top: 16px; border-top: 1px solid #cbd5e1; text-align: center; font-size: 11px; color: #64748b; font-weight: 500;">
        ${escapeHtml(t.footer)}
      </div>
    </div>
  `;

  await exportHtmlToPdf(htmlContent, 'leasing-schedule.pdf');
}

function escapeHtml(text: string): string {
  if (!text) return '';
  return text
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#039;');
}
