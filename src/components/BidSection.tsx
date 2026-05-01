'use client';

import { useState, useEffect } from 'react';
import { supabase } from '@/lib/supabase';
import { Clock, PlusCircle, ChevronLeft, ChevronRight, Gavel, UserCheck } from 'lucide-react';
import Link from 'next/link';

interface BidSectionProps {
  lotId: string;
  initialPrice: number;
  minIncrement: number;
}

export default function BidSection({ lotId, initialPrice, minIncrement }: BidSectionProps) {
  const [currentPrice, setCurrentPrice] = useState(initialPrice);
  const [bids, setBids] = useState<any[]>([]);
  const [manualBid, setManualBid] = useState('');
  const [user, setUser] = useState<any>(null);
  const [profile, setProfile] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  
  // Timer Mock conforme o print (6 dias...)
  const [timeLeft, setTimeLeft] = useState({ days: 6, hours: 20, minutes: 46, seconds: 55 });

  useEffect(() => {
    checkUser();
    fetchBids();
    
    const timer = setInterval(() => {
      setTimeLeft(prev => {
        if (prev.seconds > 0) return { ...prev, seconds: prev.seconds - 1 };
        if (prev.minutes > 0) return { ...prev, minutes: prev.minutes - 1, seconds: 59 };
        if (prev.hours > 0) return { ...prev, hours: prev.hours - 1, minutes: 59, seconds: 59 };
        return prev;
      });
    }, 1000);

    const channel = supabase.channel(`lot-${lotId}`)
      .on('postgres_changes', { event: 'INSERT', schema: 'public', table: 'bids', filter: `lot_id=eq.${lotId}` }, (payload) => {
        setBids((prev) => [payload.new, ...prev]);
        setCurrentPrice(payload.new.amount);
      })
      .subscribe();

    return () => { 
      supabase.removeChannel(channel); 
      clearInterval(timer);
    };
  }, [lotId]);

  const checkUser = async () => {
    const { data: { user } } = await supabase.auth.getUser();
    setUser(user);
    if (user) {
      const { data } = await supabase.from('profiles').select('*').eq('id', user.id).single();
      setProfile(data);
    }
    setLoading(false);
  };

  const fetchBids = async () => {
    const { data } = await supabase.from('bids').select('*').eq('lot_id', lotId).order('created_at', { ascending: false });
    if (data && data.length > 0) {
      setBids(data);
      setCurrentPrice(data[0].amount);
    }
  };

  const formatCurrency = (val: number) => new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' }).format(val);

  if (loading) return <div className="h-[600px] bg-gray-50 rounded-lg animate-pulse"></div>;

  return (
    <div className="flex flex-col gap-4 w-full">
      {/* Navegação entre Lotes - Idêntico ao Print */}
      <div className="flex items-center gap-2">
        <button className="p-2 border border-gray-200 rounded text-gray-400 hover:bg-gray-50"><ChevronLeft className="w-4 h-4" /></button>
        <div className="flex-1 bg-white border border-gray-200 rounded px-4 py-2 text-[9px] font-bold text-gray-700 flex justify-between items-center">
          <span>06 - BMW F 850 GS - 21/21</span>
          <ChevronDown className="w-3 h-3" />
        </div>
        <button className="p-2 border border-gray-200 rounded text-gray-400 hover:bg-gray-50"><ChevronRight className="w-4 h-4" /></button>
      </div>

      <div className="bg-white border border-gray-200 rounded-lg shadow-sm overflow-hidden">
        {/* Header Preto */}
        <div className="bg-black text-white text-center py-2.5 text-[10px] font-black uppercase tracking-widest">
          Aberto para Lances
        </div>

        <div className="p-6 space-y-6">
          {/* Grid de Informações Técnicas do Leilão */}
          <div className="grid grid-cols-2 gap-y-4 text-[9px]">
            <div>
              <p className="text-gray-400 font-bold uppercase">Lance Inicial</p>
              <p className="text-gray-800 font-black">R$ 22.200,00</p>
            </div>
            <div className="pl-4 border-l border-gray-100">
              <p className="text-gray-400 font-bold uppercase">Lote</p>
              <p className="text-gray-800 font-black">39 / 6</p>
            </div>
            <div>
              <p className="text-gray-400 font-bold uppercase">Início</p>
              <p className="text-gray-800 font-black">30/04/24 - 09:06</p>
            </div>
            <div className="pl-4 border-l border-gray-100">
              <p className="text-gray-400 font-bold uppercase">Término</p>
              <p className="text-gray-800 font-black">08/05/24 - 09:21</p>
            </div>
          </div>

          {/* Botões de Lance Dinâmicos conforme o print */}
          <div className="space-y-2">
            {[25700, 26200, 26700, 27200].map((val) => (
              <button 
                key={val}
                className="w-full flex items-center justify-between p-3 bg-gray-50/50 hover:bg-gray-100 border border-gray-100 rounded-lg group transition-all"
              >
                <div className="flex items-center gap-3">
                   <div className="w-6 h-6 bg-white border border-gray-200 rounded-full flex items-center justify-center text-green-600">
                      <PlusCircle className="w-4 h-4" />
                   </div>
                   <span className="text-[10px] font-black text-gray-800 uppercase tracking-widest">Ofertar</span>
                </div>
                <span className="text-[10px] font-black text-gray-700">{formatCurrency(val)}</span>
              </button>
            ))}
          </div>

          {/* Lance Manual */}
          <div className="space-y-2">
            <p className="text-[8px] font-black text-gray-400 uppercase tracking-widest">Para outros valores:</p>
            <div className="flex gap-2">
               <input 
                 type="text" 
                 placeholder="0,00" 
                 className="flex-1 border border-gray-200 rounded px-4 py-2.5 text-xs font-black outline-none focus:ring-1 focus:ring-green-500"
               />
               <button className="bg-black text-white px-6 py-2.5 rounded text-[9px] font-black uppercase tracking-widest">Dar Lance</button>
            </div>
          </div>

          {/* Botão de Habilitação Idêntico */}
          <button className="w-full bg-green-600 text-white py-4 rounded-lg font-black text-[10px] uppercase tracking-widest shadow-lg shadow-green-600/20 hover:bg-green-700 transition-all">
            Habilitar-se para leilão
          </button>

          {/* Countdown com Ícone de Relógio */}
          <div className="flex items-center justify-center gap-2 py-4 text-green-600 border-t border-gray-100">
            <Clock className="w-5 h-5 animate-pulse" />
            <div className="text-center">
              <p className="text-[14px] font-black tracking-tight">
                {timeLeft.days} dias
              </p>
              <p className="text-[10px] font-bold uppercase tracking-widest">
                {timeLeft.hours} horas, {timeLeft.minutes} minutos e {timeLeft.seconds} segundos
              </p>
            </div>
          </div>
        </div>

        {/* Rodapé Cinza do Painel - Lance Atual */}
        <div className="bg-gray-100 p-6 text-center border-t border-gray-200">
          <p className="text-[10px] font-black text-gray-400 uppercase tracking-widest mb-1">Lance Atual</p>
          <p className="text-3xl font-black text-gray-900 tracking-tighter mb-2">{formatCurrency(currentPrice)}</p>
          <div className="text-[9px] font-bold text-gray-400 uppercase tracking-widest">
             01/05/2024 09:17 | Usuário: <span className="text-gray-600 font-black">{bids[0]?.user_name_masked || 'Vicente fonseca'}</span>
          </div>
        </div>
      </div>
    </div>
  );
}

function ChevronDown({ className }: any) {
  return <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className}><path d="m6 9 6 6 6-6"></path></svg>;
}
