<script lang="ts" module>
  import type { ContactIntentOption } from '../data/portfolio';

  export interface PrefillContactRequest {
    intentId: ContactIntentOption['id'];
    subject: string;
    nonce: number;
  }
</script>

<script lang="ts">
  import { ArrowUp, Check, Copy, Printer } from '@lucide/svelte';
  import { CONTACT_INTENTS, PROFILE } from '../data/portfolio';
  import {
    buildEngineerSummary,
    buildInquiryMessage,
    type ContactDraft,
    type ContactValidationErrors,
    shouldInterceptLinkClick,
    validateContactDraft,
  } from '../utils/portfolio';

  const DRAFT_STORAGE_KEY = 'padmanabhan_contact_draft_v1';

  function loadInitialDraft(): ContactDraft {
    if (typeof window === 'undefined') {
      return { name: '', email: '', subject: '', message: '' };
    }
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
    return { name: '', email: '', subject: '', message: '' };
  }

  interface Props {
    prefillRequest: PrefillContactRequest | null;
    onNavigate: (path: string) => void;
  }

  let { prefillRequest, onNavigate }: Props = $props();

  let selectedIntent = $state<ContactIntentOption['id']>('role');
  let draft = $state<ContactDraft>(loadInitialDraft());
  let errors = $state<ContactValidationErrors>({});
  let composedMessage = $state<string | null>(null);
  let copiedState = $state<'none' | 'summary' | 'message'>('none');

  $effect(() => {
    const serialized = JSON.stringify({
      name: draft.name,
      email: draft.email,
      subject: draft.subject,
      message: draft.message,
    });
    try {
      window.localStorage.setItem(DRAFT_STORAGE_KEY, serialized);
    } catch {
      // Ignore storage quota errors.
    }
  });

  $effect(() => {
    if (!prefillRequest) return;
    selectedIntent = prefillRequest.intentId;
    draft.subject = prefillRequest.subject;
    errors = { ...errors, subject: undefined };
  });

  const activeIntentOption = $derived(
    CONTACT_INTENTS.find((intent) => intent.id === selectedIntent) ?? CONTACT_INTENTS[0],
  );

  async function handleCopy(text: string, type: 'summary' | 'message') {
    try {
      await navigator.clipboard.writeText(text);
    } catch {
      // Fallback silently when clipboard access is restricted.
    }
    copiedState = type;
    window.setTimeout(() => {
      if (copiedState === type) {
        copiedState = 'none';
      }
    }, 2200);
  }

  function handleSelectIntent(intent: ContactIntentOption) {
    selectedIntent = intent.id;
    const matchesDefault = CONTACT_INTENTS.some((item) => item.defaultSubject === draft.subject);
    if (!draft.subject.trim() || matchesDefault) {
      draft.subject = intent.defaultSubject;
    }
  }

  function handleSubmit(event: SubmitEvent) {
    event.preventDefault();
    const validationErrors = validateContactDraft(draft);
    errors = validationErrors;
    if (Object.keys(validationErrors).length > 0) {
      composedMessage = null;
      return;
    }
    composedMessage = buildInquiryMessage(draft, activeIntentOption.label);
  }

  function handleClear() {
    draft.name = '';
    draft.email = '';
    draft.subject = '';
    draft.message = '';
    errors = {};
    composedMessage = null;
    try {
      window.localStorage.removeItem(DRAFT_STORAGE_KEY);
    } catch {
      // Ignore storage access errors.
    }
  }

  function navigate(event: MouseEvent, path: string) {
    if (shouldInterceptLinkClick(event)) {
      event.preventDefault();
      onNavigate(path);
    }
  }
</script>

