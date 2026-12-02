import React from 'react';
import { Sparkles, UtensilsCrossed, Bath, Sparkle } from 'lucide-react';

interface CategoryPillsProps {
  selectedCategory: string;
  onSelectCategory: (category: string) => void;
  totalResults: number;
}

const CATEGORIES = [
  { id: 'todos', label: 'Todos os Guias', icon: Sparkles },
  { id: 'cozinha', label: 'Cozinha', icon: UtensilsCrossed },
  { id: 'banheiro', label: 'Banheiro', icon: Bath },
  { id: 'limpeza', label: 'Limpeza', icon: Sparkle },
];

export const CategoryPills: React.FC<CategoryPillsProps> = ({
  selectedCategory,
  onSelectCategory,
  totalResults,
}) => {
  return (
    <div className="flex items-center justify-between gap-2 overflow-x-auto pb-1 scrollbar-none">
      <div className="flex items-center gap-1.5 sm:gap-2">
        {CATEGORIES.map((cat) => {
          const Icon = cat.icon;
          const isSelected = selectedCategory === cat.id;
          return (
            <button
              key={cat.id}
              onClick={() => onSelectCategory(cat.id)}
              type="button"
              className={`flex items-center gap-1.5 px-4 py-2 rounded-full text-xs sm:text-sm font-semibold whitespace-nowrap transition-all duration-200 cursor-pointer ${
                isSelected
                  ? 'bg-[#0B1E36] dark:bg-orange-500 text-white shadow-xs scale-102'
                  : 'bg-white dark:bg-[#131F33] text-slate-600 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800/80 border border-slate-200/70 dark:border-slate-800'
              }`}
            >
              <Icon className={`w-3.5 h-3.5 ${isSelected ? 'text-orange-400 dark:text-white' : 'text-slate-400 dark:text-slate-500'}`} />
              <span>{cat.label}</span>
            </button>
          );
        })}
      </div>

      <span className="hidden sm:inline-block text-xs font-semibold text-slate-500 dark:text-slate-400 whitespace-nowrap shrink-0">
        {totalResults} {totalResults === 1 ? 'guia disponível' : 'guias disponíveis'}
      </span>
    </div>
  );
};
