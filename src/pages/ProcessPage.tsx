import { motion } from 'motion/react';
import { ArrowRight, CheckCircle2 } from 'lucide-react';
import { Link } from '../lib/router';
import { SeoHead } from '../components/SeoHead';

const TIMELINE = [
  {
    number: '01',
    title: 'Client submits project inquiry',
    description:
      'Submit your project brief through the Start a Project form with your target service, goals, budget range, preferred timeline, and optional reference links.',
  },
  {
    number: '02',
    title: 'Requirements discussion',
    description:
      'We connect via call or email to walk through your objectives, audience, content needs, and technical requirements in detail.',
  },
  {
    number: '03',
    title: 'Project scope and quotation',
    description:
      'You receive a clear written breakdown covering deliverables, milestones, exact quotation, estimated delivery schedule, and payment terms.',
  },
  {
    number: '04',
    title: 'Design and development',
    description:
      'Work begins once terms are approved. Interfaces, edits, AI integrations, or interactive experiences are crafted iteratively with clean architecture.',
  },
  {
    number: '05',
    title: 'Testing and client review',
    description:
      'The project is tested across desktop and mobile devices, reviewed together, and refined based on your feedback.',
  },
  {
    number: '06',
    title: 'Final delivery',
    description:
      'Final assets, live deployment, and handover are completed cleanly so your project is ready for your users.',
  },
];

export function ProcessPage() {
  return (
    <>
      <SeoHead
        title="Our Process | How We Build Websites & AI Tools | Lakshya Digital Studio"
        description="Learn how Lakshya Digital Studio delivers projects in 6 transparent steps: inquiry, requirements, scope & quote, design, testing, and final launch."
        canonicalPath="/process"
        breadcrumbs={[
          { name: 'Home', path: '/' },
          { name: 'Process', path: '/process' },
        ]}
      />
      <div className="max-w-[1200px] mx-auto px-4 sm:px-6 py-14 sm:py-20 space-y-14">
        <div className="max-w-2xl space-y-4">
          <p className="text-sm font-medium text-blue-400">My Process</p>
          <h1 className="font-display text-3xl sm:text-5xl font-bold text-white tracking-tight">
            How we take an idea to launch
          </h1>
          <p className="text-base text-slate-300 leading-relaxed">
            A clear six-step workflow designed to keep expectations aligned at every stage. Project
            scope, pricing, timeline, and payment terms are agreed before work begins.
          </p>
        </div>

      {/* Visual Timeline */}
      <div className="relative space-y-6">
        <div
          aria-hidden="true"
          className="hidden sm:block absolute left-[23px] top-6 bottom-6 w-px bg-white/[0.1]"
        />
        {TIMELINE.map((step, idx) => (
          <motion.div
            key={step.number}
            initial={{ opacity: 0, y: 16 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.15 }}
            transition={{ duration: 0.35, delay: idx * 0.04 }}
            className="relative sm:pl-16"
          >
            <div className="hidden sm:flex absolute left-0 top-6 w-12 h-12 rounded-xl bg-[#0C1224] border border-blue-500/40 items-center justify-center font-mono-tabular text-sm font-semibold text-blue-400">
              {step.number}
            </div>

            <div className="rounded-2xl bg-[#0C1224] border border-white/[0.08] p-6 sm:p-8 space-y-2">
              <span className="sm:hidden font-mono-tabular text-xs text-blue-400">
                Step {step.number}
              </span>
              <h2 className="font-display text-xl sm:text-2xl font-semibold text-white">
                {step.title}
              </h2>
              <p className="text-sm sm:text-base text-slate-300 leading-relaxed">
                {step.description}
              </p>
            </div>
          </motion.div>
        ))}
      </div>

      {/* Upfront Agreement Callout */}
      <div className="rounded-2xl bg-[#0C1224] border border-blue-500/25 p-6 sm:p-8 flex flex-col md:flex-row md:items-center justify-between gap-6">
        <div className="flex items-start gap-3.5 max-w-2xl">
          <CheckCircle2 className="w-6 h-6 text-blue-400 shrink-0 mt-0.5" />
          <div className="space-y-1">
            <h3 className="font-display text-lg font-semibold text-white">
              Transparent Agreement Before Kickoff
            </h3>
            <p className="text-sm text-slate-300 leading-relaxed">
              Every engagement starts only after project scope, pricing, timeline, and payment terms
              are mutually reviewed and confirmed.
            </p>
          </div>
        </div>

        <Link
          to="/start-project"
          className="inline-flex items-center gap-2 px-6 py-3 min-h-[44px] rounded-lg bg-blue-600 hover:bg-blue-500 text-sm font-medium text-white transition-colors whitespace-nowrap shrink-0"
        >
          <span>Start a Project</span>
          <ArrowRight className="w-4 h-4" />
        </Link>
      </div>
    </div>
    </>
  );
}
