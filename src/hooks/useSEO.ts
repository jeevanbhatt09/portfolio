import { useEffect } from 'react';
import { useLocation } from 'react-router-dom';
import { usePortfolio } from '../context/PortfolioContext';

interface SEOOptions {
  title?: string;
  description?: string;
  type?: 'website' | 'article';
  image?: string;
  noIndex?: boolean;
}

export function useSEO({
  title,
  description,
  type = 'website',
  image,
  noIndex = false,
}: SEOOptions = {}) {
  const { pathname } = useLocation();
  const { settings } = usePortfolio();

  useEffect(() => {
    const brandName = 'Jeevan Bhatt';
    const finalTitle = title
      ? `${title} | ${brandName}`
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
    setMeta('meta[property="og:site_name"]', 'property', 'og:site_name', brandName);
    setMeta('meta[property="og:title"]', 'property', 'og:title', finalTitle);
    setMeta('meta[property="og:description"]', 'property', 'og:description', finalDesc);
    setMeta('meta[property="og:url"]', 'property', 'og:url', canonicalUrl);
    setMeta('meta[name="twitter:card"]', 'name', 'twitter:card', 'summary_large_image');
    setMeta('meta[name="twitter:title"]', 'name', 'twitter:title', finalTitle);
    setMeta('meta[name="twitter:description"]', 'name', 'twitter:description', finalDesc);
    setMeta(
      'meta[name="robots"]',
      'name',
      'robots',
      noIndex ? 'noindex, nofollow' : 'index, follow, max-image-preview:large, max-snippet:-1',
    );

    // Share public https preview images when provided (skip internal fsmedia:// or data: URLs)
    if (image && /^https:\/\//i.test(image)) {
      setMeta('meta[property="og:image"]', 'property', 'og:image', image);
      setMeta('meta[name="twitter:image"]', 'name', 'twitter:image', image);
    }

    let canonical = document.querySelector<HTMLLinkElement>('link[rel="canonical"]');
    if (!canonical) {
      canonical = document.createElement('link');
      canonical.setAttribute('rel', 'canonical');
      document.head.appendChild(canonical);
    }
    canonical.setAttribute('href', canonicalUrl);

    // Dynamic JSON-LD Breadcrumb + Article / CreativeWork schema for deeper search snippets
    const ldId = 'jb-route-jsonld';
    let ldEl = document.getElementById(ldId) as HTMLScriptElement | null;
    if (noIndex) {
      ldEl?.remove();
    } else {
      const sameAs = [
        settings.githubUrl,
        settings.linkedinUrl,
        settings.instagramUrl,
        settings.youtubeUrl,
        settings.facebookUrl,
      ].filter((u): u is string => Boolean(u && /^https:\/\//i.test(u)));

      const graph: Record<string, unknown>[] = [];
      if (pathname !== '/') {
        const segment = pathname.split('/').filter(Boolean);
        graph.push({
          '@type': 'BreadcrumbList',
          itemListElement: [
            { '@type': 'ListItem', position: 1, name: 'Home', item: `${canonicalOrigin}/` },
            ...segment.map((part, idx) => ({
              '@type': 'ListItem',
              position: idx + 2,
              name: idx === segment.length - 1 && title ? title : part.replace(/-/g, ' '),
              item: `${canonicalOrigin}/${segment.slice(0, idx + 1).join('/')}`,
            })),
          ],
        });
      } else if (sameAs.length > 0) {
        graph.push({
          '@type': 'Person',
          name: brandName,
          url: `${canonicalOrigin}/`,
          sameAs,
        });
      }

      if (type === 'article' && title) {
        graph.push({
          '@type': 'Article',
          headline: title,
          description: finalDesc,
          url: canonicalUrl,
          author: { '@type': 'Person', name: brandName, url: `${canonicalOrigin}/` },
          ...(image && /^https:\/\//i.test(image) ? { image: [image] } : {}),
        });
      }

      if (graph.length > 0) {
        if (!ldEl) {
          ldEl = document.createElement('script');
          ldEl.id = ldId;
          ldEl.type = 'application/ld+json';
          document.head.appendChild(ldEl);
        }
        ldEl.textContent = JSON.stringify({ '@context': 'https://schema.org', '@graph': graph });
      } else {
        ldEl?.remove();
      }
    }
  }, [
    title,
    description,
    type,
    image,
    noIndex,
    pathname,
    settings.domain,
    settings.seoDescription,
    settings.siteTitle,
    settings.githubUrl,
    settings.linkedinUrl,
    settings.instagramUrl,
    settings.youtubeUrl,
    settings.facebookUrl,
  ]);
}
