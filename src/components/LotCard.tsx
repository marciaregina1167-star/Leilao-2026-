'use client';

import { Gavel, Clock, MapPin, ChevronRight } from 'lucide-react';
import Link from 'next/link';

interface LotCardProps {
  lot: any;
}

export default function LotCard({ lot }: LotCardProps) {
  const formatCurrency = (val: number) => new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' }).format(val);

  return (
    <Link href={`/lote/${lot.id}`} className="group block">
      <div className="bg-white rounded-[2rem] overflow-hidden border border-gray-100 shadow-sm hover:shadow-2xl transition-all duration-500 flex flex-col h-full">
        {/* Imagem de Alta Fidelidade */}
        <div className="relative aspect-[16/10] overflow-hidden">
          <img 
            src={lot.main_image || "https://images.unsplash.com/photo-1549317661-bd32c8ce0db2?q=80&w=2070&auto=format&fit=crop"} 
            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700" 
            alt={lot.title} 
          />
          <div className="absolute top-4 left-4">
            <span className="bg-green-600 text-white text-[9px] font-black px-3 py-1.5 rounded-lg uppercase tracking-widest shadow-xl">Lote {lot.lot_number}</span>
          </div>
          <div className="absolute bottom-4 left-4 right-4">
            <div className="bg-black/40 backdrop-blur-md border border-white/10 p-3 rounded-xl flex items-center justify-between text-white">
              <div className="flex items-center gap-2">
                <div className="w-2 h-2 bg-green-500 rounded-full animate-pulse"></div>
                <span className="text-[10px] font-black uppercase tracking-widest">Leilão Online</span>
              </div>
              <span className="text-[9px] font-bold uppercase opacity-70">Encerra em 2d</span>
            </div>
          </div>
        </div>

        {/* Informações do Veículo */}
        <div className="p-6 flex flex-col flex-grow space-y-4">
          <div className="space-y-1">
            <h3 className="text-md font-black text-gray-900 uppercase tracking-tight leading-tight line-clamp-2 min-h-[3rem]">{lot.title}</h3>
            <div className="flex items-center gap-1.5 text-[9px] font-bold text-gray-400 uppercase tracking-widest">
              <MapPin className="w-3 h-3 text-green-500" /> {lot.city || 'São Paulo'}, {lot.state || 'SP'}
            </div>
          </div>

          <div className="flex items-center gap-4 py-3 border-y border-gray-50">
            <div className="flex-1">
              <p className="text-[8px] font-bold text-gray-300 uppercase tracking-widest">Ano</p>
              <p className="text-[11px] font-black text-gray-700">{lot.year_fab}/{lot.year_model}</p>
            </div>
            <div className="flex-1 border-l border-gray-50 pl-4">
              <p className="text-[8px] font-bold text-gray-300 uppercase tracking-widest">Combustível</p>
              <p className="text-[11px] font-black text-gray-700 uppercase">{lot.fuel || 'Flex'}</p>
            </div>
          </div>

          <div className="pt-2 flex justify-between items-end mt-auto">
            <div className="space-y-0.5">
              <p className="text-[9px] font-black text-green-600 uppercase tracking-widest">Lance Atual</p>
              <p className="text-xl font-black text-gray-900 tracking-tighter">{formatCurrency(lot.current_price)}</p>
            </div>
            <div className="bg-green-600 text-white px-5 py-3 rounded-xl font-black text-[9px] uppercase tracking-widest group-hover:bg-gray-900 transition-colors flex items-center gap-2">
              Dar Lance <ChevronRight className="w-3 h-3" />
            </div>
          </div>
        </div>
      </div>
    </Link>
  );
}
