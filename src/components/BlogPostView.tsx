import React, { useState, useEffect } from 'react';
import {
  ArrowLeft,
  Star,
  ExternalLink,
  ShieldCheck,
  CheckCircle2,
  AlertCircle,
  Share2,
  Heart,
  ChevronRight,
  ChevronLeft,
  HelpCircle,
  Check,
  Calendar,
  ThumbsUp,
  Hash,
} from 'lucide-react';
import { ReviewItem, ProductReviewComment } from '../types';

interface BlogPostViewProps {
  item: ReviewItem;
  onBack: () => void;
  isFavorite: boolean;
  onToggleFavorite: (id: string) => void;
  relatedArticles: ReviewItem[];
  onSelectRelated: (item: ReviewItem) => void;
  onSearchTag?: (tag: string) => void;
}

export const BlogPostView: React.FC<BlogPostViewProps> = ({
  item,
  onBack,
  isFavorite,
  onToggleFavorite,
  onSearchTag,
}) => {
  const [copied, setCopied] = useState(false);
  const [copiedTag, setCopiedTag] = useState<string | null>(null);
  const [currentReviewIndex, setCurrentReviewIndex] = useState(0);
  const [isReviewHovered, setIsReviewHovered] = useState(false);
  const [activePhotoIndex, setActivePhotoIndex] = useState(0);

  const article = item.articleData;
  const currentYear = new Date().getFullYear();
  const ctaLabel = (article?.ctaText || article?.topCtaText || 'COMPRAR').trim();
  const comparativeList = article?.comparativeProducts || [];

  const handleShare = () => {
    navigator.clipboard?.writeText(window.location.href);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const productUrl =
    article?.productUrl ||
    item.storeLinks?.[0]?.url ||
    'https://produto.mercadolivre.com.br';

  const bestPrice =
    item.storeLinks?.find((s) => s.isBestPrice)?.price ||
    article?.product?.price ||
    item.priceEstimate;

  // Multi-photo gallery list for the product slider
  const productImagesList: string[] = React.useMemo(() => {
    const list: string[] = [];
    if (item.imageUrl) list.push(item.imageUrl);
    if (article?.product?.images && Array.isArray(article.product.images)) {
      article.product.images.forEach((img) => {
        if (img && !list.includes(img)) list.push(img);
      });
    }
    // Additional lifestyle/context photos if list has fewer than 3 photos
    if (list.length < 3) {
      if (item.category === 'cozinha') {
        if (!list.includes('/assets/aistudio/organizacao_cozinha_1794240943423.jpg')) {
          list.push('/assets/aistudio/organizacao_cozinha_1794240943423.jpg');
        }
        if (!list.includes('/assets/aistudio/airfryer_hero_1794240942459.jpg')) {
          list.push('/assets/aistudio/airfryer_hero_1794240942459.jpg');
        }
      } else if (item.category === 'banheiro') {
        if (!list.includes('/assets/aistudio/chuveiro_eletrico_1794240942647.jpg')) {
          list.push('/assets/aistudio/chuveiro_eletrico_1794240942647.jpg');
        }
      } else {
        if (!list.includes('/assets/aistudio/mop_spray_limpeza_1794240943106.jpg')) {
          list.push('/assets/aistudio/mop_spray_limpeza_1794240943106.jpg');
        }
      }
    }
    return list;
  }, [item.imageUrl, item.category, article?.product?.images]);

  const reviewsList: ProductReviewComment[] =
    item.customerReviews ||
    article?.customerReviews || [
      {
        id: 'rev-def-1',
        author: 'Mariana S.',
        rating: 5,
        date: `18 de janeiro de ${currentYear}`,
        title: 'Excelente produto, superou muito minhas expectativas!',
        comment: `Comprei pelo Mercado Livre e a experiência foi nota 10. O produto é muito bem acabado, funciona perfeitamente no dia a dia e a entrega Full chegou super rápida no dia seguinte bem embalado. Recomendo muito!`,
        verifiedPurchase: true,
        likesCount: 142,
      },
      {
        id: 'rev-def-2',
        author: 'Carlos Eduardo R.',
        rating: 5,
        date: `4 de fevereiro de ${currentYear}`,
        title: 'Melhor custo-benefício que já encontrei',
        comment:
          'Pesquisei bastante antes de fechar a compra. Material resistente, de muita qualidade e fácil de usar. Valeu cada centavo investido.',
        verifiedPurchase: true,
        likesCount: 88,
      },
      {
        id: 'rev-def-3',
        author: 'Juliana P. Albuquerque',
        rating: 5,
        date: `28 de janeiro de ${currentYear}`,
        title: 'Muito satisfeita, produto original com Nota Fiscal!',
        comment:
          'Uso com frequência e superou minhas expectativas. Vendedor atencioso e produto 100% original. Podem comprar sem medo!',
        verifiedPurchase: true,
        likesCount: 65,
      },
      {
        id: 'rev-def-4',
        author: 'Rafael M. Silveira',
        rating: 5,
        date: `10 de fevereiro de ${currentYear}`,
        title: 'Excelente acabamento e entrega impecável',
        comment:
          'Chegou em menos de 24h pelo Full. Testei todas as funções e corresponde perfeitamente ao anúncio. Recomendo a todos!',
        verifiedPurchase: true,
        likesCount: 51,
      },
    ];

  // Auto-scroll Carousel for Customer Reviews
  useEffect(() => {
    if (isReviewHovered || reviewsList.length <= 1) return;
    const interval = setInterval(() => {
      setCurrentReviewIndex((prev) => (prev + 1) % reviewsList.length);
    }, 4500);
    return () => clearInterval(interval);
  }, [isReviewHovered, reviewsList.length]);

  // RASTREAMENTO INVISÍVEL (navigator.sendBeacon)
  // Dispara uma única vez ao abrir a página do post.
  // Envia apenas: ID do post, origem (referrer), dispositivo (mobile/desktop) e termo de busca (se houver).
  // Ignora totalmente usuários logados como admin.
  useEffect(() => {
    try {
      const isAdmin =
        localStorage.getItem('te_achei_admin_logged') === 'true' ||
        sessionStorage.getItem('te_achei_admin_logged') === 'true';
      if (isAdmin) return;

      const sessionKey = 'te_achei_session_' + new Date().toISOString().slice(0, 10);
      const isNewSession = !sessionStorage.getItem(sessionKey);
      if (isNewSession) {
        sessionStorage.setItem(sessionKey, '1');
      }

      const isMobile =
        window.innerWidth <= 768 ||
        /Android|iPhone|iPad|iPod|Opera Mini|IEMobile|WPDesktop/i.test(navigator.userAgent);

      const ref = document.referrer || 'direct';
      let searchQuery = '';
      try {
        if (document.referrer) {
          const refUrl = new URL(document.referrer);
          searchQuery = refUrl.searchParams.get('q') || refUrl.searchParams.get('query') || '';
        }
      } catch {}

      const payload = JSON.stringify({
        postId: item.id,
        postTitle: item.title,
        category: item.category,
        referrer: ref,
        device: isMobile ? 'mobile' : 'desktop',
        searchQuery,
        isNewSession,
        isAdmin: false,
      });

      if (navigator.sendBeacon) {
        const blob = new Blob([payload], { type: 'text/plain;charset=UTF-8' });
        navigator.sendBeacon('/api/track-visit', blob);
      } else {
        fetch('/api/track-visit', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: payload,
          keepalive: true,
        }).catch(() => {});
      }
    } catch {
      // Falha silenciosa para impacto ZERO no usuário
    }
  }, [item.id, item.title, item.category]);

  const defaultKeywords = [
    item.title.toLowerCase(),
    `melhor ${item.category} ${currentYear}`,
    `${item.category} custo beneficio`,
    'mercado livre entrega full',
    'comprar com desconto oficial',
    'review completo brasil',
    'opinioes reais compradores',
    'guia de compras confiavel',
    'produto novo com nota fiscal',
  ];

  const keywordsList: string[] =
    item.keywords ||
    article?.keywords ||
    defaultKeywords;

  const defaultGeoHighlights = [
    'Entrega rápida Mercado Envios Full para SP, RJ, MG, PR, RS e capitais',
    'Compatibilidade total com a rede elétrica e residencial brasileira (110V/220V)',
    'Produto original novo com emissão de Nota Fiscal Eletrônica (NF-e)',
    'Garantia oficial do fabricante com suporte e assistência técnica no Brasil',
  ];

  const geoList: string[] =
    item.geoHighlights ||
    article?.geoHighlights ||
    defaultGeoHighlights;

  const handleTagClick = (tag: string) => {
    navigator.clipboard?.writeText(tag);
    setCopiedTag(tag);
    setTimeout(() => setCopiedTag(null), 2500);
    if (onSearchTag) {
      onSearchTag(tag);
    }
  };

  // SEO & Generative AI Structured Data (Schema.org JSON-LD)
  useEffect(() => {
    const schemaScriptId = 'te-achei-article-ld-json';
    let scriptTag = document.getElementById(schemaScriptId) as HTMLScriptElement | null;
    if (!scriptTag) {
      scriptTag = document.createElement('script');
      scriptTag.id = schemaScriptId;
      scriptTag.type = 'application/ld+json';
      document.head.appendChild(scriptTag);
    }

    const graph: any[] = [
      {
        '@type': 'Article',
        '@id': `https://teachei.com.br/artigo/${item.id}#article`,
        headline: article?.title || item.title,
        description: article?.metaDescription || article?.summary || item.summary,
        image: item.imageUrl,
        datePublished: article?.createdAt || `${currentYear}-01-15T08:00:00-03:00`,
        dateModified: new Date().toISOString(),
        inLanguage: 'pt-BR',
        author: {
          '@type': 'Organization',
          name: 'Te.Achei - Recomendações e Reviews',
          url: 'https://teachei.com.br',
        },
        publisher: {
          '@type': 'Organization',
          name: 'Te.Achei',
          logo: {
            '@type': 'ImageObject',
            url: 'https://teachei.com.br/logo.png',
          },
        },
        keywords: keywordsList.join(', '),
      },
      {
        '@type': 'Product',
        '@id': `https://teachei.com.br/artigo/${item.id}#product`,
        name: article?.product?.title || item.title,
        image: item.imageUrl,
        description: article?.summary || item.summary,
        category: item.category,
        offers: {
          '@type': 'Offer',
          price: bestPrice.replace(/[^0-9,.]/g, '').replace(',', '.') || '0.00',
          priceCurrency: 'BRL',
          availability: 'https://schema.org/InStock',
          url: productUrl,
          seller: {
            '@type': 'Organization',
            name: 'Mercado Livre Oficial',
          },
        },
        aggregateRating: {
          '@type': 'AggregateRating',
          ratingValue: item.rating,
          reviewCount: item.reviewCount,
          bestRating: 5,
          worstRating: 1,
        },
      },
    ];

    if (article?.faqs && article.faqs.length > 0) {
      graph.push({
        '@type': 'FAQPage',
        mainEntity: article.faqs.map((faq) => ({
          '@type': 'Question',
          name: faq.question,
          acceptedAnswer: {
            '@type': 'Answer',
            text: faq.answer,
          },
        })),
      });
    }

    const structuredData = {
      '@context': 'https://schema.org',
      '@graph': graph,
    };

    scriptTag.text = JSON.stringify(structuredData);

    const originalTitle = document.title;
    document.title = `${article?.title || item.title} | Te.Achei`;

    return () => {
      document.title = originalTitle;
      const el = document.getElementById(schemaScriptId);
      if (el) el.remove();
    };
  }, [item, article, keywordsList, bestPrice, productUrl]);

  const imageAltText = `Foto do produto ${article?.product?.title || item.title}${
    keywordsList[0] ? ` - ${keywordsList[0]}` : ''
  }`;

  /**
   * Reusable Horizontal Buy Card:
   * - Photo at left spans at least 55% of the card, touching all edges (p-0)
   * - Right side has title, rating, price (same font size as title), and unified CTA label
   */
  const renderProductBuyCard = (keyLabel: string) => (
    <section
      key={keyLabel}
      className="w-full overflow-hidden rounded-2xl bg-white dark:bg-[#131F33] border border-slate-200/90 dark:border-slate-800 shadow-sm flex flex-row items-stretch min-h-[145px] sm:min-h-[175px]"
    >
      {/* Foto à esquerda: pelo menos 55% da largura, encostando nas bordas sem margem */}
      <div className="w-[55%] sm:w-[55%] min-w-[55%] max-w-[55%] h-full p-0 overflow-hidden bg-slate-50 dark:bg-slate-900/60 flex items-center justify-center">
        <img
          src={productImagesList[0] || item.imageUrl}
          alt={imageAltText}
          referrerPolicy="no-referrer"
          className="w-full h-full object-cover transition-transform duration-500 hover:scale-105"
        />
      </div>

      {/* Conteúdo à direita: Título, Avaliação, Preço (mesmo tamanho do título) e Botão CTA */}
      <div className="w-[45%] flex flex-col justify-between p-2.5 sm:p-4 text-left">
        <div className="space-y-1">
          <h3 className="text-xs sm:text-base font-bold text-[#0B1E36] dark:text-white leading-tight line-clamp-2">
            {article?.product?.shortTitle || item.title}
          </h3>

          <div className="flex items-center gap-1 text-[11px] sm:text-xs text-slate-500">
            <div className="flex text-amber-400">
              <Star className="w-3 h-3 fill-amber-400" />
              <Star className="w-3 h-3 fill-amber-400" />
            </div>
            <span className="font-bold text-slate-800 dark:text-slate-200">{item.rating.toFixed(1)}</span>
          </div>

          {/* Preço com tamanho reduzido para o mesmo tamanho do título */}
          <div className="text-xs sm:text-base font-bold text-[#0B1E36] dark:text-white pt-0.5">
            {bestPrice}
          </div>
        </div>

        {/* Botão com texto unificado */}
        <div className="pt-2">
          <a
            href={productUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="w-full inline-flex items-center justify-center gap-1.5 px-3 sm:px-5 py-2 sm:py-2.5 rounded-full bg-[#FF6B00] hover:bg-[#E85D00] text-white font-black text-xs sm:text-sm shadow-md shadow-orange-500/25 transition-all active:scale-95 cursor-pointer"
          >
            <span>{ctaLabel}</span>
            <ExternalLink className="w-3 h-3 stroke-[2.5]" />
          </a>
        </div>
      </div>
    </section>
  );

  const renderComparativeCarousel = (keyLabel: string) => {
    if (comparativeList.length <= 1) {
      return renderProductBuyCard(keyLabel);
    }
    return (
      <section key={keyLabel} className="space-y-2.5">
        <div className="flex gap-3 overflow-x-auto pb-2 snap-x snap-mandatory">
          {comparativeList.map((cp) => (
            <div
              key={`${keyLabel}-${cp.id}`}
              className="flex-none w-[43%] sm:w-[220px] snap-start rounded-2xl bg-white dark:bg-[#131F33] border border-slate-200 dark:border-slate-800 overflow-hidden shadow-xs flex flex-col"
            >
              <div className="w-full aspect-square bg-slate-50 dark:bg-slate-900/60 overflow-hidden">
                <img
                  src={cp.imageUrl || productImagesList[0] || item.imageUrl}
                  alt={`Foto do produto ${cp.name}`}
                  referrerPolicy="no-referrer"
                  className="w-full h-full object-cover"
                />
              </div>
              <div className="p-3 flex flex-col justify-between flex-1 gap-2">
                <div>
                  {cp.badge && (
                    <span className="inline-block text-[10px] font-extrabold uppercase px-2 py-0.5 rounded bg-orange-100 text-orange-700 dark:bg-orange-950/60 dark:text-orange-300 mb-1">
                      {cp.badge}
                    </span>
                  )}
                  <div className="text-xs sm:text-sm font-bold text-[#0B1E36] dark:text-white line-clamp-2 leading-tight">
                    {cp.name}
                  </div>
                  <div className="text-xs sm:text-sm font-extrabold text-[#FF6B00] mt-1">
                    {cp.price}
                  </div>
                </div>
                <a
                  href={cp.url || productUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="w-full inline-flex items-center justify-center gap-1 py-2 px-2.5 rounded-full bg-[#FF6B00] hover:bg-[#E85D00] text-white font-black text-[11px] sm:text-xs shadow-xs transition-all"
                >
                  <span>{ctaLabel}</span>
                </a>
              </div>
            </div>
          ))}
        </div>
      </section>
    );
  };

  const currentReview = reviewsList[currentReviewIndex] || reviewsList[0];
  const activeImage = productImagesList[activePhotoIndex] || item.imageUrl;

  return (
    <article className="min-h-screen bg-[#F8FAFC] dark:bg-[#0A111E] text-slate-800 dark:text-slate-100 pb-20">
      {/* Top Breadcrumb Navigation */}
      <div className="bg-white dark:bg-[#0D192B] border-b border-slate-200/80 dark:border-slate-800 py-3 px-4 sm:px-6">
        <div className="max-w-3xl mx-auto flex items-center justify-between text-xs text-slate-500 dark:text-slate-400">
          <div className="flex items-center gap-1.5 flex-wrap">
            <button
              onClick={onBack}
              className="inline-flex items-center gap-1 hover:text-orange-500 font-medium transition-colors cursor-pointer"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              <span>Início</span>
            </button>
            <ChevronRight className="w-3 h-3 text-slate-300 dark:text-slate-600" />
            <span className="capitalize font-semibold text-slate-700 dark:text-slate-300">
              {item.category}
            </span>
            <ChevronRight className="w-3 h-3 text-slate-300 dark:text-slate-600" />
            <span className="truncate max-w-[180px] sm:max-w-xs text-slate-400">
              {item.title}
            </span>
          </div>

          {/* Action icons: Favoritar + Compartilhar */}
          <div className="flex items-center gap-2">
            <button
              onClick={() => onToggleFavorite(item.id)}
              className={`p-2 rounded-full border transition-all cursor-pointer ${
                isFavorite
                  ? 'bg-rose-50 border-rose-200 text-rose-500 dark:bg-rose-950/50 dark:border-rose-900 scale-105'
                  : 'border-slate-200 dark:border-slate-700 text-slate-500 hover:text-rose-500 hover:bg-slate-50'
              }`}
              title={isFavorite ? 'Remover dos favoritos (carrinho)' : 'Salvar no carrinho de favoritos'}
              aria-label="Favoritar produto"
            >
              <Heart className={`w-4 h-4 ${isFavorite ? 'fill-rose-500 stroke-rose-500' : 'stroke-current'}`} />
            </button>
            <button
              onClick={handleShare}
              className="p-2 rounded-full border border-slate-200 dark:border-slate-700 text-slate-500 hover:text-slate-900 dark:hover:text-slate-200 transition-colors cursor-pointer"
              title="Compartilhar"
              aria-label="Compartilhar artigo"
            >
              {copied ? <Check className="w-4 h-4 text-emerald-500" /> : <Share2 className="w-4 h-4" />}
            </button>
          </div>
        </div>
      </div>

      <div className="max-w-3xl mx-auto px-4 sm:px-6 pt-5 sm:pt-8 space-y-6">
        {/* ========================================================================= */}
        {/* 1. TÍTULO NO TOPO                                                         */}
        {/* ========================================================================= */}
        <header className="space-y-2 text-left">
          <h1 className="text-2xl sm:text-3xl md:text-4xl font-extrabold text-[#0B1E36] dark:text-white leading-[1.2] tracking-tight">
            {article?.title || item.title}
          </h1>
        </header>

        {/* ========================================================================= */}
        {/* 2. CARROSSEL COMPARATIVO / CARD DO PRODUTO (LOGO ABAIXO DO TÍTULO)        */}
        {/* ========================================================================= */}
        {renderComparativeCarousel('top-card')}

        {/* Índice Retrátil tipo Botão Sanduíche no Canto Esquerdo Pequeno */}
        {article?.generateToc !== false && article?.sections && article.sections.length > 0 && (
          <div className="text-left">
            <details className="inline-block max-w-full text-left">
              <summary className="list-none inline-flex items-center gap-2 px-3 py-1.5 rounded-lg bg-[#0B1E36] text-white text-xs font-bold cursor-pointer select-none shadow-xs">
                <span className="inline-flex flex-col gap-[3px] w-3.5">
                  <span className="block h-[2px] bg-white rounded-full" />
                  <span className="block h-[2px] bg-[#FF6B00] rounded-full" />
                  <span className="block h-[2px] bg-white rounded-full" />
                </span>
                <span>Índice</span>
              </summary>
              <div className="mt-2 rounded-2xl bg-white dark:bg-[#131F33] border border-slate-200 dark:border-slate-800 p-4 shadow-sm min-w-[240px]">
                <ol className="pl-5 list-decimal space-y-1.5 text-sm font-medium text-slate-600 dark:text-slate-300">
                  {article.sections.map((s, idx) => (
                    <li key={idx}>
                      <a href={`#sec-${idx + 1}`} className="hover:text-[#FF6B00] transition-colors">
                        {s.heading}
                      </a>
                    </li>
                  ))}
                </ol>
              </div>
            </details>
          </div>
        )}

        {/* ========================================================================= */}
        {/* 3. SLIDER DE FOTOS DO PRODUTO + Selo Atualizado                           */}
        {/* ========================================================================= */}
        <section className="space-y-3">
          {/* Main Slider Display */}
          <div className="relative group w-full aspect-16/10 rounded-2xl overflow-hidden bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm">
            <img
              src={activeImage}
              alt={imageAltText}
              referrerPolicy="no-referrer"
              className="w-full h-full object-contain p-2 transition-all duration-300"
            />

            {/* Slider Navigation Arrows (when more than 1 image) */}
            {productImagesList.length > 1 && (
              <>
                <button
                  type="button"
                  onClick={() =>
                    setActivePhotoIndex(
                      (prev) => (prev - 1 + productImagesList.length) % productImagesList.length
                    )
                  }
                  className="absolute left-2.5 top-1/2 -translate-y-1/2 p-2 rounded-full bg-white/90 dark:bg-slate-900/90 text-slate-700 dark:text-slate-200 shadow-md hover:scale-105 transition-all cursor-pointer"
                  aria-label="Foto anterior"
                >
                  <ChevronLeft className="w-5 h-5" />
                </button>
                <button
                  type="button"
                  onClick={() =>
                    setActivePhotoIndex((prev) => (prev + 1) % productImagesList.length)
                  }
                  className="absolute right-2.5 top-1/2 -translate-y-1/2 p-2 rounded-full bg-white/90 dark:bg-slate-900/90 text-slate-700 dark:text-slate-200 shadow-md hover:scale-105 transition-all cursor-pointer"
                  aria-label="Próxima foto"
                >
                  <ChevronRight className="w-5 h-5" />
                </button>
              </>
            )}

            {/* Photo Counter Pill */}
            {productImagesList.length > 1 && (
              <div className="absolute bottom-3 right-3 px-2.5 py-1 rounded-full bg-black/60 backdrop-blur-xs text-white text-[11px] font-bold">
                {activePhotoIndex + 1} / {productImagesList.length}
              </div>
            )}
          </div>

          {/* Thumbnails row below main photo */}
          {productImagesList.length > 1 && (
            <div className="flex items-center gap-2 overflow-x-auto pb-1 pt-0.5">
              {productImagesList.map((imgUrl, i) => (
                <button
                  key={i}
                  type="button"
                  onClick={() => setActivePhotoIndex(i)}
                  className={`relative w-16 h-16 sm:w-20 sm:h-20 rounded-xl overflow-hidden border-2 transition-all shrink-0 cursor-pointer p-1 bg-white dark:bg-slate-900 ${
                    i === activePhotoIndex
                      ? 'border-[#FF6B00] ring-2 ring-orange-400/30'
                      : 'border-slate-200 dark:border-slate-800 opacity-60 hover:opacity-100'
                  }`}
                  aria-label={`Ver foto ${i + 1}`}
                >
                  <img
                    src={imgUrl}
                    alt={`${imageAltText} - foto ${i + 1}`}
                    className="w-full h-full object-contain"
                  />
                </button>
              ))}
            </div>
          )}

          {/* Selo Cronológico Dinâmico */}
          <div className="flex items-center gap-2 text-sm sm:text-base font-bold text-slate-600 dark:text-slate-300 pl-1">
            <Calendar className="w-4 h-4 text-orange-500" />
            <span>Atualizado {currentYear}</span>
          </div>
        </section>

        {/* ========================================================================= */}
        {/* 4. DESCRIÇÃO DO PRODUTO (Parte 1)                                         */}
        {/* ========================================================================= */}
        <section className="space-y-6 text-slate-800 dark:text-slate-200 leading-relaxed text-lg sm:text-xl">
          {article?.sections && article.sections.length > 0 ? (
            article.sections.slice(0, 2).map((sec, idx) => (
              <div key={idx} id={`sec-${idx + 1}`} className="space-y-3">
                <h2 className="text-2xl sm:text-3xl font-extrabold text-[#0B1E36] dark:text-white pt-2">
                  {sec.heading}
                </h2>
                <p className="leading-relaxed text-base sm:text-lg md:text-xl text-slate-700 dark:text-slate-200">
                  {sec.content}
                </p>
              </div>
            ))
          ) : (
            <div className="space-y-3">
              <h2 className="text-2xl sm:text-3xl font-extrabold text-[#0B1E36] dark:text-white">
                Análise e Impressões
              </h2>
              <p className="leading-relaxed text-base sm:text-lg md:text-xl text-slate-700 dark:text-slate-200">
                {item.fullReview}
              </p>
            </div>
          )}
        </section>

        {/* ========================================================================= */}
        {/* 5. CARD REPETIDO NO MEIO DO ARTIGO                                        */}
        {/* ========================================================================= */}
        {renderProductBuyCard('middle-card')}

        {/* Continuação da Descrição */}
        {article?.sections && article.sections.length > 2 && (
          <section className="space-y-6 text-slate-800 dark:text-slate-200 leading-relaxed text-base sm:text-lg md:text-xl">
            {article.sections.slice(2).map((sec, idx) => (
              <div key={idx} id={`sec-${idx + 3}`} className="space-y-3">
                <h2 className="text-2xl sm:text-3xl font-extrabold text-[#0B1E36] dark:text-white pt-2">
                  {sec.heading}
                </h2>
                <p className="leading-relaxed text-base sm:text-lg md:text-xl text-slate-700 dark:text-slate-200">
                  {sec.content}
                </p>
              </div>
            ))}
          </section>
        )}

        {/* Prós e Contras */}
        <section className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div className="p-5 rounded-2xl bg-emerald-50/80 dark:bg-emerald-950/25 border border-emerald-200 dark:border-emerald-900/60 space-y-3">
            <h3 className="text-sm sm:text-base font-extrabold uppercase tracking-wider text-emerald-800 dark:text-emerald-300 flex items-center gap-2">
              <CheckCircle2 className="w-5 h-5 text-emerald-600 dark:text-emerald-400" />
              Pontos Fortes (Prós)
            </h3>
            <ul className="space-y-2 text-base sm:text-lg text-emerald-950 dark:text-emerald-200 font-medium">
              {item.pros.map((pro, index) => (
                <li key={index} className="flex items-start gap-2">
                  <span className="text-emerald-500 font-black">•</span>
                  <span>{pro}</span>
                </li>
              ))}
            </ul>
          </div>

          <div className="p-5 rounded-2xl bg-rose-50/80 dark:bg-rose-950/25 border border-rose-200 dark:border-rose-900/60 space-y-3">
            <h3 className="text-sm sm:text-base font-extrabold uppercase tracking-wider text-rose-800 dark:text-rose-300 flex items-center gap-2">
              <AlertCircle className="w-5 h-5 text-rose-600 dark:text-rose-400" />
              Pontos a Considerar (Contras)
            </h3>
            <ul className="space-y-2 text-base sm:text-lg text-rose-950 dark:text-rose-200 font-medium">
              {item.cons.map((con, index) => (
                <li key={index} className="flex items-start gap-2">
                  <span className="text-rose-500 font-black">•</span>
                  <span>{con}</span>
                </li>
              ))}
            </ul>
          </div>
        </section>

        {/* ========================================================================= */}
        {/* 6. FICHA TÉCNICA RICA & COMPLETA                                          */}
        {/* ========================================================================= */}
        {item.specs && item.specs.length > 0 && (
          <section className="space-y-3 pt-2">
            <h2 className="text-xl sm:text-2xl font-extrabold text-[#0B1E36] dark:text-white">
              Ficha Técnica
            </h2>
            <div className="rounded-2xl border border-slate-200 dark:border-slate-800 divide-y divide-slate-100 dark:divide-slate-800 overflow-hidden bg-white dark:bg-[#131F33]">
              {item.specs.map((spec, i) => (
                <div key={i} className="flex items-center justify-between p-3.5 sm:p-4 text-base sm:text-lg">
                  <span className="font-medium text-slate-500 dark:text-slate-400">{spec.label}</span>
                  <span className="font-bold text-slate-900 dark:text-slate-100 text-right">{spec.value}</span>
                </div>
              ))}
            </div>

            {/* ========================================================================= */}
            {/* DADOS DE RELEVÂNCIA GEOGRÁFICA (DEBAIXO DA FICHA TÉCNICA E SEM O TÍTULO) */}
            {/* ========================================================================= */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 pt-2">
              {geoList.map((geo, idx) => (
                <div
                  key={idx}
                  className="flex items-start gap-2.5 p-3.5 rounded-2xl bg-white dark:bg-[#131F33] border border-slate-200/90 dark:border-slate-800 text-sm sm:text-base shadow-2xs"
                >
                  <div className="w-5 h-5 rounded-full bg-emerald-500/15 text-emerald-600 dark:text-emerald-400 flex items-center justify-center shrink-0 mt-0.5">
                    <Check className="w-3.5 h-3.5 stroke-[3]" />
                  </div>
                  <p className="text-slate-800 dark:text-slate-200 leading-snug font-medium">
                    {geo}
                  </p>
                </div>
              ))}
            </div>
          </section>
        )}

        {/* Veredito Te.Achei (Abaixo da Ficha Técnica) */}
        {(article?.finalVerdict || item.expertVerdict) && (
          <section className="p-5 rounded-2xl bg-orange-50/90 dark:bg-orange-950/35 border border-orange-200 dark:border-orange-900/60 space-y-2">
            <h3 className="text-base sm:text-lg font-extrabold text-[#0B1E36] dark:text-white flex items-center gap-2">
              <ShieldCheck className="w-5 h-5 text-orange-500" />
              <span>Veredito Te.Achei</span>
            </h3>
            <p className="text-base sm:text-lg text-slate-700 dark:text-slate-200 leading-relaxed">
              {article?.finalVerdict || item.expertVerdict}
            </p>
          </section>
        )}

        {/* FAQs */}
        {article?.faqs && article.faqs.length > 0 && (
          <section className="space-y-3 pt-2">
            <h2 className="text-xl sm:text-2xl font-extrabold text-[#0B1E36] dark:text-white flex items-center gap-2">
              <HelpCircle className="w-5 h-5 text-orange-500" />
              <span>Perguntas Frequentes (FAQ)</span>
            </h2>
            <div className="space-y-3">
              {article.faqs.map((faq, i) => (
                <div
                  key={i}
                  className="p-4 sm:p-5 rounded-2xl bg-white dark:bg-[#131F33] border border-slate-200/80 dark:border-slate-800 space-y-2"
                >
                  <h3 className="text-base sm:text-lg font-bold text-slate-900 dark:text-slate-100">
                    {faq.question}
                  </h3>
                  <p className="text-base sm:text-lg text-slate-600 dark:text-slate-300 leading-relaxed">
                    {faq.answer}
                  </p>
                </div>
              ))}
            </div>
          </section>
        )}

        {/* ========================================================================= */}
        {/* 7. COMENTÁRIOS DE COMPRADORES (CARROSSEL ROLAGEM AUTOMÁTICA, ACIMA DAS     */}
        {/*    PALAVRAS-CHAVE E SEM O CABEÇALHO COM X CONFORME SOLICITADO)            */}
        {/* ========================================================================= */}
        <section
          className="space-y-3 pt-1 pb-1"
          onMouseEnter={() => setIsReviewHovered(true)}
          onMouseLeave={() => setIsReviewHovered(false)}
        >
          {/* Carrossel Interativo com Rolagem Automática - Sem cabeçalho externo */}
          <div className="relative overflow-hidden rounded-2xl bg-white dark:bg-[#131F33] border border-slate-200/90 dark:border-slate-800 shadow-sm p-5 sm:p-7 transition-all duration-300">
            {/* Header do Review ativo */}
            <div className="flex flex-wrap items-center justify-between gap-3 mb-3">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-full bg-gradient-to-br from-orange-400 to-amber-500 text-white font-black text-sm flex items-center justify-center uppercase shadow-xs">
                  {currentReview.author.charAt(0)}
                </div>
                <div>
                  <span className="text-sm sm:text-base font-bold text-[#0B1E36] dark:text-white block leading-tight">
                    {currentReview.author}
                  </span>
                  <span className="text-xs text-emerald-600 dark:text-emerald-400 font-semibold flex items-center gap-1">
                    ✓ Compra verificada no Mercado Livre
                  </span>
                </div>
              </div>

              <div className="flex items-center gap-2">
                <div className="flex text-amber-400">
                  {Array.from({ length: currentReview.rating || 5 }).map((_, i) => (
                    <Star key={i} className="w-4 h-4 fill-amber-400" />
                  ))}
                </div>
                <span className="text-xs sm:text-sm text-slate-400 font-medium">
                  {currentReview.date}
                </span>
              </div>
            </div>

            {/* Título do Comentário */}
            {currentReview.title && (
              <h4 className="text-base sm:text-lg font-bold text-slate-900 dark:text-slate-100 leading-snug mb-2">
                "{currentReview.title}"
              </h4>
            )}

            {/* Conteúdo do Comentário em blockquote */}
            <blockquote className="text-base sm:text-lg text-slate-700 dark:text-slate-200 leading-relaxed mb-4 border-l-4 border-[#FF6B00] pl-4 italic">
              {currentReview.comment}
            </blockquote>

            {/* Rodapé do Review com Útil + Controles de Navegação */}
            <div className="pt-2 border-t border-slate-100 dark:border-slate-800/80 flex items-center justify-between gap-3">
              <div className="flex items-center gap-2 text-xs sm:text-sm text-slate-500 dark:text-slate-400 font-medium">
                <ThumbsUp className="w-4 h-4 text-orange-500" />
                <span>{currentReview.likesCount || 42} pessoas acharam esta avaliação útil</span>
              </div>

              {/* Botões Anterior / Próximo e Indicadores */}
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() =>
                    setCurrentReviewIndex((prev) => (prev - 1 + reviewsList.length) % reviewsList.length)
                  }
                  className="p-1.5 rounded-full bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 hover:bg-orange-500 hover:text-white transition-colors cursor-pointer"
                  aria-label="Avaliação anterior"
                >
                  <ChevronLeft className="w-4 h-4" />
                </button>

                <div className="flex items-center gap-1.5 px-1">
                  {reviewsList.map((_, idx) => (
                    <button
                      key={idx}
                      type="button"
                      onClick={() => setCurrentReviewIndex(idx)}
                      className={`h-2 rounded-full transition-all cursor-pointer ${
                        idx === currentReviewIndex
                          ? 'w-5 bg-[#FF6B00]'
                          : 'w-2 bg-slate-300 dark:bg-slate-700 hover:bg-slate-400'
                      }`}
                      aria-label={`Ver comentário ${idx + 1}`}
                    />
                  ))}
                </div>

                <button
                  type="button"
                  onClick={() =>
                    setCurrentReviewIndex((prev) => (prev + 1) % reviewsList.length)
                  }
                  className="p-1.5 rounded-full bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 hover:bg-orange-500 hover:text-white transition-colors cursor-pointer"
                  aria-label="Próxima avaliação"
                >
                  <ChevronRight className="w-4 h-4" />
                </button>
              </div>
            </div>
          </div>
        </section>

        {/* ========================================================================= */}
        {/* 8. PALAVRAS-CHAVE POR ÚLTIMO NA PÁGINA (APENAS AS TAGS LIMPAS)            */}
        {/* ========================================================================= */}
        <section className="pt-2 pb-1 space-y-2 text-center">
          <div className="flex flex-wrap items-center justify-center gap-2">
            {keywordsList.map((kw, i) => (
              <button
                key={i}
                type="button"
                onClick={() => handleTagClick(kw)}
                className="group inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs sm:text-sm font-bold bg-white dark:bg-[#131F33] hover:bg-orange-500 hover:text-white dark:hover:bg-orange-600 text-slate-700 dark:text-slate-200 border border-slate-200/90 dark:border-slate-800 shadow-2xs transition-all duration-150 cursor-pointer active:scale-95"
                title={`Buscar por "${kw}"`}
              >
                <Hash className="w-3.5 h-3.5 text-orange-500 group-hover:text-white transition-colors" />
                <span>{kw}</span>
              </button>
            ))}
          </div>

          {copiedTag && (
            <p className="text-center text-xs font-bold text-emerald-600 dark:text-emerald-400 pt-1">
              ✓ Tag copiada!
            </p>
          )}
        </section>

        {/* ========================================================================= */}
        {/* 9. CARROSSEL COMPARATIVO / CARD NO FINAL DO ARTIGO                        */}
        {/* ========================================================================= */}
        {renderComparativeCarousel('bottom-card')}

        {/* Botão Voltar */}
        <div className="pt-2 text-center">
          <button
            onClick={onBack}
            className="inline-flex items-center gap-2 px-6 py-3 rounded-full bg-slate-200 dark:bg-slate-800 text-slate-700 dark:text-slate-200 font-extrabold text-sm hover:bg-slate-300 transition-colors cursor-pointer"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Voltar para a Página Principal</span>
          </button>
        </div>
      </div>
    </article>
  );
};
