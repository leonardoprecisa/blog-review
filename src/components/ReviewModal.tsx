import React, { useEffect, useState } from 'react';
import { X, Star, CheckCircle2, AlertCircle, ExternalLink, Heart, Share2, ShieldCheck, Tag } from 'lucide-react';
import { ReviewItem } from '../types';

interface ReviewModalProps {
  item: ReviewItem | null;
  onClose: () => void;
  isFavorite: boolean;
  onToggleFavorite: (id: string) => void;
}

export const ReviewModal: React.FC<ReviewModalProps> = ({
  item,
  onClose,
  isFavorite,
  onToggleFavorite,
}) => {
  const [copied, setCopied] = useState(false);

  // Close on ESC key
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [onClose]);

  if (!item) return null;

  const handleShare = () => {
    navigator.clipboard?.writeText(window.location.href);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-5 bg-black/60 backdrop-blur-sm animate-in fade-in duration-200">
      <div
        className="relative w-full max-w-2xl max-h-[92vh] flex flex-col bg-white dark:bg-[#111C2E] rounded-3xl shadow-2xl overflow-hidden border border-slate-200 dark:border-slate-800"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Sticky Modal Header */}
        <div className="sticky top-0 z-20 flex items-center justify-between px-5 py-4 bg-white/95 dark:bg-[#111C2E]/95 backdrop-blur-md border-b border-slate-100 dark:border-slate-800">
          <div className="flex items-center gap-2">
            <span className="px-2.5 py-1 rounded-full text-[11px] font-bold uppercase tracking-wider bg-orange-100 text-orange-700 dark:bg-orange-950/60 dark:text-orange-300">
              {item.category}
            </span>
            <span className="text-xs text-slate-500 dark:text-slate-400">
              {item.readTime}
            </span>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={() => onToggleFavorite(item.id)}
              className={`p-2 rounded-full border transition-colors ${
                isFavorite
                  ? 'bg-rose-50 border-rose-200 text-rose-500 dark:bg-rose-950/50 dark:border-rose-900'
                  : 'border-slate-200 dark:border-slate-700 text-slate-500 hover:text-slate-900 dark:hover:text-slate-200'
              }`}
              title={isFavorite ? 'Remover dos favoritos' : 'Salvar nos favoritos'}
              aria-label="Favoritar produto"
            >
              <Heart className={`w-4 h-4 ${isFavorite ? 'fill-rose-500' : ''}`} />
            </button>

            <button
              onClick={handleShare}
              className="p-2 rounded-full border border-slate-200 dark:border-slate-700 text-slate-500 hover:text-slate-900 dark:hover:text-slate-200 transition-colors"
              title="Copiar link"
              aria-label="Compartilhar"
            >
              <Share2 className="w-4 h-4" />
            </button>

            <button
              onClick={onClose}
              className="p-2 rounded-full bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-700 transition-colors"
              aria-label="Fechar modal"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Scrollable Modal Body */}
        <div className="overflow-y-auto px-5 py-6 space-y-6">
          {copied && (
            <div className="px-3 py-2 rounded-lg bg-emerald-50 text-emerald-800 dark:bg-emerald-950/60 dark:text-emerald-300 text-xs font-semibold text-center">
              Link do guia copiado para a área de transferência!
            </div>
          )}

          {/* Hero Banner with Product Photo & Title */}
          <div className="space-y-4">
            <div className="relative w-full aspect-16/10 rounded-2xl overflow-hidden bg-slate-100 dark:bg-slate-900">
              <img
                src={item.imageUrl}
                alt={item.title}
                referrerPolicy="no-referrer"
                className="w-full h-full object-cover"
              />
              {item.topPickBadge && (
                <div className="absolute top-3 left-3 px-3 py-1 rounded-lg bg-[#FF6B00] text-white text-xs font-bold shadow-md">
                  {item.topPickBadge}
                </div>
              )}
            </div>

            <div>
              <h2 className="text-xl sm:text-2xl font-extrabold text-[#0B1E36] dark:text-white leading-tight">
                {item.title}
              </h2>
              <div className="mt-2 flex items-center gap-3 flex-wrap">
                <div className="flex items-center gap-1">
                  {Array.from({ length: 5 }).map((_, i) => (
                    <Star
                      key={i}
                      className={`w-4 h-4 ${
                        i < Math.floor(item.rating)
                          ? 'text-[#FF9800] fill-[#FF9800]'
                          : 'text-slate-300 dark:text-slate-700'
                      }`}
                    />
                  ))}
                  <span className="ml-1 text-sm font-bold text-slate-800 dark:text-slate-200 tabular-nums">
                    {item.rating.toFixed(1)}
                  </span>
                </div>
                <span className="text-xs text-slate-400 dark:text-slate-500">·</span>
                <span className="text-xs text-slate-500 dark:text-slate-400">
                  {item.reviewCount} avaliações verificadas
                </span>
                <span className="text-xs text-slate-400 dark:text-slate-500">·</span>
                <span className="text-xs font-semibold text-orange-600 dark:text-orange-400 flex items-center gap-1">
                  <Tag className="w-3.5 h-3.5" />
                  Média: {item.priceEstimate}
                </span>
              </div>
            </div>
          </div>

          {/* Review Summary & Editorial Text */}
          <div className="space-y-3">
            <h3 className="text-sm font-bold uppercase tracking-wider text-slate-400 dark:text-slate-500">
              Veredito do Especialista
            </h3>
            <p className="text-sm sm:text-base text-slate-700 dark:text-slate-300 leading-relaxed font-medium">
              {item.summary}
            </p>
            <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-400 leading-relaxed">
              {item.fullReview}
            </p>
            <div className="p-3.5 rounded-xl bg-orange-50/80 dark:bg-orange-950/30 border border-orange-200/80 dark:border-orange-900/50 flex items-start gap-2.5">
              <ShieldCheck className="w-5 h-5 text-orange-600 dark:text-orange-400 shrink-0 mt-0.5" />
              <p className="text-xs text-orange-900 dark:text-orange-200 font-medium">
                {item.expertVerdict}
              </p>
            </div>
          </div>

          {/* Pros and Cons Split */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {/* Pros */}
            <div className="p-4 rounded-2xl bg-emerald-50/70 dark:bg-emerald-950/20 border border-emerald-200/80 dark:border-emerald-900/50 space-y-2">
              <h4 className="text-xs font-bold uppercase tracking-wider text-emerald-800 dark:text-emerald-300 flex items-center gap-1.5">
                <CheckCircle2 className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
                Pontos Positivos (Prós)
              </h4>
              <ul className="space-y-1.5 text-xs text-emerald-950 dark:text-emerald-200 font-medium">
                {item.pros.map((pro, index) => (
                  <li key={index} className="flex items-start gap-1.5">
                    <span className="text-emerald-500 mt-0.5">•</span>
                    <span>{pro}</span>
                  </li>
                ))}
              </ul>
            </div>

            {/* Cons */}
            <div className="p-4 rounded-2xl bg-rose-50/70 dark:bg-rose-950/20 border border-rose-200/80 dark:border-rose-900/50 space-y-2">
              <h4 className="text-xs font-bold uppercase tracking-wider text-rose-800 dark:text-rose-300 flex items-center gap-1.5">
                <AlertCircle className="w-4 h-4 text-rose-600 dark:text-rose-400" />
                O que pode melhorar (Contras)
              </h4>
              <ul className="space-y-1.5 text-xs text-rose-950 dark:text-rose-200 font-medium">
                {item.cons.map((con, index) => (
                  <li key={index} className="flex items-start gap-1.5">
                    <span className="text-rose-500 mt-0.5">•</span>
                    <span>{con}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>

          {/* Technical Specifications */}
          {item.specs && item.specs.length > 0 && (
            <div className="space-y-3">
              <h3 className="text-sm font-bold uppercase tracking-wider text-slate-400 dark:text-slate-500">
                Ficha Técnica Resumida
              </h3>
              <div className="divide-y divide-slate-100 dark:divide-slate-800 rounded-xl border border-slate-200 dark:border-slate-800 overflow-hidden">
                {item.specs.map((spec, i) => (
                  <div key={i} className="flex items-center justify-between p-3 text-xs">
                    <span className="font-medium text-slate-500 dark:text-slate-400">{spec.label}</span>
                    <span className="font-semibold text-slate-900 dark:text-slate-100 text-right">{spec.value}</span>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Price Comparison & Affiliate Store Links */}
          <div className="p-5 rounded-2xl bg-gradient-to-r from-orange-500/10 via-amber-500/10 to-orange-500/10 dark:from-orange-950/40 dark:to-slate-900 border border-orange-200 dark:border-orange-900/40 space-y-3">
            <div className="flex items-center justify-between">
              <div>
                <h4 className="text-sm font-bold text-[#0B1E36] dark:text-white">
                  Onde encontrar pelo Menor Preço
                </h4>
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  Preços monitorados hoje pelos editores do Te Achei
                </p>
              </div>
            </div>

            <div className="space-y-2 pt-1">
              {item.storeLinks.map((store, i) => (
                <div
                  key={i}
                  className="flex items-center justify-between p-3 rounded-xl bg-white dark:bg-[#16253B] border border-slate-200/80 dark:border-slate-800 shadow-2xs hover:border-orange-400 transition-colors"
                >
                  <div className="flex items-center gap-2">
                    <span className="text-xs font-bold text-slate-800 dark:text-slate-100">
                      {store.store}
                    </span>
                    {store.isBestPrice && (
                      <span className="px-2 py-0.5 rounded-full text-[10px] font-extrabold bg-emerald-500 text-white">
                        Menor Preço
                      </span>
                    )}
                  </div>

                  <div className="flex items-center gap-3">
                    <span className="text-sm font-extrabold text-[#0B1E36] dark:text-white tabular-nums">
                      {store.price}
                    </span>
                    <a
                      href={store.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-[#FF6B00] hover:bg-[#e66000] text-white text-xs font-bold transition-all active:scale-95"
                    >
                      <span>Acessar</span>
                      <ExternalLink className="w-3 h-3" />
                    </a>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Modal Footer */}
        <div className="px-5 py-3.5 bg-slate-50 dark:bg-[#0D1826] border-t border-slate-100 dark:border-slate-800 flex items-center justify-between">
          <span className="text-[11px] text-slate-400 dark:text-slate-500">
            *Atualizado em tempo real com lojas parceiras oficiais.
          </span>
          <button
            onClick={onClose}
            type="button"
            className="px-4 py-2 rounded-xl bg-slate-200 dark:bg-slate-800 text-slate-700 dark:text-slate-300 font-semibold text-xs hover:bg-slate-300 dark:hover:bg-slate-700 transition-colors cursor-pointer"
          >
            Fechar Guia
          </button>
        </div>
      </div>
    </div>
  );
};
