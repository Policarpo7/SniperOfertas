import { Condition, Platform, ProductItem, TrackerConfig } from '../types';

/**
 * NOTA DE IMPLEMENTAÇÃO:
 * A OLX não possui uma API pública de busca (Search API) aberta para desenvolvedores independentes.
 * Scraping via browser (client-side) é bloqueado por CORS e scraping server-side viola os termos
 * se feito de forma agressiva.
 * 
 * Para demonstrar a funcionalidade da Dashboard, este serviço SIMULA resultados da OLX
 * baseados na query do rastreador, gerando dados plausíveis.
 */

const ADJECTIVES = ['Conservado', 'Impecável', 'Usado', 'Barato', 'Oportunidade', 'Único dono'];
const LOCATIONS = ['São Paulo - SP', 'Rio de Janeiro - RJ', 'Belo Horizonte - MG', 'Curitiba - PR', 'Brasília - DF'];

export const searchOLXSimulated = async (tracker: TrackerConfig): Promise<ProductItem[]> => {
  // Simula delay de network
  await new Promise(resolve => setTimeout(resolve, 800));

  const count = Math.floor(Math.random() * 5) + 2; // Gera entre 2 a 6 itens
  const items: ProductItem[] = [];

  for (let i = 0; i < count; i++) {
    const isNew = Math.random() > 0.8;
    const priceVariance = (Math.random() * 0.4) - 0.2; // +/- 20%
    const price = Math.floor(tracker.maxPrice * (1 + priceVariance));
    
    // Filtra preços muito irreais simulados
    if (price > tracker.maxPrice * 1.2 || price < tracker.maxPrice * 0.3) continue;

    const id = `olx-${Math.random().toString(36).substr(2, 9)}`;
    const adj = ADJECTIVES[Math.floor(Math.random() * ADJECTIVES.length)];
    
    items.push({
      id: id,
      platform: Platform.OLX,
      title: `${tracker.name} - ${adj} (Simulado)`,
      price: price,
      currency: 'BRL',
      permalink: '#', // Link fake
      thumbnail: 'https://picsum.photos/200',
      condition: isNew ? Condition.NEW : Condition.USED,
      location: LOCATIONS[Math.floor(Math.random() * LOCATIONS.length)],
      timestamp: Date.now(),
    });
  }

  return items;
};