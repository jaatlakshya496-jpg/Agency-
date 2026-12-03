import { useState } from 'react';
import { motion } from 'motion/react';
import {
  ArrowRight,
  ArrowUpRight,
  Check,
  Mail,
  MessageSquare,
  Phone,
  Code2,
} from 'lucide-react';
import { Link } from '../lib/router';
import { SafeImage } from '../components/SafeImage';
import { AiFaceAvatar } from '../components/AiFaceAvatar';
import { InquiryForm } from '../components/InquiryForm';
import { ProjectModal } from '../components/ProjectModal';
import type { ProjectItem, ServiceItem, SiteSettings } from '../types';

interface HomePageProps {
  settings: SiteSettings;
  services: ServiceItem[];
  projects: ProjectItem[];
  aiEnabled: boolean;
  onOpenAi: () => void;
}

const PROCESS_STEPS = [
  {
    step: '01',
    title: 'Client submits project inquiry',
    detail: 'Share your goals, deliverables, preferred timeline, and any reference links.',
  },
  {
    step: '02',
    title: 'Requirements discussion',
    detail: 'We align on exact features, audience needs, visual direction, and technical constraints.',
  },
  {
    step: '03',
    title: 'Project scope and quotation',
    detail: 'Receive a transparent breakdown of scope, pricing, milestones, and delivery schedule.',
  },
  {
    step: '04',
    title: 'Design and development',
    detail: 'Focused crafting of interfaces, edits, AI workflows, or interactive gameplay.',
  },
  {
    step: '05',
    title: 'Testing and client review',
    detail: 'Cross-device verification, responsive checks, and collaborative refinements.',
  },
  {
    step: '06',
    title: 'Final delivery',
    detail: 'Clean launch, handover, and deployment support so everything runs smoothly.',
  },
];

const WHY_POINTS = [
  {
    title: 'Direct Founder Execution',
    detail:
      'You work directly with Lakshya Malik from first discovery call through final launch, keeping communication fast and clear.',
  },
  {
    title: 'Multi-Discipline Craft',
    detail:
      'Web engineering, video and photo editing, AI workflows, and interactive 2D experiences handled cohesively under one studio.',
  },
  {
    title: 'Built for Real Usability',
    detail:
      'Every interface is structured mobile-first with clean typography, fast loading, and intuitive user flows.',
  },
  {
    title: 'Clear Terms Before Kickoff',
    detail:
      'Project scope, pricing, timeline, and payment terms are reviewed and agreed upfront with zero hidden surprises.',
  },
];

