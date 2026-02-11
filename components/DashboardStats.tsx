import React from 'react';
import { DashboardStats } from '../types';
import { Activity, Search, DollarSign, Bell } from 'lucide-react';

interface Props {
  stats: DashboardStats;
}

const StatCard: React.FC<{ title: string; value: string | number; icon: React.ReactNode; color: string }> = ({ title, value, icon, color }) => (
  <div className="bg-card p-6 rounded-xl shadow-lg border border-gray-700 flex items-center gap-4">
    <div className={`p-3 rounded-full ${color} text-white`}>
      {icon}
    </div>
    <div>
      <p className="text-gray-400 text-sm">{title}</p>
      <h3 className="text-2xl font-bold text-white">{value}</h3>
    </div>
  </div>
);

export const DashboardStatsCard: React.FC<Props> = ({ stats }) => {
  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
      <StatCard 
        title="Rastreios Ativos" 
        value={stats.totalTrackers} 
        icon={<Activity size={24} />} 
        color="bg-blue-600"
      />
      <StatCard 
        title="Itens Analisados" 
        value={stats.totalItemsScanned} 
        icon={<Search size={24} />} 
        color="bg-purple-600"
      />
      <StatCard 
        title="Alertas Gerados" 
        value={stats.totalAlerts} 
        icon={<Bell size={24} />} 
        color="bg-yellow-600"
      />
      <StatCard 
        title="Lucro Potencial Est." 
        value={`R$ ${stats.potentialProfit.toLocaleString('pt-BR')}`} 
        icon={<DollarSign size={24} />} 
        color="bg-green-600"
      />
    </div>
  );
};