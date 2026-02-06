
export enum AppSection {
  WORKSPACE = 'WORKSPACE',
  SEARCH = 'SEARCH',
  LIBRARY = 'LIBRARY',
}

export interface Product {
  id: string;
  name: string;
  price: string;
  description: string;
  category: string;
  imagePrompt: string;
}

export interface ShopConfig {
  storeName: string;
  tagline: string;
  welcomeMessage: string;
  description: string;
  promotionalText: string;
  categories: string[];
  heroImagePrompt: string;
}

export interface AppState {
  isGenerating: boolean;
  shopConfig: ShopConfig | null;
  products: Product[];
  heroImageUrl: string | null;
  productImages: Record<string, string>;
  error: string | null;
}
