import { Mail, Phone, ArrowRight, ArrowUpRight } from 'lucide-react';
import { InquiryForm } from '../components/InquiryForm';
import { SeoHead } from '../components/SeoHead';
import { Link } from '../lib/router';
import type { SiteSettings } from '../types';

export function ContactPage({ settings }: { settings: SiteSettings }) {
  const cleanPhone = settings.contactPhone.replace(/[^+\d]/g, '');

  return (
    <div className="max-w-[1200px] mx-auto px-4 sm:px-6 py-14 sm:py-20">
      <SeoHead
        title="Contact Lakshya Digital Studio | Get a Free Quote"
        description="Tell us about your project and get a free quote. Call or WhatsApp +91 96717 72205 or email. Based in Kaithal, Haryana, working with clients across India."
        canonicalPath="/contact"
        breadcrumbs={[
          { name: 'Home', url: '/' },
          { name: 'Contact' },
        ]}
      />

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-start">
        <div className="lg:col-span-5 space-y-8">
          <div className="space-y-3">
            <p className="text-sm font-medium text-blue-400">Contact</p>
            <h1 className="font-display text-3xl sm:text-5xl font-bold text-white tracking-tight">
              Contact us for a free quote
            </h1>
            <p className="text-base text-slate-300 leading-relaxed">
              Tell us about your project and get a free quote. Call or WhatsApp +91 96717 72205 or email. Based in Kaithal, Haryana, working with clients across India.
            </p>
          </div>

          <div className="space-y-4">
            <div className="rounded-2xl bg-[#0C1224] border border-white/[0.08] p-6 space-y-4">
              <div className="space-y-1">
                <p className="text-xs text-slate-400">Phone</p>
                <p className="font-mono-tabular text-lg font-semibold text-white">
                  {settings.contactPhone}
                </p>
              </div>
              <a
                href={`tel:${cleanPhone}`}
                className="inline-flex items-center justify-center gap-2 w-full px-5 py-3 min-h-[44px] rounded-lg bg-blue-600 hover:bg-blue-500 text-sm font-medium text-white transition-colors"
              >
                <Phone className="w-4 h-4" />
                <span>Call Now</span>
              </a>
            </div>

            <div className="rounded-2xl bg-[#0C1224] border border-white/[0.08] p-6 space-y-4">
              <div className="space-y-1">
                <p className="text-xs text-slate-400">Email</p>
                <p className="text-lg font-semibold text-white break-all">
                  {settings.contactEmail}
                </p>
              </div>
              <a
                href={`mailto:${settings.contactEmail}`}
                className="inline-flex items-center justify-center gap-2 w-full px-5 py-3 min-h-[44px] rounded-lg bg-white/[0.06] hover:bg-white/10 border border-white/10 text-sm font-medium text-white transition-colors"
              >
                <Mail className="w-4 h-4 text-blue-400" />
                <span>Email Me</span>
              </a>
            </div>

            <div className="rounded-2xl bg-[#0C1224] border border-white/[0.08] p-6 space-y-3">
              <p className="text-sm font-semibold text-white">Explore More</p>
              <div className="flex flex-wrap gap-3">
                <Link
                  to="/start-project"
                  className="inline-flex items-center gap-1.5 text-sm font-medium text-blue-400 hover:text-blue-300"
                >
                  <span>Start a Project</span>
                  <ArrowRight className="w-4 h-4" />
                </Link>
                {settings.socialLinks.map((s) => (
                  <a
                    key={`${s.label}-${s.url}`}
                    href={s.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1 text-sm text-slate-300 hover:text-white"
                  >
                    <span>{s.label}</span>
                    <ArrowUpRight className="w-3.5 h-3.5" />
                  </a>
                ))}
              </div>
            </div>
          </div>
        </div>

        <div className="lg:col-span-7">
          <InquiryForm />
        </div>
      </div>
    </div>
  );
}
