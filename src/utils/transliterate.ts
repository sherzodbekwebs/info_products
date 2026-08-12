/**
 * Bidirectional Uzbek / Russian Cyrillic <-> Latin transliteration helper
 * to enable seamless search across scripts (e.g. "sedelnyy" <-> "седельный", "tyagach" <-> "тягач")
 */

const cyrToLatMap: Record<string, string> = {
  'а': 'a', 'б': 'b', 'в': 'v', 'г': 'g', 'д': 'd', 'е': 'e', 'ё': 'yo', 'ж': 'j',
  'з': 'z', 'и': 'i', 'й': 'y', 'к': 'k', 'л': 'l', 'м': 'm', 'н': 'n', 'о': 'o',
  'п': 'p', 'р': 'r', 'с': 's', 'т': 't', 'у': 'u', 'ф': 'f', 'х': 'x', 'ц': 'ts',
  'ч': 'ch', 'ш': 'sh', 'щ': 'shch', 'ъ': '', 'ы': 'y', 'ь': '', 'э': 'e', 'ю': 'yu',
  'я': 'ya', 'ў': "o'", 'қ': 'q', 'ғ': "g'", 'ҳ': 'h'
};

const latToCyrMap: Record<string, string> = {
  'ch': 'ч', 'sh': 'ш', 'yo': 'ё', 'yu': 'ю', 'ya': 'я', 'ts': 'ц',
  'a': 'а', 'b': 'б', 'v': 'в', 'g': 'г', 'd': 'д', 'e': 'е', 'j': 'ж',
  'z': 'з', 'i': 'и', 'y': 'й', 'k': 'к', 'l': 'л', 'm': 'м', 'n': 'н',
  'o': 'о', 'p': 'п', 'r': 'р', 's': 'с', 't': 'т', 'u': 'у', 'f': 'ф',
  'x': 'х', 'h': 'ҳ', 'q': 'қ'
};

export function toLatin(text: string): string {
  if (!text) return '';
  let str = text.toLowerCase();
  // Replace Cyrillic 'х' with Latin 'x' for wheel formulas like 4х2 -> 4x2
  str = str.replace(/(\d)х(\d)/g, '$1x$2');
  
  let res = '';
  for (let i = 0; i < str.length; i++) {
    const ch = str[i];
    res += cyrToLatMap[ch] !== undefined ? cyrToLatMap[ch] : ch;
  }
  return res;
}

export function toCyrillic(text: string): string {
  if (!text) return '';
  let str = text.toLowerCase();
  // Replace multi-char combinations first
  str = str.replace(/ch/g, 'ч').replace(/sh/g, 'ш').replace(/yo/g, 'ё')
           .replace(/yu/g, 'ю').replace(/ya/g, 'я').replace(/ts/g, 'ц');
           
  let res = '';
  for (let i = 0; i < str.length; i++) {
    const ch = str[i];
    res += latToCyrMap[ch] !== undefined ? latToCyrMap[ch] : ch;
  }
  return res;
}

/**
 * Normalizes query and target text into comparable search tokens
 */
export function normalizeSearchText(text: string): string {
  if (!text) return '';
  const clean = text.toLowerCase()
    .replace(/[\/\-\_\,\.]/g, ' ')
    .replace(/(\d)х(\d)/g, '$1x$2');
  
  const latinVersion = toLatin(clean);
  const cyrillicVersion = toCyrillic(clean);
  
  return `${clean} ${latinVersion} ${cyrillicVersion}`;
}

export function matchesSearch(targetText: string, query: string): boolean {
  if (!query || !query.trim()) return true;
  if (!targetText) return false;
  
  const normQuery = query.trim().toLowerCase().replace(/(\d)х(\d)/g, '$1x$2');
  const latQuery = toLatin(normQuery);
  const cyrQuery = toCyrillic(normQuery);
  
  const normTarget = normalizeSearchText(targetText);
  
  return normTarget.includes(normQuery) || 
         normTarget.includes(latQuery) || 
         normTarget.includes(cyrQuery);
}

/**
 * Extract Wheel Formula from text or techSpecs (e.g. 4x2, 6x4, 6x6, 8x4)
 */
export function extractWheelFormula(product: any): string {
  const combined = `${product.titleRu || ''} ${product.titleUz || ''} ${product.titleEn || ''}`;
  const match = combined.match(/\b([2468]\s*[xх]\s*[2468](\s*[xх]\s*[2468])?)\b/i);
  if (match) {
    return match[1].toLowerCase().replace(/\s+/g, '').replace('х', 'x');
  }
  
  if (product.techSpecs && Array.isArray(product.techSpecs)) {
    for (const spec of product.techSpecs) {
      const key = `${spec.keyRu || ''} ${spec.keyUz || ''}`.toLowerCase();
      if (key.includes('формула') || key.includes('formula')) {
        const val = `${spec.valRu || ''} ${spec.valUz || ''}`.trim();
        const fMatch = val.match(/\b([2468]\s*[xх]\s*[2468](\s*[xх]\s*[2468])?)\b/i);
        if (fMatch) {
          return fMatch[1].toLowerCase().replace(/\s+/g, '').replace('х', 'x');
        }
      }
    }
  }
  
  return '';
}
