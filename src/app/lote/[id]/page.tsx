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
  const [views, setViews] = useState(27);
  const [bidCount, setBidCount] = useState(0);

  useEffect(() => {
    async function load() {
      const { data } = await supabase.from('lots').select('*').eq('id', id).single();
      if (data) setLot(data);
      
      const { count } = await supabase.from('bids').select('*', { count: 'exact' }).eq('lot_id', id);
      setBidCount(count || 0);
      
      setLoading(false);
    }
    load();
    handleViews();

    const channel = supabase.channel(`lot-count-${id}`)
      .on('postgres_changes', { event: 'INSERT', schema: 'public', table: 'bids', filter: `lot_id=eq.${id}` }, () => {
        setBidCount(prev => prev + 1);
      })
      .subscribe();

    return () => { supabase.removeChannel(channel); };
  }, [id]);

  const handleViews = () => {
    const storageKey = `lot-views-${id}`;
    let currentViews = parseInt(localStorage.getItem(storageKey) || '0');
    if (currentViews === 0) {
      currentViews = Math.floor(Math.random() * (427 - 154 + 1)) + 154;
    } else {
      currentViews += Math.floor(Math.random() * 3) + 1;
    }
    localStorage.setItem(storageKey, currentViews.toString());
    setViews(currentViews);
  };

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
                <Badge icon={<Gavel className="w-3 h-3" />} text={`${bidCount} Lances`} />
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
              <Accordion label="Histórico de Lances">
                 <p className="italic text-gray-400">O histórico de lances detalhado estará disponível apenas para usuários habilitados e logados.</p>
              </Accordion>
              
              <Accordion label="Visitação">
                <p><strong>Visitação:</strong> Um dia antes do Leilão, das 09:00h às 12:00h.</p>
                <p><strong>Retirada:</strong> De 12 à 24 horas após a compensação do pagamento.</p>
                <p>Mediante agendamento prévio via E-mail.</p>
                <p>É de inteira responsabilidade dos arrematantes aos bens disponíveis para venda antes do pregão, não podendo alegar desconhecimento, assim como, não será aceito desistência e visitação após a arrematação do lote.</p>
              </Accordion>

              <Accordion label="Condições de Venda">
                <p><strong>ADVERTÊNCIA:</strong> Aquele que tentar fraudar a arrecadação, além da reparação do dano na esfera cível - arts. 186 e 927 do Código Civil Brasileiro -, ficará sujeito às penalidades dos artigos 335 e/ou 337-I do Código Penal Brasileiro, bem como ficará impedido de participar por 24 (vinte e quatro) meses de leilões a serem promovidos por Órgãos Públicos e/ou conduzidas por este Leiloeiro Público Oficial.</p>
                <p>Art. 335. - Impedir, perturbar ou fraudar concorrência pública ou venda em hasta pública, promovida pela administração federal, estadual ou municipal, ou por entidade paraestatal; afastar ou procurar afastar concorrente ou licitante, por meio de violência, grave ameaça, fraude ou oferecimento de vantagem: Pena - detenção, de seis meses a dois anos, ou multa, além da pena correspondente à violência.”</p>
                <p>“Art. 337-I. - Impedir, perturbar ou fraudar a realização de qualquer ato de processo licitatório: Pena - detenção, de 6 (seis) meses a 3 (três) anos, e multa.”</p>
                <p>Ocorrendo desistência ou arrependimento do lance ou proposta, por parte do arrematante o mesmo ficará obrigado a pagar 25% (vinte e cinco por cento) sobre o lance e comissão de leiloeiro, a título de multa, a ser revertida em favor da empresa vendedora ou comitente.</p>
                <p className="font-bold text-gray-800">LANCES EFETUADOS, SÃO IRREVOGÁVEIS, IRRETRATÁVEIS E SIGNIFICAM COMPROMISSO ASSUMIDO. EFETUE APENAS COM REAL INTERESSE EM ADQUIRIR OS BENS OFERTADOS.</p>
                <p><strong>Prazo para pagamento:</strong> Até às 17:00 hs do dia do leilão.</p>
                <p><strong>Forma de pagamento:</strong> Depósito ou Transferência Bancária.</p>
              </Accordion>

              <Accordion label="Importante">
                <ol className="list-decimal pl-4 space-y-2">
                  <li>No ato da arrematação o comprador receberá um Auto de Arremate Provisório, documentação que oficializa o arremate do Lote.</li>
                  <li>O prazo para emissão de Nota Fiscal e reconhecimento do recibo de compra e venda é de até 48hs após a quitação do lote.</li>
                  <li>O prazo para liberação de retirada / envio do veículo é de até 24hs após a emissão da Nota Fiscal.</li>
                  <li>Quaisquer débitos de IPVA e MULTAS serão de responsabilidade do comitente/vendedor.</li>
                </ol>
                <p className="mt-4 font-bold text-gray-800">Dúvidas? Entre em contato através de nossa Central de Atendimento.</p>
              </Accordion>
            </div>
          </div>

          {/* Lado Direito: Painel de Lances */}
          <div className="lg:col-span-4 space-y-6">
            <BidSection 
              lotId={id} 
              initialPrice={lot.initial_price || 22200} 
              minIncrement={500} 
            />

            {/* Caixa de Observação Refinada */}
            <div className="bg-[#fafafa] border border-gray-200 rounded-md p-5 mt-4 space-y-3 shadow-sm">
              <h3 className="text-[13px] font-black text-[#00a650] uppercase tracking-wide border-b border-gray-200 pb-2">Observação</h3>
              <div className="text-[11px] text-gray-700 space-y-3 leading-relaxed">
                <p><strong className="text-gray-900">Bem em Exposição:</strong> R. Z Lurdes Tonelli Basseto, 269 - Distrito Industrial III, Botucatu - SP</p>
                <p><strong className="text-gray-900">CEP:</strong> 18608-760</p>
                <p><strong className="text-gray-900">Vendedor:</strong> Bancos e Financeiras</p>
                <p><strong className="text-gray-900">Entrega de Documentação:</strong> Os documentos terão o prazo de entrega de 15 a 30 dias úteis.</p>
                <p><strong className="text-gray-900">Forma de Pagamento dos Veículos Arrematados:</strong> Depósito em Conta ou Transferência Bancária.</p>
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

function Accordion({ label, children }: any) {
  const [isOpen, setIsOpen] = useState(false);
  return (
    <div className="border border-gray-100 rounded-lg overflow-hidden">
      <button 
        onClick={() => setIsOpen(!isOpen)}
        className="w-full flex items-center justify-between p-4 bg-gray-50/50 hover:bg-gray-50 transition-all text-left"
      >
        <span className="text-[10px] font-black text-gray-700 uppercase tracking-tight">{label}</span>
        <ChevronDown className={`w-4 h-4 text-gray-400 transition-transform ${isOpen ? 'rotate-180' : ''}`} />
      </button>
      {isOpen && (
        <div className="p-6 bg-white border-t border-gray-50 text-[11px] text-gray-600 leading-relaxed font-medium space-y-4">
          {children}
        </div>
      )}
    </div>
  );
}
