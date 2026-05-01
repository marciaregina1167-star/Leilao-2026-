'use client';

import { useState, useEffect } from 'react';
import { supabase } from '@/lib/supabase';
import { Gavel, Trophy, CreditCard, User, LogOut, ChevronRight, Zap, ShieldCheck } from 'lucide-react';
import Link from 'next/link';

export default function UserDashboard() {
  const [profile, setProfile] = useState<any>(null);
  const [stats, setStats] = useState({ bids: 0, wins: 0 });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function loadData() {
      const { data: { user } } = await supabase.auth.getUser();
      if (user) {
        const { data: prof } = await supabase.from('profiles').select('*').eq('id', user.id).single();
        setProfile(prof);
        
        // Simulação de estatísticas (depois puxaremos dos lances reais)
        const { count: bidsCount } = await supabase.from('bids').select('*', { count: 'exact' }).eq('user_id', user.id);
        setStats({ bids: bidsCount || 0, wins: 0 });
      }
      setLoading(false);
    }
    loadData();
  }, []);

  const updateNickname = async (name: string) => {
    const { data: { user } } = await supabase.auth.getUser();
    if (user) {
      const { error } = await supabase.from('profiles').update({ nickname: name }).eq('id', user.id);
      if (error) alert("Erro: " + error.message);
      else {
        alert("Apelido atualizado!");
        setProfile({ ...profile, nickname: name });
      }
    }
  };

  if (loading) return <div className="min-h-screen flex items-center justify-center font-black uppercase text-[10px] tracking-[0.3em] text-gray-300 animate-pulse">Carregando Perfil...</div>;

  return (
    <div className="max-w-[1400px] mx-auto px-6 py-16 space-y-12">
      {/* Header do Usuário */}
      <header className="flex flex-col md:flex-row justify-between items-start md:items-center gap-8">
        <div className="flex items-center gap-6">
          <div className="w-20 h-20 bg-green-600 rounded-[2rem] flex items-center justify-center text-white text-3xl font-black shadow-2xl shadow-green-600/30">
            {profile?.full_name?.charAt(0) || 'U'}
          </div>
          <div>
            <div className="flex items-center gap-3">
              <h1 className="text-3xl font-black text-gray-900 uppercase tracking-tighter">Olá, {profile?.nickname || profile?.full_name}</h1>
              {profile?.is_approved ? (
                <span className="bg-green-100 text-green-700 text-[8px] font-black uppercase px-3 py-1 rounded-full flex items-center gap-1.5">
                  <ShieldCheck className="w-3 h-3" /> Habilitado
                </span>
              ) : (
                <span className="bg-amber-100 text-amber-700 text-[8px] font-black uppercase px-3 py-1 rounded-full flex items-center gap-1.5">
                  <Zap className="w-3 h-3" /> Em Análise
                </span>
              )}
            </div>
            <div className="flex items-center gap-4 mt-2">
               <input 
                 type="text" 
                 placeholder="Definir Apelido..." 
                 className="text-[9px] font-black uppercase tracking-widest bg-gray-50 border border-gray-100 px-3 py-1.5 rounded-lg outline-none focus:ring-1 focus:ring-green-500 w-40"
                 defaultValue={profile?.nickname}
                 onBlur={(e) => e.target.value !== profile?.nickname && updateNickname(e.target.value)}
               />
               <p className="text-gray-400 text-[8px] font-bold uppercase tracking-widest italic">Este apelido aparecerá nos lances públicos</p>
            </div>
          </div>
        </div>
        <div className="flex gap-4 w-full md:w-auto">
          <Link href="/" className="flex-1 md:flex-none bg-gray-900 text-white px-8 py-4 rounded-2xl font-black text-[10px] uppercase tracking-widest text-center">Ver Leilões</Link>
          <button className="bg-white border border-gray-100 p-4 rounded-2xl hover:bg-red-50 hover:text-red-500 transition-all">
            <LogOut className="w-5 h-5" />
          </button>
        </div>
      </header>

      {/* Grid de Stats Rápidas */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
        <DashboardStat label="Meus Lances" value={stats.bids} icon={<Gavel />} color="text-blue-600" />
        <DashboardStat label="Arrematados" value={stats.wins} icon={<Trophy />} color="text-green-600" />
        <DashboardStat label="Faturas" value="R$ 0,00" icon={<CreditCard />} color="text-purple-600" />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-12">
        {/* Lista de Atividade */}
        <div className="lg:col-span-2 space-y-8">
          <h2 className="text-sm font-black text-gray-900 uppercase tracking-[0.2em] border-l-4 border-green-600 pl-4">Atividade Recente</h2>
          <div className="bg-white rounded-[2.5rem] border border-gray-50 shadow-sm overflow-hidden">
            <div className="p-20 text-center space-y-4">
              <div className="w-16 h-16 bg-gray-50 text-gray-200 rounded-full flex items-center justify-center mx-auto">
                <Gavel className="w-8 h-8" />
              </div>
              <p className="text-[10px] font-black text-gray-300 uppercase tracking-widest">Você ainda não realizou nenhum lance</p>
              <Link href="/" className="inline-block text-green-600 text-[10px] font-black uppercase tracking-widest hover:underline">Ir para os Leilões</Link>
            </div>
          </div>
        </div>

        {/* Menu Lateral */}
        <div className="space-y-8">
          <h2 className="text-sm font-black text-gray-900 uppercase tracking-[0.2em] border-l-4 border-gray-200 pl-4">Configurações</h2>
          <div className="bg-white rounded-[2.5rem] border border-gray-50 p-4 space-y-2">
            <MenuLink icon={<User />} label="Meus Dados" />
            <MenuLink icon={<CreditCard />} label="Pagamentos" />
            <MenuLink icon={<ShieldCheck />} label="Segurança" />
          </div>
          
          {/* Banner de Ajuda */}
          <div className="bg-green-600 rounded-[2.5rem] p-8 text-white space-y-4 relative overflow-hidden">
            <div className="absolute top-0 right-0 w-32 h-32 bg-white/10 rounded-full -mr-10 -mt-10"></div>
            <h3 className="text-lg font-black uppercase leading-tight">Precisa de <br /> ajuda?</h3>
            <p className="text-green-100 text-[10px] font-bold uppercase tracking-widest leading-relaxed">Fale com nosso suporte exclusivo para arrematantes.</p>
            <button className="w-full bg-white text-green-600 py-3 rounded-xl font-black text-[10px] uppercase tracking-widest shadow-xl">Chamar no Whats</button>
          </div>
        </div>
      </div>
    </div>
  );
}

function DashboardStat({ label, value, icon, color }: any) {
  return (
    <div className="bg-white p-8 rounded-[2.5rem] shadow-sm border border-gray-50 hover:shadow-xl transition-all">
      <div className={`w-12 h-12 rounded-2xl bg-gray-50 flex items-center justify-center mb-6 ${color}`}>
        {icon}
      </div>
      <p className="text-[10px] font-black text-gray-400 uppercase tracking-widest mb-1">{label}</p>
      <p className="text-3xl font-black text-gray-900 tracking-tighter">{value}</p>
    </div>
  );
}

function MenuLink({ icon, label }: any) {
  return (
    <button className="w-full flex items-center justify-between p-4 rounded-2xl hover:bg-gray-50 transition-all group">
      <div className="flex items-center gap-4">
        <span className="text-gray-400 group-hover:text-green-600 transition-colors">{icon}</span>
        <span className="text-[10px] font-black text-gray-700 uppercase tracking-widest">{label}</span>
      </div>
      <ChevronRight className="w-4 h-4 text-gray-300 group-hover:translate-x-1 transition-all" />
    </button>
  );
}
