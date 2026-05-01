'use client';

import { Phone, Mail, MapPin, Clock, MessageSquare, Send } from 'lucide-react';

export default function ContactPage() {
  return (
    <div className="bg-[#fcfcfc] min-h-screen py-24">
      <div className="max-w-[1200px] mx-auto px-6 grid grid-cols-1 lg:grid-cols-2 gap-24">
        {/* Info Col */}
        <div className="space-y-12">
          <div className="space-y-6">
            <div className="bg-green-100 text-green-700 text-[10px] font-black uppercase px-6 py-2 rounded-full tracking-[0.3em] inline-block">
              Atendimento Especializado
            </div>
            <h1 className="text-4xl md:text-6xl font-black text-gray-900 uppercase tracking-tighter">
              Fale com a nossa <br /> <span className="text-green-600">Equipe.</span>
            </h1>
            <p className="text-gray-500 text-lg font-medium leading-relaxed">
              Dúvidas sobre lotes, pagamentos ou retiradas? Nossa central de atendimento está pronta para te ajudar.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-8">
            <ContactCard 
              icon={<Phone className="w-6 h-6 text-green-600" />}
              label="Telefone Central"
              value="(14) 2070-0121"
            />
            <ContactCard 
              icon={<MessageSquare className="w-6 h-6 text-green-600" />}
              label="WhatsApp Oficial"
              value="(14) 3116-0104"
            />
            <ContactCard 
              icon={<Mail className="w-6 h-6 text-green-600" />}
              label="E-mail"
              value="contato@autolandrini.com"
            />
            <ContactCard 
              icon={<Clock className="w-6 h-6 text-green-600" />}
              label="Horário"
              value="Seg à Sex, 08h às 18h"
            />
          </div>

          <div className="bg-gray-900 p-8 rounded-[2.5rem] text-white flex items-center gap-6">
            <div className="bg-green-600 p-4 rounded-2xl">
              <MapPin className="w-8 h-8" />
            </div>
            <div>
              <h4 className="text-xs font-black uppercase tracking-widest text-green-500 mb-1">Nosso Pátio</h4>
              <p className="text-sm font-medium text-gray-400">São Paulo, SP - Av. Principal, 1000</p>
            </div>
          </div>
        </div>

        {/* Form Col */}
        <div className="bg-white p-12 rounded-[3rem] shadow-2xl border border-gray-50 space-y-10">
          <div className="space-y-2">
            <h3 className="text-2xl font-black text-gray-900 uppercase tracking-tight">Envie uma Mensagem</h3>
            <p className="text-[10px] font-bold text-gray-400 uppercase tracking-widest">Responderemos em até 24 horas úteis</p>
          </div>

          <form className="space-y-6">
            <div className="space-y-2">
              <label className="text-[10px] font-black text-gray-400 uppercase">Seu Nome</label>
              <input type="text" className="w-full px-6 py-4 bg-gray-50 border-none rounded-2xl outline-none focus:ring-2 focus:ring-green-500/20 text-sm font-bold uppercase tracking-widest" placeholder="COMO DEVEMOS TE CHAMAR?" />
            </div>
            <div className="space-y-2">
              <label className="text-[10px] font-black text-gray-400 uppercase">E-mail ou WhatsApp</label>
              <input type="text" className="w-full px-6 py-4 bg-gray-50 border-none rounded-2xl outline-none focus:ring-2 focus:ring-green-500/20 text-sm font-bold uppercase tracking-widest" placeholder="PARA ONDE ENVIAMOS A RESPOSTA?" />
            </div>
            <div className="space-y-2">
              <label className="text-[10px] font-black text-gray-400 uppercase">Sua Mensagem</label>
              <textarea rows={4} className="w-full px-6 py-4 bg-gray-50 border-none rounded-2xl outline-none focus:ring-2 focus:ring-green-500/20 text-sm font-bold uppercase tracking-widest resize-none" placeholder="DESCREVA SUA DÚVIDA..."></textarea>
            </div>
            <button className="w-full bg-green-600 text-white py-5 rounded-2xl font-black uppercase text-xs tracking-[0.2em] shadow-xl shadow-green-600/30 hover:bg-green-700 transition-all flex items-center justify-center gap-3">
              Enviar Agora <Send className="w-4 h-4" />
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}

function ContactCard({ icon, label, value }: any) {
  return (
    <div className="bg-white p-8 rounded-[2rem] border border-gray-50 shadow-sm space-y-4">
      <div className="bg-gray-50 w-12 h-12 rounded-xl flex items-center justify-center">
        {icon}
      </div>
      <div>
        <p className="text-[9px] font-black text-gray-300 uppercase tracking-widest mb-1">{label}</p>
        <p className="text-sm font-black text-gray-900">{value}</p>
      </div>
    </div>
  );
}
