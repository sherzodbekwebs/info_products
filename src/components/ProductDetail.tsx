import React, { useState } from 'react';
import { Product, Language } from '../types';
import { getLocalizedText, getImageUrl, formatPrice } from '../services/api';
import { extractWheelFormula } from '../utils/transliterate';
import { SpecificationCards } from './SpecificationCards';
import { SpecificationSections } from './SpecificationSections';
import { LeasingCalculatorModal } from './LeasingCalculatorModal';
import { generateProductPdf } from '../utils/pdfGenerator';
import { ArrowLeft, FileText, Calculator, Phone, CheckCircle, Share2, Eye } from 'lucide-react';

interface ProductDetailProps {
  product: Product;
  currentLang: Language;
  onBackToCatalog: () => void;
  productsList?: Product[];
}

export const ProductDetail: React.FC<ProductDetailProps> = ({
  product,
  currentLang,
  onBackToCatalog,
  productsList = [],
}) => {
  const [activeImageIndex, setActiveImageIndex] = useState<number>(0);
  const [showCalc, setShowCalc] = useState<boolean>(false);

  const title = getLocalizedText(product, 'title', currentLang) || product.titleRu || 'Equipment';
  const description = getLocalizedText(product, 'content', currentLang) || product.contentRu || '';
  const categoryName = product.category ? getLocalizedText(product.category, 'title', currentLang) : '';
  const priceFormatted = formatPrice(product.price, currentLang);
  const brandName = product.brand?.name || 'UzAuto TRAILER';
  const wheelFormula = extractWheelFormula(product);

  // Gallery array setup
  const gallery = [
    getImageUrl(product.image),
    ...(product.gallery || []).map((img) => getImageUrl(img)),
  ].filter(Boolean);

  const activeImage = gallery[activeImageIndex] || gallery[0];

  const handlePdfClick = () => {
    generateProductPdf(product, currentLang);
  };

  const t = {
    back: currentLang === 'uz' ? 'Katalogga qaytish' : (currentLang === 'en' ? 'Back to Catalog' : 'Назад в каталог'),
    pdfBtn: currentLang === 'uz' ? 'Texnik tavsif (PDF)' : (currentLang === 'en' ? 'Technical Specification (PDF)' : 'Техническое описание (PDF)'),
    leasingBtn: currentLang === 'uz' ? 'Lizing kalkulyatori' : (currentLang === 'en' ? 'Leasing Calculator' : 'Калькулятор лизинга'),
    inStock: currentLang === 'uz' ? 'Mavjud (Omborda)' : (currentLang === 'en' ? 'In Stock' : 'В наличии'),
    category: currentLang === 'uz' ? 'Kategoriya' : (currentLang === 'en' ? 'Category' : 'Категория'),
    wheelFormula: currentLang === 'uz' ? 'Gʻildirak formulasi' : (currentLang === 'en' ? 'Wheel Formula' : 'Колесная формула'),
    brand: currentLang === 'uz' ? 'Brend' : (currentLang === 'en' ? 'Brand' : 'Бренд'),
    contactUs: currentLang === 'uz' ? 'Bogʻlanish' : (currentLang === 'en' ? 'Contact Us' : 'Связаться'),
  };

  return (
    <div className="w-full px-4 sm:px-6 lg:px-8 py-8 space-y-10">
      
      {/* Top Back Navigation */}
      <div>
        <button
          onClick={onBackToCatalog}
          className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 font-semibold text-xs hover:bg-slate-200 dark:hover:bg-slate-700 transition-colors"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>{t.back}</span>
        </button>
      </div>

      {/* Main Hero Grid: Gallery vs Info */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        
        {/* Left Column: Gallery & Images */}
        <div className="lg:col-span-6 space-y-4">
          <div className="relative w-full h-80 sm:h-96 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl p-6 flex items-center justify-center overflow-hidden shadow-sm">
            {categoryName && (
              <span className="absolute top-4 left-4 px-3 py-1 text-xs font-bold bg-slate-100 dark:bg-slate-800 text-slate-800 dark:text-slate-200 rounded-lg">
                {categoryName}
              </span>
            )}

            {wheelFormula && (
              <span className="absolute top-4 right-4 px-3 py-1 text-xs font-extrabold uppercase bg-blue-600 text-white rounded-lg">
                {wheelFormula}
              </span>
            )}

            <img
              src={activeImage}
              alt={title}
              referrerPolicy="no-referrer"
              className="w-full h-full object-contain transition-all duration-300"
              onError={(e) => {
                (e.target as HTMLImageElement).src =
                  'https://images.unsplash.com/photo-1601584115197-04ecc0da31d7?auto=format&fit=crop&w=800&q=80';
              }}
            />
          </div>

          {/* Thumbnails if gallery exists */}
          {gallery.length > 1 && (
            <div className="flex items-center gap-3 overflow-x-auto pb-2">
              {gallery.map((img, idx) => (
                <button
                  key={idx}
                  onClick={() => setActiveImageIndex(idx)}
                  className={`w-20 h-20 rounded-xl bg-white dark:bg-slate-900 border-2 p-1 overflow-hidden shrink-0 transition-all ${
                    activeImageIndex === idx
                      ? 'border-blue-600 scale-105 shadow-md'
                      : 'border-slate-200 dark:border-slate-800 opacity-60 hover:opacity-100'
                  }`}
                >
                  <img src={img} alt="thumb" referrerPolicy="no-referrer" className="w-full h-full object-contain" />
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Right Column: Key Summary & Actions */}
        <div className="lg:col-span-6 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl p-6 sm:p-8 shadow-sm space-y-6">
          
          <div>
            <div className="flex items-center gap-2 mb-3">
              <span className="inline-flex items-center gap-1.5 px-3 py-1 text-xs font-bold bg-emerald-50 dark:bg-emerald-950/50 text-emerald-600 dark:text-emerald-400 border border-emerald-200 dark:border-emerald-800 rounded-full">
                <CheckCircle className="w-3.5 h-3.5" />
                <span>{t.inStock}</span>
              </span>

              {brandName && (
                <span className="px-3 py-1 text-xs font-bold bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 rounded-full">
                  {brandName}
                </span>
              )}
            </div>

            <h1 className="text-2xl sm:text-3xl font-medium text-slate-900 dark:text-white leading-tight">
              {title}
            </h1>
          </div>

          {/* Price Box */}
          <div className="p-5 bg-slate-50 dark:bg-slate-950/80 rounded-2xl border border-slate-200 dark:border-slate-800">
            <span className="block text-xs font-bold uppercase tracking-wider text-slate-400 dark:text-slate-500 mb-1">
              {currentLang === 'uz' ? 'Shartnoma boʻyicha narx' : 'Цена по договору'}
            </span>
            <div className="text-2xl sm:text-3xl font-black text-blue-600 dark:text-blue-400">
              {priceFormatted}
            </div>
          </div>

          {/* Description text if available */}
          {description && (
            <div className="text-sm text-slate-600 dark:text-slate-300 line-clamp-4 leading-relaxed whitespace-pre-line">
              {description}
            </div>
          )}

          {/* Primary Action Buttons */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2">
            <button
              onClick={handlePdfClick}
              className="w-full py-3.5 px-4 rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-bold text-xs flex items-center justify-center gap-2 shadow-lg shadow-blue-500/20 transition-all"
            >
              <FileText className="w-4 h-4" />
              <span>{t.pdfBtn}</span>
            </button>

            <button
              onClick={() => setShowCalc(!showCalc)}
              className="w-full py-3.5 px-4 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs flex items-center justify-center gap-2 shadow-lg shadow-emerald-500/20 transition-all"
            >
              <Calculator className="w-4 h-4" />
              <span>{t.leasingBtn}</span>
            </button>
          </div>

          {/* Phone contact CTA */}
          <div className="pt-4 border-t border-slate-100 dark:border-slate-800/80 flex items-center justify-between text-xs text-slate-500">
            <span>{t.contactUs}:</span>
            <a href="tel:+998712023223" className="font-extrabold text-blue-600 dark:text-blue-400 hover:underline flex items-center gap-1">
              <Phone className="w-3.5 h-3.5" />
              <span>+998 71 202 32 23</span>
            </a>
          </div>

        </div>

      </div>

      {/* Leasing Calculator Modal */}
      <LeasingCalculatorModal
        isOpen={showCalc}
        onClose={() => setShowCalc(false)}
        product={product}
        currentLang={currentLang}
      />

      {/* Top 5-7 Key Specification Cards */}
      <div className="pt-6">
        <SpecificationCards product={product} currentLang={currentLang} />
      </div>

      {/* All Specifications Grouped by Sections */}
      <div className="pt-6">
        <SpecificationSections product={product} currentLang={currentLang} />
      </div>

    </div>
  );
};
