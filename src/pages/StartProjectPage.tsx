import { useRouter } from '../lib/router';
import { InquiryForm } from '../components/InquiryForm';
import { SeoHead } from '../components/SeoHead';
import { Phone, Mail } from 'lucide-react';
import type { SiteSettings } from '../types';

export function StartProjectPage({ settings }: { settings: SiteSettings }) {
  const { query } = useRouter();
  const defaultService = query.get('service') || 'Website Development';
  const cleanPhone = settings.contactPhone.replace(/[^+\d]/g, '');

  return (
    <>
      <SeoHead
        title="Start a Project | Get a Quote | Lakshya Digital Studio"
        description="Share your project brief for web development, video editing, or AI solutions with Lakshya Digital Studio in Kaithal, Haryana. Fast turnaround and transparent pricing."
        canonicalPath="/start-project"
        breadcrumbs={[
          { name: 'Home', path: '/' },
          { name: 'Start a Project', path: '/start-project' },
        ]}
      />
      <div className="max-w-[1000px] mx-auto px-4 sm:px-6 py-14 sm:py-20 space-y-10">
      <div className="space-y-4 max-w-2xl">
        <p className="text-sm font-medium text-blue-400">Start a Project</p>
        <h1 className="font-display text-3xl sm:text-5xl font-bold text-white tracking-tight">
          Tell me what you want to build
        </h1>
        <p className="text-base text-slate-300 leading-relaxed">
          Complete the project brief below to request a quote. Once reviewed, we will schedule a
          requirements discussion and agree on scope, pricing, timeline, and payment terms before
          work begins.
        </p>

        <div className="flex flex-wrap items-center gap-4 pt-1 text-sm text-slate-300">
          <a
            href={`tel:${cleanPhone}`}
            className="inline-flex items-center gap-2 hover:text-white transition-colors"
          >
            <Phone className="w-4 h-4 text-blue-400" />
            <span className="font-mono-tabular">{settings.contactPhone}</span>
          </a>
          <span className="text-slate-600" aria-hidden="true">·</span>
          <a
            href={`mailto:${settings.contactEmail}`}
            className="inline-flex items-center gap-2 hover:text-white transition-colors"
          >
            <Mail className="w-4 h-4 text-blue-400" />
            <span>{settings.contactEmail}</span>
          </a>
        </div>
      </div>

      <InquiryForm defaultProjectType={defaultService} />
    </div>
    </>
  );
}
