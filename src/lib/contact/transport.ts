import type { ContactTrack } from '@/data/contact-commands';

export interface ContactSubmissionPayload {
  track: ContactTrack['id'];
  name: string;
  email: string;
  message: string;
}

export interface ContactSubmissionResult {
  ok: boolean;
  mode: 'preview' | 'live';
  message: string;
}

export interface ContactTransport {
  submit(payload: ContactSubmissionPayload): Promise<ContactSubmissionResult>;
}

/**
 * Stage 2-3 local preview adapter. Replaced with a live endpoint adapter
 * when a production form backend or serverless relay is connected.
 */
export const previewContactTransport: ContactTransport = {
  async submit(payload) {
    return {
      ok: true,
      mode: 'preview',
      message: `Preview received (${payload.track}). Live delivery can be wired via ContactTransport without UI changes.`,
    };
  },
};
