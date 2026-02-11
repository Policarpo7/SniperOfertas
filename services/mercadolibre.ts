import { Condition, Platform, ProductItem, TrackerConfig } from '../types';
import { ML_API_BASE } from '../constants';

interface MLSearchResult {
  id: string;
  title: string;
  price: number;
  currency_id: string;
  permalink: string;
  thumbnail: string;
  condition: string;
  seller_address: {
    city: { name: string };
    state: { name: string };
  };
  seller: {
    id: number;
  };
}

/**
 * Busca itens na API oficial do Mercado Livre (Public Search)
 */
export const searchMercadoLivre = async (tracker: TrackerConfig): Promise<ProductItem[]> => {
  try {
    const encodedQuery = encodeURIComponent(tracker.query);
    // Limitando a 50 itens para poupar banda e simplificar a demo
    const response = await fetch(`${ML_API_BASE}/search?q=${encodedQuery}&limit=50&sort=price_asc`);
    
    if (!response.ok) {
      throw new Error(`ML API Error: ${response.statusText}`);
    }

    const data = await response.json();
    const results: MLSearchResult[] = data.results || [];

    return results
      .map(item => mapMLItemToDomain(item))
      .filter(item => applyFilters(item, tracker));

  } catch (error) {
    console.error("Erro ao buscar no ML:", error);
    return [];
  }
};

const mapMLItemToDomain = (mlItem: MLSearchResult): ProductItem => {
  return {
    id: mlItem.id,
    platform: Platform.ML,
    title: mlItem.title,
    price: mlItem.price,
    currency: mlItem.currency_id,
    permalink: mlItem.permalink,
    thumbnail: mlItem.thumbnail.replace('I.jpg', 'W.jpg'), // Tentativa de pegar imagem melhor
    condition: mlItem.condition === 'new' ? Condition.NEW : Condition.USED,
    location: `${mlItem.seller_address?.city?.name || 'Desconhecido'} - ${mlItem.seller_address?.state?.name || ''}`,
    sellerId: mlItem.seller?.id,
    timestamp: Date.now(),
  };
};

const applyFilters = (item: ProductItem, tracker: TrackerConfig): boolean => {
  const titleLower = item.title.toLowerCase();
  
  // 1. Filtro de Preço (Teto)
  if (item.price > tracker.maxPrice) return false;
  
  // 2. Filtro de Preço Mínimo (Evitar peças/cabos baratos que poluem a busca)
  const minPrice = tracker.minPrice || (tracker.maxPrice * 0.1); // Default 10% do teto
  if (item.price < minPrice) return false;

  // 3. Exclusões (Keywords negativas)
  if (tracker.keywordsToExclude.some(kw => titleLower.includes(kw.toLowerCase()))) {
    return false;
  }

  // 4. Inclusões (Keywords obrigatórias - se houver alguma definida)
  if (tracker.keywordsToInclude.length > 0) {
    const hasRequired = tracker.keywordsToInclude.some(kw => titleLower.includes(kw.toLowerCase()));
    if (!hasRequired) return false;
  }

  return true;
};