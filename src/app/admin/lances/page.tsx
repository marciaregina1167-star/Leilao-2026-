'use client';

import { useState, useEffect } from 'react';
import { supabase } from '@/lib/supabase';
import { Clock, Gavel, User, Package, TrendingUp, Search, Download, Filter, ArrowUpRight } from 'lucide-react';

export default function BidsAdminPage() {
  const [bids, setBids] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchBids();

    const channel = supabase.channel('admin-bids-feed')
      .on('postgres_changes', { event: 'INSERT', schema: 'public', table: 'bids' }, (payload) => {
        // Busca os dados do lote e do perfil para o novo lance
        Promise.all([
          supabase.from('lots').select('title').eq('id', payload.new.lot_id).single(),
          supabase.from('profiles').select('full_name, nickname').eq('id', payload.new.user_id).single()
        ]).then(([lotRes, profileRes]) => {
           setBids(prev => [{ ...payload.new, lots: lotRes.data, profiles: profileRes.data }, ...prev]);
        });
      })
      .subscribe();

    return () => { supabase.removeChannel(channel); };
  }, []);

  async function fetchBids() {
    const { data } = await supabase
      .from('bids')
      .select('*, lots(title), profiles(full_name, nickname)')
      .order('created_at', { ascending: false })
      .limit(50);
    
    setBids(data || []);
    setLoading(false);
  }

  return (
    <div className="space-y-12 pb-20">
      {/* Header Premium */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-end gap-8">
        <div className="space-y-2">
          <h1 className="text-4xl font-black tracking-tight uppercase italic">Fluxo de <span className="text-emerald-500">Arremates</span></h1>
          <p className="text-slate-500 text-[11px] font-bold uppercase tracking-[0.3em]">Monitoramento financeiro e auditoria em tempo real</p>
        </div>
        <div className="flex items-center gap-4">
          <div className="bg-white/5 border border-white/5 px-6 py-3 rounded-2xl flex items-center gap-3 backdrop-blur-md">
             <div className="w-2 h-2 bg-emerald-500 rounded-full animate-ping"></div>
             <span className="text-[10px] font-black text-slate-300 uppercase tracking-widest italic">Live Feed</span>
          </div>
          <button className="px-6 py-3 bg-emerald-600 hover:bg-emerald-500 text-white rounded-2xl text-[10px] font-black uppercase tracking-widest shadow-lg shadow-emerald-600/20 transition-all flex items-center gap-2">
            <Download size={14} /> Relatórios
          </button>
        </div>
      </div>

      {/* Toolbar SaaS */}
      <div className="bg-white/5 border border-white/5 rounded-[2.5rem] p-6 flex flex-col md:flex-row gap-6 items-center">
        <div className="flex-1 flex items-center gap-4 bg-[#0b0e14] border border-white/5 px-6 py-4 rounded-2xl focus-within:border-emerald-500/50 transition-all w-full">
           <Search size={18} className="text-emerald-500" />
           <input 
             type="text" 
             placeholder="Localizar lance por ID, Licitante ou Veículo..." 
             className="bg-transparent border-none outline-none text-xs font-bold uppercase tracking-widest text-slate-300 w-full placeholder:text-slate-600"
           />
        </div>
        <button className="px-8 py-4 bg-white/5 hover:bg-white/10 rounded-2xl border border-white/5 text-[10px] font-black uppercase tracking-widest text-slate-400 flex items-center gap-3 transition-all">
          <Filter size={14} /> Refinar Busca
        </button>
      </div>

      {/* Tabela de Lances SaaS */}
      <div className="bg-white/5 border border-white/5 rounded-[3rem] overflow-hidden backdrop-blur-md">
        <div className="overflow-x-auto">
          <table className="w-full text-left">
            <thead>
              <tr className="border-b border-white/5 bg-white/[0.02]">
                <th className="px-10 py-6 text-[10px] font-black uppercase tracking-[0.2em] text-slate-500">Lote / Identificador</th>
                <th className="px-10 py-6 text-[10px] font-black uppercase tracking-[0.2em] text-slate-500">Licitante (ID Master)</th>
                <th className="px-10 py-6 text-[10px] font-black uppercase tracking-[0.2em] text-slate-500 text-right">Valor Arremate</th>
                <th className="px-10 py-6 text-[10px] font-black uppercase tracking-[0.2em] text-slate-500 text-right">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/5">
              {bids.map((bid) => (
                <tr key={bid.id} className="hover:bg-white/[0.02] transition-colors group">
                  <td className="px-10 py-10">
                    <div className="flex items-center gap-6">
                      <div className="w-14 h-14 bg-white/5 border border-white/5 rounded-2xl flex items-center justify-center text-slate-500 group-hover:text-emerald-500 transition-all duration-500">
                        <Package size={24} />
                      </div>
                      <div>
                        <p className="text-sm font-black text-slate-200 uppercase tracking-tight line-clamp-1">{bid.lots?.title || 'Veículo do Sistema'}</p>
                        <div className="flex items-center gap-3 mt-2">
                           <span className="flex items-center gap-1.5 text-[9px] font-black text-slate-500 uppercase tracking-widest">
                             <Clock size={12} /> {new Date(bid.created_at).toLocaleString('pt-BR')}
                           </span>
                           <span className="w-1 h-1 bg-white/10 rounded-full"></span>
                           <span className="text-[9px] font-black text-emerald-500/60 uppercase tracking-widest italic">Hash: {bid.id.substring(0, 8)}</span>
                        </div>
                      </div>
                    </div>
                  </td>
                  <td className="px-10 py-10">
                    <div className="flex items-center gap-4">
                       <div className="w-10 h-10 bg-emerald-500/10 text-emerald-500 rounded-xl flex items-center justify-center text-xs font-black border border-emerald-500/20">
                          {(bid.profiles?.nickname || bid.profiles?.full_name)?.charAt(0)}
                       </div>
                       <div>
                         <p className="text-[11px] font-black text-slate-300 uppercase tracking-tight">{bid.profiles?.full_name || bid.user_name_masked}</p>
                         {bid.profiles?.nickname && (
                           <p className="text-[9px] text-slate-500 font-bold uppercase tracking-widest mt-0.5">@{bid.profiles.nickname}</p>
                         )}
                       </div>
                    </div>
                  </td>
                  <td className="px-10 py-10 text-right">
                    <p className="text-xl font-black text-white tracking-tighter">
                      {new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' }).format(bid.amount)}
                    </p>
                    <p className="text-[8px] font-black text-slate-600 uppercase tracking-widest mt-1">Sincronizado com API</p>
                  </td>
                  <td className="px-10 py-10 text-right">
                    <div className="inline-flex items-center gap-2 text-emerald-500 bg-emerald-500/10 px-4 py-2 rounded-xl border border-emerald-500/20">
                      <TrendingUp size={14} />
                      <span className="text-[9px] uppercase font-black tracking-widest">Confirmado</span>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
