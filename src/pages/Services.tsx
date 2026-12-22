import { Link } from 'react-router-dom';
import { Mail } from 'lucide-react';
import { SectionTitle } from '../components/SectionTitle';
import { ServiceCard } from '../components/ServiceCard';
import { usePortfolio } from '../context/PortfolioContext';
import { useSEO } from '../hooks/useSEO';

export function Services() {
  useSEO({
    title: 'Services',
    description:
      'Services offered by Jeevan Bhatt: Graphic Design, Web Development, UI/UX Design, Video Editing, and Android Application Development.',
  });

  const { services } = usePortfolio();

  return (
    <div className="bg-canvas py-16 lg:py-24">
      <div className="mx-auto max-w-7xl px-6 lg:px-8">
        <SectionTitle
          as="h1"
          eyebrow="Services"
          title="What I Offer"
          description="Practical creative and technical services tailored for individuals, educators, creators, and growing brands."
        />

        <div className="mt-12 grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
          {services.map((service, idx) => (
            <ServiceCard key={service.id} service={service} index={idx} />
          ))}
        </div>

        {/* Bottom Collaboration Band */}
        <div className="mt-16 flex flex-col items-start justify-between gap-6 rounded-2xl border border-hairline bg-surface p-8 sm:flex-row sm:items-center lg:p-10">
          <div className="max-w-xl">
            <h2 className="font-display text-2xl font-bold text-ink">
              Need something tailored to your project?
            </h2>
            <p className="mt-2 text-sm leading-relaxed text-muted sm:text-base">
              Share your goals, scope, and timeline, and I will get back to you to discuss the best
              approach.
            </p>
          </div>
          <Link
            to="/contact"
            className="inline-flex min-h-[44px] shrink-0 items-center gap-2 whitespace-nowrap rounded-lg bg-[#FFC928] px-6 py-3 text-sm font-semibold text-[#0B0D10] transition-colors hover:bg-[#f0b917]"
          >
            <Mail className="h-4 w-4" aria-hidden="true" />
            Contact Me
          </Link>
        </div>
      </div>
    </div>
  );
}
