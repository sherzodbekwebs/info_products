import React from 'react';
import { Search, X } from 'lucide-react';
import { Language } from '../types';

interface SearchBarProps {
  value: string;
  onChange: (value: string) => void;
  currentLang: Language;
  totalResultsCount?: number;
}

export const SearchBar: React.FC<SearchBarProps> = ({
  value,
  onChange,
  currentLang,
  totalResultsCount,
}) => {
  const t = {
    placeholder: currentLang === 'uz'
      ? "Qidiruv (nomi, model, brend, formula e.g. 6x4, KAMAZ)..."
      : (currentLang === 'en'
        ? "Search (name, model, brand, wheel formula)..."
        : "Поиск (название, модель, бренд, формула e.g. 6x4, КАМАЗ)..."),
    cyrillicLatinSupport: currentLang === 'uz'
      ? "Lotin ↔ Kirill "
      : (currentLang === 'en'
        ? "Cyrillic ↔ Latin search"
        : "Поиск Кириллица ↔ Латиница"),
  };

  return (
    <div className="relative w-full flex flex-col gap-1.5">
      <label className="text-[11px] font-bold text-slate-400 dark:text-slate-500 uppercase tracking-wider">
        Qidiruv
      </label>
      <div className="relative flex items-center">
        <div className="absolute left-3.5 pointer-events-none text-slate-400 dark:text-slate-500">
          <Search className="w-4 h-4" />
        </div>

        <input
          type="text"
          value={value}
          onChange={(e) => onChange(e.target.value)}
          placeholder={t.placeholder}
          className="w-full pl-10 pr-24 py-2.5 bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-lg text-slate-900 dark:text-white placeholder-slate-400 dark:placeholder-slate-500 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:bg-white dark:focus:bg-slate-900 transition-all shadow-none"
        />

        <div className="absolute right-2.5 flex items-center gap-2">
          {value && (
            <button
              onClick={() => onChange('')}
              className="p-1 rounded-md text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 hover:bg-slate-200/50 dark:hover:bg-slate-800 transition-colors"
              title="Clear"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          )}

          {totalResultsCount !== undefined && (
            <span className="px-2 py-0.5 text-[11px] font-extrabold bg-blue-50 dark:bg-blue-950 text-blue-700 dark:text-blue-400 rounded-md">
              {totalResultsCount}
            </span>
          )}
        </div>
      </div>

      <div className="mt-1.5 flex items-center justify-between px-2 text-[11px] text-slate-400 dark:text-slate-500">
        <span>✨ {t.cyrillicLatinSupport}</span>
        {value && (
          <span className="text-blue-600 dark:text-blue-400 font-medium">
            "{value}"
          </span>
        )}
      </div>
    </div>
  );
};
