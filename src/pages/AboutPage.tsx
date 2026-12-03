import { motion } from 'motion/react';
import { ArrowRight, Mail, Phone } from 'lucide-react';
import { SeoHead } from '../components/SeoHead';
import { SafeImage } from '../components/SafeImage';
import { Link } from '../lib/router';
import type { SiteSettings } from '../types';

const SKILLS = [
  'Website Development',
  'Frontend Development',
  'UI Design',
  'Video Editing',
  'Photo Editing',
  'AI Tools and Workflows',
  'AI Chatbot Integration',
  'Game Development',
  'Digital Creative Projects',
];

export function AboutPage({ settings }: { settings: SiteSettings }) {
  const cleanPhone = settings.contactPhone.replace(/[^+\d]/g, '');

  return (
    <div className="max-w-[1200px] mx-auto px-4 sm:px-6 py-14 sm:py-20 space-y-16">
      <SeoHead
        title="About Lakshya Malik | Digital Studio in Kaithal, Haryana"
        description="Meet Lakshya Malik, a digital marketer, graphic designer and AI web developer from Barta, Kaithal, building websites and creative work for local businesses."
        canonicalPath="/about"
        breadcrumbs={[
          { name: 'Home', url: '/' },
          { name: 'About' },
        ]}
      />

      <div className="max-w-3xl space-y-6">
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4, ease: [0.16, 1, 0.3, 1] }}
          className="space-y-6"
        >
          <div className="space-y-2">
            <p className="text-sm font-medium text-blue-400">About the Founder</p>
            <h1 className="font-display text-3xl sm:text-5xl font-bold text-white tracking-tight">
              About Lakshya Digital Studio
            </h1>
            <p className="text-sm text-slate-400">
              {settings.founderName} &middot; Founder &amp; Digital Developer &middot; Barta, Kaithal, Haryana
            </p>
          </div>

          <div className="space-y-4 text-base sm:text-lg text-slate-300 leading-relaxed whitespace-pre-line">
            {settings.founderIntro}
          </div>

          <div className="flex flex-wrap items-center gap-3 pt-2">
            <Link
              to="/start-project"
              className="inline-flex items-center gap-2 px-6 py-3 min-h-[44px] rounded-lg bg-blue-600 hover:bg-blue-500 text-sm font-medium text-white transition-colors"
            >
              <span>Start a Project</span>
              <ArrowRight className="w-4 h-4" />
            </Link>
            <a
              href={`tel:${cleanPhone}`}
              className="inline-flex items-center gap-2 px-5 py-3 min-h-[44px] rounded-lg bg-white/[0.06] hover:bg-white/10 border border-white/10 text-sm font-medium text-white transition-colors"
            >
              <Phone className="w-4 h-4 text-blue-400" />
              <span>Call Now</span>
            </a>
            <a
              href={`mailto:${settings.contactEmail}`}
              className="inline-flex items-center gap-2 px-5 py-3 min-h-[44px] rounded-lg bg-white/[0.06] hover:bg-white/10 border border-white/10 text-sm font-medium text-white transition-colors"
            >
              <Mail className="w-4 h-4 text-blue-400" />
              <span>Email Me</span>
            </a>
          </div>
        </motion.div>
      </div>

      {/* Core Skills */}
      <section className="pt-12 border-t border-white/[0.08] space-y-8">
        <div className="space-y-2 max-w-xl">
          <p className="text-sm font-medium text-blue-400">Capabilities & Focus Areas</p>
          <h2 className="font-display text-2xl sm:text-3xl font-semibold text-white tracking-tight">
            Core Skills
          </h2>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {SKILLS.map((skill, idx) => (
            <motion.div
              key={skill}
              initial={{ opacity: 0, y: 12 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.15 }}
              transition={{ duration: 0.3, delay: idx * 0.03 }}
              className="rounded-xl bg-[#0C1224] border border-white/[0.08] px-5 py-4 flex items-center gap-3"
            >
              <span className="font-mono-tabular text-xs text-blue-400">
                {String(idx + 1).padStart(2, '0')}
              </span>
              <span className="text-sm sm:text-base font-medium text-white">{skill}</span>
            </motion.div>
          ))}
        </div>
      </section>
    </div>
  );
}
