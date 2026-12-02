import React, { useState, useMemo } from 'react';
import {
  ArrowLeft,
  Save,
  Send,
  Eye,
  Edit3,
  Bold,
  Italic,
  Heading2,
  Heading3,
  List,
  ExternalLink,
  Quote,
  ShoppingBag,
  Tag,
  Trash2,
  Plus,
  MessageSquareHeart,
  Code2,
  Copy,
  Check,
  X,
  Layers,
  ListTree,
  FileCode2,
  HelpCircle,
  UploadCloud,
  Loader2,
} from 'lucide-react';
import { CarouselProductItem, GeneratedArticle } from '../types';
import { buildArticleJsonLd, compileCleanBloggerHtml } from '../utils/htmlExporter';

interface ArticleEditorProps {
  article: GeneratedArticle;
  onSaveDraft: (updated: GeneratedArticle) => void;
  onPublish: (updated: GeneratedArticle) => void;
  onCancel: () => void;
  initialTab?: 'edit' | 'preview' | 'html';
}

export const ArticleEditor: React.FC<ArticleEditorProps> = ({
  article,
  onSaveDraft,
  onPublish,
  onCancel,
  initialTab = 'edit',
}) => {
  const [activeTab, setActiveTab] = useState<'edit' | 'preview' | 'html'>(initialTab);

  // Form states
  const [title, setTitle] = useState(article.title || '');
  const [summary, setSummary] = useState(article.summary || '');
  const [category, setCategory] = useState<string>(article.product?.category || 'cozinha');
  const [price, setPrice] = useState(article.product?.price || 'R$ 22,90');
  const [productUrl, setProductUrl] = useState(article.productUrl || 'https://mercadolivre.com.br');
  const [postImages, setPostImages] = useState<string[]>(() => {
    const imgs = Array.isArray(article.product?.images)
      ? article.product.images.filter((img) => typeof img === 'string' && img.trim().length > 0)
      : [];
    return imgs.length > 0
      ? Array.from(new Set(imgs))
      : ['/assets/aistudio/airfryer_hero_1794240942459.jpg'];
  });
  const [newPostImageUrl, setNewPostImageUrl] = useState('');
  const [hostingPostImgIdx, setHostingPostImgIdx] = useState<number | 'all' | 'new' | null>(null);
  const imageUrl = postImages[0] || '/assets/aistudio/airfryer_hero_1794240942459.jpg';

  // Caixa de Seleção do Índice Retrátil Automático
  const [generateToc, setGenerateToc] = useState<boolean>(
    article.generateToc !== undefined ? article.generateToc : true
  );

  // Carrossel Comparativo de Produtos (Principal + Secundários)
  const [comparativeProducts, setComparativeProducts] = useState<CarouselProductItem[]>(() => {
    if (article.comparativeProducts && article.comparativeProducts.length > 0) {
      return article.comparativeProducts;
    }
    return [
      {
        id: `comp-main-${Date.now()}`,
        name: article.product?.shortTitle || article.product?.title || article.title || 'Produto Principal',
        price: article.product?.price || 'R$ 0,00',
        url: article.productUrl || article.product?.originalUrl || 'https://mercadolivre.com.br',
        imageUrl: article.product?.images?.[0] || '/assets/aistudio/airfryer_hero_1794240942459.jpg',
        badge: 'Principal',
      },
    ];
  });
  const [isCarouselModalOpen, setIsCarouselModalOpen] = useState(false);
  const [hostingItemIdx, setHostingItemIdx] = useState<number | null>(null);

  // Content body
  const [mainContent, setMainContent] = useState(() => {
    if (article.sections && article.sections.length > 0) {
      return article.sections
        .map((s) => `## ${s.heading}\n\n${s.content}`)
        .join('\n\n');
    }
    return article.summary || '';
  });

  // Pros & Cons
  const [prosText, setProsText] = useState((article.pros || []).join('\n'));
  const [consText, setConsText] = useState((article.cons || []).join('\n'));

  // Campo Global Único para os Botões de Compra
  const [ctaText, setCtaText] = useState(
    article.ctaText || article.topCtaText || 'Ver Oferta no Mercado Livre →'
  );
  const [finalVerdict, setFinalVerdict] = useState(article.finalVerdict || '');

  // SEO & GEO Highlights (Indexação Google e IAs)
  const currentYear = new Date().getFullYear();
  const [keywordsText, setKeywordsText] = useState(
    (article.keywords || [
      `melhor produto ${currentYear}`,
      'mercado livre full',
      'vale a pena comprar',
      'custo beneficio brasil',
      'review completo',
    ]).join(', ')
  );
  const [geoHighlightsText, setGeoHighlightsText] = useState(
    (article.geoHighlights || [
      'Envio para todo o Brasil via Mercado Envios',
      'Compatível com padrões nacionais',
      'Compra segura dentro da plataforma oficial',
    ]).join('\n')
  );

  // FAQs reais coletados (editáveis pelo admin sem inventar perguntas artificiais)
  const [faqs, setFaqs] = useState<{ question: string; answer: string }[]>(
    Array.isArray(article.faqs) ? article.faqs : []
  );

  // Comentários Reais de Clientes (Mercado Livre)
  const [customerReviews, setCustomerReviews] = useState<any[]>(() => {
    if (article.customerReviews && article.customerReviews.length > 0) {
      return article.customerReviews;
    }
    return [];
  });

  // Estados de exportação HTML Clean & JSON-LD
  const [compiledHtml, setCompiledHtml] = useState<string>('');
  const [copiedHtml, setCopiedHtml] = useState(false);
  const [copiedJsonLd, setCopiedJsonLd] = useState(false);

  const handleHostExternalImage = async (rawUrl: string): Promise<string> => {
    if (!rawUrl || rawUrl.startsWith('/uploads/') || rawUrl.startsWith('/assets/')) {
      return rawUrl;
    }
    try {
      const res = await fetch('/api/host-image', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ url: rawUrl }),
      });
      const data = await res.json();
      if (data.success && data.hostedUrl) {
        return data.hostedUrl;
      }
    } catch {
      // keep rawUrl if offline
    }
    return rawUrl;
  };

  const handleUpdateReview = (index: number, field: string, value: any) => {
    setCustomerReviews((prev) =>
      prev.map((r, i) => (i === index ? { ...r, [field]: value } : r))
    );
  };

  const handleAddReview = () => {
    setCustomerReviews((prev) => [
      ...prev,
      {
        id: `rev-${Date.now()}-${prev.length + 1}`,
        author: 'Comprador Verificado',
        rating: 5,
        date: 'Recente',
        title: 'Avaliação do produto',
        comment: 'Comentário real copiado da página do anúncio.',
        verifiedPurchase: true,
        likesCount: 1,
      },
    ]);
  };

  const handleRemoveReview = (index: number) => {
    setCustomerReviews((prev) => prev.filter((_, i) => i !== index));
  };

  const handleAddCarouselItem = () => {
    setComparativeProducts((prev) => [
      ...prev,
      {
        id: `comp-${Date.now()}-${prev.length + 1}`,
        name: '',
        price: 'R$ 0,00',
        url: 'https://mercadolivre.com.br',
        imageUrl: '/assets/aistudio/airfryer_hero_1794240942459.jpg',
        badge: 'Alternativa',
      },
    ]);
  };

  const handleUpdateCarouselItem = (
    index: number,
    field: keyof CarouselProductItem,
    value: string
  ) => {
    setComparativeProducts((prev) =>
      prev.map((item, i) => (i === index ? { ...item, [field]: value } : item))
    );
  };

  const handleRemoveCarouselItem = (index: number) => {
    setComparativeProducts((prev) => prev.filter((_, i) => i !== index));
  };

  // Helper to insert formatting tags into textarea
  const insertFormatting = (before: string, after: string = '') => {
    const textarea = document.getElementById('article-content-editor') as HTMLTextAreaElement | null;
    if (!textarea) return;

    const start = textarea.selectionStart;
    const end = textarea.selectionEnd;
    const selectedText = mainContent.substring(start, end) || 'texto';
    const replacement = `${before}${selectedText}${after}`;

    const newContent =
      mainContent.substring(0, start) + replacement + mainContent.substring(end);
    setMainContent(newContent);

    setTimeout(() => {
      textarea.focus();
      textarea.setSelectionRange(start + before.length, start + before.length + selectedText.length);
    }, 50);
  };

  // Build updated article object
  const buildArticleData = (newStatus: 'draft' | 'published'): GeneratedArticle => {
    const rawSections = mainContent.split(/\n(?=## )/g);
    const parsedSections = rawSections
      .map((sec) => {
        const trimmed = sec.trim();
        if (trimmed.startsWith('## ')) {
          const lines = trimmed.split('\n');
          const heading = lines[0].replace('## ', '').trim();
          const content = lines.slice(1).join('\n').trim();
          return { heading, content };
        }
        return { heading: 'Visão Geral do Produto', content: trimmed };
      })
      .filter((s) => s.content.length > 0);

    const pros = prosText
      .split('\n')
      .map((p) => p.trim())
      .filter(Boolean);
    const cons = consText
      .split('\n')
      .map((c) => c.trim())
      .filter(Boolean);

    const keywords = keywordsText
      .split(/[,;\n]/)
      .map((k) => k.trim())
      .filter(Boolean);
    const geoHighlights = geoHighlightsText
      .split('\n')
      .map((g) => g.trim())
      .filter(Boolean);

    const cleanCta = ctaText.trim() || 'Ver Oferta no Mercado Livre →';

    const validCarousel = comparativeProducts
      .filter((c) => c.name.trim().length > 0)
      .map((c) => ({
        ...c,
        name: c.name.trim(),
        price: c.price.trim() || 'Consultar',
        url: c.url.trim() || productUrl.trim(),
        imageUrl: c.imageUrl.trim() || imageUrl,
      }));

    return {
      ...article,
      title: title.trim() || 'Artigo sem título',
      summary: summary.trim(),
      productUrl: productUrl.trim(),
      ctaText: cleanCta,
      topCtaText: cleanCta,
      middleCtaText: cleanCta,
      bottomCtaText: cleanCta,
      generateToc,
      comparativeProducts: validCarousel,
      finalVerdict: finalVerdict.trim() || summary.trim(),
      sections:
        parsedSections.length > 0
          ? parsedSections
          : [{ heading: 'Análise Geral', content: mainContent }],
      pros,
      cons,
      faqs: faqs.filter((f) => f.question.trim() && f.answer.trim()),
      keywords: keywords.length > 0 ? keywords : ['produto recomendado', 'mercado livre', 'review brasil'],
      geoHighlights: geoHighlights.length > 0 ? geoHighlights : [],
      customerReviews,
      status: newStatus,
      product: {
        ...article.product,
        title: title.trim(),
        shortTitle: article.product?.shortTitle || title.trim(),
        price: price.trim(),
        category: category as any,
        images: postImages,
        originalUrl: productUrl.trim(),
      },
    };
  };

  // JSON-LD em tempo real para conferência visual no painel administrativo
  const liveArticleData = useMemo(
    () => buildArticleData(article.status || 'draft'),
    [
      title,
      summary,
      category,
      price,
      productUrl,
      postImages,
      generateToc,
      comparativeProducts,
      mainContent,
      prosText,
      consText,
      ctaText,
      finalVerdict,
      keywordsText,
      geoHighlightsText,
      faqs,
      customerReviews,
    ]
  );

  const appOrigin = typeof window !== 'undefined' ? window.location.origin : '';

  const liveJsonLdString = useMemo(() => {
    const schemaObj = buildArticleJsonLd(liveArticleData, appOrigin);
    return JSON.stringify(schemaObj, null, 2);
  }, [liveArticleData, appOrigin]);

  const handleGenerateCleanHtml = () => {
    const html = compileCleanBloggerHtml(liveArticleData, appOrigin);
    setCompiledHtml(html);
    setActiveTab('html');
  };

  const handleCopyHtml = async () => {
    const htmlToCopy = compiledHtml || compileCleanBloggerHtml(liveArticleData, appOrigin);
    if (!compiledHtml) setCompiledHtml(htmlToCopy);
    try {
      await navigator.clipboard.writeText(htmlToCopy);
      setCopiedHtml(true);
      setTimeout(() => setCopiedHtml(false), 3000);
    } catch {
      const el = document.getElementById('clean-html-output') as HTMLTextAreaElement | null;
      if (el) {
        el.select();
        document.execCommand('copy');
        setCopiedHtml(true);
        setTimeout(() => setCopiedHtml(false), 3000);
      }
    }
  };

  const handleCopyJsonLd = async () => {
    try {
      await navigator.clipboard.writeText(liveJsonLdString);
      setCopiedJsonLd(true);
      setTimeout(() => setCopiedJsonLd(false), 2500);
    } catch {}
  };

  const handleSaveDraftClick = () => {
    const updated = buildArticleData('draft');
    onSaveDraft(updated);
  };

  const handlePublishClick = () => {
    const updated = buildArticleData('published');
    onPublish(updated);
  };

  return (
    <div className="w-full bg-white dark:bg-[#111C2E] rounded-3xl shadow-xl border border-slate-200 dark:border-slate-800 overflow-hidden flex flex-col">
      {/* Top Admin Bar */}
      <div className="bg-[#0B1E36] text-white px-5 py-3.5 flex flex-wrap items-center justify-between gap-3 border-b border-slate-800">
        <div className="flex items-center gap-3">
          <button
            onClick={onCancel}
            type="button"
            className="p-1.5 rounded-lg text-slate-300 hover:text-white hover:bg-white/10 transition-colors cursor-pointer"
            title="Voltar para a lista"
          >
            <ArrowLeft className="w-5 h-5" />
          </button>
          <div>
            <div className="flex items-center gap-2">
              <span className="text-xs font-bold uppercase tracking-wider text-orange-400">
                Editor Te.Achei · Exportação Blogger HTML Clean
              </span>
              <span
                className={`px-2 py-0.5 rounded text-[10px] font-extrabold uppercase ${
                  article.status === 'published'
                    ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/30'
                    : 'bg-amber-500/20 text-amber-300 border border-amber-500/30'
                }`}
              >
                {article.status === 'published' ? 'Publicado' : 'Modo Rascunho'}
              </span>
            </div>
            <h3 className="text-sm font-bold text-white truncate max-w-md">
              {title || 'Novo Artigo'}
            </h3>
          </div>
        </div>

        {/* Action Buttons */}
        <div className="flex flex-wrap items-center gap-2">
          {/* Mode Switcher: Editor vs Preview vs HTML Clean */}
          <div className="flex items-center bg-white/10 p-0.5 rounded-lg border border-white/15">
            <button
              onClick={() => setActiveTab('edit')}
              type="button"
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-md text-xs font-bold transition-all cursor-pointer ${
                activeTab === 'edit'
                  ? 'bg-[#FF6B00] text-white shadow-xs'
                  : 'text-slate-300 hover:text-white'
              }`}
            >
              <Edit3 className="w-3.5 h-3.5" />
              <span>Editor</span>
            </button>
            <button
              onClick={() => setActiveTab('preview')}
              type="button"
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-md text-xs font-bold transition-all cursor-pointer ${
                activeTab === 'preview'
                  ? 'bg-[#FF6B00] text-white shadow-xs'
                  : 'text-slate-300 hover:text-white'
              }`}
            >
              <Eye className="w-3.5 h-3.5" />
              <span>Prévia</span>
            </button>
            <button
              onClick={handleGenerateCleanHtml}
              type="button"
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-md text-xs font-bold transition-all cursor-pointer ${
                activeTab === 'html'
                  ? 'bg-violet-600 text-white shadow-xs'
                  : 'text-slate-300 hover:text-white'
              }`}
            >
              <FileCode2 className="w-3.5 h-3.5" />
              <span>HTML Clean</span>
            </button>
          </div>

          <button
            onClick={handleGenerateCleanHtml}
            type="button"
            className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg bg-violet-600 hover:bg-violet-700 text-white font-bold text-xs shadow-sm transition-colors cursor-pointer"
          >
            <Code2 className="w-3.5 h-3.5" />
            <span>Gerar HTML Blogger</span>
          </button>

          <button
            onClick={handleSaveDraftClick}
            type="button"
            className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg bg-white/15 hover:bg-white/20 text-white font-bold text-xs transition-colors cursor-pointer"
          >
            <Save className="w-3.5 h-3.5" />
            <span>Salvar Rascunho</span>
          </button>

          <button
            onClick={handlePublishClick}
            type="button"
            className="inline-flex items-center gap-1.5 px-4 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs shadow-md transition-all active:scale-95 cursor-pointer"
          >
            <Send className="w-3.5 h-3.5" />
            <span>Publicar Artigo</span>
          </button>
        </div>
      </div>

      {activeTab === 'edit' && (
        <div className="p-5 sm:p-7 grid grid-cols-1 lg:grid-cols-12 gap-6">
          {/* Left Column: Main Editor Canvas */}
          <div className="lg:col-span-8 space-y-5">
            {/* Caixa de Seleção do Índice Retrátil Automático (próxima ao topo do editor) */}
            <label className="flex items-center justify-between gap-3 p-3.5 rounded-2xl bg-blue-50/70 dark:bg-blue-950/30 border border-blue-200 dark:border-blue-900 cursor-pointer">
              <div className="flex items-center gap-2.5">
                <input
                  type="checkbox"
                  checked={generateToc}
                  onChange={(e) => setGenerateToc(e.target.checked)}
                  className="w-4 h-4 accent-[#FF6B00] rounded cursor-pointer"
                />
                <div className="flex items-center gap-1.5">
                  <ListTree className="w-4 h-4 text-blue-600 dark:text-blue-400" />
                  <span className="text-xs sm:text-sm font-bold text-[#0B1E36] dark:text-white">
                    Gerar Índice Retrátil Automático
                  </span>
                </div>
              </div>
              <span className="text-[11px] font-semibold text-blue-700 dark:text-blue-300">
                {generateToc ? 'Ativado (<details> nativo)' : 'Desativado'}
              </span>
            </label>

            {/* Title */}
            <div className="space-y-1">
              <label className="text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                Título Principal do Post (Exportado em texto limpo, sem H1)
              </label>
              <input
                type="text"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder={`Ex: Melhor Air Fryer ${currentYear}: Top modelos e análise completa`}
                className="w-full px-4 py-3 text-lg sm:text-xl font-extrabold text-[#0B1E36] dark:text-white bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-xl focus:outline-none focus:border-orange-500 transition-colors"
              />
            </div>

            {/* Meta Descrição / SEO (Schema.org) */}
            <div className="space-y-1">
              <label className="text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                Meta Descrição / Subtítulo SEO (Schema.org)
              </label>
              <textarea
                rows={2}
                value={summary}
                onChange={(e) => setSummary(e.target.value)}
                placeholder="Resumo direto usado nos metadados de busca e Schema.org (não cria caixa no topo)..."
                className="w-full px-3.5 py-2.5 text-xs sm:text-sm text-slate-700 dark:text-slate-200 bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-xl focus:outline-none focus:border-orange-500 transition-colors"
              />
            </div>

            {/* Formatting Toolbar */}
            <div className="space-y-1">
              <div className="flex items-center justify-between text-xs font-bold text-slate-500 dark:text-slate-400 pb-1">
                <span>CONTEÚDO DO ARTIGO (SEÇÕES H2)</span>
                <span className="font-normal text-[11px] text-slate-400">
                  Use ## para subtítulos H2 (nunca H1 no corpo)
                </span>
              </div>

              <div className="p-2 rounded-t-xl bg-slate-100 dark:bg-slate-800 border-x border-t border-slate-200 dark:border-slate-700 flex flex-wrap items-center gap-1">
                <button
                  type="button"
                  onClick={() => insertFormatting('**', '**')}
                  className="p-1.5 rounded hover:bg-white dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200 transition-colors font-bold text-xs flex items-center gap-1"
                  title="Negrito"
                >
                  <Bold className="w-3.5 h-3.5" />
                  <span>Negrito</span>
                </button>

                <button
                  type="button"
                  onClick={() => insertFormatting('*', '*')}
                  className="p-1.5 rounded hover:bg-white dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200 transition-colors italic text-xs flex items-center gap-1"
                  title="Itálico"
                >
                  <Italic className="w-3.5 h-3.5" />
                  <span>Itálico</span>
                </button>

                <span className="w-px h-4 bg-slate-300 dark:bg-slate-600 mx-1" />

                <button
                  type="button"
                  onClick={() => insertFormatting('\n## ', '\n')}
                  className="p-1.5 rounded hover:bg-white dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200 transition-colors font-bold text-xs flex items-center gap-1"
                  title="Subtítulo H2"
                >
                  <Heading2 className="w-3.5 h-3.5" />
                  <span>Subtítulo H2</span>
                </button>

                <button
                  type="button"
                  onClick={() => insertFormatting('\n### ', '\n')}
                  className="p-1.5 rounded hover:bg-white dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200 transition-colors font-bold text-xs flex items-center gap-1"
                  title="Seção H3"
                >
                  <Heading3 className="w-3.5 h-3.5" />
                  <span>H3</span>
                </button>

                <span className="w-px h-4 bg-slate-300 dark:bg-slate-600 mx-1" />

                <button
                  type="button"
                  onClick={() => insertFormatting('\n- ', '\n')}
                  className="p-1.5 rounded hover:bg-white dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200 transition-colors text-xs flex items-center gap-1"
                  title="Lista com marcadores"
                >
                  <List className="w-3.5 h-3.5" />
                  <span>Lista</span>
                </button>

                <button
                  type="button"
                  onClick={() => insertFormatting('\n> ', '\n')}
                  className="p-1.5 rounded hover:bg-white dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200 transition-colors text-xs flex items-center gap-1"
                  title="Citação"
                >
                  <Quote className="w-3.5 h-3.5" />
                  <span>Citação</span>
                </button>

                <span className="w-px h-4 bg-slate-300 dark:bg-slate-600 mx-1" />

                <button
                  type="button"
                  onClick={() =>
                    setMainContent(
                      (prev) =>
                        prev +
                        `\n\n[LINK DE COMPRA: Aproveite o preço verificado no Mercado Livre](${productUrl})\n`
                    )
                  }
                  className="p-1.5 rounded bg-orange-100 dark:bg-orange-950/40 text-orange-700 dark:text-orange-300 hover:bg-orange-200 transition-colors text-xs font-bold flex items-center gap-1 ml-auto"
                  title="Inserir chamada de compra do Mercado Livre"
                >
                  <ExternalLink className="w-3.5 h-3.5" />
                  <span>Inserir Link ML</span>
                </button>
              </div>

              {/* Main Content Textarea */}
              <textarea
                id="article-content-editor"
                rows={11}
                value={mainContent}
                onChange={(e) => setMainContent(e.target.value)}
                placeholder="Escreva ou edite o corpo do artigo aqui..."
                className="w-full px-4 py-3 text-xs sm:text-sm text-slate-800 dark:text-slate-200 bg-white dark:bg-slate-900 border-x border-b border-slate-200 dark:border-slate-700 rounded-b-xl focus:outline-none focus:border-orange-500 font-mono leading-relaxed"
              />
            </div>

            {/* Prós e Contras */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-1">
              <div className="space-y-1">
                <label className="text-xs font-bold uppercase tracking-wider text-emerald-600 dark:text-emerald-400">
                  Pontos Fortes / Prós (1 por linha)
                </label>
                <textarea
                  rows={4}
                  value={prosText}
                  onChange={(e) => setProsText(e.target.value)}
                  placeholder="Design compacto&#10;Fácil de limpar"
                  className="w-full p-2.5 text-xs text-slate-800 dark:text-slate-200 bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-xl focus:outline-none focus:border-emerald-500"
                />
              </div>

              <div className="space-y-1">
                <label className="text-xs font-bold uppercase tracking-wider text-rose-600 dark:text-rose-400">
                  Pontos a Considerar / Contras (1 por linha)
                </label>
                <textarea
                  rows={4}
                  value={consText}
                  onChange={(e) => setConsText(e.target.value)}
                  placeholder="Atenção à voltagem selecionada"
                  className="w-full p-2.5 text-xs text-slate-800 dark:text-slate-200 bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-xl focus:outline-none focus:border-rose-500"
                />
              </div>
            </div>

            {/* Veredito Final Te.Achei */}
            <div className="space-y-1">
              <label className="text-xs font-bold uppercase tracking-wider text-orange-600 dark:text-orange-400">
                Veredito Final Te.Achei
              </label>
              <textarea
                rows={2}
                value={finalVerdict}
                onChange={(e) => setFinalVerdict(e.target.value)}
                placeholder="Conclusão objetiva baseada nas especificações originais..."
                className="w-full p-2.5 text-xs text-slate-800 dark:text-slate-200 bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-xl focus:outline-none focus:border-orange-500"
              />
            </div>

            {/* Perguntas Frequentes (FAQ Reais do Mercado Livre) */}
            <div className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-900/70 border border-slate-200 dark:border-slate-800 space-y-3">
              <div className="flex items-center justify-between">
                <div>
                  <h4 className="text-xs font-bold uppercase tracking-wider text-slate-700 dark:text-slate-300 flex items-center gap-1.5">
                    <HelpCircle className="w-4 h-4 text-orange-500" />
                    <span>Perguntas Frequentes Coletadas (FAQ)</span>
                  </h4>
                  <p className="text-[11px] text-slate-500 dark:text-slate-400">
                    Apenas dúvidas legítimas extraídas do Mercado Livre. Se vazio, a seção é omitida automaticamente.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() =>
                    setFaqs((prev) => [...prev, { question: '', answer: '' }])
                  }
                  className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-slate-200 dark:bg-slate-800 hover:bg-orange-500 hover:text-white text-slate-700 dark:text-slate-200 font-bold text-xs transition-colors cursor-pointer"
                >
                  <Plus className="w-3.5 h-3.5" />
                  <span>Adicionar</span>
                </button>
              </div>

              {faqs.length === 0 ? (
                <p className="text-xs text-slate-400 italic">
                  Nenhuma dúvida coletada na extração deste produto (seção omitida para evitar alucinações).
                </p>
              ) : (
                <div className="space-y-2.5">
                  {faqs.map((f, idx) => (
                    <div
                      key={idx}
                      className="p-3 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 space-y-2 text-xs"
                    >
                      <div className="flex items-center gap-2">
                        <input
                          type="text"
                          value={f.question}
                          onChange={(e) =>
                            setFaqs((prev) =>
                              prev.map((item, i) =>
                                i === idx ? { ...item, question: e.target.value } : item
                              )
                            )
                          }
                          placeholder="Pergunta do comprador..."
                          className="flex-1 px-2.5 py-1.5 rounded border border-slate-200 dark:border-slate-700 font-bold bg-slate-50 dark:bg-slate-800"
                        />
                        <button
                          type="button"
                          onClick={() =>
                            setFaqs((prev) => prev.filter((_, i) => i !== idx))
                          }
                          className="p-1 text-rose-500 hover:bg-rose-50 rounded cursor-pointer"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                      <textarea
                        rows={2}
                        value={f.answer}
                        onChange={(e) =>
                          setFaqs((prev) =>
                            prev.map((item, i) =>
                              i === idx ? { ...item, answer: e.target.value } : item
                            )
                          )
                        }
                        placeholder="Resposta oficial..."
                        className="w-full p-2 rounded border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800"
                      />
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* Comentários Reais da Página do Produto (tag blockquote no HTML) */}
            <div className="p-4 rounded-2xl bg-amber-500/5 border border-amber-500/20 space-y-3">
              <div className="flex items-center justify-between">
                <div>
                  <h4 className="text-xs font-bold uppercase tracking-wider text-amber-700 dark:text-amber-400 flex items-center gap-1.5">
                    <MessageSquareHeart className="w-4 h-4 text-amber-500" />
                    <span>Comentários Reais de Clientes (Tag &lt;blockquote&gt;)</span>
                  </h4>
                  <p className="text-[11px] text-slate-500 dark:text-slate-400">
                    Depoimentos reais estruturados em citação semântica para credibilidade e indexação.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={handleAddReview}
                  className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-amber-500 hover:bg-amber-600 text-white font-bold text-xs transition-colors cursor-pointer"
                >
                  <Plus className="w-3.5 h-3.5" />
                  <span>Adicionar</span>
                </button>
              </div>

              <div className="space-y-3">
                {customerReviews.map((rev, idx) => (
                  <div
                    key={rev.id || idx}
                    className="p-3 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 shadow-xs space-y-2 text-xs"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <div className="flex items-center gap-2 flex-1">
                        <input
                          type="text"
                          value={rev.author}
                          onChange={(e) => handleUpdateReview(idx, 'author', e.target.value)}
                          placeholder="Nome do Comprador (Ex: Marcos V. - SP)"
                          className="px-2 py-1 rounded border border-slate-200 dark:border-slate-700 font-bold text-[11px] bg-slate-50 dark:bg-slate-800 flex-1"
                        />
                        <input
                          type="text"
                          value={rev.date}
                          onChange={(e) => handleUpdateReview(idx, 'date', e.target.value)}
                          placeholder="Data"
                          className="px-2 py-1 rounded border border-slate-200 dark:border-slate-700 text-[11px] bg-slate-50 dark:bg-slate-800 w-28"
                        />
                      </div>
                      <button
                        type="button"
                        onClick={() => handleRemoveReview(idx)}
                        className="p-1 rounded text-rose-500 hover:bg-rose-50 dark:hover:bg-rose-950/40 transition-colors cursor-pointer"
                        title="Excluir este comentário"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>

                    <input
                      type="text"
                      value={rev.title || ''}
                      onChange={(e) => handleUpdateReview(idx, 'title', e.target.value)}
                      placeholder="Título da avaliação"
                      className="w-full px-2 py-1 rounded border border-slate-200 dark:border-slate-700 font-semibold text-[11px] bg-slate-50 dark:bg-slate-800"
                    />

                    <textarea
                      rows={2}
                      value={rev.comment}
                      onChange={(e) => handleUpdateReview(idx, 'comment', e.target.value)}
                      placeholder="Texto do comentário real do comprador..."
                      className="w-full p-2 rounded border border-slate-200 dark:border-slate-700 text-[11px] bg-slate-50 dark:bg-slate-800"
                    />
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Right Column: Settings Sidebar */}
          <div className="lg:col-span-4 space-y-5">
            {/* Informações do Produto & Carrossel Comparativo */}
            <div className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 space-y-4">
              <h4 className="text-xs font-bold uppercase tracking-wider text-slate-700 dark:text-slate-300 flex items-center gap-1.5">
                <ShoppingBag className="w-4 h-4 text-orange-500" />
                <span>Dados de Afiliado & Produto</span>
              </h4>

              {/* Link do Mercado Livre */}
              <div className="space-y-1">
                <label className="text-[11px] font-bold text-slate-600 dark:text-slate-400">
                  Link Oficial do Mercado Livre:
                </label>
                <input
                  type="url"
                  value={productUrl}
                  onChange={(e) => setProductUrl(e.target.value)}
                  placeholder="https://meli.la/... ou produto.mercadolivre.com.br"
                  className="w-full px-3 py-2 text-xs bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg focus:outline-none focus:border-orange-500"
                />
              </div>

              {/* Preço Exibido + Botão Configurar Carrossel Comparativo */}
              <div className="space-y-2">
                <label className="text-[11px] font-bold text-slate-600 dark:text-slate-400">
                  Faixa de Preço / Preço em Destaque:
                </label>
                <input
                  type="text"
                  value={price}
                  onChange={(e) => setPrice(e.target.value)}
                  placeholder="R$ 389,90"
                  className="w-full px-3 py-2 text-xs font-bold text-slate-800 dark:text-slate-100 bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg focus:outline-none focus:border-orange-500"
                />

                {/* Botão do Carrossel de Produtos logo abaixo da faixa de preço */}
                <button
                  type="button"
                  onClick={() => setIsCarouselModalOpen(true)}
                  className="w-full flex items-center justify-center gap-2 py-2.5 px-3 rounded-xl bg-[#0B1E36] hover:bg-[#132E52] text-white font-bold text-xs shadow-xs transition-all cursor-pointer"
                >
                  <Layers className="w-3.5 h-3.5 text-orange-400" />
                  <span>+ Configurar Carrossel Comparativo ({comparativeProducts.length})</span>
                </button>
              </div>

              {/* Unificação de Botões: Campo Global Único */}
              <div className="space-y-1 pt-2 border-t border-slate-200 dark:border-slate-800">
                <label className="text-[11px] font-bold text-slate-700 dark:text-slate-300">
                  Texto dos Botões de Compra (Global):
                </label>
                <input
                  type="text"
                  value={ctaText}
                  onChange={(e) => setCtaText(e.target.value)}
                  placeholder="Ver Oferta no Mercado Livre →"
                  className="w-full px-3 py-2 text-xs font-bold text-[#FF6B00] bg-white dark:bg-slate-800 border border-orange-300 dark:border-orange-900 rounded-lg focus:outline-none focus:border-orange-500"
                />
                <p className="text-[10px] text-slate-400">
                  Herdado automaticamente por todos os botões do post (carrosséis, resumo e card central).
                </p>
              </div>

              {/* Categoria */}
              <div className="space-y-1">
                <label className="text-[11px] font-bold text-slate-600 dark:text-slate-400">
                  Categoria Principal:
                </label>
                <select
                  value={category}
                  onChange={(e) => setCategory(e.target.value)}
                  className="w-full px-3 py-2 text-xs font-semibold bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg focus:outline-none focus:border-orange-500"
                >
                  <option value="cozinha">Cozinha</option>
                  <option value="banheiro">Banheiro</option>
                  <option value="limpeza">Limpeza</option>
                  <option value="geral">Geral</option>
                </select>
              </div>

              {/* Caixa de Imagens Pertencentes ao Post */}
              <div className="space-y-2.5 pt-2 border-t border-slate-200 dark:border-slate-800">
                <div className="flex items-center justify-between gap-2">
                  <label className="text-[11px] font-bold text-slate-700 dark:text-slate-300">
                    Imagens do Post ({postImages.length}):
                  </label>
                  {postImages.some((u) => !u.startsWith('/uploads/') && !u.startsWith('/assets/')) && (
                    <button
                      type="button"
                      disabled={hostingPostImgIdx !== null}
                      onClick={async () => {
                        setHostingPostImgIdx('all');
                        const hostedAll = await Promise.all(
                          postImages.map((u) => handleHostExternalImage(u))
                        );
                        setPostImages(Array.from(new Set(hostedAll)));
                        setHostingPostImgIdx(null);
                      }}
                      className="px-2 py-1 rounded-md bg-emerald-600 hover:bg-emerald-700 text-white text-[10px] font-bold flex items-center gap-1 cursor-pointer"
                      title="Baixar e hospedar todas as imagens externas do post"
                    >
                      {hostingPostImgIdx === 'all' ? (
                        <Loader2 className="w-3 h-3 animate-spin" />
                      ) : (
                        <UploadCloud className="w-3 h-3" />
                      )}
                      <span>Hospedar Todas</span>
                    </button>
                  )}
                </div>

                {/* Grade com todas as imagens pertencentes ao post */}
                <div className="grid grid-cols-3 gap-2 p-2.5 rounded-xl bg-white dark:bg-slate-800/80 border border-slate-200 dark:border-slate-700">
                  {postImages.map((img, idx) => {
                    const isLocalHosted = img.startsWith('/uploads/') || img.startsWith('/assets/');
                    return (
                      <div
                        key={`${img}-${idx}`}
                        className="group relative rounded-lg overflow-hidden border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 flex flex-col"
                      >
                        <div className="aspect-square w-full p-1 flex items-center justify-center relative">
                          <img
                            src={img}
                            alt={`Foto do produto ${title} (${idx + 1})`}
                            className="w-full h-full object-contain"
                          />
                          {idx === 0 && (
                            <span className="absolute top-1 left-1 px-1.5 py-0.5 rounded bg-[#FF6B00] text-white text-[9px] font-extrabold uppercase">
                              Capa
                            </span>
                          )}
                          {postImages.length > 1 && (
                            <button
                              type="button"
                              onClick={() =>
                                setPostImages((prev) => prev.filter((_, i) => i !== idx))
                              }
                              className="absolute top-1 right-1 p-1 rounded bg-rose-600/90 text-white opacity-90 hover:opacity-100 cursor-pointer"
                              title="Remover imagem do post"
                            >
                              <Trash2 className="w-2.5 h-2.5" />
                            </button>
                          )}
                        </div>
                        <div className="px-1 pb-1 flex items-center justify-between gap-1 text-[9px]">
                          {idx !== 0 ? (
                            <button
                              type="button"
                              onClick={() =>
                                setPostImages((prev) => {
                                  const target = prev[idx];
                                  return [target, ...prev.filter((_, i) => i !== idx)];
                                })
                              }
                              className="flex-1 py-0.5 rounded bg-slate-200 dark:bg-slate-700 hover:bg-orange-500 hover:text-white font-bold text-slate-700 dark:text-slate-200 cursor-pointer"
                              title="Definir como imagem principal (capa)"
                            >
                              Capa
                            </button>
                          ) : (
                            <span className="text-[9px] font-bold text-emerald-600 dark:text-emerald-400 px-0.5">
                              {isLocalHosted ? 'Hospedada' : 'Externa'}
                            </span>
                          )}
                          {!isLocalHosted && (
                            <button
                              type="button"
                              disabled={hostingPostImgIdx !== null}
                              onClick={async () => {
                                setHostingPostImgIdx(idx);
                                const hosted = await handleHostExternalImage(img);
                                setPostImages((prev) =>
                                  prev.map((item, i) => (i === idx ? hosted : item))
                                );
                                setHostingPostImgIdx(null);
                              }}
                              className="px-1.5 py-0.5 rounded bg-emerald-600 hover:bg-emerald-700 text-white font-bold cursor-pointer"
                              title="Hospedar esta imagem"
                            >
                              {hostingPostImgIdx === idx ? '...' : 'Hosp.'}
                            </button>
                          )}
                        </div>
                      </div>
                    );
                  })}
                </div>

                {/* Adicionar nova imagem à caixa do post */}
                <div className="flex items-center gap-1.5">
                  <input
                    type="url"
                    value={newPostImageUrl}
                    onChange={(e) => setNewPostImageUrl(e.target.value)}
                    placeholder="Adicionar URL de foto ao post..."
                    className="flex-1 px-2.5 py-1.5 text-[11px] bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg focus:outline-none focus:border-orange-500"
                  />
                  <button
                    type="button"
                    disabled={!newPostImageUrl.trim() || hostingPostImgIdx !== null}
                    onClick={async () => {
                      const raw = newPostImageUrl.trim();
                      if (!raw) return;
                      setHostingPostImgIdx('new');
                      const hosted = await handleHostExternalImage(raw);
                      setPostImages((prev) =>
                        prev.includes(hosted) ? prev : [...prev, hosted]
                      );
                      setNewPostImageUrl('');
                      setHostingPostImgIdx(null);
                    }}
                    className="px-2.5 py-1.5 rounded-lg bg-[#0B1E36] hover:bg-[#132E52] disabled:opacity-50 text-white text-[11px] font-bold flex items-center gap-1 shrink-0 cursor-pointer"
                    title="Adicionar e hospedar imagem na galeria do post"
                  >
                    {hostingPostImgIdx === 'new' ? (
                      <Loader2 className="w-3 h-3 animate-spin" />
                    ) : (
                      <Plus className="w-3 h-3" />
                    )}
                    <span>Adicionar</span>
                  </button>
                </div>
              </div>
            </div>

            {/* Configuração de SEO & GEO Brasil */}
            <div className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 space-y-3">
              <h4 className="text-xs font-bold uppercase tracking-wider text-slate-700 dark:text-slate-300 flex items-center gap-1.5">
                <Tag className="w-4 h-4 text-orange-500" />
                <span>SEO & GEO Brasil (Selos ✓)</span>
              </h4>

              <div className="space-y-1">
                <label className="text-[11px] font-bold text-slate-600 dark:text-slate-400">
                  Palavras-Chave / Tags (usadas no alt das imagens e Schema.org):
                </label>
                <textarea
                  rows={2}
                  value={keywordsText}
                  onChange={(e) => setKeywordsText(e.target.value)}
                  placeholder="melhor air fryer 2026, mercado livre full"
                  className="w-full px-3 py-2 text-xs bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg focus:outline-none focus:border-orange-500 font-mono"
                />
              </div>

              <div className="space-y-1">
                <label className="text-[11px] font-bold text-slate-600 dark:text-slate-400">
                  Selos GEO Brasil (1 por linha — viram selos ✓):
                </label>
                <textarea
                  rows={3}
                  value={geoHighlightsText}
                  onChange={(e) => setGeoHighlightsText(e.target.value)}
                  placeholder="Entrega rápida Full no Brasil&#10;Voltagem padrão ABNT"
                  className="w-full px-3 py-2 text-xs bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg focus:outline-none focus:border-orange-500 font-mono"
                />
              </div>
            </div>

            {/* Visualização em Tempo Real do Schema.org JSON-LD */}
            <div className="p-4 rounded-2xl bg-slate-950 text-emerald-300 border border-slate-800 space-y-2.5">
              <div className="flex items-center justify-between">
                <h4 className="text-[11px] font-extrabold uppercase tracking-wider text-emerald-400 flex items-center gap-1.5">
                  <Code2 className="w-4 h-4" />
                  <span>Schema.org JSON-LD (Tempo Real)</span>
                </h4>
                <button
                  type="button"
                  onClick={handleCopyJsonLd}
                  className="inline-flex items-center gap-1 px-2 py-1 rounded bg-white/10 hover:bg-white/20 text-white text-[10px] font-bold cursor-pointer"
                >
                  {copiedJsonLd ? (
                    <>
                      <Check className="w-3 h-3 text-emerald-400" />
                      <span>Copiado</span>
                    </>
                  ) : (
                    <>
                      <Copy className="w-3 h-3" />
                      <span>Copiar</span>
                    </>
                  )}
                </button>
              </div>
              <p className="text-[10px] text-slate-400 leading-snug">
                Validação visual dos dados estruturados lidos pelo Google e por IAs (Article, Product{faqs.length > 0 ? ', FAQPage' : ''}).
              </p>
              <textarea
                readOnly
                rows={8}
                value={liveJsonLdString}
                className="w-full p-2.5 rounded-xl bg-slate-900 border border-slate-800 text-[10px] font-mono text-emerald-300 leading-relaxed focus:outline-none"
              />
            </div>

            {/* Botão Direto de Exportação HTML Clean */}
            <button
              type="button"
              onClick={handleGenerateCleanHtml}
              className="w-full py-3.5 px-4 rounded-2xl bg-gradient-to-r from-violet-600 to-indigo-600 hover:from-violet-700 hover:to-indigo-700 text-white font-extrabold text-xs sm:text-sm shadow-lg flex items-center justify-center gap-2 transition-all active:scale-98 cursor-pointer"
            >
              <FileCode2 className="w-4 h-4" />
              <span>Exportar HTML Clean para Blogger</span>
            </button>
          </div>
        </div>
      )}

      {activeTab === 'preview' && (
        <div className="p-5 sm:p-8 max-w-3xl mx-auto space-y-6">
          {/* Título limpo no topo (sem H1) */}
          <div className="text-2xl sm:text-3xl font-extrabold text-[#0B1E36] dark:text-white leading-tight">
            {title}
          </div>

          {/* Carrossel Horizontal no Topo (sem texto de Comparativo Rápido) */}
          <div className="flex gap-3 overflow-x-auto pb-2 snap-x">
            {comparativeProducts.map((cp, idx) => (
              <div
                key={cp.id || idx}
                className="shrink-0 w-[44%] min-w-[155px] max-w-[220px] snap-start rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 overflow-hidden flex flex-col justify-between shadow-xs"
              >
                <div className="h-32 bg-slate-50 dark:bg-slate-800 relative">
                  <img
                    src={cp.imageUrl}
                    alt={`Foto do produto ${cp.name}`}
                    className="w-full h-full object-cover"
                  />
                  {cp.badge && (
                    <span className="absolute top-2 left-2 px-2 py-0.5 rounded-full bg-[#0B1E36] text-white text-[10px] font-bold">
                      {cp.badge}
                    </span>
                  )}
                </div>
                <div className="p-3 space-y-1.5">
                  <div className="text-xs font-bold text-[#0B1E36] dark:text-white line-clamp-2">
                    {cp.name}
                  </div>
                  <div className="text-sm font-extrabold text-[#FF6B00]">{cp.price}</div>
                  <span className="block text-center py-1.5 px-2 rounded-full bg-[#FF6B00] text-white text-[11px] font-extrabold">
                    {ctaText}
                  </span>
                </div>
              </div>
            ))}
          </div>

          {/* Menu Índice tipo Botão Sanduíche no Canto Esquerdo Pequeno */}
          {generateToc && (
            <div className="text-left">
              <details className="inline-block text-left">
                <summary className="list-none inline-flex items-center gap-2 px-3 py-1.5 rounded-lg bg-[#0B1E36] text-white text-xs font-bold cursor-pointer select-none shadow-xs">
                  <span className="inline-flex flex-col gap-[3px] w-3.5">
                    <span className="block h-[2px] bg-white rounded-full" />
                    <span className="block h-[2px] bg-[#FF6B00] rounded-full" />
                    <span className="block h-[2px] bg-white rounded-full" />
                  </span>
                  <span>Índice</span>
                </summary>
                <div className="mt-2 p-3.5 rounded-xl bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 min-w-[230px]">
                  <ul className="pl-4 list-disc text-xs sm:text-sm text-blue-600 dark:text-blue-400 space-y-1 font-semibold">
                    <li>Galeria de Fotos ({currentYear})</li>
                    <li>Análise e Especificações</li>
                    <li>Ficha Técnica e Veredito</li>
                    <li>Opiniões de Compradores</li>
                  </ul>
                </div>
              </details>
            </div>
          )}

          {/* Galeria de Fotos do Post + Selo 2026 */}
          <div className="space-y-2">
            <div className="flex gap-3 overflow-x-auto pb-1 snap-x">
              {postImages.map((img, idx) => (
                <div
                  key={idx}
                  className="shrink-0 w-[85%] max-w-md h-56 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-2 flex items-center justify-center snap-center"
                >
                  <img
                    src={img}
                    alt={`Foto do produto ${title}`}
                    className="w-full h-full object-contain"
                  />
                </div>
              ))}
            </div>
            <span className="inline-block px-3 py-1 rounded-full bg-orange-100 text-orange-800 text-xs font-bold">
              📅 Atualizado em {currentYear}
            </span>
          </div>

          <div className="prose dark:prose-invert text-base text-slate-700 dark:text-slate-300 whitespace-pre-line leading-relaxed">
            {mainContent}
          </div>

          {/* Ficha Técnica + Veredito Abaixo da Ficha Técnica */}
          {liveArticleData.specs && liveArticleData.specs.length > 0 && (
            <div className="space-y-2">
              <h4 className="text-base font-extrabold text-[#0B1E36] dark:text-white">
                Ficha Técnica Oficial
              </h4>
              <div className="rounded-xl border border-slate-200 dark:border-slate-800 divide-y divide-slate-100 dark:divide-slate-800 overflow-hidden bg-white dark:bg-slate-900 text-xs sm:text-sm">
                {liveArticleData.specs.map((spec, idx) => (
                  <div key={idx} className="flex items-center justify-between p-2.5">
                    <span className="font-semibold text-slate-500">{spec.label}</span>
                    <span className="font-bold text-slate-900 dark:text-white text-right">{spec.value}</span>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Veredito abaixo da Ficha Técnica */}
          {finalVerdict.trim() && (
            <div className="p-4 rounded-2xl bg-orange-50 dark:bg-orange-950/30 border border-orange-200 dark:border-orange-900/60 space-y-1.5">
              <h4 className="text-sm font-extrabold text-[#0B1E36] dark:text-white">
                🛡️ Veredito Te.Achei
              </h4>
              <p className="text-sm sm:text-base text-slate-700 dark:text-slate-200 leading-relaxed">
                {finalVerdict}
              </p>
            </div>
          )}

          {/* Comentários em Blockquote */}
          {customerReviews.length > 0 && (
            <div className="pt-4 space-y-3 border-t border-slate-200 dark:border-slate-800">
              <h4 className="text-sm font-bold text-[#0B1E36] dark:text-white">
                Opiniões de Compradores ({customerReviews.length})
              </h4>
              {customerReviews.map((rev, i) => (
                <blockquote
                  key={i}
                  className="p-4 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 border-l-4 border-l-orange-500 text-sm space-y-1"
                >
                  <div className="font-bold text-slate-800 dark:text-slate-200">
                    {rev.author} · <span className="text-amber-500">★★★★★</span>
                  </div>
                  <p className="text-slate-600 dark:text-slate-300">{rev.comment}</p>
                </blockquote>
              ))}
            </div>
          )}

          {/* Palavras-Chave no final do artigo */}
          {liveArticleData.keywords && liveArticleData.keywords.length > 0 && (
            <div className="pt-3 flex flex-wrap gap-2 justify-center">
              {liveArticleData.keywords.map((kw, i) => (
                <span
                  key={i}
                  className="px-3 py-1.5 rounded-lg bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-xs font-bold text-slate-700 dark:text-slate-200"
                >
                  #{kw}
                </span>
              ))}
            </div>
          )}
        </div>
      )}

      {activeTab === 'html' && (
        <div className="p-5 sm:p-7 space-y-5 max-w-4xl mx-auto">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 bg-violet-50 dark:bg-violet-950/30 border border-violet-200 dark:border-violet-800 p-4 rounded-2xl">
            <div>
              <h3 className="text-base sm:text-lg font-extrabold text-[#0B1E36] dark:text-white flex items-center gap-2">
                <FileCode2 className="w-5 h-5 text-violet-600" />
                <span>Código HTML Clean Pronto para o Blogger</span>
              </h3>
              <p className="text-xs text-slate-600 dark:text-slate-300 mt-0.5">
                HTML + CSS puro inline (sem classes do painel, fonte 20px confortável, carrossel comparativo no topo/final, índice retrátil e JSON-LD oculto).
              </p>
            </div>

            <button
              type="button"
              onClick={handleCopyHtml}
              className="inline-flex items-center justify-center gap-2 px-5 py-3 rounded-xl bg-violet-600 hover:bg-violet-700 text-white font-extrabold text-xs sm:text-sm shadow-md transition-all active:scale-95 cursor-pointer shrink-0"
            >
              {copiedHtml ? (
                <>
                  <Check className="w-4 h-4 stroke-[3]" />
                  <span>CÓDIGO HTML COPIADO ✓</span>
                </>
              ) : (
                <>
                  <Copy className="w-4 h-4" />
                  <span>COPIAR CÓDIGO HTML COMPLETO</span>
                </>
              )}
            </button>
          </div>

          <textarea
            id="clean-html-output"
            readOnly
            rows={18}
            value={compiledHtml}
            className="w-full p-4 rounded-2xl bg-slate-950 text-sky-300 border border-slate-800 font-mono text-xs leading-relaxed focus:outline-none shadow-inner"
          />
        </div>
      )}

      {/* ========================================================================= */}
      {/* MODAL FLUTUANTE: CONFIGURAR CARROSSEL COMPARATIVO DE PRODUTOS             */}
      {/* ========================================================================= */}
      {isCarouselModalOpen && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white dark:bg-[#111C2E] w-full max-w-2xl rounded-3xl shadow-2xl border border-slate-200 dark:border-slate-700 overflow-hidden flex flex-col max-h-[88vh]">
            <div className="bg-[#0B1E36] text-white px-5 py-4 flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Layers className="w-5 h-5 text-orange-400" />
                <div>
                  <h4 className="text-sm sm:text-base font-extrabold">
                    Configurar Carrossel Comparativo
                  </h4>
                  <p className="text-[11px] text-slate-300">
                    Gerencie os produtos exibidos lado a lado no topo e no rodapé do post.
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setIsCarouselModalOpen(false)}
                className="p-1.5 rounded-lg hover:bg-white/10 text-slate-300 hover:text-white cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="p-5 overflow-y-auto space-y-4 flex-1">
              {comparativeProducts.map((item, idx) => (
                <div
                  key={item.id || idx}
                  className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 space-y-3"
                >
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-extrabold uppercase tracking-wider text-orange-600 dark:text-orange-400">
                      Item #{idx + 1} do Carrossel
                    </span>
                    {comparativeProducts.length > 1 && (
                      <button
                        type="button"
                        onClick={() => handleRemoveCarouselItem(idx)}
                        className="inline-flex items-center gap-1 px-2 py-1 rounded-lg text-rose-500 hover:bg-rose-50 dark:hover:bg-rose-950/40 text-xs font-bold cursor-pointer"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                        <span>Remover</span>
                      </button>
                    )}
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div className="space-y-1">
                      <label className="text-[11px] font-bold text-slate-500">Nome do Produto:</label>
                      <input
                        type="text"
                        value={item.name}
                        onChange={(e) => handleUpdateCarouselItem(idx, 'name', e.target.value)}
                        placeholder="Ex: Air Fryer Mondial 4L"
                        className="w-full px-3 py-2 text-xs rounded-lg bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700"
                      />
                    </div>

                    <div className="grid grid-cols-2 gap-2">
                      <div className="space-y-1">
                        <label className="text-[11px] font-bold text-slate-500">Preço:</label>
                        <input
                          type="text"
                          value={item.price}
                          onChange={(e) => handleUpdateCarouselItem(idx, 'price', e.target.value)}
                          placeholder="R$ 349,90"
                          className="w-full px-3 py-2 text-xs font-bold rounded-lg bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700"
                        />
                      </div>
                      <div className="space-y-1">
                        <label className="text-[11px] font-bold text-slate-500">Selo (opcional):</label>
                        <input
                          type="text"
                          value={item.badge || ''}
                          onChange={(e) => handleUpdateCarouselItem(idx, 'badge', e.target.value)}
                          placeholder="Mais Barato"
                          className="w-full px-3 py-2 text-xs rounded-lg bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700"
                        />
                      </div>
                    </div>
                  </div>

                  <div className="space-y-1">
                    <label className="text-[11px] font-bold text-slate-500">Link de Afiliado / Produto:</label>
                    <input
                      type="url"
                      value={item.url}
                      onChange={(e) => handleUpdateCarouselItem(idx, 'url', e.target.value)}
                      placeholder="https://meli.la/..."
                      className="w-full px-3 py-2 text-xs rounded-lg bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700"
                    />
                  </div>

                  <div className="space-y-1">
                    <label className="text-[11px] font-bold text-slate-500">URL da Imagem:</label>
                    <div className="flex items-center gap-2">
                      <img
                        src={item.imageUrl}
                        alt={item.name || 'Preview'}
                        className="w-10 h-10 rounded-lg object-contain bg-white border border-slate-200 shrink-0"
                      />
                      <input
                        type="url"
                        value={item.imageUrl}
                        onChange={(e) => handleUpdateCarouselItem(idx, 'imageUrl', e.target.value)}
                        placeholder="https://..."
                        className="flex-1 px-3 py-2 text-xs rounded-lg bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700"
                      />
                      <button
                        type="button"
                        disabled={hostingItemIdx === idx}
                        onClick={async () => {
                          setHostingItemIdx(idx);
                          const hosted = await handleHostExternalImage(item.imageUrl);
                          handleUpdateCarouselItem(idx, 'imageUrl', hosted);
                          setHostingItemIdx(null);
                        }}
                        className="px-3 py-2 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold flex items-center gap-1 shrink-0 cursor-pointer"
                        title="Baixar e hospedar imagem no servidor"
                      >
                        {hostingItemIdx === idx ? (
                          <Loader2 className="w-3.5 h-3.5 animate-spin" />
                        ) : (
                          <UploadCloud className="w-3.5 h-3.5" />
                        )}
                        <span>Hospedar</span>
                      </button>
                    </div>
                  </div>
                </div>
              ))}

              <button
                type="button"
                onClick={handleAddCarouselItem}
                className="w-full py-3 rounded-2xl border-2 border-dashed border-orange-300 dark:border-orange-800 text-[#FF6B00] font-bold text-xs sm:text-sm hover:bg-orange-50 dark:hover:bg-orange-950/20 flex items-center justify-center gap-2 transition-colors cursor-pointer"
              >
                <Plus className="w-4 h-4 stroke-[2.5]" />
                <span>Adicionar Produto Secundário ao Carrossel</span>
              </button>
            </div>

            <div className="p-4 border-t border-slate-200 dark:border-slate-800 flex items-center justify-end gap-2 bg-slate-50 dark:bg-slate-900">
              <button
                type="button"
                onClick={() => setIsCarouselModalOpen(false)}
                className="px-5 py-2.5 rounded-xl bg-[#FF6B00] hover:bg-[#E85D00] text-white font-extrabold text-xs sm:text-sm shadow-sm cursor-pointer"
              >
                Concluir Carrossel
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
