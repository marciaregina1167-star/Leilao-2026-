'use client';

import { useState, useEffect } from 'react';
import { supabase } from '@/lib/supabase';
import { useRouter, usePathname } from 'next/navigation';
import { 
  LayoutDashboard, Gavel, Package, Users, Settings, 
  LogOut, Clock, Eye, Shield, Home, Moon, Sun,
  Bell, Search, ChevronRight, Command
} from 'lucide-react';
import Link from 'next/link';
import { useAuth } from '@/context/AuthContext';

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  const { user, loading: authLoading } = useAuth();
  const router = useRouter();
  const pathname = usePathname();
  const [isAdmin, setIsAdmin] = useState<boolean | null>(null);
  const [isDark, setIsDark] = useState(true); // Padrão Dark para SaaS Premium

  useEffect(() => {
    const savedTheme = localStorage.getItem('admin_theme');
    if (savedTheme === 'light') setIsDark(false);
  }, []);

  useEffect(() => {
    if (authLoading) return;
    if (!user) { router.push('/login'); return; }

    async function checkAdmin() {
      try {
        const { data: profile } = await supabase.from('profiles').select('role, is_admin').eq('id', user?.id).single();
        if (profile?.role === 'admin' || profile?.is_admin === true) setIsAdmin(true);
        else router.push('/dashboard');
      } catch (err) { router.push('/dashboard'); }
    }
    checkAdmin();
  }, [user, authLoading, router]);

  const toggleTheme = () => {
    const next = !isDark;
    setIsDark(next);
    localStorage.setItem('admin_theme', next ? 'dark' : 'light');
  };

  if (authLoading || isAdmin === null) {
    return (
      <div className={`min-h-screen flex items-center justify-center ${isDark ? 'bg-[#0b0e14]' : 'bg-slate-50'}`}>
        <div className="flex flex-col items-center gap-6">
          <div className="relative">
            <div className="w-16 h-16 border-2 border-emerald-500/20 rounded-2xl animate-pulse"></div>
            <div className="absolute inset-0 w-16 h-16 border-t-2 border-emerald-500 rounded-2xl animate-spin"></div>
          </div>
          <p className="text-[10px] font-black uppercase tracking-[0.4em] text-emerald-500/60 animate-pulse">Sincronizando Master Console...</p>
        </div>
      </div>
    );
  }

  return (
    <div className={`flex min-h-screen transition-colors duration-500 ${isDark ? 'bg-[#0b0e14] text-slate-300' : 'bg-[#f8fafc] text-slate-600'}`}>
      <AdminSidebar pathname={pathname} router={router} isDark={isDark} toggleTheme={toggleTheme} user={user} />
      
      <div className="flex-1 flex flex-col min-w-0 overflow-hidden">
        {/* Top Navbar Estilo SaaS */}
        <header className={`h-20 border-b flex items-center justify-between px-10 sticky top-0 z-40 backdrop-blur-md ${isDark ? 'bg-[#0b0e14]/80 border-white/5' : 'bg-white/80 border-slate-200'}`}>
          <div className="flex items-center gap-8 flex-1">
            <div className={`flex items-center gap-3 px-4 py-2 rounded-xl border text-[10px] font-bold uppercase tracking-widest min-w-[300px] transition-all ${isDark ? 'bg-white/5 border-white/5 text-slate-500 focus-within:border-emerald-500/50' : 'bg-slate-50 border-slate-100 text-slate-400 focus-within:border-emerald-500/50'}`}>
              <Search size={14} className="text-emerald-500" />
              <input type="text" placeholder="Comando rápido (Alt + K)" className="bg-transparent border-none outline-none w-full" />
              <div className={`px-1.5 py-0.5 rounded border text-[8px] ${isDark ? 'border-white/10' : 'border-slate-200'}`}>⌘K</div>
            </div>
          </div>

          <div className="flex items-center gap-6">
            <div className="flex items-center gap-2">
               <div className={`w-2 h-2 rounded-full bg-emerald-500 animate-pulse`}></div>
               <span className="text-[9px] font-black uppercase tracking-widest opacity-50">Sistemas OK</span>
            </div>
            <div className={`w-[1px] h-6 ${isDark ? 'bg-white/10' : 'bg-slate-200'}`}></div>
            <button className={`relative p-2.5 rounded-xl transition-all ${isDark ? 'hover:bg-white/5 text-slate-400' : 'hover:bg-slate-50 text-slate-500'}`}>
              <Bell size={20} />
              <span className="absolute top-2 right-2 w-2 h-2 bg-emerald-500 rounded-full border-2 border-[#0b0e14]"></span>
            </button>
            <div className="flex items-center gap-4 pl-2">
              <div className="text-right hidden sm:block">
                <p className={`text-[10px] font-black uppercase leading-none mb-1 ${isDark ? 'text-white' : 'text-slate-900'}`}>{user?.user_metadata?.full_name || 'Admin Master'}</p>
                <p className="text-[8px] font-bold uppercase text-emerald-500 tracking-widest">Root Access</p>
              </div>
              <div className={`w-10 h-10 rounded-xl border-2 p-0.5 ${isDark ? 'border-emerald-500/20 bg-emerald-500/10' : 'border-emerald-100 bg-emerald-50'}`}>
                <div className="w-full h-full bg-emerald-500 rounded-lg flex items-center justify-center text-white text-[11px] font-black">
                  AM
                </div>
              </div>
            </div>
          </div>
        </header>

        <main className="flex-1 overflow-y-auto custom-scrollbar">
          <div className="max-w-[1600px] mx-auto p-10">
            {children}
          </div>
        </main>
      </div>
    </div>
  );
}

