import React, { useEffect, useRef, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import {
  Mail,
  Send,
  Github,
  Linkedin,
  Instagram,
  Youtube,
  Facebook,
  CheckCircle2,
  MapPin,
  Loader2,
  MessageCircle,
} from 'lucide-react';
import { SectionTitle } from '../components/SectionTitle';
import { PageTransition, Reveal } from '../components/PageTransition';
import { usePortfolio } from '../context/PortfolioContext';
import { useToast } from '../context/ToastContext';
import { submitContactMessage } from '../firebase/firestore';
import { buildWhatsAppUrl, contactFormSchema, sanitizeUrl } from '../utils/validation';
import { useSEO } from '../hooks/useSEO';

export function Contact() {
  useSEO({
    title: 'Contact',
    description:
      'Get in touch with Jeevan Bhatt for web development, Android apps, UI/UX design, video editing, or collaboration.',
  });

  const { profile, settings } = usePortfolio();
  const { showToast } = useToast();
  const [searchParams] = useSearchParams();

  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [subject, setSubject] = useState('');
  const [message, setMessage] = useState('');
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [submitting, setSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [website, setWebsite] = useState('');
  const formStartedAt = useRef(Date.now());

  useEffect(() => {
    const presetSubject = searchParams.get('subject');
    if (presetSubject) {
      setSubject(presetSubject.slice(0, 180));
    }
  }, [searchParams]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrors({});

    // Quiet bot checks: hidden honeypot, minimum completion time, and a short browser cooldown.
    if (website.trim()) {
      setSubmitted(true);
      return;
    }
    if (Date.now() - formStartedAt.current < 3000) {
      showToast('Please take a moment to review your message before sending.', 'error');
      return;
    }
    const cooldownKey = 'portfolio-contact-last-submit';
    const lastSubmit = Number(window.localStorage.getItem(cooldownKey) || 0);
    if (Date.now() - lastSubmit < 30000) {
      showToast('Please wait a little before sending another message.', 'error');
      return;
    }

    const parsed = contactFormSchema.safeParse({ name, email, subject, message });
    if (!parsed.success) {
      const nextErrors: Record<string, string> = {};
      for (const issue of parsed.error.issues) {
        const key = String(issue.path[0] || 'form');
        if (!nextErrors[key]) nextErrors[key] = issue.message;
      }
      setErrors(nextErrors);
      showToast('Please check the highlighted form fields.', 'error');
      return;
    }

    setSubmitting(true);
    try {
      await submitContactMessage(parsed.data);
      window.localStorage.setItem(cooldownKey, String(Date.now()));
      setSubmitted(true);
      setName('');
      setEmail('');
      setSubject('');
      setMessage('');
      showToast('Message sent successfully! Thank you for reaching out.', 'success');
    } catch (error) {
      console.error('Contact form submission failed:', error);
      showToast('Could not send your message right now. Please try again or email directly.', 'error');
    } finally {
      setSubmitting(false);
    }
  };

  const contactEmail = settings.email || profile.email;
  const socialLinks = [
    { label: 'GitHub', url: sanitizeUrl(settings.githubUrl), icon: Github },
    { label: 'LinkedIn', url: sanitizeUrl(settings.linkedinUrl), icon: Linkedin },
    { label: 'Instagram', url: sanitizeUrl(settings.instagramUrl), icon: Instagram },
    { label: 'YouTube', url: sanitizeUrl(settings.youtubeUrl), icon: Youtube },
    { label: 'Facebook', url: sanitizeUrl(settings.facebookUrl), icon: Facebook },
  ].filter((s) => Boolean(s.url));

  return (
    <PageTransition className="bg-canvas py-12 sm:py-16 lg:py-24">
      <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        <SectionTitle
          as="h1"
          eyebrow="Contact"
          title="Let’s build something meaningful."
          description="Send a message regarding projects, collaborations, speaking, or educational initiatives. I’ll get back to you as soon as possible."
        />

        <div className="mt-10 grid grid-cols-1 gap-8 sm:mt-14 sm:gap-12 lg:grid-cols-12">
          {/* Contact Details Sidebar */}
          <Reveal delay={0.04} className="space-y-6 sm:space-y-8 lg:col-span-5">
            <div className="rounded-[24px] border border-hairline bg-card p-5 sm:p-7">
              <h2 className="font-display text-lg font-bold text-ink">Direct Contact</h2>
              <div className="mt-5 space-y-4">
                {contactEmail && (
                  <div className="space-y-3">
                    <a
                      href={`mailto:${contactEmail}`}
                      className="flex items-start gap-3 text-sm text-muted transition-colors hover:text-ink"
                    >
                      <Mail className="mt-0.5 h-4 w-4 shrink-0 text-accent-brand" aria-hidden="true" />
                      <div className="min-w-0">
                        <p className="text-xs text-muted">Email</p>
                        <p className="break-all font-medium text-ink">{contactEmail}</p>
                      </div>
                    </a>
                    {buildWhatsAppUrl(
                      settings.whatsappNumber,
                      `Hi ${profile.name || 'Jeevan'}, I reached out via your portfolio website.`,
                    ) && (
                      <div className="pt-1">
                        <a
                          href={buildWhatsAppUrl(
                            settings.whatsappNumber,
                            `Hi ${profile.name || 'Jeevan'}, I reached out via your portfolio website.`,
                          )}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex min-h-[44px] items-center justify-center gap-2 rounded-full border border-hairline bg-card px-4 py-2.5 text-sm font-medium text-ink transition-colors hover:border-ink/60 hover:bg-surface"
                        >
                          <MessageCircle className="h-4 w-4 text-[#25D366]" aria-hidden="true" />
                          WhatsApp
                        </a>
                      </div>
                    )}
                  </div>
                )}
                {profile.location && (
                  <div className="flex items-start gap-3 text-sm text-muted">
                    <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-accent-brand" aria-hidden="true" />
                    <div>
                      <p className="text-xs text-muted">Location</p>
                      <p className="font-medium text-ink">{profile.location}</p>
                    </div>
                  </div>
                )}
              </div>

              {socialLinks.length > 0 && (
                <div className="mt-7 border-t border-hairline pt-6">
                  <h3 className="text-xs font-medium text-muted">Social Channels</h3>
                  <div className="mt-4 flex flex-wrap gap-2.5">
                    {socialLinks.map(({ label, url, icon: Icon }) => (
                      <a
                        key={label}
                        href={url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex min-h-[44px] items-center gap-2 rounded-full border border-hairline bg-surface px-4 py-2 text-xs font-medium text-ink transition-colors hover:border-ink/60"
                      >
                        <Icon className="h-4 w-4" aria-hidden="true" />
                        {label}
                      </a>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </Reveal>

          {/* Contact Form */}
          <Reveal delay={0.1} className="lg:col-span-7">
            <div className="rounded-[24px] border border-hairline bg-card p-5 sm:p-8 lg:p-9">
              {submitted ? (
                <div className="py-10 text-center">
                  <CheckCircle2 className="mx-auto mb-4 h-12 w-12 text-emerald-500" aria-hidden="true" />
                  <h2 className="font-display text-2xl font-bold text-ink">Message Sent</h2>
                  <p className="mx-auto mt-2 max-w-md text-sm leading-relaxed text-muted">
                    Thank you for reaching out. Your message has been received and I’ll respond soon.
                  </p>
                  <button
                    type="button"
                    onClick={() => setSubmitted(false)}
                    className="mt-6 rounded-lg border border-hairline px-5 py-2.5 text-sm font-medium text-ink hover:bg-surface"
                  >
                    Send Another Message
                  </button>
                </div>
              ) : (
                <form onSubmit={handleSubmit} noValidate className="space-y-5">
                  <div
                    aria-hidden="true"
                    className="absolute -left-[10000px] top-auto h-px w-px overflow-hidden"
                  >
                    <label htmlFor="contact-website">Leave this field empty</label>
                    <input
                      id="contact-website"
                      type="text"
                      name="website"
                      tabIndex={-1}
                      autoComplete="off"
                      value={website}
                      onChange={(e) => setWebsite(e.target.value)}
                    />
                  </div>
                  <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
                    <div>
                      <label htmlFor="contact-name" className="mb-1.5 block text-sm font-medium text-ink">
                        Name
                      </label>
                      <input
                        id="contact-name"
                        type="text"
                        required
                        maxLength={100}
                        value={name}
                        onChange={(e) => setName(e.target.value)}
                        placeholder="Your name"
                        className="min-h-[44px] w-full rounded-xl border border-hairline bg-surface px-4 text-sm text-ink placeholder:text-muted focus:border-ink focus:outline-none"
                      />
                      {errors.name && <p className="mt-1.5 text-xs text-rose-500">{errors.name}</p>}
                    </div>

                    <div>
                      <label htmlFor="contact-email" className="mb-1.5 block text-sm font-medium text-ink">
                        Email
                      </label>
                      <input
                        id="contact-email"
                        type="email"
                        required
                        maxLength={160}
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        placeholder="you@example.com"
                        className="min-h-[44px] w-full rounded-xl border border-hairline bg-surface px-4 text-sm text-ink placeholder:text-muted focus:border-ink focus:outline-none"
                      />
                      {errors.email && <p className="mt-1.5 text-xs text-rose-500">{errors.email}</p>}
                    </div>
                  </div>

                  <div>
                    <label htmlFor="contact-subject" className="mb-1.5 block text-sm font-medium text-ink">
                      Subject
                    </label>
                    <input
                      id="contact-subject"
                      type="text"
                      required
                      maxLength={180}
                      value={subject}
                      onChange={(e) => setSubject(e.target.value)}
                      placeholder="What is this about?"
                      className="min-h-[44px] w-full rounded-xl border border-hairline bg-surface px-4 text-sm text-ink placeholder:text-muted focus:border-ink focus:outline-none"
                    />
                    {errors.subject && <p className="mt-1.5 text-xs text-rose-500">{errors.subject}</p>}
                  </div>

                  <div>
                    <label htmlFor="contact-message" className="mb-1.5 block text-sm font-medium text-ink">
                      Message
                    </label>
                    <textarea
                      id="contact-message"
                      required
                      rows={6}
                      maxLength={4000}
                      value={message}
                      onChange={(e) => setMessage(e.target.value)}
                      placeholder="Tell me about your project or question..."
                      className="w-full resize-y rounded-xl border border-hairline bg-surface p-4 text-sm text-ink placeholder:text-muted focus:border-ink focus:outline-none"
                    />
                    {errors.message && <p className="mt-1.5 text-xs text-rose-500">{errors.message}</p>}
                  </div>

                  <button
                    type="submit"
                    disabled={submitting}
                    className="contact-gradient-btn min-h-[46px] w-full gap-2 px-8 py-3 text-xs disabled:cursor-not-allowed disabled:opacity-65 sm:w-auto"
                  >
                    {submitting ? (
                      <>
                        <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
                        Sending...
                      </>
                    ) : (
                      <>
                        <Send className="h-4 w-4" aria-hidden="true" />
                        Send Message
                      </>
                    )}
                  </button>
                </form>
              )}
            </div>
          </Reveal>
        </div>
      </div>
    </PageTransition>
  );
}
