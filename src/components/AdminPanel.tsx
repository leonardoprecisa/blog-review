import React, { useState, useEffect } from 'react';
import {
  PlusCircle,
  Plus,
  FileText,
  FolderTree,
  Settings,
  Search,
  Sparkles,
  Layers,
  Trash2,
  Check,
  Send,
  Loader2,
  ArrowLeft,
  Edit3,
  Terminal,
  BookmarkCheck,
  X,
  Star,
  ExternalLink,
  RotateCcw,
  Save,
  CheckCircle2,
  BarChart2,
  Eye,
  Users,
  Clock,
  Smartphone,
  Monitor,
  Globe,
  TrendingUp,
  RefreshCw,
  ClipboardPaste,
  Archive,
  Wand2,
  FileCode2,
  HelpCircle,
  ShieldCheck,
} from 'lucide-react';
import { ScrapedProduct, GeneratedArticle, ReviewItem, AnalyticsData } from '../types';
import { ArticleEditor } from './ArticleEditor';

interface AdminPanelProps {
  onBackToSite: () => void;
  onPublishArticle: (article: GeneratedArticle) => void;
  onUnpublishArticle?: (articleId: string) => void;
  onDeletePublishedArticle?: (articleId: string) => void;
  publishedArticles: ReviewItem[];
}

const ZERO_HALLUCINATION_RULE = `REGRA INVIOLÁVEL CONTRA ALUCINAÇÕES: Não invente, não altere e não adicione dados técnicos ou especificações que não constem explicitamente nas informações originais fornecidas pelo Mercado Livre. Se um dado não foi encontrado, omita a seção correspondente em vez de alucinar.`;

const CURRENT_YEAR = new Date().getFullYear();

const DEFAULT_PROMPTS = {
  review: `Você é o principal redator e especialista em testes de produtos do portal "Te Achei" (teachei.com.br).
Gere um Review Completo, aprofundado e altamente persuasivo para o produto:
Título: "{titulo}"
Categoria: "{categoria}"
Preço: "{preco}"
Avaliação: {avaliacao}
Link Oficial: "{link}"
Descrição: "{descricao}"

${ZERO_HALLUCINATION_RULE}

Diretrizes Obrigatórias (${CURRENT_YEAR}):
1. SEO Avançado: Título com alto CTR (sem tag H1 no corpo), meta description de até 155 caracteres para snippets do Google, palavras-chave semânticas e Schema.org JSON-LD.
2. GEO Brasil: Foco exclusivo no consumidor brasileiro, utilizando somente informações logísticas/técnicas comprovadas nos dados coletados (omita voltagem ou itens não informados).
3. Estrutura Editorial: Subtítulos claros em H2 e parágrafos objetivos com leitura confortável para mobile.
4. Ficha Técnica e FAQ Integrado: Liste apenas especificações presentes no anúncio original e padronize apenas as perguntas reais coletadas do Mercado Livre (se não houver perguntas, retorne FAQ vazio).`,

  comparison: `Você é o especialista sênior em análises comparativas do portal "Te Achei".
Gere uma Análise Comparativa Completa para o produto:
Título: "{titulo}"
Categoria: "{categoria}"
Preço: "{preco}"
Avaliação: {avaliacao}
Link Oficial: "{link}"
Descrição: "{descricao}"

${ZERO_HALLUCINATION_RULE}

Diretrizes Obrigatórias (${CURRENT_YEAR}):
1. Analise os diferenciais reais deste produto para o perfil de comprador brasileiro, sem inventar dados técnicos ausentes.
2. Destaque pontos fortes, pontos a considerar e onde o produto entrega melhor custo-benefício com base nos dados reais.
3. Otimização SEO e GEO Brasil com subtítulos H2 e termos de alta intenção de compra.
4. Ficha técnica fiel ao anúncio original e FAQ apenas com dúvidas reais extraídas do Mercado Livre.`,

  article: `Você é o editor-chefe do portal "Te Achei" especializado em guias de compra e artigos educativos.
Gere um Guia Completo e Artigo Aprofundado sobre o produto:
Título: "{titulo}"
Categoria: "{categoria}"
Preço: "{preco}"
Avaliação: {avaliacao}
Link Oficial: "{link}"
Descrição: "{descricao}"

${ZERO_HALLUCINATION_RULE}

Diretrizes Obrigatórias (${CURRENT_YEAR}):
1. Explique para quem é indicado, cuidados práticos e critérios reais de compra baseando-se exclusivamente nos dados extraídos.
2. SEO de alto impacto com palavras-chave de intenção de compra e subtítulos H2 (nunca usar H1).
3. GEO Brasil: destaque somente benefícios e condições confirmadas nos dados originais.
4. Ficha técnica fiel aos dados do Mercado Livre e FAQ exclusivamente com perguntas reais dos compradores (omita se não houver).`
};

export type AdminTab = 'search-products' | 'generator' | 'my-articles' | 'prompts' | 'visits' | 'settings';

