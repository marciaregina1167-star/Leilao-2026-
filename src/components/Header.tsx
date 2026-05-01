'use client';

import { useState, useEffect } from 'react';
import { supabase } from '@/lib/supabase';
import Link from 'next/link';
import { User, LayoutDashboard, Settings, Menu, X, ShieldAlert } from 'lucide-react';
import { useRouter } from 'next/navigation';

export default function Header() {
  const [user, setUser] = useState<any>(null);
  const [role, setRole] = useState<string | null>(null);
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const router = useRouter();

  useEffect(() => {
    async function getSession() {
      const { data: { user } } = await supabase.auth.getUser();
      setUser(user);
      if (user) {
        // Busca forçada do role ignorando cache
        const { data } = await supabase.from('profiles').select('role').eq('id', user.id).single();
        setRole(data?.role || 'user');
        console.log("Role atual detectado:", data?.role);
      }
    }
    getSession();

    const { data: { subscription } } = supabase.auth.onAuthStateChange(async (_event, session) => {
      setUser(session?.user || null);
      if (session?.user) {
        const { data } = await supabase.from('profiles').select('role').eq('id', session.user.id).single();
        setRole(data?.role || 'user');
      }
    });

    return () => subscription.unsubscribe();
  }, []);

  return (
    <header className="bg-white border-b border-gray-100 sticky top-0 z-50">
      <div className="max-w-[1400px] mx-auto px-6 h-20 flex items-center justify-between">
        {/* Logo */}
        <Link href="/" className="flex-shrink-0">
          <img 
            src="https://autolandrini.com/imagens/logos/principal_07.png" 
            alt="Auto Landrini" 
            className="h-10 md:h-12 object-contain"
          />
        </Link>

        {/* Desktop Nav */}
        <nav className="hidden lg:flex items-center gap-8">
          {['Início', 'Como Funciona', 'Sobre Nós', 'Fale Conosco'].map((link) => (
            <Link 
              key={link} 
              href={link === 'Início' ? '/' : `/${link.toLowerCase().replace(/ /g, '-')}`} 
              className="text-[10px] font-black uppercase text-gray-500 hover:text-green-600 transition-colors tracking-widest"
            >
              {link}
            </Link>
          ))}
        </nav>

        {/* Auth Actions */}
        <div className="flex items-center gap-3">
          {user ? (
            <div className="flex items-center gap-4">
              {/* Botão Admin Especial se for admin */}
              {role === 'admin' ? (
                <Link 
                  href="/admin" 
                  className="bg-gray-900 text-white px-6 py-2.5 rounded-xl font-black text-[10px] uppercase tracking-widest hover:bg-black transition-all shadow-xl flex items-center gap-2"
                >
                  <ShieldAlert className="w-4 h-4 text-green-500" />
                  Painel Admin Master
                </Link>
              ) : (
                <Link 
                  href="/dashboard" 
                  className="bg-green-600 text-white px-6 py-2.5 rounded-xl font-black text-[10px] uppercase tracking-widest hover:bg-green-700 transition-all shadow-lg shadow-green-600/20"
                >
                  Meu Painel
                </Link>
              )}
              <button onClick={() => supabase.auth.signOut().then(() => router.push('/'))} className="text-[10px] font-black text-gray-400 uppercase hover:text-red-500">Sair</button>
            </div>
          ) : (
            <div className="flex items-center gap-2">
              <Link href="/login" className="text-[10px] font-black uppercase text-gray-500 px-4">Entrar</Link>
              <Link href="/cadastro" className="hidden sm:block bg-green-600 text-white px-8 py-3 rounded-xl font-black text-[10px] uppercase tracking-widest shadow-xl shadow-green-600/20">Cadastre-se</Link>
            </div>
          )}
        </div>
      </div>
    </header>
  );
}
