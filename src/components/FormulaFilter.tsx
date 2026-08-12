import React from 'react';
import { Language } from '../types';

interface FormulaFilterProps {
  formulas: string[];
  selectedFormula: string;
  onSelectFormula: (formula: string) => void;
  currentLang: Language;
}

export const FormulaFilter: React.FC<FormulaFilterProps> = ({
  formulas,
  selectedFormula,
  onSelectFormula,
  currentLang,
}) => {
  const t = {
    wheelFormula: currentLang === 'uz' ? "Gʻildirak formulasi" : (currentLang === 'en' ? 'Wheel Formula' : 'Колесная формула'),
    allFormulas: currentLang === 'uz' ? 'Barchasi' : (currentLang === 'en' ? 'All Formulas' : 'Все формулы'),
  };

  if (!formulas || formulas.length === 0) return null;

  return (
    <div className="flex flex-col gap-1.5">
      <label className="text-[11px] font-bold text-slate-400 dark:text-slate-500 uppercase tracking-wider">
        {t.wheelFormula}
      </label>

      <div className="flex items-center gap-2 flex-wrap">
        <button
          onClick={() => onSelectFormula('')}
          className={`px-3 py-2 text-xs font-bold rounded-md transition-all duration-150 border ${
            selectedFormula === ''
              ? 'border-blue-600 bg-blue-50 dark:bg-blue-950/60 text-blue-700 dark:text-blue-400'
              : 'border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800'
          }`}
        >
          {t.allFormulas}
        </button>

        {formulas.map((formula) => {
          const isSelected = selectedFormula === formula;
          return (
            <button
              key={formula}
              onClick={() => onSelectFormula(formula)}
              className={`px-3 py-2 text-xs uppercase tracking-wider rounded-md transition-all duration-150 border ${
                isSelected
                  ? 'border-blue-600 bg-blue-50 dark:bg-blue-950/60 text-blue-700 dark:text-blue-400 font-bold'
                  : 'border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800 font-medium'
              }`}
            >
              {formula}
            </button>
          );
        })}
      </div>
    </div>
  );
};
