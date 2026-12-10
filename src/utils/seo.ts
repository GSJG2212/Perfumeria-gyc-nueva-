import { PERFUMES } from '../data/perfumes';
import { StorePageRoute } from '../types/perfume';

interface RouteSeoMeta {
  title: string;
  description: string;
  robots: string;
}

const ROUTE_SEO: Record<StorePageRoute, RouteSeoMeta> = {
  inicio: {
    title: 'GyC Perfumes Árabes – Club de Nuit, Hawas y Lattafa',
    description:
      'Descubre más de 30 perfumes árabes originales de Club de Nuit, Rasasi Hawas y Lattafa en GyC. Compra en línea con envíos y asesoría directa.',
    robots: 'index, follow, max-image-preview:large, max-snippet:-1',
  },
  perfumes: {
    title: 'Catálogo de Perfumes Árabes Originales – GyC Perfumes',
    description:
      'Explora 34 perfumes árabes originales: Club de Nuit Intense, Iconic, Rasasi Hawas Ice, Lattafa Khamrah, Asad, Bade’e Al Oud, Yara y Afnan.',
    robots: 'index, follow, max-image-preview:large, max-snippet:-1',
  },
  vision: {
    title: 'Nuestra Visión y Autenticidad – GyC Perfumes Árabes',
    description:
      'Conoce la casa de perfumería árabe GyC: frascos originales sellados, concentración auténtica y asesoría personalizada para elegir tu firma olfativa.',
    robots: 'index, follow, max-image-preview:large, max-snippet:-1',
  },
  contacto: {
    title: 'Contacto y Pedidos Directos – GyC Perfumes Árabes',
    description:
      'Contáctanos por WhatsApp al 8398-0291 o formulario para cotizar decants, perfumes árabes sellados y envíos con GyC Perfumes Árabes.',
    robots: 'index, follow, max-image-preview:large, max-snippet:-1',
  },
  admin: {
    title: 'Panel Privado – GyC Perfumes Árabes',
    description: 'Gestión privada de órdenes y catálogo de GyC Perfumes Árabes.',
    robots: 'noindex, nofollow',
  },
};

function upsertMeta(attrName: 'name' | 'property', attrValue: string, content: string): void {
  let meta = document.head.querySelector<HTMLMetaElement>(
    `meta[${attrName}="${attrValue}"]`
  );
  if (!meta) {
    meta = document.createElement('meta');
    meta.setAttribute(attrName, attrValue);
    document.head.appendChild(meta);
  }
  meta.setAttribute('content', content);
}

function upsertCanonical(href: string): void {
  let link = document.head.querySelector<HTMLLinkElement>('link[rel="canonical"]');
  if (!link) {
    link = document.createElement('link');
    link.setAttribute('rel', 'canonical');
    document.head.appendChild(link);
  }
  link.setAttribute('href', href);
}

export function syncPageSeo(route: StorePageRoute): void {
  if (typeof window === 'undefined' || typeof document === 'undefined') return;

  const meta = ROUTE_SEO[route] ?? ROUTE_SEO.inicio;
  const canonicalUrl = `${window.location.origin}${window.location.pathname}`;

  document.title = meta.title;
  upsertCanonical(canonicalUrl);
  upsertMeta('name', 'description', meta.description);
  upsertMeta('name', 'robots', meta.robots);
  upsertMeta('property', 'og:url', canonicalUrl);
  upsertMeta('property', 'og:title', meta.title);
  upsertMeta('property', 'og:description', meta.description);
  upsertMeta('name', 'twitter:title', meta.title);
  upsertMeta('name', 'twitter:description', meta.description);
}

export function syncCatalogJsonLd(): void {
  if (typeof window === 'undefined' || typeof document === 'undefined') return;

  const baseUrl = `${window.location.origin}${window.location.pathname}`;
  const scriptId = 'gyc-catalog-jsonld';
  let script = document.head.querySelector<HTMLScriptElement>(`#${scriptId}`);
  if (!script) {
    script = document.createElement('script');
    script.id = scriptId;
    script.type = 'application/ld+json';
    document.head.appendChild(script);
  }

  const structuredData = {
    '@context': 'https://schema.org',
    '@type': 'ItemList',
    name: 'Catálogo de Perfumes Árabes GyC',
    url: `${baseUrl}#perfumes`,
    numberOfItems: PERFUMES.length,
    itemListElement: PERFUMES.map((perfume, index) => {
      const lowestPrice = Math.min(...perfume.sizes.map((s) => s.price));
      return {
        '@type': 'ListItem',
        position: index + 1,
        item: {
          '@type': 'Product',
          name: perfume.name,
          sku: perfume.code,
          brand: {
            '@type': 'Brand',
            name: perfume.brand,
          },
          category: `Perfumería Árabe · ${perfume.family}`,
          description: perfume.description,
          image: perfume.image,
          offers: {
            '@type': 'Offer',
            price: String(lowestPrice),
            priceCurrency: 'USD',
            availability: 'https://schema.org/InStock',
            url: `${baseUrl}#perfumes`,
          },
        },
      };
    }),
  };

  script.textContent = JSON.stringify(structuredData);
}
