import React, { useState } from 'react';
import { X, Sparkles, ExternalLink, Calculator, SearchCheck } from 'lucide-react';
import { AIAnalysisResult } from '../types';
import { analyzeDealWithAI } from '../services/ai';

interface Props {
  isOpen: boolean;
  onClose: () => void;
}

export const ManualCheckModal: React.FC<Props> = ({ isOpen, onClose }) => {
  const [productName, setProductName] = useState('');
  const [price, setPrice] = useState<number | ''>('');
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [result, setResult] = useState<AIAnalysisResult | null>(null);

  if (!isOpen) return null;

  const handleAnalyze = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!productName || !price) return;

    setIsAnalyzing(true);
    setResult(null);

    try {
      const analysis = await analyzeDealWithAI(productName, Number(price), 'Usado');
      setResult(analysis);
    } catch (error) {
      console.error(error);
    } finally {
      setIsAnalyzing(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-sm p-4">
      <div className="bg-darker border border-gray-700 w-full max-w-2xl rounded-2xl p-6 shadow-2xl flex flex-col max-h-[90vh]">
        <div className="flex justify-between items-center mb-6">
          <h2 className="text-2xl font-bold text-white flex items-center gap-2">
            <Calculator className="text-purple-500" />
            Calculadora de Oportunidade
          </h2>
          <button onClick={onClose} className="text-gray-400 hover:text-white">
            <X size={24} />
          </button>
        </div>

        <div className="overflow-y-auto custom-scrollbar pr-2">
          <form onSubmit={handleAnalyze} className="space-y-4 mb-6">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div className="md:col-span-2">
                <label className="block text-sm text-gray-400 mb-1">Produto (Ex: PS4 Slim 500GB)</label>
                <input 
                  type="text" 
                  required
                  className="w-full bg-card border border-gray-600 rounded-lg p-3 text-white focus:ring-2 focus:ring-purple-500 outline-none"
                  value={productName}
                  onChange={(e) => setProductName(e.target.value)}
                  placeholder="Nome do item..."
                />
              </div>
              <div>
                <label className="block text-sm text-gray-400 mb-1">Preço (R$)</label>
                <input 
                  type="number" 
                  required
                  className="w-full bg-card border border-gray-600 rounded-lg p-3 text-white focus:ring-2 focus:ring-purple-500 outline-none font-mono"
                  value={price}
                  onChange={(e) => setPrice(Number(e.target.value))}
                  placeholder="0.00"
                />
              </div>
            </div>

            <button 
              type="submit" 
              disabled={isAnalyzing}
              className="w-full bg-gradient-to-r from-purple-700 to-indigo-700 hover:from-purple-600 hover:to-indigo-600 text-white font-bold py-3 rounded-xl flex items-center justify-center gap-2 transition-transform active:scale-95 disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {isAnalyzing ? (
                <>
                  <span className="animate-spin text-xl">⚡</span> 
                  Consultando Mercado...
                </>
              ) : (
                <>
                  <Sparkles size={20} />
                  Analisar Viabilidade
                </>
              )}
            </button>
          </form>

          {result && (
            <div className="bg-card/50 rounded-xl border border-purple-500/30 p-6 animate-in fade-in slide-in-from-bottom-4">
              <div className="flex items-center gap-2 mb-4 text-purple-400 font-bold text-lg border-b border-gray-700 pb-2">
                <Sparkles size={20} />
                <span>Veredito da IA</span>
              </div>
              
              <div className="text-gray-200 leading-relaxed whitespace-pre-wrap font-mono text-xs">
                {result.text}
              </div>

              {result.sources.length > 0 && (
                <div className="mt-6 pt-4 border-t border-gray-700/50">
                   <p className="text-[10px] uppercase font-bold text-blue-400 mb-2 flex items-center gap-1">
                    <SearchCheck size={12} />
                    Links para verificar Preço Normal:
                  </p>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                    {result.sources.slice(0, 4).map((source, idx) => (
                      <a 
                        key={idx}
                        href={source.uri}
                        target="_blank"
                        rel="noreferrer"
                        className="flex items-center justify-between text-xs bg-gray-800 hover:bg-gray-700 px-3 py-2 rounded border border-gray-700 transition-colors group"
                      >
                        <span className="truncate text-blue-300 pr-2">{source.title}</span>
                        <ExternalLink size={12} className="text-gray-500 opacity-0 group-hover:opacity-100" />
                      </a>
                    ))}
                  </div>
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};