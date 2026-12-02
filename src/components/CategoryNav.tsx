import React from 'react';

interface CategoryNavProps {
  selectedCategory: string;
  onSelectCategory: (category: string) => void;
  totalResults: number;
}

const CATEGORIES = [
  { id: 'todos', label: 'Todos' },
  { id: 'cozinha', label: 'Cozinha' },
  { id: 'banheiro', label: 'Banheiro' },
  { id: 'limpeza', label: 'Limpeza' },
];

export const CategoryNav: React.FC<CategoryNavProps> = ({
  selectedCategory,
  onSelectCategory,
  totalResults,
}) => {
  return (
    <div className="w-full flex items-center justify-between border-b border-slate-200/80 dark:border-slate-800 pb-2 px-1 pt-1">
      {/* Category Text Links without rounded box container to save space */}
      <div className="flex items-center gap-5 sm:gap-7 overflow-x-auto scrollbar-none py-1">
        {CATEGORIES.map((cat) => {
          const isSelected = selectedCategory === cat.id;
          return (
            <button
              key={cat.id}
              onClick={() => onSelectCategory(cat.id)}
              type="button"
              className={`relative pb-1 text-sm sm:text-base font-bold whitespace-nowrap transition-colors cursor-pointer ${
                isSelected
                  ? 'text-[#FF6B00]'
                  : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200'
              }`}
            >
              <span>{cat.label}</span>
              {isSelected && (
                <span className="absolute bottom-0 left-0 right-0 h-0.5 bg-[#FF6B00] rounded-full" />
              )}
            </button>
          );
        })}
      </div>

      <span className="text-xs font-semibold text-slate-400 dark:text-slate-500 hidden sm:inline-block">
        {totalResults} {totalResults === 1 ? 'guia' : 'guias'}
      </span>
    </div>
  );
};
