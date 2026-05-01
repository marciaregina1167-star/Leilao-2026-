'use client';

import { useState, useEffect } from 'react';
import { supabase } from '@/lib/supabase';
import { DollarSign, Package, Gavel, Users, Clock, AlertCircle, UserCheck, RefreshCw } from 'lucide-react';
import Link from 'next/link';

export default function AdminDashboard() {
  const [stats, setStats] = useState({ totalLots: 0, totalBids: 0, totalUsers: 0, volume: 0 });
  const [pendingUsers, setPendingUsers] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    loadData();

    const channel = supabase.channel('admin-updates')
      .on('postgres_changes', { event: '*', schema: 'public', table: 'profiles' }, () => {
        loadData();
      })
      .subscribe();

    return () => { supabase.removeChannel(channel); };
  }, []);

  const loadData = async () => {
    try {
      setError(null);
      
      // Busca Estatísticas com Timeout manual
      const statsPromise = Promise.all([
        supabase.from('lots').select('*', { count: 'exact' }),
        supabase.from('bids').select('*', { count: 'exact' }),
        supabase.from('profiles').select('*', { count: 'exact' }),
        supabase.from('bids').select('amount')
      ]);

      const [lotsRes, bidsRes, usersRes, amountsRes] = await statsPromise;

      if (lotsRes.error || bidsRes.error || usersRes.error) {
        throw new Error("Erro na leitura do banco de dados. Verifique as permissões RLS.");
      }

      const volume = amountsRes.data?.reduce((acc, curr) => acc + Number(curr.amount), 0) || 0;
      setStats({
        totalLots: lotsRes.count || 0,
        totalBids: bidsRes.count || 0,
        totalUsers: usersRes.count || 0,
        volume: volume
      });

      // Busca Usuários Pendentes
      const { data: pending, error: pError } = await supabase
        .from('profiles')
        .select('*')
        .eq('is_approved', false)
        .order('created_at', { ascending: false });

      if (pError) throw pError;
      setPendingUsers(pending || []);
      
    } catch (err: any) {
      console.error("Erro no Dashboard:", err);
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const approveUser = async (id: string) => {
    const { error } = await supabase.from('profiles').update({ is_approved: true }).eq('id', id);
    if (error) alert("Erro: " + error.message);
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-white flex flex-col items-center justify-center space-y-4">
        <div className="w-12 h-12 border-4 border-green-600 border-t-transparent rounded-full animate-spin"></div>
        <p className="text-[10px] font-black uppercase tracking-widest text-gray-400">Carregando Dados do Sistema...</p>
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-screen bg-white flex flex-col items-center justify-center p-10 text-center space-y-6">
        <AlertCircle className="w-16 h-16 text-red-500" />
        <div className="space-y-2">
          <h2 className="text-xl font-black text-gray-900 uppercase">Erro de Conexão</h2>
          <p className="text-sm text-gray-500 max-w-md">{error}</p>
        </div>
        <button onClick={() => window.location.reload()} className="bg-gray-900 text-white px-8 py-4 rounded-2xl font-black uppercase text-[10px] tracking-widest flex items-center gap-2">
          <RefreshCw className="w-4 h-4" /> Tentar Novamente
        </button>
      </div>
    );
  }

  return (
    <div className="p-10 space-y-10 bg-[#f8fafc] min-h-screen">
      <header className="flex justify-between items-center">
        <div>
          <h1 className="text-4xl font-black text-gray-900 uppercase tracking-tighter">Painel de Controle</h1>
          <p className="text-gray-400 text-[10px] font-bold uppercase tracking-[0.3em] mt-1">Gestão Master Ativa</p>
        </div>
        <Link href="/admin/lotes/novo" className="bg-green-600 text-white px-8 py-4 rounded-2xl font-black text-[10px] uppercase shadow-2xl shadow-green-600/20 hover:scale-105 transition-all">Novo Lote</Link>
      </header>

      {/* Notificação de Pendentes */}
      {pendingUsers.length > 0 && (
        <div className="bg-amber-50 border-2 border-amber-200 rounded-[2.5rem] p-8 space-y-6">
          <h2 className="text-lg font-black text-amber-900 uppercase tracking-tight flex items-center gap-3">
            <Clock className="w-6 h-6" /> Habilitações Pendentes ({pendingUsers.length})
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {pendingUsers.map(user => (
              <div key={user.id} className="bg-white p-6 rounded-3xl shadow-sm border border-amber-100 flex items-center justify-between group hover:border-amber-400 transition-all">
                <div className="flex items-center gap-4">
                  <div className="w-10 h-10 bg-amber-100 text-amber-700 rounded-full flex items-center justify-center font-black">
                    {user.full_name?.charAt(0) || 'U'}
                  </div>
                  <div>
                    <p className="text-[10px] font-black text-gray-800 uppercase line-clamp-1">{user.full_name || 'Usuário'}</p>
                    <p className="text-[8px] text-amber-600 font-bold uppercase">Aguardando</p>
                  </div>
                </div>
                <button onClick={() => approveUser(user.id)} className="bg-green-600 text-white p-2.5 rounded-xl shadow-lg shadow-green-600/20 hover:bg-green-700 transition-all">
                  <UserCheck className="w-4 h-4" />
                </button>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Estatísticas */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <StatCard label="Volume Bruto" value={new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' }).format(stats.volume)} icon={<DollarSign />} color="text-green-600" />
        <StatCard label="Lotes" value={stats.totalLots} icon={<Package />} color="text-blue-600" />
        <StatCard label="Lances" value={stats.totalBids} icon={<Gavel />} color="text-purple-600" />
        <StatCard label="Usuários" value={stats.totalUsers} icon={<Users />} color="text-orange-600" />
      </div>
    </div>
  );
}

function StatCard({ label, value, icon, color }: any) {
  return (
    <div className="bg-white p-8 rounded-[2.5rem] shadow-sm border border-gray-50 hover:shadow-xl transition-all">
      <div className={`w-12 h-12 rounded-2xl bg-gray-50 flex items-center justify-center mb-6 ${color}`}>
        {icon}
      </div>
      <p className="text-[10px] font-black text-gray-300 uppercase tracking-widest mb-1">{label}</p>
      <p className="text-2xl font-black text-gray-900 tracking-tighter">{value}</p>
    </div>
  );
}
