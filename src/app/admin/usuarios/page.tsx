'use client';

import { useState, useEffect } from 'react';
import { supabase } from '@/lib/supabase';
import { Users, Shield, UserCheck, UserX, Search, Mail, Phone, Calendar, CheckCircle2, AlertCircle } from 'lucide-react';

export default function AdminUsers() {
  const [profiles, setProfiles] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');

  useEffect(() => {
    fetchUsers();
  }, []);

  const fetchUsers = async () => {
    const { data } = await supabase.from('profiles').select('*').order('created_at', { ascending: false });
    setProfiles(data || []);
    setLoading(false);
  };

  const toggleApproval = async (id: string, currentStatus: boolean) => {
    const { error } = await supabase.from('profiles').update({ is_approved: !currentStatus }).eq('id', id);
    if (error) alert(error.message);
    else fetchUsers();
  };

  const filteredUsers = profiles.filter(p => 
    p.full_name?.toLowerCase().includes(searchTerm.toLowerCase()) || 
    p.email?.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div className="p-10 space-y-10">
      <header className="flex justify-between items-end">
        <div>
          <h1 className="text-3xl font-black text-gray-900 uppercase tracking-tight">Gestão de Licitantes</h1>
          <p className="text-gray-400 text-[10px] font-bold uppercase tracking-widest mt-1">Aprovação de cadastros e controle de habilitação</p>
        </div>
        <div className="flex items-center gap-4 bg-white px-6 py-3 rounded-2xl shadow-sm border border-gray-100 min-w-[400px]">
          <Search className="w-4 h-4 text-gray-300" />
          <input 
            type="text" 
            placeholder="Buscar por nome ou e-mail..." 
            className="flex-1 bg-transparent border-none outline-none text-[10px] font-black uppercase tracking-widest text-gray-600"
            onChange={(e) => setSearchTerm(e.target.value)}
          />
        </div>
      </header>

      <div className="bg-white rounded-[2.5rem] shadow-sm border border-gray-100 overflow-hidden">
        <table className="w-full text-[10px]">
          <thead className="bg-gray-50 text-gray-400 uppercase font-black text-left">
            <tr>
              <th className="px-8 py-5">Nome Completo</th>
              <th className="px-8 py-5">Habilitação</th>
              <th className="px-8 py-5">Nível</th>
              <th className="px-8 py-5">Data Cadastro</th>
              <th className="px-8 py-5 text-right">Ações de Controle</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-50 font-bold">
            {filteredUsers.map((p) => (
              <tr key={p.id} className="hover:bg-gray-50/50 transition-colors">
                <td className="px-8 py-6">
                  <div className="flex items-center gap-3">
                    <div className={`w-10 h-10 rounded-full flex items-center justify-center font-black ${p.is_approved ? 'bg-green-100 text-green-600' : 'bg-amber-100 text-amber-600'}`}>
                      {p.full_name?.charAt(0) || 'U'}
                    </div>
                    <div>
                      <p className="text-gray-800 uppercase">{p.full_name || 'Sem Nome'}</p>
                      <p className="text-[9px] text-gray-400 font-bold lowercase">{p.id.substring(0, 13)}...</p>
                    </div>
                  </div>
                </td>
                <td className="px-8 py-6">
                  {p.is_approved ? (
                    <div className="flex items-center gap-2 text-green-600 bg-green-50 px-3 py-1.5 rounded-full w-fit">
                      <CheckCircle2 className="w-3.5 h-3.5" />
                      <span className="text-[8px] uppercase font-black tracking-widest">Habilitado para Lances</span>
                    </div>
                  ) : (
                    <div className="flex items-center gap-2 text-amber-600 bg-amber-50 px-3 py-1.5 rounded-full w-fit">
                      <AlertCircle className="w-3.5 h-3.5" />
                      <span className="text-[8px] uppercase font-black tracking-widest">Pendente de Análise</span>
                    </div>
                  )}
                </td>
                <td className="px-8 py-6">
                  <span className={`px-3 py-1 rounded-full text-[8px] uppercase font-black tracking-widest ${p.role === 'admin' ? 'bg-purple-100 text-purple-700' : 'bg-gray-100 text-gray-50'}`}>
                    {p.role}
                  </span>
                </td>
                <td className="px-8 py-6 text-gray-400">
                  <div className="flex items-center gap-2 font-black uppercase text-[9px]">
                    <Calendar className="w-3.5 h-3.5" /> {new Date(p.created_at).toLocaleDateString()}
                  </div>
                </td>
                <td className="px-8 py-6 text-right space-x-2">
                  <button 
                    onClick={() => toggleApproval(p.id, p.is_approved)}
                    className={`px-6 py-2.5 rounded-xl text-[9px] font-black uppercase tracking-widest transition-all ${p.is_approved ? 'text-red-500 bg-red-50 hover:bg-red-500 hover:text-white' : 'text-white bg-green-600 shadow-lg shadow-green-600/20 hover:bg-green-700'}`}
                  >
                    {p.is_approved ? 'Desabilitar' : 'Habilitar Usuário'}
                  </button>
                </td>
              </tr>
            ))}
            {loading && <tr><td colSpan={5} className="p-20 text-center text-gray-300 font-black uppercase text-[10px]">Buscando Base de Dados...</td></tr>}
          </tbody>
        </table>
      </div>
    </div>
  );
}
