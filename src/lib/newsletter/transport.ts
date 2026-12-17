export type NewsletterIntegrationMode = 'endpoint' | 'kit-form' | 'unconfigured';

export interface NewsletterConfig {
  mode: NewsletterIntegrationMode;
  actionUrl: string;
}

export interface NewsletterEndpointResult {
  ok: boolean;
  message: string;
}

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

export function isValidNewsletterEmail(email: string): boolean {
  return EMAIL_PATTERN.test(email.trim());
}

/**
 * Resolves static-compatible Kit configuration without ever exposing private v4 API keys:
 * - 'endpoint': Custom same-origin serverless handler wrapping Kit API v4 (X-Kit-Api-Key server-side)
 * - 'kit-form': Official zero-secret Kit HTML form subscription action with dashboard double opt-in
 * - 'unconfigured': Honest fallback prompting direct dispatch request via mailto:
 */
export function getNewsletterConfig(): NewsletterConfig {
  const endpoint = import.meta.env.PUBLIC_NEWSLETTER_ENDPOINT?.trim() ?? '';
  if (endpoint) {
    return {
      mode: 'endpoint',
      actionUrl: endpoint,
    };
  }

  const kitFormId = import.meta.env.PUBLIC_KIT_FORM_ID?.trim() ?? '';
  if (kitFormId && /^[a-zA-Z0-9_-]+$/.test(kitFormId)) {
    return {
      mode: 'kit-form',
      actionUrl: `https://app.kit.com/forms/${kitFormId}/subscriptions`,
    };
  }

  return {
    mode: 'unconfigured',
    actionUrl: '',
  };
}

export async function submitNewsletterToEndpoint(
  endpoint: string,
  emailAddress: string,
  botcheck?: boolean
): Promise<NewsletterEndpointResult> {
  if (botcheck) {
    return {
      ok: false,
      message: 'Unable to process this request.',
    };
  }

  try {
    const response = await fetch(endpoint, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Accept: 'application/json',
      },
      body: JSON.stringify({
        email_address: emailAddress.trim(),
      }),
    });

    const data = (await response.json().catch(() => null)) as {
      ok?: boolean;
      message?: string;
    } | null;

    if (response.ok && data?.ok !== false) {
      return {
        ok: true,
        message:
          data?.message ||
          'Confirmation link sent — check your inbox to complete double opt-in.',
      };
    }

    return {
      ok: false,
      message:
        data?.message ||
        'Could not complete the subscription request. You can request dispatches directly by email below.',
    };
  } catch {
    return {
      ok: false,
      message:
        'Network error reaching the subscription endpoint. You can request dispatches directly by email below.',
    };
  }
}

export function buildNewsletterMailtoHref(
  subscriberEmail: string,
  recipientEmail: string
): string {
  const cleanSubscriber = subscriberEmail.trim();
  const body = cleanSubscriber
    ? `Please add ${cleanSubscriber} to Junox Labs dispatches.`
    : 'Please add me to Junox Labs dispatches.';

  const params = new URLSearchParams({
    subject: 'Subscribe — Junox Labs Dispatches',
    body,
  });

  return `mailto:${recipientEmail}?${params.toString()}`;
}
