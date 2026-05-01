'use client';

import { useState, useEffect } from 'react';
import { supabase } from '@/lib/supabase';
import { Package, Plus, Search, Edit, Trash2, ExternalLink } from 'lucide-react';
import Link from 'next/link';

export default function AdminLots() {
  const [lots, setLots] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');

  useEffect(() => {
    fetchLots();
  }, []);

  const fetchLots = async () => {
    const { data } = await supabase.from('lots').select('*').order('lot_number', { ascending: true });
    setLots(data || []);
    setLoading(false);
  };

  const deleteLot = async (id: string) => {
    if (!confirm("Tem certeza que deseja excluir este lote?")) return;
    const { error } = await supabase.from('lots').delete().eq('id', id);
    if (error) alert(error.message);
    else fetchLots();
  };

  const filteredLots = lots.filter(l => 
    l.title.toLowerCase().includes(searchTerm.toLowerCase()) || 
    l.lot_number.toString().includes(searchTerm)
  );

  return (
    <div className="p-10 space-y-10">
      <header className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-black text-gray-900 uppercase tracking-tight">Gerenciar Lotes</h1>
          <p className="text-gray-400 text-[10px] font-bold uppercase tracking-widest mt-1">Total de {lots.length} lotes cadastrados</p>
        </div>
        <Link href="/admin/lotes/novo" className="bg-green-600 text-white px-8 py-4 rounded-2xl font-black text-[10px] uppercase tracking-widest shadow-xl shadow-green-600/20 flex items-center gap-3 hover:bg-green-700 transition-all">
          <Plus className="w-4 h-4" />
          Cadastrar Novo Lote
        </Link>
      </header>

      {/* Barra de Filtro */}
      <div className="bg-white p-4 rounded-2xl shadow-sm border border-gray-100 flex items-center gap-4">
        <Search className="text-gray-300 w-5 h-5 ml-2" />
        <input 
          type="text" 
          placeholder="Filtrar por nome ou número do lote..." 
          className="flex-1 bg-transparent border-none outline-none text-sm font-bold uppercase tracking-widest text-gray-600"
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
        />
      </div>

      {/* Tabela de Lotes */}
      <div className="bg-white rounded-[2rem] shadow-sm border border-gray-100 overflow-hidden">
        <table className="w-full text-[10px]">
          <thead className="bg-gray-50 text-gray-400 uppercase font-black text-left">
            <tr>
              <th className="px-8 py-5">Lote #</th>
              <th className="px-8 py-5">Título / Descrição</th>
              <th className="px-8 py-5 text-right">Lance Atual</th>
              <th className="px-8 py-5">Status</th>
              <th className="px-8 py-5 text-right">Ações</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-50 font-bold">
            {filteredLots.map((lot) => (
              <tr key={lot.id} className="hover:bg-gray-50/50 transition-colors">
                <td className="px-8 py-6 text-green-600 font-black">{lot.lot_number}</td>
                <td className="px-8 py-6">
                  <p className="text-gray-800 uppercase line-clamp-1">{lot.title}</p>
                  <p className="text-[9px] text-gray-400 uppercase">{lot.brand} {lot.model}</p>
                </td>
                <td className="px-8 py-6 text-right text-gray-900">
                  {new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' }).format(lot.current_price)}
                </td>
                <td className="px-8 py-6">
                  <span className="bg-green-100 text-green-700 px-3 py-1 rounded-full text-[9px] uppercase font-black tracking-widest">Ativo</span>
                </td>
                <td className="px-8 py-6">
                  <div className="flex justify-end gap-3">
                    <Link href={`/lote/${lot.id}`} target="_blank" className="p-2 text-gray-400 hover:text-blue-500 transition-colors">
                      <ExternalLink className="w-4 h-4" />
                    </Link>
                    <Link href={`/admin/lotes/editar/${lot.id}`} className="p-2 text-gray-400 hover:text-green-600 transition-colors">
                      <Edit className="w-4 h-4" />
                    </Link>
                    <button onClick={() => deleteLot(lot.id)} className="p-2 text-gray-400 hover:text-red-500 transition-colors">
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </td>
              </tr>
            ))}
            {loading && <tr><td colSpan={5} className="p-20 text-center text-gray-300">Carregando lotes...</td></tr>}
            {!loading && filteredLots.length === 0 && <tr><td colSpan={5} className="p-20 text-center text-gray-300">Nenhum lote encontrado.</td></tr>}
          </tbody>
        </table>
      </div>
    </div>
  );
}
