import React from 'react';
import { X, Download, FileText, ExternalLink } from 'lucide-react';
import { Product, Language } from '../types';
import { generateProductPdf } from '../utils/pdfGenerator';
import { getLocalizedText } from '../services/api';

interface PdfViewerModalProps {
  product: Product | null;
  isOpen: boolean;
  onClose: () => void;
  currentLang: Language;
}

export const PdfViewerModal: React.FC<PdfViewerModalProps> = ({
  product,
  isOpen,
  onClose,
  currentLang,
}) => {
  if (!isOpen || !product) return null;

  const title = getLocalizedText(product, 'title', currentLang) || product.titleRu || 'PDF Description';

  const handleDownload = () => {
    generateProductPdf(product, currentLang);
  };

  const t = {
    title: currentLang === 'uz' ? 'Texnik tavsif (PDF)' : (currentLang === 'en' ? 'Technical Specification (PDF)' : 'Техническое описание (PDF)'),
    download: currentLang === 'uz' ? 'PDF Yuklab olish' : (currentLang === 'en' ? 'Download PDF' : 'Скачать PDF'),
    close: currentLang === 'uz' ? 'Yopish' : (currentLang === 'en' ? 'Close' : 'Закрыть'),
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/80 backdrop-blur-sm animate-fade-in">
      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl max-w-2xl w-full p-6 shadow-2xl relative">
        
        {/* Header */}
        <div className="flex items-center justify-between pb-4 border-b border-slate-200 dark:border-slate-800">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-blue-600 text-white flex items-center justify-center">
              <FileText className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-lg font-bold text-slate-900 dark:text-white">
                {t.title}
              </h3>
              <p className="text-xs text-slate-500 line-clamp-1">{title}</p>
            </div>
          </div>

          <button
            onClick={onClose}
            className="p-2 rounded-xl text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Content Preview */}
        <div className="my-6 p-6 bg-slate-50 dark:bg-slate-950/80 rounded-2xl border border-slate-200 dark:border-slate-800 text-center space-y-4">
          <div className="w-16 h-16 rounded-2xl bg-blue-50 dark:bg-blue-950/60 text-blue-600 dark:text-blue-400 mx-auto flex items-center justify-center">
            <FileText className="w-8 h-8" />
          </div>

          <div>
            <h4 className="text-base font-bold text-slate-900 dark:text-white mb-1">
              {title}
            </h4>
            <p className="text-xs text-slate-500 max-w-md mx-auto">
              {currentLang === 'uz'
                ? 'Ushbu texnikaning toʻliq rasmiy texnik parametrlari va tavsiflari jamlangan PDF fayli'
                : 'Официальное техническое описание техники со всеми параметрами в формате PDF'}
            </p>
          </div>
        </div>

        {/* Actions */}
        <div className="flex items-center justify-end gap-3 pt-4 border-t border-slate-200 dark:border-slate-800">
          <button
            onClick={onClose}
            className="px-5 py-2.5 rounded-xl border border-slate-200 dark:border-slate-800 text-slate-700 dark:text-slate-300 font-semibold text-xs hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
          >
            {t.close}
          </button>

          <button
            onClick={handleDownload}
            className="px-6 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-bold text-xs flex items-center gap-2 shadow-lg shadow-blue-500/20 transition-all"
          >
            <Download className="w-4 h-4" />
            <span>{t.download}</span>
          </button>
        </div>

      </div>
    </div>
  );
};
