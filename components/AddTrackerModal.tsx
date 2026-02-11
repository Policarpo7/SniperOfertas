import React, { useState } from 'react';
import { TRACKER_TEMPLATES } from '../constants';
import { TrackerConfig, TrackerTemplate } from '../types';
import { X, Plus, Target } from 'lucide-react';

interface Props {
  isOpen: boolean;
  onClose: () => void;
  onAdd: (config: Omit<TrackerConfig, 'id' | 'active' | 'lastRun' | 'averagePrice7Days'>) => void;
}

export const AddTrackerModal: React.FC<Props> = ({ isOpen, onClose, onAdd }) => {
  const [selectedTemplate, setSelectedTemplate] = useState<TrackerTemplate>(TrackerTemplate.IPHONE_11_12);
  const [price, setPrice] = useState<number>(TRACKER_TEMPLATES[TrackerTemplate.IPHONE_11_12].suggestedMax);

  if (!isOpen) return null;

  const handleTemplateChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    const tmplKey = e.target.value as TrackerTemplate;
    setSelectedTemplate(tmplKey);
    setPrice(TRACKER_TEMPLATES[tmplKey].suggestedMax);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const template = TRACKER_TEMPLATES[selectedTemplate];
    
    onAdd({
      name: template.name,
      template: selectedTemplate,
      query: template.defaultQuery,
      maxPrice: Number(price),
      minPrice: Number(price) * 0.1, // 10% do teto para evitar lixo
      keywordsToExclude: [...template.exclude],
      keywordsToInclude: [...template.include],
    });
    onClose();
  };

  const currentTemplate = TRACKER_TEMPLATES[selectedTemplate];

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 backdrop-blur-sm">
      <div className="bg-darker border border-gray-700 w-full max-w-md rounded-2xl p-6 shadow-2xl relative overflow-hidden">
        {/* Decorative background element */}
        <div className="absolute top-0 right-0 p-4 opacity-10">
          <Target size={120} className="text-blue-500" />
        </div>

        <div className="flex justify-between items-center mb-6 relative z-10">
          <h2 className="text-2xl font-bold text-white">Configurar Sniper</h2>
          <button onClick={onClose} className="text-gray-400 hover:text-white">
            <X size={24} />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-6 relative z-10">
          <div>
            <label className="block text-sm font-medium text-gray-300 mb-2">Produto Alvo (Lista Fechada)</label>
            <select 
              className="w-full bg-card border border-gray-600 rounded-xl p-4 text-white focus:ring-2 focus:ring-blue-500 outline-none text-lg"
              value={selectedTemplate}
              onChange={handleTemplateChange}
            >
              {Object.entries(TRACKER_TEMPLATES).map(([key, tmpl]) => (
                <option key={key} value={key}>{tmpl.name}</option>
              ))}
            </select>
            <p className="text-xs text-gray-500 mt-2 ml-1">
              *Apenas produtos de alta liquidez permitidos.
            </p>
          </div>

          <div className="bg-card/50 p-4 rounded-xl border border-gray-700">
            <label className="block text-sm text-blue-400 font-bold mb-1 flex justify-between">
              <span>Definir "Preço Impossível" (Teto)</span>
              <span className="text-gray-500 font-normal text-xs">Max Pago</span>
            </label>
            <div className="relative">
              <span className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400 font-mono">R$</span>
              <input 
                type="number" 
                required
                min="100"
                className="w-full bg-darker border border-gray-600 rounded-lg p-3 pl-10 text-white focus:ring-2 focus:ring-blue-500 outline-none font-mono text-xl font-bold"
                value={price}
                onChange={(e) => setPrice(Number(e.target.value))}
              />
            </div>
            <p className="text-[10px] text-gray-400 mt-2 leading-relaxed">
              O sistema só alertará produtos abaixo deste valor.
              <br/>
              <span className="text-yellow-500">Sugestão da IA para lucro rápido: R$ {currentTemplate.suggestedMax}</span>
            </p>
          </div>

          <div className="bg-blue-900/10 p-3 rounded-lg border border-blue-500/20">
             <ul className="text-xs text-blue-200/80 space-y-1">
                <li>• Monitoramento simultâneo ML & OLX</li>
                <li>• Filtro automático de sucata e peças</li>
                <li>• Análise de IA automática se detectar oportunidade</li>
             </ul>
          </div>

          <button 
            type="submit" 
            className="w-full bg-gradient-to-r from-blue-600 to-blue-700 hover:from-blue-500 hover:to-blue-600 text-white font-bold py-4 rounded-xl flex items-center justify-center gap-2 transition-transform active:scale-95 shadow-lg shadow-blue-900/20"
          >
            <Plus size={20} />
            Iniciar Rastreamento
          </button>
        </form>
      </div>
    </div>
  );
};