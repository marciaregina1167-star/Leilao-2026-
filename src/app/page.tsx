'use client';

import { useState, useEffect, useCallback, useRef } from 'react';
import { supabase } from '@/lib/supabase';
import LotCard from '@/components/LotCard';
import { Search, Gavel, ArrowRight, ShieldCheck, Award, Filter, Car, Bike, Truck, Ship, Home as HomeIcon, Tractor, Clock } from 'lucide-react';
import Link from 'next/link';

export default function HomePage() {
  const [lots, setLots] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [loadingMore, setLoadingMore] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');
  const [activeFilter, setActiveFilter] = useState('Todos');
  const [page, setPage] = useState(0);
  const [hasMore, setHasMore] = useState(true);
  const PAGE_SIZE = 15;

  const [categoryCounts, setCategoryCounts] = useState<any>({});
  const observerTarget = useRef(null);

  const loadLots = useCallback(async (isLoadMore = false) => {
    if (isLoadMore) setLoadingMore(true);
    else setLoading(true);

    try {
      // 1. Buscar contadores reais de categorias
      const [
        { count: vCount },
        { count: mCount },
        { count: cCount },
        { count: eCount },
        { count: iCount },
        { count: aCount }
      ] = await Promise.all([
        supabase.from('lots').select('*', { count: 'exact', head: true }).ilike('category_name', '%Veículo%'),
        supabase.from('lots').select('*', { count: 'exact', head: true }).ilike('category_name', '%Moto%'),
        supabase.from('lots').select('*', { count: 'exact', head: true }).ilike('category_name', '%Caminhão%'),
        supabase.from('lots').select('*', { count: 'exact', head: true }).ilike('category_name', '%Embarcação%'),
        supabase.from('lots').select('*', { count: 'exact', head: true }).ilike('category_name', '%Imóvel%'),
        supabase.from('lots').select('*', { count: 'exact', head: true }).ilike('category_name', '%Agrícola%')
      ]);

      setCategoryCounts({
        veiculos: vCount || 0,
        motocicletas: mCount || 0,
        caminhoes: cCount || 0,
        embarcacoes: eCount || 0,
        imoveis: iCount || 0,
        agricolas: aCount || 0
      });

      // 2. Buscar Lotes com dados do leilão
      let query = supabase.from('lots').select('*, auctions(status, title, start_date, end_date)', { count: 'exact' });

      // Search Filter
      if (searchTerm) {
        query = query.or(`brand.ilike.%${searchTerm}%,model.ilike.%${searchTerm}%,title.ilike.%${searchTerm}%`);
      }

      // Quick Filters
      if (activeFilter === 'Abertos para Lance') {
        // Precisa que o auction associado esteja aberto ou seja leilão
        query = query.eq('sale_type', 'Leilao');
      } else if (activeFilter === 'Venda Direta') {
        query = query.eq('sale_type', 'Venda Direta');
      }

      const from = isLoadMore ? page * PAGE_SIZE : 0;
      const to = from + PAGE_SIZE - 1;

      const { data, count, error } = await query
        .order('created_at', { ascending: false })
        .range(from, to);

      if (error) throw error;

      if (data) {
        setLots(prev => isLoadMore ? [...prev, ...data] : data);
        setHasMore(count ? from + data.length < count : false);
        if (!isLoadMore) setPage(1);
        else setPage(p => p + 1);
      }
    } catch (err: any) {
      console.error("Erro ao carregar vitrine:", err.message || err);
      if (err.details) console.error("Detalhes:", err.details);
      if (err.hint) console.error("Dica:", err.hint);
    } finally {
      setLoading(false);
      setLoadingMore(false);
    }
  }, [searchTerm, activeFilter, page]);

  // Initial Load & Filters Reset
  useEffect(() => {
    loadLots(false);
  }, [searchTerm, activeFilter]);

  // Infinite Scroll Observer
  useEffect(() => {
    const observer = new IntersectionObserver(
      entries => {
        if (entries[0].isIntersecting && hasMore && !loading && !loadingMore) {
          loadLots(true);
        }
      },
      { threshold: 1.0 }
    );

    if (observerTarget.current) {
      observer.observe(observerTarget.current);
    }

    return () => observer.disconnect();
  }, [hasMore, loading, loadingMore, loadLots]);

  return (
    <div className="bg-white min-h-screen">
      {/* Hero Banner Estilo Auto Landrini - Fidelidade Real */}
      <section className="relative h-[400px] md:h-[600px] w-full overflow-hidden bg-gray-50">
        <div className="absolute inset-0">
          <img 
            src="/banner_real.png" 
            className="w-full h-full object-cover" 
            alt="Banner Real Auto Landrini"
          />
        </div>
      </section>

      {/* Seção de Busca e Categorias Identidade Real */}
      <section className="max-w-[1400px] mx-auto px-6 -mt-32 relative z-20">
        <div className="bg-white rounded-3xl shadow-2xl p-8 border border-gray-100">
          {/* Abas Superiores */}
          <div className="flex items-center gap-2 mb-8">
            <button className="px-8 py-3 bg-white border border-gray-100 text-[#00a83e] font-black text-[11px] uppercase rounded-xl shadow-sm">Pesquisa</button>
            <button className="px-8 py-3 bg-gray-50 text-gray-400 font-bold text-[11px] uppercase rounded-xl hover:bg-gray-100 transition-all">Fabricantes</button>
          </div>

          {/* Campo de Busca Real */}
          <div className="relative flex flex-col md:flex-row gap-4 mb-10">
            <div className="flex-1 relative">
              <Search className="absolute left-6 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-300" />
              <input 
                type="text" 
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                placeholder="Digite o modelo, marca, leilão ou lote"
                className="w-full pl-16 pr-44 py-5 bg-white border border-gray-200 rounded-2xl outline-none focus:border-[#00a83e] transition-all text-sm font-bold text-gray-700 placeholder:text-gray-300 shadow-sm"
              />
              <button className="hidden md:block absolute right-2 top-2 bottom-2 bg-[#00a83e] text-white px-10 rounded-xl font-black text-[11px] uppercase tracking-widest hover:bg-green-700 transition-all">
                Pesquisar
              </button>
            </div>
            <button className="md:hidden bg-[#00a83e] text-white py-5 rounded-2xl font-black text-[11px] uppercase tracking-widest">Pesquisar</button>
          </div>

          {/* Grid de Categorias Fiel ao Site */}
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4">
            <CategoryCard icon={<Car className="w-6 h-6" />} label="Veículos" count={categoryCounts.veiculos} active />
            <CategoryCard icon={<Bike className="w-6 h-6" />} label="Motocicletas" count={categoryCounts.motocicletas} />
            <CategoryCard icon={<Truck className="w-6 h-6" />} label="Caminhões" count={categoryCounts.caminhoes} />
            <CategoryCard icon={<Ship className="w-6 h-6" />} label="Embarcações" count={categoryCounts.embarcacoes} />
            <CategoryCard icon={<HomeIcon className="w-6 h-6" />} label="Imóveis" count={categoryCounts.imoveis} />
            <CategoryCard icon={<Tractor className="w-6 h-6" />} label="Agrícolas" count={categoryCounts.agricolas} />
          </div>
        </div>
      </section>

      {/* Grid de Vitrine com Abas de Referência */}
      <section className="max-w-[1400px] mx-auto px-6 py-20 space-y-12">
        
        {/* Filtros Estilo Referência */}
        <div className="flex items-center gap-10 border-b border-gray-100 pb-2">
          {[
            { label: 'Venda Direta', color: 'border-[#00a83e]' },
            { label: 'Em Condicional', color: 'border-yellow-500' },
            { label: 'Arrematados', color: 'border-[#db2777]' }
          ].map(filter => (
            <button
              key={filter.label}
              onClick={() => setActiveFilter(filter.label)}
              className={`pb-4 px-2 text-[14px] font-black uppercase tracking-tight transition-all border-b-[3px] ${
                activeFilter === filter.label 
                ? `${filter.color} text-gray-900` 
                : 'border-transparent text-gray-400 hover:text-gray-600'
              }`}
            >
              {filter.label}
            </button>
          ))}
        </div>

        <div className="space-y-1 mb-12">
           <h2 className="text-4xl font-black text-gray-900 leading-none">Leilões</h2>
           <p className="text-3xl text-gray-400 font-light leading-none">em destaque</p>
        </div>

        {loading && page === 0 ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-10">
            {[1,2,3,4,5,6,7,8].map(i => <div key={i} className="aspect-[3/4] bg-slate-50 animate-pulse rounded-[3rem] border border-slate-100"></div>)}
          </div>
        ) : lots.length > 0 ? (
          <>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-10 animate-in fade-in slide-in-from-bottom-10 duration-1000">
              {lots.map(lot => (
                <LotCard key={lot.id} lot={lot} />
              ))}
            </div>
            {/* Infinite Scroll Trigger */}
            <div ref={observerTarget} className="py-20 text-center flex justify-center">
              {loadingMore && (
                <div className="w-12 h-12 border-4 border-emerald-600 border-t-transparent rounded-full animate-spin"></div>
              )}
              {!hasMore && lots.length > 0 && (
                <p className="text-[11px] font-black text-slate-400 uppercase tracking-[0.4em] opacity-60">Fim dos resultados para esta busca.</p>
              )}
            </div>
          </>
        ) : (
          <div className="py-40 text-center space-y-8 bg-white rounded-[4rem] border-2 border-dashed border-slate-100 shadow-inner">
            <div className="w-24 h-24 bg-slate-50 rounded-full flex items-center justify-center mx-auto shadow-sm">
              <Package className="w-12 h-12 text-slate-200" />
            </div>
            <div className="space-y-3">
              <h3 className="text-2xl font-black text-slate-900 uppercase tracking-tight">Nenhum lote disponível</h3>
              <p className="text-slate-400 text-[10px] font-bold uppercase tracking-[0.2em]">Tente refinar sua busca ou limpe os filtros.</p>
            </div>
          </div>
        )}
      </section>

      {/* Seção de Confiança - Design SaaS Premium */}
      <section className="bg-[#0b0e14] py-32 px-6 overflow-hidden relative">
        <div className="absolute top-0 left-0 w-full h-full opacity-20 pointer-events-none">
          <div className="absolute -top-40 -left-40 w-[600px] h-[600px] bg-emerald-500 rounded-full blur-[150px]"></div>
          <div className="absolute -bottom-40 -right-40 w-[600px] h-[600px] bg-emerald-500 rounded-full blur-[150px]"></div>
        </div>
        
        <div className="max-w-[1400px] mx-auto grid grid-cols-1 md:grid-cols-3 gap-16 relative z-10">
          <TrustCard 
            icon={<img src="/ssl_seal.png" className="h-20 w-auto object-contain" alt="SSL Seal" />}
            title="Segurança Máxima"
            desc="Sua participação é blindada por tecnologia SSL de 256 bits e auditada por órgãos competentes em todo o território nacional."
          />
          <TrustCard 
            icon={<Award className="w-12 h-12 text-emerald-500" />}
            title="Procedência Real"
            desc="Todos os veículos acompanham laudo cautelar e histórico completo, garantindo que você arremate com total transparência."
          />
          <TrustCard 
            icon={<ArrowRight className="w-12 h-12 text-emerald-500" />}
            title="Logística Ágil"
            desc="Processo simplificado de liberação. Arremate, pague e receba seu veículo com agilidade e suporte de nossa equipe especializada."
          />
        </div>
      </section>
    </div>
  );
}

