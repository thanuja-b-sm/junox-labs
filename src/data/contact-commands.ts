export interface ContactTrack {
  key: string;
  id: 'product' | 'ai-data' | 'desktop-web' | 'research';
  label: string;
  shortLabel: string;
  promptPlaceholder: string;
}

export interface ContactShortcut {
  keyLabel: string;
  code: string;
  action: 'compose' | 'copy-email' | 'reset' | 'select-track';
  description: string;
  trackId?: ContactTrack['id'];
}

export const CONTACT_TRACKS: readonly ContactTrack[] = [
  {
    key: '1',
    id: 'product',
    label: 'Software & Systems',
    shortLabel: 'Systems',
    promptPlaceholder: 'Describe the architecture, platform, or product challenge you are exploring...',
  },
  {
    key: '2',
    id: 'desktop-web',
    label: 'Web & Desktop Apps',
    shortLabel: 'Apps',
    promptPlaceholder: 'Share your target platforms, performance goals, or product timeline...',
  },
  {
    key: '3',
    id: 'ai-data',
    label: 'AI, ML & Data Science',
    shortLabel: 'AI / Data',
    promptPlaceholder: 'Outline your model pipeline, telemetry, or analytics requirements...',
  },
  {
    key: '4',
    id: 'research',
    label: 'R&D & Experimental',
    shortLabel: 'R&D',
    promptPlaceholder: 'Tell us about the prototype, research problem, or technical exploration...',
  },
] as const;

export const CONTACT_SHORTCUTS: readonly ContactShortcut[] = [
  { keyLabel: '1', code: 'Digit1', action: 'select-track', trackId: 'product', description: 'Software & Systems' },
  { keyLabel: '2', code: 'Digit2', action: 'select-track', trackId: 'desktop-web', description: 'Web & Desktop' },
  { keyLabel: '3', code: 'Digit3', action: 'select-track', trackId: 'ai-data', description: 'AI & Data' },
  { keyLabel: '4', code: 'Digit4', action: 'select-track', trackId: 'research', description: 'R&D Exploration' },
  { keyLabel: 'E', code: 'KeyE', action: 'compose', description: 'Open message composer' },
  { keyLabel: 'C', code: 'KeyC', action: 'copy-email', description: 'Copy direct email' },
  { keyLabel: 'Esc', code: 'Escape', action: 'reset', description: 'Reset command state' },
] as const;
