'use client';

import { useState, useEffect } from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';

const BANNERS = [
  "https://autolandrini.com/imagens/banners/banner_01.jpg", // Substituir pelas imagens enviadas se estiverem no Supabase ou use estas urls
  "https://autolandrini.com/imagens/banners/banner_02.jpg"
];

export default function Banner() {
  const [current, setCurrent] = useState(0);

  useEffect(() => {
    const timer = setInterval(() => {
      setCurrent((prev) => (prev + 1) % BANNERS.length);
    }, 5000);
    return () => clearInterval(timer);
  }, []);

  return (
    <div className="relative w-full aspect-[21/7] md:aspect-[21/6] overflow-hidden rounded-2xl shadow-lg border border-gray-100">
      <div 
        className="flex transition-transform duration-700 ease-in-out h-full"
        style={{ transform: `translateX(-${current * 100}%)` }}
      >
        {BANNERS.map((src, i) => (
          <div key={i} className="min-w-full h-full relative">
            <img src={src} className="w-full h-full object-cover" alt={`Banner ${i}`} />
          </div>
        ))}
      </div>

      {/* Navegação */}
      <div className="absolute bottom-4 left-1/2 -translate-x-1/2 flex gap-2">
        {BANNERS.map((_, i) => (
          <button 
            key={i}
            onClick={() => setCurrent(i)}
            className={`w-2.5 h-2.5 rounded-full transition-all ${current === i ? 'bg-green-600 w-6' : 'bg-white/50'}`}
          />
        ))}
      </div>
    </div>
  );
}
