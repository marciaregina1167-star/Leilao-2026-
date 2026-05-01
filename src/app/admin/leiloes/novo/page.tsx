'use client';

import { useState } from 'react';
import { supabase } from '@/lib/supabase';
import { useRouter } from 'next/navigation';
import { Gavel, Calendar, ArrowLeft, Save } from 'lucide-react';

export default function NewAuctionPage() {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [formData, setFormData] = useState({
    title: '',
    start_date: '',
    end_date: '',
    status: 'futuro'
  });

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);

    const { error } = await supabase.from('auctions').insert([formData]);

    if (error) {
      alert("Erro ao criar leilão: " + error.message);
    } else {
      alert("Leilão criado com sucesso!");
      router.push('/admin/leiloes');
    }
    setLoading(false);
  }

  return (
    <div className="p-10 max-w-3xl mx-auto space-y-8">
      <header className="flex items-center justify-between">
        <button onClick={() => router.back()} className="flex items-center gap-2 text-[10px] font-black text-gray-400 uppercase hover:text-green-600 transition-all">
          <ArrowLeft className="w-4 h-4" /> Voltar
        </button>
        <h1 className="text-2xl font-black text-gray-900 uppercase tracking-tight">Criar Novo Leilão</h1>
      </header>

      <form onSubmit={handleSubmit} className="bg-white rounded-[2.5rem] shadow-xl border border-gray-50 overflow-hidden">
        <div className="p-10 space-y-8">
          <div className="space-y-2">
            <label className="text-[10px] font-black text-gray-400 uppercase ml-1">Título do Evento</label>
            <input 
              type="text" 
              placeholder="Ex: Leilão de Frotas - Maio 2024"
              className="w-full px-6 py-4 bg-gray-50 border-none rounded-2xl outline-none focus:ring-2 focus:ring-green-500/20 text-sm font-semibold"
              onChange={e => setFormData({...formData, title: e.target.value})}
              required
            />
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="space-y-2">
              <label className="text-[10px] font-black text-gray-400 uppercase ml-1">Data de Início</label>
              <input 
                type="datetime-local" 
                className="w-full px-6 py-4 bg-gray-50 border-none rounded-2xl outline-none focus:ring-2 focus:ring-green-500/20 text-sm font-semibold"
                onChange={e => setFormData({...formData, start_date: e.target.value})}
                required
              />
            </div>
            <div className="space-y-2">
              <label className="text-[10px] font-black text-gray-400 uppercase ml-1">Data de Término</label>
              <input 
                type="datetime-local" 
                className="w-full px-6 py-4 bg-gray-50 border-none rounded-2xl outline-none focus:ring-2 focus:ring-green-500/20 text-sm font-semibold"
                onChange={e => setFormData({...formData, end_date: e.target.value})}
                required
              />
            </div>
          </div>

          <div className="space-y-2">
            <label className="text-[10px] font-black text-gray-400 uppercase ml-1">Status Inicial</label>
            <select 
              className="w-full px-6 py-4 bg-gray-50 border-none rounded-2xl outline-none focus:ring-2 focus:ring-green-500/20 text-sm font-semibold"
              value={formData.status}
              onChange={e => setFormData({...formData, status: e.target.value})}
            >
              <option value="futuro">Futuro (Agendado)</option>
              <option value="aberto">Aberto (Imediato)</option>
            </select>
          </div>
        </div>

        <div className="bg-gray-50 p-10 flex justify-end">
          <button 
            type="submit" 
            disabled={loading}
            className="bg-green-600 text-white px-16 py-5 rounded-2xl font-black uppercase text-[11px] tracking-[0.2em] shadow-xl shadow-green-600/30 hover:bg-green-700 transition-all flex items-center gap-4 disabled:opacity-50"
          >
            <Save className="w-4 h-4" />
            {loading ? 'Processando...' : 'Publicar Evento'}
          </button>
        </div>
      </form>
    </div>
  );
}
