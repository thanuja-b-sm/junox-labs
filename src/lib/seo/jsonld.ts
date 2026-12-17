import { FOUNDER_PROFILE } from '@/data/founder';
import { SITE_CONFIG } from '@/data/site';

export interface ProjectSchemaItem {
  title: string;
  slug: string;
  tagline: string;
  domain: string;
  year: string;
  url?: string;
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
      item: {
        '@type': 'SoftwareApplication',
        name: project.title,
        description: project.tagline,
        applicationCategory: project.domain,
        datePublished: project.year,
        url: project.url ?? `${SITE_CONFIG.url}/#work`,
        creator: {
          '@id': `${SITE_CONFIG.url}/#organization`,
        },
      },
    })),
  };
}
