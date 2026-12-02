export interface ProductReviewComment {
  id: string;
  author: string;
  rating: number;
  date: string;
  title?: string;
  comment: string;
  verifiedPurchase: boolean;
  likesCount?: number;
}

export interface CarouselProductItem {
  id: string;
  name: string;
  price: string;
  url: string;
  imageUrl: string;
  badge?: string;
}

export interface ScrapedProduct {
  title: string;
  shortTitle: string;
  rating: number;
  reviewCount: number;
  category: 'cozinha' | 'banheiro' | 'limpeza' | 'geral';
  categoriesList: string[];
  price: string;
  oldPrice?: string;
  installments?: string;
  images: string[];
  originalUrl: string;
  seller?: string;
  freight?: string;
  description: string;
  specs?: { label: string; value: string }[];
  customerReviews?: ProductReviewComment[];
  faqs?: { question: string; answer: string }[];
}

export interface GeneratedArticle {
  id: string;
  productId: string;
  type: 'review' | 'comparison' | 'article';
  typeLabel: string;
  title: string;
  metaTitle: string;
  metaDescription: string;
  slug: string;
  keywords: string[];
  geoHighlights: string[];
  readTime: string;
  summary: string;
  product: ScrapedProduct;
  productUrl: string;
  ctaText?: string;
  topCtaText: string;
  middleCtaText: string;
  bottomCtaText: string;
  generateToc?: boolean;
  comparativeProducts?: CarouselProductItem[];
  sections: { heading: string; content: string }[];
  pros: string[];
  cons: string[];
  specs: { label: string; value: string }[];
  faqs: { question: string; answer: string }[];
  finalVerdict: string;
  status: 'draft' | 'published';
  createdAt: string;
  customerReviews?: ProductReviewComment[];
}

export interface ReviewItem {
  id: string;
  title: string;
  category: 'cozinha' | 'banheiro' | 'limpeza' | 'geral';
  rating: number;
  ratingStarsCount: number;
  reviewCount: number;
  imageUrl: string;
  readTime: string;
  summary: string;
  fullReview: string;
  topPickBadge?: string;
  priceEstimate: string;
  pros: string[];
  cons: string[];
  specs: { label: string; value: string }[];
  storeLinks: { store: string; price: string; url: string; isBestPrice?: boolean }[];
  expertVerdict: string;
  articleData?: GeneratedArticle;
  customerReviews?: ProductReviewComment[];
  keywords?: string[];
  geoHighlights?: string[];
}

export interface CarouselSlide {
  id: string;
  titlePrefix: string;
  titleHighlight: string;
  productTitle?: string;
  ctaText: string;
  imageUrl: string;
  reviewId: string;
  badge?: string;
}

export interface AnalyticsData {
  period: 'today' | '7d' | '30d';
  totalViews: number;
  uniqueVisitors: number;
  bestTime: string;
  history: { date: string; label: string; views: number }[];
  topPosts: { id: string; title: string; category: string; views: number; percent: number }[];
  trafficSources: {
    google: { count: number; percent: number };
    social: { count: number; percent: number };
    direct: { count: number; percent: number };
  };
  devices: {
    mobile: { count: number; percent: number };
    desktop: { count: number; percent: number };
  };
}
