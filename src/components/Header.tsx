import React from 'react';
import { ShoppingCart, ArrowLeft, Search, Moon, Sun } from 'lucide-react';

interface HeaderProps {
  onOpenMenu: () => void;
  onOpenCart: () => void;
  favoritesCount: number;
  currentView: 'home' | 'blog' | 'admin';
  onNavigate: (view: 'home' | 'blog' | 'admin') => void;
  onSelectCategory: (category: string) => void;
  onOpenSearch: () => void;
  isDarkMode: boolean;
  onToggleTheme: () => void;
  isVisible?: boolean;
}

export const Header: React.FC<HeaderProps> = ({
  onOpenMenu,
  onOpenCart,
  favoritesCount,
  currentView,
  onNavigate,
  onSelectCategory,
  onOpenSearch,
  isDarkMode,
  onToggleTheme,
  isVisible = true,
}) => {
  return (
    <header
      className={`sticky top-0 z-40 bg-[#0B1E36] text-white shadow-md transition-transform duration-300 ease-in-out ${
        isVisible ? 'translate-y-0' : '-translate-y-full'
      }`}
    >
      <div className="max-w-5xl mx-auto px-3 sm:px-4 py-2.5 sm:py-3 flex items-center justify-between gap-2">
        {/* Left: Brand Logo */}
        <div className="flex items-center gap-1 sm:gap-2 shrink-0">
          {currentView === 'blog' && (
            <button
              onClick={() => onNavigate('home')}
              className="p-1.5 rounded-lg text-slate-300 hover:text-white hover:bg-white/10 transition-colors cursor-pointer"
              title="Voltar para a página principal"
              aria-label="Voltar para a página principal"
            >
              <ArrowLeft className="w-4 h-4 sm:w-5 sm:h-5" />
            </button>
          )}

          <button
            onClick={() => {
              onNavigate('home');
              onSelectCategory('todos');
            }}
            className="flex items-baseline tracking-tight font-extrabold text-[19px] sm:text-2xl md:text-[26px] italic cursor-pointer focus:outline-none transition-transform active:scale-95 select-none"
            aria-label="Te.Achei - Página Inicial"
          >
            <span className="text-white">Te</span>
            <span className="text-[#FF6B00]">.Achei</span>
          </button>
        </div>

        {/* Desktop Quick Nav Links */}
        {currentView !== 'admin' && (
          <nav className="hidden lg:flex items-center gap-5 text-xs sm:text-sm font-semibold text-slate-200">
            <button
              onClick={() => {
                onNavigate('home');
                onSelectCategory('todos');
              }}
              className="hover:text-orange-400 transition-colors cursor-pointer"
            >
              Início
            </button>
            <button
              onClick={() => {
                onNavigate('home');
                onSelectCategory('cozinha');
              }}
              className="hover:text-orange-400 transition-colors cursor-pointer"
            >
              Cozinha
            </button>
            <button
              onClick={() => {
                onNavigate('home');
                onSelectCategory('banheiro');
              }}
              className="hover:text-orange-400 transition-colors cursor-pointer"
            >
              Banheiro
            </button>
            <button
              onClick={() => {
                onNavigate('home');
                onSelectCategory('limpeza');
              }}
              className="hover:text-orange-400 transition-colors cursor-pointer"
            >
              Limpeza
            </button>
          </nav>
        )}

        {/* Right Controls: Distributed across up to 55% of the menu space on mobile */}
        <div className="w-[55%] sm:w-auto flex items-center justify-between sm:justify-end sm:gap-3 shrink-0">
          {/* 1. Lupa (Busca) */}
          <button
            onClick={onOpenSearch}
            type="button"
            className="p-2 rounded-xl text-slate-200 hover:text-white hover:bg-white/10 transition-colors cursor-pointer flex items-center justify-center"
            title="Buscar produtos e guias"
            aria-label="Abrir busca"
          >
            <Search className="w-[18px] h-[18px] stroke-[2.4]" />
          </button>

          {/* 2. Botão Tema (Claro / Escuro) */}
          <button
            onClick={onToggleTheme}
            type="button"
            className="p-2 rounded-xl text-slate-200 hover:text-white hover:bg-white/10 transition-colors cursor-pointer flex items-center justify-center"
            title={isDarkMode ? 'Mudar para modo claro' : 'Mudar para modo escuro'}
            aria-label="Alternar tema claro e escuro"
          >
            {isDarkMode ? (
              <Sun className="w-[18px] h-[18px] text-amber-400 fill-amber-400" />
            ) : (
              <Moon className="w-[18px] h-[18px] stroke-[2.4]" />
            )}
          </button>

          {/* 3. Carrinho com badge de produtos favoritados */}
          <button
            onClick={onOpenCart}
            type="button"
            className="relative p-2 rounded-xl text-slate-200 hover:text-white hover:bg-white/10 transition-colors cursor-pointer flex items-center justify-center"
            title="Ver carrinho de favoritos"
            aria-label="Ver produtos favoritados"
          >
            <ShoppingCart className="w-[18px] h-[18px] stroke-[2.4]" />
            {favoritesCount > 0 && (
              <span className="absolute -top-0.5 -right-0.5 flex items-center justify-center min-w-4 h-4 px-1 rounded-full bg-[#FF6B00] text-white text-[10px] font-black shadow-md">
                {favoritesCount}
              </span>
            )}
          </button>

          {/* 4. Menu Sanduíche com faixinhas mais estreitas e mais grossas na altura */}
          <button
            onClick={onOpenMenu}
            type="button"
            className="p-2 rounded-xl text-white hover:bg-white/10 focus:outline-none transition-colors cursor-pointer flex items-center justify-center"
            title="Abrir menu"
            aria-label="Abrir menu de navegação"
          >
            <div className="flex flex-col justify-between w-4 h-3.5 items-center">
              <span className="w-4 h-[2.5px] bg-white rounded-full"></span>
              <span className="w-3.5 h-[2.5px] bg-white rounded-full"></span>
              <span className="w-4 h-[2.5px] bg-white rounded-full"></span>
            </div>
          </button>
        </div>
      </div>
    </header>
  );
};
