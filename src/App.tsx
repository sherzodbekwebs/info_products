import React, { useState, useEffect, useMemo } from 'react';
import { Product, Category, Language, FilterState } from './types';
import { fetchProducts, getLocalizedText } from './services/api';
import { matchesSearch, extractWheelFormula } from './utils/transliterate';
import { Header } from './components/Header';
import { SearchBar } from './components/SearchBar';
import { CategoryFilter } from './components/CategoryFilter';
import { FormulaFilter } from './components/FormulaFilter';
import { ProductCard } from './components/ProductCard';
import { ProductDetail } from './components/ProductDetail';
import { LeasingCalculator } from './components/LeasingCalculator';
import { LeasingCalculatorModal } from './components/LeasingCalculatorModal';
import { SkeletonGrid } from './components/SkeletonLoader';
import { EmptyState } from './components/EmptyState';
import { ErrorState } from './components/ErrorState';
import { Truck, Sparkles, Filter, SlidersHorizontal, ShieldCheck, Award } from 'lucide-react';

export default function App() {
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);

  // Active view state: 'catalog' | 'detail' | 'leasing'
  const [activeTab, setActiveTab] = useState<'catalog' | 'leasing'>('catalog');
  const [selectedProductId, setSelectedProductId] = useState<string | null>(null);

  // App Settings
  const [currentLang, setCurrentLang] = useState<Language>('uz');
  const [isDarkMode, setIsDarkMode] = useState<boolean>(() => {
    const saved = localStorage.getItem('theme');
    return saved === 'dark'; // Defaults to false (Light Mode) if null or not 'dark'
  });

  // Filters State
  const [filters, setFilters] = useState<FilterState>({
    search: '',
    categoryId: '',
    wheelFormula: '',
    brandId: '',
    sortBy: 'default',
  });

  // Fetch API on mount
  const loadData = async () => {
    setLoading(true);
    setError(null);
    try {
      const data = await fetchProducts();
      setProducts(data);
    } catch (err: any) {
      setError(err.message || 'Error fetching data from API');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  // Sync route hash with product selection
  useEffect(() => {
    const handleHashChange = () => {
      const hash = window.location.hash;
      if (hash.startsWith('#/product/')) {
        const id = hash.replace('#/product/', '');
        setSelectedProductId(id);
      } else if (hash === '#/leasing') {
        setActiveTab('leasing');
        setSelectedProductId(null);
      } else {
        setSelectedProductId(null);
      }
    };

    handleHashChange();
    window.addEventListener('hashchange', handleHashChange);
    return () => window.removeEventListener('hashchange', handleHashChange);
  }, []);

  // Toggle Dark Mode on HTML element
  useEffect(() => {
    if (isDarkMode) {
      document.documentElement.classList.add('dark');
      localStorage.setItem('theme', 'dark');
    } else {
      document.documentElement.classList.remove('dark');
      localStorage.setItem('theme', 'light');
    }
  }, [isDarkMode]);

  // Unique Categories extracted from products
  const categories = useMemo(() => {
    const map = new Map<string, Category>();
    products.forEach((p) => {
      if (p.category && p.category.isActive !== false) {
        map.set(p.category.id, p.category);
      }
    });
    return Array.from(map.values()).sort((a, b) => (a.order ?? 0) - (b.order ?? 0));
  }, [products]);

  // Unique Wheel Formulas extracted from products
  const wheelFormulas = useMemo(() => {
    const set = new Set<string>();
    products.forEach((p) => {
      const formula = extractWheelFormula(p);
      if (formula) set.add(formula);
    });
    return Array.from(set).sort();
  }, [products]);

  // Unique Brands
  const brands = useMemo(() => {
    const set = new Set<string>();
    products.forEach((p) => {
      if (p.brand?.name) set.add(p.brand.name);
    });
    return Array.from(set);
  }, [products]);

  // Filtered Products computation
  const filteredProducts = useMemo(() => {
    return products.filter((p) => {
      // 1. Search Filter (Cyrillic <-> Latin, Name, Model, Brand, Formula)
      if (filters.search && filters.search.trim()) {
        const titleText = `${p.titleRu || ''} ${p.titleUz || ''} ${p.titleEn || ''}`;
        const contentText = `${p.contentRu || ''} ${p.contentUz || ''}`;
        const brandName = p.brand?.name || '';
        const formula = extractWheelFormula(p);

        const fullSearchTarget = `${titleText} ${contentText} ${brandName} ${formula}`;
        if (!matchesSearch(fullSearchTarget, filters.search)) {
          return false;
        }
      }

      // 2. Category Filter
      if (filters.categoryId && p.categoryId !== filters.categoryId) {
        return false;
      }

      // 3. Wheel Formula Filter
      if (filters.wheelFormula) {
        const formula = extractWheelFormula(p);
        if (formula !== filters.wheelFormula) {
          return false;
        }
      }

      // 4. Brand Filter
      if (filters.brandId && p.brandId !== filters.brandId) {
        return false;
      }

      return true;
    });
  }, [products, filters]);

  // Category product counts map
  const categoryCounts = useMemo(() => {
    const counts: Record<string, number> = {};
    products.forEach((p) => {
      if (p.categoryId) {
        counts[p.categoryId] = (counts[p.categoryId] || 0) + 1;
      }
    });
    return counts;
  }, [products]);

  // Find currently selected product for detail view
  const selectedProduct = useMemo(() => {
    if (!selectedProductId) return null;
    return products.find((p) => p.id === selectedProductId) || null;
  }, [products, selectedProductId]);

  const handleSelectProduct = (product: Product) => {
    setSelectedProductId(product.id);
    window.location.hash = `#/product/${product.id}`;
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleBackToCatalog = () => {
    setSelectedProductId(null);
    window.location.hash = '';
  };

  const [isLeasingModalOpen, setIsLeasingModalOpen] = useState<boolean>(false);
  const [leasingModalProduct, setLeasingModalProduct] = useState<Product | null>(null);

  const handleOpenLeasing = (product: Product) => {
    setLeasingModalProduct(product);
    setIsLeasingModalOpen(true);
  };

  const handleResetFilters = () => {
    setFilters({
      search: '',
      categoryId: '',
      wheelFormula: '',
      brandId: '',
      sortBy: 'default',
    });
  };

  // Multilingual Strings
  const t = {
    heroTitle: currentLang === 'uz' ? 'UzAuto TRAILER Texnikasi Katalogi' : (currentLang === 'en' ? 'UzAuto TRAILER Machinery Catalog' : 'Каталог техники UzAuto TRAILER'),
    heroSubtitle: currentLang === 'uz'
      ? "Sanoat va tijorat texnikalarining rasmiy texnik parametrlari hamda lizing kalkulyatori"
      : (currentLang === 'en'
        ? "Official technical specifications and leasing calculator for industrial machinery"
        : "Официальные технические характеристики коммерческой техники и калькулятор лизинга"),
    resultsCount: currentLang === 'uz' ? 'Mavjud mahsulotlar:' : (currentLang === 'en' ? 'Products available:' : 'Доступно моделей:'),
    resetAll: currentLang === 'uz' ? 'Filterlarni tozalash' : (currentLang === 'en' ? 'Reset Filters' : 'Сбросить фильтры'),
  };

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100 transition-colors duration-200 font-sans flex flex-col justify-between">
      
      {/* Header */}
      <Header
        currentLang={currentLang}
        onLanguageChange={setCurrentLang}
        isDarkMode={isDarkMode}
        onToggleTheme={() => setIsDarkMode(!isDarkMode)}
        activeTab={activeTab}
        onSelectTab={(tab) => {
          setActiveTab(tab);
          if (tab === 'catalog' && selectedProductId) {
            setSelectedProductId(null);
            window.location.hash = '';
          }
        }}
        onHomeClick={handleBackToCatalog}
      />

      {/* Main Body Container */}
      <main className="flex-1">
        
        {/* Render Leasing Calculator Page if activeTab is leasing */}
        {activeTab === 'leasing' ? (
          <div className="w-full px-4 sm:px-6 lg:px-8 py-10">
            <LeasingCalculator
              product={selectedProduct}
              productsList={products}
              currentLang={currentLang}
            />
          </div>
        ) : selectedProduct ? (
          /* Render Product Detail View if selected */
          <ProductDetail
            product={selectedProduct}
            currentLang={currentLang}
            onBackToCatalog={handleBackToCatalog}
            productsList={products}
          />
        ) : (

          /* Catalog Page View */
          <div className="w-full px-4 sm:px-6 lg:px-8 py-8 space-y-8">
            
            {/* Filter & Search Area */}
            <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-6 shadow-sm space-y-5">
              
              {/* Search Bar */}
              <SearchBar
                value={filters.search}
                onChange={(val) => setFilters((prev) => ({ ...prev, search: val }))}
                currentLang={currentLang}
                totalResultsCount={filteredProducts.length}
              />

              {/* Category Filter Pills */}
              <CategoryFilter
                categories={categories}
                selectedCategoryId={filters.categoryId}
                onSelectCategory={(id) => setFilters((prev) => ({ ...prev, categoryId: id }))}
                currentLang={currentLang}
                categoryCounts={categoryCounts}
              />

              {/* Wheel Formula Filter Pills */}
              <FormulaFilter
                formulas={wheelFormulas}
                selectedFormula={filters.wheelFormula}
                onSelectFormula={(formula) => setFilters((prev) => ({ ...prev, wheelFormula: formula }))}
                currentLang={currentLang}
              />

              {/* Reset active filters if any active */}
              {(filters.search || filters.categoryId || filters.wheelFormula) && (
                <div className="pt-2 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between text-xs text-slate-500">
                  <span>
                    {t.resultsCount} <strong className="text-blue-600">{filteredProducts.length}</strong>
                  </span>

                  <button
                    onClick={handleResetFilters}
                    className="text-blue-600 dark:text-blue-400 font-bold hover:underline"
                  >
                    {t.resetAll}
                  </button>
                </div>
              )}

            </div>

            {/* Products Grid Content State */}
            {loading ? (
              <SkeletonGrid />
            ) : error ? (
              <ErrorState message={error} onRetry={loadData} currentLang={currentLang} />
            ) : filteredProducts.length === 0 ? (
              <EmptyState currentLang={currentLang} onResetFilters={handleResetFilters} />
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 2xl:grid-cols-5 gap-6">
                {filteredProducts.map((product) => (
                  <ProductCard
                    key={product.id}
                    product={product}
                    currentLang={currentLang}
                    onSelectProduct={handleSelectProduct}
                    onOpenLeasing={handleOpenLeasing}
                  />
                ))}
              </div>
            )}

          </div>
        )}

      </main>

      {/* Leasing Calculator Modal */}
      <LeasingCalculatorModal
        isOpen={isLeasingModalOpen}
        onClose={() => setIsLeasingModalOpen(false)}
        product={leasingModalProduct}
        currentLang={currentLang}
      />



    </div>
  );
}
