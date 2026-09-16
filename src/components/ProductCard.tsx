import React from 'react';
import { Product, Language } from '../types';
import { getLocalizedText, getImageUrl, formatPrice, getTopKeySpecs } from '../services/api';
import { extractWheelFormula } from '../utils/transliterate';
import { ArrowRight, Calculator, CheckCircle2, ShieldCheck } from 'lucide-react';

interface ProductCardProps {
  product: Product;
  currentLang: Language;
  onSelectProduct: (product: Product) => void;
  onOpenLeasing: (product: Product) => void;
}

export const ProductCard: React.FC<ProductCardProps> = ({
  product,
  currentLang,
  onSelectProduct,
  onOpenLeasing,
}) => {
  const title = getLocalizedText(product, 'title', currentLang) || product.titleRu || 'Equipment';
  const categoryName = product.category ? getLocalizedText(product.category, 'title', currentLang) : '';
  const priceFormatted = formatPrice(product.price, currentLang);
  const imageUrl = getImageUrl(product.image);
  const wheelFormula = extractWheelFormula(product);
  const topSpecs = getTopKeySpecs(product, currentLang).slice(0, 3);

  const t = {
    details: currentLang === 'uz' ? 'Batafsil' : (currentLang === 'en' ? 'Details' : 'Подробнее'),
    leasing: currentLang === 'uz' ? 'Lizing' : (currentLang === 'en' ? 'Lease' : 'Лизинг'),
    inStock: currentLang === 'uz' ? 'Mavjud' : (currentLang === 'en' ? 'In Stock' : 'В наличии'),
    order: currentLang === 'uz' ? 'Buyurtma berish' : (currentLang === 'en' ? 'On Order' : 'Под заказ'),
  };

  return (
    <div className="group relative bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 hover:border-blue-600/60 shadow-sm hover:shadow-md transition-all duration-200 flex flex-col justify-between overflow-hidden">
      
      {/* Top Image Container */}
      <div
        onClick={() => onSelectProduct(product)}
        className="relative w-full h-52 bg-slate-100 dark:bg-slate-950 cursor-pointer overflow-hidden flex items-center justify-center p-4 border-b border-slate-200 dark:border-slate-800"
      >
        {/* Category & Wheel Formula Badges */}
        <div className="absolute top-3 left-3 right-3 flex items-center justify-between z-10 pointer-events-none">
          {categoryName && (
            <span className="px-2.5 py-1 text-[10px] font-bold bg-white/95 dark:bg-slate-900/95 text-slate-800 dark:text-slate-200 rounded-md shadow-sm border border-slate-200 dark:border-slate-800">
              {categoryName}
            </span>
          )}

          {wheelFormula && (
            <span className="px-2.5 py-1 text-[10px] font-black uppercase bg-blue-50 dark:bg-blue-950 text-blue-700 dark:text-blue-400 border border-blue-600/30 rounded-md shadow-sm">
              {wheelFormula}
            </span>
          )}
        </div>

        {/* Product Image */}
        <img
          src={imageUrl}
          alt={title}
          referrerPolicy="no-referrer"
          className="w-full h-full object-contain group-hover:scale-105 transition-transform duration-300"
          loading="lazy"
          onError={(e) => {
            (e.target as HTMLImageElement).src =
              'https://images.unsplash.com/photo-1601584115197-04ecc0da31d7?auto=format&fit=crop&w=800&q=80';
          }}
        />
      </div>

      {/* Card Content Body */}
      <div className="p-5 flex-1 flex flex-col justify-between">
        <div>
          {/* Status Pills */}
          <div className="flex items-center gap-2 mb-3">
            {/* <span className={`px-2.5 py-0.5 text-[10px] font-bold rounded-full ${product.inStock !== false ? 'bg-green-100 text-green-700 dark:bg-green-950 dark:text-green-400' : 'bg-amber-100 text-amber-700 dark:bg-amber-950 dark:text-amber-400'}`}>
              {product.inStock !== false ? t.inStock : t.order}
            </span>
            <span className="px-2.5 py-0.5 bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 text-[10px] font-bold rounded-full">
              Evro 5
            </span> */}
          </div>

          {/* Title */}
          <h3
            onClick={() => onSelectProduct(product)}
            className="text-base font-medium text-slate-900 dark:text-white line-clamp-2 hover:text-blue-700 dark:hover:text-blue-400 cursor-pointer transition-colors leading-snug"
          >
            {title}
          </h3>
        </div>

        {/* Price & Actions */}
        <div className="mt-5 pt-3 border-t border-slate-100 dark:border-slate-800">
          <div className="mb-3 flex items-baseline justify-between">
            <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400 dark:text-slate-500">
              {currentLang === 'uz' ? 'NARXI' : (currentLang === 'en' ? 'PRICE' : 'ЦЕНА')}
            </span>
            <span className="text-base font-black text-blue-700 dark:text-blue-400">
              {priceFormatted}
            </span>
          </div>

          <div className="grid grid-cols-2 gap-2">
            <button
              onClick={() => onSelectProduct(product)}
              className="w-full py-2.5 px-3 rounded-xl bg-slate-900 hover:bg-slate-800 dark:bg-slate-800 dark:hover:bg-slate-700 text-white font-bold text-xs flex items-center justify-center gap-1 transition-colors"
            >
              <span>{t.details}</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>

            <button
              onClick={() => onOpenLeasing(product)}
              className="w-full py-2.5 px-3 rounded-xl bg-green-600 hover:bg-green-700 text-white font-black text-xs uppercase tracking-wider flex items-center justify-center gap-1 transition-colors"
            >
              <Calculator className="w-3.5 h-3.5" />
              <span>{t.leasing}</span>
            </button>
          </div>
        </div>

      </div>
    </div>
  );
};
