'use client';

import { CheckCircle2, UserPlus, Gavel, CreditCard, Truck, ShieldCheck } from 'lucide-react';
import Link from 'next/link';

export default function HowItWorks() {
  const steps = [
    {
      icon: <UserPlus className="w-8 h-8 text-green-600" />,
      title: "Cadastre-se",
      desc: "Crie sua conta em poucos minutos. Informe seus dados pessoais ou da sua empresa para começar."
    },
    {
      icon: <ShieldCheck className="w-8 h-8 text-green-600" />,
      title: "Habilite-se",
      desc: "Nossa equipe analisará seu cadastro em tempo recorde para liberar seu poder de lance."
    },
    {
      icon: <Gavel className="w-8 h-8 text-green-600" />,
      title: "Dê seu Lance",
      desc: "Escolha o lote desejado e participe da disputa em tempo real. Você pode ofertar manualmente ou usar o lance rápido."
    },
    {
      icon: <CreditCard className="w-8 h-8 text-green-600" />,
      title: "Pagamento",
      desc: "Após arrematar, você receberá os dados para pagamento via boleto ou transferência bancária oficial."
    },
    {
      icon: <Truck className="w-8 h-8 text-green-600" />,
      title: "Retirada",
      desc: "Com o pagamento confirmado e a documentação pronta, basta agendar a retirada do seu novo veículo no pátio."
    }
  ];

  return (
    <div className="bg-[#fcfcfc] min-h-screen py-24">
      <div className="max-w-[1200px] mx-auto px-6 space-y-24">
        {/* Header */}
        <div className="text-center space-y-6 max-w-3xl mx-auto">
          <div className="bg-green-100 text-green-700 text-[10px] font-black uppercase px-6 py-2 rounded-full tracking-[0.3em] inline-block">
            Passo a Passo
          </div>
          <h1 className="text-4xl md:text-6xl font-black text-gray-900 uppercase tracking-tighter">
            Como funciona o <span className="text-green-600">Arremate?</span>
          </h1>
          <p className="text-gray-500 text-lg font-medium leading-relaxed">
            Participar dos leilões da Auto Landrini é simples, seguro e totalmente transparente. Siga os passos abaixo e faça bons negócios.
          </p>
        </div>

        {/* Steps Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-12">
          {steps.map((step, index) => (
            <div key={index} className="bg-white p-10 rounded-[3rem] border border-gray-50 shadow-sm hover:shadow-2xl transition-all group">
              <div className="flex justify-between items-start mb-8">
                <div className="bg-gray-50 p-6 rounded-[2rem] group-hover:bg-green-600 group-hover:text-white transition-all duration-500">
                  {step.icon}
                </div>
                <span className="text-5xl font-black text-gray-50 italic">0{index + 1}</span>
              </div>
              <h3 className="text-xl font-black text-gray-900 uppercase tracking-tight mb-4">{step.title}</h3>
              <p className="text-gray-500 text-sm font-medium leading-relaxed">{step.desc}</p>
            </div>
          ))}
        </div>

        {/* CTA */}
        <div className="bg-gray-900 rounded-[3rem] p-12 md:p-24 text-center space-y-10 relative overflow-hidden">
          <div className="absolute top-0 right-0 w-64 h-64 bg-green-500/10 rounded-full blur-[80px]"></div>
          <h2 className="text-3xl md:text-5xl font-black text-white uppercase tracking-tighter max-w-2xl mx-auto">
            Pronto para encontrar o seu próximo veículo?
          </h2>
          <div className="flex flex-col sm:flex-row justify-center gap-6">
            <Link href="/cadastro" className="bg-green-600 text-white px-12 py-5 rounded-2xl font-black uppercase text-xs tracking-widest shadow-2xl hover:scale-105 transition-all">
              Cadastrar Agora
            </Link>
            <Link href="/" className="bg-white/10 text-white border border-white/20 px-12 py-5 rounded-2xl font-black uppercase text-xs tracking-widest hover:bg-white/20 transition-all">
              Ver Leilões
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
