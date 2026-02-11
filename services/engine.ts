import { Alert, Platform, ProductItem, TrackerConfig } from '../types';
import { searchMercadoLivre } from './mercadolibre';
import { searchOLXSimulated } from './olxSimulated';

/**
 * Executa o rastreio para uma configuração específica
 */
export const runTracker = async (tracker: TrackerConfig): Promise<{ items: ProductItem[], alerts: Alert[], newAverage: number }> => {
  // 1. Buscar em ambas as plataformas
  const [mlItems, olxItems] = await Promise.all([
    searchMercadoLivre(tracker),
    searchOLXSimulated(tracker)
  ]);

  const allItems = [...mlItems, ...olxItems];
  
  // 2. Calcular Estatísticas Básicas
  if (allItems.length === 0) {
    return { items: [], alerts: [], newAverage: 0 };
  }

  const totalPrice = allItems.reduce((acc, item) => acc + item.price, 0);
  const averagePrice = totalPrice / allItems.length;

  // 3. Analisar Oportunidades
  const alerts: Alert[] = [];

  allItems.forEach(item => {
    let reason = '';
    let isOpportunity = false;

    // Regra A: Preço muito abaixo da média (15% ou mais)
    const discount = ((averagePrice - item.price) / averagePrice) * 100;
    
    // Regra B: Abaixo do Teto (já filtrado na busca, mas reforçando lógica de oportunidade)
    const belowMax = item.price <= tracker.maxPrice;

    if (discount >= 15 && belowMax) {
      reason = `Preço ${discount.toFixed(1)}% abaixo da média de R$ ${averagePrice.toFixed(0)}`;
      isOpportunity = true;
    } else if (item.price <= tracker.maxPrice * 0.8) {
      reason = `Super oferta: 20% abaixo do seu teto definido`;
      isOpportunity = true;
    }

    if (isOpportunity) {
      alerts.push({
        id: `alert-${item.id}-${Date.now()}`,
        trackerId: tracker.id,
        itemId: item.id,
        itemTitle: item.title,
        itemPrice: item.price,
        reason: reason,
        timestamp: Date.now(),
        read: false,
        link: item.permalink,
        platform: item.platform,
      });
    }
  });

  return {
    items: allItems,
    alerts,
    newAverage: averagePrice
  };
};