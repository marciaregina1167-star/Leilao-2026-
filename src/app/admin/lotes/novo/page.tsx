'use client';

import { useState } from 'react';
import { supabase } from '@/lib/supabase';
import { useRouter } from 'next/navigation';
import { Package, Image as ImageIcon, Save, ArrowLeft } from 'lucide-react';

export default function AddLotPage() {
  const [loading, setLoading] = useState(false);
  const router = useRouter();
  const [formData, setFormData] = useState({
    title: '',
    description: '',
    lot_number: '',
    current_price: '',
    min_increment: '500',
    brand: '',
    model: '',
    year_fab: '',
    year_model: '',
    fuel: 'Flex',
    km: '0',
    main_image: ''
  });

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    
    const { error } = await supabase.from('lots').insert([{
      ...formData,
      lot_number: parseInt(formData.lot_number),
      current_price: parseFloat(formData.current_price),
      min_increment: parseFloat(formData.min_increment)
    }]);

    if (error) {
      alert("Erro ao salvar: " + error.message);
    } else {
      alert("Lote cadastrado com sucesso!");
      router.push('/admin/lotes');
    }
    setLoading(false);
  };

  return (
    <div className="p-10 max-w-4xl mx-auto space-y-8">
      <header className="flex items-center justify-between">
        <button onClick={() => router.back()} className="flex items-center gap-2 text-[10px] font-black text-gray-400 uppercase hover:text-green-600 transition-all">
          <ArrowLeft className="w-4 h-4" /> Voltar
        </button>
        <h1 className="text-2xl font-black text-gray-900 uppercase tracking-tight">Cadastrar Novo Veículo</h1>
      </header>

      <form onSubmit={handleSubmit} className="bg-white rounded-[2.5rem] shadow-xl border border-gray-50 overflow-hidden">
        <div className="p-10 space-y-10">
          {/* Informações Básicas */}
          <div className="space-y-6">
            <h3 className="text-xs font-black text-green-600 uppercase tracking-widest border-b border-gray-50 pb-4">1. Informações do Lote</h3>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              <div className="md:col-span-2 space-y-2">
                <label className="text-[10px] font-black text-gray-400 uppercase ml-1">Título do Lote</label>
                <input 
                  type="text" 
                  placeholder="Ex: Toyota Hilux SRX 4x4"
                  className="w-full px-6 py-4 bg-gray-50 border-none rounded-2xl outline-none focus:ring-2 focus:ring-green-500/20 text-sm font-semibold"
                  onChange={(e) => setFormData({...formData, title: e.target.value})}
                  required 
                />
              </div>
              <div className="space-y-2">
                <label className="text-[10px] font-black text-gray-400 uppercase ml-1">Número do Lote</label>
                <input 
                  type="number" 
                  placeholder="001"
                  className="w-full px-6 py-4 bg-gray-50 border-none rounded-2xl outline-none focus:ring-2 focus:ring-green-500/20 text-sm font-semibold"
                  onChange={(e) => setFormData({...formData, lot_number: e.target.value})}
                  required 
                />
              </div>
            </div>
          </div>

          {/* Valores */}
          <div className="space-y-6">
            <h3 className="text-xs font-black text-green-600 uppercase tracking-widest border-b border-gray-50 pb-4">2. Valores e Incrementos</h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="space-y-2">
                <label className="text-[10px] font-black text-gray-400 uppercase ml-1">Lance Inicial (R$)</label>
                <input 
                  type="number" 
                  placeholder="50000"
                  className="w-full px-6 py-4 bg-gray-50 border-none rounded-2xl outline-none focus:ring-2 focus:ring-green-500/20 text-sm font-semibold"
                  onChange={(e) => setFormData({...formData, current_price: e.target.value})}
                  required 
                />
              </div>
              <div className="space-y-2">
                <label className="text-[10px] font-black text-gray-400 uppercase ml-1">Incremento Mínimo (R$)</label>
                <input 
                  type="number" 
                  placeholder="500"
                  className="w-full px-6 py-4 bg-gray-50 border-none rounded-2xl outline-none focus:ring-2 focus:ring-green-500/20 text-sm font-semibold"
                  onChange={(e) => setFormData({...formData, min_increment: e.target.value})}
                  required 
                />
              </div>
            </div>
          </div>

          {/* Ficha Técnica */}
          <div className="space-y-6">
            <h3 className="text-xs font-black text-green-600 uppercase tracking-widest border-b border-gray-50 pb-4">3. Ficha Técnica</h3>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
              {[
                { label: 'Marca', key: 'brand' },
                { label: 'Modelo', key: 'model' },
                { label: 'Ano Fab.', key: 'year_fab' },
                { label: 'Ano Mod.', key: 'year_model' },
              ].map((field) => (
                <div key={field.key} className="space-y-2">
                  <label className="text-[10px] font-black text-gray-400 uppercase ml-1">{field.label}</label>
                  <input 
                    type="text" 
                    className="w-full px-6 py-4 bg-gray-50 border-none rounded-2xl outline-none focus:ring-2 focus:ring-green-500/20 text-xs font-semibold"
                    onChange={(e) => setFormData({...formData, [field.key]: e.target.value})}
                  />
                </div>
              ))}
            </div>
          </div>

          {/* Imagem */}
          <div className="space-y-6">
            <h3 className="text-xs font-black text-green-600 uppercase tracking-widest border-b border-gray-50 pb-4">4. Mídia e Fotos</h3>
            <div className="space-y-2">
              <label className="text-[10px] font-black text-gray-400 uppercase ml-1">URL da Imagem Principal</label>
              <div className="flex gap-4">
                <div className="w-16 h-16 bg-gray-100 rounded-2xl flex items-center justify-center text-gray-300">
                  <ImageIcon className="w-6 h-6" />
                </div>
                <input 
                  type="text" 
                  placeholder="https://..."
                  className="flex-1 px-6 py-4 bg-gray-50 border-none rounded-2xl outline-none focus:ring-2 focus:ring-green-500/20 text-xs font-semibold"
                  onChange={(e) => setFormData({...formData, main_image: e.target.value})}
                />
              </div>
            </div>
          </div>
        </div>

        <div className="bg-gray-50 p-10 flex justify-end">
          <button 
            type="submit"
            disabled={loading}
            className="bg-green-600 text-white px-16 py-5 rounded-2xl font-black uppercase text-[11px] tracking-[0.2em] shadow-xl shadow-green-600/30 hover:bg-green-700 transition-all flex items-center gap-4 disabled:opacity-50"
          >
            <Save className="w-4 h-4" />
            {loading ? 'Salvando...' : 'Publicar Lote'}
          </button>
        </div>
      </form>
    </div>
  );
}
