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
  const [currentPrice, setCurrentPrice] = useState(Number(initialPrice));
  const [bids, setBids] = useState<any[]>([]);
  const [manualBid, setManualBid] = useState('');
  const [manualBidStr, setManualBidStr] = useState('');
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
        // Busca os dados do perfil para o novo lance em tempo real
        supabase.from('profiles').select('full_name, nickname').eq('id', payload.new.user_id).single().then(({ data }) => {
          setBids((prev) => [{ ...payload.new, profiles: data }, ...prev]);
          setCurrentPrice(Number(payload.new.amount));
        });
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
    const { data } = await supabase.from('bids').select('*, profiles(full_name, nickname)').eq('lot_id', lotId).order('created_at', { ascending: false });
    if (data && data.length > 0) {
      setBids(data);
      setCurrentPrice(Number(data[0].amount));
    }
  };

  const handleManualBidChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    let val = e.target.value.replace(/\D/g, ''); // Remove não-números
    if (val === '') {
      setManualBidStr('');
      setManualBid('0');
      return;
    }
    const numericValue = parseInt(val, 10) / 100;
    setManualBid(numericValue.toString());
    setManualBidStr(new Intl.NumberFormat('pt-BR', { minimumFractionDigits: 2, maximumFractionDigits: 2 }).format(numericValue));
  };

  async function handleBid(amount: number) {
    if (!user) return alert("Faça login para dar lances!");
    if (!profile?.is_approved) return alert("Sua conta ainda não foi aprovada pelo administrador.");
    if (amount <= Number(currentPrice)) return alert(`O lance deve ser maior que o preço atual (${formatCurrency(currentPrice)})!`);

    const { error } = await supabase.from('bids').insert([{
      lot_id: lotId,
      user_id: user.id,
      amount: amount,
      user_name_masked: profile.nickname || profile.full_name || 'Licitante',
    }]);

    if (error) {
      alert("Erro ao enviar lance: " + error.message);
    } else {
      setManualBidStr('');
      setManualBid('');
    }
  }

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

          {/* Botões de Lance Dinâmicos */}
          <div className="space-y-2">
            {[
              Number(currentPrice) + minIncrement, 
              Number(currentPrice) + (minIncrement * 2), 
              Number(currentPrice) + (minIncrement * 3), 
              Number(currentPrice) + (minIncrement * 4)
            ].map((val) => (
              <button 
                key={val}
                onClick={() => handleBid(val)}
                className="w-full flex items-center justify-between p-3 bg-gray-50/50 hover:bg-gray-100 border border-gray-100 rounded-lg group transition-all"
              >
                <div className="flex items-center gap-3">
                   <div className="w-6 h-6 bg-white border border-gray-200 rounded-full flex items-center justify-center text-green-600 group-hover:scale-110 transition-transform">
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
            <p className="text-[8px] font-black text-gray-400 uppercase tracking-widest">Para outros valores (Mín. {formatCurrency(Number(currentPrice) + minIncrement)}):</p>
            <div className="flex gap-2">
               <div className="relative flex-1">
                 <div className="absolute left-3 top-1/2 -translate-y-1/2 text-[10px] font-black text-gray-400">R$</div>
                 <input 
                   type="text" 
                   value={manualBidStr}
                   onChange={handleManualBidChange}
                   placeholder="0,00" 
                   className="w-full border border-gray-200 rounded pl-8 pr-3 py-2 text-[10px] font-black outline-none focus:ring-1 focus:ring-green-500"
                 />
               </div>
               <button 
                 onClick={() => handleBid(parseFloat(manualBid))}
                 className="bg-black text-white px-4 py-2 rounded text-[9px] font-black uppercase tracking-widest whitespace-nowrap hover:bg-gray-800 transition-colors"
               >
                 Dar Lance
               </button>
            </div>
          </div>

          {/* Lógica do Botão de Habilitação */}
          {!user ? (
            <Link href="/login" className="block w-full text-center bg-green-600 text-white py-4 rounded-lg font-black text-[10px] uppercase tracking-widest shadow-lg shadow-green-600/20 hover:bg-green-700 transition-all">
              Habilitar-se para leilão
            </Link>
          ) : !profile?.is_approved ? (
            <button disabled className="w-full bg-amber-100 text-amber-700 py-4 rounded-lg font-black text-[10px] uppercase tracking-widest cursor-not-allowed">
              Aguardando Aprovação
            </button>
          ) : null}

          {/* Countdown com Ícone de Relógio */}
          <div className="flex items-center justify-center gap-3 py-6 text-[#00a650] border-t border-gray-100">
            <Clock className="w-5 h-5 animate-pulse" />
            <div className="text-center">
              <p className="text-[16px] font-bold tracking-wide" style={{ fontFamily: "'Roboto', sans-serif" }}>
                {timeLeft.days} dias
              </p>
              <p className="text-[11px] font-bold uppercase tracking-wider" style={{ fontFamily: "'Roboto', sans-serif" }}>
                {timeLeft.hours} HORAS, {timeLeft.minutes} MINUTOS E {timeLeft.seconds} SEGUNDOS
              </p>
            </div>
          </div>
        </div>

        {/* Rodapé Cinza do Painel - Lance Atual */}
        <div className="bg-[#f5f5f5] p-8 text-center border-t border-gray-200">
          <p className="text-[10px] font-black text-gray-400 uppercase tracking-widest mb-1">Lance Atual</p>
          <p className="text-[40px] font-bold text-gray-900 tracking-tight leading-none mb-3" style={{ fontFamily: "'Cuprum', sans-serif" }}>
            {formatCurrency(currentPrice)}
          </p>
          <div className="text-[9px] font-bold text-gray-400 uppercase tracking-widest">
             {new Date(bids[0]?.created_at).toLocaleString('pt-BR') || '---'} | Usuário: <span className="text-gray-600 font-black">
               {bids[0]?.profiles?.nickname || bids[0]?.profiles?.full_name || 'Usuário'}
             </span>
          </div>
        </div>
      </div>
    </div>
  );
}

function ChevronDown({ className }: any) {
  return <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className}><path d="m6 9 6 6 6-6"></path></svg>;
}
