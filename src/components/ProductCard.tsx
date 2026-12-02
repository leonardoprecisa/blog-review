import React from 'react';
import { Star, ArrowRight, Heart } from 'lucide-react';
import { ReviewItem } from '../types';

interface ProductCardProps {
  item: ReviewItem;
  onOpenReview: (item: ReviewItem) => void;
  isFavorite: boolean;
  onToggleFavorite: (id: string) => void;
}

export const ProductCard: React.FC<ProductCardProps> = ({
  item,
  onOpenReview,
  isFavorite,
  onToggleFavorite,
}) => {
  return (
    <article
      onClick={() => onOpenReview(item)}
      className="group relative flex flex-col justify-between overflow-hidden rounded-2xl bg-white dark:bg-[#131F33] border border-slate-100 dark:border-slate-800 shadow-sm hover:shadow-md dark:shadow-none hover:-translate-y-0.5 transition-all duration-200 cursor-pointer select-none"
    >
      <div>
        {/* Card Image Area (Taller photo taking at least 60% of the card height) */}
        <div className="relative w-full aspect-[4/5] sm:aspect-[4/4] overflow-hidden bg-slate-50 dark:bg-slate-900/60">
          <img
            src={item.imageUrl}
            alt={item.title}
            referrerPolicy="no-referrer"
            className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
            loading="lazy"
          />

          {/* Favorite Heart Button (Adds to cart) */}
          <button
            onClick={(e) => {
              e.stopPropagation();
              onToggleFavorite(item.id);
            }}
            type="button"
            className={`absolute top-2 right-2 p-1.5 rounded-full backdrop-blur-md transition-all shadow-sm cursor-pointer ${
              isFavorite
                ? 'bg-rose-500 text-white scale-110'
                : 'bg-white/85 dark:bg-slate-900/85 text-slate-500 hover:text-rose-500 hover:scale-105'
            }`}
            title={isFavorite ? 'Remover dos favoritos (carrinho)' : 'Salvar no carrinho de favoritos'}
            aria-label="Favoritar produto"
          >
            <Heart className={`w-3.5 h-3.5 ${isFavorite ? 'fill-white stroke-white' : 'stroke-current'}`} />
          </button>
        </div>

        {/* Card Content Area - Reduced vertical padding, taller & larger font */}
        <div className="p-2 sm:p-3 pb-1 flex flex-col space-y-1">
          {/* Title - Taller and slightly larger font for high readability on mobile */}
          <h3 className="text-[14px] sm:text-[16px] font-extrabold text-[#0B1E36] dark:text-slate-100 group-hover:text-orange-600 dark:group-hover:text-orange-400 transition-colors line-clamp-3 leading-[1.3] tracking-tight">
            {item.title}
          </h3>

          {/* Star Rating and Score with minimal gap */}
          <div className="flex items-center gap-1.5 pt-0.5">
            <div className="flex items-center gap-0.5" aria-label={`Avaliação ${item.rating} de 5 estrelas`}>
              {Array.from({ length: item.ratingStarsCount || 3 }).map((_, i) => (
                <Star
                  key={i}
                  className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-[#FF9800] fill-[#FF9800]"
                />
              ))}
            </div>
            <span className="text-xs sm:text-sm font-bold text-slate-500 dark:text-slate-400 tabular-nums">
              {item.rating.toFixed(1)}
            </span>
          </div>
        </div>
      </div>

      {/* Card Footer: "Ler mais →" with larger text size */}
      <div className="px-2 sm:px-3.5 pb-2.5 sm:pb-3.5 pt-0 flex justify-end items-center">
        <span className="inline-flex items-center gap-1.5 text-xs sm:text-sm md:text-[15px] font-black text-[#2563EB] dark:text-blue-400 group-hover:translate-x-0.5 transition-transform">
          <span>Ler mais</span>
          <ArrowRight className="w-3.5 h-3.5 sm:w-4 sm:h-4 stroke-[3]" />
        </span>
      </div>
    </article>
  );
};
