import React from 'react';
import { TrackerConfig } from '../types';
import { Trash2, RefreshCw, PlayCircle, PauseCircle } from 'lucide-react';

interface Props {
  trackers: TrackerConfig[];
  onDelete: (id: string) => void;
  onToggle: (id: string) => void;
  onRunNow: (id: string) => void;
  loadingId: string | null;
}

export const TrackerList: React.FC<Props> = ({ trackers, onDelete, onToggle, onRunNow, loadingId }) => {
  if (trackers.length === 0) {
    return (
      <div className="text-center py-10 bg-card rounded-xl border border-dashed border-gray-600">
        <p className="text-gray-400">Nenhum rastreio configurado. Adicione um para começar.</p>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <h2 className="text-xl font-bold text-white mb-4">Meus Rastreios</h2>
      <div className="grid grid-cols-1 gap-4">
        {trackers.map((tracker) => (
          <div key={tracker.id} className="bg-card p-4 rounded-xl border border-gray-700 flex flex-col sm:flex-row items-center justify-between gap-4">
            <div className="flex-1">
              <div className="flex items-center gap-2">
                <h3 className="font-semibold text-lg text-white">{tracker.name}</h3>
                <span className={`text-xs px-2 py-0.5 rounded-full ${tracker.active ? 'bg-green-500/20 text-green-400' : 'bg-red-500/20 text-red-400'}`}>
                  {tracker.active ? 'Ativo' : 'Pausado'}
                </span>
              </div>
              <p className="text-sm text-gray-400 mt-1">
                Teto: <span className="text-green-400 font-mono">R$ {tracker.maxPrice}</span> | 
                Média 7d: <span className="text-blue-400 font-mono">R$ {tracker.averagePrice7Days ? tracker.averagePrice7Days.toFixed(0) : '-'}</span>
              </p>
              <div className="flex gap-2 mt-2">
                {tracker.keywordsToExclude.length > 0 && (
                   <span className="text-xs text-red-400 bg-red-900/20 px-1 rounded">-{tracker.keywordsToExclude.length} exclud.</span>
                )}
                {tracker.keywordsToInclude.length > 0 && (
                   <span className="text-xs text-blue-400 bg-blue-900/20 px-1 rounded">+{tracker.keywordsToInclude.length} includ.</span>
                )}
              </div>
            </div>

            <div className="flex items-center gap-2">
               <button 
                onClick={() => onRunNow(tracker.id)}
                disabled={!!loadingId}
                className={`p-2 rounded-lg transition-colors ${loadingId === tracker.id ? 'bg-yellow-600 animate-pulse' : 'bg-gray-700 hover:bg-gray-600'}`}
                title="Rodar agora"
              >
                <RefreshCw size={18} className={loadingId === tracker.id ? 'animate-spin' : ''} />
              </button>
              
              <button 
                onClick={() => onToggle(tracker.id)}
                className="p-2 bg-gray-700 hover:bg-gray-600 rounded-lg text-gray-300 transition-colors"
                title={tracker.active ? "Pausar" : "Ativar"}
              >
                {tracker.active ? <PauseCircle size={18} /> : <PlayCircle size={18} />}
              </button>

              <button 
                onClick={() => onDelete(tracker.id)}
                className="p-2 bg-red-900/30 hover:bg-red-900/50 text-red-400 rounded-lg transition-colors"
                title="Excluir"
              >
                <Trash2 size={18} />
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};