function AdminSidebar({ pathname, router, isDark, toggleTheme, user }: any) {
  return (
    <aside className={`w-72 flex flex-col border-r transition-all duration-500 ${isDark ? 'bg-[#0b0e14] border-white/5' : 'bg-white border-slate-200'}`}>
      <div className="h-24 flex items-center px-8">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 bg-emerald-600 rounded-2xl flex items-center justify-center shadow-lg shadow-emerald-600/20">
             <Shield className="w-5 h-5 text-white" />
          </div>
          <div>
            <h2 className={`text-sm font-black uppercase tracking-tight italic ${isDark ? 'text-white' : 'text-slate-900'}`}>Console<span className="text-emerald-500">Master</span></h2>
            <p className="text-[8px] font-black uppercase tracking-[0.2em] text-slate-500">Auto Landrini v2.0</p>
          </div>
        </div>
      </div>

      <div className="px-6 py-4">
        <Link 
          href="/" 
          className={`flex items-center justify-between px-5 py-4 rounded-[1.25rem] transition-all group ${isDark ? 'bg-white/5 hover:bg-white/10' : 'bg-slate-50 hover:bg-slate-100 border border-slate-100'}`}
        >
          <div className="flex items-center gap-3">
            <Home size={18} className="text-emerald-500" />
            <span className="text-[10px] font-black uppercase tracking-widest">Abrir Vitrine</span>
          </div>
          <ChevronRight size={14} className="opacity-0 group-hover:opacity-100 group-hover:translate-x-1 transition-all" />
        </Link>
      </div>

      <nav className="flex-1 px-6 py-8 space-y-12">
        <div className="space-y-2">
          <p className="text-[9px] font-black text-slate-500 uppercase tracking-[0.3em] ml-4 mb-4">Gerenciamento</p>
          <AdminNavLink href="/admin" icon={<LayoutDashboard size={20} />} label="Overview" active={pathname === '/admin'} isDark={isDark} />
          <AdminNavLink href="/admin/leiloes" icon={<Gavel size={20} />} label="Eventos Leilão" active={pathname.includes('/admin/leiloes')} isDark={isDark} />
          <AdminNavLink href="/admin/lotes" icon={<Package size={20} />} label="Inventário Lotes" active={pathname.includes('/admin/lotes')} isDark={isDark} />
          <AdminNavLink href="/admin/usuarios" icon={<Users size={20} />} label="Base de Usuários" active={pathname.includes('/admin/usuarios')} isDark={isDark} />
        </div>

        <div className="space-y-2">
          <p className="text-[9px] font-black text-slate-500 uppercase tracking-[0.3em] ml-4 mb-4">Inteligência</p>
          <AdminNavLink href="/admin/radar" icon={<Eye size={20} />} label="Radar de Comportamento" active={pathname.includes('/admin/radar')} isDark={isDark} />
          <AdminNavLink href="/admin/lances" icon={<Clock size={20} />} label="Fluxo de Arremates" active={pathname.includes('/admin/lances')} isDark={isDark} />
        </div>
      </nav>

      <div className="p-6 space-y-4">
        <button 
          onClick={toggleTheme}
          className={`w-full flex items-center justify-between px-5 py-4 rounded-2xl transition-all ${isDark ? 'bg-white/5 hover:bg-white/10 text-slate-400' : 'bg-slate-50 border border-slate-100 text-slate-500'}`}
        >
          <div className="flex items-center gap-3 text-[10px] font-black uppercase tracking-widest">
            {isDark ? <Sun size={18} className="text-amber-400" /> : <Moon size={18} className="text-slate-600" />}
            {isDark ? 'Light UI' : 'Dark UI'}
          </div>
          <div className={`w-8 h-4 rounded-full relative transition-colors ${isDark ? 'bg-emerald-500' : 'bg-slate-300'}`}>
            <div className={`absolute top-1 w-2 h-2 bg-white rounded-full transition-all ${isDark ? 'right-1' : 'left-1'}`}></div>
          </div>
        </button>

        <button 
          onClick={() => supabase.auth.signOut().then(() => router.push('/'))}
          className="w-full flex items-center gap-3 px-5 py-4 text-slate-500 font-black uppercase text-[10px] tracking-[0.2em] hover:text-red-500 hover:bg-red-500/10 rounded-2xl transition-all"
        >
          <LogOut size={18} />
          Sair do Console
        </button>
      </div>
    </aside>
  );
}

function AdminNavLink({ href, icon, label, active, isDark }: any) {
  return (
    <Link 
      href={href} 
      className={`flex items-center gap-4 px-5 py-4 rounded-2xl transition-all group relative ${
        active 
        ? (isDark ? 'bg-emerald-600/10 text-emerald-500 shadow-sm' : 'bg-emerald-600 text-white shadow-lg shadow-emerald-600/20')
        : (isDark ? 'text-slate-500 hover:bg-white/5 hover:text-slate-300' : 'text-slate-400 hover:bg-slate-50 hover:text-slate-900')
      }`}
    >
      {active && <div className="absolute left-0 w-1 h-6 bg-emerald-500 rounded-r-full"></div>}
      <span className={`${active ? (isDark ? 'text-emerald-500' : 'text-white') : 'group-hover:scale-110 transition-transform'}`}>{icon}</span>
      <span className="text-[11px] font-black uppercase tracking-widest">{label}</span>
    </Link>
  );
}
