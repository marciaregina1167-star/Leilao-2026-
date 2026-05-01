'use client';

import { useState, useEffect } from 'react';
import { supabase } from '@/lib/supabase';
import LotCard from '@/components/LotCard';
import { Search, Gavel, ArrowRight, ShieldCheck, Award } from 'lucide-react';
import Link from 'next/link';

export default function HomePage() {
  const [lots, setLots] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function load() {
      const { data, error } = await supabase.from('lots').select('*').order('created_at', { ascending: false });
      if (error) console.error("Erro ao carregar vitrine:", error.message);
      setLots(data || []);
      setLoading(false);
    }
    load();
  }, []);

  return (
    <div className="bg-[#fcfcfc] min-h-screen">
      {/* Hero Banner Estilo Auto Landrini */}
      <section className="relative h-[450px] md:h-[600px] w-full overflow-hidden bg-gray-900">
        <div className="absolute inset-0">
          <img 
            src="https://images.unsplash.com/photo-1492144534655-ae79c964c9d7?q=80&w=2000&auto=format&fit=crop" 
            className="w-full h-full object-cover opacity-60" 
            alt="Banner Principal"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-gray-900 via-transparent to-transparent"></div>
        </div>

        <div className="relative h-full max-w-[1400px] mx-auto px-6 flex flex-col justify-center items-center text-center space-y-8">
          <div className="bg-green-600 text-white text-[10px] font-black uppercase px-6 py-2 rounded-full tracking-[0.3em] shadow-2xl">
            Líder em Leilões Automotivos
          </div>
          <h1 className="text-4xl md:text-7xl font-black text-white leading-tight uppercase tracking-tighter max-w-4xl">
            A melhor experiência em <br /> <span className="text-green-500">Arremates Online.</span>
          </h1>
          <div className="flex flex-col sm:flex-row gap-4 w-full max-w-xl">
             <div className="flex-1 bg-white/10 backdrop-blur-md border border-white/20 rounded-2xl flex items-center px-6 py-4">
                <Search className="w-5 h-5 text-green-500 mr-4" />
                <input type="text" placeholder="Qual veículo você procura?" className="bg-transparent border-none outline-none text-white font-bold text-xs uppercase tracking-widest w-full placeholder:text-gray-400" />
             </div>
             <button className="bg-green-600 text-white px-10 py-4 rounded-2xl font-black uppercase text-[10px] tracking-widest hover:bg-green-700 transition-all shadow-xl shadow-green-600/20">
                Pesquisar
             </button>
          </div>
        </div>
      </section>

      {/* Grid de Vitrine */}
      <section className="max-w-[1400px] mx-auto px-6 py-20 space-y-12">
        <div className="flex flex-col md:flex-row justify-between items-end gap-6 border-b border-gray-100 pb-10">
          <div>
            <div className="flex items-center gap-2 text-green-600 font-black text-[10px] uppercase tracking-widest mb-3">
              <Gavel className="w-4 h-4" /> Leilões em Destaque
            </div>
            <h2 className="text-3xl md:text-5xl font-black text-gray-900 uppercase tracking-tighter italic">Oportunidades <span className="text-gray-300">Ativas</span></h2>
          </div>
          <div className="flex gap-4">
            <div className="flex items-center gap-4 bg-white px-6 py-3 rounded-2xl border border-gray-100 text-[9px] font-black uppercase tracking-widest text-gray-400">
              <ShieldCheck className="w-4 h-4 text-green-500" /> Procedência 100%
            </div>
          </div>
        </div>

        {loading ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-8">
            {[1,2,3,4].map(i => <div key={i} className="aspect-[3/4] bg-gray-100 animate-pulse rounded-[2rem]"></div>)}
          </div>
        ) : lots.length > 0 ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-8 animate-in fade-in slide-in-from-bottom-4 duration-700">
            {lots.map(lot => (
              <LotCard key={lot.id} lot={lot} />
            ))}
          </div>
        ) : (
          <div className="py-32 text-center space-y-6 bg-white rounded-[3rem] border border-dashed border-gray-200">
            <div className="w-20 h-20 bg-gray-50 rounded-full flex items-center justify-center mx-auto">
              <Package className="w-10 h-10 text-gray-200" />
            </div>
            <div className="space-y-2">
              <h3 className="text-xl font-black text-gray-900 uppercase tracking-tight">Nenhum lote disponível no momento</h3>
              <p className="text-gray-400 text-xs font-bold uppercase tracking-widest">Estamos preparando novos leilões incríveis para você.</p>
            </div>
          </div>
        )}
      </section>

      {/* Seção de Confiança */}
      <section className="bg-gray-900 py-24 px-6 overflow-hidden relative">
        <div className="absolute top-0 left-0 w-full h-full opacity-10 pointer-events-none">
          <div className="absolute top-0 right-0 w-96 h-96 bg-green-500 rounded-full blur-[120px]"></div>
        </div>
        
        <div className="max-w-[1400px] mx-auto grid grid-cols-1 md:grid-cols-3 gap-12 text-center md:text-left">
          <TrustCard 
            icon={<ShieldCheck className="w-10 h-10 text-green-500" />}
            title="Segurança Total"
            desc="Sua participação é protegida por criptografia de ponta a ponta e auditada."
          />
          <TrustCard 
            icon={<Award className="w-10 h-10 text-green-500" />}
            title="Procedência"
            desc="Veículos verificados com laudo cautelar e histórico completo disponível."
          />
          <TrustCard 
            icon={<ArrowRight className="w-10 h-10 text-green-500" />}
            title="Arremate Rápido"
            desc="Processo simplificado desde o lance até a entrega do seu novo veículo."
          />
        </div>
      </section>
    </div>
  );
}

function TrustCard({ icon, title, desc }: any) {
  return (
    <div className="space-y-4">
      <div className="flex justify-center md:justify-start">{icon}</div>
      <h4 className="text-white text-lg font-black uppercase tracking-tight">{title}</h4>
      <p className="text-gray-400 text-sm font-medium leading-relaxed">{desc}</p>
    </div>
  );
}

function Package({ className }: any) {
  return (
    <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className}><path d="m7.5 4.27 9 5.15"></path><path d="M21 8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16Z"></path><path d="m3.3 7 8.7 5 8.7-5"></path><path d="M12 22V12"></path></svg>
  );
}
