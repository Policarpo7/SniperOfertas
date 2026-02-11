import React, { useState } from 'react';
import { Alert, Platform, AIAnalysisResult } from '../types';
import { ExternalLink, ShoppingBag, AlertTriangle, Clock, Sparkles, ChevronDown, ChevronUp, SearchCheck } from 'lucide-react';
import { analyzeDealWithAI } from '../services/ai';

interface Props {
  alerts: Alert[];
}

const AlertItem: React.FC<{ alert: Alert }> = ({ alert }) => {
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [expanded, setExpanded] = useState(false);
  
  // Use local state if manually triggered, otherwise use the prop from alert
  const [localAnalysis, setLocalAnalysis] = useState<AIAnalysisResult | null>(null);
  
  const analysis = alert.aiAnalysis || localAnalysis;

  const handleAnalyze = async () => {
    if (analysis) {
      setExpanded(!expanded);
      return;
    }

    setIsAnalyzing(true);
    setError(null);
    try {
      const result = await analyzeDealWithAI(alert.itemTitle, alert.itemPrice, 'Usado');
      setLocalAnalysis(result);
      setExpanded(true);
    } catch (err) {
      setError('Não foi possível realizar a análise.');
    } finally {
      setIsAnalyzing(false);
    }
  };

  return (
    <div className={`bg-card p-4 rounded-xl border border-t-gray-700 border-r-gray-700 border-b-gray-700 shadow-lg relative group transition-all ${
      analysis ? 'border-l-4 border-l-purple-500 bg-purple-900/10' : 'border-l-4 border-l-yellow-500'
    }`}>
      <div className="flex justify-between items-start">
        <div className="flex-1">
          <div className="flex items-center gap-2 mb-1">
              <span className={`text-[10px] font-bold px-1.5 py-0.5 rounded uppercase ${alert.platform === Platform.ML ? 'bg-[#ffe600] text-black' : 'bg-[#6e0ad6] text-white'}`}>
              {alert.platform}
              </span>
              <span className="text-gray-400 text-xs flex items-center gap-1">
              <Clock size={10} />
              {new Date(alert.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
              </span>
              {alert.aiAnalysis && (
                <span className="text-[10px] bg-purple-500/20 text-purple-300 px-1.5 py-0.5 rounded border border-purple-500/30 flex items-center gap-1 animate-pulse">
                  <Sparkles size={8} /> Auto-IA
                </span>
              )}
          </div>
          <h4 className="font-semibold text-white line-clamp-1 mr-8">{alert.itemTitle}</h4>
          <div className="flex items-baseline gap-2 mt-1">
            <span className="text-2xl font-bold text-green-400">R$ {alert.itemPrice.toLocaleString('pt-BR')}</span>
            {!analysis && (
              <span className="text-xs text-yellow-500 flex items-center gap-1">
                <AlertTriangle size={12} />
                {alert.reason}
              </span>
            )}
          </div>
          
          <div className="mt-3">
             {analysis ? (
               <button 
                 onClick={() => setExpanded(!expanded)}
                 className="w-full text-left bg-darker/50 hover:bg-darker rounded-lg p-2 border border-purple-500/30 transition-colors group/btn"
               >
                 <div className="flex items-center justify-between mb-1">
                   <div className="flex items-center gap-2 text-purple-400 font-bold text-xs uppercase">
                     <Sparkles size={12} />
                     Veredito Tubarão
                   </div>
                   {expanded ? <ChevronUp size={14} className="text-gray-500" /> : <ChevronDown size={14} className="text-gray-500" />}
                 </div>
                 <p className="text-xs text-gray-300 line-clamp-1 font-medium">
                   {analysis.text.split('\n').find(l => l.includes('VEREDITO'))?.replace(/\*\*/g, '') || "Ver análise completa"}
                 </p>
               </button>
             ) : (
                <button 
                  onClick={handleAnalyze}
                  disabled={isAnalyzing}
                  className="w-full text-xs font-medium flex items-center justify-center gap-2 px-3 py-2 rounded-lg border bg-gradient-to-r from-gray-800 to-gray-700 hover:from-purple-900/40 hover:to-indigo-900/40 border-gray-600 text-gray-200 hover:border-purple-500 hover:text-white transition-all"
                >
                  {isAnalyzing ? (
                    <span className="animate-spin mr-1">⚡</span>
                  ) : (
                    <Sparkles size={14} className="text-purple-500" />
                  )}
                  {isAnalyzing ? 'Analisando...' : 'Comparar Preço de Mercado'}
                </button>
             )}
          </div>
        </div>
        
        <a 
          href={alert.link} 
          target="_blank" 
          rel="noreferrer"
          className="ml-2 p-2 bg-blue-600 hover:bg-blue-500 rounded-full text-white transition-colors flex-shrink-0"
        >
          <ExternalLink size={16} />
        </a>
      </div>

      {expanded && analysis && (
        <div className="mt-3 pt-3 border-t border-gray-700 animate-in fade-in slide-in-from-top-1">
          <div className="text-sm text-gray-300 leading-relaxed whitespace-pre-wrap bg-darker p-3 rounded-lg border border-gray-700/50 font-mono text-xs">
            {analysis.text}
          </div>

          {analysis.sources.length > 0 && (
            <div className="mt-3">
              <p className="text-[10px] uppercase font-bold text-blue-400 mb-2 flex items-center gap-1">
                <SearchCheck size={12} />
                Links para verificar Preço Normal:
              </p>
              <div className="grid gap-2">
                {analysis.sources.slice(0, 3).map((source, idx) => (
                  <a 
                    key={idx}
                    href={source.uri}
                    target="_blank"
                    rel="noreferrer"
                    className="flex items-center justify-between text-xs bg-gray-800/50 hover:bg-gray-700 px-3 py-2 rounded border border-gray-700 transition-colors group/link"
                  >
                    <span className="truncate text-gray-300 pr-2 group-hover/link:text-blue-300">{source.title}</span>
                    <ExternalLink size={10} className="text-gray-500 group-hover/link:text-blue-400" />
                  </a>
                ))}
              </div>
            </div>
          )}
        </div>
      )}
      
      {error && (
        <div className="mt-2 text-xs text-red-400 bg-red-900/20 p-2 rounded">
          {error}
        </div>
      )}
    </div>
  );
};

export const OpportunityFeed: React.FC<Props> = ({ alerts }) => {
  if (alerts.length === 0) {
    return (
      <div className="bg-card p-6 rounded-xl border border-gray-700 text-center h-full">
        <div className="flex justify-center mb-4 text-gray-600">
          <ShoppingBag size={48} />
        </div>
        <h3 className="text-xl font-bold text-gray-300">Sem oportunidades no momento</h3>
        <p className="text-gray-500 mt-2">O sniper está aguardando novas ofertas surgirem.</p>
      </div>
    );
  }

  // Sort by newest
  const sortedAlerts = [...alerts].sort((a, b) => b.timestamp - a.timestamp);

  return (
    <div className="space-y-4">
      <div className="flex justify-between items-center mb-2">
        <h2 className="text-xl font-bold text-white">Feed de Oportunidades</h2>
        <span className="text-xs bg-yellow-500/20 text-yellow-400 px-2 py-1 rounded-full animate-pulse">
          Ao Vivo
        </span>
      </div>
      
      <div className="space-y-3 max-h-[600px] overflow-y-auto pr-2 custom-scrollbar">
        {sortedAlerts.map((alert) => (
          <AlertItem key={alert.id} alert={alert} />
        ))}
      </div>
    </div>
  );
};