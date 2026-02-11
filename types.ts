export enum Platform {
  ML = 'Mercado Livre',
  OLX = 'OLX',
}

export enum Condition {
  NEW = 'Novo',
  USED = 'Usado',
  NOT_SPECIFIED = 'Não especificado'
}

export interface ProductItem {
  id: string;
  platform: Platform;
  title: string;
  price: number;
  currency: string;
  permalink: string;
  thumbnail: string;
  condition: Condition;
  location: string;
  sellerId?: string | number;
  timestamp: number;
}

export interface PriceHistoryPoint {
  date: string;
  price: number;
}

export enum TrackerTemplate {
  IPHONE_11_12 = 'IPHONE_11_12',
  PS4_SLIM = 'PS4_SLIM',
  NINTENDO_SWITCH = 'NINTENDO_SWITCH',
  GALAXY_S_SERIES = 'GALAXY_S_SERIES',
  RTX_3060 = 'RTX_3060'
}

export interface TrackerConfig {
  id: string;
  name: string;
  query: string;
  template: TrackerTemplate;
  maxPrice: number; // Teto
  minPrice?: number; // Ignorar peças/sucata
  active: boolean;
  lastRun?: number;
  itemCount?: number;
  averagePrice7Days?: number;
  keywordsToExclude: string[];
  keywordsToInclude: string[];
}

export interface AIAnalysisResult {
  text: string;
  sources: { title: string; uri: string }[];
}

export interface Alert {
  id: string;
  trackerId: string;
  itemId: string;
  itemTitle: string;
  itemPrice: number;
  reason: string; // e.g. "20% below average"
  timestamp: number;
  read: boolean;
  link: string;
  platform: Platform;
  aiAnalysis?: AIAnalysisResult; // New field for auto-analysis
}

export interface DashboardStats {
  totalTrackers: number;
  totalItemsScanned: number;
  totalAlerts: number;
  potentialProfit: number;
}