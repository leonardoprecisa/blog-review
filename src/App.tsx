import React, { useState, useEffect, useMemo } from 'react';
import {
  CAROUSEL_SLIDES,
  INITIAL_REVIEWS,
} from './data/mockData';
import { ReviewItem, GeneratedArticle } from './types';
import { Header } from './components/Header';
import { HeroCarousel } from './components/HeroCarousel';
import { CategoryNav } from './components/CategoryNav';
import { ProductCard } from './components/ProductCard';
import { BlogPostView } from './components/BlogPostView';
import { AdminPanel } from './components/AdminPanel';
import { SidebarDrawer } from './components/SidebarDrawer';
import { AboutModal } from './components/AboutModal';
import { CartModal } from './components/CartModal';
import { SearchModal } from './components/SearchModal';
import { Footer } from './components/Footer';
import {
  Smartphone,
  Monitor,
  Wifi,
  Battery,
  Signal,
  Sparkles,
} from 'lucide-react';

export default function App() {
  // Theme state: dark / light
  const [isDarkMode, setIsDarkMode] = useState<boolean>(() => {
    const saved = localStorage.getItem('te_achei_theme');
    if (saved) return saved === 'dark';
    return window.matchMedia('(prefers-color-scheme: dark)').matches;
  });

  // Current View: 'home' | 'blog' | 'admin'
  const [currentView, setCurrentView] = useState<'home' | 'blog' | 'admin'>('home');

  // Presentation mode: Responsive view or Phone Mockup frame
  const [presentationMode, setPresentationMode] = useState<'responsive' | 'mockup'>('responsive');

  // Interactive filtering & search
  const [selectedCategory, setSelectedCategory] = useState<string>('todos');
  const [searchQuery, setSearchQuery] = useState<string>('');

  // Selected item for blog view
  const [selectedReview, setSelectedReview] = useState<ReviewItem | null>(null);

  // Modals & Drawers
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const [isAboutOpen, setIsAboutOpen] = useState(false);
  const [isCartOpen, setIsCartOpen] = useState(false);
  const [isSearchOpen, setIsSearchOpen] = useState(false);

  // Articles state
  const [articlesList, setArticlesList] = useState<ReviewItem[]>(() => {
    try {
      const saved = localStorage.getItem('te_achei_custom_articles');
      if (saved) {
        const parsed = JSON.parse(saved);
        return [...parsed, ...INITIAL_REVIEWS];
      }
    } catch {}
    return INITIAL_REVIEWS;
  });

  // Favorites (Carrinho)
  const [favorites, setFavorites] = useState<string[]>(() => {
    try {
      const saved = localStorage.getItem('te_achei_favorites');
      return saved ? JSON.parse(saved) : [];
    } catch {
      return [];
    }
  });

  // Sync dark class on <html>
  useEffect(() => {
    if (isDarkMode) {
      document.documentElement.classList.add('dark');
      localStorage.setItem('te_achei_theme', 'dark');
    } else {
      document.documentElement.classList.remove('dark');
      localStorage.setItem('te_achei_theme', 'light');
    }
  }, [isDarkMode]);

  // Sync favorites
  useEffect(() => {
    localStorage.setItem('te_achei_favorites', JSON.stringify(favorites));
  }, [favorites]);

  const handleToggleFavorite = (id: string) => {
    setFavorites((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  // Publish new article from Admin
  const handlePublishFromAdmin = (generated: GeneratedArticle) => {
    const newReview: ReviewItem = {
      id: generated.slug || `art-${Date.now()}`,
      title: generated.title,
      category: generated.product.category,
      rating: generated.product.rating || 4.8,
      ratingStarsCount: 3,
      reviewCount: generated.product.reviewCount || 1200,
      imageUrl: generated.product.images?.[0] || '/assets/aistudio/airfryer_hero_1794240942459.jpg',
      readTime: generated.readTime || '6 min de leitura',
      summary: generated.summary,
      fullReview: generated.sections?.[0]?.content || generated.summary,
      topPickBadge: 'Novo Artigo Gerado',
      priceEstimate: generated.product.price || 'R$ 389,90',
      pros: generated.pros,
      cons: generated.cons,
      specs: generated.specs,
      keywords: generated.keywords,
      geoHighlights: generated.geoHighlights,
      customerReviews: generated.customerReviews,
      storeLinks: [
        {
          store: 'Mercado Livre Oficial',
          price: generated.product.price || 'R$ 389,90',
          url: generated.productUrl || 'https://mercadolivre.com.br',
          isBestPrice: true,
        },
      ],
      expertVerdict: generated.finalVerdict,
      articleData: generated,
    };

    const updated = [newReview, ...articlesList.filter((a) => a.id !== newReview.id)];
    setArticlesList(updated);

    try {
      const savedCustom = localStorage.getItem('te_achei_custom_articles');
      const existing = savedCustom ? JSON.parse(savedCustom) : [];
      localStorage.setItem(
        'te_achei_custom_articles',
        JSON.stringify([newReview, ...existing.filter((a: ReviewItem) => a.id !== newReview.id)])
      );
    } catch {}

    setSelectedReview(newReview);
    setCurrentView('blog');
  };

  // Despublicar artigo (mover de publicado de volta para rascunho)
  const handleUnpublishArticle = (articleId: string) => {
    const target = articlesList.find((a) => a.id === articleId);
    if (!target) return;

    const updated = articlesList.filter((a) => a.id !== articleId);
    setArticlesList(updated);

    try {
      const savedCustom = localStorage.getItem('te_achei_custom_articles');
      if (savedCustom) {
        const parsed = JSON.parse(savedCustom);
        const filtered = parsed.filter((a: ReviewItem) => a.id !== articleId);
        localStorage.setItem('te_achei_custom_articles', JSON.stringify(filtered));
      }
    } catch {}

    // Salva nos rascunhos para edição futura
    try {
      const savedDrafts = localStorage.getItem('te_achei_admin_drafts');
      const drafts = savedDrafts ? JSON.parse(savedDrafts) : [];
      const draftObj: GeneratedArticle = target.articleData || {
        id: target.id,
        productId: target.id,
        type: 'article',
        typeLabel: 'Artigo Editorial',
        title: target.title,
        metaTitle: target.title,
        metaDescription: target.summary,
        slug: target.id,
        keywords: target.keywords || [target.category],
        geoHighlights: target.geoHighlights || ['Brasil', 'Entrega Full'],
        readTime: target.readTime || '5 min',
        summary: target.summary,
        product: {
          title: target.title,
          shortTitle: target.title,
          rating: target.rating,
          reviewCount: target.reviewCount,
          category: target.category,
          categoriesList: [target.category],
          price: target.priceEstimate,
          images: [target.imageUrl],
          originalUrl: target.storeLinks?.[0]?.url || 'https://produto.mercadolivre.com.br',
          description: target.summary,
          specs: target.specs || [],
        },
        productUrl: target.storeLinks?.[0]?.url || 'https://produto.mercadolivre.com.br',
        ctaText: 'COMPRAR',
        topCtaText: 'COMPRAR',
        middleCtaText: 'COMPRAR',
        bottomCtaText: 'COMPRAR',
        generateToc: true,
        comparativeProducts: [
          {
            id: `comp-${target.id}`,
            name: target.title,
            price: target.priceEstimate,
            url: target.storeLinks?.[0]?.url || 'https://produto.mercadolivre.com.br',
            imageUrl: target.imageUrl,
            badge: 'Principal',
          },
        ],
        sections: [{ heading: 'Análise Completa', content: target.fullReview || target.summary }],
        pros: target.pros || [],
        cons: target.cons || [],
        specs: target.specs || [],
        faqs: [],
        finalVerdict: target.expertVerdict,
        status: 'draft',
        createdAt: new Date().toISOString(),
      };
      const newDrafts = [draftObj, ...drafts.filter((d: any) => d.id !== draftObj.id)];
      localStorage.setItem('te_achei_admin_drafts', JSON.stringify(newDrafts));
    } catch {}
  };

  // Excluir artigo definitivamente do site
  const handleDeletePublishedArticle = (articleId: string) => {
    const updated = articlesList.filter((a) => a.id !== articleId);
    setArticlesList(updated);

    try {
      const savedCustom = localStorage.getItem('te_achei_custom_articles');
      if (savedCustom) {
        const parsed = JSON.parse(savedCustom);
        const filtered = parsed.filter((a: ReviewItem) => a.id !== articleId);
        localStorage.setItem('te_achei_custom_articles', JSON.stringify(filtered));
      }
    } catch {}
  };

  const handleOpenBlogPost = (item: ReviewItem) => {
    setSelectedReview(item);
    setCurrentView('blog');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  // Filtered reviews
  const filteredReviews = useMemo(() => {
    return articlesList.filter((item) => {
      const matchesCategory =
        selectedCategory === 'todos' || item.category === selectedCategory;
      const matchesSearch =
        searchQuery.trim() === '' ||
        item.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
        item.summary.toLowerCase().includes(searchQuery.toLowerCase()) ||
        item.category.toLowerCase().includes(searchQuery.toLowerCase());
      return matchesCategory && matchesSearch;
    });
  }, [articlesList, selectedCategory, searchQuery]);

  const favoritedItems = useMemo(() => {
    return articlesList.filter((item) => favorites.includes(item.id));
  }, [articlesList, favorites]);

  // Scroll tracking to hide header when scrolling down and show when scrolling up
  const [isHeaderVisible, setIsHeaderVisible] = useState(true);
  const [lastScrollY, setLastScrollY] = useState(0);

  useEffect(() => {
    const handleWindowScroll = () => {
      const currentScrollY = window.scrollY;
      if (currentScrollY < 15) {
        setIsHeaderVisible(true);
      } else if (currentScrollY > lastScrollY && currentScrollY > 50) {
        setIsHeaderVisible(false); // scrolling down -> hide
      } else if (currentScrollY < lastScrollY) {
        setIsHeaderVisible(true); // scrolling up -> show
      }
      setLastScrollY(currentScrollY);
    };

    window.addEventListener('scroll', handleWindowScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleWindowScroll);
  }, [lastScrollY]);

  // Handler for mobile mockup scroll container
  const handleMockupScroll = (e: React.UIEvent<HTMLDivElement>) => {
    const currentScrollY = e.currentTarget.scrollTop;
    if (currentScrollY < 15) {
      setIsHeaderVisible(true);
    } else if (currentScrollY > lastScrollY && currentScrollY > 40) {
      setIsHeaderVisible(false);
    } else if (currentScrollY < lastScrollY) {
      setIsHeaderVisible(true);
    }
    setLastScrollY(currentScrollY);
  };

  // Main application header with search, theme, cart, and hamburger
  const renderHeader = () => (
    <Header
      onOpenMenu={() => setIsSidebarOpen(true)}
      onOpenCart={() => setIsCartOpen(true)}
      favoritesCount={favorites.length}
      currentView={currentView}
      onNavigate={setCurrentView}
      onSelectCategory={(cat) => {
        setSelectedCategory(cat);
        setSearchQuery('');
      }}
      onOpenSearch={() => setIsSearchOpen(true)}
      isDarkMode={isDarkMode}
      onToggleTheme={() => setIsDarkMode((prev) => !prev)}
      isVisible={isHeaderVisible}
    />
  );

  // Main application content
  const renderAppContent = (isInsidePhoneFrame = false, includeBars = true) => {
    if (currentView === 'admin') {
      return (
        <AdminPanel
          onBackToSite={() => setCurrentView('home')}
          onPublishArticle={handlePublishFromAdmin}
          onUnpublishArticle={handleUnpublishArticle}
          onDeletePublishedArticle={handleDeletePublishedArticle}
          publishedArticles={articlesList}
        />
      );
    }

    if (currentView === 'blog' && selectedReview) {
      return (
        <div className="flex flex-col min-h-full">
          {includeBars && renderHeader()}
          <BlogPostView
            item={selectedReview}
            onBack={() => setCurrentView('home')}
            isFavorite={favorites.includes(selectedReview.id)}
            onToggleFavorite={handleToggleFavorite}
            relatedArticles={articlesList.filter((a) => a.id !== selectedReview.id)}
            onSelectRelated={handleOpenBlogPost}
            onSearchTag={(tag) => {
              setSearchQuery(tag.replace(/^#/, ''));
              setCurrentView('home');
              window.scrollTo({ top: 300, behavior: 'smooth' });
            }}
          />
          <Footer
            onNavigateHome={() => setCurrentView('home')}
            onOpenCategories={() => setIsSidebarOpen(true)}
            onOpenAbout={() => setIsAboutOpen(true)}
          />
        </div>
      );
    }

    return (
      <div className={`min-h-full flex flex-col bg-[#F8FAFC] dark:bg-[#0A111E] text-slate-800 dark:text-slate-100 transition-colors duration-200 ${isInsidePhoneFrame ? 'pb-2' : 'pb-0'}`}>
        {/* Fixed Header (hides on scroll down, shows on scroll up) */}
        {includeBars && renderHeader()}

        {/* Main Feed Content */}
        <main className="flex-1 max-w-5xl w-full mx-auto px-3.5 sm:px-6 pt-3 sm:pt-6 space-y-4 sm:space-y-6">
          {/* 1. Featured Hero Carousel (Full width on mobile, image on top, text below) */}
          {searchQuery.trim() === '' && (
            <section aria-label="Produto em Destaque">
              <HeroCarousel
                slides={CAROUSEL_SLIDES}
                onSelectSlide={(reviewId) => {
                  const item = articlesList.find((r) => r.id === reviewId);
                  if (item) handleOpenBlogPost(item);
                }}
              />
            </section>
          )}

          {/* 2. Category Navigation (Positioned BELOW the slider, clean text links without rounded boxes) */}
          <CategoryNav
            selectedCategory={selectedCategory}
            onSelectCategory={(cat) => setSelectedCategory(cat)}
            totalResults={filteredReviews.length}
          />

          {/* 3. Product Guides & Reviews Grid */}
          <section aria-label="Guias e Avaliações">
            {filteredReviews.length > 0 ? (
              <div className="grid grid-cols-2 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3 sm:gap-4 md:gap-5">
                {filteredReviews.map((item) => (
                  <ProductCard
                    key={item.id}
                    item={item}
                    onOpenReview={handleOpenBlogPost}
                    isFavorite={favorites.includes(item.id)}
                    onToggleFavorite={handleToggleFavorite}
                  />
                ))}
              </div>
            ) : (
              <div className="text-center py-12 px-4 rounded-3xl bg-white dark:bg-[#131F33] border border-slate-200 dark:border-slate-800 space-y-3">
                <Sparkles className="w-8 h-8 text-orange-500 mx-auto" />
                <h3 className="text-base font-bold text-slate-800 dark:text-slate-100">
                  Nenhum guia encontrado para esta busca
                </h3>
                <button
                  onClick={() => {
                    setSearchQuery('');
                    setSelectedCategory('todos');
                  }}
                  className="px-4 py-2 rounded-xl bg-orange-500 text-white text-xs font-bold hover:bg-orange-600 transition-colors cursor-pointer"
                >
                  Limpar filtros
                </button>
              </div>
            )}
          </section>
        </main>

        {/* Footer matching Image 3 */}
        <Footer
          onNavigateHome={() => setCurrentView('home')}
          onOpenCategories={() => setIsSidebarOpen(true)}
          onOpenAbout={() => setIsAboutOpen(true)}
        />
      </div>
    );
  };

  return (
    <div className="min-h-screen bg-slate-100 dark:bg-slate-950 transition-colors duration-200">
      {/* Top Preview Control Bar (Relative so it does not block the sticky top header) */}
      <div className="relative z-30 bg-slate-900 text-white border-b border-slate-800 px-4 py-1.5 flex items-center justify-between text-xs">
        <div className="flex items-center gap-2">
          <span className="w-2 h-2 rounded-full bg-orange-500 animate-pulse" />
          <span className="font-bold italic text-slate-200">Te.Achei</span>
          <span className="text-slate-500 hidden sm:inline">|</span>
          <span className="text-slate-400 hidden sm:inline">
            {currentView === 'admin'
              ? 'Painel Administrativo'
              : currentView === 'blog'
              ? 'Página do Artigo (Blog)'
              : 'Página Principal'}
          </span>
        </div>

        <div className="flex items-center gap-2">
          <div className="flex items-center gap-1 bg-slate-800 p-0.5 rounded-lg border border-slate-700">
            <button
              onClick={() => setPresentationMode('responsive')}
              type="button"
              className={`flex items-center gap-1.5 px-2.5 py-1 rounded-md font-medium transition-colors cursor-pointer ${
                presentationMode === 'responsive'
                  ? 'bg-orange-500 text-white shadow-xs'
                  : 'text-slate-300 hover:text-white'
              }`}
              title="Visualização responsiva completa"
            >
              <Monitor className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">Tela Adaptável</span>
            </button>

            <button
              onClick={() => setPresentationMode('mockup')}
              type="button"
              className={`flex items-center gap-1.5 px-2.5 py-1 rounded-md font-medium transition-colors cursor-pointer ${
                presentationMode === 'mockup'
                  ? 'bg-orange-500 text-white shadow-xs'
                  : 'text-slate-300 hover:text-white'
              }`}
              title="Visualização com moldura de celular igual ao mockup"
            >
              <Smartphone className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">Moldura Mobile</span>
            </button>
          </div>
        </div>
      </div>

      {/* Render View Mode */}
      {presentationMode === 'responsive' ? (
        renderAppContent(false, true)
      ) : (
        <div className="min-h-[calc(100vh-38px)] py-6 px-4 flex flex-col items-center justify-center bg-slate-200 dark:bg-slate-950">
          <div className="mb-3 inline-flex items-center gap-2 px-4 py-1.5 rounded-xl bg-[#091E3A] text-white text-xs sm:text-sm font-bold shadow-lg border border-slate-700">
            <span>
              {currentView === 'admin' ? 'Painel Administrativo (Mobile)' : 'Página Principal (Mobile)'}
            </span>
          </div>

          <div className="relative w-full max-w-[390px] h-[812px] bg-black rounded-[52px] p-3 shadow-2xl ring-12 ring-slate-800/80 ring-offset-2 ring-offset-slate-900 overflow-hidden flex flex-col">
            <div className="relative w-full h-full bg-[#F8FAFC] dark:bg-[#0A111E] rounded-[42px] overflow-hidden flex flex-col">
              {/* iPhone Status Bar */}
              <div className="relative z-40 w-full h-11 px-7 flex items-center justify-between text-white text-xs font-semibold select-none bg-[#0B1E36] shrink-0">
                <span className="tracking-tight text-[13px] font-bold">9:41</span>
                <div className="absolute top-0 left-1/2 -translate-x-1/2 w-28 h-6 bg-black rounded-b-2xl" />
                <div className="flex items-center gap-1.5">
                  <Signal className="w-3.5 h-3.5" />
                  <Wifi className="w-3.5 h-3.5" />
                  <Battery className="w-4 h-4" />
                </div>
              </div>

              {/* Menu Superior - Fixo no topo do celular, esconde ao rolar para baixo e reaparece ao rolar para cima */}
              {currentView !== 'admin' && (
                <div className="shrink-0 z-30">
                  {renderHeader()}
                </div>
              )}

              {/* Scrollable Container - Apenas o conteúdo interno e rodapé rolam */}
              <div
                onScroll={handleMockupScroll}
                className="flex-1 overflow-y-auto scrollbar-none pb-2"
              >
                {renderAppContent(true, false)}
              </div>

              <div className="absolute bottom-1.5 left-1/2 -translate-x-1/2 w-32 h-1 bg-slate-400/60 rounded-full pointer-events-none z-50" />
            </div>
          </div>
        </div>
      )}

      {/* Sidebar Drawer */}
      <SidebarDrawer
        isOpen={isSidebarOpen}
        onClose={() => setIsSidebarOpen(false)}
        activeCategory={selectedCategory}
        onSelectCategory={(cat) => {
          setSelectedCategory(cat);
          setSearchQuery('');
          setCurrentView('home');
        }}
        favoritesCount={favorites.length}
        onOpenFavorites={() => {
          setIsSidebarOpen(false);
          setIsCartOpen(true);
        }}
        onOpenAbout={() => setIsAboutOpen(true)}
        onOpenAdmin={() => setCurrentView('admin')}
      />

      {/* Cart Modal */}
      <CartModal
        isOpen={isCartOpen}
        onClose={() => setIsCartOpen(false)}
        items={favoritedItems}
        onRemoveFavorite={handleToggleFavorite}
        onOpenReview={handleOpenBlogPost}
      />

      {/* Search Modal */}
      <SearchModal
        isOpen={isSearchOpen}
        onClose={() => setIsSearchOpen(false)}
        searchQuery={searchQuery}
        onSearchChange={setSearchQuery}
        filteredItems={filteredReviews}
        onSelectItem={handleOpenBlogPost}
      />

      {/* About & Methodology Modal */}
      <AboutModal
        isOpen={isAboutOpen}
        onClose={() => setIsAboutOpen(false)}
      />
    </div>
  );
}
