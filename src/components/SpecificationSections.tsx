import React, { useState } from 'react';
import { Product, Language } from '../types';
import { getGroupedSpecs, getLocalizedText } from '../services/api';
import { ChevronDown, ChevronUp, Layers } from 'lucide-react';

interface SpecificationSectionsProps {
  product: Product;
  currentLang: Language;
}

export const SpecificationSections: React.FC<SpecificationSectionsProps> = ({
  product,
  currentLang,
}) => {
  const groupedSpecs = getGroupedSpecs(product, currentLang);
  
  // Track open state for section cards (all open by default)
  const [openSections, setOpenSections] = useState<Record<string, boolean>>({});

  if (!groupedSpecs || groupedSpecs.length === 0) {
    return null;
  }

  const toggleSection = (id: string) => {
    setOpenSections((prev) => ({
      ...prev,
      [id]: prev[id] === undefined ? false : !prev[id],
    }));
  };

  return (
    <div className="w-full space-y-6">
      <div className="flex items-center gap-2 pb-2 border-b border-slate-200 dark:border-slate-800">
        <Layers className="w-5 h-5 text-blue-600 dark:text-blue-400" />
        <h3 className="text-lg font-bold text-slate-900 dark:text-white">
          {currentLang === 'uz'
            ? 'Barcha texnik xarakteristikalar'
            : (currentLang === 'en' ? 'All Technical Specifications' : 'Все технические характеристики')}
        </h3>
      </div>

      <div className="space-y-4">
        {groupedSpecs.map((group) => {
          const sectionId = group.section.id;
          const sectionTitle = getLocalizedText(group.section, 'title', currentLang) || group.section.titleRu || 'Xarakteristikalar';
          const isOpen = openSections[sectionId] !== false; // open by default

          return (
            <div
              key={sectionId}
              className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl overflow-hidden shadow-sm transition-all duration-200"
            >
              {/* Section Header */}
              <button
                onClick={() => toggleSection(sectionId)}
                className="w-full px-6 py-4 bg-slate-50 dark:bg-slate-950/60 flex items-center justify-between text-left hover:bg-slate-100 dark:hover:bg-slate-800/60 transition-colors"
              >
                <div className="flex items-center gap-3">
                  <div className="w-2 h-6 bg-blue-600 rounded-full" />
                  <span className="text-base font-extrabold text-slate-900 dark:text-white">
                    {sectionTitle}
                  </span>
                  <span className="px-2 py-0.5 text-xs font-semibold bg-slate-200 dark:bg-slate-800 text-slate-600 dark:text-slate-300 rounded-full">
                    {group.specs.length}
                  </span>
                </div>

                <div className="text-slate-400 hover:text-slate-600 dark:hover:text-slate-200">
                  {isOpen ? <ChevronUp className="w-5 h-5" /> : <ChevronDown className="w-5 h-5" />}
                </div>
              </button>

              {/* Section Items Table */}
              {isOpen && (
                <div className="divide-y divide-slate-100 dark:divide-slate-800/80 px-6 py-2">
                  {group.specs.map((spec) => {
                    const key = getLocalizedText(spec, 'key', currentLang);
                    const val = getLocalizedText(spec, 'val', currentLang);

                    return (
                      <div
                        key={spec.id}
                        className="py-3.5 grid grid-cols-1 sm:grid-cols-2 gap-2 text-sm hover:bg-slate-50/50 dark:hover:bg-slate-800/30 px-2 rounded-lg transition-colors"
                      >
                        <div className="text-slate-600 dark:text-slate-400 font-medium">
                          {key}
                        </div>
                        <div className="text-slate-900 dark:text-slate-100 font-bold sm:text-right">
                          {val}
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
};
