'use client';

import { useState, useEffect } from 'react';
import { supabase } from '@/lib/supabase';
import LotCard from '@/components/LotCard';
import { Gavel, Search, Filter } from 'lucide-react';

export default function UserAuctions() {
  const [lots, setLots] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchLots = async () => {
      const { data } = await supabase.from('lots').select('*').order('lot_number', { ascending: true });
      setLots(data || []);
      setLoading(false);
    };
    fetchLots();
  }, []);

  return (
    <div className="space-y-10">
      <header className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-black text-gray-900 uppercase tracking-tight">Leilões Disponíveis</h1>
          <p className="text-gray-400 text-[10px] font-bold uppercase tracking-widest mt-1">Explore os lotes abertos para lances agora</p>
        </div>
        
        <div className="flex items-center gap-3">
          <div className="bg-white px-4 py-2 rounded-xl border border-gray-100 flex items-center gap-2 shadow-sm">
            <Search className="w-4 h-4 text-gray-300" />
            <input type="text" placeholder="Buscar lote..." className="bg-transparent outline-none text-[10px] font-bold uppercase" />
          </div>
          <button className="bg-gray-900 text-white p-2.5 rounded-xl">
            <Filter className="w-4 h-4" />
          </button>
        </div>
      </header>

      {loading ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-8">
          {[1,2,3,4,5,6].map(i => <div key={i} className="h-[400px] bg-gray-100 animate-pulse rounded-3xl"></div>)}
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-8">
          {lots.map(lot => (
            <LotCard key={lot.id} lot={lot} />
          ))}
          {lots.length === 0 && (
            <div className="col-span-full py-20 text-center">
              <Gavel className="w-16 h-16 text-gray-100 mx-auto mb-6" />
              <p className="text-gray-300 font-black uppercase text-xs tracking-widest">Nenhum leilão disponível no momento.</p>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
