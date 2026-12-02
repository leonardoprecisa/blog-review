import { CarouselProductItem, GeneratedArticle } from '../types';

function escapeHtml(text: string): string {
  return String(text || '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function safeUrl(raw: string, fallback = 'https://mercadolivre.com.br'): string {
  const trimmed = String(raw || '').trim();
  if (!trimmed) return fallback;
  if (trimmed.startsWith('/') || trimmed.startsWith('#')) return trimmed;
  try {
    const parsed = new URL(trimmed);
    if (parsed.protocol === 'http:' || parsed.protocol === 'https:') {
      return parsed.href;
    }
  } catch {
    // fallback below
  }
  return fallback;
}

export function resolveAssetUrl(rawUrl: string, baseUrl?: string): string {
  const cleaned = safeUrl(rawUrl, '');
  if (!cleaned) return '';
  if (cleaned.startsWith('/') && baseUrl) {
    const cleanBase = baseUrl.replace(/\/+$/, '');
    return `${cleanBase}${cleaned}`;
  }
  return cleaned;
}

function buildProductAltText(article: GeneratedArticle): string {
  const productName = (article.product?.shortTitle || article.product?.title || article.title || 'Produto').trim();
  const mainKeyword = (article.keywords?.[0] || '').trim();
  if (mainKeyword && !productName.toLowerCase().includes(mainKeyword.toLowerCase())) {
    return `Foto do produto ${productName} - ${mainKeyword}`;
  }
  return `Foto do produto ${productName}`;
}

export function buildArticleJsonLd(article: GeneratedArticle, baseUrl?: string): Record<string, any> {
  const origin = (baseUrl || 'https://teachei.com.br').replace(/\/+$/, '');
  const slug = article.slug || article.id || 'artigo';
  const mainImage = resolveAssetUrl(
    article.product?.images?.[0] || '/assets/aistudio/airfryer_hero_1794240942459.jpg',
    baseUrl
  );
  const priceDigits = (article.product?.price || '0').replace(/[^0-9,.]/g, '').replace(',', '.') || '0.00';
  const targetUrl = safeUrl(article.productUrl || article.product?.originalUrl || 'https://mercadolivre.com.br');

  const graph: Record<string, any>[] = [
    {
      '@type': 'Article',
      '@id': `${origin}/artigo/${slug}#article`,
      headline: article.title,
      description: article.metaDescription || article.summary,
      image: mainImage,
      datePublished: article.createdAt || new Date().toISOString(),
      dateModified: new Date().toISOString(),
      inLanguage: 'pt-BR',
      author: {
        '@type': 'Organization',
        name: 'Te.Achei - Recomendações e Reviews',
        url: origin,
      },
      publisher: {
        '@type': 'Organization',
        name: 'Te.Achei',
      },
      keywords: (article.keywords || []).join(', '),
    },
    {
      '@type': 'Product',
      '@id': `${origin}/artigo/${slug}#product`,
      name: article.product?.title || article.title,
      image: mainImage,
      description: article.summary,
      category: article.product?.category || 'geral',
      offers: {
        '@type': 'Offer',
        price: priceDigits,
        priceCurrency: 'BRL',
        availability: 'https://schema.org/InStock',
        url: targetUrl,
        seller: {
          '@type': 'Organization',
          name: article.product?.seller || 'Mercado Livre Oficial',
        },
      },
      aggregateRating: {
        '@type': 'AggregateRating',
        ratingValue: article.product?.rating || 4.8,
        reviewCount: article.product?.reviewCount || 100,
        bestRating: 5,
        worstRating: 1,
      },
    },
  ];

  if (article.faqs && article.faqs.length > 0) {
    graph.push({
      '@type': 'FAQPage',
      '@id': `${origin}/artigo/${slug}#faq`,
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

  return {
    '@context': 'https://schema.org',
    '@graph': graph,
  };
}

function getCarouselItems(article: GeneratedArticle, baseUrl?: string): CarouselProductItem[] {
  const mainItem: CarouselProductItem = {
    id: 'main-product',
    name: article.product?.shortTitle || article.product?.title || article.title,
    price: article.product?.price || 'Conferir preço',
    url: safeUrl(article.productUrl || article.product?.originalUrl || 'https://mercadolivre.com.br'),
    imageUrl: resolveAssetUrl(
      article.product?.images?.[0] || '/assets/aistudio/airfryer_hero_1794240942459.jpg',
      baseUrl
    ),
    badge: 'Produto Principal',
  };

  const configured = Array.isArray(article.comparativeProducts) ? article.comparativeProducts : [];
  if (configured.length === 0) {
    return [mainItem];
  }

  const normalized = configured.map((item) => ({
    ...item,
    url: safeUrl(item.url),
    imageUrl: resolveAssetUrl(item.imageUrl || mainItem.imageUrl, baseUrl),
  }));

  const hasMain = normalized.some(
    (c) => c.url === mainItem.url || c.name.trim().toLowerCase() === mainItem.name.trim().toLowerCase()
  );

  return hasMain ? normalized : [mainItem, ...normalized];
}

function renderComparativeCarouselHtml(
  items: CarouselProductItem[],
  ctaText: string,
  altText: string,
  sectionId?: string
): string {
  const cardsHtml = items
    .map(
      (prod) => `
      <div style="flex: 0 0 43%; min-width: 158px; max-width: 240px; scroll-snap-align: start; background: #ffffff; border: 1px solid #e2e8f0; border-radius: 14px; overflow: hidden; display: flex; flex-direction: column; justify-content: space-between; box-shadow: 0 2px 6px rgba(15, 23, 42, 0.06);">
        <div style="width: 100%; height: 145px; background: #f8fafc; overflow: hidden; position: relative;">
          <img src="${escapeHtml(prod.imageUrl)}" alt="${escapeHtml(`Foto do produto ${prod.name}`)}" style="width: 100%; height: 100%; object-fit: cover; display: block;" />
          ${
            prod.badge
              ? `<span style="position: absolute; top: 8px; left: 8px; background: #0b1e36; color: #ffffff; font-size: 11px; font-weight: 700; padding: 3px 8px; border-radius: 999px;">${escapeHtml(prod.badge)}</span>`
              : ''
          }
        </div>
        <div style="padding: 12px; display: flex; flex-direction: column; gap: 6px; flex: 1; justify-content: space-between;">
          <div>
            <div style="font-size: 15px; font-weight: 700; color: #0b1e36; line-height: 1.3; margin-bottom: 4px;">${escapeHtml(prod.name)}</div>
            <div style="font-size: 17px; font-weight: 800; color: #ff6b00;">${escapeHtml(prod.price)}</div>
          </div>
          <a href="${escapeHtml(prod.url)}" target="_blank" rel="noopener noreferrer nofollow" style="display: block; text-align: center; background: #ff6b00; color: #ffffff; text-decoration: none; font-size: 14px; font-weight: 800; padding: 10px 12px; border-radius: 999px; margin-top: 6px;">${escapeHtml(ctaText)}</a>
        </div>
      </div>`
    )
    .join('\n');

  return `
  <div ${sectionId ? `id="${escapeHtml(sectionId)}"` : ''} style="margin: 12px 0 22px 0;">
    <div style="display: flex; overflow-x: auto; gap: 12px; scroll-snap-type: x mandatory; -webkit-overflow-scrolling: touch; padding: 4px 2px 12px 2px;">
      ${cardsHtml}
    </div>
  </div>`;
}

export function compileCleanBloggerHtml(article: GeneratedArticle, baseUrl?: string): string {
  const currentYear = new Date().getFullYear();
  const globalCta = (article.ctaText || article.topCtaText || 'Ver Oferta no Mercado Livre →').trim();
  const altText = buildProductAltText(article);
  const mainUrl = safeUrl(article.productUrl || article.product?.originalUrl || 'https://mercadolivre.com.br');
  const mainPrice = article.product?.price || 'Consultar preço';
  const mainShortTitle = article.product?.shortTitle || article.product?.title || article.title;
  const mainImages = (
    article.product?.images && article.product.images.length > 0
      ? article.product.images
      : ['/assets/aistudio/airfryer_hero_1794240942459.jpg']
  ).map((img) => resolveAssetUrl(img, baseUrl));
  const uniqueImages = Array.from(new Set(mainImages)).filter(Boolean);

  const carouselItems = getCarouselItems(article, baseUrl);
  const sections = Array.isArray(article.sections) ? article.sections : [];
  const firstPartSections = sections.slice(0, 2);
  const secondPartSections = sections.slice(2);
  const pros = Array.isArray(article.pros) ? article.pros.filter(Boolean) : [];
  const cons = Array.isArray(article.cons) ? article.cons.filter(Boolean) : [];
  const rawSpecs =
    Array.isArray(article.specs) && article.specs.length > 0
      ? article.specs
      : Array.isArray(article.product?.specs)
      ? article.product.specs
      : [];
  const specs = rawSpecs.filter((s) => s.label && s.value);
  const geoList = Array.isArray(article.geoHighlights) ? article.geoHighlights.filter(Boolean) : [];
  const faqs = Array.isArray(article.faqs) ? article.faqs.filter((f) => f.question && f.answer) : [];
  const reviews = Array.isArray(article.customerReviews) ? article.customerReviews : [];

  const finalVerdict = (article.finalVerdict || '').trim();
  const keywords = Array.isArray(article.keywords) ? article.keywords.filter(Boolean) : [];

  // Índice Retrátil Automático tipo botão sanduíche no canto esquerdo pequeno (<details><summary>)
  const tocLinks: { href: string; label: string }[] = [
    { href: '#fotos-produto', label: `Galeria de Fotos (${currentYear})` },
  ];
  sections.forEach((sec, idx) => {
    tocLinks.push({ href: `#secao-${idx + 1}`, label: sec.heading });
  });
  if (pros.length > 0 || cons.length > 0) {
    tocLinks.push({ href: '#pros-contras', label: 'Pontos Fortes e Pontos a Considerar' });
  }
  if (specs.length > 0 || geoList.length > 0) {
    tocLinks.push({ href: '#ficha-tecnica', label: 'Ficha Técnica e Informações no Brasil' });
  }
  if (finalVerdict) {
    tocLinks.push({ href: '#veredito-final', label: 'Veredito Final' });
  }
  if (faqs.length > 0) {
    tocLinks.push({ href: '#perguntas-frequentes', label: 'Perguntas Frequentes (FAQ)' });
  }
  if (reviews.length > 0) {
    tocLinks.push({ href: '#comentarios-clientes', label: 'Comentários de Quem Comprou' });
  }
  tocLinks.push({ href: '#oferta-final', label: 'Comparativo e Oferta Final' });

  const tocHtml =
    article.generateToc !== false
      ? `
  <!-- ÍNDICE RETRÁTIL BOTÃO SANDUÍCHE (CANTO ESQUERDO PEQUENO) -->
  <style>details>summary::-webkit-details-marker{display:none;}</style>
  <div style="margin: 0 0 18px 0; text-align: left;">
    <details style="display: inline-block; max-width: 100%; text-align: left;">
      <summary style="list-style: none; display: inline-flex; align-items: center; gap: 7px; padding: 7px 12px; background: #0b1e36; color: #ffffff; border-radius: 10px; font-size: 13px; font-weight: 700; cursor: pointer; user-select: none; box-shadow: 0 2px 6px rgba(11, 30, 54, 0.16);">
        <span style="display: inline-flex; flex-direction: column; gap: 3px; width: 15px;">
          <span style="display: block; height: 2px; background: #ffffff; border-radius: 2px;"></span>
          <span style="display: block; height: 2px; background: #ff6b00; border-radius: 2px;"></span>
          <span style="display: block; height: 2px; background: #ffffff; border-radius: 2px;"></span>
        </span>
        <span>Índice</span>
      </summary>
      <div style="margin-top: 8px; background: #f8fafc; border: 1px solid #cbd5e1; border-radius: 12px; padding: 12px 16px; min-width: 240px;">
        <ul style="margin: 0; padding-left: 18px; list-style-type: disc;">
          ${tocLinks
            .map(
              (item) =>
                `<li style="font-size: 16px; line-height: 1.55; margin-bottom: 6px;"><a href="${escapeHtml(item.href)}" style="color: #0f4c81; text-decoration: underline; font-weight: 600;">${escapeHtml(item.label)}</a></li>`
            )
            .join('\n          ')}
        </ul>
      </div>
    </details>
  </div>`
      : '';

  // Galeria de Fotos + Selo 2026
  const galleryHtml = `
  <!-- 4. GALERIA DE FOTOS INTERNAS + SELO CRONOLÓGICO (${currentYear}) -->
  <div id="fotos-produto" style="margin: 0 0 28px 0;">
    <div style="display: flex; overflow-x: auto; gap: 12px; scroll-snap-type: x mandatory; -webkit-overflow-scrolling: touch; padding-bottom: 8px;">
      ${uniqueImages
        .map(
          (img) => `
      <div style="flex: 0 0 88%; max-width: 520px; scroll-snap-align: center; background: #ffffff; border: 1px solid #e2e8f0; border-radius: 16px; overflow: hidden; text-align: center; padding: 10px;">
        <img src="${escapeHtml(img)}" alt="${escapeHtml(altText)}" style="width: 100%; max-height: 360px; object-fit: contain; display: block; margin: 0 auto;" />
      </div>`
        )
        .join('\n      ')}
    </div>
    <div style="display: inline-block; margin-top: 10px; padding: 6px 14px; background: #fff7ed; border: 1px solid #fed7aa; border-radius: 999px; font-size: 14px; font-weight: 700; color: #9a3412;">
      📅 Atualizado em ${currentYear}
    </div>
  </div>`;

  // Parte 1 do texto editorial (H2 obrigatório, nunca H1)
  const part1Html = firstPartSections
    .map(
      (sec, idx) => `
  <h2 id="secao-${idx + 1}" style="font-size: 25px; font-weight: 800; color: #0b1e36; line-height: 1.3; margin: 28px 0 12px 0;">${escapeHtml(sec.heading)}</h2>
  <p style="font-size: 20px; line-height: 1.6; color: #1e293b; margin: 0 0 18px 0;">${escapeHtml(sec.content)}</p>`
    )
    .join('\n');

  // 6. Card de Compra Estático Central (simples, limpo e fixo do produto principal)
  const staticCenterCardHtml = `
  <!-- 6. CARD DE COMPRA ESTÁTICO CENTRAL -->
  <div style="margin: 28px 0; background: #ffffff; border: 1px solid #cbd5e1; border-radius: 16px; overflow: hidden; display: flex; flex-wrap: wrap; align-items: stretch; box-shadow: 0 4px 12px rgba(15, 23, 42, 0.06);">
    <div style="flex: 1 1 220px; min-height: 180px; background: #f8fafc; display: flex; align-items: center; justify-content: center;">
      <img src="${escapeHtml(uniqueImages[0])}" alt="${escapeHtml(altText)}" style="width: 100%; height: 100%; max-height: 230px; object-fit: cover; display: block;" />
    </div>
    <div style="flex: 1 1 240px; padding: 18px 20px; display: flex; flex-direction: column; justify-content: space-between; gap: 12px;">
      <div>
        <div style="font-size: 19px; font-weight: 800; color: #0b1e36; line-height: 1.3; margin-bottom: 6px;">${escapeHtml(mainShortTitle)}</div>
        <div style="font-size: 21px; font-weight: 800; color: #ff6b00;">${escapeHtml(mainPrice)}</div>
      </div>
      <a href="${escapeHtml(mainUrl)}" target="_blank" rel="noopener noreferrer nofollow" style="display: block; text-align: center; background: #ff6b00; color: #ffffff; text-decoration: none; font-size: 17px; font-weight: 800; padding: 13px 18px; border-radius: 999px;">${escapeHtml(globalCta)}</a>
    </div>
  </div>`;

  // 7. Continuação do Conteúdo + Prós e Contras
  const part2Html = secondPartSections
    .map(
      (sec, idx) => `
  <h2 id="secao-${idx + 3}" style="font-size: 25px; font-weight: 800; color: #0b1e36; line-height: 1.3; margin: 28px 0 12px 0;">${escapeHtml(sec.heading)}</h2>
  <p style="font-size: 20px; line-height: 1.6; color: #1e293b; margin: 0 0 18px 0;">${escapeHtml(sec.content)}</p>`
    )
    .join('\n');

  const prosConsHtml =
    pros.length > 0 || cons.length > 0
      ? `
  <div id="pros-contras" style="display: flex; flex-wrap: wrap; gap: 16px; margin: 26px 0;">
    ${
      pros.length > 0
        ? `
    <div style="flex: 1 1 260px; background: #ecfdf5; border: 1px solid #a7f3d0; border-radius: 16px; padding: 18px 20px;">
      <h2 style="font-size: 20px; font-weight: 800; color: #065f46; margin: 0 0 12px 0;">✓ Pontos Fortes (Prós)</h2>
      <ul style="margin: 0; padding-left: 20px; color: #064e3b;">
        ${pros.map((p) => `<li style="font-size: 19px; line-height: 1.6; margin-bottom: 8px;">${escapeHtml(p)}</li>`).join('\n        ')}
      </ul>
    </div>`
        : ''
    }
    ${
      cons.length > 0
        ? `
    <div style="flex: 1 1 260px; background: #fff1f2; border: 1px solid #fecdd3; border-radius: 16px; padding: 18px 20px;">
      <h2 style="font-size: 20px; font-weight: 800; color: #9f1239; margin: 0 0 12px 0;">! Pontos a Considerar (Contras)</h2>
      <ul style="margin: 0; padding-left: 20px; color: #881337;">
        ${cons.map((c) => `<li style="font-size: 19px; line-height: 1.6; margin-bottom: 8px;">${escapeHtml(c)}</li>`).join('\n        ')}
      </ul>
    </div>`
        : ''
    }
  </div>`
      : '';

  // 8. Ficha Técnica + Selos GEO Brasil
  const specsHtml =
    specs.length > 0
      ? `
  <h2 id="ficha-tecnica" style="font-size: 25px; font-weight: 800; color: #0b1e36; margin: 28px 0 12px 0;">Ficha Técnica Oficial</h2>
  <table style="width: 100%; border-collapse: collapse; background: #ffffff; border: 1px solid #e2e8f0; border-radius: 12px; overflow: hidden; margin-bottom: 18px;">
    <tbody>
      ${specs
        .map(
          (s, idx) => `
      <tr style="background: ${idx % 2 === 0 ? '#ffffff' : '#f8fafc'}; border-bottom: 1px solid #e2e8f0;">
        <td style="padding: 12px 14px; font-size: 17px; font-weight: 700; color: #475569; width: 42%;">${escapeHtml(s.label)}</td>
        <td style="padding: 12px 14px; font-size: 17px; font-weight: 600; color: #0f172a; text-align: right;">${escapeHtml(s.value)}</td>
      </tr>`
        )
        .join('')}
    </tbody>
  </table>`
      : '';

  const geoHtml =
    geoList.length > 0
      ? `
  <div ${specs.length === 0 ? 'id="ficha-tecnica"' : ''} style="display: flex; flex-wrap: wrap; gap: 10px; margin: 12px 0 28px 0;">
    ${geoList
      .map(
        (g) => `
    <div style="flex: 1 1 240px; display: flex; align-items: flex-start; gap: 10px; background: #ffffff; border: 1px solid #cbd5e1; border-radius: 12px; padding: 12px 14px;">
      <span style="display: inline-flex; align-items: center; justify-content: center; width: 22px; height: 22px; border-radius: 999px; background: #d1fae5; color: #047857; font-weight: 900; font-size: 13px; flex-shrink: 0;">✓</span>
      <span style="font-size: 16px; line-height: 1.45; color: #1e293b; font-weight: 600;">${escapeHtml(g)}</span>
    </div>`
      )
      .join('')}
  </div>`
      : '';

  // Veredito Final (abaixo da Ficha Técnica)
  const verdictHtml = finalVerdict
    ? `
  <!-- VEREDITO FINAL (ABAIXO DA FICHA TÉCNICA) -->
  <div id="veredito-final" style="background: #fff7ed; border: 1px solid #fed7aa; border-radius: 16px; padding: 18px 20px; margin: 18px 0 28px 0;">
    <div style="font-size: 18px; font-weight: 800; color: #0b1e36; margin-bottom: 8px;">🛡️ Veredito Te.Achei</div>
    <p style="font-size: 20px; line-height: 1.6; color: #1e293b; margin: 0;">${escapeHtml(finalVerdict)}</p>
  </div>`
    : '';

  // 9. Perguntas Frequentes (FAQ)
  const faqHtml =
    faqs.length > 0
      ? `
  <!-- PERGUNTAS FREQUENTES (FAQ) -->
  <div id="perguntas-frequentes" style="margin: 28px 0;">
    <h2 style="font-size: 25px; font-weight: 800; color: #0b1e36; margin: 0 0 14px 0;">Perguntas Frequentes</h2>
    ${faqs
      .map(
        (f) => `
    <div style="background: #ffffff; border: 1px solid #e2e8f0; border-radius: 14px; padding: 16px 18px; margin-bottom: 12px;">
      <div style="font-size: 19px; font-weight: 800; color: #0b1e36; margin-bottom: 8px;">${escapeHtml(f.question)}</div>
      <p style="font-size: 20px; line-height: 1.6; color: #334155; margin: 0;">${escapeHtml(f.answer)}</p>
    </div>`
      )
      .join('')}
  </div>`
      : '';

  // 10. Comentários de Clientes em tag <blockquote>
  const reviewsHtml =
    reviews.length > 0
      ? `
  <!-- COMENTÁRIOS DE CLIENTES (BLOCKQUOTE) -->
  <div id="comentarios-clientes" style="margin: 28px 0;">
    <h2 style="font-size: 25px; font-weight: 800; color: #0b1e36; margin: 0 0 14px 0;">Opiniões de Compradores</h2>
    ${reviews
      .map(
        (rev) => `
    <blockquote style="margin: 0 0 14px 0; padding: 16px 20px; background: #ffffff; border: 1px solid #e2e8f0; border-left: 5px solid #ff6b00; border-radius: 12px;">
      <div style="font-size: 16px; font-weight: 800; color: #0b1e36; margin-bottom: 4px;">${escapeHtml(rev.author)} · <span style="color: #f59e0b;">★★★★★</span></div>
      ${rev.title ? `<div style="font-size: 18px; font-weight: 700; color: #1e293b; margin-bottom: 6px;">"${escapeHtml(rev.title)}"</div>` : ''}
      <p style="font-size: 20px; line-height: 1.6; color: #334155; margin: 0;">${escapeHtml(rev.comment)}</p>
    </blockquote>`
      )
      .join('')}
  </div>`
      : '';

  // Palavras-Chave no final do artigo
  const keywordsHtml =
    keywords.length > 0
      ? `
  <!-- PALAVRAS-CHAVE NO FINAL DO ARTIGO -->
  <div id="palavras-chave" style="margin: 22px 0; display: flex; flex-wrap: wrap; gap: 8px; justify-content: center;">
    ${keywords
      .map(
        (kw) =>
          `<span style="display: inline-block; padding: 7px 13px; border-radius: 10px; background: #f8fafc; border: 1px solid #cbd5e1; font-size: 14px; font-weight: 700; color: #334155;">#${escapeHtml(kw)}</span>`
      )
      .join('\n    ')}
  </div>`
      : '';

  // JSON-LD oculto
  const jsonLdObj = buildArticleJsonLd(article, baseUrl);
  const safeJsonLd = JSON.stringify(jsonLdObj, null, 2).replace(/<\/script/gi, '<\\/script');

  return `<div style="font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif; max-width: 780px; margin: 0 auto; color: #1e293b; line-height: 1.6;">
  <!-- TÍTULO NO TOPO (SEM H1) -->
  <div style="font-size: 28px; font-weight: 800; line-height: 1.25; color: #0b1e36; margin: 8px 0 12px 0;">${escapeHtml(article.title)}</div>

  <!-- CARROSSEL HORIZONTAL DE PRODUTOS (INÍCIO) -->
  ${renderComparativeCarouselHtml(carouselItems, globalCta, altText)}

  ${tocHtml}
  ${galleryHtml}

  <!-- CONTEÚDO EDITORIAL - PARTE 1 -->
  ${part1Html}

  ${staticCenterCardHtml}

  <!-- CONTINUAÇÃO DO CONTEÚDO + PRÓS E CONTRAS -->
  ${part2Html}
  ${prosConsHtml}

  <!-- FICHA TÉCNICA + SELOS GEO BRASIL + VEREDITO -->
  ${specsHtml}
  ${geoHtml}
  ${verdictHtml}

  ${faqHtml}
  ${reviewsHtml}

  <!-- CARROSSEL HORIZONTAL DE PRODUTOS (FINAL) -->
  ${renderComparativeCarouselHtml(carouselItems, globalCta, altText, 'oferta-final')}

  ${keywordsHtml}

  <!-- SCRIPTS OCULTOS (SCHEMA.ORG JSON-LD) -->
  <script type="application/ld+json">
${safeJsonLd}
  </script>
</div>`;
}
