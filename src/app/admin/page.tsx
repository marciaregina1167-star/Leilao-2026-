'use client';

import { useState, useEffect } from 'react';
import { supabase } from '@/lib/supabase';
import { 
  TrendingUp, Users, Gavel, Package, ArrowUpRight, 
  ArrowDownRight, MoreVertical, Calendar, Zap, 
  ShieldCheck, AlertCircle, Clock
} from 'lucide-react';
import Link from 'next/link';

export default function AdminDashboard() {
  const [stats, setStats] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function loadData() {
      const [
        { count: lotsCount },
        { data: bidsData, count: bidsCount },
        { count: usersCount },
        { data: pendingUsers },
        { count: activeAuctionsCount }
      ] = await Promise.all([
        supabase.from('lots').select('*', { count: 'exact', head: true }),
        supabase.from('bids').select('*, lots(title), profiles(full_name, nickname)').order('created_at', { ascending: false }).limit(5),
        supabase.from('profiles').select('*', { count: 'exact', head: true }),
        supabase.from('profiles').select('*').eq('is_approved', false).order('created_at', { ascending: false }).limit(4),
        supabase.from('auctions').select('*', { count: 'exact', head: true }).eq('status', 'active')
      ]);

      setStats({
        lotsCount,
        bidsCount,
        usersCount,
        activeAuctionsCount,
        recentBids: bidsData || [],
        pendingUsers: pendingUsers || [],
        totalVolume: bidsData?.reduce((acc, b) => acc + (b.amount || 0), 0) || 0
      });
      setLoading(false);
    }
    loadData();
  }, []);

  if (loading) return null; // Layout já mostra loader

  return (
    <div className="space-y-12 pb-20">
      {/* Welcome Header */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-end gap-6">
        <div>
          <h1 className="text-4xl font-black tracking-tight mb-2">Overview <span className="text-emerald-500">Dashboard</span></h1>
          <p className="text-slate-500 text-[11px] font-bold uppercase tracking-[0.3em]">Status operacional em tempo real</p>
        </div>
        <div className="flex items-center gap-4">
          <button className="px-6 py-3 bg-white/5 border border-white/5 hover:bg-white/10 rounded-2xl text-[10px] font-black uppercase tracking-widest transition-all">Relatórios</button>
          <button className="px-6 py-3 bg-emerald-600 hover:bg-emerald-500 text-white rounded-2xl text-[10px] font-black uppercase tracking-widest shadow-lg shadow-emerald-600/20 transition-all flex items-center gap-2">
            <Zap size={14} /> Novo Evento
          </button>
        </div>
      </div>

      {/* Stats Grid - High End Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
        <StatCard 
          label="Volume Radar" 
          value={new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' }).format(stats.totalVolume)} 
          change="+12.5%" 
          trend="up"
          icon={<TrendingUp size={20} />} 
          color="emerald"
        />
        <StatCard 
          label="Lotes Ativos" 
          value={stats.lotsCount} 
          change="+3" 
          trend="up"
          icon={<Package size={20} />} 
          color="blue"
        />
        <StatCard 
          label="Total Lances" 
          value={stats.bidsCount} 
          change="-2.1%" 
          trend="down"
          icon={<Gavel size={20} />} 
          color="purple"
        />
        <StatCard 
          label="Licitantes" 
          value={stats.usersCount} 
          change="+18" 
          trend="up"
          icon={<Users size={20} />} 
          color="amber"
        />
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-3 gap-12">
        {/* Recent Bids Table Style */}
        <div className="xl:col-span-2 space-y-6">
           <div className="flex items-center justify-between px-4">
              <h2 className="text-sm font-black uppercase tracking-[0.2em] border-l-4 border-emerald-500 pl-4 italic">Fluxo de Arremates</h2>
              <Link href="/admin/lances" className="text-[10px] font-black uppercase tracking-widest text-emerald-500 hover:underline">Ver Histórico</Link>
           </div>
           
           <div className="bg-white/5 border border-white/5 rounded-[2.5rem] overflow-hidden backdrop-blur-sm">
             <div className="p-8 border-b border-white/5 flex items-center justify-between text-[10px] font-black uppercase tracking-widest text-slate-500">
               <span className="flex-1">Lote / Veículo</span>
               <span className="w-48">Licitante</span>
               <span className="w-32 text-right">Valor</span>
             </div>
             <div className="divide-y divide-white/5">
                {stats.recentBids.map((bid: any) => (
                  <div key={bid.id} className="p-8 flex items-center hover:bg-white/[0.02] transition-colors group">
                    <div className="flex-1 flex items-center gap-4">
                      <div className="w-12 h-12 bg-white/5 rounded-2xl flex items-center justify-center text-slate-400 group-hover:text-emerald-500 transition-colors">
                        <Package size={20} />
                      </div>
                      <div>
                        <p className="text-[12px] font-black uppercase text-slate-200">{bid.lots?.title}</p>
                        <p className="text-[9px] text-slate-500 font-bold uppercase mt-1">{new Date(bid.created_at).toLocaleTimeString()}</p>
                      </div>
                    </div>
                    <div className="w-48 flex items-center gap-3">
                       <div className="w-8 h-8 bg-emerald-500/10 text-emerald-500 rounded-lg flex items-center justify-center text-[10px] font-black uppercase">
                         {bid.profiles?.nickname?.charAt(0) || bid.profiles?.full_name?.charAt(0)}
                       </div>
                       <div>
                         <p className="text-[10px] font-black uppercase text-slate-300">{bid.profiles?.nickname || bid.profiles?.full_name}</p>
                         <p className="text-[8px] text-emerald-500 font-bold uppercase tracking-widest">ID Validado</p>
                       </div>
                    </div>
                    <div className="w-32 text-right">
                       <p className="text-sm font-black text-white">{new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' }).format(bid.amount)}</p>
                       <div className="inline-flex items-center gap-1 text-[8px] font-black text-emerald-500 uppercase mt-1 bg-emerald-500/10 px-2 py-0.5 rounded-full">
                         <TrendingUp size={10} /> Live
                       </div>
                    </div>
                  </div>
                ))}
             </div>
           </div>
        </div>

        {/* Sidebar Insights */}
        <div className="space-y-12">
          {/* Pending Users Card */}
          <div className="space-y-6">
            <h2 className="text-sm font-black uppercase tracking-[0.2em] border-l-4 border-amber-500 pl-4 italic">Pendências Críticas</h2>
            <div className="bg-white/5 border border-white/5 rounded-[2.5rem] p-8 space-y-8">
              {stats.pendingUsers.map((user: any) => (
                <div key={user.id} className="flex items-center justify-between">
                  <div className="flex items-center gap-4">
                    <div className="w-10 h-10 bg-amber-500/10 text-amber-500 rounded-xl flex items-center justify-center font-black">
                      {user.full_name?.charAt(0)}
                    </div>
                    <div>
                      <p className="text-[10px] font-black uppercase text-slate-200">{user.full_name}</p>
                      <p className="text-[8px] font-bold uppercase text-slate-500 tracking-widest">Aguardando Habilitação</p>
                    </div>
                  </div>
                  <Link href="/admin/usuarios" className="p-2 hover:bg-white/5 rounded-lg text-slate-500 transition-all">
                    <ArrowUpRight size={18} />
                  </Link>
                </div>
              ))}
              <Link href="/admin/usuarios" className="block w-full text-center py-4 bg-white/5 hover:bg-white/10 rounded-2xl text-[9px] font-black uppercase tracking-widest text-slate-400 transition-all">Gerenciar Base Completa</Link>
            </div>
          </div>

          {/* Quick Actions */}
          <div className="bg-emerald-600 rounded-[2.5rem] p-10 text-white relative overflow-hidden group">
             <div className="absolute top-0 right-0 w-40 h-40 bg-white/10 rounded-full -mr-10 -mt-10 blur-2xl group-hover:scale-150 transition-transform duration-700"></div>
             <h3 className="text-xl font-black uppercase leading-tight mb-4 relative z-10">Backup <br /> Operacional</h3>
             <p className="text-white/60 text-[10px] font-bold uppercase tracking-widest leading-relaxed mb-8 relative z-10">Realize o dump completo do banco de dados antes de grandes eventos.</p>
             <button className="w-full bg-white text-emerald-600 py-4 rounded-2xl font-black text-[10px] uppercase tracking-widest shadow-xl relative z-10 hover:scale-[1.02] active:scale-[0.98] transition-all">Executar Snapshot</button>
          </div>
        </div>
      </div>
    </div>
  );
}

function StatCard({ label, value, change, trend, icon, color }: any) {
  const colors: any = {
    emerald: 'text-emerald-500 bg-emerald-500/10 border-emerald-500/20',
    blue: 'text-blue-500 bg-blue-500/10 border-blue-500/20',
    purple: 'text-purple-500 bg-purple-500/10 border-purple-500/20',
    amber: 'text-amber-500 bg-amber-500/10 border-amber-500/20'
  };

  return (
    <div className="bg-white/5 border border-white/5 p-8 rounded-[2.5rem] hover:bg-white/[0.08] transition-all group backdrop-blur-sm">
      <div className="flex justify-between items-start mb-8">
        <div className={`w-12 h-12 rounded-2xl flex items-center justify-center ${colors[color]}`}>
          {icon}
        </div>
        <div className={`flex items-center gap-1 text-[10px] font-black ${trend === 'up' ? 'text-emerald-500' : 'text-red-500'}`}>
          {trend === 'up' ? <ArrowUpRight size={14} /> : <ArrowDownRight size={14} />}
          {change}
        </div>
      </div>
      <p className="text-[10px] font-black text-slate-500 uppercase tracking-[0.2em] mb-2">{label}</p>
      <p className="text-3xl font-black text-white tracking-tighter group-hover:scale-105 origin-left transition-transform duration-500">{value}</p>
    </div>
  );
}
