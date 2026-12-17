import {
  type MouseEvent,
  type SubmitEvent,
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
} from 'react';
import { CONTACT_COPY } from '@/data/contact-commands';
import { syncStageSlots } from '@/lib/animation/scroll-engine';
import {
  buildMailtoHref,
  isLiveContactConfigured,
  isValidEmail,
  submitContactMessage,
} from '@/lib/contact/transport';
import { stageBridge } from '@/lib/graphics/stage-bridge';

interface KeyboardContactIslandProps {
  directEmail: string;
}

export function KeyboardContactIsland({ directEmail }: KeyboardContactIslandProps) {
  const [email, setEmail] = useState('');
  const [message, setMessage] = useState('');
  const [botcheck, setBotcheck] = useState(false);
  const [isActive, setIsActive] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [hoverInteractive, setHoverInteractive] = useState(false);
  const [statusNotice, setStatusNotice] = useState<{
    tone: 'neutral' | 'success' | 'error';
    text: string;
    showMailtoFallback?: boolean;
  } | null>(null);

  const liveConfigured = useMemo(() => isLiveContactConfigured(), []);
  const emailInputRef = useRef<HTMLInputElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const submitRef = useRef<HTMLButtonElement>(null);
  const lastEmailLenRef = useRef(0);
  const lastLenRef = useRef(0);

  useEffect(() => {
    syncStageSlots();
    return () => {
      stageBridge.setContactComposing(false);
    };
  }, []);

  const activateSpacebar = useCallback(() => {
    setIsActive(true);
    stageBridge.setContactComposing(true);
    stageBridge.triggerContactImpulse(8, 'key');
    inputRef.current?.focus({ preventScroll: true });
  }, []);

  const handleStageClick = (event: MouseEvent<HTMLDivElement>) => {
    const ndcX = (event.clientX / Math.max(window.innerWidth, 1)) * 2 - 1;
    const ndcY = -((event.clientY / Math.max(window.innerHeight, 1)) * 2 - 1);
    const hitIndex = stageBridge.pickContactKeyAtNdc(ndcX, ndcY);

    if (hitIndex === 9) {
      stageBridge.triggerContactImpulse(9, 'send');
      submitRef.current?.click();
      return;
    }

    activateSpacebar();
  };

  const handleStageMouseMove = (event: MouseEvent<HTMLDivElement>) => {
    const ndcX = (event.clientX / Math.max(window.innerWidth, 1)) * 2 - 1;
    const ndcY = -((event.clientY / Math.max(window.innerHeight, 1)) * 2 - 1);
    const hitIndex = stageBridge.pickContactKeyAtNdc(ndcX, ndcY);
    setHoverInteractive(hitIndex >= 0);
  };

  const emitKeystrokeImpulse = useCallback(
    (nextValue: string, lenRef: { current: number }) => {
      if (statusNotice) {
        setStatusNotice(null);
      }
      const prevLen = lenRef.current;
      lenRef.current = nextValue.length;

      if (nextValue.length > prevLen) {
        stageBridge.triggerContactImpulse(nextValue.length, 'typing', nextValue.slice(-1));
      } else if (nextValue.length < prevLen) {
        stageBridge.triggerContactImpulse(0, 'typing', 'BACKSPACE');
      }
    },
    [statusNotice]
  );

  const handleEmailChange = (nextValue: string) => {
    emitKeystrokeImpulse(nextValue, lastEmailLenRef);
    setEmail(nextValue);
  };

  const handleMessageChange = (nextValue: string) => {
    emitKeystrokeImpulse(nextValue, lastLenRef);
    setMessage(nextValue);
  };

  const handleSubmit = async (event: SubmitEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (isSubmitting) return;

    const trimmedEmail = email.trim();
    if (!trimmedEmail) {
      emailInputRef.current?.focus({ preventScroll: true });
      setStatusNotice({
        tone: 'error',
        text: 'Please enter your email address so we can reply.',
      });
      return;
    }

    if (!isValidEmail(trimmedEmail)) {
      emailInputRef.current?.focus({ preventScroll: true });
      setStatusNotice({
        tone: 'error',
        text: 'Please enter a valid email address before sending.',
      });
      return;
    }

    const trimmed = message.trim();
    if (!trimmed) {
      activateSpacebar();
      setStatusNotice({
        tone: 'neutral',
        text: 'Type a short message inside the spacebar before pressing Enter.',
      });
      return;
    }

    stageBridge.triggerContactImpulse(9, 'send');
    setIsSubmitting(true);
    setStatusNotice(null);

    const result = await submitContactMessage({
      email: trimmedEmail,
      message: trimmed,
      botcheck,
    });

    setIsSubmitting(false);

    if (result.ok) {
      setStatusNotice({
        tone: 'success',
        text: result.message,
      });
      setMessage('');
      lastLenRef.current = 0;
      return;
    }

    if (result.mode === 'unconfigured') {
      window.location.assign(buildMailtoHref(trimmed, directEmail, trimmedEmail));
    }

    setStatusNotice({
      tone: result.mode === 'unconfigured' ? 'neutral' : 'error',
      text: result.message,
      showMailtoFallback: true,
    });
  };

  const mailtoHref = useMemo(
    () => buildMailtoHref(message.trim(), directEmail, email.trim()),
    [message, directEmail, email]
  );

  return (
    <div className="space-y-6">
      {/* Unobstructed 3D Mechanical Keyboard Canvas */}
      <div
        data-contact-stage-slot
        onClick={handleStageClick}
        onMouseMove={handleStageMouseMove}
        onMouseLeave={() => setHoverInteractive(false)}
        className={`relative flex min-h-[300px] w-full flex-col justify-end bg-transparent pb-3 sm:min-h-[380px] lg:min-h-[430px] ${
          hoverInteractive ? 'cursor-pointer' : 'cursor-default'
        }`}
      >
        {/* Minimal Dark Mechanical CSS Key Silhouette for Tier 0 / Reduced-Motion Fallback */}
        <div
          aria-hidden="true"
          className="contact-fallback-deck pointer-events-none mx-auto mb-5 w-full max-w-xl space-y-2 opacity-65"
        >
          <div className="grid grid-cols-10 gap-1.5 px-4">
            {['Q', 'W', 'E', 'R', 'T', 'Y', 'U', 'I', 'O', 'P'].map((ch) => (
              <span
                key={ch}
                className="flex h-9 items-center justify-center rounded-md border border-white/10 bg-[#0b101b] font-mono text-[11px] text-[var(--color-ink-muted)]"
              >
                {ch}
              </span>
            ))}
          </div>
          <div className="grid grid-cols-9 gap-1.5 px-8">
            {['A', 'S', 'D', 'F', 'G', 'H', 'J', 'K', '↵'].map((ch) => (
              <span
                key={ch}
                className={`flex h-9 items-center justify-center rounded-md border font-mono text-[11px] ${
                  ch === '↵'
                    ? 'border-cyan-400/35 bg-[#111b2e] text-cyan-300'
                    : 'border-white/10 bg-[#0b101b] text-[var(--color-ink-muted)]'
                }`}
              >
                {ch}
              </span>
            ))}
          </div>
        </div>
      </div>

      {/* Compact Subordinate Email + Spacebar Message Composition */}
      <form
        onSubmit={handleSubmit}
        onClick={(e) => e.stopPropagation()}
        noValidate
        className="mx-auto w-full max-w-xl space-y-3"
      >
        {/* Hidden Honeypot Anti-Spam Input */}
        <input
          type="checkbox"
          name="botcheck"
          tabIndex={-1}
          aria-hidden="true"
          checked={botcheck}
          onChange={(e) => setBotcheck(e.target.checked)}
          className="hidden"
        />

        {/* 2. Subordinate Sender Email Input */}
        <div className="mx-auto flex h-10 w-full max-w-sm items-center rounded-lg border border-white/12 bg-[#070b14]/85 px-3.5 transition-colors duration-200 focus-within:border-[#38bdf8]/45 hover:border-white/22">
          <label htmlFor="contact-email-input" className="visually-hidden">
            {CONTACT_COPY.emailPlaceholder}
          </label>
          <input
            ref={emailInputRef}
            id="contact-email-input"
            name="email"
            type="email"
            inputMode="email"
            autoComplete="email"
            required
            value={email}
            onFocus={() => stageBridge.setContactComposing(true)}
            onBlur={(e) => {
              if (!e.currentTarget.form?.contains(e.relatedTarget as Node | null)) {
                stageBridge.setContactComposing(false);
              }
            }}
            onChange={(e) => handleEmailChange(e.target.value)}
            placeholder={CONTACT_COPY.emailPlaceholder}
            className="w-full bg-transparent text-xs text-white placeholder:text-[var(--color-ink-muted)] focus:outline-none sm:text-sm"
          />
        </div>

        {/* 3. Centered Spacebar Input — Primary Message Surface */}
        <div
          onClick={activateSpacebar}
          className={`group relative flex min-h-13 w-full items-center gap-2 rounded-xl border bg-[#080c15]/90 px-4 transition-all duration-300 ${
            isActive
              ? 'border-[#d9382c]/55 shadow-[0_0_26px_-8px_rgba(217,56,44,0.34),0_0_18px_-8px_rgba(34,114,224,0.18)]'
              : 'border-white/15 shadow-[0_0_20px_-10px_rgba(217,56,44,0.20)] hover:border-white/28'
          }`}
        >
          <label htmlFor="contact-spacebar-input" className="visually-hidden">
            Write your message inside the spacebar and press Enter to send
          </label>
          <input
            ref={inputRef}
            id="contact-spacebar-input"
            name="message"
            type="text"
            autoComplete="off"
            value={message}
            onFocus={() => {
              setIsActive(true);
              stageBridge.setContactComposing(true);
            }}
            onBlur={(e) => {
              setIsActive(false);
              if (!e.currentTarget.form?.contains(e.relatedTarget as Node | null)) {
                stageBridge.setContactComposing(false);
              }
            }}
            onChange={(e) => handleMessageChange(e.target.value)}
            placeholder={CONTACT_COPY.spacebarPlaceholder}
            className="min-h-12 flex-1 bg-transparent text-sm text-white placeholder:text-[var(--color-ink-muted)] focus:outline-none"
          />

          <button
            ref={submitRef}
            type="submit"
            disabled={isSubmitting}
            aria-label="Send message"
            className="inline-flex min-h-9 shrink-0 cursor-pointer items-center gap-1.5 rounded-lg border border-white/15 bg-white/[0.05] px-3 font-mono text-xs text-[var(--color-ink)] transition-colors hover:border-cyan-400/50 hover:text-white disabled:opacity-50"
          >
            <span>{isSubmitting ? 'Sending...' : 'Send'}</span>
            <span aria-hidden="true">↵</span>
          </button>
        </div>

        {/* Concise Status Feedback (Only when submitted or triggered) */}
        {statusNotice && (
          <div
            role="status"
            aria-live="polite"
            className={`flex flex-col items-center justify-between gap-2 rounded-lg border px-4 py-2.5 text-center text-xs sm:flex-row sm:text-left ${
              statusNotice.tone === 'success'
                ? 'border-emerald-400/30 bg-emerald-400/10 text-emerald-200'
                : statusNotice.tone === 'error'
                  ? 'border-rose-400/30 bg-rose-400/10 text-rose-200'
                  : 'border-white/12 bg-white/[0.03] text-[var(--color-ink-secondary)]'
            }`}
          >
            <span>{statusNotice.text}</span>
            {statusNotice.showMailtoFallback && (
              <a
                href={mailtoHref}
                className="shrink-0 font-mono text-xs text-white underline underline-offset-4 hover:text-cyan-300"
              >
                Open in Mail App ↗
              </a>
            )}
          </div>
        )}

        {/* Subtle Alternative Contact Option */}
        <p className="text-center text-xs text-[var(--color-ink-muted)]">
          {CONTACT_COPY.directPrompt}{' '}
          <a
            href={`mailto:${directEmail}`}
            className="font-mono text-[var(--color-ink-secondary)] underline-offset-4 transition-colors hover:text-white hover:underline"
          >
            {directEmail}
          </a>
          {!liveConfigured && (
            <span className="ml-2 text-[var(--color-ink-muted)]/75">
              · Press Enter to prepare draft
            </span>
          )}
        </p>
      </form>
    </div>
  );
}
