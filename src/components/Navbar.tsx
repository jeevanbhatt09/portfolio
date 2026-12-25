import { useState, useEffect } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import { Menu, X, Sun, Moon } from 'lucide-react';
import { useTheme } from '../context/ThemeContext';
import { usePortfolio } from '../context/PortfolioContext';

const DESKTOP_LINKS = [
  { to: '/about', label: 'About' },
  { to: '/services', label: 'Services' },
  { to: '/projects', label: 'Projects' },
  { to: '/skills', label: 'Skills' },
  { to: '/blog', label: 'Blog' },
];

const MOBILE_LINKS = [
  { to: '/', label: 'Home' },
  { to: '/about', label: 'About' },
  { to: '/services', label: 'Services' },
  { to: '/projects', label: 'Projects' },
  { to: '/skills', label: 'Skills' },
  { to: '/experience', label: 'Experience' },
  { to: '/achievements', label: 'Achievements' },
  { to: '/blog', label: 'Blog' },
  { to: '/contact', label: 'Contact' },
];

export function Navbar() {
  const [open, setOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const { pathname } = useLocation();
  const { theme, toggleTheme } = useTheme();
  const { profile } = usePortfolio();

  useEffect(() => {
    setOpen(false);
  }, [pathname]);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  const isActive = (to: string) =>
    to === '/' ? pathname === '/' : pathname === to || pathname.startsWith(`${to}/`);

  return (
    <header
      className={`sticky top-0 z-40 border-b border-hairline transition-colors duration-200 ${
        scrolled
          ? 'bg-canvas/95 shadow-[0_6px_24px_rgba(0,0,0,0.08)] backdrop-blur-md dark:shadow-[0_6px_24px_rgba(0,0,0,0.45)]'
          : 'bg-canvas/95 backdrop-blur-sm'
      }`}
    >
      <div className="mx-auto flex h-16 max-w-[1600px] items-center justify-between gap-8 px-5 sm:px-8 lg:px-10">
        {/* Zone 1: Single-line Brand Wordmark */}
        <Link
          to="/"
          className="shrink-0 whitespace-nowrap font-display text-base font-bold uppercase tracking-[0.06em] text-ink transition-opacity hover:opacity-75 sm:text-lg"
        >
          {profile.name || 'Jeevan Bhatt'}
        </Link>

        {/* Zone 2: 5 concise uppercase navigation links matching the reference aesthetic */}
        <nav
          aria-label="Primary navigation"
          className="hidden items-center gap-7 md:flex lg:gap-10"
        >
          {DESKTOP_LINKS.map((link) => {
            const active = isActive(link.to);
            return (
              <Link
                key={link.to}
                to={link.to}
                className={`relative shrink-0 whitespace-nowrap py-1 text-xs font-medium uppercase tracking-[0.08em] transition-opacity lg:text-sm ${
                  active ? 'text-ink opacity-100' : 'text-ink opacity-70 hover:opacity-100'
                }`}
              >
                {link.label}
                {active && (
                  <motion.span
                    layoutId="nav-underline"
                    transition={{ duration: 0.22, ease: [0.16, 1, 0.3, 1] }}
                    className="absolute inset-x-0 -bottom-0.5 h-[1.5px] bg-current"
                  />
                )}
              </Link>
            );
          })}
        </nav>

        {/* Zone 3: Theme toggle + Primary Contact action */}
        <div className="flex shrink-0 items-center gap-2.5">
          <button
            type="button"
            onClick={toggleTheme}
            className="hidden h-9 w-9 items-center justify-center rounded-full border border-hairline text-ink/75 transition-colors hover:border-ink/40 hover:text-ink md:inline-flex"
            aria-label={theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'}
          >
            {theme === 'dark' ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
          </button>

          <Link
            to="/contact"
            className="hidden shrink-0 whitespace-nowrap rounded-full border border-hairline px-5 py-2 text-xs font-medium uppercase tracking-[0.09em] text-ink transition-colors hover:border-ink/50 hover:bg-ink/10 md:inline-flex"
          >
            Contact
          </Link>

          <button
            type="button"
            onClick={toggleTheme}
            className="inline-flex h-11 w-11 items-center justify-center rounded-full border border-hairline text-ink/80 transition-colors hover:text-ink md:hidden"
            aria-label={theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'}
          >
            {theme === 'dark' ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
          </button>

          <button
            type="button"
            onClick={() => setOpen((prev) => !prev)}
            className="inline-flex h-11 w-11 items-center justify-center rounded-full border border-hairline text-ink transition-colors hover:bg-ink/10 md:hidden"
            aria-label={open ? 'Close menu' : 'Open menu'}
            aria-expanded={open}
          >
            {open ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>

      {/* Mobile Navigation Drawer */}
      <AnimatePresence>
        {open && (
          <motion.nav
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            transition={{ duration: 0.2 }}
            aria-label="Mobile navigation"
            className="overflow-hidden border-t border-hairline bg-canvas md:hidden"
          >
            <div className="flex flex-col px-6 py-4">
              {MOBILE_LINKS.map((link) => {
                const active = isActive(link.to);
                return (
                  <Link
                    key={link.to}
                    to={link.to}
                    className={`flex min-h-[44px] items-center justify-between border-b border-hairline/60 text-sm font-medium uppercase tracking-[0.06em] transition-colors last:border-b-0 ${
                      active ? 'text-ink' : 'text-muted hover:text-ink'
                    }`}
                  >
                    <span>{link.label}</span>
                  </Link>
                );
              })}
            </div>
          </motion.nav>
        )}
      </AnimatePresence>
    </header>
  );
}
