'use client';

import { useState, useEffect } from 'react';
import { supabase } from '@/lib/supabase';
import Link from 'next/link';
import { User, LayoutDashboard, Settings, Menu, X, ShieldAlert } from 'lucide-react';
import { useRouter, usePathname } from 'next/navigation';

import { useAuth } from '@/context/AuthContext';

export default function Header() {
  const { user } = useAuth();
  const [role, setRole] = useState<string | null>(null);
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const router = useRouter();
  const pathname = usePathname();

  // Não mostrar o header do site no painel admin
  if (pathname.startsWith('/admin')) return null;

  useEffect(() => {
    async function getRole() {
      if (user) {
        const { data } = await supabase.from('profiles').select('role').eq('id', user.id).single();
        setRole(data?.role || 'user');
      }
    }
    getRole();
  }, [user]);

  return (
    <header className="bg-white border-b border-gray-100 sticky top-0 z-50">
      <div className="max-w-[1400px] mx-auto px-6 h-24 flex items-center justify-between">
        {/* Logo Identidade Real */}
        <Link href="/" className="flex-shrink-0">
          <img 
            src="https://autolandrini.com/imagens/logos/principal_07.png" 
            alt="Auto Landrini Logo" 
            className="h-16 w-auto object-contain"
          />
        </Link>

        {/* Desktop Nav Fiel ao Site */}
        <nav className="hidden lg:flex items-center gap-8 ml-20">
          {[
            { label: 'Início', href: '/' },
            { label: 'Sobre Nós', href: '/sobre-nos' },
            { label: 'Fale Conosco', href: '/fale-conosco' }
          ].map((item) => (
            <Link 
              key={item.label} 
              href={item.href} 
              className={`relative text-[15px] font-bold text-gray-700 hover:text-gray-900 transition-colors ${pathname === item.href ? 'after:content-[""] after:absolute after:-bottom-1 after:left-0 after:w-full after:h-[2px] after:bg-[#00a83e]' : ''}`}
            >
              {item.label}
            </Link>
          ))}
        </nav>

        {/* Auth Actions Estilo Referência */}
        <div className="flex items-center gap-6">
          {!user ? (
            <>
              <Link 
                href="/cadastro" 
                className="bg-[#00a83e] text-white px-8 py-3 rounded-lg font-black text-[11px] uppercase tracking-widest hover:bg-green-700 transition-all shadow-md"
              >
                Cadastre-se
              </Link>
              <Link 
                href="/login" 
                className="text-[#00a83e] font-black text-[11px] uppercase tracking-widest hover:text-green-700 transition-colors"
              >
                Login
              </Link>
            </>
          ) : (
            <div className="flex items-center gap-6">
               {role === 'admin' && (
                 <Link href="/admin" className="text-gray-900 font-black text-[11px] uppercase tracking-widest flex items-center gap-2">
                   <ShieldAlert className="w-4 h-4 text-[#00a83e]" /> Painel Admin
                 </Link>
               )}
               <Link href="/dashboard" className="text-gray-900 font-black text-[11px] uppercase tracking-widest">Minha Conta</Link>
               <button onClick={() => supabase.auth.signOut().then(() => router.push('/'))} className="text-[11px] font-black text-gray-400 uppercase hover:text-red-500">Sair</button>
            </div>
          )}
        </div>
      </div>
    </header>
  );
}
