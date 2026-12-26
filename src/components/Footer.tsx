import { Link } from 'react-router-dom';
import { Github, Linkedin, Instagram, Youtube, Facebook, Mail, MessageCircle } from 'lucide-react';
import { usePortfolio } from '../context/PortfolioContext';
import { buildWhatsAppUrl, sanitizeUrl } from '../utils/urlHelpers';

const FOOTER_LINKS = [
  { to: '/about', label: 'About' },
  { to: '/services', label: 'Services' },
  { to: '/projects', label: 'Projects' },
  { to: '/skills', label: 'Skills' },
  { to: '/experience', label: 'Experience' },
  { to: '/achievements', label: 'Achievements' },
  { to: '/blog', label: 'Blog' },
  { to: '/contact', label: 'Contact' },
];

export function Footer() {
  const { profile, settings } = usePortfolio();
  const year = new Date().getFullYear();

  const socials = [
    { label: 'GitHub', url: sanitizeUrl(settings.githubUrl), icon: Github },
    { label: 'LinkedIn', url: sanitizeUrl(settings.linkedinUrl), icon: Linkedin },
    { label: 'Instagram', url: sanitizeUrl(settings.instagramUrl), icon: Instagram },
    { label: 'YouTube', url: sanitizeUrl(settings.youtubeUrl), icon: Youtube },
    { label: 'Facebook', url: sanitizeUrl(settings.facebookUrl), icon: Facebook },
  ].filter((s) => Boolean(s.url));

  const email = settings.email || profile.email;

  return (
    <footer className="border-t border-hairline bg-canvas">
      <div className="mx-auto max-w-[1600px] px-4 py-12 sm:px-8 sm:py-16 lg:px-10">
        <div className="grid grid-cols-1 gap-9 sm:gap-10 md:grid-cols-12">
          {/* Brand Column */}
          <div className="md:col-span-5">
            <Link
              to="/"
              className="font-display text-2xl font-black uppercase tracking-[-0.01em] text-ink"
            >
              {profile.name || 'Jeevan Bhatt'}
            </Link>
            <p className="mt-2.5 max-w-xs text-sm font-light leading-relaxed text-muted">
              Developer, designer, educator, and founder of Novica Labs.
            </p>
            <p className="mt-3 text-xs uppercase tracking-[0.12em] text-muted">
              {settings.domain || 'jeevanbhatt.com.np'}
            </p>
          </div>

          {/* Navigation Column */}
          <div className="md:col-span-4">
            <h2 className="font-display text-xs font-medium uppercase tracking-[0.16em] text-ink">
              Navigation
            </h2>
            <ul className="mt-3.5 grid grid-cols-2 gap-x-6 gap-y-1">
              {FOOTER_LINKS.map((item) => (
                <li key={item.to}>
                  <Link
                    to={item.to}
                    className="inline-flex min-h-[40px] items-center text-sm font-light text-muted transition-colors hover:text-ink"
                  >
                    {item.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Connect Column */}
          <div className="md:col-span-3">
            <h2 className="font-display text-xs font-medium uppercase tracking-[0.16em] text-ink">
              Connect
            </h2>
            <div className="mt-3.5 flex flex-col gap-3">
              {email && (
                <div className="space-y-1.5">
                  <a
                    href={`mailto:${email}`}
                    className="inline-flex min-h-[40px] max-w-full items-center gap-2 text-sm font-light text-muted transition-colors hover:text-ink"
                  >
                    <Mail className="h-4 w-4 shrink-0" aria-hidden="true" />
                    <span className="truncate">{email}</span>
                  </a>
                  {buildWhatsAppUrl(settings.whatsappNumber) && (
                    <div>
                      <a
                        href={buildWhatsAppUrl(settings.whatsappNumber)}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex min-h-[40px] items-center gap-1.5 text-xs font-medium uppercase tracking-[0.06em] text-muted transition-colors hover:text-ink"
                      >
                        <MessageCircle className="h-3.5 w-3.5 text-[#25D366]" aria-hidden="true" />
                        WhatsApp
                      </a>
                    </div>
                  )}
                </div>
              )}
              {socials.length > 0 && (
                <div className="mt-1 flex flex-wrap items-center gap-2.5">
                  {socials.map(({ label, url, icon: Icon }) => (
                    <a
                      key={label}
                      href={url}
                      target="_blank"
                      rel="noopener noreferrer"
                      aria-label={label}
                      className="inline-flex h-11 w-11 items-center justify-center rounded-full border border-hairline text-muted transition-colors hover:border-ink/60 hover:text-ink"
                    >
                      <Icon className="h-4 w-4" />
                    </a>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>

        <div className="mt-12 flex flex-col items-start justify-between gap-4 border-t border-hairline pt-8 text-xs font-light text-muted sm:flex-row sm:items-center">
          <p>
            &copy; {year} {profile.name || 'Jeevan Bhatt'}. All rights reserved.
          </p>
          <p className="uppercase tracking-[0.1em]">{settings.domain || 'jeevanbhatt.com.np'}</p>
        </div>
      </div>
    </footer>
  );
}
