import React, { useEffect } from 'react';
import { X, ShoppingCart, ExternalLink, Trash2 } from 'lucide-react';
import { ReviewItem } from '../types';

interface CartModalProps {
  isOpen: boolean;
  onClose: () => void;
  items: ReviewItem[];
  onRemoveFavorite: (id: string) => void;
  onOpenReview: (item: ReviewItem) => void;
}

export const CartModal: React.FC<CartModalProps> = ({
  isOpen,
  onClose,
  items,
  onRemoveFavorite,
  onOpenReview,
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

      {/* Lateral Sliding Drawer: at most 60% of screen width */}
      <div
        className="relative w-[60%] sm:max-w-xs h-full bg-white dark:bg-[#0D192B] border-l border-slate-200 dark:border-slate-800 shadow-2xl flex flex-col z-10 animate-in slide-in-from-right duration-300"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex items-center justify-between px-3.5 sm:px-4 py-3 bg-[#0B1E36] text-white">
          <div className="flex items-center gap-2">
            <ShoppingCart className="w-4 h-4 text-orange-400" />
            <h3 className="font-extrabold text-sm sm:text-base truncate">
              Carrinho ({items.length})
            </h3>
          </div>
          <button
            onClick={onClose}
            className="p-1 rounded-lg text-slate-300 hover:text-white hover:bg-white/10 transition-colors cursor-pointer"
            aria-label="Fechar carrinho"
          >
            <X className="w-4 h-4 sm:w-5 sm:h-5" />
          </button>
        </div>

        {/* Items List */}
        <div className="flex-1 overflow-y-auto p-3 sm:p-3.5 space-y-2.5">
          {items.length > 0 ? (
            items.map((item) => (
              <div
                key={item.id}
                className="p-2 sm:p-2.5 rounded-xl bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 flex flex-col gap-2 hover:border-orange-300 transition-colors"
              >
                <div
                  onClick={() => {
                    onOpenReview(item);
                    onClose();
                  }}
                  className="flex items-center gap-2 min-w-0 cursor-pointer"
                >
                  <img
                    src={item.imageUrl}
                    alt={item.title}
                    className="w-12 h-12 rounded-lg object-contain bg-white dark:bg-slate-800 p-1 shrink-0"
                  />
                  <div className="min-w-0 flex-1">
                    <h4 className="text-[11px] sm:text-xs font-bold text-[#0B1E36] dark:text-white line-clamp-2 leading-tight hover:text-orange-500">
                      {item.title}
                    </h4>
                    <span className="text-xs font-extrabold text-orange-600 dark:text-orange-400 block mt-0.5">
                      {item.priceEstimate}
                    </span>
                  </div>
                </div>

                <div className="flex items-center justify-between pt-1 border-t border-slate-200/60 dark:border-slate-800/60">
                  <button
                    onClick={() => onRemoveFavorite(item.id)}
                    className="inline-flex items-center gap-1 text-[11px] text-slate-400 hover:text-rose-500 transition-colors cursor-pointer"
                    title="Remover do carrinho"
                  >
                    <Trash2 className="w-3 h-3" />
                    <span>Remover</span>
                  </button>

                  <a
                    href={item.storeLinks?.[0]?.url || 'https://produto.mercadolivre.com.br'}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-[#FF6B00] hover:bg-[#e66000] text-white text-[10px] font-bold transition-all shadow-xs"
                    title="Ver no Mercado Livre"
                  >
                    <span>Comprar</span>
                    <ExternalLink className="w-3 h-3" />
                  </a>
                </div>
              </div>
            ))
          ) : (
            <div className="py-12 text-center space-y-2 px-2">
              <ShoppingCart className="w-8 h-8 text-slate-300 dark:text-slate-600 mx-auto" />
              <p className="text-xs sm:text-sm font-bold text-slate-700 dark:text-slate-300">
                Seu carrinho está vazio
              </p>
              <p className="text-[11px] text-slate-400">
                Favorite os produtos para salvá-los aqui!
              </p>
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="p-3 bg-slate-50 dark:bg-[#0D1826] border-t border-slate-100 dark:border-slate-800 flex justify-between items-center text-xs">
          <span className="text-[11px] text-slate-500">
            {items.length} {items.length === 1 ? 'item salvo' : 'itens salvos'}
          </span>
          <button
            onClick={onClose}
            className="px-3 py-1 rounded-lg bg-slate-200 dark:bg-slate-800 text-xs font-bold text-slate-700 dark:text-slate-300 hover:bg-slate-300 transition-colors cursor-pointer"
          >
            Fechar
          </button>
        </div>
      </div>
    </div>
  );
};
