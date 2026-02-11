import { GoogleGenAI } from "@google/genai";
import { AIAnalysisResult } from '../types';

// Inicializa a API com a chave do ambiente
const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

export const analyzeDealWithAI = async (productTitle: string, price: number, condition: string): Promise<AIAnalysisResult> => {
  try {
    const prompt = `
      CONTEXTO: Sou revendedor (flipper). Encontrei este item e preciso saber o preço REAL de mercado para saber se é um erro de preço ou oportunidade.
      
      ITEM: "${productTitle}"
      PREÇO DO ANÚNCIO: R$ ${price}
      CONDIÇÃO: ${condition}

      TAREFA:
      1. Pesquise no Google: "preço usado ${productTitle} mercado livre olx".
      2. Ignore preços de lojas oficiais. Busque preços de pessoas vendendo (usados).
      3. Identifique a Média de Preço Real (Preço Normal).

      RESPOSTA (Markdown Obrigatório):
      
      **💰 VEREDITO:** [COMPRA IMEDIATA] (se lucro > 30%) ou [PREÇO NORMAL] ou [CUIDADO]
      
      **📊 Comparativo de Preço:**
      *   **Preço Normal de Mercado:** R$ [Média encontrada nas fontes]
      *   **Preço deste Anúncio:** R$ ${price}
      *   **Diferença:** R$ [Média - ${price}] ([X]% abaixo)
      
      **📝 Conclusão Rápida:** [Vale a pena? É fácil de revender?]
    `;

    const response = await ai.models.generateContent({
      model: "gemini-3-flash-preview",
      contents: prompt,
      config: {
        tools: [{ googleSearch: {} }],
        temperature: 0.1, // Zero criatividade, apenas dados
      },
    });

    // Extração segura do texto
    const text = response.text || "Não foi possível gerar uma análise.";

    // Extração das fontes de aterramento (Grounding)
    const sources: { title: string; uri: string }[] = [];
    
    // Verifica chunks de grounding para extrair URLs
    const chunks = response.candidates?.[0]?.groundingMetadata?.groundingChunks;
    if (chunks) {
      chunks.forEach((chunk: any) => {
        if (chunk.web?.uri && chunk.web?.title) {
          sources.push({
            title: chunk.web.title,
            uri: chunk.web.uri
          });
        }
      });
    }

    return { text, sources };

  } catch (error) {
    console.error("Erro na análise de IA:", error);
    return { 
      text: "⚠️ A IA não conseguiu validar o preço de mercado agora. Verifique manualmente.", 
      sources: [] 
    };
  }
};