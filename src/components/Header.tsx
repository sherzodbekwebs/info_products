import React, { useState } from 'react';
import { Calculator, Phone, Menu, X } from 'lucide-react';
import { Language } from '../types';
import { LanguageSwitcher } from './LanguageSwitcher';
import { ThemeSwitcher } from './ThemeSwitcher';
import logo from '../../assets/logo.png';

interface HeaderProps {
  currentLang: Language;
  onLanguageChange: (lang: Language) => void;
  isDarkMode: boolean;
  onToggleTheme: () => void;
  activeTab: 'catalog' | 'leasing';
  onSelectTab: (tab: 'catalog' | 'leasing') => void;
  onHomeClick: () => void;
}

export const Header: React.FC<HeaderProps> = ({
  currentLang,
  onLanguageChange,
  isDarkMode,
  onToggleTheme,
  activeTab,
  onSelectTab,
  onHomeClick,
}) => {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const t = {
    catalog: currentLang === 'uz' ? 'KATALOG' : (currentLang === 'en' ? 'CATALOG' : 'КАТАЛОГ'),
    leasing: currentLang === 'uz' ? 'LIZING KALKULATORI' : (currentLang === 'en' ? 'LEASING CALCULATOR' : 'КАЛЬКУЛЯТОР ЛИЗИНГА'),
    callCenter: currentLang === 'uz' ? 'Aloqa markazi' : (currentLang === 'en' ? 'Call Center' : 'Колл-центр'),
  };

  return (
    <header className="sticky top-0 z-40 bg-white dark:bg-slate-900 border-b border-slate-200 dark:border-slate-800 transition-colors duration-200 shadow-sm">
      <div className="w-full px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">

          {/* Logo & Brand */}
          <div className="flex items-center gap-8">
            <div
              onClick={() => {
                onHomeClick();
                onSelectTab('catalog');
              }}
              className="flex items-center gap-3 cursor-pointer group py-1"
            >
              <img style={{ height: '34px' }} src={logo} />
            </div>

            {/* Desktop Navigation */}
            <nav className="hidden md:flex items-center gap-6 ml-2">
              <button
                onClick={() => onSelectTab('catalog')}
                className={`text-xs sm:text-sm font-bold tracking-wider py-5 transition-all duration-200 border-b-2 ${activeTab === 'catalog'
                    ? 'text-blue-700 dark:text-blue-400 border-blue-700 dark:border-blue-400'
                    : 'text-slate-500 dark:text-slate-400 border-transparent hover:text-blue-600 dark:hover:text-blue-300'
                  }`}
              >
                {t.catalog}
              </button>

              <button
                onClick={() => onSelectTab('leasing')}
                className={`text-xs sm:text-sm font-bold tracking-wider py-5 transition-all duration-200 border-b-2 ${activeTab === 'leasing'
                    ? 'text-blue-700 dark:text-blue-400 border-blue-700 dark:border-blue-400'
                    : 'text-slate-500 dark:text-slate-400 border-transparent hover:text-blue-600 dark:hover:text-blue-300'
                  }`}
              >
                {t.leasing}
              </button>
            </nav>
          </div>

          {/* Controls & Contact */}
          <div className="hidden lg:flex items-center gap-5">
            <a
              href="tel:+998712023223"
              className="flex items-center gap-2.5 px-3 py-1.5 rounded-xl text-xs font-semibold text-slate-600 dark:text-slate-300 hover:text-blue-700 dark:hover:text-blue-400 transition-colors bg-slate-50 dark:bg-slate-800/60 border border-slate-200/80 dark:border-slate-800"
            >
              <div className="w-7 h-7 rounded-lg bg-blue-100 dark:bg-blue-950 flex items-center justify-center text-blue-700 dark:text-blue-400">
                <Phone className="w-3.5 h-3.5" />
              </div>
              <div className="text-left">
                <span className="block text-[9px] text-slate-400 uppercase font-bold tracking-wider">{t.callCenter}</span>
                <span className="font-extrabold text-slate-900 dark:text-slate-100 text-sm tracking-tight">+998 71 202 32 23</span>
              </div>
            </a>

            <div className="h-5 w-px bg-slate-200 dark:bg-slate-800" />

            <LanguageSwitcher currentLang={currentLang} onLanguageChange={onLanguageChange} />
            <ThemeSwitcher isDarkMode={isDarkMode} onToggleTheme={onToggleTheme} />
          </div>

          {/* Mobile menu toggle */}
          <div className="flex md:hidden items-center gap-2">
            <ThemeSwitcher isDarkMode={isDarkMode} onToggleTheme={onToggleTheme} />
            <button
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className="p-2 rounded-lg bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-200"
            >
              {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
          </div>

        </div>
      </div>

      {/* Mobile Drawer */}
      {mobileMenuOpen && (
        <div className="md:hidden border-t border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 px-4 py-4 space-y-4">
          <div className="flex flex-col gap-2">
            <button
              onClick={() => {
                onSelectTab('catalog');
                setMobileMenuOpen(false);
              }}
              className={`w-full px-4 py-2.5 rounded-lg text-left text-xs font-extrabold tracking-wider ${activeTab === 'catalog'
                  ? 'bg-blue-700 text-white'
                  : 'bg-slate-100 dark:bg-slate-800 text-slate-800 dark:text-slate-200'
                }`}
            >
              {t.catalog}
            </button>

            <button
              onClick={() => {
                onSelectTab('leasing');
                setMobileMenuOpen(false);
              }}
              className={`w-full px-4 py-2.5 rounded-lg text-left text-xs font-extrabold tracking-wider ${activeTab === 'leasing'
                  ? 'bg-blue-700 text-white'
                  : 'bg-slate-100 dark:bg-slate-800 text-slate-800 dark:text-slate-200'
                }`}
            >
              {t.leasing}
            </button>
          </div>

          <div className="pt-2 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between">
            <span className="text-xs font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider">Language</span>
            <LanguageSwitcher currentLang={currentLang} onLanguageChange={onLanguageChange} />
          </div>

          <div className="pt-2">
            <a
              href="tel:+998712023223"
              className="flex items-center justify-center gap-2 w-full py-2.5 rounded-lg bg-blue-50 dark:bg-blue-950 text-blue-700 dark:text-blue-400 font-extrabold text-sm"
            >
              <Phone className="w-4 h-4" />
              <span>+998 71 202 32 23</span>
            </a>
          </div>
        </div>
      )}
    </header>
  );
};

