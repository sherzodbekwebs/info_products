import { Product, Language, GroupedSpecs, TechSpec, Category } from '../types';
import fallbackProductsData from '../data/productsFallback.json';

const API_BASE_URL = 'https://api.uzautotrailer.uz';

export function getImageUrl(path?: string | null): string {
  if (!path) return 'https://images.unsplash.com/photo-1601584115197-04ecc0da31d7?auto=format&fit=crop&w=800&q=80'; // fallback clean truck image
  if (path.startsWith('http://') || path.startsWith('https://')) {
    return path;
  }
  return `${API_BASE_URL}${path.startsWith('/') ? '' : '/'}${path}`;
}

export function getLocalizedText(
  obj: any,
  fieldPrefix: string,
  lang: Language
): string {
  if (!obj) return '';
  
  const uzKey = `${fieldPrefix}Uz`;
  const ruKey = `${fieldPrefix}Ru`;
  const enKey = `${fieldPrefix}En`;

  if (lang === 'uz') {
    return (obj[uzKey] && obj[uzKey].trim()) ? obj[uzKey] : (obj[ruKey] || obj[enKey] || '');
  } else if (lang === 'en') {
    return (obj[enKey] && obj[enKey].trim()) ? obj[enKey] : (obj[ruKey] || obj[uzKey] || '');
  } else {
    // default 'ru'
    return (obj[ruKey] && obj[ruKey].trim()) ? obj[ruKey] : (obj[uzKey] || obj[enKey] || '');
  }
}

export function formatPrice(price: string | number, lang: Language): string {
  if (!price && price !== 0) {
    return lang === 'uz' ? "Shartnoma asosida" : (lang === 'en' ? "Upon agreement" : "По договоренности");
  }

  // If price is string with digits
  const cleanStr = price.toString().replace(/\s+/g, '').replace(/,/g, '.');
  const num = parseFloat(cleanStr);

  if (isNaN(num) || num === 0) {
    return lang === 'uz' ? "Shartnoma asosida" : (lang === 'en' ? "Upon agreement" : "По договоренности");
  }

  const formatted = new Intl.NumberFormat('ru-RU').format(num);
  return `${formatted} UZS`;
}

export function parsePriceNumber(price: string | number): number {
  if (!price) return 0;
  const cleanStr = price.toString().replace(/\s+/g, '').replace(/,/g, '.');
  const num = parseFloat(cleanStr);
  return isNaN(num) ? 0 : num;
}

export async function fetchProducts(): Promise<Product[]> {
  // 1. Try internal backend API proxy first (resolves CORS, iframe restrictions and provides server caching)
  try {
    const response = await fetch('/api/products');
    if (response.ok) {
      const data = await response.json();
      if (Array.isArray(data) && data.length > 0) {
        return data.filter((p: any) => p.isActive !== false);
      }
    }
  } catch (proxyError) {
    console.warn('Proxy /api/products fetch failed, trying direct API...', proxyError);
  }

  // 2. Try direct external API URL
  try {
    const response = await fetch(`${API_BASE_URL}/products`);
    if (response.ok) {
      const data = await response.json();
      if (Array.isArray(data) && data.length > 0) {
        return data.filter((p: any) => p.isActive !== false);
      }
    }
  } catch (directError) {
    console.warn('Direct API fetch failed, falling back to preloaded snapshot...', directError);
  }

  // 3. Resilient fallback: use preloaded snapshot of UzAutoTrailer catalog
  if (Array.isArray(fallbackProductsData) && fallbackProductsData.length > 0) {
    console.info('Loaded products from preloaded catalog snapshot');
    return (fallbackProductsData as any[]).filter((p: any) => p.isActive !== false);
  }

  throw new Error('Mahsulotlar ma\'lumotlarini yuklab bo\'lmadi');
}

/**
 * Groups specifications by section, sorted by order, filtering out inactive and empty specs
 */
export function getGroupedSpecs(product: Product, lang: Language): GroupedSpecs[] {
  if (!product || !Array.isArray(product.techSpecs)) return [];

  const sectionMap = new Map<string, GroupedSpecs>();

  product.techSpecs.forEach((spec: TechSpec) => {
    // 1. Check spec.isActive and section.isActive
    if (spec.isActive === false) return;
    if (spec.section && spec.section.isActive === false) return;

    // 2. Check for empty keys or values
    const key = getLocalizedText(spec, 'key', lang);
    const val = getLocalizedText(spec, 'val', lang);

    if (!key || !key.trim() || !val || !val.trim()) return;

    const section = spec.section || {
      id: spec.sectionId || 'default',
      titleRu: 'Общие характеристики',
      titleUz: 'Umumiy xarakteristikalar',
      titleEn: 'General Specifications',
      icon: null,
      isActive: true,
      order: 99
    };

    if (!sectionMap.has(section.id)) {
      sectionMap.set(section.id, {
        section,
        specs: []
      });
    }

    sectionMap.get(section.id)!.specs.push(spec);
  });

  // Sort specs inside each section by order
  const groupedArray = Array.from(sectionMap.values()).map(group => {
    group.specs.sort((a, b) => (a.order ?? 0) - (b.order ?? 0));
    return group;
  });

  // Sort sections by section.order
  groupedArray.sort((a, b) => (a.section.order ?? 0) - (b.section.order ?? 0));

  return groupedArray;
}

/**
 * Extracts ALL weight, mass, payload and load specifications for a product
 */
