import React from 'react';
import { PackageSearch, RotateCcw } from 'lucide-react';
import { Language } from '../types';

interface EmptyStateProps {
  currentLang: Language;
  onResetFilters: () => void;
}

export const EmptyState: React.FC<EmptyStateProps> = ({
  currentLang,
  onResetFilters,
}) => {
  const t = {
    title: currentLang === 'uz' ? 'Mahsulotlar topilmadi' : (currentLang === 'en' ? 'No Products Found' : 'Товары не найдены'),
    desc: currentLang === 'uz'
      ? "Siz kiritgan soʻrov yoki filterlar boʻyicha hech qanday texnika topilmadi."
      : (currentLang === 'en'
        ? "No equipment matches your current search terms or filters."
        : "По вашему запросу или фильтрам ничего не найдено."),
    resetBtn: currentLang === 'uz' ? 'Filterlarni tozash' : (currentLang === 'en' ? 'Reset Filters' : 'Сбросить фильтры'),
  };

  return (
    <div className="w-full my-12 p-8 sm:p-12 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl text-center flex flex-col items-center justify-center space-y-4">
      <div className="w-16 h-16 rounded-2xl bg-slate-100 dark:bg-slate-800 text-slate-400 dark:text-slate-500 flex items-center justify-center">
        <PackageSearch className="w-8 h-8" />
      </div>

      <div className="max-w-md">
        <h3 className="text-lg font-bold text-slate-900 dark:text-white mb-1">
          {t.title}
        </h3>
        <p className="text-xs text-slate-500 dark:text-slate-400">
          {t.desc}
        </p>
      </div>

      <button
        onClick={onResetFilters}
        className="px-5 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-semibold text-xs flex items-center gap-2 shadow-md shadow-blue-500/20 transition-all"
      >
        <RotateCcw className="w-4 h-4" />
        <span>{t.resetBtn}</span>
      </button>
    </div>
  );
};
