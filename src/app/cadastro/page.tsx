'use client';

import { useState } from 'react';
import { supabase } from '@/lib/supabase';
import { useRouter } from 'next/navigation';
import Link from 'next/link';

export default function RegisterPage() {
  const [formData, setFormData] = useState({
    fullName: '',
    email: '',
    password: '',
    confirmPassword: ''
  });
  const [loading, setLoading] = useState(false);
  const router = useRouter();

  const handleRegister = async (e: React.FormEvent) => {
    e.preventDefault();
    if (formData.password !== formData.confirmPassword) {
      alert("As senhas não coincidem!");
      return;
    }
    
    setLoading(true);
    
    // 1. Criar o usuário no Auth
    const { data, error } = await supabase.auth.signUp({
      email: formData.email,
      password: formData.password,
      options: {
        data: {
          full_name: formData.fullName
        }
      }
    });

    if (error) {
      alert("Erro ao cadastrar: " + error.message);
    } else if (data.user) {
      // 2. Garantir a criação do perfil (Backup do Trigger)
      await supabase.from('profiles').upsert({
        id: data.user.id,
        full_name: formData.fullName,
        role: 'user',
        is_approved: false
      });

      alert("Cadastro realizado com sucesso! Aguarde a aprovação do administrador.");
      router.push('/dashboard');
    }
    setLoading(false);
  };

  return (
    <div className="min-h-[80vh] flex items-center justify-center px-4 py-10">
      <div className="w-full max-w-xl bg-white rounded-[3rem] shadow-2xl p-10 border border-gray-50">
        <div className="text-center mb-10">
          <img src="https://autolandrini.com/imagens/logos/principal_07.png" className="h-10 mx-auto mb-6" alt="Logo" />
          <h2 className="text-2xl font-black text-gray-900 uppercase tracking-tight">Crie sua Conta</h2>
          <p className="text-gray-400 text-[10px] font-bold uppercase tracking-widest mt-2">Participe dos melhores leilões do Brasil</p>
        </div>

        <form onSubmit={handleRegister} className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="md:col-span-2 space-y-2">
            <label className="text-[10px] font-black text-gray-400 uppercase ml-1">Nome Completo</label>
            <input 
              type="text" 
              className="w-full px-6 py-4 bg-gray-50 border-none rounded-2xl outline-none focus:ring-2 focus:ring-green-500/20 text-sm font-semibold"
              onChange={(e) => setFormData({...formData, fullName: e.target.value})}
              required 
            />
          </div>
          <div className="md:col-span-2 space-y-2">
            <label className="text-[10px] font-black text-gray-400 uppercase ml-1">E-mail de Acesso</label>
            <input 
              type="email" 
              className="w-full px-6 py-4 bg-gray-50 border-none rounded-2xl outline-none focus:ring-2 focus:ring-green-500/20 text-sm font-semibold"
              onChange={(e) => setFormData({...formData, email: e.target.value})}
              required 
            />
          </div>
          <div className="space-y-2">
            <label className="text-[10px] font-black text-gray-400 uppercase ml-1">Senha</label>
            <input 
              type="password" 
              className="w-full px-6 py-4 bg-gray-50 border-none rounded-2xl outline-none focus:ring-2 focus:ring-green-500/20 text-sm font-semibold"
              onChange={(e) => setFormData({...formData, password: e.target.value})}
              required 
            />
          </div>
          <div className="space-y-2">
            <label className="text-[10px] font-black text-gray-400 uppercase ml-1">Confirmar Senha</label>
            <input 
              type="password" 
              className="w-full px-6 py-4 bg-gray-50 border-none rounded-2xl outline-none focus:ring-2 focus:ring-green-500/20 text-sm font-semibold"
              onChange={(e) => setFormData({...formData, confirmPassword: e.target.value})}
              required 
            />
          </div>

          <button 
            type="submit" 
            disabled={loading}
            className="md:col-span-2 bg-green-600 text-white font-black py-5 rounded-2xl uppercase text-xs tracking-[0.2em] shadow-xl shadow-green-600/30 hover:bg-green-700 transition-all active:scale-95 disabled:opacity-50 mt-4"
          >
            {loading ? 'Processando...' : 'Finalizar Cadastro'}
          </button>
        </form>

        <p className="text-center mt-8 text-[10px] font-bold text-gray-400 uppercase tracking-widest">
          Já é cadastrado? <Link href="/login" className="text-green-600 hover:underline">Fazer Login</Link>
        </p>
      </div>
    </div>
  );
}
