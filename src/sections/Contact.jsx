import { useEffect, useState } from 'react';
import { Check, Copy, Mail } from 'lucide-react';
import { Reveal } from '../components/Reveal';
import { SectionHeading } from '../components/SectionHeading';
import { SocialLinks } from '../components/SocialLinks';

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

/**
 * Contact section featuring copy-to-clipboard email button with toast feedback,
 * social links with hover motion, and a validated Formspree form.
 */
export function Contact({ contact, socials }) {
  const [formState, setFormState] = useState({ name: '', email: '', message: '' });
  const [errors, setErrors] = useState({});
  const [status, setStatus] = useState('idle');
  const [statusMessage, setStatusMessage] = useState('');
  const [copied, setCopied] = useState(false);

  const profileLinks = socials.filter((item) => item.id !== 'email');
  const isPlaceholderEndpoint = contact.formspreeEndpoint.includes('YOUR_FORM_ID');

  useEffect(() => {
    if (!copied) return;
    const timer = setTimeout(() => setCopied(false), 2200);
    return () => clearTimeout(timer);
  }, [copied]);

  const handleCopyEmail = async () => {
    try {
      await navigator.clipboard.writeText(contact.email);
      setCopied(true);
    } catch {
      window.location.href = `mailto:${contact.email}`;
    }
  };

  const validate = () => {
    const nextErrors = {};
    if (!formState.name.trim()) {
      nextErrors.name = contact.form.validation.nameRequired;
    }
    if (!formState.email.trim()) {
      nextErrors.email = contact.form.validation.emailRequired;
    } else if (!EMAIL_REGEX.test(formState.email.trim())) {
      nextErrors.email = contact.form.validation.emailInvalid;
    }
    if (!formState.message.trim() || formState.message.trim().length < 10) {
      nextErrors.message = contact.form.validation.messageMinLength;
    }
    return nextErrors;
  };

  const handleChange = (field) => (event) => {
    setFormState((prev) => ({ ...prev, [field]: event.target.value }));
    if (errors[field]) {
      setErrors((prev) => ({ ...prev, [field]: undefined }));
    }
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    const validationErrors = validate();
    if (Object.keys(validationErrors).length > 0) {
      setErrors(validationErrors);
      return;
    }

    if (isPlaceholderEndpoint) {
      setStatus('error');
      setStatusMessage(contact.form.placeholderNotice);
      return;
    }

    setStatus('submitting');
    setStatusMessage('');

    try {
      const response = await fetch(contact.formspreeEndpoint, {
        method: 'POST',
        headers: {
          Accept: 'application/json',
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          name: formState.name.trim(),
          email: formState.email.trim(),
          message: formState.message.trim(),
        }),
      });

      if (!response.ok) {
        throw new Error('Submission failed');
      }

      setStatus('success');
      setStatusMessage(contact.form.successMessage);
      setFormState({ name: '', email: '', message: '' });
      setErrors({});
    } catch {
      setStatus('error');
      setStatusMessage(contact.form.errorFallback);
    }
  };

  return (
    <section id={contact.id} className="relative py-8 pb-12 md:py-12 md:pb-16">
      <div className="mx-auto max-w-content px-4 sm:px-6 lg:px-8">
        <SectionHeading
          label={contact.label}
          title={contact.heading}
          subtitle={contact.statement}
        />

        <div className="grid gap-10 lg:grid-cols-12">
          <Reveal delay={0} className="space-y-6 lg:col-span-5">
            <div className="space-y-3">
              <div className="flex flex-wrap items-center gap-3">
                <button
                  type="button"
                  onClick={handleCopyEmail}
                  data-cursor-label="Copy"
                  className="accent-gradient-bg inline-flex items-center gap-2.5 rounded-lg px-5 py-3 text-sm font-semibold text-white transition-opacity hover:opacity-95 dark:text-[#042420]"
                >
                  {copied ? (
                    <Check className="h-4 w-4" aria-hidden="true" />
                  ) : (
                    <Copy className="h-4 w-4" aria-hidden="true" />
                  )}
                  <span>{copied ? contact.copiedToastLabel : contact.copyEmailLabel}</span>
                </button>

                <a
                  href={`mailto:${contact.email}`}
                  data-cursor-label="Open"
                  className="inline-flex items-center gap-2 rounded-lg border border-line-light bg-surface-light px-4 py-3 text-sm font-medium text-ink-light transition-colors hover:border-accent-light/50 hover:text-accent-light dark:border-line-dark dark:bg-surface-dark dark:text-ink-dark dark:hover:border-accent-darkEnd/50 dark:hover:text-accent-darkText"
                >
                  <Mail className="h-4 w-4" aria-hidden="true" />
                  <span>{contact.emailButtonLabel}</span>
                </a>
              </div>

              <p className="font-mono text-xs text-muted-light dark:text-muted-dark">
                {contact.email}
              </p>

              <div aria-live="polite" className="min-h-[1.25rem]">
                {copied ? (
                  <p className="inline-flex items-center gap-1.5 rounded-md border border-emerald-500/30 bg-emerald-500/10 px-2.5 py-1 font-mono text-xs text-emerald-700 dark:text-emerald-300">
                    <Check className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>{contact.copiedToastLabel}</span>
                  </p>
                ) : null}
              </div>
            </div>

            <div>
              <SocialLinks items={profileLinks} showLabels />
            </div>
          </Reveal>

          <Reveal delay={0.08} className="lg:col-span-7">
            <form
              onSubmit={handleSubmit}
              noValidate
              className="rounded-2xl border border-line-light bg-surface-light p-6 dark:border-line-dark dark:bg-surface-dark sm:p-7"
            >
              <h3 className="font-display text-lg font-bold text-ink-light dark:text-ink-dark">
                {contact.form.heading}
              </h3>

              <div className="mt-5 grid gap-4 sm:grid-cols-2">
                <div>
                  <label
                    htmlFor="contact-name"
                    className="block font-mono text-xs text-muted-light dark:text-muted-dark"
                  >
                    {contact.form.nameLabel}
                  </label>
                  <input
                    id="contact-name"
                    name="name"
                    type="text"
                    autoComplete="name"
                    value={formState.name}
                    onChange={handleChange('name')}
                    placeholder={contact.form.namePlaceholder}
                    aria-invalid={Boolean(errors.name)}
                    aria-describedby={errors.name ? 'contact-name-error' : undefined}
                    className="mt-1.5 w-full rounded-lg border border-line-light bg-canvas-light px-3.5 py-2.5 text-sm text-ink-light placeholder:text-muted-light/70 dark:border-line-dark dark:bg-canvas-dark dark:text-ink-dark dark:placeholder:text-muted-dark/70"
                  />
                  {errors.name ? (
                    <p
                      id="contact-name-error"
                      role="alert"
                      className="mt-1 text-xs text-red-700 dark:text-red-400"
                    >
                      {errors.name}
                    </p>
                  ) : null}
                </div>

                <div>
                  <label
                    htmlFor="contact-email"
                    className="block font-mono text-xs text-muted-light dark:text-muted-dark"
                  >
                    {contact.form.emailLabel}
                  </label>
                  <input
                    id="contact-email"
                    name="email"
                    type="email"
                    autoComplete="email"
                    value={formState.email}
                    onChange={handleChange('email')}
                    placeholder={contact.form.emailPlaceholder}
                    aria-invalid={Boolean(errors.email)}
                    aria-describedby={errors.email ? 'contact-email-error' : undefined}
                    className="mt-1.5 w-full rounded-lg border border-line-light bg-canvas-light px-3.5 py-2.5 text-sm text-ink-light placeholder:text-muted-light/70 dark:border-line-dark dark:bg-canvas-dark dark:text-ink-dark dark:placeholder:text-muted-dark/70"
                  />
                  {errors.email ? (
                    <p
                      id="contact-email-error"
                      role="alert"
                      className="mt-1 text-xs text-red-700 dark:text-red-400"
                    >
                      {errors.email}
                    </p>
                  ) : null}
                </div>
              </div>

              <div className="mt-4">
                <label
                  htmlFor="contact-message"
                  className="block font-mono text-xs text-muted-light dark:text-muted-dark"
                >
                  {contact.form.messageLabel}
                </label>
                <textarea
                  id="contact-message"
                  name="message"
                  rows={4}
                  value={formState.message}
                  onChange={handleChange('message')}
                  placeholder={contact.form.messagePlaceholder}
                  aria-invalid={Boolean(errors.message)}
                  aria-describedby={errors.message ? 'contact-message-error' : undefined}
                  className="mt-1.5 w-full rounded-lg border border-line-light bg-canvas-light px-3.5 py-2.5 text-sm text-ink-light placeholder:text-muted-light/70 dark:border-line-dark dark:bg-canvas-dark dark:text-ink-dark dark:placeholder:text-muted-dark/70"
                />
                {errors.message ? (
                  <p
                    id="contact-message-error"
                    role="alert"
                    className="mt-1 text-xs text-red-700 dark:text-red-400"
                  >
                    {errors.message}
                  </p>
                ) : null}
              </div>

              <div className="mt-5 flex items-center justify-between gap-3">
                <button
                  type="submit"
                  disabled={status === 'submitting'}
                  className="inline-flex items-center rounded-lg border border-line-light bg-canvas-light px-4 py-2.5 text-sm font-medium text-ink-light transition-colors hover:border-accent-light/50 hover:text-accent-light disabled:opacity-60 dark:border-line-dark dark:bg-canvas-dark dark:text-ink-dark dark:hover:border-accent-darkEnd/50 dark:hover:text-accent-darkText"
                >
                  {status === 'submitting' ? contact.form.sendingLabel : contact.form.submitLabel}
                </button>
              </div>

              {statusMessage ? (
                <p
                  role="status"
                  className={`mt-3 rounded-lg border px-3 py-2 text-xs leading-relaxed ${
                    status === 'success'
                      ? 'border-emerald-500/30 bg-emerald-500/10 text-emerald-700 dark:text-emerald-300'
                      : 'border-line-light bg-canvas-light text-muted-light dark:border-line-dark dark:bg-canvas-dark dark:text-muted-dark'
                  }`}
                >
                  {statusMessage}
                </p>
              ) : null}
            </form>
          </Reveal>
        </div>
      </div>
    </section>
  );
}
