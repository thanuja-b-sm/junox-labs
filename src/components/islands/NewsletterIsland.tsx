import { type SubmitEvent, useMemo, useRef, useState } from 'react';
import {
  buildNewsletterMailtoHref,
  getNewsletterConfig,
  isValidNewsletterEmail,
  submitNewsletterToEndpoint,
} from '@/lib/newsletter/transport';

interface NewsletterIslandProps {
  directEmail: string;
}

export function NewsletterIsland({ directEmail }: NewsletterIslandProps) {
  const [email, setEmail] = useState('');
  const [botcheck, setBotcheck] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [status, setStatus] = useState<{
    tone: 'neutral' | 'success' | 'error';
    text: string;
    showMailtoFallback?: boolean;
  } | null>(null);

  const inputRef = useRef<HTMLInputElement>(null);
  const config = useMemo(() => getNewsletterConfig(), []);

  const mailtoHref = useMemo(
    () => buildNewsletterMailtoHref(email, directEmail),
    [email, directEmail]
  );

  const handleSubmit = async (event: SubmitEvent<HTMLFormElement>) => {
    if (isSubmitting) {
      event.preventDefault();
      return;
    }

    if (botcheck) {
      event.preventDefault();
      return;
    }

    const trimmed = email.trim();
    if (!trimmed || !isValidNewsletterEmail(trimmed)) {
      event.preventDefault();
      inputRef.current?.focus({ preventScroll: true });
      setStatus({
        tone: 'error',
        text: 'Please enter a valid email address.',
      });
      return;
    }

    if (config.mode === 'kit-form') {
      // Allow native form POST to Kit's official form action (double opt-in opens cleanly in confirmation tab)
      setStatus({
        tone: 'neutral',
        text: 'Opened Kit confirmation — verify your address via the confirmation link sent to your inbox.',
      });
      window.setTimeout(() => setEmail(''), 120);
      return;
    }

    event.preventDefault();

    if (config.mode === 'unconfigured') {
      setStatus({
        tone: 'neutral',
        text: 'Live dispatch signup is not connected yet (PUBLIC_KIT_FORM_ID not configured).',
        showMailtoFallback: true,
      });
      return;
    }

    setIsSubmitting(true);
    setStatus(null);

    const result = await submitNewsletterToEndpoint(config.actionUrl, trimmed, botcheck);
    setIsSubmitting(false);

    if (result.ok) {
      setStatus({
        tone: 'success',
        text: result.message,
      });
      setEmail('');
      return;
    }

    setStatus({
      tone: 'error',
      text: result.message,
      showMailtoFallback: true,
    });
  };

  return (
    <div className="space-y-3">
      <div className="flex items-center justify-between gap-3">
        <p className="font-mono text-[11px] uppercase tracking-[0.16em] text-[var(--color-ink-muted)]">
          Dispatches
        </p>
        <span className="font-mono text-[11px] text-[var(--color-ink-muted)]/80">
          {config.mode === 'unconfigured' ? 'Direct request ready' : 'Double opt-in'}
        </span>
      </div>

      <p className="text-sm leading-relaxed text-[var(--color-ink-secondary)]">
        Occasional notes on software releases, applied systems, and experimental R&amp;D.
      </p>

      <form
        action={config.mode === 'kit-form' ? config.actionUrl : undefined}
        method={config.mode === 'kit-form' ? 'post' : undefined}
        target={config.mode === 'kit-form' ? '_blank' : undefined}
        rel={config.mode === 'kit-form' ? 'noopener noreferrer' : undefined}
        onSubmit={handleSubmit}
        noValidate
        aria-label="Newsletter subscription"
        className="space-y-2.5"
      >
        <input
          type="checkbox"
          name="botcheck"
          tabIndex={-1}
          aria-hidden="true"
          checked={botcheck}
          onChange={(e) => setBotcheck(e.target.checked)}
          className="hidden"
        />

        <div className="flex flex-col gap-2 sm:flex-row sm:items-center">
          <label htmlFor="newsletter-email" className="visually-hidden">
            Email address for dispatches
          </label>
          <input
            ref={inputRef}
            id="newsletter-email"
            type="email"
            name="email_address"
            autoComplete="email"
            inputMode="email"
            required
            value={email}
            onChange={(e) => {
              if (status) setStatus(null);
              setEmail(e.target.value);
            }}
            placeholder="Email address"
            className="min-h-11 flex-1 rounded-lg border border-white/14 bg-[#070b14]/85 px-3.5 text-sm text-[var(--color-ink)] placeholder:text-[var(--color-ink-muted)] transition-colors focus:border-[var(--color-accent)]/60 focus:outline-none"
          />

          <button
            type="submit"
            disabled={isSubmitting}
            className="inline-flex min-h-11 shrink-0 cursor-pointer items-center justify-center gap-2 rounded-lg border border-white/16 bg-white/[0.04] px-4 font-mono text-xs uppercase tracking-[0.12em] text-[var(--color-ink)] transition-colors hover:border-[var(--color-accent)]/60 hover:text-white disabled:opacity-50"
          >
            <span>{isSubmitting ? 'Sending...' : 'Subscribe'}</span>
            <span aria-hidden="true">→</span>
          </button>
        </div>

        {status && (
          <div
            role="status"
            aria-live="polite"
            className={`flex flex-col justify-between gap-2 rounded-lg border px-3.5 py-2.5 text-xs sm:flex-row sm:items-center ${
              status.tone === 'success'
                ? 'border-emerald-400/30 bg-emerald-400/10 text-emerald-200'
                : status.tone === 'error'
                  ? 'border-rose-400/30 bg-rose-400/10 text-rose-200'
                  : 'border-white/12 bg-white/[0.03] text-[var(--color-ink-secondary)]'
            }`}
          >
            <span>{status.text}</span>
            {status.showMailtoFallback && (
              <a
                href={mailtoHref}
                className="shrink-0 font-mono text-xs text-white underline underline-offset-4 hover:text-[var(--color-accent-bright)]"
              >
                Request via Email ↗
              </a>
            )}
          </div>
        )}
      </form>
    </div>
  );
}
