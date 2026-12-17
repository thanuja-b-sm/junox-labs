export interface NavSectionLink {
  id: string;
  label: string;
  href: string;
}

export const SITE_CONFIG = {
  name: 'Junox Labs',
  legalName: 'Junox Labs',
  url: 'https://junoxlabs.com',
  email: 'thanujasm61@gmail.com',
  tagline: 'Technology Company | Software, AI, Data & R&D',
  description:
    'Junox Labs is an independent technology company in Sri Lanka engineering custom software, web and desktop apps, AI/ML, data science, BI, and R&D products.',
  countryCode: 'LK',
  locationLabel: 'Sri Lanka',
  locale: 'en_US',
  language: 'en',
  founderName: 'Thanuja Bandara',
  domains: [
    'Software Engineering',
    'Custom Software Development',
    'Web Application Development',
    'Desktop Application Development',
    'Artificial Intelligence',
    'Machine Learning',
    'Data Science & Analytics',
    'Business Intelligence',
    'Experimental Digital Products',
    'Research & Technology Exploration',
  ],
  socials: [
    { label: 'GitHub', href: 'https://github.com/thanuja-b-sm', handle: '@thanuja-b-sm' },
    {
      label: 'LinkedIn',
      href: 'https://www.linkedin.com/in/thanujabandara/',
      handle: 'thanujabandara',
    },
  ],
} as const;

export const NAV_LINKS: readonly NavSectionLink[] = [
  { id: 'company', label: 'Company', href: '#company' },
  { id: 'work', label: 'Work', href: '#work' },
  { id: 'capabilities', label: 'Capabilities', href: '#capabilities' },
  { id: 'founder', label: 'Founder', href: '#founder' },
  { id: 'contact', label: 'Contact', href: '#contact' },
] as const;