export function getWeightSpecs(
  product: Product,
  lang: Language
): { id: string; label: string; value: string; iconKey: string }[] {
  if (!product || !Array.isArray(product.techSpecs)) return [];

  const grouped = getGroupedSpecs(product, lang);
  const weightSpecs: { id: string; label: string; value: string; iconKey: string }[] = [];
  const seenIds = new Set<string>();

  const keywords = [
    'масса', 'массы', 'массовые', 'снаряженная', 'грузоподъемност', 'грузоподъёмност', 'нагрузка', 'нагрузки',
    'vazn', 'ogʻirlik', 'og\'irlik', 'massasi', 'massalari', 'yuk koʻtarish', 'yuk kotarish', 'yuk ko\'tarish', 'yuklama', 'yuklamasi',
    'weight', 'payload', 'curb', 'gross', 'gvw', 'gcw', 'chassis weight', 'axle load', 'bogie', 'load'
  ];

  grouped.forEach((g) => {
    const secTitleRu = (g.section.titleRu || '').toLowerCase();
    const secTitleUz = (g.section.titleUz || '').toLowerCase();
    const secTitleEn = (g.section.titleEn || '').toLowerCase();

    const isWeightSection = keywords.some(
      (k) => secTitleRu.includes(k) || secTitleUz.includes(k) || secTitleEn.includes(k)
    );

    g.specs.forEach((s) => {
      if (seenIds.has(s.id)) return;

      const keyUz = (s.keyUz || '').toLowerCase();
      const keyRu = (s.keyRu || '').toLowerCase();
      const keyEn = (s.keyEn || '').toLowerCase();

      const label = getLocalizedText(s, 'key', lang);
      const val = getLocalizedText(s, 'val', lang);

      if (!label || !label.trim() || !val || !val.trim()) return;

      const isWeightSpec =
        isWeightSection ||
        keywords.some((k) => keyUz.includes(k) || keyRu.includes(k) || keyEn.includes(k));

      if (isWeightSpec) {
        seenIds.add(s.id);

        let iconKey = 'weight';
        const lowerLabel = label.toLowerCase();
        if (
          lowerLabel.includes('грузоподъем') ||
          lowerLabel.includes('yuk ko') ||
          lowerLabel.includes('payload')
        ) {
          iconKey = 'payload';
        } else if (
          lowerLabel.includes('нагрузка') ||
          lowerLabel.includes('yuklama') ||
          lowerLabel.includes('axle') ||
          lowerLabel.includes('ось') ||
          lowerLabel.includes('осей') ||
          lowerLabel.includes('oʻq') ||
          lowerLabel.includes('o\'q')
        ) {
          iconKey = 'axle';
        } else if (
          lowerLabel.includes('снаряжен') ||
          lowerLabel.includes('soz holat') ||
          lowerLabel.includes('curb') ||
          lowerLabel.includes('unladen')
        ) {
          iconKey = 'curb';
        } else if (
          lowerLabel.includes('полная') ||
          lowerLabel.includes('toʻliq') ||
          lowerLabel.includes('to\'liq') ||
          lowerLabel.includes('gross')
        ) {
          iconKey = 'gross';
        }

        weightSpecs.push({
          id: s.id,
          label,
          value: val,
          iconKey,
        });
      }
    });
  });

  return weightSpecs;
}

/**
 * Extracts top 5-7 key specifications for highlight cards on Product Detail
 */
export function getTopKeySpecs(product: Product, lang: Language): { label: string; value: string; iconKey: string }[] {
  const grouped = getGroupedSpecs(product, lang);
  const allSpecs: { spec: TechSpec; label: string; value: string }[] = [];

  grouped.forEach(g => {
    g.specs.forEach(s => {
      allSpecs.push({
        spec: s,
        label: getLocalizedText(s, 'key', lang),
        value: getLocalizedText(s, 'val', lang)
      });
    });
  });

  // Priority targets
  const targetKeywords = [
    { keys: ['двигател', 'dvigatel', 'engine', 'модель двигател'], iconKey: 'engine' },
    { keys: ['мощност', 'quvvat', 'power', 'л.с.'], iconKey: 'power' },
    { keys: ['колесная формул', 'gʻildirak formul', 'wheel formula', 'формула'], iconKey: 'formula' },
    { keys: ['коробка', 'uzatmalar', 'gearbox', 'трансмисси'], iconKey: 'transmission' },
    { keys: ['полная масс', 'toʻliq mass', 'gross weight'], iconKey: 'weight' },
    { keys: ['грузоподъемност', 'yuk koʻtarish', 'payload'], iconKey: 'payload' },
    { keys: ['топлив', 'yoqilgʻi', 'fuel', 'бак'], iconKey: 'fuel' },
  ];

  const selected: { label: string; value: string; iconKey: string }[] = [];
  const usedIds = new Set<string>();

  targetKeywords.forEach(target => {
    if (selected.length >= 7) return;
    const found = allSpecs.find(item => {
      if (usedIds.has(item.spec.id)) return false;
      const l = item.label.toLowerCase();
      return target.keys.some(k => l.includes(k));
    });

    if (found) {
      usedIds.add(found.spec.id);
      selected.push({
        label: found.label,
        value: found.value,
        iconKey: target.iconKey
      });
    }
  });

  // Fill up to 6 if less than 5 found
  if (selected.length < 5) {
    for (const item of allSpecs) {
      if (selected.length >= 6) break;
      if (!usedIds.has(item.spec.id)) {
        usedIds.add(item.spec.id);
        selected.push({
          label: item.label,
          value: item.value,
          iconKey: 'spec'
        });
      }
    }
  }

  return selected;
}
