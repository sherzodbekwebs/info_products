import React from 'react';
import { Category, Language } from '../types';
import { getLocalizedText } from '../services/api';
import { LayoutGrid } from 'lucide-react';

interface CategoryFilterProps {
  categories: Category[];
  selectedCategoryId: string;
  onSelectCategory: (id: string) => void;
  currentLang: Language;
  categoryCounts?: Record<string, number>;
}

export const CategoryFilter: React.FC<CategoryFilterProps> = ({
  categories,
  selectedCategoryId,
  onSelectCategory,
  currentLang,
  categoryCounts = {},
}) => {
  const allLabel = currentLang === 'uz' ? 'Barchasi' : (currentLang === 'en' ? 'All' : 'Все');
  const catLabel = currentLang === 'uz' ? 'Kategoriya' : (currentLang === 'en' ? 'Category' : 'Категория');
  
  // Filter active categories and sort by order
  const activeCategories = categories
    .filter((c) => c.isActive !== false)
    .sort((a, b) => (a.order ?? 0) - (b.order ?? 0));

  const totalAllCount = (Object.values(categoryCounts) as number[]).reduce((a: number, b: number) => (a || 0) + (b || 0), 0);

  return (
    <div className="w-full flex flex-col gap-1.5">
      <label className="text-[11px] font-bold text-slate-400 dark:text-slate-500 uppercase tracking-wider">
        {catLabel}
      </label>
      <div className="flex flex-wrap items-center gap-2">
        {/* All Categories Pill */}
        <button
          onClick={() => onSelectCategory('')}
          className={`flex items-center gap-2 px-3 py-2 rounded-md text-xs font-bold whitespace-nowrap transition-all duration-150 border ${
            selectedCategoryId === ''
              ? 'border-blue-600 bg-blue-50 dark:bg-blue-950/60 text-blue-700 dark:text-blue-400'
              : 'border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800'
          }`}
        >
          <LayoutGrid className="w-3.5 h-3.5" />
          <span>{allLabel}</span>
          {totalAllCount > 0 && (
            <span
              className={`px-1.5 py-0.5 text-[10px] rounded font-bold ${
                selectedCategoryId === ''
                  ? 'bg-blue-600 text-white'
                  : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-400'
              }`}
            >
              {totalAllCount}
            </span>
          )}
        </button>

        {/* Dynamic Category Pills */}
        {activeCategories.map((cat) => {
          const isSelected = selectedCategoryId === cat.id;
          const title = getLocalizedText(cat, 'title', currentLang);
          const count = categoryCounts[cat.id] || 0;

          return (
            <button
              key={cat.id}
              onClick={() => onSelectCategory(cat.id)}
              className={`flex items-center gap-2 px-3 py-2 rounded-md text-xs font-bold whitespace-nowrap transition-all duration-150 border ${
                isSelected
                  ? 'border-blue-600 bg-blue-50 dark:bg-blue-950/60 text-blue-700 dark:text-blue-400'
                  : 'border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800'
              }`}
            >
              <span>{title}</span>
              {count > 0 && (
                <span
                  className={`px-1.5 py-0.5 text-[10px] rounded font-bold ${
                    isSelected
                      ? 'bg-blue-600 text-white'
                      : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-400'
                  }`}
                >
                  {count}
                </span>
              )}
            </button>
          );
        })}
      </div>
    </div>
  );
};
