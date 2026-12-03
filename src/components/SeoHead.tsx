import { useEffect } from 'react';

export interface BreadcrumbItem {
  name: string;
  url?: string;
  path?: string;
}

export interface SeoHeadProps {
  title: string;
  description: string;
  canonicalPath?: string;
  breadcrumbs?: BreadcrumbItem[];
  jsonLd?: Record<string, unknown>;
}

const BASE_URL = 'https://lakshya-agency.vercel.app';

export function SeoHead({
  title,
  description,
  canonicalPath = '',
  breadcrumbs,
  jsonLd,
}: SeoHeadProps) {
  useEffect(() => {
    // 1. Update document title
    document.title = title;

    // 2. Helper to set or create meta tags
    const setMeta = (nameAttr: 'name' | 'property', attrValue: string, content: string) => {
      let el = document.querySelector(`meta[${nameAttr}="${attrValue}"]`);
      if (!el) {
        el = document.createElement('meta');
        el.setAttribute(nameAttr, attrValue);
        document.head.appendChild(el);
      }
      el.setAttribute('content', content);
    };

    // 3. Update description
    setMeta('name', 'description', description);
    setMeta('property', 'og:description', description);
    setMeta('name', 'twitter:description', description);

    // 4. Update title in OG and Twitter
    setMeta('property', 'og:title', title);
    setMeta('name', 'twitter:title', title);

    // 5. Update canonical link & og:url
    const cleanPath = canonicalPath.startsWith('/') ? canonicalPath : `/${canonicalPath}`;
    const fullCanonicalUrl = `${BASE_URL}${cleanPath === '/' ? '' : cleanPath}`;
    setMeta('property', 'og:url', fullCanonicalUrl);

    let canonicalEl = document.querySelector('link[rel="canonical"]') as HTMLLinkElement | null;
    if (!canonicalEl) {
      canonicalEl = document.createElement('link');
      canonicalEl.setAttribute('rel', 'canonical');
      document.head.appendChild(canonicalEl);
    }
    canonicalEl.setAttribute('href', fullCanonicalUrl);

    // 6. Manage Page-Specific JSON-LD (Breadcrumbs & Custom Schema)
    const scriptId = 'page-specific-jsonld';
    let scriptEl = document.getElementById(scriptId) as HTMLScriptElement | null;

    const schemaGraphs: Record<string, unknown>[] = [];

    if (breadcrumbs && breadcrumbs.length > 0) {
      schemaGraphs.push({
        '@type': 'BreadcrumbList',
        itemListElement: breadcrumbs.map((crumb, idx) => {
          const targetUrl = crumb.url || crumb.path;
          return {
            '@type': 'ListItem',
            position: idx + 1,
            name: crumb.name,
            ...(targetUrl
              ? { item: targetUrl.startsWith('http') ? targetUrl : `${BASE_URL}${targetUrl.startsWith('/') ? targetUrl : `/${targetUrl}`}` }
              : {}),
          };
        }),
      });
    }

    if (jsonLd) {
      schemaGraphs.push(jsonLd);
    }

    if (schemaGraphs.length > 0) {
      if (!scriptEl) {
        scriptEl = document.createElement('script');
        scriptEl.id = scriptId;
        scriptEl.type = 'application/ld+json';
        document.head.appendChild(scriptEl);
      }
      scriptEl.textContent = JSON.stringify({
        '@context': 'https://schema.org',
        '@graph': schemaGraphs,
      });
    } else if (scriptEl) {
      scriptEl.remove();
    }
  }, [title, description, canonicalPath, breadcrumbs, jsonLd]);

  return null;
}
