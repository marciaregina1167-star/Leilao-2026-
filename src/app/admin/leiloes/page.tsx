'use client';

import { useState, useEffect } from 'react';
import { supabase } from '@/lib/supabase';
import { Gavel, Calendar, Clock, Plus, Edit, Trash2, ExternalLink } from 'lucide-react';
import Link from 'next/link';

export default function AuctionsAdminPage() {
  const [auctions, setAuctions] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchAuctions();
  }, []);

  async function fetchAuctions() {
    const { data } = await supabase
      .from('auctions')
      .select('*, lots(count)')
      .order('created_at', { ascending: false });
    
    setAuctions(data || []);
    setLoading(false);
  }

  async function deleteAuction(id: string) {
    if (!confirm("Tem certeza que deseja excluir este leilão? Todos os lotes vinculados perderão a referência.")) return;
    const { error } = await supabase.from('auctions').delete().eq('id', id);
    if (error) alert("Erro ao excluir: " + error.message);
    else fetchAuctions();
  }

  if (loading) return <div className="p-10 animate-pulse space-y-4">
    <div className="h-20 bg-gray-100 rounded-3xl"></div>
    <div className="h-64 bg-gray-50 rounded-3xl"></div>
  </div>;

  return (
    <div className="p-10 space-y-10">
      <header className="flex justify-between items-center">
        <div>
          <h1 className="text-4xl font-black text-gray-900 uppercase tracking-tighter">Gerenciar Leilões</h1>
          <p className="text-gray-400 text-[10px] font-bold uppercase tracking-[0.3em] mt-1">Eventos e Calendário</p>
        </div>
        <Link href="/admin/leiloes/novo" className="bg-green-600 text-white px-8 py-4 rounded-2xl font-black text-[10px] uppercase shadow-2xl shadow-green-600/20 hover:scale-105 transition-all flex items-center gap-2">
          <Plus className="w-4 h-4" /> Novo Evento
        </Link>
      </header>

      <div className="bg-white rounded-[2.5rem] border border-gray-100 overflow-hidden shadow-sm">
        <table className="w-full text-left">
          <thead>
            <tr className="bg-gray-50 border-b border-gray-100">
              <th className="px-8 py-6 text-[10px] font-black text-gray-400 uppercase tracking-widest">Evento</th>
              <th className="px-8 py-6 text-[10px] font-black text-gray-400 uppercase tracking-widest">Status</th>
              <th className="px-8 py-6 text-[10px] font-black text-gray-400 uppercase tracking-widest">Lotes</th>
              <th className="px-8 py-6 text-[10px] font-black text-gray-400 uppercase tracking-widest">Início / Término</th>
              <th className="px-8 py-6 text-[10px] font-black text-gray-400 uppercase tracking-widest text-right">Ações</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-50">
            {auctions.map(auction => (
              <tr key={auction.id} className="hover:bg-gray-50/50 transition-colors">
                <td className="px-8 py-6">
                  <p className="text-sm font-black text-gray-900">{auction.title}</p>
                  <p className="text-[9px] text-gray-400 font-bold uppercase tracking-tighter">ID: {auction.id.slice(0,8)}</p>
                </td>
                <td className="px-8 py-6">
                  <span className={`px-4 py-1.5 rounded-full text-[9px] font-black uppercase tracking-widest ${
                    auction.status === 'aberto' ? 'bg-green-100 text-green-600' :
                    auction.status === 'finalizado' ? 'bg-gray-100 text-gray-600' : 'bg-blue-100 text-blue-600'
                  }`}>
                    {auction.status}
                  </span>
                </td>
                <td className="px-8 py-6">
                  <div className="flex items-center gap-2">
                    <span className="text-sm font-black text-gray-700">{auction.lots?.[0]?.count || 0}</span>
                    <span className="text-[9px] text-gray-400 font-bold uppercase">Itens</span>
                  </div>
                </td>
                <td className="px-8 py-6">
                  <div className="space-y-1">
                    <div className="flex items-center gap-2 text-[9px] font-black text-gray-500 uppercase">
                      <Clock className="w-3 h-3 text-green-500" /> {new Date(auction.start_date).toLocaleDateString('pt-BR')}
                    </div>
                    <div className="flex items-center gap-2 text-[9px] font-black text-gray-400 uppercase">
                      <Clock className="w-3 h-3" /> {new Date(auction.end_date).toLocaleDateString('pt-BR')}
                    </div>
                  </div>
                </td>
                <td className="px-8 py-6">
                   <div className="flex justify-end gap-2">
                      <button className="p-2.5 text-gray-400 hover:text-blue-600 hover:bg-blue-50 rounded-xl transition-all"><Edit className="w-4 h-4" /></button>
                      <button onClick={() => deleteAuction(auction.id)} className="p-2.5 text-gray-400 hover:text-red-600 hover:bg-red-50 rounded-xl transition-all"><Trash2 className="w-4 h-4" /></button>
                   </div>
                </td>
              </tr>
            ))}
            {auctions.length === 0 && (
              <tr>
                <td colSpan={5} className="px-8 py-20 text-center text-gray-300 font-black uppercase text-[10px] tracking-widest italic">
                  Nenhum leilão cadastrado
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
