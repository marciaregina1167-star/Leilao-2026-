'use client';

import { Gavel, Clock, MapPin, ChevronRight } from 'lucide-react';
import Link from 'next/link';

interface LotCardProps {
  lot: any;
}

export default function LotCard({ lot }: LotCardProps) {
  const formatCurrency = (val: number) => new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' }).format(val);

  return (
    <div className="bg-white rounded-2xl overflow-hidden border border-gray-100 shadow-sm hover:shadow-xl transition-all duration-300 flex flex-col h-full group">
      {/* Imagem com Badge superior direito */}
      <div className="relative aspect-[16/10] overflow-hidden">
        <img 
          src={lot.main_image || "https://images.unsplash.com/photo-1549317661-bd32c8ce0db2?q=80&w=2070&auto=format&fit=crop"} 
          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500" 
          alt={lot.title} 
        />
        {/* Badge superior direito (estilo referência) */}
        <div className="absolute top-3 right-3 bg-white/95 backdrop-blur-sm border border-blue-100 text-[#2563eb] px-3 py-1.5 rounded-lg flex items-center gap-2 shadow-sm z-10">
           <span className="text-[11px] font-black">{lot.auctions?.lots_count || lot.lots_count || 12} Lotes</span>
        </div>
      </div>

      {/* Faixa de Título e Código (Estilo Barra Cinza) */}
      <div className="bg-[#8e9196] px-4 py-2 flex items-center justify-between text-white">
        <span className="text-[10px] font-black uppercase tracking-tight truncate max-w-[70%]">
          {lot.category_name || 'Recuperados de Financiamento'}
        </span>
        <span className="text-[10px] font-black uppercase tracking-tighter">
          Cód. {lot.lot_number || lot.id.substring(0, 3)}
        </span>
      </div>

      {/* Conteúdo Principal */}
      <div className="p-5 space-y-5 flex-grow flex flex-col">
        {/* Título do Veículo */}
        <h3 className="text-[13px] font-black text-gray-900 uppercase tracking-tight leading-tight line-clamp-1">
          {lot.title}
        </h3>

        {/* Grade de Abertura/Fechamento (Fiel ao Print) */}
        <div className="grid grid-cols-2 gap-4">
           <div>
             <p className="text-[10px] font-black text-gray-900 uppercase mb-1">Abertura</p>
             <p className="text-[11px] font-bold text-gray-400">{new Date(lot.start_date || Date.now()).toLocaleDateString('pt-BR')} - 09:00</p>
           </div>
           <div className="text-right">
             <p className="text-[10px] font-black text-gray-900 uppercase mb-1">Fechamento</p>
             <p className="text-[11px] font-bold text-gray-400">{new Date(lot.end_date || Date.now() + 604800000).toLocaleDateString('pt-BR')} - 09:30</p>
           </div>
        </div>

        {/* Cronômetro (Fiel ao Print) */}
        <div className="flex items-center justify-center gap-3 py-3 border-y border-gray-50">
           <Clock className="w-5 h-5 text-[#00a83e]" />
           <p className="text-[12px] font-black text-gray-900 tracking-tight">
             6 dias <span className="font-bold text-gray-400">18 horas e 27 minutos</span>
           </p>
        </div>

        {/* Botão de Lances (Fiel ao Print) */}
        <Link 
          href={`/lote/${lot.id}`}
          className="w-full bg-[#00a83e] hover:bg-green-700 text-white py-4 rounded-xl font-black text-[12px] uppercase tracking-widest text-center transition-all shadow-md shadow-green-600/10 active:scale-95"
        >
          Aberto para Lances
        </Link>
      </div>
    </div>
  );
}
