import { useEffect } from 'react';
import { useLocation } from 'react-router-dom';
import { usePortfolio } from '../context/PortfolioContext';

interface SEOOptions {
  title?: string;
  description?: string;
  type?: 'website' | 'article';
  noIndex?: boolean;
}

export function useSEO({ title, description, type = 'website', noIndex = false }: SEOOptions = {}) {
  const { pathname } = useLocation();
  const { settings } = usePortfolio();

  useEffect(() => {
    const finalTitle = title
      ? `${title} | Jeevan Bhatt`
      : settings.siteTitle || 'Jeevan Bhatt | Developer, Designer & Digital Creator';
    const finalDesc =
      description ||
      settings.seoDescription ||
      'Portfolio of Jeevan Bhatt — developer, designer, educator, and founder of Novica Labs. Explore web apps, Android projects, design work, and articles.';

    document.title = finalTitle;

    const setMeta = (selector: string, attr: 'name' | 'property', key: string, content: string) => {
      let el = document.querySelector<HTMLMetaElement>(selector);
      if (!el) {
        el = document.createElement('meta');
        el.setAttribute(attr, key);
        document.head.appendChild(el);
      }
      el.setAttribute('content', content);
    };

    const canonicalOrigin = settings.domain
      ? `https://${settings.domain.replace(/^https?:\/\//, '').replace(/\/$/, '')}`
      : typeof window !== 'undefined'
        ? window.location.origin
        : 'https://jeevanbhatt.com.np';
    const canonicalUrl = `${canonicalOrigin}${pathname === '/' ? '/' : pathname}`;

    setMeta('meta[name="description"]', 'name', 'description', finalDesc);
    setMeta('meta[property="og:type"]', 'property', 'og:type', type);
    setMeta('meta[property="og:title"]', 'property', 'og:title', finalTitle);
    setMeta('meta[property="og:description"]', 'property', 'og:description', finalDesc);
    setMeta('meta[property="og:url"]', 'property', 'og:url', canonicalUrl);
    setMeta('meta[name="twitter:card"]', 'name', 'twitter:card', 'summary_large_image');
    setMeta('meta[name="twitter:title"]', 'name', 'twitter:title', finalTitle);
    setMeta('meta[name="twitter:description"]', 'name', 'twitter:description', finalDesc);
    setMeta('meta[name="robots"]', 'name', 'robots', noIndex ? 'noindex, nofollow' : 'index, follow');

    let canonical = document.querySelector<HTMLLinkElement>('link[rel="canonical"]');
    if (!canonical) {
      canonical = document.createElement('link');
      canonical.setAttribute('rel', 'canonical');
      document.head.appendChild(canonical);
    }
    canonical.setAttribute('href', canonicalUrl);
  }, [title, description, type, noIndex, pathname, settings.domain, settings.seoDescription, settings.siteTitle]);
}
