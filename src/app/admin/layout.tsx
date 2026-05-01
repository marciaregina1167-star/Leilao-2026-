'use client';

import { useState, useEffect } from 'react';
import { supabase } from '@/lib/supabase';
import { useRouter, usePathname } from 'next/navigation';
import { LayoutDashboard, Gavel, Package, Users, Settings, LogOut } from 'lucide-react';
import Link from 'next/link';

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  const [loading, setLoading] = useState(true);
  const router = useRouter();
  const pathname = usePathname();

  useEffect(() => {
    async function protectRoute() {
      // 1. Pegar usuário atual
      const { data: { user }, error: authError } = await supabase.auth.getUser();
      
      if (!user || authError) {
        console.log("Sem usuário detectado");
        router.push('/login');
        return;
      }

      // 2. Buscar perfil (com retry ou fallback)
      const { data: profile, error: profileError } = await supabase
        .from('profiles')
        .select('role, is_admin')
        .eq('id', user.id)
        .single();

      console.log("Perfil carregado no Admin:", profile);

      // 3. Verificação Dupla (role ou is_admin)
      const isAdmin = profile?.role === 'admin' || profile?.is_admin === true;

      if (!isAdmin) {
        console.error("Acesso negado para o ID:", user.id);
        alert("Acesso Negado: Seu perfil não tem permissões administrativas.");
        router.push('/dashboard');
        return;
      }

      setLoading(false);
    }

    protectRoute();
  }, [router]);

  if (loading) {
    return (
      <div className="min-h-screen bg-white flex items-center justify-center">
        <div className="text-center space-y-6">
          <div className="w-16 h-16 border-4 border-green-600 border-t-transparent rounded-full animate-spin mx-auto shadow-xl shadow-green-600/20"></div>
          <p className="text-[10px] font-black uppercase tracking-[0.3em] text-gray-400 animate-pulse">Autenticando Master Admin...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="flex min-h-screen bg-[#f8fafc]">
      {/* Sidebar Admin */}
      <aside className="w-64 bg-white border-r border-gray-100 flex flex-col p-6 space-y-8 sticky top-0 h-screen shadow-sm">
        <div className="px-2">
          <img src="https://autolandrini.com/imagens/logos/principal_07.png" className="h-8 mb-10" alt="Logo" />
          <p className="text-[10px] font-black text-gray-300 uppercase tracking-widest">Controle Master</p>
        </div>

        <nav className="flex-grow space-y-2">
          <AdminNavLink href="/admin" icon={<LayoutDashboard />} label="Dashboard" active={pathname === '/admin'} />
          <AdminNavLink href="/admin/lotes" icon={<Package />} label="Lotes" active={pathname.includes('/admin/lotes')} />
          <AdminNavLink href="/admin/usuarios" icon={<Users />} label="Usuários" active={pathname.includes('/admin/usuarios')} />
          <AdminNavLink href="/admin/configuracoes" icon={<Settings />} label="Configurações" active={pathname.includes('/admin/configuracoes')} />
        </nav>

        <button 
          onClick={() => supabase.auth.signOut().then(() => router.push('/'))}
          className="flex items-center gap-3 px-4 py-3 text-red-500 font-black uppercase text-[10px] tracking-widest hover:bg-red-50 rounded-2xl transition-all"
        >
          <LogOut className="w-4 h-4" />
          Sair do Admin
        </button>
      </aside>

      <main className="flex-grow overflow-y-auto">
        {children}
      </main>
    </div>
  );
}

function AdminNavLink({ href, icon, label, active }: any) {
  return (
    <Link 
      href={href} 
      className={`flex items-center gap-4 px-4 py-3.5 rounded-2xl transition-all group ${active ? 'bg-green-600 text-white shadow-xl shadow-green-600/20' : 'text-gray-400 hover:bg-gray-50 hover:text-gray-900'}`}
    >
      <span className={`${active ? 'text-white' : 'text-gray-400 group-hover:text-green-600'}`}>{icon}</span>
      <span className="text-[11px] font-black uppercase tracking-widest">{label}</span>
    </Link>
  );
}
