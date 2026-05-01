'use client';

import { useState, useEffect } from 'react';
import { supabase } from '@/lib/supabase';
import { 
  Eye, MousePointer2, Layout, Clock, User, 
  MapPin, Activity, Zap, ArrowUpRight, ChevronRight,
  ShieldCheck, Globe, Smartphone, Monitor
} from 'lucide-react';

export default function AdminRadar() {
  const [activities, setActivities] = useState<any[]>([]);
  const [visitors, setVisitors] = useState<any[]>([]);
  const [interests, setInterests] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('live');

  useEffect(() => {
    loadLiveActivities();
    loadVisitorInsights();
    loadUserInterests();

    const channel = supabase.channel('user-radar-advanced')
      .on('postgres_changes', { event: 'INSERT', schema: 'public', table: 'user_activity' }, (payload) => {
         if (payload.new.user_id) {
           supabase.from('profiles').select('full_name, nickname').eq('id', payload.new.user_id).single().then(({ data }) => {
             setActivities(prev => [{ ...payload.new, profiles: data }, ...prev].slice(0, 50));
           });
         } else {
           setActivities(prev => [payload.new, ...prev].slice(0, 50));
         }
      })
      .subscribe();

    return () => { supabase.removeChannel(channel); };
  }, []);

  async function loadLiveActivities() {
    const { data } = await supabase.from('user_activity').select('*, profiles(full_name, nickname)').order('created_at', { ascending: false }).limit(50);
    setActivities(data || []);
    setLoading(false);
  }

  async function loadVisitorInsights() {
    const { data } = await supabase.from('visitor_logs').select('*').order('first_seen', { ascending: false }).limit(30);
    setVisitors(data || []);
  }

  async function loadUserInterests() {
    const { data } = await supabase.from('user_lot_history').select('*, profiles(full_name, nickname), lots(title, current_price)').order('viewed_at', { ascending: false }).limit(30);
    setInterests(data || []);
  }

  return (
    <div className="space-y-12 pb-20">
      {/* Header Futurista */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-end gap-8">
        <div className="space-y-2">
          <h1 className="text-4xl font-black tracking-tight uppercase italic">Radar de <span className="text-emerald-500">Inteligência</span></h1>
          <p className="text-slate-500 text-[11px] font-bold uppercase tracking-[0.3em]">Monitoramento comportamental e fluxo de intenções</p>
        </div>
        
        <div className="flex bg-white/5 p-1.5 rounded-2xl border border-white/5 shadow-xl backdrop-blur-md">
          <TabButton active={activeTab === 'live'} onClick={() => setActiveTab('live')} label="Tempo Real" icon={<Activity size={14} />} />
          <TabButton active={activeTab === 'insights'} onClick={() => setActiveTab('insights')} label="Visitantes" icon={<Globe size={14} />} />
          <TabButton active={activeTab === 'interests'} onClick={() => setActiveTab('interests')} label="Interesses" icon={<ShieldCheck size={14} />} />
        </div>
      </div>

      {/* Grid de Insights SaaS */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
        <InsightCard 
          title="Sessões Ativas" 
          value="142" 
          subtitle="Usuários navegando agora" 
          icon={<Monitor className="text-emerald-500" />} 
          trend="+12%"
        />
        <InsightCard 
          title="Taxa de Cliques" 
          value="18.4%" 
          subtitle="Conversão em Lotes" 
          icon={<MousePointer2 className="text-blue-500" />} 
          trend="+3.2%"
        />
        <InsightCard 
          title="Novos Leads" 
          value="48" 
          subtitle="Cadastros nas últimas 24h" 
          icon={<User className="text-purple-500" />} 
          trend="+22"
        />
      </div>

      {/* Content Area */}
      <div className="bg-white/5 border border-white/5 rounded-[3rem] overflow-hidden backdrop-blur-md">
        {activeTab === 'live' && <ActivityList activities={activities} />}
        {activeTab === 'insights' && <VisitorList visitors={visitors} />}
        {activeTab === 'interests' && <InterestList interests={interests} />}
      </div>
    </div>
  );
}

function TabButton({ active, onClick, label, icon }: any) {
  return (
    <button 
      onClick={onClick}
      className={`flex items-center gap-2.5 px-6 py-3 rounded-xl text-[10px] font-black uppercase tracking-widest transition-all ${active ? 'bg-emerald-600 text-white shadow-lg shadow-emerald-600/20' : 'text-slate-500 hover:text-slate-300 hover:bg-white/5'}`}
    >
      {icon} {label}
    </button>
  );
}

function InsightCard({ title, value, subtitle, icon, trend }: any) {
  return (
    <div className="bg-white/5 p-10 rounded-[3rem] border border-white/5 shadow-sm group hover:bg-white/[0.08] transition-all">
       <div className="flex justify-between items-start mb-8">
         <div className="w-14 h-14 bg-white/5 rounded-2xl flex items-center justify-center border border-white/5 group-hover:scale-110 transition-transform">
            {icon}
         </div>
         <div className="px-3 py-1 bg-emerald-500/10 text-emerald-500 rounded-full text-[10px] font-black uppercase tracking-widest border border-emerald-500/20">
           {trend}
         </div>
       </div>
       <p className="text-[11px] font-black text-slate-500 uppercase tracking-[0.2em] mb-2">{title}</p>
       <p className="text-4xl font-black text-white tracking-tighter">{value}</p>
       <p className="text-[9px] text-slate-600 font-bold uppercase mt-3 tracking-widest">{subtitle}</p>
    </div>
  );
}

function ActivityList({ activities }: { activities: any[] }) {
  return (
    <div className="divide-y divide-white/5">
      <div className="p-8 bg-white/[0.02] flex items-center justify-between">
         <p className="text-[11px] font-black text-emerald-500 uppercase tracking-[0.3em] flex items-center gap-3">
           <Zap size={14} /> Fluxo de Atividade Real
         </p>
         <div className="flex items-center gap-2">
           <span className="text-[9px] font-black text-slate-500 uppercase tracking-widest">Monitoramento Ativo</span>
           <span className="w-2 h-2 bg-emerald-500 rounded-full animate-ping"></span>
         </div>
      </div>
      {activities.map(act => (
        <div key={act.id} className="p-10 flex items-start gap-8 hover:bg-white/[0.03] transition-all group">
          <div className={`mt-1 p-4 rounded-2xl border transition-all group-hover:scale-110 ${act.event_type === 'click' ? 'bg-emerald-500/10 border-emerald-500/20 text-emerald-500' : 'bg-blue-500/10 border-blue-500/20 text-blue-500'}`}>
            {act.event_type === 'click' ? <MousePointer2 size={20} /> : <Layout size={20} />}
          </div>
          <div className="flex-1">
            <div className="flex items-center justify-between mb-2">
              <p className="text-sm font-black text-slate-200 uppercase tracking-tight flex items-center gap-3">
                {act.profiles?.nickname || act.profiles?.full_name || 'Visitante Anônimo'} 
                <span className={`px-2 py-0.5 rounded text-[8px] border ${act.profiles ? 'bg-emerald-500/10 border-emerald-500/20 text-emerald-500' : 'bg-white/5 border-white/5 text-slate-500'}`}>
                  {act.profiles ? 'Membro Validado' : 'Visitante'}
                </span>
              </p>
              <p className="text-[10px] font-black text-slate-600 uppercase tracking-widest">{new Date(act.created_at).toLocaleTimeString()}</p>
            </div>
            <p className="text-[11px] text-slate-500 font-bold uppercase tracking-widest leading-relaxed">
              {act.event_type === 'click' ? (
                <>Interação detectada: <span className="text-white">"{act.metadata?.element}"</span> em <span className="text-emerald-500/80">{act.page_url}</span></>
              ) : (
                <>Navegação fluida pela página: <span className="text-white">{act.page_url}</span></>
              )}
            </p>
          </div>
          <button className="opacity-0 group-hover:opacity-100 p-3 bg-white/5 rounded-xl text-slate-500 transition-all">
            <ArrowUpRight size={18} />
          </button>
        </div>
      ))}
    </div>
  );
}

function VisitorList({ visitors }: { visitors: any[] }) {
  return (
    <div className="divide-y divide-white/5">
      <div className="p-8 bg-white/[0.02] flex items-center justify-between">
         <p className="text-[11px] font-black text-blue-500 uppercase tracking-[0.3em]">Histórico de Visitantes Recentes</p>
      </div>
      {visitors.map(visitor => (
        <div key={visitor.id} className="p-10 flex items-center justify-between hover:bg-white/[0.03] transition-all group">
          <div className="flex items-center gap-8">
            <div className="w-14 h-14 bg-white/5 border border-white/5 rounded-2xl flex items-center justify-center text-slate-500 group-hover:text-blue-500 transition-colors">
              {visitor.device_type === 'mobile' ? <Smartphone size={24} /> : <Monitor size={24} />}
            </div>
            <div>
              <p className="text-sm font-black text-slate-200 uppercase tracking-tight">Visitante #{visitor.visitor_id.substring(0, 6)}</p>
              <div className="flex items-center gap-4 mt-2">
                <span className="flex items-center gap-1.5 text-[9px] font-black text-slate-500 uppercase tracking-widest"><MapPin size={12} /> {visitor.location || 'Localização Oculta'}</span>
                <span className="flex items-center gap-1.5 text-[9px] font-black text-slate-500 uppercase tracking-widest"><Activity size={12} /> {visitor.visits_count} Visitas</span>
              </div>
            </div>
          </div>
          <div className="text-right">
            <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Primeiro Acesso</p>
            <p className="text-[11px] font-black text-white mt-1 uppercase">{new Date(visitor.first_seen).toLocaleDateString('pt-BR')} {new Date(visitor.first_seen).toLocaleTimeString()}</p>
          </div>
        </div>
      ))}
    </div>
  );
}

function InterestList({ interests }: { interests: any[] }) {
  return (
    <div className="divide-y divide-white/5">
      <div className="p-8 bg-white/[0.02] flex items-center justify-between">
         <p className="text-[11px] font-black text-purple-500 uppercase tracking-[0.3em]">Mapeamento de Interesse em Lotes</p>
      </div>
      {interests.map(interest => (
        <div key={interest.id} className="p-10 flex items-center justify-between hover:bg-white/[0.03] transition-all group">
          <div className="flex items-center gap-8">
            <div className="w-14 h-14 bg-white/5 border border-white/5 rounded-2xl flex items-center justify-center text-purple-500">
               <Eye size={24} />
            </div>
            <div>
              <p className="text-sm font-black text-slate-200 uppercase tracking-tight">{interest.lots?.title}</p>
              <p className="text-[9px] font-black text-emerald-500 uppercase tracking-widest mt-1">Interesse de {interest.profiles?.nickname || interest.profiles?.full_name}</p>
            </div>
          </div>
          <div className="flex items-center gap-12">
            <div className="text-right">
              <p className="text-[9px] font-black text-slate-500 uppercase tracking-widest">Preço Base</p>
              <p className="text-sm font-black text-white">R$ {interest.lots?.current_price?.toLocaleString()}</p>
            </div>
            <button className="p-4 bg-white/5 rounded-2xl text-slate-500 hover:text-white transition-all">
              <ChevronRight size={20} />
            </button>
          </div>
        </div>
      ))}
    </div>
  );
}
