import React, { useState, useEffect } from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { CarouselSlide } from '../types';

interface HeroCarouselProps {
  slides: CarouselSlide[];
  onSelectSlide: (reviewId: string) => void;
}

export const HeroCarousel: React.FC<HeroCarouselProps> = ({ slides, onSelectSlide }) => {
  const [currentIndex, setCurrentIndex] = useState(0);
  const [isHovered, setIsHovered] = useState(false);

  useEffect(() => {
    if (isHovered || slides.length <= 1) return;
    const interval = setInterval(() => {
      setCurrentIndex((prev) => (prev + 1) % slides.length);
    }, 6000);
    return () => clearInterval(interval);
  }, [isHovered, slides.length]);

  const activeSlide = slides[currentIndex] || slides[0];

  const handlePrev = (e: React.MouseEvent) => {
    e.stopPropagation();
    setCurrentIndex((prev) => (prev - 1 + slides.length) % slides.length);
  };

  const handleNext = (e: React.MouseEvent) => {
    e.stopPropagation();
    setCurrentIndex((prev) => (prev + 1) % slides.length);
  };

  return (
    <div
      className="relative group w-full -mx-3.5 sm:mx-0"
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
    >
      {/* Banner Container: Full width on mobile without side margins/radius, rounded on desktop */}
      <div
        onClick={() => onSelectSlide(activeSlide.reviewId)}
        className="relative overflow-hidden rounded-none sm:rounded-[26px] bg-white dark:bg-[#131F33] border-y sm:border border-slate-200/80 dark:border-slate-800 shadow-sm cursor-pointer select-none transition-all duration-300"
      >
        {/* Banner Card Content: Left text area (42%), Right image up to 60% of banner */}
        <div className="relative z-10 w-full min-h-[160px] sm:min-h-[210px] md:min-h-[240px] flex items-center">
          {/* Left Content Half: Text & CTA (40-42% width) */}
          <div className="w-[42%] sm:w-[48%] flex flex-col justify-center items-start pl-3.5 sm:pl-7 pr-1.5 py-4 sm:py-6 z-10">
            {/* Product Title in Banner - Larger font */}
            <h2 className="text-sm sm:text-xl md:text-2xl font-black tracking-tight text-[#0B1E36] dark:text-white leading-[1.2] line-clamp-3 mb-2.5 sm:mb-4">
              {activeSlide.productTitle || `${activeSlide.titlePrefix} ${activeSlide.titleHighlight}`}
            </h2>

            <button
              onClick={(e) => {
                e.stopPropagation();
                onSelectSlide(activeSlide.reviewId);
              }}
              type="button"
              className="inline-flex items-center gap-1.5 px-4 sm:px-6 py-2 sm:py-3 rounded-full bg-[#FF6B00] hover:bg-[#E85D00] active:scale-95 text-white font-black text-xs sm:text-sm md:text-base shadow-md shadow-orange-500/25 transition-all duration-200 cursor-pointer"
            >
              <span>{activeSlide.ctaText || 'Confira →'}</span>
            </button>
          </div>

          {/* Right Image Half: Occupies up to 60% of the banner, touching the edges without margins and without gradient overlay */}
          <div className="absolute right-0 top-0 bottom-0 w-[58%] sm:w-[52%] max-w-[60%] h-full p-0 overflow-hidden flex items-center justify-center bg-slate-50 dark:bg-slate-900/60">
            <img
              src={activeSlide.imageUrl}
              alt={activeSlide.productTitle || `${activeSlide.titlePrefix} ${activeSlide.titleHighlight}`}
              referrerPolicy="no-referrer"
              className="w-full h-full object-cover object-center transition-transform duration-500 group-hover:scale-105"
            />
          </div>
        </div>

        {/* Carousel Pagination Dots - Centered at the bottom */}
        <div className="absolute bottom-2.5 left-1/2 -translate-x-1/2 z-20 flex items-center justify-center gap-2">
          {slides.map((slide, idx) => {
            const isActive = idx === currentIndex;
            return (
              <button
                key={slide.id}
                onClick={(e) => {
                  e.stopPropagation();
                  setCurrentIndex(idx);
                }}
                className={`transition-all duration-300 rounded-full focus:outline-none cursor-pointer ${
                  isActive
                    ? 'w-6 sm:w-8 h-2 bg-[#FF6B00] shadow-xs'
                    : 'w-2 h-2 bg-slate-400/50 dark:bg-slate-600/70 hover:bg-slate-500'
                }`}
                aria-label={`Ir para destaque ${idx + 1}`}
              />
            );
          })}
        </div>

        {/* Desktop Next / Prev Controls */}
        <button
          onClick={handlePrev}
          className="hidden sm:flex absolute left-2 top-1/2 -translate-y-1/2 w-8 h-8 rounded-full bg-white/80 dark:bg-slate-900/80 shadow-md items-center justify-center text-slate-700 dark:text-slate-200 opacity-0 group-hover:opacity-100 transition-opacity hover:bg-white dark:hover:bg-slate-800"
          aria-label="Destaque anterior"
        >
          <ChevronLeft className="w-5 h-5" />
        </button>
        <button
          onClick={handleNext}
          className="hidden sm:flex absolute right-2 top-1/2 -translate-y-1/2 w-8 h-8 rounded-full bg-white/80 dark:bg-slate-900/80 shadow-md items-center justify-center text-slate-700 dark:text-slate-200 opacity-0 group-hover:opacity-100 transition-opacity hover:bg-white dark:hover:bg-slate-800"
          aria-label="Próximo destaque"
        >
          <ChevronRight className="w-5 h-5" />
        </button>
      </div>
    </div>
  );
};
