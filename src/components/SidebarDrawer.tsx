import React, { useEffect } from 'react';
import {
  X,
  Sparkles,
  UtensilsCrossed,
  Bath,
  Sparkle,
  Heart,
  Shield,
  ArrowRight,
  ShoppingCart,
  Info,
} from 'lucide-react';

interface SidebarDrawerProps {
  isOpen: boolean;
  onClose: () => void;
  activeCategory: string;
  onSelectCategory: (category: string) => void;
  favoritesCount: number;
  onOpenFavorites: () => void;
  onOpenAbout: () => void;
  onOpenAdmin: () => void;
}

export const SidebarDrawer: React.FC<SidebarDrawerProps> = ({
  isOpen,
  onClose,
  activeCategory,
  onSelectCategory,
  favoritesCount,
  onOpenFavorites,
  onOpenAbout,
  onOpenAdmin,
}) => {
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    if (isOpen) {
      window.addEventListener('keydown', handleKeyDown);
    }
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex justify-end">
      {/* Backdrop */}
      <div
        className="fixed inset-0 bg-black/60 backdrop-blur-xs transition-opacity duration-300"
        onClick={onClose}
      />

      {/* Slide-in Panel: At most 60% of screen width */}
      <div className="relative w-[60%] sm:max-w-xs h-full bg-white dark:bg-[#0D192B] border-l border-slate-200 dark:border-slate-800 shadow-2xl flex flex-col z-10 animate-in slide-in-from-right duration-300">
        {/* Drawer Header with Te.Achei italic */}
        <div className="flex items-center justify-between px-3.5 sm:px-4 py-3 bg-[#0B1E36] text-white">
          <div className="flex items-baseline tracking-tight font-extrabold text-lg sm:text-xl italic">
            <span className="text-white">Te</span>
            <span className="text-[#FF6B00]">.Achei</span>
          </div>

          <button
            onClick={onClose}
            className="p-1 rounded-lg text-slate-300 hover:text-white hover:bg-white/10 transition-colors cursor-pointer"
            aria-label="Fechar menu"
          >
            <X className="w-4 h-4 sm:w-5 sm:h-5" />
          </button>
        </div>

        {/* Navigation List */}
        <div className="flex-1 overflow-y-auto p-3.5 sm:p-4 space-y-4">
          {/* Painel Admin Button */}
          <div>
            <button
              onClick={() => {
                onOpenAdmin();
                onClose();
              }}
              className="w-full flex items-center justify-between p-2.5 sm:p-3 rounded-xl bg-gradient-to-r from-orange-500 to-amber-500 text-white font-extrabold text-xs sm:text-sm shadow-md hover:opacity-95 transition-all cursor-pointer"
            >
              <div className="flex items-center gap-2">
                <Shield className="w-4 h-4 shrink-0" />
                <span className="truncate">Painel Admin ML</span>
              </div>
              <ArrowRight className="w-3.5 h-3.5 shrink-0" />
            </button>
          </div>

          {/* Carrinho / Favoritos */}
          <div>
            <button
              onClick={() => {
                onOpenFavorites();
                onClose();
              }}
              className="w-full flex items-center justify-between px-3 py-2.5 rounded-xl bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-xs sm:text-sm font-semibold text-slate-800 dark:text-slate-200 hover:bg-slate-100 transition-colors cursor-pointer"
            >
              <div className="flex items-center gap-2">
                <ShoppingCart className="w-4 h-4 text-orange-500 shrink-0" />
                <span className="truncate">Carrinho</span>
              </div>
              <span className="px-2 py-0.5 rounded-full text-[11px] font-black bg-[#FF6B00] text-white">
                {favoritesCount}
              </span>
            </button>
          </div>

          {/* Categorias como Submenu do Menu Sanduíche */}
          <div className="pt-1 border-t border-slate-100 dark:border-slate-800/80">
            <div className="flex items-center justify-between px-1 py-1 text-slate-400 dark:text-slate-500">
              <span className="text-[10px] font-extrabold uppercase tracking-wider">
                Categorias (Submenu)
              </span>
            </div>

            <nav className="space-y-1 mt-1 pl-1">
              <button
                onClick={() => {
                  onSelectCategory('todos');
                  onClose();
                }}
                className={`w-full flex items-center justify-between px-3 py-2 rounded-xl text-xs sm:text-sm font-semibold transition-colors cursor-pointer ${
                  activeCategory === 'todos'
                    ? 'bg-orange-500 text-white'
                    : 'text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800'
                }`}
              >
                <div className="flex items-center gap-2 truncate">
                  <Sparkles className="w-3.5 h-3.5 shrink-0" />
                  <span className="truncate">Todos os Guias</span>
                </div>
                <ArrowRight className="w-3 h-3 opacity-70 shrink-0" />
              </button>

              <button
                onClick={() => {
                  onSelectCategory('cozinha');
                  onClose();
                }}
                className={`w-full flex items-center justify-between px-3 py-2 rounded-xl text-xs sm:text-sm font-semibold transition-colors cursor-pointer ${
                  activeCategory === 'cozinha'
                    ? 'bg-orange-500 text-white'
                    : 'text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800'
                }`}
              >
                <div className="flex items-center gap-2 truncate">
                  <UtensilsCrossed className="w-3.5 h-3.5 shrink-0" />
                  <span className="truncate">Cozinha</span>
                </div>
                <ArrowRight className="w-3 h-3 opacity-70 shrink-0" />
              </button>

              <button
                onClick={() => {
                  onSelectCategory('banheiro');
                  onClose();
                }}
                className={`w-full flex items-center justify-between px-3 py-2 rounded-xl text-xs sm:text-sm font-semibold transition-colors cursor-pointer ${
                  activeCategory === 'banheiro'
                    ? 'bg-orange-500 text-white'
                    : 'text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800'
                }`}
              >
                <div className="flex items-center gap-2 truncate">
                  <Bath className="w-3.5 h-3.5 shrink-0" />
                  <span className="truncate">Banheiro</span>
                </div>
                <ArrowRight className="w-3 h-3 opacity-70 shrink-0" />
              </button>

              <button
                onClick={() => {
                  onSelectCategory('limpeza');
                  onClose();
                }}
                className={`w-full flex items-center justify-between px-3 py-2 rounded-xl text-xs sm:text-sm font-semibold transition-colors cursor-pointer ${
                  activeCategory === 'limpeza'
                    ? 'bg-orange-500 text-white'
                    : 'text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800'
                }`}
              >
                <div className="flex items-center gap-2 truncate">
                  <Sparkle className="w-3.5 h-3.5 shrink-0" />
                  <span className="truncate">Limpeza</span>
                </div>
                <ArrowRight className="w-3 h-3 opacity-70 shrink-0" />
              </button>
            </nav>
          </div>

          {/* Links Institucionais */}
          <div>
            <h4 className="text-[11px] font-bold uppercase tracking-wider text-slate-400 dark:text-slate-500 mb-2">
              Institucional
            </h4>
            <div className="space-y-1">
              <button
                onClick={() => {
                  onOpenAbout();
                  onClose();
                }}
                className="w-full flex items-center gap-2 px-3.5 py-2 text-xs font-semibold text-slate-600 dark:text-slate-300 hover:text-orange-500 transition-colors"
              >
                <Info className="w-4 h-4" />
                <span>Sobre & Contato</span>
              </button>
            </div>
          </div>
        </div>

        {/* Drawer Footer */}
        <div className="p-4 border-t border-slate-100 dark:border-slate-800 text-center">
          <p className="text-[11px] text-slate-400">
            © 2026 Te.Achei · Todos os direitos reservados.
          </p>
        </div>
      </div>
    </div>
  );
};
