export interface ContactMessagePayload {
  email: string;
  message: string;
  botcheck?: boolean;
}

export interface ContactSubmissionResult {
  ok: boolean;
  mode: 'live' | 'unconfigured';
  message: string;
}

const WEB3FORMS_ENDPOINT = 'https://api.web3forms.com/submit';
const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

export function isValidEmail(email: string): boolean {
  return EMAIL_PATTERN.test(email.trim());
}

export function isLiveContactConfigured(): boolean {
  const key = import.meta.env.PUBLIC_WEB3FORMS_ACCESS_KEY;
  return typeof key === 'string' && key.trim().length > 0;
}

export async function submitContactMessage(
  payload: ContactMessagePayload
): Promise<ContactSubmissionResult> {
  const accessKey = import.meta.env.PUBLIC_WEB3FORMS_ACCESS_KEY?.trim() ?? '';
  const senderEmail = payload.email.trim();

  if (!accessKey) {
    return {
      ok: false,
      mode: 'unconfigured',
      message:
        'Live delivery is not connected yet (PUBLIC_WEB3FORMS_ACCESS_KEY not set). Opening your mail client with this message.',
    };
  }

  try {
    const response = await fetch(WEB3FORMS_ENDPOINT, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Accept: 'application/json',
      },
      body: JSON.stringify({
        access_key: accessKey,
        subject: 'New Message — Junox Labs',
        from_name: 'Junox Labs Website',
        email: senderEmail,
        replyto: senderEmail,
        message: payload.message,
        botcheck: Boolean(payload.botcheck),
      }),
    });

    const data = (await response.json().catch(() => null)) as {
      success?: boolean;
      message?: string;
    } | null;

    if (response.ok && data?.success === true) {
      return {
        ok: true,
        mode: 'live',
        message: 'Message received. Thank you for reaching out to Junox Labs.',
      };
    }

    return {
      ok: false,
      mode: 'live',
      message:
        data?.message ||
        'Could not deliver your message via the endpoint. You can send directly via email below.',
    };
  } catch {
    return {
      ok: false,
      mode: 'live',
      message: 'Network error while sending. You can send directly via email below.',
    };
  }
}

export function buildMailtoHref(
  message: string,
  recipientEmail: string,
  senderEmail?: string
): string {
  const trimmedSender = senderEmail?.trim();
  const body = trimmedSender ? `Reply to: ${trimmedSender}\n\n${message}` : message;
  const params = new URLSearchParams({
    subject: 'Conversation — Junox Labs',
    body,
  });
  return `mailto:${recipientEmail}?${params.toString()}`;
}
