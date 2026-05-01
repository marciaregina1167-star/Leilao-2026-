'use client';

import Link from 'next/link';
import { Phone, Mail, MapPin, ShieldCheck, CreditCard, Gavel } from 'lucide-react';
import { usePathname } from 'next/navigation';

export default function Footer() {
  const pathname = usePathname();

  // Não mostrar o footer do site no painel admin
  if (pathname.startsWith('/admin')) return null;

  return (
    <footer className="bg-[#0b0e14] text-white pt-20 border-t border-white/5">
      <div className="max-w-[1400px] mx-auto px-6 py-24">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-16">
          {/* Brand Col */}
          <div className="space-y-8">
            <img 
              src="https://autolandrini.com/imagens/logos/principal_07.png" 
              className="h-10 brightness-0 invert" 
              alt="Logo" 
            />
            <p className="text-gray-400 text-sm leading-relaxed font-medium">
              A maior e mais segura plataforma de leilões do Brasil. Excelência em transparência e procedência há mais de 15 anos.
            </p>
            <div className="flex gap-4">
              <div className="bg-white/5 p-3 rounded-xl border border-white/10 hover:bg-white/10 transition-colors">
                <ShieldCheck className="w-5 h-5 text-green-500" />
              </div>
              <div className="bg-white/5 p-3 rounded-xl border border-white/10 hover:bg-white/10 transition-colors">
                <CreditCard className="w-5 h-5 text-green-500" />
              </div>
              <div className="bg-white/5 p-3 rounded-xl border border-white/10 hover:bg-white/10 transition-colors">
                <Gavel className="w-5 h-5 text-green-500" />
              </div>
            </div>
          </div>

          {/* Links Col */}
          <div>
            <h4 className="text-xs font-black uppercase tracking-[0.2em] mb-8 text-green-500">Institucional</h4>
            <ul className="space-y-4">
              {['Quem Somos', 'Como Funciona', 'Regras do Leilão', 'Editais'].map(link => (
                <li key={link}>
                  <Link href="#" className="text-sm text-gray-400 hover:text-white hover:translate-x-1 transition-all inline-block font-medium">
                    {link}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Legal Col */}
          <div>
            <h4 className="text-xs font-black uppercase tracking-[0.2em] mb-8 text-green-500">Ajuda & Jurídico</h4>
            <ul className="space-y-4">
              {['Termos de Uso', 'Privacidade', 'Fale Conosco', 'FAQ'].map(link => (
                <li key={link}>
                  <Link href="#" className="text-sm text-gray-400 hover:text-white hover:translate-x-1 transition-all inline-block font-medium">
                    {link}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Contact Col */}
          <div className="space-y-8">
            <h4 className="text-xs font-black uppercase tracking-[0.2em] mb-8 text-green-500">Contato</h4>
            <div className="space-y-6">
              <div className="flex items-start gap-4" suppressHydrationWarning>
                <Phone className="w-5 h-5 text-green-500 mt-1" />
                <div>
                  <p className="text-[10px] font-black uppercase text-gray-500 mb-1">Central 24h</p>
                  <p className="text-sm font-black">(14) 2070-0121</p>
                </div>
              </div>
              <div className="flex items-start gap-4" suppressHydrationWarning>
                <Mail className="w-5 h-5 text-green-500 mt-1" />
                <div>
                  <p className="text-[10px] font-black uppercase text-gray-500 mb-1">E-mail Oficial</p>
                  <p className="text-sm font-black">contato@autolandrini.com</p>
                </div>
              </div>
              <div className="flex items-start gap-4">
                <MapPin className="w-5 h-5 text-green-500 mt-1" />
                <div>
                  <p className="text-[10px] font-black uppercase text-gray-500 mb-1">Escritório</p>
                  <p className="text-sm font-black">São Paulo, SP - Brasil</p>
                </div>
              </div>
            </div>
          </div>
        </div>

        <div className="mt-24 pt-12 border-t border-white/5 flex flex-col md:flex-row justify-between items-center gap-6 text-[10px] font-black uppercase tracking-widest text-gray-500">
          <p>© 2026 Auto Landrini. Todos os direitos reservados.</p>
          <div className="flex gap-8">
            <span className="text-green-500">Plataforma Segura</span>
            <span>CNPJ: 00.000.000/0001-00</span>
          </div>
        </div>
      </div>
    </footer>
  );
}
