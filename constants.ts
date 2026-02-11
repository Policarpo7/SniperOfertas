import { TrackerTemplate } from './types';

// API Endpoints
export const ML_API_BASE = 'https://api.mercadolibre.com/sites/MLB';

// Templates configuration
// PREÇOS "IMPOSSÍVEIS" (Flipping Agressivo - ~25-30% abaixo da média de usados)
export const TRACKER_TEMPLATES = {
  [TrackerTemplate.IPHONE_11_12]: {
    name: 'iPhone 11 / 12 (Oportunidade)',
    defaultQuery: 'iPhone',
    suggestedMax: 1350, // Média real ~1700+
    exclude: ['pro max', 'icloud', 'bloqueado', 'peças', 'sucata', 'display', 'carcaça', 'vitrine', 'grade b'],
    include: ['64gb', '128gb', '256gb'],
  },
  [TrackerTemplate.PS4_SLIM]: {
    name: 'PS4 Slim Completo',
    defaultQuery: 'PlayStation 4 Slim',
    suggestedMax: 1000, // Média real ~1400+
    exclude: ['caixa vazia', 'manual', 'sucata', 'quebrado', 'defeito', 'skin', 'adesivo', 'fat', 'pro'],
    include: ['slim'],
  },
  [TrackerTemplate.NINTENDO_SWITCH]: {
    name: 'Nintendo Switch (V1/V2/OLED)',
    defaultQuery: 'Nintendo Switch',
    suggestedMax: 1200, // Média real ~1600+
    exclude: ['lite', 'jogos', 'case', 'pelicula', 'dock', 'fonte', 'caixa', 'manuais'],
    include: [],
  },
  [TrackerTemplate.GALAXY_S_SERIES]: {
    name: 'Galaxy S21/S22 (Top)',
    defaultQuery: 'Samsung Galaxy S21',
    suggestedMax: 1250, // Média real ~1600+
    exclude: ['trincado', 'peças', 'display', 'frontal', 'capa', 'pelicula', 'burn in', 'listra'],
    include: [],
  },
  [TrackerTemplate.RTX_3060]: {
    name: 'RTX 3060 (Sem Mineração)',
    defaultQuery: 'RTX 3060',
    suggestedMax: 1150, // Média real ~1500+
    exclude: ['caixa', 'manual', 'adesivo', 'mineração', 'rig', 'defeito', 'artefato', 'notebook'],
    include: [],
  }
};