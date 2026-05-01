'use client';

import { useState, useEffect } from 'react';
import { supabase } from '@/lib/supabase';
import { useRouter } from 'next/navigation';
import { Package, Image as ImageIcon, Save, ArrowLeft, UploadCloud, X } from 'lucide-react';

export default function AddLotPage() {
  const [loading, setLoading] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [auctions, setAuctions] = useState<any[]>([]);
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
    chassis: '',
    sale_type: 'Leilao',
    auction_id: '',
  });

  const [images, setImages] = useState<string[]>([]);

  useEffect(() => {
    fetchAuctions();
  }, []);

  const fetchAuctions = async () => {
    const { data, error } = await supabase.from('auctions').select('*').order('created_at', { ascending: false });
    if (data) setAuctions(data);
  };

  const handleImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    try {
      setUploading(true);
      if (!e.target.files || e.target.files.length === 0) {
        return;
      }

      const newImages = [...images];
      
      for (const file of Array.from(e.target.files)) {
        const fileExt = file.name.split('.').pop();
        const fileName = `${Math.random()}.${fileExt}`;
        const filePath = `${fileName}`;

        let { error: uploadError } = await supabase.storage
          .from('vehicles')
          .upload(filePath, file);

        if (uploadError) {
          throw uploadError;
        }

        const { data } = supabase.storage.from('vehicles').getPublicUrl(filePath);
        if (data) {
          newImages.push(data.publicUrl);
        }
      }
      
      setImages(newImages);
    } catch (error: any) {
      alert("Erro ao fazer upload da imagem: " + error.message);
    } finally {
      setUploading(false);
    }
  };

  const removeImage = (index: number) => {
    const newImages = [...images];
    newImages.splice(index, 1);
    setImages(newImages);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    
    // Tratando caso a tabela não tenha sido atualizada ainda
    const payload: any = {
      title: formData.title,
      description: formData.description,
      lot_number: parseInt(formData.lot_number),
      current_price: parseFloat(formData.current_price),
      min_increment: parseFloat(formData.min_increment),
      brand: formData.brand,
      model: formData.model,
      year_fab: formData.year_fab,
      year_model: formData.year_model,
      fuel: formData.fuel,
      km: formData.km,
      chassis: formData.chassis,
      main_image: images.length > 0 ? images[0] : '',
      gallery_images: images,
      sale_type: formData.sale_type
    };

    if (formData.auction_id) {
      payload.auction_id = formData.auction_id;
    }

    const { error } = await supabase.from('lots').insert([payload]);

    if (error) {
      alert("Erro ao salvar. Verifique se as migrations da Fase 1 foram executadas. Detalhes: " + error.message);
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
          
          {/* Classificação da Venda */}
          <div className="space-y-6">
            <h3 className="text-xs font-black text-green-600 uppercase tracking-widest border-b border-gray-50 pb-4">1. Classificação da Venda</h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="space-y-2">
                <label className="text-[10px] font-black text-gray-400 uppercase ml-1">Tipo de Venda</label>
                <select 
                  className="w-full px-6 py-4 bg-gray-50 border-none rounded-2xl outline-none focus:ring-2 focus:ring-green-500/20 text-sm font-semibold"
                  value={formData.sale_type}
                  onChange={(e) => setFormData({...formData, sale_type: e.target.value})}
                >
                  <option value="Leilao">Leilão (Com Cronômetro e Lances)</option>
                  <option value="Venda Direta">Venda Direta (Compre Agora)</option>
                </select>
              </div>
              
              {formData.sale_type === 'Leilao' && (
                <div className="space-y-2">
                  <label className="text-[10px] font-black text-gray-400 uppercase ml-1">Vincular a um Leilão (Opcional)</label>
                  <select 
                    className="w-full px-6 py-4 bg-gray-50 border-none rounded-2xl outline-none focus:ring-2 focus:ring-green-500/20 text-sm font-semibold"
                    value={formData.auction_id}
                    onChange={(e) => setFormData({...formData, auction_id: e.target.value})}
                  >
                    <option value="">Selecione um leilão...</option>
                    {auctions.map(auction => (
                      <option key={auction.id} value={auction.id}>{auction.title} - {auction.status}</option>
                    ))}
                  </select>
                </div>
              )}
            </div>
          </div>

          {/* Informações Básicas */}
          <div className="space-y-6">
            <h3 className="text-xs font-black text-green-600 uppercase tracking-widest border-b border-gray-50 pb-4">2. Dados Técnicos</h3>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              <div className="md:col-span-2 space-y-2">
                <label className="text-[10px] font-black text-gray-400 uppercase ml-1">Título do Veículo</label>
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

            <div className="grid grid-cols-2 md:grid-cols-5 gap-6">
              {[
                { label: 'Marca', key: 'brand' },
                { label: 'Modelo', key: 'model' },
                { label: 'Ano Fab.', key: 'year_fab' },
                { label: 'Ano Mod.', key: 'year_model' },
                { label: 'Chassi', key: 'chassis' },
              ].map((field) => (
                <div key={field.key} className="space-y-2">
                  <label className="text-[10px] font-black text-gray-400 uppercase ml-1">{field.label}</label>
                  <input 
                    type="text" 
                    className="w-full px-4 py-4 bg-gray-50 border-none rounded-2xl outline-none focus:ring-2 focus:ring-green-500/20 text-xs font-semibold"
                    onChange={(e) => setFormData({...formData, [field.key as keyof typeof formData]: e.target.value})}
                  />
                </div>
              ))}
            </div>
          </div>

          {/* Valores */}
          <div className="space-y-6">
            <h3 className="text-xs font-black text-green-600 uppercase tracking-widest border-b border-gray-50 pb-4">3. Valores e Prazos</h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="space-y-2">
                <label className="text-[10px] font-black text-gray-400 uppercase ml-1">Valor (Lance Inicial ou Venda Direta)</label>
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

          {/* Imagens (Upload) */}
          <div className="space-y-6">
            <h3 className="text-xs font-black text-green-600 uppercase tracking-widest border-b border-gray-50 pb-4">4. Upload de Imagens (Galeria)</h3>
            
            <div className="border-2 border-dashed border-gray-200 rounded-[2rem] p-10 flex flex-col items-center justify-center bg-gray-50/50 hover:bg-gray-50 transition-colors relative">
              <input 
                type="file" 
                multiple
                accept="image/*"
                onChange={handleImageUpload}
                disabled={uploading}
                className="absolute inset-0 w-full h-full opacity-0 cursor-pointer disabled:cursor-not-allowed"
              />
              <div className="w-16 h-16 bg-white shadow-sm border border-gray-100 rounded-full flex items-center justify-center text-green-600 mb-4">
                {uploading ? <div className="w-6 h-6 border-2 border-green-600 border-t-transparent rounded-full animate-spin"></div> : <UploadCloud className="w-6 h-6" />}
              </div>
              <p className="text-sm font-bold text-gray-700">Arraste e solte fotos do veículo aqui</p>
              <p className="text-[10px] font-black text-gray-400 uppercase tracking-widest mt-2">ou clique para selecionar (Máx 20 fotos)</p>
            </div>

            {images.length > 0 && (
              <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-5 gap-4 mt-6">
                {images.map((url, index) => (
                  <div key={index} className="relative group rounded-xl overflow-hidden aspect-video bg-gray-100">
                    <img src={url} alt={`Preview ${index}`} className="w-full h-full object-cover" />
                    <button 
                      type="button"
                      onClick={() => removeImage(index)}
                      className="absolute top-2 right-2 bg-red-500 text-white p-1.5 rounded-full opacity-0 group-hover:opacity-100 transition-opacity hover:bg-red-600 shadow-sm"
                    >
                      <X className="w-3 h-3" />
                    </button>
                    {index === 0 && (
                      <div className="absolute bottom-0 left-0 right-0 bg-green-600 text-white text-[9px] font-black uppercase text-center py-1">
                        Principal
                      </div>
                    )}
                  </div>
                ))}
              </div>
            )}
          </div>

        </div>

        <div className="bg-gray-50 p-10 flex justify-end">
          <button 
            type="submit"
            disabled={loading || uploading}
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
