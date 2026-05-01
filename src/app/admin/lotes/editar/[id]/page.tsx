'use client';

import { useState, useEffect, use } from 'react';
import { supabase } from '@/lib/supabase';
import { useRouter } from 'next/navigation';
import { Save, ArrowLeft, Trash2 } from 'lucide-react';

export default function EditLotPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params);
  const [loading, setLoading] = useState(false);
  const router = useRouter();
  const [formData, setFormData] = useState<any>(null);

  useEffect(() => {
    fetchLot();
  }, [id]);

  const fetchLot = async () => {
    const { data } = await supabase.from('lots').select('*').eq('id', id).single();
    if (data) setFormData(data);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    
    const { error } = await supabase.from('lots').update({
      ...formData,
      lot_number: parseInt(formData.lot_number),
      current_price: parseFloat(formData.current_price),
      min_increment: parseFloat(formData.min_increment)
    }).eq('id', id);

    if (error) {
      alert("Erro ao salvar: " + error.message);
    } else {
      alert("Lote atualizado com sucesso!");
      router.push('/admin/lotes');
    }
    setLoading(false);
  };

  if (!formData) return <div className="p-20 text-center font-black uppercase text-gray-300">Carregando dados do lote...</div>;

  return (
    <div className="p-6 md:p-10 max-w-4xl mx-auto space-y-8">
      <header className="flex items-center justify-between">
        <button onClick={() => router.back()} className="flex items-center gap-2 text-[10px] font-black text-gray-400 uppercase hover:text-green-600 transition-all">
          <ArrowLeft className="w-4 h-4" /> Voltar
        </button>
        <h1 className="text-2xl font-black text-gray-900 uppercase tracking-tight">Editar Lote #{formData.lot_number}</h1>
      </header>

      <form onSubmit={handleSubmit} className="bg-white rounded-[2.5rem] shadow-xl border border-gray-50 overflow-hidden">
        <div className="p-6 md:p-10 space-y-10">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="space-y-2">
              <label className="text-[10px] font-black text-gray-400 uppercase">Título</label>
              <input 
                type="text" 
                value={formData.title}
                className="w-full px-6 py-4 bg-gray-50 border-none rounded-2xl outline-none focus:ring-2 focus:ring-green-500/20 text-sm font-semibold"
                onChange={(e) => setFormData({...formData, title: e.target.value})}
              />
            </div>
            <div className="space-y-2">
              <label className="text-[10px] font-black text-gray-400 uppercase">Preço Atual</label>
              <input 
                type="number" 
                value={formData.current_price}
                className="w-full px-6 py-4 bg-gray-50 border-none rounded-2xl outline-none focus:ring-2 focus:ring-green-500/20 text-sm font-semibold"
                onChange={(e) => setFormData({...formData, current_price: e.target.value})}
              />
            </div>
          </div>

          <div className="space-y-2">
            <label className="text-[10px] font-black text-gray-400 uppercase">URL da Imagem</label>
            <input 
              type="text" 
              value={formData.main_image}
              className="w-full px-6 py-4 bg-gray-50 border-none rounded-2xl outline-none focus:ring-2 focus:ring-green-500/20 text-xs font-semibold"
              onChange={(e) => setFormData({...formData, main_image: e.target.value})}
            />
          </div>

          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            {['brand', 'model', 'year_fab', 'year_model'].map(key => (
              <div key={key} className="space-y-2">
                <label className="text-[10px] font-black text-gray-400 uppercase">{key}</label>
                <input 
                  type="text" 
                  value={formData[key]}
                  className="w-full px-4 py-3 bg-gray-50 border-none rounded-xl text-xs font-semibold"
                  onChange={(e) => setFormData({...formData, [key]: e.target.value})}
                />
              </div>
            ))}
          </div>
        </div>

        <div className="bg-gray-50 p-6 md:p-10 flex justify-between items-center">
          <button 
            type="button"
            onClick={async () => {
              if (confirm("Deletar lote?")) {
                await supabase.from('lots').delete().eq('id', id);
                router.push('/admin/lotes');
              }
            }}
            className="text-red-500 font-black uppercase text-[10px] tracking-widest flex items-center gap-2"
          >
            <Trash2 className="w-4 h-4" /> Deletar Lote
          </button>
          <button 
            type="submit"
            disabled={loading}
            className="bg-green-600 text-white px-12 py-4 rounded-2xl font-black uppercase text-[10px] tracking-widest shadow-xl shadow-green-600/20 hover:bg-green-700 transition-all disabled:opacity-50"
          >
            {loading ? 'Salvando...' : 'Salvar Alterações'}
          </button>
        </div>
      </form>
    </div>
  );
}
