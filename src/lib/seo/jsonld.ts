import { FOUNDER_PROFILE } from '@/data/founder';
import { SITE_CONFIG } from '@/data/site';

export interface ProjectSchemaItem {
  title: string;
  slug: string;
  tagline: string;
  domain: string;
  year: string;
  isPlaceholder: boolean;
  operatingSystem?: string;
  url?: string;
}

export interface BreadcrumbItem {
  name: string;
  url: string;
}

export function buildOrganizationJsonLd() {
  return {
    '@context': 'https://schema.org',
    '@type': 'Organization',
    '@id': `${SITE_CONFIG.url}/#organization`,
    name: SITE_CONFIG.name,
    legalName: SITE_CONFIG.legalName,
    url: SITE_CONFIG.url,
    email: SITE_CONFIG.email,
    description: SITE_CONFIG.description,
    logo: {
      '@type': 'ImageObject',
      url: `${SITE_CONFIG.url}/apple-touch-icon.png`,
      width: 180,
      height: 180,
    },
    address: {
      '@type': 'PostalAddress',
      addressCountry: SITE_CONFIG.countryCode,
    },
    founder: {
      '@type': 'Person',
      '@id': `${SITE_CONFIG.url}/#founder`,
      name: FOUNDER_PROFILE.name,
      jobTitle: FOUNDER_PROFILE.role,
    },
    knowsAbout: [...SITE_CONFIG.domains],
    sameAs: SITE_CONFIG.socials.map((item) => item.href),
  };
}

export function buildWebsiteJsonLd() {
  return {
    '@context': 'https://schema.org',
    '@type': 'WebSite',
    '@id': `${SITE_CONFIG.url}/#website`,
    name: SITE_CONFIG.name,
    url: SITE_CONFIG.url,
    description: SITE_CONFIG.description,
    publisher: {
      '@id': `${SITE_CONFIG.url}/#organization`,
    },
  };
}

export function buildWebPageJsonLd(
  title: string,
  description: string,
  canonicalUrl: string,
  imageUrl: string
) {
  return {
    '@context': 'https://schema.org',
    '@type': 'WebPage',
    '@id': `${canonicalUrl}#webpage`,
    url: canonicalUrl,
    name: title,
    description,
    isPartOf: {
      '@id': `${SITE_CONFIG.url}/#website`,
    },
    about: {
      '@id': `${SITE_CONFIG.url}/#organization`,
    },
    primaryImageOfPage: {
      '@type': 'ImageObject',
      url: imageUrl,
      width: 1200,
      height: 630,
    },
  };
}

export function buildFounderJsonLd() {
  return {
    '@context': 'https://schema.org',
    '@type': 'Person',
    '@id': `${SITE_CONFIG.url}/#founder`,
    name: FOUNDER_PROFILE.name,
    jobTitle: FOUNDER_PROFILE.role,
    worksFor: {
      '@id': `${SITE_CONFIG.url}/#organization`,
    },
    sameAs: SITE_CONFIG.socials.map((item) => item.href),
    knowsAbout: [...FOUNDER_PROFILE.focusAreas],
  };
}

export function buildProjectsItemListJsonLd(projects: readonly ProjectSchemaItem[]) {
  return {
    '@context': 'https://schema.org',
    '@type': 'ItemList',
    name: `${SITE_CONFIG.name} Selected Work`,
    itemListElement: projects.map((project, index) => ({
      '@type': 'ListItem',
      position: index + 1,
      item: project.isPlaceholder
        ? {
            '@type': 'CreativeWork',
            name: project.title,
            description: project.tagline,
            genre: project.domain,
            datePublished: project.year,
            url: `${SITE_CONFIG.url}/#work`,
            creator: {
              '@id': `${SITE_CONFIG.url}/#organization`,
            },
          }
        : {
            '@type': 'SoftwareApplication',
            name: project.title,
            description: project.tagline,
            applicationCategory: project.domain,
            operatingSystem: project.operatingSystem ?? 'Web, Cross-Platform',
            datePublished: project.year,
            url: project.url ?? `${SITE_CONFIG.url}/work/${project.slug}/`,
            creator: {
              '@id': `${SITE_CONFIG.url}/#organization`,
            },
          },
    })),
  };
}

export function buildBreadcrumbJsonLd(items: readonly BreadcrumbItem[]) {
  return {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: items.map((crumb, index) => ({
      '@type': 'ListItem',
      position: index + 1,
      name: crumb.name,
      item: crumb.url,
    })),
  };
}

export function buildProjectDetailJsonLd(project: ProjectSchemaItem, pageUrl: string) {
  return {
    '@context': 'https://schema.org',
    '@type': 'SoftwareApplication',
    name: project.title,
    description: project.tagline,
    applicationCategory: project.domain,
    operatingSystem: project.operatingSystem ?? 'Web, Cross-Platform',
    datePublished: project.year,
    url: project.url ?? pageUrl,
    creator: {
      '@id': `${SITE_CONFIG.url}/#organization`,
    },
  };
}
