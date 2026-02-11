import React, { useState } from 'react';
import { Send, CheckCircle } from 'lucide-react';

export const TelegramConfig: React.FC = () => {
  const [token, setToken] = useState('');
  const [chatId, setChatId] = useState('');
  const [saved, setSaved] = useState(false);

  const handleSave = () => {
    // In a real app, verify token via API
    setSaved(true);
    setTimeout(() => setSaved(false), 3000);
  };

  return (
    <div className="bg-card p-6 rounded-xl border border-gray-700 mt-8">
      <h3 className="text-lg font-bold text-white mb-4 flex items-center gap-2">
        <Send size={20} className="text-blue-400" />
        Configuração Telegram
      </h3>
      <p className="text-sm text-gray-400 mb-4">
        Para receber notificações no celular, crie um bot no @BotFather e insira os dados abaixo.
      </p>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div>
          <label className="block text-xs text-gray-500 mb-1">Bot Token</label>
          <input 
            type="password"
            className="w-full bg-darker border border-gray-600 rounded-lg p-2 text-white"
            placeholder="123456:ABC-DEF1234ghIkl-zyx57W2v1u123ew11"
            value={token}
            onChange={(e) => setToken(e.target.value)}
          />
        </div>
        <div>
          <label className="block text-xs text-gray-500 mb-1">Chat ID</label>
          <input 
            type="text"
            className="w-full bg-darker border border-gray-600 rounded-lg p-2 text-white"
            placeholder="123456789"
            value={chatId}
            onChange={(e) => setChatId(e.target.value)}
          />
        </div>
      </div>

      <button 
        onClick={handleSave}
        className="mt-4 px-4 py-2 bg-gray-700 hover:bg-gray-600 text-white rounded-lg text-sm flex items-center gap-2 transition-colors"
      >
        {saved ? <CheckCircle size={16} className="text-green-400" /> : null}
        {saved ? 'Salvo!' : 'Testar e Salvar'}
      </button>
    </div>
  );
};