import { ArrowUp, Check, Copy, Printer } from 'lucide-react';
import { type FormEvent, useEffect, useState } from 'react';
import { CONTACT_INTENTS, type ContactIntentOption, PROFILE } from '../data/portfolio';
import {
  buildEngineerSummary,
  buildInquiryMessage,
  type ContactDraft,
  type ContactValidationErrors,
  shouldInterceptLinkClick,
  validateContactDraft,
} from '../utils/portfolio';

const DRAFT_STORAGE_KEY = 'padmanabhan_contact_draft_v1';

const EMPTY_DRAFT: ContactDraft = {
  name: '',
  email: '',
  subject: '',
  message: '',
};

export interface PrefillContactRequest {
  intentId: ContactIntentOption['id'];
  subject: string;
  nonce: number;
}

interface ContactFooterProps {
  prefillRequest: PrefillContactRequest | null;
  onNavigate: (path: string) => void;
}

export function ContactFooter({ prefillRequest, onNavigate }: ContactFooterProps) {
  const [selectedIntent, setSelectedIntent] = useState<ContactIntentOption['id']>('role');
  const [draft, setDraft] = useState<ContactDraft>(() => {
    try {
      const saved = window.localStorage.getItem(DRAFT_STORAGE_KEY);
      if (saved) {
        const parsed = JSON.parse(saved) as Partial<ContactDraft>;
        return {
          name: typeof parsed.name === 'string' ? parsed.name : '',
          email: typeof parsed.email === 'string' ? parsed.email : '',
          subject: typeof parsed.subject === 'string' ? parsed.subject : '',
          message: typeof parsed.message === 'string' ? parsed.message : '',
        };
      }
    } catch {
      // Ignore storage access errors.
    }
    return EMPTY_DRAFT;
  });
  const [errors, setErrors] = useState<ContactValidationErrors>({});
  const [composedMessage, setComposedMessage] = useState<string | null>(null);
  const [copiedState, setCopiedState] = useState<'none' | 'summary' | 'message'>('none');

  useEffect(() => {
    try {
      window.localStorage.setItem(DRAFT_STORAGE_KEY, JSON.stringify(draft));
    } catch {
      // Ignore storage quota errors.
    }
  }, [draft]);

  useEffect(() => {
    if (!prefillRequest) return;
    setSelectedIntent(prefillRequest.intentId);
    setDraft((prev) => ({
      ...prev,
      subject: prefillRequest.subject,
    }));
    setErrors((prev) => ({ ...prev, subject: undefined }));
  }, [prefillRequest]);

  const activeIntentOption =
    CONTACT_INTENTS.find((intent) => intent.id === selectedIntent) ?? CONTACT_INTENTS[0];

  const handleCopy = async (text: string, type: 'summary' | 'message') => {
    try {
      await navigator.clipboard.writeText(text);
    } catch {
      // Fallback silently when clipboard access is restricted.
    }
    setCopiedState(type);
    window.setTimeout(() => {
      setCopiedState((current) => (current === type ? 'none' : current));
    }, 2200);
  };

  const handleSelectIntent = (intent: ContactIntentOption) => {
    setSelectedIntent(intent.id);
    setDraft((prev) => {
      const matchesDefault = CONTACT_INTENTS.some((item) => item.defaultSubject === prev.subject);
      if (!prev.subject.trim() || matchesDefault) {
        return { ...prev, subject: intent.defaultSubject };
      }
      return prev;
    });
  };

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const validationErrors = validateContactDraft(draft);
    setErrors(validationErrors);
    if (Object.keys(validationErrors).length > 0) {
      setComposedMessage(null);
      return;
    }
    setComposedMessage(buildInquiryMessage(draft, activeIntentOption.label));
  };

  const handleClear = () => {
    setDraft(EMPTY_DRAFT);
    setErrors({});
    setComposedMessage(null);
    try {
      window.localStorage.removeItem(DRAFT_STORAGE_KEY);
    } catch {
      // Ignore storage access errors.
    }
  };

  return (
    <footer id="contact" className="relative bg-ink text-white">
      {/* Crisp full-width vermilion architectural rule crowning the dark colophon */}
      <div aria-hidden="true" className="h-[3px] w-full bg-vermilion" />

      <div className="mx-auto max-w-[1360px] px-6 py-20 md:px-10 md:py-28">
        <div className="grid grid-cols-1 gap-14 lg:grid-cols-12 lg:gap-12">
          {/* Left Direct Info Column */}
          <div className="flex flex-col justify-between lg:col-span-5">
            <div>
              <div className="flex items-start justify-between gap-4">
                <p className="font-mono-label text-xs uppercase tracking-[0.1em] text-white/65">
                  06. Contact
                </p>
                <span
                  aria-hidden="true"
                  className="plate-numeral hidden text-[4rem] text-white/[0.06] sm:block"
                >
                  06
                </span>
              </div>
              <h2 className="mt-3 font-display text-[clamp(2.25rem,4.3vw,3.65rem)] font-black leading-[0.95] tracking-[-0.04em] text-white [text-wrap:balance]">
                Let’s talk.
              </h2>
              <div className="mt-6 h-[1px] w-14 bg-vermilion" aria-hidden="true" />
              <p className="mt-5 max-w-md text-[15px] leading-[1.72] text-white/75">
                {PROFILE.contact.availabilityNote}
              </p>
            </div>

            <dl className="mt-12 space-y-6 border-t border-white/15 pt-8 text-sm">
              <div>
                <dt className="font-mono-label text-[11px] uppercase tracking-[0.08em] text-white/55">
                  Location
                </dt>
                <dd className="mt-1 font-medium text-white">{PROFILE.contact.location}</dd>
              </div>

              <div>
                <dt className="font-mono-label text-[11px] uppercase tracking-[0.08em] text-white/55">
                  Direct Channel
                </dt>
                <dd className="mt-1 text-sm font-medium text-white/90">
                  {PROFILE.contact.directChannelLabel}
                </dd>
              </div>

              <div>
                <dt className="font-mono-label text-[11px] uppercase tracking-[0.08em] text-white/55">
                  Source Access
                </dt>
                <dd className="mt-1 text-xs leading-relaxed text-white/75">
                  {PROFILE.contact.githubNote}
                </dd>
              </div>

              <div className="no-print flex flex-wrap items-center gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => handleCopy(buildEngineerSummary(), 'summary')}
                  className="inline-flex min-h-[42px] items-center gap-2 border border-white/30 px-4 py-2 text-xs font-semibold text-white hover:border-white hover:bg-white hover:text-ink transition-colors whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-vermilion"
                >
                  {copiedState === 'summary' ? (
                    <>
                      <Check className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>Summary copied</span>
                    </>
                  ) : (
                    <>
                      <Copy className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>Copy profile summary</span>
                    </>
                  )}
                </button>

                <button
                  type="button"
                  onClick={() => window.print()}
                  className="inline-flex min-h-[42px] items-center gap-2 border border-white/30 px-4 py-2 text-xs font-semibold text-white hover:border-white hover:bg-white hover:text-ink transition-colors whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-vermilion"
                >
                  <Printer className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Print / Save PDF</span>
                </button>
              </div>
            </dl>
          </div>

          {/* Right Client-Side Inquiry Composer — Swiss hairline underline treatment */}
          <div className="lg:col-span-7 lg:pl-8">
            <div className="border-t border-white/25 pt-8 lg:border-t-0 lg:border-l lg:border-white/20 lg:pt-0 lg:pl-12">
              <h3 className="font-display text-xl font-extrabold tracking-[-0.02em] text-white">
                Draft an inquiry
              </h3>
              <p className="mt-1.5 text-sm text-white/70">
                Choose a topic and format a clean message ready to copy into email or LinkedIn.
                Your draft is saved locally in this browser.
              </p>

              {/* Topic Intent Selector */}
              <div
                role="group"
                aria-label="Inquiry topic"
                className="mt-6 flex flex-wrap gap-1.5"
              >
                {CONTACT_INTENTS.map((intent) => {
                  const active = selectedIntent === intent.id;
                  return (
                    <button
                      key={intent.id}
                      type="button"
                      onClick={() => handleSelectIntent(intent)}
                      className={`min-h-[36px] border px-3 py-1.5 text-xs font-medium transition-colors whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-vermilion ${
                        active
                          ? 'border-white bg-white text-ink'
                          : 'border-white/25 text-white/80 hover:border-white hover:text-white'
                      }`}
                    >
                      {intent.label}
                    </button>
                  );
                })}
              </div>

              <form onSubmit={handleSubmit} noValidate className="mt-8 space-y-6">
                <div className="grid grid-cols-1 gap-6 sm:grid-cols-2">
                  <div>
                    <label
                      htmlFor="contact-name"
                      className="block font-mono-label text-[11px] uppercase tracking-[0.08em] text-white/70"
                    >
                      Name
                    </label>
                    <input
                      id="contact-name"
                      type="text"
                      value={draft.name}
                      onChange={(event) => setDraft({ ...draft, name: event.target.value })}
                      aria-invalid={Boolean(errors.name)}
                      aria-describedby={errors.name ? 'contact-name-error' : undefined}
                      placeholder="Your name"
                      className="swiss-input mt-1"
                    />
                    {errors.name && (
                      <p id="contact-name-error" className="mt-1.5 text-xs text-[#FCA5A5]">
                        {errors.name}
                      </p>
                    )}
                  </div>

                  <div>
                    <label
                      htmlFor="contact-email"
                      className="block font-mono-label text-[11px] uppercase tracking-[0.08em] text-white/70"
                    >
                      Email
                    </label>
                    <input
                      id="contact-email"
                      type="email"
                      value={draft.email}
                      onChange={(event) => setDraft({ ...draft, email: event.target.value })}
                      aria-invalid={Boolean(errors.email)}
                      aria-describedby={errors.email ? 'contact-email-error' : undefined}
                      placeholder="you@company.com"
                      className="swiss-input mt-1"
                    />
                    {errors.email && (
                      <p id="contact-email-error" className="mt-1.5 text-xs text-[#FCA5A5]">
                        {errors.email}
                      </p>
                    )}
                  </div>
                </div>

                <div>
                  <label
                    htmlFor="contact-subject"
                    className="block font-mono-label text-[11px] uppercase tracking-[0.08em] text-white/70"
                  >
                    Subject
                  </label>
                  <input
                    id="contact-subject"
                    type="text"
                    value={draft.subject}
                    onChange={(event) => setDraft({ ...draft, subject: event.target.value })}
                    aria-invalid={Boolean(errors.subject)}
                    aria-describedby={errors.subject ? 'contact-subject-error' : undefined}
                    placeholder="Role, walkthrough, or technical question"
                    className="swiss-input mt-1"
                  />
                  {errors.subject && (
                    <p id="contact-subject-error" className="mt-1.5 text-xs text-[#FCA5A5]">
                      {errors.subject}
                    </p>
                  )}
                </div>

                <div>
                  <label
                    htmlFor="contact-message"
                    className="block font-mono-label text-[11px] uppercase tracking-[0.08em] text-white/70"
                  >
                    Message
                  </label>
                  <textarea
                    id="contact-message"
                    rows={4}
                    value={draft.message}
                    onChange={(event) => setDraft({ ...draft, message: event.target.value })}
                    aria-invalid={Boolean(errors.message)}
                    aria-describedby={errors.message ? 'contact-message-error' : undefined}
                    placeholder="Share a brief outline of what you would like to discuss."
                    className="swiss-input mt-1 resize-y"
                  />
                  {errors.message && (
                    <p id="contact-message-error" className="mt-1.5 text-xs text-[#FCA5A5]">
                      {errors.message}
                    </p>
                  )}
                </div>

                <div className="flex flex-wrap items-center gap-5 pt-2">
                  <button
                    type="submit"
                    className="inline-flex min-h-[46px] items-center justify-center bg-vermilion px-7 py-3 text-sm font-semibold text-white transition-colors hover:bg-vermilion-dark focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
                  >
                    Prepare message
                  </button>
                  {(draft.name || draft.email || draft.subject || draft.message || composedMessage) && (
                    <button
                      type="button"
                      onClick={handleClear}
                      className="inline-flex min-h-[44px] items-center text-xs font-medium text-white/75 hover:text-white transition-colors"
                    >
                      Clear draft
                    </button>
                  )}
                </div>
              </form>

              {composedMessage && (
                <div role="status" className="mt-8 border-l-2 border-vermilion bg-white/[0.04] p-5">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <p className="font-mono-label text-xs uppercase tracking-[0.08em] text-white">
                      Message ready to copy
                    </p>
                    <button
                      type="button"
                      onClick={() => handleCopy(composedMessage, 'message')}
                      className="inline-flex min-h-[34px] items-center gap-1.5 bg-white px-3.5 py-1 text-xs font-semibold text-ink hover:bg-paper transition-colors"
                    >
                      {copiedState === 'message' ? (
                        <>
                          <Check className="h-3.5 w-3.5" aria-hidden="true" />
                          <span>Copied to clipboard</span>
                        </>
                      ) : (
                        <>
                          <Copy className="h-3.5 w-3.5" aria-hidden="true" />
                          <span>Copy message</span>
                        </>
                      )}
                    </button>
                  </div>
                  <pre className="mt-3 overflow-x-auto whitespace-pre-wrap font-mono-label text-xs leading-relaxed text-white/85">
                    {composedMessage}
                  </pre>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Quiet Colophon Bar */}
        <div className="mt-20 flex flex-col gap-4 border-t border-white/15 pt-8 text-xs text-white/65 sm:flex-row sm:items-center sm:justify-between">
          <p className="font-mono-label">
            © {new Date().getFullYear()} {PROFILE.name} · {PROFILE.location}
          </p>
          <div className="no-print flex flex-wrap items-center gap-6">
            <a
              href="/projects"
              onClick={(event) => {
                if (shouldInterceptLinkClick(event)) {
                  event.preventDefault();
                  onNavigate('/projects');
                }
              }}
              className="hover:text-white transition-colors"
            >
              Projects
            </a>
            <a
              href="/experience"
              onClick={(event) => {
                if (shouldInterceptLinkClick(event)) {
                  event.preventDefault();
                  onNavigate('/experience');
                }
              }}
              className="hover:text-white transition-colors"
            >
              Experience
            </a>
            <a
              href="/capabilities"
              onClick={(event) => {
                if (shouldInterceptLinkClick(event)) {
                  event.preventDefault();
                  onNavigate('/capabilities');
                }
              }}
              className="hover:text-white transition-colors"
            >
              Capabilities
            </a>
            <a
              href="/writing"
              onClick={(event) => {
                if (shouldInterceptLinkClick(event)) {
                  event.preventDefault();
                  onNavigate('/writing');
                }
              }}
              className="hover:text-white transition-colors"
            >
              Writing
            </a>
            <a
              href="/"
              onClick={(event) => {
                if (shouldInterceptLinkClick(event)) {
                  event.preventDefault();
                  onNavigate('/');
                }
              }}
              className="inline-flex items-center gap-1 text-white hover:text-vermilion transition-colors"
            >
              <span>Back to top</span>
              <ArrowUp className="h-3.5 w-3.5" aria-hidden="true" />
            </a>
          </div>
        </div>
      </div>
    </footer>
  );
}