export function HomePage({
  settings,
  services,
  projects,
  aiEnabled,
  onOpenAi,
}: HomePageProps) {
  const [selectedProject, setSelectedProject] = useState<ProjectItem | null>(null);
  const featuredProjects = projects.filter((p) => p.featured).slice(0, 4);
  const showcaseProjects = featuredProjects.length > 0 ? featuredProjects : projects.slice(0, 4);
  const cleanPhone = settings.contactPhone.replace(/[^+\d]/g, '');

  return (
    <div className="relative overflow-hidden">
      {/* Subtle Ambient Background Gradient */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -top-40 left-1/2 -translate-x-1/2 w-[900px] h-[520px] rounded-full bg-gradient-to-r from-blue-600/15 via-violet-600/15 to-blue-500/10 blur-3xl animate-ambient-drift"
      />

      {/* 1. HERO SECTION */}
      <section className="relative max-w-[1200px] mx-auto px-4 sm:px-6 pt-12 pb-20 lg:pt-20 lg:pb-24">
        <div className="max-w-3xl space-y-6">
          <motion.p
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.35, ease: [0.16, 1, 0.3, 1] }}
            className="text-sm font-medium text-blue-400 tracking-wide"
          >
            {settings.agencyName} · {settings.tagline}
          </motion.p>

          <motion.h1
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.45, delay: 0.05, ease: [0.16, 1, 0.3, 1] }}
            className="font-display text-4xl sm:text-5xl lg:text-[3.5rem] font-bold tracking-tight text-white leading-[1.08]"
          >
            Build Your Digital Future.
          </motion.h1>

          <motion.p
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.45, delay: 0.1, ease: [0.16, 1, 0.3, 1] }}
            className="text-base sm:text-lg text-slate-300 max-w-xl leading-relaxed"
          >
            Websites, creative editing, AI solutions, and interactive experiences — crafted to bring
            your ideas to life.
          </motion.p>

          <motion.div
            initial={{ opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.4, delay: 0.15, ease: [0.16, 1, 0.3, 1] }}
            className="flex flex-wrap items-center gap-3 pt-2"
          >
            <Link
              to="/start-project"
              className="inline-flex items-center gap-2 px-6 py-3 min-h-[44px] rounded-lg bg-blue-600 hover:bg-blue-500 text-sm font-medium text-white transition-colors whitespace-nowrap shrink-0"
            >
              <span>Start a Project</span>
              <ArrowRight className="w-4 h-4" />
            </Link>

            <Link
              to="/portfolio"
              className="inline-flex items-center gap-2 px-5 py-3 min-h-[44px] rounded-lg bg-white/[0.06] hover:bg-white/[0.1] border border-white/10 text-sm font-medium text-white transition-colors whitespace-nowrap shrink-0"
            >
              <span>Explore My Work</span>
            </Link>

            {aiEnabled && (
              <button
                type="button"
                onClick={onOpenAi}
                className="inline-flex items-center gap-2.5 px-5 py-3 min-h-[44px] rounded-lg text-sm font-medium text-blue-300 hover:text-white hover:bg-white/[0.05] transition-colors whitespace-nowrap shrink-0"
              >
                <AiFaceAvatar size="xs" showOnlineDot={true} />
                <span>Talk to Lakshya AI</span>
              </button>
            )}
          </motion.div>
        </div>
      </section>

      {/* 2. ABOUT THE FOUNDER (NOW FIRST, RIGHT AFTER HERO) */}
      <section className="border-t border-white/[0.06] bg-[#080D1D]/70">
        <div className="max-w-[1200px] mx-auto px-4 sm:px-6 py-20">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.15 }}
            transition={{ duration: 0.4, ease: [0.16, 1, 0.3, 1] }}
            className="max-w-3xl space-y-5"
          >
            <div className="space-y-2">
              <p className="text-sm font-medium text-blue-400">About the Founder</p>
              <h2 className="font-display text-3xl sm:text-4xl font-semibold text-white tracking-tight">
                {settings.founderName}
              </h2>
            </div>

            <div className="space-y-4 text-base text-slate-300 leading-relaxed whitespace-pre-line">
              {settings.founderIntro}
            </div>

            <div className="pt-2 flex flex-wrap items-center gap-4">
              <Link
                to="/about"
                className="inline-flex items-center gap-2 px-5 py-2.5 min-h-[44px] rounded-lg bg-white/[0.06] hover:bg-white/[0.1] border border-white/10 text-sm font-medium text-white transition-colors"
              >
                <span>Full Profile & Skills</span>
                <ArrowRight className="w-4 h-4" />
              </Link>
            </div>
          </motion.div>
        </div>
      </section>

      {/* 3. SERVICES OVERVIEW */}
      <section className="max-w-[1200px] mx-auto px-4 sm:px-6 py-20">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-12">
          <div className="space-y-2 max-w-xl">
            <p className="text-sm font-medium text-blue-400">Capabilities</p>
            <h2 className="font-display text-3xl sm:text-4xl font-semibold text-white tracking-tight">
              Digital services built around your goals
            </h2>
          </div>
          <Link
            to="/services"
            className="inline-flex items-center gap-1.5 text-sm font-medium text-blue-400 hover:text-blue-300 whitespace-nowrap shrink-0"
          >
            <span>Explore All Services</span>
            <ArrowRight className="w-4 h-4" />
          </Link>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {services.map((service, idx) => (
            <motion.div
              key={service.id}
              initial={{ opacity: 0, y: 18 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.15 }}
              transition={{ duration: 0.35, delay: idx * 0.06, ease: [0.16, 1, 0.3, 1] }}
              className="rounded-2xl bg-[#0C1224] border border-white/[0.08] hover:border-blue-500/40 p-6 sm:p-7 flex flex-col justify-between gap-6 transition-colors"
            >
              <div className="space-y-4">
                <div className="flex items-center justify-between gap-3 text-xs text-slate-400">
                  <span className="font-mono-tabular text-blue-400">
                    {String(idx + 1).padStart(2, '0')}.
                  </span>
                  <span>{service.pricingLabel}</span>
                </div>
                <h3 className="font-display text-xl font-semibold text-white">{service.title}</h3>
                <p className="text-sm text-slate-300 leading-relaxed">{service.summary}</p>
                <ul className="grid grid-cols-1 sm:grid-cols-2 gap-x-4 gap-y-1.5 pt-1 text-xs text-slate-400">
                  {service.deliverables.slice(0, 6).map((item) => (
                    <li key={item} className="flex items-center gap-2">
                      <Check className="w-3.5 h-3.5 text-blue-400 shrink-0" />
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <div className="pt-4 border-t border-white/[0.06] flex items-center justify-between gap-4">
                <Link
                  to={`/start-project?service=${encodeURIComponent(
                    service.title.includes('Video')
                      ? 'Video Editing'
                      : service.title.includes('AI')
                        ? 'AI Solution'
                        : service.title
                  )}`}
                  className="inline-flex items-center gap-1.5 text-sm font-medium text-blue-400 hover:text-blue-300 transition-colors"
                >
                  <span>Request a Quote</span>
                  <ArrowRight className="w-4 h-4" />
                </Link>
                <Link
                  to="/services"
                  className="text-xs text-slate-400 hover:text-white transition-colors"
                >
                  Details
                </Link>
              </div>
            </motion.div>
          ))}
        </div>
      </section>

      {/* 4. FEATURED PROJECTS (NO MOCK THUMBNAIL IMAGES — CLEAN TEXT/UI CARDS) */}
      <section className="border-t border-white/[0.06] bg-[#080D1D]/70">
        <div className="max-w-[1200px] mx-auto px-4 sm:px-6 py-20">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-12">
            <div className="space-y-2 max-w-xl">
              <p className="text-sm font-medium text-blue-400">Portfolio</p>
              <h2 className="font-display text-3xl sm:text-4xl font-semibold text-white tracking-tight">
                Live projects in production
              </h2>
            </div>
            <Link
              to="/portfolio"
              className="inline-flex items-center gap-1.5 text-sm font-medium text-blue-400 hover:text-blue-300 whitespace-nowrap shrink-0"
            >
              <span>View Full Portfolio</span>
              <ArrowRight className="w-4 h-4" />
            </Link>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {showcaseProjects.map((project, idx) => (
              <motion.article
                key={project.id}
                initial={{ opacity: 0, y: 18 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.15 }}
                transition={{ duration: 0.35, delay: idx * 0.06, ease: [0.16, 1, 0.3, 1] }}
                className="group rounded-2xl bg-[#0C1224] border border-white/[0.08] p-6 sm:p-7 flex flex-col justify-between gap-6 hover:border-blue-500/40 transition-colors"
              >
                <div className="space-y-3">
                  <div className="flex items-center justify-between gap-2 text-xs text-slate-400">
                    <span className="text-blue-400 font-medium">{project.category}</span>
                    <span className="font-mono-tabular">Live Production</span>
                  </div>
                  <h3 className="font-display text-xl font-semibold text-white">
                    {project.title}
                  </h3>
                  <p className="text-sm text-slate-300 leading-relaxed">{project.description}</p>
                </div>

                <div className="pt-3 border-t border-white/[0.06] flex flex-wrap items-center gap-3">
                  {project.liveDemoUrl && (
                    <a
                      href={project.liveDemoUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1.5 px-4 py-2 min-h-[40px] rounded-lg bg-blue-600 hover:bg-blue-500 text-xs font-medium text-white transition-colors"
                    >
                      <span>Live Demo</span>
                      <ArrowUpRight className="w-3.5 h-3.5" />
                    </a>
                  )}
                  {project.githubUrl && (
                    <a
                      href={project.githubUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1.5 px-4 py-2 min-h-[40px] rounded-lg bg-white/[0.06] hover:bg-white/10 text-xs font-medium text-slate-200 transition-colors"
                    >
                      <Code2 className="w-3.5 h-3.5" />
                      <span>GitHub</span>
                    </a>
                  )}
                  <button
                    type="button"
                    onClick={() => setSelectedProject(project)}
                    className="text-xs font-medium text-slate-400 hover:text-white transition-colors px-2 py-2"
                  >
                    Quick View
                  </button>
                </div>
              </motion.article>
            ))}
          </div>
        </div>
      </section>

      {/* 5. WHY WORK WITH ME */}
      <section className="max-w-[1200px] mx-auto px-4 sm:px-6 py-20">
        <div className="space-y-2 max-w-xl mb-12">
          <p className="text-sm font-medium text-blue-400">Studio Approach</p>
          <h2 className="font-display text-3xl sm:text-4xl font-semibold text-white tracking-tight">
            Why work with {settings.agencyName}
          </h2>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {WHY_POINTS.map((point, idx) => (
            <motion.div
              key={point.title}
              initial={{ opacity: 0, y: 16 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.15 }}
              transition={{ duration: 0.35, delay: idx * 0.05 }}
              className="rounded-2xl bg-[#0C1224] border border-white/[0.08] p-6 space-y-3"
            >
              <span className="font-mono-tabular text-xs text-violet-400">
                0{idx + 1}.
              </span>
              <h3 className="font-display text-lg font-semibold text-white">{point.title}</h3>
              <p className="text-sm text-slate-300 leading-relaxed">{point.detail}</p>
            </motion.div>
          ))}
        </div>
      </section>

      {/* 6. MY WORKING PROCESS */}
      <section className="border-t border-white/[0.06] bg-[#080D1D]/70">
        <div className="max-w-[1200px] mx-auto px-4 sm:px-6 py-20">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-12">
            <div className="space-y-2 max-w-2xl">
              <p className="text-sm font-medium text-blue-400">Workflow</p>
              <h2 className="font-display text-3xl sm:text-4xl font-semibold text-white tracking-tight">
                My working process
              </h2>
              <p className="text-sm sm:text-base text-slate-300">
                Project scope, pricing, timeline, and payment terms are always agreed before work
                begins.
              </p>
            </div>
            <Link
              to="/process"
              className="inline-flex items-center gap-1.5 text-sm font-medium text-blue-400 hover:text-blue-300 whitespace-nowrap shrink-0"
            >
              <span>Detailed Timeline</span>
              <ArrowRight className="w-4 h-4" />
            </Link>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
            {PROCESS_STEPS.map((item, idx) => (
              <motion.div
                key={item.step}
                initial={{ opacity: 0, y: 16 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.15 }}
                transition={{ duration: 0.35, delay: idx * 0.04 }}
                className="rounded-2xl bg-[#0C1224] border border-white/[0.08] p-6 space-y-2.5"
              >
                <span className="font-mono-tabular text-xs font-medium text-blue-400">
                  Step {item.step}
                </span>
                <h3 className="font-display text-lg font-semibold text-white">{item.title}</h3>
                <p className="text-sm text-slate-300 leading-relaxed">{item.detail}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* 7. CLIENT INQUIRY & 8. CONTACT */}
      <section className="max-w-[1200px] mx-auto px-4 sm:px-6 py-20">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
          <div className="lg:col-span-5 space-y-6">
            <div className="space-y-3">
              <p className="text-sm font-medium text-blue-400">Start a Project</p>
              <h2 className="font-display text-3xl sm:text-4xl font-semibold text-white tracking-tight">
                Ready to build something new?
              </h2>
              <p className="text-base text-slate-300 leading-relaxed">
                Send your project requirements or reach out directly by phone or email. Every
                inquiry is saved directly to the studio portal for prompt follow-up.
              </p>
            </div>

            <div className="rounded-2xl bg-[#0C1224] border border-white/[0.08] p-6 space-y-4">
              <h3 className="font-display text-base font-semibold text-white">Direct Contact</h3>
              <div className="space-y-3 text-sm">
                <a
                  href={`tel:${cleanPhone}`}
                  className="flex items-center justify-between gap-3 p-3 rounded-lg bg-[#070B18] border border-white/[0.06] hover:border-blue-500/40 transition-colors"
                >
                  <span className="flex items-center gap-2.5 text-slate-200">
                    <Phone className="w-4 h-4 text-blue-400" />
                    <span className="font-mono-tabular">{settings.contactPhone}</span>
                  </span>
                  <span className="text-xs font-medium text-blue-400">Call Now</span>
                </a>

                <a
                  href={`mailto:${settings.contactEmail}`}
                  className="flex items-center justify-between gap-3 p-3 rounded-lg bg-[#070B18] border border-white/[0.06] hover:border-blue-500/40 transition-colors"
                >
                  <span className="flex items-center gap-2.5 text-slate-200 truncate">
                    <Mail className="w-4 h-4 text-blue-400 shrink-0" />
                    <span className="truncate">{settings.contactEmail}</span>
                  </span>
                  <span className="text-xs font-medium text-blue-400 shrink-0">Email Me</span>
                </a>
              </div>
            </div>
          </div>

          <div className="lg:col-span-7">
            <InquiryForm />
          </div>
        </div>
      </section>

      <ProjectModal project={selectedProject} onClose={() => setSelectedProject(null)} />
    </div>
  );
}
