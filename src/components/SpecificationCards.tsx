import React from 'react';
import { Language, Product } from '../types';
import { getTopKeySpecs, getWeightSpecs } from '../services/api';
import { Cpu, Zap, Fuel, Scale, Package, Compass, Settings, ShieldCheck, Layers } from 'lucide-react';

interface SpecificationCardsProps {
  product: Product;
  currentLang: Language;
}

export const SpecificationCards: React.FC<SpecificationCardsProps> = ({
  product,
  currentLang,
}) => {
  const weightSpecs = getWeightSpecs(product, currentLang);
  const topSpecs = getTopKeySpecs(product, currentLang);

  if ((!weightSpecs || weightSpecs.length === 0) && (!topSpecs || topSpecs.length === 0)) {
    return null;
  }

  const getWeightIcon = (key: string) => {
    switch (key) {
      case 'payload':
        return <Package className="w-5 h-5 text-indigo-500" />;
      case 'axle':
        return <Layers className="w-5 h-5 text-sky-500" />;
      case 'curb':
        return <Scale className="w-5 h-5 text-amber-500" />;
      case 'gross':
      case 'weight':
      default:
        return <Scale className="w-5 h-5 text-purple-500" />;
    }
  };

  const getTopIcon = (key: string) => {
    switch (key) {
      case 'engine':
        return <Cpu className="w-5 h-5 text-blue-600 dark:text-blue-400" />;
      case 'power':
        return <Zap className="w-5 h-5 text-amber-500" />;
      case 'fuel':
        return <Fuel className="w-5 h-5 text-emerald-500" />;
      case 'weight':
        return <Scale className="w-5 h-5 text-purple-500" />;
      case 'payload':
        return <Package className="w-5 h-5 text-indigo-500" />;
      case 'formula':
        return <Compass className="w-5 h-5 text-sky-500" />;
      case 'transmission':
        return <Settings className="w-5 h-5 text-rose-500" />;
      default:
        return <ShieldCheck className="w-5 h-5 text-blue-500" />;
    }
  };

  const t = {
    weightTitle: currentLang === 'uz'
      ? 'Ogʻirlik va yuk koʻtarish koʻrsatkichlari'
      : (currentLang === 'en' ? 'Weight and Payload Specifications' : 'Показатели массы и грузоподъемности'),
    keyTitle: currentLang === 'uz'
      ? 'Asosiy texnik koʻrsatkichlar'
      : (currentLang === 'en' ? 'Key Specifications' : 'Основные показатели'),
    indicatorsCount: currentLang === 'uz'
      ? 'koʻrsatkich'
      : (currentLang === 'en' ? 'indicators' : 'показателей'),
  };

  return (
    <div className="w-full space-y-8">
      {/* 1. All Weight and Mass Specifications */}
      {weightSpecs && weightSpecs.length > 0 && (
        <div>
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center gap-2">
              <div className="p-2 rounded-xl bg-purple-50 dark:bg-purple-950/50 text-purple-600 dark:text-purple-400 border border-purple-200/60 dark:border-purple-800/60">
                <Scale className="w-5 h-5" />
              </div>
              <h3 className="text-base font-bold text-slate-900 dark:text-white">
                {t.weightTitle}
              </h3>
            </div>
            <span className="px-2.5 py-1 text-xs font-extrabold bg-purple-100 dark:bg-purple-900/60 text-purple-700 dark:text-purple-300 rounded-full">
              {weightSpecs.length} {t.indicatorsCount}
            </span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-3.5">
            {weightSpecs.map((item) => (
              <div
                key={item.id}
                className="p-4 bg-white dark:bg-slate-900 border border-purple-100 dark:border-purple-950/80 hover:border-purple-300 dark:hover:border-purple-700/60 rounded-2xl shadow-sm transition-all duration-200 flex flex-col justify-between"
              >
                <div className="flex items-center justify-between mb-3">
                  <div className="w-9 h-9 rounded-xl bg-purple-50 dark:bg-purple-950/60 flex items-center justify-center">
                    {getWeightIcon(item.iconKey)}
                  </div>
                  <span className="text-[10px] font-bold tracking-wider uppercase px-2 py-0.5 rounded-md bg-slate-100 dark:bg-slate-800 text-slate-500 dark:text-slate-400">
                    kg / t
                  </span>
                </div>

                <div>
                  <span className="block text-xs font-medium text-slate-500 dark:text-slate-400 line-clamp-2 mb-1">
                    {item.label}
                  </span>
                  <span className="text-base font-black text-slate-900 dark:text-white">
                    {item.value}
                  </span>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* 2. Top Key Specs */}
      {topSpecs && topSpecs.length > 0 && (
        <div>
          <h3 className="text-sm font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400 mb-4">
            {t.keyTitle}
          </h3>

          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3 sm:gap-4">
            {topSpecs.map((item, index) => (
              <div
                key={index}
                className="p-4 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl shadow-sm hover:border-blue-500/40 transition-all duration-200 flex flex-col justify-between"
              >
                <div className="w-9 h-9 rounded-xl bg-slate-100 dark:bg-slate-800 flex items-center justify-center mb-3">
                  {getTopIcon(item.iconKey)}
                </div>

                <div>
                  <span className="block text-xs font-semibold text-slate-500 dark:text-slate-400 line-clamp-1 mb-1">
                    {item.label}
                  </span>
                  <span className="text-sm font-extrabold text-slate-900 dark:text-white line-clamp-2">
                    {item.value}
                  </span>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};