function CategoryCard({ icon, label, count, active }: any) {
  return (
    <button className={`flex items-center justify-between p-4 rounded-xl border transition-all h-16 ${active ? 'bg-white border-[#00a83e] shadow-sm' : 'bg-white border-gray-100 hover:border-[#00a83e] hover:shadow-md'}`}>
      <div className="flex items-center gap-3">
        <div className={`text-gray-900`}>
          {icon}
        </div>
        <p className={`text-[12px] font-black uppercase tracking-tight text-gray-900`}>{label}</p>
      </div>
      <div className={`px-2 py-1 rounded-md text-[11px] font-black ${active ? 'bg-green-50 text-[#00a83e]' : 'bg-gray-50 text-emerald-500'}`}>
        {count || 0}
      </div>
    </button>
  );
}

function TrustCard({ icon, title, desc }: any) {
  return (
    <div className="space-y-6 group p-10 bg-white/5 rounded-[3rem] border border-white/5 hover:bg-white/[0.08] transition-all duration-500">
      <div className="flex justify-center md:justify-start group-hover:scale-110 transition-transform duration-500">{icon}</div>
      <h4 className="text-white text-xl font-black uppercase tracking-tight">{title}</h4>
      <p className="text-slate-400 text-[13px] font-medium leading-relaxed opacity-70 group-hover:opacity-100 transition-opacity">{desc}</p>
    </div>
  );
}

function Package({ className }: any) {
  return (
    <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className}><path d="m7.5 4.27 9 5.15"></path><path d="M21 8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16Z"></path><path d="m3.3 7 8.7 5 8.7-5"></path><path d="M12 22V12"></path></svg>
  );
}
