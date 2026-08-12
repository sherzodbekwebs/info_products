import React from 'react';
import { AlertTriangle, RefreshCw } from 'lucide-react';
import { Language } from '../types';

interface ErrorStateProps {
  message?: string;
  onRetry: () => void;
  currentLang: Language;
}

export const ErrorState: React.FC<ErrorStateProps> = ({
  message,
  onRetry,
  currentLang,
}) => {
  const t = {
    title: currentLang === 'uz' ? 'Server bilan aloqa xatoligi' : (currentLang === 'en' ? 'Connection Error' : 'Ошибка соединения'),
    desc: message || (currentLang === 'uz'
      ? "API serveridan ma'lumotlarni yuklab bo'lmadi. Internet aloqasini va manzilni tekshiring."
      : "Не удалось загрузить данные с сервера API. Проверьте подключение."),
    retryBtn: currentLang === 'uz' ? 'Qayta urinib koʻrish' : (currentLang === 'en' ? 'Try Again' : 'Попробовать снова'),
  };

  return (
    <div className="w-full my-12 p-8 sm:p-12 bg-rose-50/50 dark:bg-rose-950/20 border border-rose-200 dark:border-rose-900/50 rounded-3xl text-center flex flex-col items-center justify-center space-y-4">
      <div className="w-16 h-16 rounded-2xl bg-rose-100 dark:bg-rose-900/40 text-rose-600 dark:text-rose-400 flex items-center justify-center">
        <AlertTriangle className="w-8 h-8" />
      </div>

      <div className="max-w-md">
        <h3 className="text-lg font-bold text-slate-900 dark:text-white mb-1">
          {t.title}
        </h3>
        <p className="text-xs text-rose-700 dark:text-rose-300">
          {t.desc}
        </p>
      </div>

      <button
        onClick={onRetry}
        className="px-5 py-2.5 rounded-xl bg-rose-600 hover:bg-rose-700 text-white font-semibold text-xs flex items-center gap-2 shadow-md shadow-rose-500/20 transition-all"
      >
        <RefreshCw className="w-4 h-4" />
        <span>{t.retryBtn}</span>
      </button>
    </div>
  );
};
