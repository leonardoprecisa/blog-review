import React from 'react';
import { Play, Facebook, AtSign } from 'lucide-react';

interface FooterProps {
  onNavigateHome: () => void;
  onOpenCategories: () => void;
  onOpenAbout: () => void;
}

export const Footer: React.FC<FooterProps> = ({
  onNavigateHome,
  onOpenCategories,
  onOpenAbout,
}) => {
  return (
    <footer className="w-full bg-[#0A1E37] text-white pt-8 pb-12 sm:pb-16 border-t border-slate-800 transition-colors">
      <div className="max-w-5xl mx-auto px-4 sm:px-6 space-y-6">
        {/* Brand Logo in Italic */}
        <div>
          <button
            onClick={onNavigateHome}
            className="flex items-baseline tracking-tight font-black text-2xl italic cursor-pointer select-none"
            aria-label="Te.Achei"
          >
            <span className="text-white">Te</span>
            <span className="text-[#FF6B00]">.Achei</span>
          </button>
        </div>

        {/* Links row */}
        <div className="flex items-center gap-5 sm:gap-7 text-xs sm:text-sm font-semibold text-slate-200">
          <button
            onClick={onNavigateHome}
            className="hover:text-orange-400 transition-colors cursor-pointer"
          >
            Início
          </button>
          <button
            onClick={onOpenCategories}
            className="hover:text-orange-400 transition-colors cursor-pointer"
          >
            Categorias
          </button>
          <button
            onClick={onOpenAbout}
            className="hover:text-orange-400 transition-colors cursor-pointer"
          >
            Sobre
          </button>
          <button
            onClick={onOpenAbout}
            className="hover:text-orange-400 transition-colors cursor-pointer"
          >
            Contato
          </button>
        </div>

        {/* Social media circle buttons */}
        <div className="flex items-center gap-3">
          <a
            href="https://youtube.com"
            target="_blank"
            rel="noopener noreferrer"
            className="w-8 h-8 rounded-full bg-white/10 hover:bg-white/20 flex items-center justify-center text-slate-200 hover:text-white transition-colors"
            aria-label="YouTube"
          >
            <Play className="w-3.5 h-3.5 fill-current ml-0.5" />
          </a>
          <a
            href="https://facebook.com"
            target="_blank"
            rel="noopener noreferrer"
            className="w-8 h-8 rounded-full bg-white/10 hover:bg-white/20 flex items-center justify-center text-slate-200 hover:text-white transition-colors font-bold text-xs"
            aria-label="Facebook"
          >
            <Facebook className="w-3.5 h-3.5" />
          </a>
          <a
            href="https://instagram.com"
            target="_blank"
            rel="noopener noreferrer"
            className="w-8 h-8 rounded-full bg-white/10 hover:bg-white/20 flex items-center justify-center text-slate-200 hover:text-white transition-colors"
            aria-label="Rede Social"
          >
            <AtSign className="w-3.5 h-3.5" />
          </a>
        </div>

        {/* Copyright notice matching image 3 */}
        <div className="pt-2">
          <p className="text-xs text-slate-400">
            © 2026 Te Achei. Alguns links podem gerar comissão.
          </p>
        </div>
      </div>
    </footer>
  );
};
