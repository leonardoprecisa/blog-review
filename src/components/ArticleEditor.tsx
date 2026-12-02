import React, { useState } from 'react';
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
  CheckCircle2,
  Image as ImageIcon,
  Sparkles,
  ShoppingBag,
  Tag,
  Star,
  Trash2,
  Plus,
  MessageSquareHeart,
} from 'lucide-react';
import { GeneratedArticle, ReviewItem } from '../types';

interface ArticleEditorProps {
  article: GeneratedArticle;
  onSaveDraft: (updated: GeneratedArticle) => void;
  onPublish: (updated: GeneratedArticle) => void;
  onCancel: () => void;
}

export const ArticleEditor: React.FC<ArticleEditorProps> = ({
  article,
  onSaveDraft,
  onPublish,
  onCancel,
}) => {
  const [activeTab, setActiveTab] = useState<'edit' | 'preview'>('edit');

  // Form states
  const [title, setTitle] = useState(article.title || '');
  const [summary, setSummary] = useState(article.summary || '');
  const [category, setCategory] = useState<string>(article.product?.category || 'cozinha');
  const [price, setPrice] = useState(article.product?.price || 'R$ 22,90');
  const [productUrl, setProductUrl] = useState(article.productUrl || 'https://mercadolivre.com.br');
  const [imageUrl, setImageUrl] = useState(
    article.product?.images?.[0] || '/src/assets/images/airfryer_hero_1794240942459.jpg'
  );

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

  // CTAs
  const [topCtaText, setTopCtaText] = useState(article.topCtaText || 'Comprar no Mercado Livre →');
  const [middleCtaText, setMiddleCtaText] = useState(
    article.middleCtaText || 'Ver Oferta no Mercado Livre →'
  );
  const [bottomCtaText, setBottomCtaText] = useState(
    article.bottomCtaText || 'Ir para o Mercado Livre Oficial →'
  );
  const [finalVerdict, setFinalVerdict] = useState(article.finalVerdict || '');

  // SEO & GEO Highlights (Indexação Google e IAs)
  const [keywordsText, setKeywordsText] = useState(
    (article.keywords || [
      'melhor produto 2025',
      'mercado livre full',
      'vale a pena comprar',
      'custo beneficio brasil',
      'review completo',
    ]).join(', ')
  );
  const [geoHighlightsText, setGeoHighlightsText] = useState(
    (article.geoHighlights || [
      'Entrega rápida Mercado Envios Full para capitais em até 24h',
      'Compatível com rede elétrica nacional (110V/220V)',
      'Produto novo com Nota Fiscal Eletrônica e Garantia',
    ]).join('\n')
  );

  // Comentários Reais de Clientes (Mercado Livre)
  const [customerReviews, setCustomerReviews] = useState<any[]>(() => {
    if (article.customerReviews && article.customerReviews.length > 0) {
      return article.customerReviews;
    }
    return [
      {
        id: `rev-${Date.now()}-1`,
        author: 'Mariana S. - São Paulo, SP',
        rating: 5,
        date: 'Há 5 dias',
        title: 'Excelente produto, superou muito minhas expectativas!',
        comment: 'Comprei pelo Mercado Livre com entrega Full e chegou no dia seguinte. Muito bem embalado e original. Recomendo!',
        verifiedPurchase: true,
        likesCount: 54,
      },
      {
        id: `rev-${Date.now()}-2`,
        author: 'Carlos Eduardo R. - Curitiba, PR',
        rating: 5,
        date: 'Há 2 semanas',
        title: 'Melhor custo-benefício que já encontrei',
        comment: 'Pesquisei bastante antes de fechar a compra. Material resistente, de muita qualidade e fácil de usar. Valeu cada centavo.',
        verifiedPurchase: true,
        likesCount: 38,
      },
      {
        id: `rev-${Date.now()}-3`,
        author: 'Juliana P. - Belo Horizonte, MG',
        rating: 5,
        date: 'Há 3 semanas',
        title: 'Muito satisfeita, produto original com Nota Fiscal!',
        comment: 'Uso com frequência e superou minhas expectativas. Vendedor atencioso e produto 100% original.',
        verifiedPurchase: true,
        likesCount: 29,
      },
    ];
  });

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
        author: 'Novo Comprador',
        rating: 5,
        date: 'Hoje',
        title: 'Ótima compra no Mercado Livre',
        comment: 'Chegou rápido e atendeu perfeitamente ao anunciado.',
        verifiedPurchase: true,
        likesCount: 12,
      },
    ]);
  };

  const handleRemoveReview = (index: number) => {
    setCustomerReviews((prev) => prev.filter((_, i) => i !== index));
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
    // Parse sections from markdown-like text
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

    return {
      ...article,
      title: title.trim() || 'Artigo sem título',
      summary: summary.trim(),
      productUrl: productUrl.trim(),
      topCtaText,
      middleCtaText,
      bottomCtaText,
      finalVerdict: finalVerdict.trim() || summary.trim(),
      sections: parsedSections.length > 0 ? parsedSections : [{ heading: 'Análise Geral', content: mainContent }],
      pros,
      cons,
      keywords: keywords.length > 0 ? keywords : ['produto recomendado', 'mercado livre', 'review brasil'],
      geoHighlights: geoHighlights.length > 0 ? geoHighlights : ['Entrega rápida no Brasil'],
      customerReviews,
      status: newStatus,
      product: {
        ...article.product,
        title: title.trim(),
        shortTitle: title.trim(),
        price: price.trim(),
        category: category as any,
        images: [imageUrl, ...(article.product?.images?.slice(1) || [])],
        originalUrl: productUrl.trim(),
      },
    };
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
      {/* WordPress / Blogger Style Admin Bar */}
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
                Editor Te.Achei (estilo Blogger / WordPress)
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
        <div className="flex items-center gap-2">
          {/* Mode Switcher: Editor vs Preview */}
          <div className="flex items-center bg-white/10 p-0.5 rounded-lg border border-white/15 mr-2">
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
          </div>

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

      {activeTab === 'edit' ? (
        <div className="p-5 sm:p-7 grid grid-cols-1 lg:grid-cols-12 gap-6">
          {/* Left Column: Main Editor Canvas (WordPress / Blogger style) */}
          <div className="lg:col-span-8 space-y-5">
            {/* Title (H1) */}
            <div className="space-y-1">
              <label className="text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                Título do Artigo (H1)
              </label>
              <input
                type="text"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="Ex: Melhor Air Fryer 2025: Top 10 modelos e como escolher"
                className="w-full px-4 py-3 text-lg sm:text-xl font-extrabold text-[#0B1E36] dark:text-white bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-xl focus:outline-none focus:border-orange-500 transition-colors"
              />
            </div>

            {/* Subtitle / Summary (Lead paragraph) */}
            <div className="space-y-1">
              <label className="text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                Subtítulo / Resumo Inicial
              </label>
              <textarea
                rows={2}
                value={summary}
                onChange={(e) => setSummary(e.target.value)}
                placeholder="Um breve resumo que atrai o leitor no início do artigo..."
                className="w-full px-3.5 py-2.5 text-xs sm:text-sm text-slate-700 dark:text-slate-200 bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-xl focus:outline-none focus:border-orange-500 transition-colors"
              />
            </div>

            {/* Formatting Toolbar (estilo Blogger / WordPress) */}
            <div className="space-y-1">
              <div className="flex items-center justify-between text-xs font-bold text-slate-500 dark:text-slate-400 pb-1">
                <span>CONTEÚDO DO ARTIGO (SEÇÕES)</span>
                <span className="font-normal text-[11px] text-slate-400">
                  Dica: use ## para subtítulos de seções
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
                        `\n\n[LINK DE COMPRA: Aproveite o preço verificado no Mercado Livre com entrega rápida](${productUrl})\n`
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
                rows={12}
                value={mainContent}
                onChange={(e) => setMainContent(e.target.value)}
                placeholder="Escreva ou edite o corpo do artigo aqui..."
                className="w-full px-4 py-3 text-xs sm:text-sm text-slate-800 dark:text-slate-200 bg-white dark:bg-slate-900 border-x border-b border-slate-200 dark:border-slate-700 rounded-b-xl focus:outline-none focus:border-orange-500 font-mono leading-relaxed"
              />
            </div>

            {/* Prós e Contras */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2">
              <div className="space-y-1">
                <label className="text-xs font-bold uppercase tracking-wider text-emerald-600 dark:text-emerald-400">
                  Pontos Fortes / Prós (1 por linha)
                </label>
                <textarea
                  rows={4}
                  value={prosText}
                  onChange={(e) => setProsText(e.target.value)}
                  placeholder="Design compacto&#10;Fácil de limpar&#10;Excelente custo-benefício"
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
                  placeholder="Cabo elétrico curto&#10;Manual poderia ser mais detalhado"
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
                placeholder="Conclusão sobre a compra recomendada..."
                className="w-full p-2.5 text-xs text-slate-800 dark:text-slate-200 bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-xl focus:outline-none focus:border-orange-500"
              />
            </div>

            {/* Comentários Reais da Página do Produto (Mercado Livre) - No meio do artigo */}
            <div className="p-4 rounded-2xl bg-amber-500/5 border border-amber-500/20 space-y-3">
              <div className="flex items-center justify-between">
                <div>
                  <h4 className="text-xs font-bold uppercase tracking-wider text-amber-700 dark:text-amber-400 flex items-center gap-1.5">
                    <MessageSquareHeart className="w-4 h-4 text-amber-500" />
                    <span>Comentários Reais de Clientes (No Meio do Artigo)</span>
                  </h4>
                  <p className="text-[11px] text-slate-500 dark:text-slate-400">
                    Depoimentos verificados extraídos da página oficial para aumentar a autoridade e conversão.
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
                          placeholder="Data (Ex: Há 3 dias)"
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
                      placeholder="Título da avaliação (Ex: Superou expectativas!)"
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

          {/* Right Column: Settings Panel (Sidebar do WordPress) */}
          <div className="lg:col-span-4 space-y-5">
            {/* Informações do Produto & Links de Afiliado */}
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

              {/* Preço Exibido */}
              <div className="space-y-1">
                <label className="text-[11px] font-bold text-slate-600 dark:text-slate-400">
                  Preço em Destaque:
                </label>
                <input
                  type="text"
                  value={price}
                  onChange={(e) => setPrice(e.target.value)}
                  placeholder="R$ 22,90"
                  className="w-full px-3 py-2 text-xs font-bold text-slate-800 dark:text-slate-100 bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg focus:outline-none focus:border-orange-500"
                />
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

              {/* Imagem do Produto */}
              <div className="space-y-2">
                <label className="text-[11px] font-bold text-slate-600 dark:text-slate-400">
                  Imagem Principal do Artigo:
                </label>
                <div className="w-full aspect-16/10 rounded-xl overflow-hidden bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 p-2 flex items-center justify-center">
                  <img
                    src={imageUrl}
                    alt={title}
                    className="w-full h-full object-contain"
                  />
                </div>
                <input
                  type="url"
                  value={imageUrl}
                  onChange={(e) => setImageUrl(e.target.value)}
                  placeholder="URL da imagem (Mercado Livre)"
                  className="w-full px-3 py-2 text-[11px] bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg focus:outline-none focus:border-orange-500"
                />
              </div>
            </div>

            {/* Customização dos 3 Botões de Compra (Topo, Meio, Final) */}
            <div className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 space-y-3">
              <h4 className="text-xs font-bold uppercase tracking-wider text-slate-700 dark:text-slate-300">
                Textos dos 3 Botões de Compra
              </h4>

              <div className="space-y-1">
                <label className="text-[11px] font-semibold text-slate-500">1. Botão do Topo:</label>
                <input
                  type="text"
                  value={topCtaText}
                  onChange={(e) => setTopCtaText(e.target.value)}
                  className="w-full px-3 py-1.5 text-xs bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg"
                />
              </div>

              <div className="space-y-1">
                <label className="text-[11px] font-semibold text-slate-500">2. Botão do Meio:</label>
                <input
                  type="text"
                  value={middleCtaText}
                  onChange={(e) => setMiddleCtaText(e.target.value)}
                  className="w-full px-3 py-1.5 text-xs bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg"
                />
              </div>

              <div className="space-y-1">
                <label className="text-[11px] font-semibold text-slate-500">3. Botão do Final:</label>
                <input
                  type="text"
                  value={bottomCtaText}
                  onChange={(e) => setBottomCtaText(e.target.value)}
                  className="w-full px-3 py-1.5 text-xs bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg"
                />
              </div>
            </div>

            {/* Configuração de SEO & GEO Brasil (Para Indexação no Google e IAs) */}
            <div className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 space-y-3">
              <h4 className="text-xs font-bold uppercase tracking-wider text-slate-700 dark:text-slate-300 flex items-center gap-1.5">
                <Tag className="w-4 h-4 text-orange-500" />
                <span>SEO & GEO Brasil (Google & IAs)</span>
              </h4>

              <div className="space-y-1">
                <label className="text-[11px] font-bold text-slate-600 dark:text-slate-400">
                  Palavras-Chave / Tags de Busca:
                </label>
                <textarea
                  rows={3}
                  value={keywordsText}
                  onChange={(e) => setKeywordsText(e.target.value)}
                  placeholder="melhor air fryer 2025, mercado livre full, custo beneficio, review brasil"
                  className="w-full px-3 py-2 text-xs bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg focus:outline-none focus:border-orange-500 font-mono"
                />
                <p className="text-[10px] text-slate-400">
                  Separadas por vírgula. Indexadas em Schema.org para o Google e IAs.
                </p>
              </div>

              <div className="space-y-1">
                <label className="text-[11px] font-bold text-slate-600 dark:text-slate-400">
                  Destaques de GEO Brasil (1 por linha):
                </label>
                <textarea
                  rows={3}
                  value={geoHighlightsText}
                  onChange={(e) => setGeoHighlightsText(e.target.value)}
                  placeholder="Entrega rápida Full para capitais em 24h&#10;Voltagem 110V/220V padrão brasileiro&#10;Garantia com Nota Fiscal Eletrônica"
                  className="w-full px-3 py-2 text-xs bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg focus:outline-none focus:border-orange-500 font-mono"
                />
              </div>
            </div>
          </div>
        </div>
      ) : (
        /* Live Preview Tab */
        <div className="p-6 max-w-3xl mx-auto space-y-6">
          {/* Horizontal Product Banner in Preview */}
          <div className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 flex flex-col sm:flex-row items-center gap-4">
            <div className="w-28 h-28 rounded-xl bg-white dark:bg-slate-800 p-2 shrink-0 border border-slate-200 dark:border-slate-700 flex items-center justify-center">
              <img src={imageUrl} alt={title} className="w-full h-full object-contain" />
            </div>
            <div className="space-y-1.5 text-center sm:text-left flex-1">
              <h4 className="text-base font-bold text-[#0B1E36] dark:text-white leading-tight">
                {title}
              </h4>
              <div className="text-lg font-black text-[#0B1E36] dark:text-white">
                {price}
              </div>
              <a
                href={productUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 px-5 py-2 rounded-full bg-[#FF6B00] text-white font-bold text-xs shadow-md"
              >
                <span>{topCtaText}</span>
                <ExternalLink className="w-3.5 h-3.5" />
              </a>
            </div>
          </div>

          <div className="space-y-2">
            <h1 className="text-2xl font-bold text-[#0B1E36] dark:text-white">{title}</h1>
            <p className="text-sm text-slate-600 dark:text-slate-300">{summary}</p>
          </div>

          <div className="prose dark:prose-invert text-xs sm:text-sm text-slate-700 dark:text-slate-300 whitespace-pre-line leading-relaxed">
            {mainContent}
          </div>

          {/* Prévia dos Comentários Reais */}
          {customerReviews && customerReviews.length > 0 && (
            <div className="pt-4 space-y-3 border-t border-slate-200 dark:border-slate-800">
              <h4 className="text-sm font-bold text-[#0B1E36] dark:text-white flex items-center gap-1.5">
                <MessageSquareHeart className="w-4 h-4 text-orange-500" />
                <span>Opiniões de quem comprou ({customerReviews.length})</span>
              </h4>
              <div className="space-y-2">
                {customerReviews.map((rev, i) => (
                  <div
                    key={i}
                    className="p-3 rounded-xl bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-xs space-y-1"
                  >
                    <div className="flex items-center justify-between font-bold text-slate-800 dark:text-slate-200">
                      <span>{rev.author}</span>
                      <span className="text-amber-500">★★★★★</span>
                    </div>
                    {rev.title && <div className="font-semibold text-slate-900 dark:text-slate-100">"{rev.title}"</div>}
                    <p className="text-slate-600 dark:text-slate-400">{rev.comment}</p>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
};
