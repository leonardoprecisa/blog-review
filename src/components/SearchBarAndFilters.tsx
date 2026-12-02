import React from 'react';
import { Search, X, Sparkles, UtensilsCrossed, Bath, Sparkle } from 'lucide-react';

interface SearchBarAndFiltersProps {
  searchQuery: string;
  onSearchChange: (query: string) => void;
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

export const SearchBarAndFilters: React.FC<SearchBarAndFiltersProps> = ({
  searchQuery,
  onSearchChange,
  selectedCategory,
  onSelectCategory,
  totalResults,
}) => {
  return (
    <div className="w-full space-y-3">
      {/* Search Bar */}
      <div className="relative w-full">
        <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-slate-400 dark:text-slate-500">
          <Search className="w-4 h-4" />
        </div>
        <input
          type="text"
          value={searchQuery}
          onChange={(e) => onSearchChange(e.target.value)}
          placeholder="O que você está procurando para sua casa hoje?..."
          className="w-full pl-10 pr-10 py-2.5 rounded-xl bg-white dark:bg-[#131F33] border border-slate-200/90 dark:border-slate-800 text-sm text-slate-900 dark:text-slate-100 placeholder-slate-400 dark:placeholder-slate-500 shadow-xs focus:outline-none focus:ring-2 focus:ring-orange-500/50 focus:border-orange-500 transition-all"
        />
        {searchQuery && (
          <button
            onClick={() => onSearchChange('')}
            className="absolute inset-y-0 right-0 pr-3 flex items-center text-slate-400 hover:text-slate-600 dark:hover:text-slate-200"
            aria-label="Limpar busca"
          >
            <X className="w-4 h-4" />
          </button>
        )}
      </div>

      {/* Category Pills Filter Bar */}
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
                className={`flex items-center gap-1.5 px-3.5 py-1.5 rounded-full text-xs font-semibold whitespace-nowrap transition-all duration-200 cursor-pointer ${
                  isSelected
                    ? 'bg-[#0B1E36] dark:bg-orange-500 text-white shadow-xs'
                    : 'bg-white dark:bg-[#131F33] text-slate-600 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800/80 border border-slate-200/70 dark:border-slate-800'
                }`}
              >
                <Icon className={`w-3.5 h-3.5 ${isSelected ? 'text-orange-400 dark:text-white' : 'text-slate-400 dark:text-slate-500'}`} />
                <span>{cat.label}</span>
              </button>
            );
          })}
        </div>

        {/* Counter of active guides */}
        <span className="hidden sm:inline-block text-xs font-medium text-slate-500 dark:text-slate-400 whitespace-nowrap shrink-0">
          {totalResults} {totalResults === 1 ? 'guia encontrado' : 'guias encontrados'}
        </span>
      </div>
    </div>
  );
};
