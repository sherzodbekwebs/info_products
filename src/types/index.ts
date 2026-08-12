export type Language = 'uz' | 'ru' | 'en';

export interface Category {
  id: string;
  titleRu: string;
  titleUz: string;
  titleEn: string;
  icon: string | null;
  order: number;
  isActive: boolean;
}

export interface Brand {
  id: string;
  name: string;
  logo: string | null;
  isActive: boolean;
}

export interface TechSpecSection {
  id: string;
  titleRu: string;
  titleUz: string;
  titleEn: string;
  icon: string | null;
  isActive: boolean;
  order: number;
}

export interface TechSpec {
  id: string;
  productId: string;
  sectionId: string;
  keyRu: string;
  keyUz: string;
  keyEn: string;
  valRu: string;
  valUz: string;
  valEn: string;
  order: number;
  isActive?: boolean;
  section: TechSpecSection;
}

export interface Product {
  id: string;
  slug: string;
  titleRu: string;
  titleUz: string;
  titleEn: string;
  contentRu: string;
  contentUz: string;
  contentEn: string;
  price: string | number;
  qrCodeNumber?: string;
  image: string;
  bannerImage?: string;
  gallery?: string[];
  order: number;
  isActive: boolean;
  inStock: boolean;
  categoryId: string;
  brandId: string;
  category: Category;
  brand: Brand;
  advantages?: any[];
  techSpecs: TechSpec[];
}

export interface FilterState {
  search: string;
  categoryId: string;
  wheelFormula: string;
  brandId: string;
  sortBy: 'default' | 'price-asc' | 'price-desc' | 'name';
}

export interface LeasingParams {
  termMonths: number;
  downPaymentPercent: number;
  interestRateAnnual: number;
  insuranceRateAnnual: number;
  productPrice: number;
}

export interface PaymentScheduleItem {
  month: number;
  startingBalance: number;
  principalPayment: number;
  interestPayment: number;
  insurancePayment: number;
  totalMonthlyPayment: number;
  endingBalance: number;
}

export interface GroupedSpecs {
  section: TechSpecSection;
  specs: TechSpec[];
}

export interface KeySpecCard {
  label: string;
  value: string;
  iconName: string;
}