export const AdminPanel: React.FC<AdminPanelProps> = ({
  onBackToSite,
  onPublishArticle,
  onUnpublishArticle,
  onDeletePublishedArticle,
  publishedArticles,
}) => {
  // Nova organização do menu solicitada pelo usuário:
  // 1. Buscar Produtos (aqui dentro pode ficar os Produtos Salvos)
  // 2. Gerador Artigos
  // 3. Meus Artigos
  // 4. Prompts
  // 5. Visitas no Site
  // 6. Configurações
  const [activeTab, setActiveTab] = useState<AdminTab>('search-products');
  
  // Produto selecionado para o Gerador de Artigos
  const [selectedProductForGen, setSelectedProductForGen] = useState<ScrapedProduct | null>(null);
  const [isJustSaved, setIsJustSaved] = useState(false);

  // Analytics State ("Visitas no Site")
  const [analyticsPeriod, setAnalyticsPeriod] = useState<'today' | '7d' | '30d'>('7d');
  const [analyticsData, setAnalyticsData] = useState<AnalyticsData | null>(null);
  const [isLoadingAnalytics, setIsLoadingAnalytics] = useState(false);

  // Mark current browser session as Admin to ignore visits in public tracking
  useEffect(() => {
    try {
      localStorage.setItem('te_achei_admin_logged', 'true');
      sessionStorage.setItem('te_achei_admin_logged', 'true');
    } catch {}
  }, []);

  // Fetch Aggregated Analytics when visits tab is active or period changes
  const fetchAnalytics = async (p = analyticsPeriod) => {
    setIsLoadingAnalytics(true);
    try {
      const res = await fetch(`/api/analytics?period=${p}`);
      const data = await res.json();
      setAnalyticsData(data);
    } catch (err) {
      console.error('Falha ao carregar métricas:', err);
    } finally {
      setIsLoadingAnalytics(false);
    }
  };

  useEffect(() => {
    if (activeTab === 'visits') {
      fetchAnalytics(analyticsPeriod);
    }
  }, [activeTab, analyticsPeriod]);
  
  // URL Input com texto clarinho, botão colar e botão limpar
  const [productUrl, setProductUrl] = useState('https://meli.la/1yAmLCA');
  const [isScraping, setIsScraping] = useState(false);
  const [scrapedProduct, setScrapedProduct] = useState<ScrapedProduct | null>(null);

  // Generation State
  const [generationType, setGenerationType] = useState<'review' | 'comparison' | 'article'>('review');
  const [isGenerating, setIsGenerating] = useState(false);
  const [draftArticle, setDraftArticle] = useState<GeneratedArticle | null>(null);
  const [notification, setNotification] = useState<string | null>(null);

  // Saved Products (Produtos Extraídos Salvos)
  const [savedProducts, setSavedProducts] = useState<ScrapedProduct[]>(() => {
    try {
      const saved = localStorage.getItem('te_achei_admin_saved_products');
      return saved ? JSON.parse(saved) : [];
    } catch {
      return [];
    }
  });

  // Botãozinho Colar direto da área de transferência
  const handlePasteFromClipboard = async () => {
    try {
      const text = await navigator.clipboard.readText();
      if (text && text.trim().length > 0) {
        setProductUrl(text.trim());
        showNotification('Link colado com sucesso!');
      } else {
        showNotification('Nenhum link encontrado na área de transferência.');
      }
    } catch {
      showNotification('Cole usando Ctrl+V no campo de busca.');
    }
  };

  // Drafts stored locally
  const [draftsList, setDraftsList] = useState<GeneratedArticle[]>(() => {
    try {
      const saved = localStorage.getItem('te_achei_admin_drafts');
      return saved ? JSON.parse(saved) : [];
    } catch {
      return [];
    }
  });

  // Custom AI Prompts
  const [prompts, setPrompts] = useState<{ review: string; comparison: string; article: string }>(() => {
    try {
      const saved = localStorage.getItem('te_achei_custom_prompts');
      return saved ? JSON.parse(saved) : DEFAULT_PROMPTS;
    } catch {
      return DEFAULT_PROMPTS;
    }
  });

  const [activePromptTab, setActivePromptTab] = useState<'review' | 'comparison' | 'article'>('review');

  // State for active article being edited in WordPress/Blogger editor
  const [editingArticle, setEditingArticle] = useState<GeneratedArticle | null>(null);
  const [initialEditorTab, setInitialEditorTab] = useState<'edit' | 'preview' | 'html'>('edit');

  const showNotification = (msg: string) => {
    setNotification(msg);
    setTimeout(() => setNotification(null), 3500);
  };

  const convertReviewToGenerated = (art: ReviewItem): GeneratedArticle => {
    if (art.articleData) {
      return {
        ...art.articleData,
        ctaText: art.articleData.ctaText || art.articleData.topCtaText || 'COMPRAR',
        generateToc: art.articleData.generateToc !== undefined ? art.articleData.generateToc : true,
        comparativeProducts:
          art.articleData.comparativeProducts && art.articleData.comparativeProducts.length > 0
            ? art.articleData.comparativeProducts
            : [
                {
                  id: `comp-${art.id}`,
                  name: art.articleData.product?.shortTitle || art.title,
                  price: art.priceEstimate,
                  url: art.articleData.productUrl || art.storeLinks?.[0]?.url || 'https://produto.mercadolivre.com.br',
                  imageUrl: art.imageUrl,
                  badge: 'Principal',
                },
              ],
      };
    }
    const primaryUrl = art.storeLinks?.[0]?.url || 'https://produto.mercadolivre.com.br';
    return {
      id: art.id,
      productId: art.id,
      type: 'article',
      typeLabel: 'Artigo Editorial',
      title: art.title,
      metaTitle: art.title,
      metaDescription: art.summary,
      slug: art.id,
      keywords: art.keywords || [art.category, 'melhor', 'comprar'],
      geoHighlights: art.geoHighlights || ['Brasil', 'Entrega Nacional'],
      readTime: art.readTime || '5 min de leitura',
      summary: art.summary,
      product: {
        title: art.title,
        shortTitle: art.title,
        rating: art.rating,
        reviewCount: art.reviewCount,
        category: art.category,
        categoriesList: [art.category],
        price: art.priceEstimate,
        images: [art.imageUrl],
        originalUrl: primaryUrl,
        description: art.summary,
        specs: art.specs || [],
      },
      productUrl: primaryUrl,
      ctaText: 'COMPRAR',
      topCtaText: 'COMPRAR',
      middleCtaText: 'COMPRAR',
      bottomCtaText: 'COMPRAR',
      generateToc: true,
      comparativeProducts: [
        {
          id: `comp-${art.id}`,
          name: art.title,
          price: art.priceEstimate,
          url: primaryUrl,
          imageUrl: art.imageUrl,
          badge: 'Principal',
        },
      ],
      sections: [
        { heading: 'Análise e Desempenho', content: art.fullReview || art.summary },
        { heading: 'Veredito e Desempenho', content: art.expertVerdict || 'Produto altamente recomendado.' },
      ],
      pros: art.pros || [],
      cons: art.cons || [],
      specs: art.specs || [],
      faqs: [],
      customerReviews: art.customerReviews,
      finalVerdict: art.expertVerdict,
      status: 'published',
      createdAt: new Date().toISOString(),
    };
  };

  const handleEditArticle = (
    art: ReviewItem | GeneratedArticle,
    tab: 'edit' | 'preview' | 'html' = 'edit'
  ) => {
    setInitialEditorTab(tab);
    if ('ratingStarsCount' in art || !('productId' in art)) {
      setEditingArticle(convertReviewToGenerated(art as ReviewItem));
    } else {
      setEditingArticle(art as GeneratedArticle);
    }
  };

  const handleSaveDraftFromEditor = (updated: GeneratedArticle) => {
    const updatedDrafts = [updated, ...draftsList.filter((d) => d.id !== updated.id)];
    setDraftsList(updatedDrafts);
    localStorage.setItem('te_achei_admin_drafts', JSON.stringify(updatedDrafts));
    setEditingArticle(null);
    showNotification('Rascunho salvo com sucesso no editor!');
  };

  const handlePublishFromEditor = (updated: GeneratedArticle) => {
    handlePublish(updated);
    setEditingArticle(null);
  };

  // Despublicar artigo (mover de publicado de volta para rascunho)
  const handleUnpublish = (art: ReviewItem) => {
    if (onUnpublishArticle) {
      onUnpublishArticle(art.id);
    }
    const converted = convertReviewToGenerated(art);
    converted.status = 'draft';
    const updatedDrafts = [converted, ...draftsList.filter((d) => d.id !== art.id)];
    setDraftsList(updatedDrafts);
    localStorage.setItem('te_achei_admin_drafts', JSON.stringify(updatedDrafts));
    showNotification(`Artigo "${art.title}" movido para Rascunho com sucesso!`);
  };

  // Excluir artigo publicado definitivamente
  const handleDeletePublished = (art: ReviewItem) => {
    if (onDeletePublishedArticle) {
      onDeletePublishedArticle(art.id);
    }
    showNotification(`Artigo "${art.title}" excluído do site.`);
  };

  // Step 1: Scrape / Extract product from Mercado Livre
  const handleScrapeProduct = async () => {
    if (!productUrl.trim()) return;
    setIsScraping(true);
    setDraftArticle(null);

    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), 18000);

    try {
      const response = await fetch('/api/scrape-product', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ url: productUrl.trim() }),
        signal: controller.signal,
      });

      clearTimeout(timeoutId);

      const data = await response.json();
      if (data.success && data.product) {
        setScrapedProduct(data.product);
        setSelectedProductForGen(data.product);
        setProductUrl(''); // Caixa de busca limpa para colar outro link!
        showNotification('Produto identificado com todos os dados extraídos!');
      } else {
        throw new Error(data.error || 'Falha ao identificar');
      }
    } catch (err: any) {
      clearTimeout(timeoutId);
      console.warn('Erro ao extrair produto:', err);

      const cleanLower = productUrl.toLowerCase();
      if (cleanLower.includes('1yamlca')) {
        const p: ScrapedProduct = {
          title: 'Vinho Chileno Tinto Concha Y Toro Reservado Cabernet Sauvignon 750ml',
          shortTitle: 'Vinho Concha Y Toro Cabernet Sauvignon 750ml',
          rating: 4.8,
          reviewCount: 3840,
          category: 'cozinha',
          categoriesList: ['Alimentos e Bebidas', 'Vinhos e Espumantes', 'Gourmet'],
          price: 'R$ 22,90',
          oldPrice: 'R$ 34,90',
          installments: 'Em até 3x sem juros no cartão',
          images: [
            '/assets/aistudio/organizacao_cozinha_1794240943423.jpg',
          ],
          seller: 'Mercado Livre Oficial',
          freight: 'Frete Grátis Mercado Envios Full',
          description:
            'Vinho Chileno Tinto Concha Y Toro Reservado Cabernet Sauvignon 750ml.',
          originalUrl: productUrl.trim(),
          specs: [
            { label: 'País de Origem', value: 'Chile' },
            { label: 'Uva / Casta', value: 'Cabernet Sauvignon' },
            { label: 'Volume Líquido', value: '750 ml' },
          ],
          faqs: [],
        };
        setScrapedProduct(p);
        setSelectedProductForGen(p);
        setProductUrl('');
        showNotification('Produto de demonstração carregado (sem resposta ao vivo do link).');
      } else {
        showNotification('Não foi possível extrair os dados deste link agora. Verifique a URL e tente novamente.');
      }
    } finally {
      setIsScraping(false);
    }
  };

  // Salvar Produto Extraído para decidir depois o que gerar
  // Confirma com "Salvo ✓" e limpa a área abaixo
  const handleSaveScrapedProduct = (productToSave: ScrapedProduct) => {
    const updated = [productToSave, ...savedProducts.filter((p) => p.title !== productToSave.title)];
    setSavedProducts(updated);
    localStorage.setItem('te_achei_admin_saved_products', JSON.stringify(updated));
    setSelectedProductForGen(productToSave);
    setIsJustSaved(true);
    showNotification('Produto salvo com sucesso em Produtos Salvos!');
    setTimeout(() => {
      setIsJustSaved(false);
      setScrapedProduct(null); // Limpa a área abaixo para saber que foi adicionado!
    }, 1200);
  };

  const handleDeleteSavedProduct = (productTitle: string) => {
    const updated = savedProducts.filter((p) => p.title !== productTitle);
    setSavedProducts(updated);
    localStorage.setItem('te_achei_admin_saved_products', JSON.stringify(updated));
    if (selectedProductForGen?.title === productTitle) {
      setSelectedProductForGen(null);
    }
    showNotification('Produto removido dos salvos.');
  };

  // Step 2: Generate Content with Gemini AI (utilizando o prompt customizado se editado)
  const handleGenerateContent = async (
    type: 'review' | 'comparison' | 'article',
    customTargetProduct?: ScrapedProduct
  ) => {
    const targetProd = customTargetProduct || selectedProductForGen || scrapedProduct;
    if (!targetProd) return;

    setGenerationType(type);
    setIsGenerating(true);

    try {
      const response = await fetch('/api/generate-content', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          product: targetProd,
          type,
          customPrompt: prompts[type],
        }),
      });
      const data = await response.json();
      if (data.success && data.article) {
        setDraftArticle(data.article);
        const updatedDrafts = [data.article, ...draftsList.filter((d) => d.id !== data.article.id)];
        setDraftsList(updatedDrafts);
        localStorage.setItem('te_achei_admin_drafts', JSON.stringify(updatedDrafts));
        showNotification('Conteúdo gerado com sucesso em Modo Rascunho!');
        if (activeTab !== 'generator') {
          setActiveTab('generator');
        }
      } else {
        throw new Error(data.error);
      }
    } catch (err) {
      console.error(err);
      showNotification('Erro ao gerar via IA, tente novamente.');
    } finally {
      setIsGenerating(false);
    }
  };

  // Salvar Prompts Customizados
  const handleSavePrompts = () => {
    localStorage.setItem('te_achei_custom_prompts', JSON.stringify(prompts));
    showNotification('Prompts salvos com sucesso!');
  };

  const handleResetPrompts = () => {
    setPrompts(DEFAULT_PROMPTS);
    localStorage.setItem('te_achei_custom_prompts', JSON.stringify(DEFAULT_PROMPTS));
    showNotification('Prompts restaurados para os padrões originais!');
  };

  // Step 3: Publish Draft to Main Page
  const handlePublish = (article: GeneratedArticle) => {
    const published = { ...article, status: 'published' as const };
    onPublishArticle(published);

    // Remove from drafts list
    const updatedDrafts = draftsList.filter((d) => d.id !== article.id);
    setDraftsList(updatedDrafts);
    localStorage.setItem('te_achei_admin_drafts', JSON.stringify(updatedDrafts));

    setDraftArticle(null);
    showNotification(`Artigo "${article.title}" publicado com sucesso na Página Principal!`);
  };

  return (
    <div className="min-h-screen bg-slate-100 dark:bg-slate-950 py-6 px-3 sm:px-6">
      {/* Toast Notification */}
      {notification && (
        <div className="fixed top-4 right-4 z-50 flex items-center gap-2 px-4 py-2.5 rounded-xl bg-emerald-600 text-white text-xs sm:text-sm font-semibold shadow-xl animate-in slide-in-from-top-2 duration-200">
          <Check className="w-4 h-4" />
          <span>{notification}</span>
        </div>
      )}

      <div className="max-w-5xl mx-auto flex flex-col space-y-4">
        {/* Top Header: Badge & Back to Site button */}
        <div className="flex items-center justify-between">
          <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-xl bg-[#091E3A] text-white text-xs sm:text-sm font-bold shadow-md">
            <span>Painel Administrativo</span>
          </div>

          <button
            onClick={onBackToSite}
            className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-200 border border-slate-200 dark:border-slate-700 text-xs font-bold hover:bg-slate-50 transition-colors cursor-pointer"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>Voltar ao Site</span>
          </button>
        </div>

        {/* Admin Dashboard Chassis matching the Screenshot */}
        <div className="w-full bg-white dark:bg-[#111C2E] rounded-[36px] shadow-2xl border border-slate-200 dark:border-slate-800 overflow-hidden flex flex-col md:flex-row min-h-[720px]">
          {/* Left Dark Navy Sidebar (largura compacta) */}
          <aside className="w-full md:w-52 bg-[#0B1E36] text-white p-4 flex flex-col justify-between shrink-0">
            <div className="space-y-5">
              {/* Logo Te.Achei Itálico */}
              <div className="flex items-center gap-2 pt-1">
                <div className="flex items-baseline tracking-tight font-extrabold text-2xl italic select-none">
                  <span className="text-white">Te</span>
                  <span className="text-[#FF6B00]">.Achei</span>
                </div>
              </div>

              {/* Sidebar Navigation Links - Nova Organização Exata */}
              <nav className="space-y-1.5 pt-2">
                {/* 1. Buscar Produtos (aqui dentro pode ficar os Produtos Salvos) */}
                <button
                  onClick={() => setActiveTab('search-products')}
                  className={`w-full flex items-center justify-between px-3 py-2.5 rounded-xl text-xs font-bold transition-all cursor-pointer ${
                    activeTab === 'search-products'
                      ? 'bg-[#FF6B00] text-white shadow-md shadow-orange-500/25'
                      : 'text-slate-300 hover:bg-white/10 hover:text-white'
                  }`}
                >
                  <div className="flex items-center gap-2">
                    <Search className="w-4 h-4 stroke-[2.5]" />
                    <span>Buscar Produtos</span>
                  </div>
                  {savedProducts.length > 0 && (
                    <span className="px-1.5 py-0.5 rounded-full text-[10px] font-bold bg-white/20 text-white">
                      {savedProducts.length}
                    </span>
                  )}
                </button>

                {/* 2. Gerador Artigos */}
                <button
                  onClick={() => setActiveTab('generator')}
                  className={`w-full flex items-center gap-2 px-3 py-2.5 rounded-xl text-xs font-bold transition-all cursor-pointer ${
                    activeTab === 'generator'
                      ? 'bg-[#FF6B00] text-white shadow-md shadow-orange-500/25'
                      : 'text-slate-300 hover:bg-white/10 hover:text-white'
                  }`}
                >
                  <Sparkles className="w-4 h-4 text-orange-400" />
                  <span>Gerador Artigos</span>
                </button>

                {/* 3. Meus Artigos */}
                <button
                  onClick={() => setActiveTab('my-articles')}
                  className={`w-full flex items-center justify-between px-3 py-2.5 rounded-xl text-xs font-bold transition-all cursor-pointer ${
                    activeTab === 'my-articles'
                      ? 'bg-white/15 text-white'
                      : 'text-slate-300 hover:bg-white/10 hover:text-white'
                  }`}
                >
                  <div className="flex items-center gap-2">
                    <FileText className="w-4 h-4 text-blue-400" />
                    <span>Meus Artigos</span>
                  </div>
                  <span className="px-1.5 py-0.5 rounded-full text-[10px] font-bold bg-[#FF6B00] text-white">
                    {draftsList.length + publishedArticles.length}
                  </span>
                </button>

                {/* 4. Prompts */}
                <button
                  onClick={() => setActiveTab('prompts')}
                  className={`w-full flex items-center gap-2 px-3 py-2.5 rounded-xl text-xs font-bold transition-all cursor-pointer ${
                    activeTab === 'prompts'
                      ? 'bg-white/15 text-white'
                      : 'text-slate-300 hover:bg-white/10 hover:text-white'
                  }`}
                >
                  <Terminal className="w-4 h-4 text-emerald-400" />
                  <span>Prompts</span>
                </button>

                {/* 5. Visitas no Site */}
                <button
                  onClick={() => setActiveTab('visits')}
                  className={`w-full flex items-center gap-2 px-3 py-2.5 rounded-xl text-xs font-bold transition-all cursor-pointer ${
                    activeTab === 'visits'
                      ? 'bg-white/15 text-white'
                      : 'text-slate-300 hover:bg-white/10 hover:text-white'
                  }`}
                >
                  <BarChart2 className="w-4 h-4 text-sky-400" />
                  <span>Visitas no Site</span>
                </button>

                {/* 6. Configurações */}
                <button
                  onClick={() => setActiveTab('settings')}
                  className={`w-full flex items-center gap-2 px-3 py-2.5 rounded-xl text-xs font-bold transition-all cursor-pointer ${
                    activeTab === 'settings'
                      ? 'bg-white/15 text-white'
                      : 'text-slate-300 hover:bg-white/10 hover:text-white'
                  }`}
                >
                  <Settings className="w-4 h-4 text-slate-400" />
                  <span>Configurações</span>
                </button>
              </nav>
            </div>

            {/* Bottom Status Indicator (Green Online v1.0) */}
            <div className="pt-6 border-t border-white/10 flex items-center gap-2">
              <span className="relative flex h-2.5 w-2.5">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
                <span className="relative inline-flex rounded-full h-2.5 w-2.5 bg-emerald-500"></span>
              </span>
              <span className="text-xs font-medium text-slate-300">
                Online <span className="opacity-60">v1.0</span>
              </span>
            </div>
          </aside>

          {/* Right Main Content Panel */}
          <main className="flex-1 p-5 sm:p-8 bg-white dark:bg-[#111C2E] overflow-y-auto">
            {editingArticle ? (
              <ArticleEditor
                article={editingArticle}
                initialTab={initialEditorTab}
                onSaveDraft={handleSaveDraftFromEditor}
                onPublish={handlePublishFromEditor}
                onCancel={() => {
                  setEditingArticle(null);
                  setInitialEditorTab('edit');
                }}
              />
            ) : (
              <>
                {/* ========================================================================= */}
                {/* 1. TAB: BUSCAR PRODUTOS (com Produtos Salvos integrados)                  */}
                {/* ========================================================================= */}
                {activeTab === 'search-products' && (
                  <div className="max-w-3xl mx-auto space-y-8">
                    {/* Title & Subtitle */}
                    <div className="space-y-1">
                      <h2 className="text-2xl sm:text-3xl font-extrabold text-[#0B1E36] dark:text-white flex items-center gap-2">
                        <Search className="w-7 h-7 text-[#FF6B00]" />
                        <span>Buscar Produtos no Mercado Livre</span>
                      </h2>
                      <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400">
                        Cole o link de um produto para extrair dados, imagens, avaliações e especificações completas.
                      </p>
                    </div>

                    {/* Input URL Box: com botão Colar e botão Limpar */}
                    <div className="space-y-3">
                      <div className="relative flex items-center">
                        <input
                          type="url"
                          value={productUrl}
                          onChange={(e) => setProductUrl(e.target.value)}
                          placeholder="Cole Aqui Seu Link"
                          className="w-full pl-4 pr-24 py-3.5 rounded-2xl bg-white dark:bg-[#131F33] border-2 border-slate-200 dark:border-slate-700 text-xs sm:text-sm text-slate-900 dark:text-slate-100 placeholder:text-slate-400 dark:placeholder:text-slate-500 shadow-inner focus:outline-none focus:border-orange-500 transition-colors"
                        />

                        <div className="absolute right-2.5 flex items-center gap-1.5">
                          {/* Botãozinho Limpar */}
                          {productUrl.length > 0 && (
                            <button
                              type="button"
                              onClick={() => setProductUrl('')}
                              className="p-1.5 rounded-full bg-slate-200/70 hover:bg-slate-300 text-slate-600 dark:bg-slate-700 dark:hover:bg-slate-600 dark:text-slate-200 transition-colors cursor-pointer"
                              title="Limpar link"
                              aria-label="Limpar caixa de link"
                            >
                              <X className="w-3.5 h-3.5" />
                            </button>
                          )}

                          {/* Botãozinho Colar */}
                          <button
                            type="button"
                            onClick={handlePasteFromClipboard}
                            className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-xl bg-orange-100 dark:bg-orange-950/60 text-[#FF6B00] hover:bg-orange-200 text-xs font-bold transition-all cursor-pointer"
                            title="Colar link da área de transferência"
                          >
                            <ClipboardPaste className="w-3.5 h-3.5" />
                            <span>Colar</span>
                          </button>
                        </div>
                      </div>

                      {/* Buscar Produto Button (Orange) */}
                      <button
                        onClick={handleScrapeProduct}
                        disabled={isScraping || !productUrl.trim()}
                        type="button"
                        className="w-full flex items-center justify-center gap-2 py-3.5 px-6 rounded-2xl bg-[#FF6B00] hover:bg-[#E85D00] disabled:opacity-50 text-white font-extrabold text-sm sm:text-base shadow-lg shadow-orange-500/25 active:scale-98 transition-all cursor-pointer"
                      >
                        {isScraping ? (
                          <>
                            <Loader2 className="w-5 h-5 animate-spin" />
                            <span>Buscando dados no Mercado Livre...</span>
                          </>
                        ) : (
                          <>
                            <Search className="w-5 h-5 stroke-[2.5]" />
                            <span>Buscar Produto</span>
                          </>
                        )}
                      </button>
                    </div>

                    {/* ========================================================================= */}
                    {/* EXIBIÇÃO DE DADOS EXTRAÍDOS DO PRODUTO ANALISADO                           */}
                    {/* ========================================================================= */}
                    {scrapedProduct && (
                      <div className="space-y-6 animate-in fade-in duration-300">
                        <div className="p-5 sm:p-6 rounded-3xl bg-[#F6F9FD] dark:bg-[#131F33] border border-blue-100 dark:border-slate-800 space-y-5">
                          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-blue-100 dark:border-slate-800 pb-3">
                            <div>
                              <span className="text-xs font-black uppercase tracking-wider text-orange-600 dark:text-orange-400 block mb-0.5">
                                Produto Identificado com Sucesso
                              </span>
                              <h3 className="text-base sm:text-lg font-bold text-[#0B1E36] dark:text-white">
                                {scrapedProduct.title}
                              </h3>
                            </div>

                            {/* Botão Salvar Produto: Confirma com "Salvo ✓" e limpa a área abaixo */}
                            <div className="flex items-center gap-2 shrink-0">
                              <button
                                onClick={() => handleSaveScrapedProduct(scrapedProduct)}
                                type="button"
                                disabled={isJustSaved}
                                className={`inline-flex items-center gap-2 px-4 py-2.5 rounded-xl font-bold text-xs sm:text-sm shadow-md transition-all active:scale-95 cursor-pointer ${
                                  isJustSaved
                                    ? 'bg-emerald-600 text-white'
                                    : 'bg-emerald-600 hover:bg-emerald-700 text-white'
                                }`}
                                title="Salvar dados do produto em Produtos Salvos"
                              >
                                {isJustSaved ? (
                                  <>
                                    <Check className="w-4 h-4 stroke-[3]" />
                                    <span>Salvo ✓</span>
                                  </>
                                ) : (
                                  <>
                                    <Save className="w-4 h-4" />
                                    <span>Salvar Produto</span>
                                  </>
                                )}
                              </button>

                              <button
                                onClick={() => {
                                  setSelectedProductForGen(scrapedProduct);
                                  setActiveTab('generator');
                                }}
                                type="button"
                                className="inline-flex items-center gap-1.5 px-3.5 py-2.5 rounded-xl bg-[#FF6B00] hover:bg-[#E85D00] text-white font-bold text-xs sm:text-sm shadow-md transition-all cursor-pointer"
                              >
                                <Sparkles className="w-4 h-4" />
                                <span>Gerar Artigo</span>
                              </button>
                            </div>
                          </div>

                          {/* Foto e Resumo Principal */}
                          <div className="flex items-center gap-4">
                            <div className="w-24 h-24 rounded-2xl overflow-hidden bg-white dark:bg-slate-800 shadow-sm shrink-0 p-1.5 border border-slate-200 dark:border-slate-700">
                              <img
                                src={scrapedProduct.images[0]}
                                alt={scrapedProduct.title}
                                className="w-full h-full object-contain"
                              />
                            </div>

                            <div className="space-y-1.5 flex-1 min-w-0">
                              <div className="text-base sm:text-lg font-black text-[#0B1E36] dark:text-white">
                                {scrapedProduct.price}{' '}
                                {scrapedProduct.oldPrice && (
                                  <span className="text-xs text-slate-400 line-through font-normal ml-1">
                                    {scrapedProduct.oldPrice}
                                  </span>
                                )}
                              </div>
                              <div className="text-xs text-slate-500 dark:text-slate-400 font-medium">
                                {scrapedProduct.installments || 'Parcelamento sem juros'} · {scrapedProduct.freight || 'Frete Full'}
                              </div>
                              <div className="flex items-center gap-1.5 text-xs text-slate-500">
                                <div className="flex text-amber-400">
                                  <Star className="w-3.5 h-3.5 fill-amber-400" />
                                  <Star className="w-3.5 h-3.5 fill-amber-400" />
                                </div>
                                <span className="font-bold text-slate-800 dark:text-slate-200">
                                  {scrapedProduct.rating}
                                </span>
                                <span>({scrapedProduct.reviewCount.toLocaleString('pt-BR')} avaliações)</span>
                              </div>
                            </div>
                          </div>

                          {/* Descrição Extraída */}
                          <div className="space-y-1.5 pt-1">
                            <span className="text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400 block">
                              Descrição Extraída:
                            </span>
                            <p className="text-xs sm:text-sm text-slate-700 dark:text-slate-300 leading-relaxed bg-white dark:bg-slate-900/60 p-3.5 rounded-xl border border-slate-200/70 dark:border-slate-800">
                              {scrapedProduct.description}
                            </p>
                          </div>

                          {/* Galeria de Fotos Encontradas */}
                          <div className="space-y-2">
                            <span className="text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400 block">
                              Fotos Encontradas ({scrapedProduct.images.length}):
                            </span>
                            <div className="flex items-center gap-2.5 overflow-x-auto pb-1">
                              {scrapedProduct.images.map((img, i) => (
                                <div
                                  key={i}
                                  className="w-16 h-16 sm:w-20 sm:h-20 rounded-xl overflow-hidden bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 p-1 shrink-0"
                                >
                                  <img
                                    src={img}
                                    alt={`Foto ${i + 1}`}
                                    className="w-full h-full object-contain"
                                  />
                                </div>
                              ))}
                            </div>
                          </div>

                          {/* Ficha Técnica Extraída */}
                          {scrapedProduct.specs && scrapedProduct.specs.length > 0 && (
                            <div className="space-y-2">
                              <span className="text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400 block">
                                Ficha Técnica Identificada:
                              </span>
                              <div className="rounded-xl border border-slate-200 dark:border-slate-800 divide-y divide-slate-100 dark:divide-slate-800 overflow-hidden bg-white dark:bg-slate-900 text-xs">
                                {scrapedProduct.specs.map((spec, i) => (
                                  <div key={i} className="flex items-center justify-between p-2.5">
                                    <span className="font-medium text-slate-500 dark:text-slate-400">{spec.label}</span>
                                    <span className="font-bold text-slate-800 dark:text-slate-200 text-right">{spec.value}</span>
                                  </div>
                                ))}
                              </div>
                            </div>
                          )}

                          {/* Perguntas Reais Extraídas do Mercado Livre (FAQ) */}
                          {scrapedProduct.faqs && scrapedProduct.faqs.length > 0 && (
                            <div className="space-y-2">
                              <span className="text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400 flex items-center gap-1.5">
                                <HelpCircle className="w-3.5 h-3.5 text-orange-500" />
                                <span>Perguntas Reais de Compradores ({scrapedProduct.faqs.length}):</span>
                              </span>
                              <div className="rounded-xl border border-slate-200 dark:border-slate-800 divide-y divide-slate-100 dark:divide-slate-800 overflow-hidden bg-white dark:bg-slate-900 text-xs">
                                {scrapedProduct.faqs.map((f, i) => (
                                  <div key={i} className="p-2.5 space-y-1">
                                    <div className="font-bold text-slate-800 dark:text-slate-200">
                                      P: {f.question}
                                    </div>
                                    <div className="text-slate-600 dark:text-slate-400">
                                      R: {f.answer}
                                    </div>
                                  </div>
                                ))}
                              </div>
                            </div>
                          )}
                        </div>
                      </div>
                    )}

                    {/* ========================================================================= */}
                    {/* SEÇÃO INTEGRADA: PRODUTOS SALVOS (dentro de Buscar Produtos)               */}
                    {/* ========================================================================= */}
                    <div className="pt-6 border-t border-slate-200 dark:border-slate-800 space-y-4">
                      <div className="flex items-center justify-between">
                        <div>
                          <h3 className="text-lg font-bold text-[#0B1E36] dark:text-white flex items-center gap-2">
                            <BookmarkCheck className="w-5 h-5 text-emerald-500" />
                            <span>Produtos Salvos ({savedProducts.length})</span>
                          </h3>
                          <p className="text-xs text-slate-500 dark:text-slate-400">
                            Produtos adicionados para gerar artigos com IA a qualquer momento.
                          </p>
                        </div>
                      </div>

                      {savedProducts.length === 0 ? (
                        <div className="p-8 text-center rounded-2xl border-2 border-dashed border-slate-200 dark:border-slate-800 space-y-2">
                          <p className="text-xs sm:text-sm text-slate-500">
                            Nenhum produto salvo no momento. Cole um link do Mercado Livre acima, clique em <strong>Buscar Produto</strong> e depois em <strong>Salvar Produto</strong>!
                          </p>
                        </div>
                      ) : (
                        <div className="space-y-3">
                          {savedProducts.map((prod, idx) => (
                            <div
                              key={idx}
                              className="p-4 rounded-2xl bg-white dark:bg-[#131F33] border border-slate-200 dark:border-slate-800 shadow-xs flex flex-col sm:flex-row sm:items-center justify-between gap-3 hover:border-slate-300 dark:hover:border-slate-700 transition-all"
                            >
                              <div className="flex items-center gap-3.5 min-w-0">
                                <img
                                  src={prod.images[0]}
                                  alt={prod.title}
                                  className="w-14 h-14 rounded-xl object-contain bg-slate-50 dark:bg-slate-800 p-1 border border-slate-200 dark:border-slate-700 shrink-0"
                                />
                                <div className="min-w-0">
                                  <h4 className="text-xs sm:text-sm font-bold text-[#0B1E36] dark:text-white truncate">
                                    {prod.title}
                                  </h4>
                                  <div className="flex items-center gap-2 text-xs text-slate-500 mt-0.5">
                                    <span className="font-extrabold text-[#FF6B00] dark:text-orange-400">{prod.price}</span>
                                    <span>·</span>
                                    <span>{prod.rating} ★ ({prod.reviewCount} avaliações)</span>
                                  </div>
                                </div>
                              </div>

                              <div className="flex items-center gap-2 self-end sm:self-center shrink-0">
                                <button
                                  onClick={() => {
                                    setSelectedProductForGen(prod);
                                    setActiveTab('generator');
                                  }}
                                  type="button"
                                  className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-[#FF6B00] hover:bg-[#E85D00] text-white text-xs font-bold shadow-xs transition-all cursor-pointer"
                                  title="Enviar este produto para o Gerador de Artigos"
                                >
                                  <Sparkles className="w-3.5 h-3.5" />
                                  <span>Gerar Artigo</span>
                                </button>

                                <button
                                  onClick={() => handleDeleteSavedProduct(prod.title)}
                                  className="p-2 text-rose-500 hover:bg-rose-50 dark:hover:bg-rose-950/40 rounded-xl transition-colors cursor-pointer"
                                  title="Remover dos salvos"
                                >
                                  <Trash2 className="w-4 h-4" />
                                </button>
                              </div>
                            </div>
                          ))}
                        </div>
                      )}
                    </div>
                  </div>
                )}

                {/* ========================================================================= */}
                {/* 2. TAB: GERADOR ARTIGOS (Review, Comparação, Artigo / Guia)               */}
                {/* ========================================================================= */}
                {activeTab === 'generator' && (
                  <div className="max-w-3xl mx-auto space-y-6">
                    <div className="space-y-1">
                      <h2 className="text-2xl sm:text-3xl font-extrabold text-[#0B1E36] dark:text-white flex items-center gap-2">
                        <Sparkles className="w-7 h-7 text-[#FF6B00]" />
                        <span>Gerador de Artigos com IA</span>
                      </h2>
                      <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400">
                        Selecione o produto e gere Reviews, Comparações ou Artigos completos otimizados para SEO e GEO Brasil.
                      </p>
                    </div>

                    {/* ========================================================================= */}
                    {/* LISTA COM ROLAGEM DE PRODUTOS SALVOS COM BOTÃO +                          */}
                    {/* ========================================================================= */}
                    {(() => {
                      const allAvailableProducts = savedProducts.length > 0
                        ? savedProducts
                        : (scrapedProduct ? [scrapedProduct] : []);

                      const currentTarget =
                        selectedProductForGen ||
                        allAvailableProducts[0] ||
                        null;

                      if (allAvailableProducts.length === 0) {
                        return (
                          <div className="p-8 text-center rounded-2xl border-2 border-dashed border-slate-200 dark:border-slate-800 space-y-3">
                            <p className="text-sm text-slate-500">
                              Nenhum produto salvo encontrado. Vá até <strong>Buscar Produtos</strong> para pesquisar um link do Mercado Livre e clicar em <strong>Salvar Produto</strong>!
                            </p>
                            <button
                              onClick={() => setActiveTab('search-products')}
                              type="button"
                              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-[#FF6B00] hover:bg-[#E85D00] text-white text-xs font-bold transition-all cursor-pointer shadow-xs"
                            >
                              <Search className="w-4 h-4" />
                              <span>Buscar Produtos Agora</span>
                            </button>
                          </div>
                        );
                      }

                      return (
                        <div className="space-y-6">
                          {/* Caixa com rolagem contendo os produtos salvos */}
                          <div className="space-y-2.5">
                            <div className="flex items-center justify-between">
                              <span className="text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400 flex items-center gap-1.5">
                                <BookmarkCheck className="w-4 h-4 text-emerald-500" />
                                <span>Produtos Salvos em Buscar Produtos ({allAvailableProducts.length})</span>
                              </span>
                              <span className="text-[11px] text-slate-400">
                                Clique no <strong>+</strong> para selecionar
                              </span>
                            </div>

                            <div className="max-h-60 sm:max-h-64 overflow-y-auto space-y-2 p-2.5 rounded-2xl bg-slate-50 dark:bg-[#131F33] border border-slate-200 dark:border-slate-800 shadow-inner">
                              {allAvailableProducts.map((prod, idx) => {
                                const isSelected = currentTarget && currentTarget.title === prod.title;
                                return (
                                  <div
                                    key={idx}
                                    className={`p-3 rounded-xl border transition-all flex items-center justify-between gap-3 ${
                                      isSelected
                                        ? 'bg-orange-50/90 dark:bg-orange-950/30 border-orange-500 shadow-xs'
                                        : 'bg-white dark:bg-[#111C2E] border-slate-200 dark:border-slate-800 hover:border-slate-300 dark:hover:border-slate-700'
                                    }`}
                                  >
                                    <div className="flex items-center gap-3 min-w-0">
                                      <img
                                        src={prod.images[0]}
                                        alt={prod.title}
                                        className="w-12 h-12 rounded-lg object-contain bg-slate-50 dark:bg-slate-800 p-1 border border-slate-200 dark:border-slate-700 shrink-0"
                                      />
                                      <div className="min-w-0">
                                        <div className="flex items-center gap-2">
                                          <h4 className="text-xs sm:text-sm font-bold text-[#0B1E36] dark:text-white truncate">
                                            {prod.title}
                                          </h4>
                                          {isSelected && (
                                            <span className="px-1.5 py-0.5 rounded text-[10px] font-black uppercase tracking-wider bg-orange-500 text-white shrink-0">
                                              Ativo
                                            </span>
                                          )}
                                        </div>
                                        <div className="flex items-center gap-2 text-xs text-slate-500 mt-0.5">
                                          <span className="font-extrabold text-[#FF6B00]">{prod.price}</span>
                                          <span>·</span>
                                          <span className="capitalize">{prod.category}</span>
                                          <span>·</span>
                                          <span>{prod.rating} ★</span>
                                        </div>
                                      </div>
                                    </div>

                                    {/* Botão + para selecionar produto da lista */}
                                    <button
                                      type="button"
                                      onClick={() => {
                                        setSelectedProductForGen(prod);
                                        showNotification(`Produto "${prod.title.slice(0, 30)}..." selecionado!`);
                                      }}
                                      className={`flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-bold transition-all shrink-0 cursor-pointer ${
                                        isSelected
                                          ? 'bg-orange-500 text-white shadow-xs'
                                          : 'bg-slate-100 hover:bg-orange-50 text-slate-700 hover:text-orange-600 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-orange-950/40 border border-slate-200 dark:border-slate-700'
                                      }`}
                                      title="Selecionar este produto para geração de conteúdo"
                                    >
                                      <Plus className="w-3.5 h-3.5 stroke-[3]" />
                                      <span>{isSelected ? 'Selecionado' : 'Selecionar'}</span>
                                    </button>
                                  </div>
                                );
                              })}
                            </div>
                          </div>

                          {/* Indicador do Produto Ativo Selecionado */}
                          {currentTarget && (
                            <div className="p-3.5 rounded-2xl bg-orange-500/10 border border-orange-500/30 flex items-center justify-between gap-3">
                              <div className="flex items-center gap-3 min-w-0">
                                <img
                                  src={currentTarget.images[0]}
                                  alt={currentTarget.title}
                                  className="w-12 h-12 rounded-xl object-contain bg-white dark:bg-slate-800 p-1 border border-slate-200 dark:border-slate-700 shrink-0"
                                />
                                <div className="min-w-0">
                                  <span className="text-[10px] font-black uppercase tracking-wider text-[#FF6B00] block">
                                    Produto Selecionado para Geração
                                  </span>
                                  <h4 className="text-xs sm:text-sm font-bold text-[#0B1E36] dark:text-white truncate">
                                    {currentTarget.title}
                                  </h4>
                                  <div className="flex items-center gap-2 text-xs text-slate-500 mt-0.5">
                                    <span className="font-extrabold text-[#FF6B00]">{currentTarget.price}</span>
                                    <span>·</span>
                                    <span className="capitalize">{currentTarget.category}</span>
                                  </div>
                                </div>
                              </div>
                              <span className="px-2.5 py-1 rounded-full text-[11px] font-bold bg-orange-500 text-white shrink-0">
                                Pronto
                              </span>
                            </div>
                          )}

                          {/* 3 Opções de Geração */}
                          <div className="space-y-3">
                            <span className="text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400 block">
                              Selecione o formato de conteúdo que a IA irá criar:
                            </span>

                            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                              <button
                                onClick={() => handleGenerateContent('review', currentTarget)}
                                disabled={isGenerating || !currentTarget}
                                type="button"
                                className="p-4 rounded-2xl border-2 border-orange-500/80 bg-orange-50/50 dark:bg-orange-950/20 hover:bg-orange-100 text-orange-950 dark:text-orange-200 font-bold text-xs sm:text-sm flex flex-col items-center justify-center gap-2 transition-all text-center cursor-pointer shadow-xs active:scale-95 disabled:opacity-50"
                              >
                                <Sparkles className="w-6 h-6 text-orange-600" />
                                <div>
                                  <span className="block font-extrabold">1. Review Completo</span>
                                  <span className="text-[11px] opacity-75 font-normal">Análise aprofundada + 3 blocos de compra</span>
                                </div>
                              </button>

                              <button
                                onClick={() => handleGenerateContent('comparison', currentTarget)}
                                disabled={isGenerating || !currentTarget}
                                type="button"
                                className="p-4 rounded-2xl border-2 border-blue-500/80 bg-blue-50/50 dark:bg-blue-950/20 hover:bg-blue-100 text-blue-950 dark:text-blue-200 font-bold text-xs sm:text-sm flex flex-col items-center justify-center gap-2 transition-all text-center cursor-pointer shadow-xs active:scale-95 disabled:opacity-50"
                              >
                                <Layers className="w-6 h-6 text-blue-600" />
                                <div>
                                  <span className="block font-extrabold">2. Comparação</span>
                                  <span className="text-[11px] opacity-75 font-normal">Custo-benefício vs concorrentes do Brasil</span>
                                </div>
                              </button>

                              <button
                                onClick={() => handleGenerateContent('article', currentTarget)}
                                disabled={isGenerating || !currentTarget}
                                type="button"
                                className="p-4 rounded-2xl border-2 border-emerald-500/80 bg-emerald-50/50 dark:bg-emerald-950/20 hover:bg-emerald-100 text-emerald-950 dark:text-emerald-200 font-bold text-xs sm:text-sm flex flex-col items-center justify-center gap-2 transition-all text-center cursor-pointer shadow-xs active:scale-95 disabled:opacity-50"
                              >
                                <FileText className="w-6 h-6 text-emerald-600" />
                                <div>
                                  <span className="block font-extrabold">3. Artigo / Guia</span>
                                  <span className="text-[11px] opacity-75 font-normal">Guia de compras educativo + logística Full</span>
                                </div>
                              </button>
                            </div>
                          </div>

                          {/* Loading Status */}
                          {isGenerating && (
                            <div className="p-6 rounded-2xl bg-orange-50 dark:bg-orange-950/30 border border-orange-200 dark:border-orange-900/50 flex items-center justify-center gap-3 text-orange-900 dark:text-orange-200 animate-pulse">
                              <Loader2 className="w-5 h-5 animate-spin text-orange-600" />
                              <span className="text-xs sm:text-sm font-bold">
                                A IA está gerando o artigo com técnicas avançadas de SEO e GEO Brasil...
                              </span>
                            </div>
                          )}

                          {/* Versão Gerada / Pré-visualização com Botão APROVADO */}
                          {draftArticle && (
                            <div className="p-5 sm:p-6 rounded-3xl bg-amber-50/90 dark:bg-amber-950/30 border-2 border-amber-300 dark:border-amber-800 space-y-4 animate-in slide-in-from-bottom-3 duration-300">
                              <div className="flex items-center justify-between">
                                <span className="px-3 py-1 rounded-full text-xs font-bold uppercase tracking-wider bg-amber-200 text-amber-900 dark:bg-amber-900 dark:text-amber-200">
                                  Versão Gerada · Modo Rascunho
                                </span>
                                <span className="text-xs text-slate-500">
                                  {draftArticle.typeLabel}
                                </span>
                              </div>

                              <div>
                                <h3 className="text-base sm:text-lg font-bold text-[#0B1E36] dark:text-white">
                                  {draftArticle.title}
                                </h3>
                                <p className="text-xs text-slate-600 dark:text-slate-400 mt-1 line-clamp-2">
                                  {draftArticle.summary}
                                </p>
                              </div>

                              {/* Ações: Editar, HTML Clean Blogger, Salvar Rascunho e APROVADO */}
                              <div className="flex flex-wrap items-center gap-2.5 pt-2">
                                <button
                                  onClick={() => handleEditArticle(draftArticle, 'edit')}
                                  type="button"
                                  className="flex items-center gap-1.5 px-4 py-3 rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-bold text-xs sm:text-sm shadow-xs transition-all cursor-pointer"
                                  title="Revisar e editar texto do artigo"
                                >
                                  <Edit3 className="w-4 h-4" />
                                  <span>Editar Artigo</span>
                                </button>

                                <button
                                  onClick={() => handleEditArticle(draftArticle, 'html')}
                                  type="button"
                                  className="flex items-center gap-1.5 px-4 py-3 rounded-xl bg-slate-900 hover:bg-slate-800 text-white font-bold text-xs sm:text-sm shadow-xs transition-all cursor-pointer"
                                  title="Compilar HTML Clean puro para colar no Blogger"
                                >
                                  <FileCode2 className="w-4 h-4 text-orange-400" />
                                  <span>HTML Blogger</span>
                                </button>

                                <button
                                  onClick={() => {
                                    showNotification('Rascunho salvo em Meus Artigos!');
                                    setActiveTab('my-articles');
                                  }}
                                  type="button"
                                  className="px-4 py-3 rounded-xl bg-amber-200 dark:bg-amber-900 hover:bg-amber-300 text-amber-950 dark:text-amber-100 text-xs sm:text-sm font-bold transition-colors cursor-pointer"
                                >
                                  Salvar Rascunho
                                </button>

                                <button
                                  onClick={() => {
                                    handlePublish(draftArticle);
                                    showNotification(`Artigo Aprovado! Publicado com sucesso no blog e enviado para Meus Artigos.`);
                                  }}
                                  type="button"
                                  className="flex-1 flex items-center justify-center gap-2 py-3 px-5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-extrabold text-xs sm:text-sm shadow-md shadow-emerald-600/25 transition-all active:scale-95 cursor-pointer"
                                  title="Aprovar artigo e publicar diretamente no blog e em Meus Artigos"
                                >
                                  <CheckCircle2 className="w-4 h-4 stroke-[2.5]" />
                                  <span>Aprovado</span>
                                </button>
                              </div>
                            </div>
                          )}
                        </div>
                      );
                    })()}
                  </div>
                )}

                {/* ========================================================================= */}
                {/* 3. TAB: PROMPTS (Acesso e Edição dos 3 Prompts da IA)                     */}
                {/* ========================================================================= */}
                {activeTab === 'prompts' && (
                  <div className="space-y-6">
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                      <div>
                        <h3 className="text-xl font-bold text-[#0B1E36] dark:text-white flex items-center gap-2">
                          <Terminal className="w-5 h-5 text-orange-500" />
                          <span>Configuração de Prompts da IA</span>
                        </h3>
                        <p className="text-xs text-slate-500 dark:text-slate-400">
                          Acesse e edite os 3 prompts enviados para a IA gerar os conteúdos e ajustar a extração conforme desejar.
                        </p>
                      </div>

                      <div className="flex items-center gap-2">
                        <button
                          type="button"
                          onClick={handleResetPrompts}
                          className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl border border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300 text-xs font-bold hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors cursor-pointer"
                          title="Restaurar os 3 prompts padrão"
                        >
                          <RotateCcw className="w-3.5 h-3.5" />
                          <span>Restaurar Padrão</span>
                        </button>
                        <button
                          type="button"
                          onClick={handleSavePrompts}
                          className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold shadow-md transition-all active:scale-95 cursor-pointer"
                        >
                          <Save className="w-3.5 h-3.5" />
                          <span>Salvar Prompts</span>
                        </button>
                      </div>
                    </div>

                    {/* Seleção de qual dos 3 prompts editar */}
                    <div className="flex items-center gap-2 border-b border-slate-200 dark:border-slate-800 pb-2">
                      <button
                        type="button"
                        onClick={() => setActivePromptTab('review')}
                        className={`px-4 py-2 rounded-xl text-xs sm:text-sm font-bold transition-all cursor-pointer ${
                          activePromptTab === 'review'
                            ? 'bg-[#FF6B00] text-white shadow-xs'
                            : 'text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800'
                        }`}
                      >
                        1. Gerar Review Completo
                      </button>
                      <button
                        type="button"
                        onClick={() => setActivePromptTab('comparison')}
                        className={`px-4 py-2 rounded-xl text-xs sm:text-sm font-bold transition-all cursor-pointer ${
                          activePromptTab === 'comparison'
                            ? 'bg-[#FF6B00] text-white shadow-xs'
                            : 'text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800'
                        }`}
                      >
                        2. Gerar Comparação
                      </button>
                      <button
                        type="button"
                        onClick={() => setActivePromptTab('article')}
                        className={`px-4 py-2 rounded-xl text-xs sm:text-sm font-bold transition-all cursor-pointer ${
                          activePromptTab === 'article'
                            ? 'bg-[#FF6B00] text-white shadow-xs'
                            : 'text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800'
                        }`}
                      >
                        3. Gerar Artigo / Guia
                      </button>
                    </div>

                    {/* Dica de Variáveis Disponíveis + Trava Antitruste */}
                    <div className="p-3.5 rounded-2xl bg-emerald-50/80 dark:bg-emerald-950/25 border border-emerald-200 dark:border-emerald-900 text-xs text-emerald-950 dark:text-emerald-200 flex items-start gap-2.5">
                      <ShieldCheck className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                      <div>
                        <span className="font-bold block">Trava Anti-Alucinação Permanente Ativa:</span>
                        <span className="opacity-90">
                          Mesmo ao personalizar os prompts abaixo, o servidor injeta automaticamente a diretriz obrigatória proibindo inventar ou alterar dados técnicos ausentes no anúncio do Mercado Livre.
                        </span>
                      </div>
                    </div>

                    <div className="p-3.5 rounded-2xl bg-blue-50/70 dark:bg-blue-950/20 border border-blue-200 dark:border-blue-900 text-xs text-blue-900 dark:text-blue-300 space-y-1">
                      <span className="font-bold block">Tags dinâmicas que você pode usar no prompt:</span>
                      <div className="flex flex-wrap gap-2 pt-1 font-mono text-[11px]">
                        <span className="bg-white dark:bg-slate-900 px-2 py-0.5 rounded border border-blue-200 dark:border-blue-800">{`{titulo}`}</span>
                        <span className="bg-white dark:bg-slate-900 px-2 py-0.5 rounded border border-blue-200 dark:border-blue-800">{`{categoria}`}</span>
                        <span className="bg-white dark:bg-slate-900 px-2 py-0.5 rounded border border-blue-200 dark:border-blue-800">{`{preco}`}</span>
                        <span className="bg-white dark:bg-slate-900 px-2 py-0.5 rounded border border-blue-200 dark:border-blue-800">{`{avaliacao}`}</span>
                        <span className="bg-white dark:bg-slate-900 px-2 py-0.5 rounded border border-blue-200 dark:border-blue-800">{`{link}`}</span>
                        <span className="bg-white dark:bg-slate-900 px-2 py-0.5 rounded border border-blue-200 dark:border-blue-800">{`{descricao}`}</span>
                      </div>
                    </div>

                    {/* Textarea do Prompt Selecionado */}
                    <div className="space-y-2">
                      <label className="text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400 block">
                        Texto do Prompt ({activePromptTab === 'review' ? 'Gerar Review' : activePromptTab === 'comparison' ? 'Gerar Comparação' : 'Gerar Artigo'}):
                      </label>
                      <textarea
                        value={prompts[activePromptTab]}
                        onChange={(e) =>
                          setPrompts({ ...prompts, [activePromptTab]: e.target.value })
                        }
                        rows={14}
                        className="w-full p-4 rounded-2xl bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 font-mono text-xs sm:text-sm text-slate-800 dark:text-slate-100 leading-relaxed focus:outline-none focus:border-orange-500 shadow-inner"
                      />
                    </div>
                  </div>
                )}

                {/* ========================================================================= */}
                {/* 4. TAB: MEUS ARTIGOS (Publicados e Rascunhos)                             */}
                {/* ========================================================================= */}
                {activeTab === 'my-articles' && (
                  <div className="space-y-6">
                    <div>
                      <h3 className="text-xl font-bold text-[#0B1E36] dark:text-white">
                        Gerenciamento de Artigos
                      </h3>
                      <p className="text-xs text-slate-500 dark:text-slate-400">
                        Gerencie seus artigos publicados e rascunhos. Artigos publicados podem ser editados, voltados para rascunho ou excluídos.
                      </p>
                    </div>

                    {/* Published Articles List */}
                    <div className="space-y-3">
                      <h4 className="text-xs font-bold uppercase tracking-wider text-slate-400">
                        Artigos Publicados ({publishedArticles.length})
                      </h4>
                      <div className="space-y-3">
                        {publishedArticles.map((art) => (
                          <div
                            key={art.id}
                            className="p-4 rounded-2xl bg-white dark:bg-[#131F33] border border-slate-200 dark:border-slate-800 shadow-xs hover:border-slate-300 dark:hover:border-slate-700 transition-all space-y-3"
                          >
                            {/* Linha Superior: Status e Categoria à esquerda | Preço em destaque à direita */}
                            <div className="flex items-center justify-between gap-2">
                              <div className="flex items-center gap-2">
                                <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[10px] font-extrabold uppercase tracking-wide bg-emerald-100 text-emerald-800 dark:bg-emerald-950/70 dark:text-emerald-300 border border-emerald-300/60 dark:border-emerald-800">
                                  <span className="w-1.5 h-1.5 rounded-full bg-emerald-500"></span>
                                  Publicado
                                </span>
                                <span className="text-[11px] font-semibold text-slate-500 dark:text-slate-400 capitalize px-2 py-0.5 rounded-md bg-slate-100 dark:bg-slate-800">
                                  {art.category}
                                </span>
                              </div>

                              <div className="shrink-0">
                                <span className="inline-block px-2.5 py-1 rounded-lg bg-orange-50 dark:bg-orange-950/40 text-[#FF6B00] dark:text-orange-400 font-extrabold text-xs border border-orange-200/60 dark:border-orange-900/50">
                                  {art.priceEstimate}
                                </span>
                              </div>
                            </div>

                            {/* Linha Central: Thumbnail + Título + Resumo */}
                            <div className="flex items-start gap-3.5">
                              <img
                                src={art.imageUrl}
                                alt={art.title}
                                className="w-16 h-16 rounded-xl object-contain bg-slate-50 dark:bg-slate-800/80 p-1 border border-slate-200 dark:border-slate-700 shrink-0"
                              />
                              <div className="min-w-0 flex-1">
                                <h5 className="text-sm font-bold text-slate-900 dark:text-white line-clamp-2 leading-snug">
                                  {art.title}
                                </h5>
                                <p className="text-xs text-slate-500 dark:text-slate-400 line-clamp-1 mt-1">
                                  {art.summary}
                                </p>
                              </div>
                            </div>

                            {/* Linha Inferior de Ações: Editar, Rascunho, Ver, Excluir */}
                            <div className="pt-2.5 border-t border-slate-100 dark:border-slate-800/80 flex items-center justify-between gap-2">
                              <span className="text-[11px] text-slate-400 font-medium hidden sm:inline">
                                ID: {art.id.slice(0, 14)}...
                              </span>

                              <div className="flex flex-wrap items-center gap-2 ml-auto">
                                <button
                                  onClick={() => handleEditArticle(art, 'edit')}
                                  type="button"
                                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-xs font-bold shadow-xs transition-colors cursor-pointer"
                                  title="Editar no editor estilo WordPress/Blogger"
                                >
                                  <Edit3 className="w-3.5 h-3.5" />
                                  <span>Editar</span>
                                </button>

                                <button
                                  onClick={() => handleEditArticle(art, 'html')}
                                  type="button"
                                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-slate-900 hover:bg-slate-800 text-white text-xs font-bold shadow-xs transition-colors cursor-pointer"
                                  title="Exportar HTML Clean para Blogger"
                                >
                                  <FileCode2 className="w-3.5 h-3.5 text-orange-400" />
                                  <span>HTML</span>
                                </button>

                                {/* O botão Publicar vira Rascunho */}
                                <button
                                  onClick={() => handleUnpublish(art)}
                                  type="button"
                                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-amber-500 hover:bg-amber-600 text-white text-xs font-bold shadow-xs transition-colors cursor-pointer"
                                  title="Mover artigo de volta para Rascunho"
                                >
                                  <Archive className="w-3.5 h-3.5" />
                                  <span>Rascunho</span>
                                </button>

                                <button
                                  onClick={onBackToSite}
                                  type="button"
                                  className="inline-flex items-center gap-1 px-3 py-1.5 rounded-xl border border-slate-200 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-600 dark:text-slate-300 text-xs font-semibold transition-colors cursor-pointer"
                                  title="Ver artigo no site"
                                >
                                  <span>Ver</span>
                                </button>

                                {/* Acrescenta botão Excluir */}
                                <button
                                  onClick={() => handleDeletePublished(art)}
                                  type="button"
                                  className="p-1.5 text-rose-500 hover:bg-rose-50 dark:hover:bg-rose-950/40 rounded-xl transition-colors cursor-pointer"
                                  title="Excluir artigo publicado definitivamente"
                                >
                                  <Trash2 className="w-4 h-4" />
                                </button>
                              </div>
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>

                    {/* Drafts List */}
                    {draftsList.length > 0 && (
                      <div className="space-y-3 pt-4 border-t border-slate-200 dark:border-slate-800">
                        <h4 className="text-xs font-bold uppercase tracking-wider text-amber-600">
                          Rascunhos Pendentes ({draftsList.length})
                        </h4>
                        <div className="space-y-3">
                          {draftsList.map((d) => (
                            <div
                              key={d.id}
                              className="p-4 rounded-2xl bg-white dark:bg-[#131F33] border border-amber-200/80 dark:border-amber-900/40 shadow-xs space-y-3"
                            >
                              {/* Linha Superior: Badge Rascunho + Categoria | Preço */}
                              <div className="flex items-center justify-between gap-2">
                                <div className="flex items-center gap-2">
                                  <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[10px] font-extrabold uppercase tracking-wide bg-amber-100 text-amber-900 dark:bg-amber-950/70 dark:text-amber-300 border border-amber-300 dark:border-amber-800">
                                    <span className="w-1.5 h-1.5 rounded-full bg-amber-500"></span>
                                    Rascunho
                                  </span>
                                  <span className="text-[11px] font-semibold text-slate-500 dark:text-slate-400 capitalize px-2 py-0.5 rounded-md bg-slate-100 dark:bg-slate-800">
                                    {d.product?.category || 'Geral'}
                                  </span>
                                </div>

                                <div className="shrink-0">
                                  <span className="inline-block px-2.5 py-1 rounded-lg bg-amber-50 dark:bg-amber-950/40 text-amber-700 dark:text-amber-300 font-extrabold text-xs border border-amber-200 dark:border-amber-900/50">
                                    {d.product?.price || 'Sob consulta'}
                                  </span>
                                </div>
                              </div>

                              {/* Linha Central: Thumbnail + Título + Resumo */}
                              <div className="flex items-start gap-3.5">
                                <div className="w-16 h-16 rounded-xl bg-slate-50 dark:bg-slate-800/80 border border-slate-200 dark:border-slate-700 p-1 flex items-center justify-center shrink-0">
                                  {d.product?.images?.[0] ? (
                                    <img
                                      src={d.product.images[0]}
                                      alt={d.title}
                                      className="w-full h-full object-contain rounded-lg"
                                    />
                                  ) : (
                                    <FileText className="w-6 h-6 text-amber-600" />
                                  )}
                                </div>
                                <div className="min-w-0 flex-1">
                                  <h5 className="text-sm font-bold text-slate-900 dark:text-white line-clamp-2 leading-snug">
                                    {d.title}
                                  </h5>
                                  <p className="text-xs text-slate-500 dark:text-slate-400 line-clamp-1 mt-1">
                                    {d.summary}
                                  </p>
                                </div>
                              </div>

                              {/* Linha Inferior de Ações */}
                              <div className="pt-2.5 border-t border-slate-100 dark:border-slate-800/80 flex items-center justify-between gap-2">
                                <span className="text-[11px] text-slate-400 font-medium hidden sm:inline">
                                  Tipo: {d.typeLabel || 'Artigo'}
                                </span>

                                <div className="flex flex-wrap items-center gap-2 ml-auto">
                                  <button
                                    onClick={() => handleEditArticle(d, 'edit')}
                                    type="button"
                                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-xs font-bold shadow-xs transition-colors cursor-pointer"
                                    title="Editar rascunho no editor"
                                  >
                                    <Edit3 className="w-3.5 h-3.5" />
                                    <span>Editar</span>
                                  </button>

                                  <button
                                    onClick={() => handleEditArticle(d, 'html')}
                                    type="button"
                                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-slate-900 hover:bg-slate-800 text-white text-xs font-bold shadow-xs transition-colors cursor-pointer"
                                    title="Exportar HTML Clean para Blogger"
                                  >
                                    <FileCode2 className="w-3.5 h-3.5 text-orange-400" />
                                    <span>HTML</span>
                                  </button>

                                  <button
                                    onClick={() => handlePublish(d)}
                                    type="button"
                                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold shadow-xs transition-colors cursor-pointer"
                                    title="Publicar no site agora"
                                  >
                                    <Send className="w-3.5 h-3.5" />
                                    <span>Publicar</span>
                                  </button>

                                  <button
                                    onClick={() => {
                                      const updated = draftsList.filter((item) => item.id !== d.id);
                                      setDraftsList(updated);
                                      localStorage.setItem('te_achei_admin_drafts', JSON.stringify(updated));
                                      showNotification('Rascunho excluído.');
                                    }}
                                    type="button"
                                    className="p-1.5 text-rose-500 hover:bg-rose-50 dark:hover:bg-rose-950/40 rounded-xl transition-colors cursor-pointer"
                                    title="Excluir rascunho"
                                  >
                                    <Trash2 className="w-4 h-4" />
                                  </button>
                                </div>
                              </div>
                            </div>
                          ))}
                        </div>
                      </div>
                    )}
                  </div>
                )}

                {/* ========================================================================= */}
                {/* TAB: VISITAS NO SITE (ARQUITETURA LEVE · BANCO AGREGADO · CSS PURO)       */}
                {/* ========================================================================= */}
                {activeTab === 'visits' && (
                  <div className="space-y-6">
                    {/* Top Bar: Title & Period Filter */}
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-2 border-b border-slate-200 dark:border-slate-800">
                      <div>
                        <h3 className="text-xl sm:text-2xl font-extrabold text-[#0B1E36] dark:text-white flex items-center gap-2">
                          <BarChart2 className="w-6 h-6 text-[#FF6B00]" />
                          <span>Visitas no Site</span>
                        </h3>
                        <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                          Estatísticas agregadas de alta performance com zero impacto na velocidade de carregamento dos leitores.
                        </p>
                      </div>

                      {/* Period Filter Buttons */}
                      <div className="flex items-center gap-1.5 bg-slate-100 dark:bg-slate-900 p-1 rounded-2xl border border-slate-200 dark:border-slate-800 shrink-0 self-start sm:self-auto">
                        <button
                          type="button"
                          onClick={() => setAnalyticsPeriod('today')}
                          className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all cursor-pointer ${
                            analyticsPeriod === 'today'
                              ? 'bg-white dark:bg-[#111C2E] text-[#0B1E36] dark:text-white shadow-xs'
                              : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
                          }`}
                        >
                          Hoje
                        </button>
                        <button
                          type="button"
                          onClick={() => setAnalyticsPeriod('7d')}
                          className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all cursor-pointer ${
                            analyticsPeriod === '7d'
                              ? 'bg-white dark:bg-[#111C2E] text-[#0B1E36] dark:text-white shadow-xs'
                              : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
                          }`}
                        >
                          Últimos 7 dias
                        </button>
                        <button
                          type="button"
                          onClick={() => setAnalyticsPeriod('30d')}
                          className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all cursor-pointer ${
                            analyticsPeriod === '30d'
                              ? 'bg-white dark:bg-[#111C2E] text-[#0B1E36] dark:text-white shadow-xs'
                              : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
                          }`}
                        >
                          Últimos 30 dias
                        </button>

                        <button
                          type="button"
                          onClick={() => fetchAnalytics(analyticsPeriod)}
                          className="p-1.5 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 transition-colors ml-1 cursor-pointer"
                          title="Atualizar dados agora"
                        >
                          <RefreshCw className={`w-3.5 h-3.5 ${isLoadingAnalytics ? 'animate-spin text-orange-500' : ''}`} />
                        </button>
                      </div>
                    </div>

                    {/* 3 Cards de Resumo */}
                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                      {/* Card 1: Visualizações Totais */}
                      <div className="p-5 rounded-2xl bg-white dark:bg-[#131F33] border border-slate-200 dark:border-slate-800 shadow-xs relative overflow-hidden">
                        <div className="flex items-center justify-between mb-3">
                          <span className="text-xs font-bold uppercase tracking-wider text-slate-400">
                            Visualizações Totais
                          </span>
                          <div className="w-8 h-8 rounded-xl bg-blue-50 dark:bg-blue-950/60 text-blue-600 dark:text-blue-400 flex items-center justify-center">
                            <Eye className="w-4 h-4" />
                          </div>
                        </div>
                        <div className="text-2xl sm:text-3xl font-extrabold text-[#0B1E36] dark:text-white tracking-tight">
                          {analyticsData?.totalViews ? analyticsData.totalViews.toLocaleString('pt-BR') : '...'}
                        </div>
                        <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-1 flex items-center gap-1">
                          <span className="inline-block w-1.5 h-1.5 rounded-full bg-emerald-500"></span>
                          {analyticsPeriod === 'today' ? 'Páginas lidas hoje' : 'Total acumulado no período'}
                        </p>
                      </div>

                      {/* Card 2: Visitantes Únicos */}
                      <div className="p-5 rounded-2xl bg-white dark:bg-[#131F33] border border-slate-200 dark:border-slate-800 shadow-xs relative overflow-hidden">
                        <div className="flex items-center justify-between mb-3">
                          <span className="text-xs font-bold uppercase tracking-wider text-slate-400">
                            Visitantes Únicos
                          </span>
                          <div className="w-8 h-8 rounded-xl bg-emerald-50 dark:bg-emerald-950/60 text-emerald-600 dark:text-emerald-400 flex items-center justify-center">
                            <Users className="w-4 h-4" />
                          </div>
                        </div>
                        <div className="text-2xl sm:text-3xl font-extrabold text-[#0B1E36] dark:text-white tracking-tight">
                          {analyticsData?.uniqueVisitors ? analyticsData.uniqueVisitors.toLocaleString('pt-BR') : '...'}
                        </div>
                        <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-1">
                          Baseado em sessão simples no navegador
                        </p>
                      </div>

                      {/* Card 3: Melhor Horário de Acesso */}
                      <div className="p-5 rounded-2xl bg-white dark:bg-[#131F33] border border-slate-200 dark:border-slate-800 shadow-xs relative overflow-hidden">
                        <div className="flex items-center justify-between mb-3">
                          <span className="text-xs font-bold uppercase tracking-wider text-slate-400">
                            Melhor Horário de Acesso
                          </span>
                          <div className="w-8 h-8 rounded-xl bg-orange-50 dark:bg-orange-950/60 text-[#FF6B00] flex items-center justify-center">
                            <Clock className="w-4 h-4" />
                          </div>
                        </div>
                        <div className="text-2xl sm:text-3xl font-extrabold text-[#FF6B00] tracking-tight">
                          {analyticsData?.bestTime || '19h às 21h'}
                        </div>
                        <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-1">
                          Pico de conversão e intenção de compra
                        </p>
                      </div>
                    </div>

                    {/* Gráfico de Barras em CSS Puro */}
                    <div className="p-5 rounded-2xl bg-white dark:bg-[#131F33] border border-slate-200 dark:border-slate-800 space-y-4">
                      <div className="flex items-center justify-between">
                        <div className="space-y-0.5">
                          <h4 className="text-sm font-bold text-[#0B1E36] dark:text-white flex items-center gap-2">
                            <TrendingUp className="w-4 h-4 text-sky-500" />
                            <span>Evolução de Visitas</span>
                          </h4>
                          <p className="text-[11px] text-slate-400">
                            {analyticsPeriod === 'today'
                              ? 'Visualizações hora a hora (hoje)'
                              : `Volume de acessos diários nos últimos ${analyticsPeriod === '7d' ? '7' : '30'} dias`}
                          </p>
                        </div>
                        <span className="text-[10px] font-extrabold text-sky-600 dark:text-sky-400 bg-sky-50 dark:bg-sky-950/60 px-2 py-0.5 rounded-md border border-sky-200/50 dark:border-sky-800 hidden sm:inline-block">
                          CSS Puro · Zero Scripts Pesados
                        </span>
                      </div>

                      {analyticsData?.history && analyticsData.history.length > 0 ? (
                        <div className="pt-2">
                          {/* CSS Bar Chart Container */}
                          <div className="h-44 sm:h-52 flex items-end gap-1.5 sm:gap-2.5 px-2 pb-2 border-b border-slate-200 dark:border-slate-800">
                            {(() => {
                              const maxViews = Math.max(...analyticsData.history.map((h) => h.views), 1);
                              return analyticsData.history.map((bar, idx) => {
                                const heightPercent = Math.max(6, Math.round((bar.views / maxViews) * 100));
                                return (
                                  <div
                                    key={idx}
                                    className="flex-1 flex flex-col items-center h-full justify-end group relative"
                                  >
                                    {/* Tooltip on hover */}
                                    <div className="opacity-0 group-hover:opacity-100 transition-opacity absolute -top-8 z-20 pointer-events-none bg-slate-900 text-white text-[10px] font-bold py-1 px-2 rounded shadow-lg whitespace-nowrap">
                                      {bar.label}: {bar.views.toLocaleString('pt-BR')} visitas
                                    </div>

                                    {/* Pure CSS Bar with sleek gradient */}
                                    <div
                                      style={{ height: `${heightPercent}%` }}
                                      className="w-full rounded-t-md bg-gradient-to-t from-[#0B1E36] to-sky-500 dark:from-sky-800 dark:to-sky-400 group-hover:brightness-125 transition-all cursor-pointer relative"
                                    >
                                      <div className="w-full h-1 bg-white/30 rounded-t-md" />
                                    </div>

                                    {/* Bottom label */}
                                    <span className="text-[10px] text-slate-400 dark:text-slate-500 mt-2 block truncate w-full text-center">
                                      {bar.label}
                                    </span>
                                  </div>
                                );
                              });
                            })()}
                          </div>
                        </div>
                      ) : (
                        <div className="py-12 text-center text-xs text-slate-400">
                          Carregando dados de evolução...
                        </div>
                      )}
                    </div>

                    {/* Tabela Top 10 Posts Mais Lidos */}
                    <div className="p-5 rounded-2xl bg-white dark:bg-[#131F33] border border-slate-200 dark:border-slate-800 space-y-4">
                      <div className="flex items-center justify-between">
                        <h4 className="text-sm font-bold text-[#0B1E36] dark:text-white flex items-center gap-2">
                          <FileText className="w-4 h-4 text-orange-500" />
                          <span>Top 10 Posts Mais Lidos</span>
                        </h4>
                        <span className="text-[11px] font-medium text-slate-400">Classificação por audiência</span>
                      </div>

                      <div className="overflow-x-auto">
                        <table className="w-full text-left text-xs">
                          <thead>
                            <tr className="border-b border-slate-200 dark:border-slate-800 text-[11px] uppercase tracking-wider text-slate-400">
                              <th className="py-2.5 px-3 w-10 text-center font-bold">#</th>
                              <th className="py-2.5 px-3 font-bold">Artigo / Conteúdo</th>
                              <th className="py-2.5 px-3 font-bold hidden sm:table-cell">Categoria</th>
                              <th className="py-2.5 px-3 font-bold text-right">Visualizações</th>
                              <th className="py-2.5 px-3 font-bold w-32 hidden md:table-cell">% Tráfego</th>
                            </tr>
                          </thead>
                          <tbody className="divide-y divide-slate-100 dark:divide-slate-800/60 font-medium">
                            {analyticsData?.topPosts?.map((post, idx) => (
                              <tr
                                key={post.id || idx}
                                className="hover:bg-slate-50/70 dark:hover:bg-slate-800/40 transition-colors"
                              >
                                <td className="py-3 px-3 text-center">
                                  <span
                                    className={`inline-flex items-center justify-center w-5 h-5 rounded-full text-[10px] font-extrabold ${
                                      idx === 0
                                        ? 'bg-amber-100 text-amber-800 dark:bg-amber-950 dark:text-amber-300'
                                        : idx === 1
                                        ? 'bg-slate-200 text-slate-700 dark:bg-slate-800 dark:text-slate-300'
                                        : idx === 2
                                        ? 'bg-orange-100 text-orange-800 dark:bg-orange-950 dark:text-orange-300'
                                        : 'text-slate-400'
                                    }`}
                                  >
                                    {idx + 1}
                                  </span>
                                </td>
                                <td className="py-3 px-3">
                                  <div className="font-bold text-slate-900 dark:text-slate-100 line-clamp-1">
                                    {post.title}
                                  </div>
                                </td>
                                <td className="py-3 px-3 hidden sm:table-cell">
                                  <span className="px-2 py-0.5 rounded text-[10px] font-semibold bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 capitalize">
                                    {post.category}
                                  </span>
                                </td>
                                <td className="py-3 px-3 text-right font-extrabold text-[#0B1E36] dark:text-white">
                                  {post.views.toLocaleString('pt-BR')}
                                </td>
                                <td className="py-3 px-3 hidden md:table-cell">
                                  <div className="flex items-center gap-2">
                                    <div className="flex-1 bg-slate-100 dark:bg-slate-800 h-2 rounded-full overflow-hidden">
                                      <div
                                        style={{ width: `${Math.min(100, Math.max(5, post.percent))}%` }}
                                        className="bg-[#FF6B00] h-full rounded-full"
                                      />
                                    </div>
                                    <span className="text-[11px] font-semibold text-slate-500 w-8 text-right">
                                      {post.percent}%
                                    </span>
                                  </div>
                                </td>
                              </tr>
                            ))}
                          </tbody>
                        </table>
                      </div>
                    </div>

                    {/* Origem do Tráfego & Dispositivos */}
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      {/* Origem do Tráfego */}
                      <div className="p-5 rounded-2xl bg-white dark:bg-[#131F33] border border-slate-200 dark:border-slate-800 space-y-4">
                        <h4 className="text-sm font-bold text-[#0B1E36] dark:text-white flex items-center gap-2">
                          <Globe className="w-4 h-4 text-emerald-500" />
                          <span>Origem do Tráfego</span>
                        </h4>

                        <div className="space-y-3 pt-1">
                          {/* Google */}
                          <div className="space-y-1.5">
                            <div className="flex items-center justify-between text-xs">
                              <span className="font-semibold text-slate-700 dark:text-slate-300 flex items-center gap-1.5">
                                <span className="w-2.5 h-2.5 rounded-full bg-blue-500"></span>
                                Google (Busca Orgânica & IAs)
                              </span>
                              <span className="font-bold text-slate-900 dark:text-white">
                                {analyticsData?.trafficSources?.google?.percent || 0}% ({analyticsData?.trafficSources?.google?.count.toLocaleString('pt-BR')})
                              </span>
                            </div>
                            <div className="w-full bg-slate-100 dark:bg-slate-800 h-2.5 rounded-full overflow-hidden">
                              <div
                                style={{ width: `${analyticsData?.trafficSources?.google?.percent || 0}%` }}
                                className="h-full bg-blue-500 rounded-full"
                              />
                            </div>
                          </div>

                          {/* Redes Sociais */}
                          <div className="space-y-1.5">
                            <div className="flex items-center justify-between text-xs">
                              <span className="font-semibold text-slate-700 dark:text-slate-300 flex items-center gap-1.5">
                                <span className="w-2.5 h-2.5 rounded-full bg-purple-500"></span>
                                Redes Sociais (Instagram, WhatsApp, TikTok)
                              </span>
                              <span className="font-bold text-slate-900 dark:text-white">
                                {analyticsData?.trafficSources?.social?.percent || 0}% ({analyticsData?.trafficSources?.social?.count.toLocaleString('pt-BR')})
                              </span>
                            </div>
                            <div className="w-full bg-slate-100 dark:bg-slate-800 h-2.5 rounded-full overflow-hidden">
                              <div
                                style={{ width: `${analyticsData?.trafficSources?.social?.percent || 0}%` }}
                                className="h-full bg-purple-500 rounded-full"
                              />
                            </div>
                          </div>

                          {/* Direto */}
                          <div className="space-y-1.5">
                            <div className="flex items-center justify-between text-xs">
                              <span className="font-semibold text-slate-700 dark:text-slate-300 flex items-center gap-1.5">
                                <span className="w-2.5 h-2.5 rounded-full bg-emerald-500"></span>
                                Direto / Favoritos
                              </span>
                              <span className="font-bold text-slate-900 dark:text-white">
                                {analyticsData?.trafficSources?.direct?.percent || 0}% ({analyticsData?.trafficSources?.direct?.count.toLocaleString('pt-BR')})
                              </span>
                            </div>
                            <div className="w-full bg-slate-100 dark:bg-slate-800 h-2.5 rounded-full overflow-hidden">
                              <div
                                style={{ width: `${analyticsData?.trafficSources?.direct?.percent || 0}%` }}
                                className="h-full bg-emerald-500 rounded-full"
                              />
                            </div>
                          </div>
                        </div>
                      </div>

                      {/* Dispositivos (Mobile vs Desktop) */}
                      <div className="p-5 rounded-2xl bg-white dark:bg-[#131F33] border border-slate-200 dark:border-slate-800 space-y-4">
                        <h4 className="text-sm font-bold text-[#0B1E36] dark:text-white flex items-center gap-2">
                          <Smartphone className="w-4 h-4 text-orange-500" />
                          <span>Dispositivos (Mobile vs Desktop)</span>
                        </h4>

                        <div className="pt-2 space-y-4">
                          {/* Visual split progress bar */}
                          <div className="w-full h-3 rounded-full bg-slate-100 dark:bg-slate-800 overflow-hidden flex">
                            <div
                              style={{ width: `${analyticsData?.devices?.mobile?.percent || 70}%` }}
                              className="bg-[#FF6B00] h-full"
                              title={`Mobile: ${analyticsData?.devices?.mobile?.percent}%`}
                            />
                            <div
                              style={{ width: `${analyticsData?.devices?.desktop?.percent || 30}%` }}
                              className="bg-sky-500 h-full"
                              title={`Desktop: ${analyticsData?.devices?.desktop?.percent}%`}
                            />
                          </div>

                          <div className="grid grid-cols-2 gap-3 pt-1">
                            <div className="p-3 rounded-xl bg-orange-50 dark:bg-orange-950/30 border border-orange-200/60 dark:border-orange-900/40">
                              <div className="flex items-center gap-1.5 text-xs text-orange-800 dark:text-orange-300 font-semibold mb-1">
                                <Smartphone className="w-3.5 h-3.5" />
                                <span>Mobile</span>
                              </div>
                              <div className="text-xl font-extrabold text-[#0B1E36] dark:text-white">
                                {analyticsData?.devices?.mobile?.percent || 0}%
                              </div>
                              <div className="text-[10px] text-slate-500 dark:text-slate-400 mt-0.5">
                                {analyticsData?.devices?.mobile?.count.toLocaleString('pt-BR')} acessos
                              </div>
                            </div>

                            <div className="p-3 rounded-xl bg-sky-50 dark:bg-sky-950/30 border border-sky-200/60 dark:border-sky-900/40">
                              <div className="flex items-center gap-1.5 text-xs text-sky-800 dark:text-sky-300 font-semibold mb-1">
                                <Monitor className="w-3.5 h-3.5" />
                                <span>Desktop</span>
                              </div>
                              <div className="text-xl font-extrabold text-[#0B1E36] dark:text-white">
                                {analyticsData?.devices?.desktop?.percent || 0}%
                              </div>
                              <div className="text-[10px] text-slate-500 dark:text-slate-400 mt-0.5">
                                {analyticsData?.devices?.desktop?.count.toLocaleString('pt-BR')} acessos
                              </div>
                            </div>
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                )}

                {/* Tab: Settings */}
                {activeTab === 'settings' && (
                  <div className="space-y-4">
                    <h3 className="text-xl font-bold text-[#0B1E36] dark:text-white">
                      Configurações de SEO e Afiliados
                    </h3>
                    <div className="p-4 rounded-xl bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 space-y-3 text-xs">
                      <div>
                        <label className="font-bold block mb-1">Tag de Afiliado Mercado Livre Padrão:</label>
                        <input
                          type="text"
                          defaultValue="teachei-20"
                          className="w-full p-2.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800"
                        />
                      </div>
                      <div>
                        <label className="font-bold block mb-1">Região Padrão para GEO:</label>
                        <input
                          type="text"
                          defaultValue="Brasil (BR) · Voltagens 127V/220V"
                          disabled
                          className="w-full p-2.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-100 dark:bg-slate-800/50"
                        />
                      </div>
                    </div>
                  </div>
                )}
              </>
            )}
          </main>
        </div>
      </div>
    </div>
  );
};
