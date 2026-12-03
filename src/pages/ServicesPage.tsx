import { motion } from 'motion/react';
import { ArrowRight, Check, ExternalLink } from 'lucide-react';
import { Link } from '../lib/router';
import { SeoHead } from '../components/SeoHead';
import type { ServiceItem } from '../types';

function mapServiceToProjectType(title: string): string {
  if (title.toLowerCase().includes('video') || title.toLowerCase().includes('photo')) {
    return 'Video Editing';
  }
  if (title.toLowerCase().includes('ai')) return 'AI Solution';
  if (title.toLowerCase().includes('game')) return 'Game Development';
  if (title.toLowerCase().includes('website')) return 'Website Development';
  return 'Other';
}

function getServiceDetailUrl(title: string): string {
  const t = title.toLowerCase();
  if (t.includes('video') || t.includes('photo')) return '/services/video-photo-editing';
  if (t.includes('ai')) return '/services/ai-solutions';
  if (t.includes('game')) return '/services/game-development';
  if (t.includes('website') || t.includes('web')) return '/services/website-development';
  return '/services';
}

export function ServicesPage({ services }: { services: ServiceItem[] }) {
  return (
    <>
      <SeoHead
        title="Services | Website Development, AI & Video Editing Kaithal"
        description="Explore professional digital services by Lakshya Digital Studio: fast websites, AI solutions, YouTube/reels video editing and interactive browser games."
        canonicalPath="/services"
        breadcrumbs={[
          { name: 'Home', path: '/' },
          { name: 'Services', path: '/services' },
        ]}
      />
      <div className="max-w-[1200px] mx-auto px-4 sm:px-6 py-14 sm:py-20 space-y-14">
        <div className="max-w-2xl space-y-4">
          <p className="text-sm font-medium text-blue-400">Services</p>
          <h1 className="font-display text-3xl sm:text-5xl font-bold text-white tracking-tight">
            Specialized digital services tailored to your project
          </h1>
          <p className="text-base text-slate-300 leading-relaxed">
            Every project is scoped around your exact objectives. Pricing is provided via custom
            quotation after reviewing deliverables and timeline.
          </p>
        </div>

      <div className="space-y-8">
        {services.map((service, idx) => (
          <motion.section
            key={service.id}
            initial={{ opacity: 0, y: 18 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.1 }}
            transition={{ duration: 0.35, delay: idx * 0.05 }}
            className="rounded-2xl bg-[#0C1224] border border-white/[0.08] p-6 sm:p-8 lg:p-10"
          >
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
              <div className="lg:col-span-6 space-y-4">
                <div className="flex items-center gap-3 text-xs text-slate-400">
                  <span className="font-mono-tabular text-blue-400">
                    {String(idx + 1).padStart(2, '0')}.
                  </span>
                  <span aria-hidden="true">·</span>
                  <span>{service.pricingLabel}</span>
                </div>
                <h2 className="font-display text-2xl sm:text-3xl font-semibold text-white">
                  {service.title}
                </h2>
                <p className="text-sm sm:text-base text-slate-300 leading-relaxed">
                  {service.description}
                </p>

                {service.examples.length > 0 && (
                  <div className="pt-2 space-y-1.5">
                    <p className="text-xs font-medium text-slate-400">Relevant Examples</p>
                    <p className="text-sm text-slate-200">{service.examples.join(' · ')}</p>
                  </div>
                )}

                <div className="pt-4 flex flex-wrap items-center gap-3">
                  <Link
                    to={getServiceDetailUrl(service.title)}
                    className="inline-flex items-center gap-2 px-4 py-2.5 min-h-[44px] rounded-lg bg-blue-600 hover:bg-blue-500 text-sm font-medium text-white transition-colors"
                  >
                    <span>View Full Service & Deliverables</span>
                    <ArrowRight className="w-4 h-4" />
                  </Link>
                  <Link
                    to={`/start-project?service=${encodeURIComponent(
                      mapServiceToProjectType(service.title)
                    )}`}
                    className="inline-flex items-center gap-2 px-4 py-2.5 min-h-[44px] rounded-lg border border-white/10 hover:border-white/20 bg-white/[0.04] text-sm font-medium text-slate-300 hover:text-white transition-colors"
                  >
                    <span>Request Quote</span>
                  </Link>
                </div>
              </div>

              <div className="lg:col-span-6 lg:border-l lg:border-white/[0.08] lg:pl-8 space-y-4">
                <h3 className="text-sm font-semibold text-white">Included Deliverables</h3>
                <ul className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  {service.deliverables.map((deliv) => (
                    <li
                      key={deliv}
                      className="flex items-start gap-2.5 text-sm text-slate-300 bg-[#070B18] border border-white/[0.06] rounded-lg px-3.5 py-2.5"
                    >
                      <Check className="w-4 h-4 text-blue-400 shrink-0 mt-0.5" />
                      <span>{deliv}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          </motion.section>
        ))}
      </div>
    </div>
    </>
  );
}
