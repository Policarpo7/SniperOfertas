import React, { useState, useEffect } from 'react';
import { Alert, DashboardStats, TrackerConfig } from './types';
import { runTracker } from './services/engine';
import { analyzeDealWithAI } from './services/ai'; // Import AI service
import { DashboardStatsCard } from './components/DashboardStats';
import { TrackerList } from './components/TrackerList';
import { OpportunityFeed } from './components/OpportunityFeed';
import { AddTrackerModal } from './components/AddTrackerModal';
import { ManualCheckModal } from './components/ManualCheckModal';
import { TelegramConfig } from './components/TelegramConfig';
import { Crosshair, Plus, Github, Sparkles } from 'lucide-react';

const App: React.FC = () => {
  const [trackers, setTrackers] = useState<TrackerConfig[]>([]);
  const [alerts, setAlerts] = useState<Alert[]>([]);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isAIModalOpen, setIsAIModalOpen] = useState(false);
  const [loadingTrackerId, setLoadingTrackerId] = useState<string | null>(null);

  // Load from local storage on mount
  useEffect(() => {
    const savedTrackers = localStorage.getItem('sniper_trackers');
    if (savedTrackers) {
      setTrackers(JSON.parse(savedTrackers));
    }
    const savedAlerts = localStorage.getItem('sniper_alerts');
    if (savedAlerts) {
      setAlerts(JSON.parse(savedAlerts));
    }
  }, []);

  // Save to local storage on change
  useEffect(() => {
    localStorage.setItem('sniper_trackers', JSON.stringify(trackers));
  }, [trackers]);

  useEffect(() => {
    localStorage.setItem('sniper_alerts', JSON.stringify(alerts));
  }, [alerts]);

  const addTracker = (config: Omit<TrackerConfig, 'id' | 'active' | 'lastRun' | 'averagePrice7Days'>) => {
    const newTracker: TrackerConfig = {
      ...config,
      id: Math.random().toString(36).substr(2, 9),
      active: true,
      keywordsToExclude: config.keywordsToExclude || [],
      keywordsToInclude: config.keywordsToInclude || []
    };
    setTrackers(prev => [...prev, newTracker]);
  };

  const removeTracker = (id: string) => {
    setTrackers(prev => prev.filter(t => t.id !== id));
  };

  const toggleTracker = (id: string) => {
    setTrackers(prev => prev.map(t => t.id === id ? { ...t, active: !t.active } : t));
  };

  const executeTracker = async (id: string) => {
    const tracker = trackers.find(t => t.id === id);
    if (!tracker) return;

    setLoadingTrackerId(id);
    try {
      const { alerts: newAlerts, newAverage } = await runTracker(tracker);
      
      // Update tracker stats
      setTrackers(prev => prev.map(t => t.id === id ? { 
        ...t, 
        lastRun: Date.now(),
        averagePrice7Days: newAverage
      } : t));

      // 1. Add new alerts immediately to UI
      // avoiding duplicates
      let uniqueNewAlerts: Alert[] = [];
      setAlerts(prev => {
        const existingIds = new Set(prev.map(a => a.itemId));
        uniqueNewAlerts = newAlerts.filter(a => !existingIds.has(a.itemId));
        return [...uniqueNewAlerts, ...prev];
      });

      // 2. AUTO-ANALYSIS FOR "GOLD" PRODUCTS
      // If the item matches our target list, trigger AI automatically in background
      const goldKeywords = ['iphone', 'ps4', 'playstation 4', 'switch', 's21', 's22', 'rtx 3060', 'rtx3060'];
      
      // Limit automatic API calls to avoid rate limits (e.g. max 1 per run)
      const alertsToAutoAnalyze = uniqueNewAlerts.filter(a => 
        goldKeywords.some(k => a.itemTitle.toLowerCase().includes(k))
      ).slice(0, 1);

      if (alertsToAutoAnalyze.length > 0) {
        // Run AI for the top candidate
        const targetAlert = alertsToAutoAnalyze[0];
        // Don't await this blocking the UI, let it update state when done
        analyzeDealWithAI(targetAlert.itemTitle, targetAlert.itemPrice, 'Usado')
          .then(analysis => {
            setAlerts(prev => prev.map(a => a.id === targetAlert.id ? { ...a, aiAnalysis: analysis } : a));
          })
          .catch(err => console.error("Auto-AI Failed", err));
      }

    } catch (error) {
      console.error('Failed to run tracker', error);
    } finally {
      setLoadingTrackerId(null);
    }
  };

  const stats: DashboardStats = {
    totalTrackers: trackers.length,
    totalItemsScanned: trackers.reduce((acc, t) => acc + (t.itemCount || 0), 0), 
    totalAlerts: alerts.length,
    potentialProfit: alerts.reduce((acc, a) => acc + (a.itemPrice * 0.2), 0)
  };

  return (
    <div className="min-h-screen pb-10">
      {/* Header */}
      <header className="border-b border-gray-800 bg-darker sticky top-0 z-30">
        <div className="max-w-7xl mx-auto px-4 h-16 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="bg-blue-600 p-2 rounded-lg">
              <Crosshair size={24} className="text-white" />
            </div>
            <h1 className="text-xl font-bold tracking-tight text-white hidden sm:block">Sniper de Ofertas</h1>
          </div>
          <div className="flex items-center gap-2 sm:gap-4">
             <button 
               onClick={() => setIsAIModalOpen(true)}
               className="bg-purple-900/40 hover:bg-purple-900/60 text-purple-300 border border-purple-500/30 px-3 py-1.5 rounded-lg text-sm font-medium flex items-center gap-2 transition-all"
             >
               <Sparkles size={16} />
               <span className="hidden sm:inline">Análise Manual</span>
               <span className="sm:hidden">IA</span>
             </button>
             <span className="text-xs text-gray-500 hidden sm:inline-block">v1.2.0 (Auto-AI)</span>
             <a href="#" className="text-gray-400 hover:text-white transition-colors">
               <Github size={20} />
             </a>
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 py-8">
        
        <DashboardStatsCard stats={stats} />

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          
          {/* Left Column: Management */}
          <div className="lg:col-span-2 space-y-8">
            <div className="flex justify-between items-center">
              <h2 className="text-2xl font-bold text-white">Painel de Controle</h2>
              <button 
                onClick={() => setIsModalOpen(true)}
                className="bg-blue-600 hover:bg-blue-500 text-white px-4 py-2 rounded-lg font-medium flex items-center gap-2 transition-colors shadow-lg shadow-blue-900/20"
              >
                <Plus size={20} />
                Novo Rastreio
              </button>
            </div>

            <TrackerList 
              trackers={trackers} 
              onDelete={removeTracker} 
              onToggle={toggleTracker}
              onRunNow={executeTracker}
              loadingId={loadingTrackerId}
            />

            <TelegramConfig />
            
            <div className="bg-yellow-900/10 border border-yellow-900/30 p-4 rounded-xl">
               <h4 className="text-yellow-500 font-bold mb-2">Aviso Legal</h4>
               <p className="text-xs text-yellow-500/80 leading-relaxed">
                 Este aplicativo utiliza a API pública do Mercado Livre e simula dados da OLX. A análise de IA usa o Google Search Grounding para estimativas.
               </p>
            </div>
          </div>

          {/* Right Column: Feed */}
          <div className="lg:col-span-1">
            <OpportunityFeed alerts={alerts} />
          </div>

        </div>
      </main>

      <AddTrackerModal 
        isOpen={isModalOpen} 
        onClose={() => setIsModalOpen(false)} 
        onAdd={addTracker} 
      />
      
      <ManualCheckModal
        isOpen={isAIModalOpen}
        onClose={() => setIsAIModalOpen(false)}
      />
    </div>
  );
};

export default App;