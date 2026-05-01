'use client';

import { useState, useEffect, use } from 'react';
import { supabase } from '@/lib/supabase';
import { 
  ChevronLeft, ChevronRight, Eye, Gavel, Lock, Info, 
  MapPin, Calendar, Fuel, Gauge, Hash, ShieldCheck, ChevronDown
} from 'lucide-react';
import Link from 'next/link';
import BidSection from '@/components/BidSection';

export default function LotDetailsPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params);
  const [lot, setLot] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [views, setViews] = useState(27); // Fixando conforme o print para fidelidade inicial

  useEffect(() => {
    async function load() {
      const { data } = await supabase.from('lots').select('*').eq('id', id).single();
      if (data) setLot(data);
      setLoading(false);
    }
    load();
  }, [id]);

  if (loading || !lot) return <div className="p-20 text-center font-black uppercase text-gray-300">Carregando Detalhes...</div>;

  return (
    <div className="bg-white min-h-screen pb-20">
      <div className="max-w-[1200px] mx-auto px-4 py-8">
        
        {/* Top Header - Idêntico ao Print */}
        <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 mb-6">
          <div className="space-y-2">
            <h1 className="text-xl font-black text-gray-800 uppercase">{lot.title}</h1>
            <div className="flex flex-wrap items-center gap-2">
              <span className="bg-gray-400 text-white text-[8px] font-bold px-2 py-1 rounded">Recuperados de Financiamento</span>
              <div className="flex items-center gap-3 ml-4">
                <Badge icon={<Gavel className="w-3 h-3" />} text="8 Lances" />
                <Badge icon={<Lock className="w-3 h-3" />} text="Privado" />
                <Badge icon={<Eye className="w-3 h-3" />} text={`${views} Visualizações`} />
                <Badge text="Preço Único" />
              </div>
            </div>
          </div>
          <div className="text-[10px] font-bold text-gray-400 uppercase flex items-center gap-1">
            <MapPin className="w-3 h-3" /> {lot.city || 'Botucatu'}, SP
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
          {/* Lado Esquerdo: Imagem e Descrição */}
          <div className="lg:col-span-8 space-y-8">
            <div className="relative aspect-video rounded-lg overflow-hidden border border-gray-100 shadow-sm bg-gray-50">
              <img src={lot.main_image || "https://images.unsplash.com/photo-1549317661-bd32c8ce0db2?q=80&w=2070&auto=format&fit=crop"} className="w-full h-full object-cover" alt="Veículo" />
              <button className="absolute left-4 top-1/2 -translate-y-1/2 bg-black/50 p-2 text-white rounded-full"><ChevronLeft /></button>
              <button className="absolute right-4 top-1/2 -translate-y-1/2 bg-black/50 p-2 text-white rounded-full"><ChevronRight /></button>
              <div className="absolute bottom-4 right-4 bg-white/90 p-2 rounded shadow-lg">
                <img src="https://autolandrini.com/imagens/logos/principal_07.png" className="h-4" alt="Watermark" />
              </div>
            </div>

            {/* Thumbnails */}
            <div className="grid grid-cols-4 gap-4">
              {[1,2,3,4].map(i => (
                <div key={i} className="aspect-video bg-gray-100 rounded-lg overflow-hidden cursor-pointer hover:border-green-500 border-2 border-transparent transition-all">
                  <img src={lot.main_image || "https://images.unsplash.com/photo-1549317661-bd32c8ce0db2?q=80&w=2070&auto=format&fit=crop"} className="w-full h-full object-cover opacity-80" alt="Thumbnail" />
                </div>
              ))}
            </div>

            {/* Descrição em Grid - Idêntico ao Print */}
            <div className="space-y-6">
              <div className="flex items-center justify-between border-b-2 border-green-500 pb-2">
                <h2 className="text-sm font-black text-gray-800 uppercase tracking-tight">Descrição</h2>
                <span className="bg-green-600 text-white text-[8px] font-black px-3 py-1 rounded">Online e Presencial</span>
              </div>
              
              <div className="grid grid-cols-2 md:grid-cols-5 gap-y-6 text-[10px]">
                <InfoRow label="Marca" value={lot.brand || 'BMW'} />
                <InfoRow label="Modelo" value={lot.model || 'F 850'} />
                <InfoRow label="Versão" value="GS" />
                <InfoRow label="Categoria" value="Motocicletas" />
                <InfoRow label="Ano do Modelo" value={lot.year_model || '2021'} />
                <InfoRow label="Ano de Fabricação" value={lot.year_fab || '2021'} />
                <InfoRow label="Combustível" value={lot.fuel || 'Gasolina'} />
                <InfoRow label="Câmbio" value="Manual" />
                <InfoRow label="Quilometragem" value={`${lot.km || '24.332'}`} />
                <InfoRow label="Tipo de Chassi" value="Normal" />
                <InfoRow label="Chave" value="Sim" />
                <InfoRow label="Condições de Funcionamento" value="Motor de partida e engrena" />
                <InfoRow label="Tipo de Documento" value="Normal" />
                <InfoRow label="Blindagem" value="Não" />
              </div>
            </div>

            {/* Accordions */}
            <div className="space-y-2">
              <Accordion label="Histórico de Lances" />
              <Accordion label="Visitação" />
              <Accordion label="Condições de Venda" />
              <Accordion label="Importante" />
            </div>
          </div>

          {/* Lado Direito: Painel de Lances */}
          <div className="lg:col-span-4 space-y-6">
            <BidSection 
              lotId={id} 
              initialPrice={lot.initial_price || 22200} 
              minIncrement={500} 
            />

            {/* Caixa de Observação Idêntica ao Print */}
            <div className="bg-gray-50 border border-gray-200 rounded-lg p-6 space-y-4">
              <h3 className="text-[11px] font-black text-green-600 uppercase border-b border-gray-200 pb-2">Observação</h3>
              <div className="text-[10px] text-gray-600 space-y-3 leading-relaxed">
                <p><strong>Bem em Exposição:</strong> R. Z Lurdes Tonelli Basseto, 269 - Distrito Industrial III, Botucatu - SP</p>
                <p><strong>CEP:</strong> 18608-760</p>
                <p><strong>Vendedor:</strong> Bancos e Financeiras</p>
                <p><strong>Entrega de Documentação:</strong> Os documentos terão o prazo de entrega de 15 a 30 dias úteis.</p>
                <p><strong>Forma de Pagamento dos Veículos Arrematados:</strong> Depósito em Conta ou Transferência Bancária.</p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

function Badge({ icon, text }: any) {
  return (
    <div className="flex items-center gap-1.5 bg-gray-100 px-2 py-1 rounded text-[8px] font-bold text-gray-500 uppercase">
      {icon} {text}
    </div>
  );
}

function InfoRow({ label, value }: any) {
  return (
    <div className="space-y-1">
      <p className="text-gray-400 font-bold uppercase text-[8px]">{label}</p>
      <p className="text-gray-800 font-black uppercase">{value}</p>
    </div>
  );
}

function Accordion({ label }: any) {
  return (
    <div className="border border-gray-100 rounded-lg overflow-hidden">
      <button className="w-full flex items-center justify-between p-4 bg-gray-50/50 hover:bg-gray-50 transition-all text-left">
        <span className="text-[10px] font-black text-gray-700 uppercase tracking-tight">{label}</span>
        <ChevronDown className="w-4 h-4 text-gray-400" />
      </button>
    </div>
  );
}
