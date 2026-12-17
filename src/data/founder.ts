export interface FounderMoment {
  index: string;
  label: string;
  headline: string;
  copy: string;
  alignClass: string;
}

export const FOUNDER_PROFILE = {
  name: 'Thanuja Bandara',
  role: 'Founder & Principal Technologist',
  company: 'Junox Labs',
  portraitAlt: 'Thanuja Bandara, Founder and Principal Technologist of Junox Labs',
  focusAreas: [
    'Systems Engineering & Architecture',
    'Applied Machine Learning & Data',
    'Desktop & Web Product Craft',
    'Experimental R&D Interfaces',
  ],
  moments: [
    {
      index: '01',
      label: 'The Person',
      headline: 'Thanuja Bandara',
      copy: 'Founder & Principal Technologist — Junox Labs',
      alignClass: 'md:bottom-14 md:left-0 md:max-w-lg',
    },
    {
      index: '02',
      label: 'The Philosophy',
      headline: 'Built from curiosity. Learned by engineering.',
      copy: 'Unpacking unfamiliar technical problems firsthand—testing ideas deeply and turning research into reliable systems.',
      alignClass: 'md:top-1/2 md:right-0 md:-translate-y-1/2 md:max-w-md md:text-right',
    },
    {
      index: '03',
      label: 'The Connection',
      headline: 'One continuous practice.',
      copy: 'Junox Labs grew from refusing to divide software engineering, machine intelligence, and experimental R&D into separate worlds.',
      alignClass: 'md:top-1/2 md:left-0 md:-translate-y-1/2 md:max-w-md',
    },
    {
      index: '04',
      label: 'The Next Step',
      headline: 'Ready to build what comes next?',
      copy: 'Every new product, system, or technical collaboration begins with a direct conversation.',
      alignClass: 'md:bottom-16 md:left-1/2 md:-translate-x-1/2 md:max-w-lg md:text-center',
    },
  ] satisfies readonly FounderMoment[],
} as const;