<footer id="contact" class="relative bg-ink text-white">
  <div aria-hidden="true" class="h-[3px] w-full bg-vermilion"></div>

  <div class="mx-auto max-w-[1360px] px-6 py-20 md:px-10 md:py-28">
    <div class="grid grid-cols-1 gap-14 lg:grid-cols-12 lg:gap-12">
      <!-- Left Direct Info Column -->
      <div class="flex flex-col justify-between lg:col-span-5">
        <div>
          <div class="flex items-start justify-between gap-4">
            <p class="font-mono-label text-xs uppercase tracking-[0.1em] text-white/65">
              06. Contact
            </p>
            <span aria-hidden="true" class="plate-numeral hidden text-[4rem] text-white/[0.06] sm:block">
              06
            </span>
          </div>
          <h2 class="mt-3 font-display text-[clamp(2.25rem,4.3vw,3.65rem)] font-black leading-[0.95] tracking-[-0.04em] text-white [text-wrap:balance]">
            Let’s talk.
          </h2>
          <div class="mt-6 h-[1px] w-14 bg-vermilion" aria-hidden="true"></div>
          <p class="mt-5 max-w-md text-[15px] leading-[1.72] text-white/75">
            {PROFILE.contact.availabilityNote}
          </p>
        </div>

        <dl class="mt-12 space-y-6 border-t border-white/15 pt-8 text-sm">
          <div>
            <dt class="font-mono-label text-[11px] uppercase tracking-[0.08em] text-white/55">
              Location
            </dt>
            <dd class="mt-1 font-medium text-white">{PROFILE.contact.location}</dd>
          </div>

          <div>
            <dt class="font-mono-label text-[11px] uppercase tracking-[0.08em] text-white/55">
              Direct Channel
            </dt>
            <dd class="mt-1 text-sm font-medium text-white/90">
              {PROFILE.contact.directChannelLabel}
            </dd>
          </div>

          <div>
            <dt class="font-mono-label text-[11px] uppercase tracking-[0.08em] text-white/55">
              Source Access
            </dt>
            <dd class="mt-1 text-xs leading-relaxed text-white/75">
              {PROFILE.contact.githubNote}
            </dd>
          </div>

          <div class="no-print flex flex-wrap items-center gap-3 pt-2">
            <button
              type="button"
              onclick={() => handleCopy(buildEngineerSummary(), 'summary')}
              class="inline-flex min-h-[42px] items-center gap-2 border border-white/30 px-4 py-2 text-xs font-semibold text-white hover:border-white hover:bg-white hover:text-ink transition-colors whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-vermilion"
            >
              {#if copiedState === 'summary'}
                <Check class="h-3.5 w-3.5" aria-hidden="true" />
                <span>Summary copied</span>
              {:else}
                <Copy class="h-3.5 w-3.5" aria-hidden="true" />
                <span>Copy profile summary</span>
              {/if}
            </button>

            <button
              type="button"
              onclick={() => window.print()}
              class="inline-flex min-h-[42px] items-center gap-2 border border-white/30 px-4 py-2 text-xs font-semibold text-white hover:border-white hover:bg-white hover:text-ink transition-colors whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-vermilion"
            >
              <Printer class="h-3.5 w-3.5" aria-hidden="true" />
              <span>Print / Save PDF</span>
            </button>
          </div>
        </dl>
      </div>

      <!-- Right Client-Side Inquiry Composer -->
      <div class="lg:col-span-7 lg:pl-8">
        <div class="border-t border-white/25 pt-8 lg:border-t-0 lg:border-l lg:border-white/20 lg:pt-0 lg:pl-12">
          <h3 class="font-display text-xl font-extrabold tracking-[-0.02em] text-white">
            Draft an inquiry
          </h3>
          <p class="mt-1.5 text-sm text-white/70">
            Choose a topic and format a clean message ready to copy into email or LinkedIn. Your
            draft is saved locally in this browser.
          </p>

          <div role="group" aria-label="Inquiry topic" class="mt-6 flex flex-wrap gap-1.5">
            {#each CONTACT_INTENTS as intent (intent.id)}
              {@const active = selectedIntent === intent.id}
              <button
                type="button"
                onclick={() => handleSelectIntent(intent)}
                class="min-h-[36px] border px-3 py-1.5 text-xs font-medium transition-colors whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-vermilion {active
                  ? 'border-white bg-white text-ink'
                  : 'border-white/25 text-white/80 hover:border-white hover:text-white'}"
              >
                {intent.label}
              </button>
            {/each}
          </div>

          <form onsubmit={handleSubmit} novalidate class="mt-8 space-y-6">
            <div class="grid grid-cols-1 gap-6 sm:grid-cols-2">
              <div>
                <label
                  for="contact-name"
                  class="block font-mono-label text-[11px] uppercase tracking-[0.08em] text-white/70"
                >
                  Name
                </label>
                <input
                  id="contact-name"
                  type="text"
                  bind:value={draft.name}
                  aria-invalid={Boolean(errors.name)}
                  aria-describedby={errors.name ? 'contact-name-error' : undefined}
                  placeholder="Your name"
                  class="swiss-input mt-1"
                />
                {#if errors.name}
                  <p id="contact-name-error" class="mt-1.5 text-xs text-[#FCA5A5]">{errors.name}</p>
                {/if}
              </div>

              <div>
                <label
                  for="contact-email"
                  class="block font-mono-label text-[11px] uppercase tracking-[0.08em] text-white/70"
                >
                  Email
                </label>
                <input
                  id="contact-email"
                  type="email"
                  bind:value={draft.email}
                  aria-invalid={Boolean(errors.email)}
                  aria-describedby={errors.email ? 'contact-email-error' : undefined}
                  placeholder="you@company.com"
                  class="swiss-input mt-1"
                />
                {#if errors.email}
                  <p id="contact-email-error" class="mt-1.5 text-xs text-[#FCA5A5]">
                    {errors.email}
                  </p>
                {/if}
              </div>
            </div>

            <div>
              <label
                for="contact-subject"
                class="block font-mono-label text-[11px] uppercase tracking-[0.08em] text-white/70"
              >
                Subject
              </label>
              <input
                id="contact-subject"
                type="text"
                bind:value={draft.subject}
                aria-invalid={Boolean(errors.subject)}
                aria-describedby={errors.subject ? 'contact-subject-error' : undefined}
                placeholder="Role, walkthrough, or technical question"
                class="swiss-input mt-1"
              />
              {#if errors.subject}
                <p id="contact-subject-error" class="mt-1.5 text-xs text-[#FCA5A5]">
                  {errors.subject}
                </p>
              {/if}
            </div>

            <div>
              <label
                for="contact-message"
                class="block font-mono-label text-[11px] uppercase tracking-[0.08em] text-white/70"
              >
                Message
              </label>
              <textarea
                id="contact-message"
                rows="4"
                bind:value={draft.message}
                aria-invalid={Boolean(errors.message)}
                aria-describedby={errors.message ? 'contact-message-error' : undefined}
                placeholder="Share a brief outline of what you would like to discuss."
                class="swiss-input mt-1 resize-y"
              ></textarea>
              {#if errors.message}
                <p id="contact-message-error" class="mt-1.5 text-xs text-[#FCA5A5]">
                  {errors.message}
                </p>
              {/if}
            </div>

            <div class="flex flex-wrap items-center gap-5 pt-2">
              <button
                type="submit"
                class="inline-flex min-h-[46px] items-center justify-center bg-vermilion px-7 py-3 text-sm font-semibold text-white transition-colors hover:bg-vermilion-dark focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
              >
                Prepare message
              </button>
              {#if draft.name || draft.email || draft.subject || draft.message || composedMessage}
                <button
                  type="button"
                  onclick={handleClear}
                  class="inline-flex min-h-[44px] items-center text-xs font-medium text-white/75 hover:text-white transition-colors"
                >
                  Clear draft
                </button>
              {/if}
            </div>
          </form>

          {#if composedMessage}
            <div role="status" class="mt-8 border-l-2 border-vermilion bg-white/[0.04] p-5">
              <div class="flex flex-wrap items-center justify-between gap-2">
                <p class="font-mono-label text-xs uppercase tracking-[0.08em] text-white">
                  Message ready to copy
                </p>
                <button
                  type="button"
                  onclick={() => handleCopy(composedMessage!, 'message')}
                  class="inline-flex min-h-[34px] items-center gap-1.5 bg-white px-3.5 py-1 text-xs font-semibold text-ink hover:bg-paper transition-colors"
                >
                  {#if copiedState === 'message'}
                    <Check class="h-3.5 w-3.5" aria-hidden="true" />
                    <span>Copied to clipboard</span>
                  {:else}
                    <Copy class="h-3.5 w-3.5" aria-hidden="true" />
                    <span>Copy message</span>
                  {/if}
                </button>
              </div>
              <pre class="mt-3 overflow-x-auto whitespace-pre-wrap font-mono-label text-xs leading-relaxed text-white/85">{composedMessage}</pre>
            </div>
          {/if}
        </div>
      </div>
    </div>

    <!-- Quiet Colophon Bar -->
    <div class="mt-20 flex flex-col gap-4 border-t border-white/15 pt-8 text-xs text-white/65 sm:flex-row sm:items-center sm:justify-between">
      <p class="font-mono-label">
        © {new Date().getFullYear()} {PROFILE.name} · {PROFILE.location}
      </p>
      <div class="no-print flex flex-wrap items-center gap-6">
        <a href="/projects" onclick={(e) => navigate(e, '/projects')} class="hover:text-white transition-colors">
          Projects
        </a>
        <a href="/experience" onclick={(e) => navigate(e, '/experience')} class="hover:text-white transition-colors">
          Experience
        </a>
        <a href="/capabilities" onclick={(e) => navigate(e, '/capabilities')} class="hover:text-white transition-colors">
          Capabilities
        </a>
        <a href="/writing" onclick={(e) => navigate(e, '/writing')} class="hover:text-white transition-colors">
          Writing
        </a>
        <a
          href="/"
          onclick={(e) => navigate(e, '/')}
          class="inline-flex items-center gap-1 text-white hover:text-vermilion transition-colors"
        >
          <span>Back to top</span>
          <ArrowUp class="h-3.5 w-3.5" aria-hidden="true" />
        </a>
      </div>
    </div>
  </div>
</footer>
