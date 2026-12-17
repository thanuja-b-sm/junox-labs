export interface NavSectionLink {
  id: string;
  label: string;
  href: string;
}

export const SITE_CONFIG = {
  name: 'Junox Labs',
  legalName: 'Junox Labs',
  url: 'https://junoxlabs.com',
  email: 'hello@junoxlabs.com',
  tagline: 'Independent Technology & Applied Systems Engineering',
  description:
    'Junox Labs is an independent technology company founded by Thanuja Bandara, building software systems, web and desktop applications, AI/ML models, data analytics platforms, and experimental digital products.',
  locale: 'en_US',
  language: 'en',
  founderName: 'Thanuja Bandara',
  domains: [
    'Software Engineering',
    'Web Application Development',
    'Desktop Application Development',
    'Artificial Intelligence',
    'Machine Learning',
    'Data Science & Analytics',
    'Experimental Digital Products',
    'Research & Technology Exploration',
  ],
  socials: [
    { label: 'GitHub', href: 'https://github.com/junox-labs', handle: '@junox-labs' },
    { label: 'X / Twitter', href: 'https://x.com/junoxlabs', handle: '@junoxlabs' },
    { label: 'LinkedIn', href: 'https://www.linkedin.com/company/junox-labs', handle: 'junox-labs' },
  ],
} as const;

export const NAV_LINKS: readonly NavSectionLink[] = [
  { id: 'company', label: 'Company', href: '#company' },
  { id: 'work', label: 'Work', href: '#work' },
  { id: 'capabilities', label: 'Capabilities', href: '#capabilities' },
  { id: 'founder', label: 'Founder', href: '#founder' },
  { id: 'contact', label: 'Contact', href: '#contact' },
] as const;
