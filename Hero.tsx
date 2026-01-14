
import React from 'react';
import { SiteConfig } from '../types';

interface HeroProps {
  config: SiteConfig;
  onStart: () => void;
}

export const Hero: React.FC<HeroProps> = ({ config, onStart }) => {
  return (
    <div className="relative pt-32 pb-20 px-4 md:px-6 text-center overflow-hidden min-h-[90vh] flex flex-col justify-center">
      <div 
        className="absolute top-0 left-1/2 -translate-x-1/2 w-full md:w-[1000px] h-[500px] blur-[150px] rounded-full -z-10 opacity-30"
        style={{ backgroundColor: 'var(--primary-color)' }}
      ></div>
      
      <div className="inline-block px-4 py-2 rounded-full glass border-primary/30 text-[10px] md:text-xs font-black text-primary mb-8 uppercase tracking-widest animate-bounce">
        ✨ مدعوم بمحرك Gemini 3 Pro Supreme
      </div>

      <h1 className="text-5xl md:text-9xl font-black mb-10 leading-tight text-white max-w-6xl mx-auto drop-shadow-2xl">
        {config.heroTitle} <br />
        <span className="bg-gradient-to-r from-primary to-secondary bg-clip-text text-transparent">بناء بلا حدود</span>
      </h1>

      <p className="text-slate-400 max-w-2xl mx-auto mb-16 text-lg md:text-xl font-medium leading-relaxed">
        {config.heroSubtitle}
      </p>
      
      <div className="flex flex-wrap gap-3 justify-center mb-16">
         {config.services.map((s, i) => (
           <span key={i} className="px-5 py-2.5 bg-white/5 rounded-2xl text-[10px] font-black border border-white/5 shadow-inner">{s}</span>
         ))}
      </div>
      
      <div className="flex flex-col md:flex-row gap-6 justify-center items-center">
        <button onClick={onStart} className="bg-primary text-white px-16 py-6 rounded-[30px] text-xl font-black transition-all shadow-2xl shadow-primary/40 hover:scale-110 active:scale-95">ابدأ مجاناً الآن 🚀</button>
        <button className="glass px-16 py-6 rounded-[30px] text-xl font-bold border-white/10 hover:bg-white/5 transition">شاهد العرض</button>
      </div>
    </div>
  );
};
