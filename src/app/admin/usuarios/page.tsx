'use client';

import { useState, useEffect } from 'react';
import { supabase } from '@/lib/supabase';
import { 
  Users, Shield, UserCheck, UserX, Search, 
  Mail, Phone, Calendar, CheckCircle2, AlertCircle,
  MoreHorizontal, Filter, Download, UserPlus, Edit3
} from 'lucide-react';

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
    p.email?.toLowerCase().includes(searchTerm.toLowerCase()) ||
    p.nickname?.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div className="space-y-12 pb-20">
      {/* Header Estilizado */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-end gap-8">
        <div className="space-y-2">
          <h1 className="text-4xl font-black tracking-tight uppercase italic">Gestão de <span className="text-emerald-500">Licitantes</span></h1>
          <p className="text-slate-500 text-[11px] font-bold uppercase tracking-[0.3em]">Habilitação, KYC e Controle de Acesso</p>
        </div>
        <div className="flex items-center gap-4">
          <button className="px-6 py-3 bg-white/5 border border-white/5 hover:bg-white/10 rounded-2xl text-[10px] font-black uppercase tracking-widest transition-all flex items-center gap-2">
            <Download size={14} /> Exportar CSV
          </button>
          <button className="px-6 py-3 bg-emerald-600 hover:bg-emerald-500 text-white rounded-2xl text-[10px] font-black uppercase tracking-widest shadow-lg shadow-emerald-600/20 transition-all flex items-center gap-2">
            <UserPlus size={14} /> Novo Usuário
          </button>
        </div>
      </div>

      {/* Barra de Busca e Filtros SaaS */}
      <div className="bg-white/5 border border-white/5 rounded-[2.5rem] p-6 flex flex-col md:flex-row gap-6 items-center">
        <div className="flex-1 flex items-center gap-4 bg-[#0b0e14] border border-white/5 px-6 py-4 rounded-2xl focus-within:border-emerald-500/50 transition-all w-full">
           <Search size={18} className="text-emerald-500" />
           <input 
             type="text" 
             placeholder="Filtrar por nome, apelido ou e-mail..." 
             className="bg-transparent border-none outline-none text-xs font-bold uppercase tracking-widest text-slate-300 w-full placeholder:text-slate-600"
             onChange={(e) => setSearchTerm(e.target.value)}
           />
        </div>
        <div className="flex items-center gap-3 w-full md:w-auto">
           <button className="flex-1 md:flex-none px-6 py-4 bg-white/5 hover:bg-white/10 rounded-2xl border border-white/5 text-[10px] font-black uppercase tracking-widest text-slate-400 flex items-center justify-center gap-2 transition-all">
             <Filter size={14} /> Filtros Avançados
           </button>
        </div>
      </div>

      {/* Tabela SaaS High-End */}
      <div className="bg-white/5 border border-white/5 rounded-[3rem] overflow-hidden backdrop-blur-md">
        <div className="overflow-x-auto">
          <table className="w-full text-left">
            <thead>
              <tr className="border-b border-white/5 bg-white/[0.02]">
                <th className="px-10 py-6 text-[10px] font-black uppercase tracking-[0.2em] text-slate-500">Identidade / KYC</th>
                <th className="px-10 py-6 text-[10px] font-black uppercase tracking-[0.2em] text-slate-500">Habilitação</th>
                <th className="px-10 py-6 text-[10px] font-black uppercase tracking-[0.2em] text-slate-500 text-center">Nível de Acesso</th>
                <th className="px-10 py-6 text-[10px] font-black uppercase tracking-[0.2em] text-slate-500">Data Cadastro</th>
                <th className="px-10 py-6 text-[10px] font-black uppercase tracking-[0.2em] text-slate-500 text-right">Ações</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/5">
              {filteredUsers.map((p) => (
                <tr key={p.id} className="hover:bg-white/[0.02] transition-colors group">
                  <td className="px-10 py-8">
                    <div className="flex items-center gap-5">
                      <div className={`w-14 h-14 rounded-2xl flex items-center justify-center font-black text-lg border-2 ${p.is_approved ? 'bg-emerald-500/10 border-emerald-500/20 text-emerald-500' : 'bg-slate-500/10 border-slate-500/20 text-slate-500'}`}>
                        {p.full_name?.charAt(0) || 'U'}
                      </div>
                      <div>
                        <p className="text-sm font-black text-slate-200 uppercase tracking-tight">{p.full_name || 'Sem Nome'}</p>
                        <div className="flex items-center gap-3 mt-1.5">
                          <span className="text-[9px] text-slate-500 font-bold uppercase tracking-widest">{p.id.substring(0, 8)}</span>
                          {p.nickname && <span className="bg-white/5 text-emerald-500 px-2.5 py-1 rounded-lg text-[8px] font-black uppercase tracking-widest border border-white/5">@{p.nickname}</span>}
                        </div>
                      </div>
                    </div>
                  </td>
                  <td className="px-10 py-8">
                    {p.is_approved ? (
                      <div className="inline-flex items-center gap-2 text-emerald-500 bg-emerald-500/10 px-4 py-2 rounded-xl border border-emerald-500/20">
                        <CheckCircle2 size={14} />
                        <span className="text-[9px] uppercase font-black tracking-[0.1em]">Habilitado</span>
                      </div>
                    ) : (
                      <div className="inline-flex items-center gap-2 text-amber-500 bg-amber-500/10 px-4 py-2 rounded-xl border border-amber-500/20">
                        <AlertCircle size={14} />
                        <span className="text-[9px] uppercase font-black tracking-[0.1em]">Pendente</span>
                      </div>
                    )}
                  </td>
                  <td className="px-10 py-8 text-center">
                    <span className={`px-4 py-2 rounded-xl text-[9px] uppercase font-black tracking-widest border ${p.role === 'admin' ? 'bg-slate-100 text-slate-900 border-white/10' : 'bg-white/5 text-slate-400 border-white/10'}`}>
                      {p.role}
                    </span>
                  </td>
                  <td className="px-10 py-8">
                    <div className="flex items-center gap-2.5 text-slate-400 font-bold uppercase text-[10px] tracking-widest">
                      <Calendar size={14} className="text-slate-600" /> {new Date(p.created_at).toLocaleDateString('pt-BR')}
                    </div>
                  </td>
                  <td className="px-10 py-8 text-right">
                    <div className="flex items-center justify-end gap-3">
                      <button 
                        onClick={() => {
                          const newName = prompt("Novo nome para o usuário:", p.full_name);
                          if (newName && newName !== p.full_name) {
                             supabase.from('profiles').update({ full_name: newName }).eq('id', p.id).then(() => fetchUsers());
                          }
                        }}
                        className="p-3 bg-white/5 hover:bg-white/10 rounded-xl text-slate-400 hover:text-white transition-all"
                        title="Editar Nome"
                      >
                        <Edit3 size={16} />
                      </button>
                      <button 
                        onClick={() => toggleApproval(p.id, p.is_approved)}
                        className={`px-6 py-3 rounded-xl text-[9px] font-black uppercase tracking-widest transition-all ${p.is_approved ? 'text-red-400 bg-red-400/10 border border-red-400/20 hover:bg-red-500 hover:text-white' : 'text-emerald-500 bg-emerald-500/10 border border-emerald-500/20 hover:bg-emerald-500 hover:text-white'}`}
                      >
                        {p.is_approved ? 'Desativar' : 'Habilitar'}
                      </button>
                      <button className="p-3 bg-white/5 hover:bg-white/10 rounded-xl text-slate-500 transition-all">
                        <MoreHorizontal size={16} />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
