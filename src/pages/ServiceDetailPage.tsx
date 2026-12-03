import { motion } from 'motion/react';
import {
  ArrowRight,
  Check,
  Phone,
  MessageSquare,
  ChevronRight,
  Globe,
  Sparkles,
  Video,
  Gamepad2,
  FileText,
} from 'lucide-react';
import { Link } from '../lib/router';
import { SeoHead } from '../components/SeoHead';
import type { ProjectItem, SiteSettings } from '../types';

export type ServiceSlug =
  | 'website-development'
  | 'video-photo-editing'
  | 'ai-solutions'
  | 'game-development';

interface ServiceDetailConfig {
  slug: ServiceSlug;
  canonicalPath: string;
  title: string;
  description: string;
  h1: string;
  intro: string;
  icon: React.ComponentType<{ className?: string }>;
  featuresTitle: string;
  features: string[];
  processTitle: string;
  processSteps: Array<{ title: string; desc: string }>;
  faqsTitle?: string;
  faqs?: Array<{ q: string; a: string }>;
}

const SERVICE_CONFIGS: Record<ServiceSlug, ServiceDetailConfig> = {
  'website-development': {
    slug: 'website-development',
    canonicalPath: '/services/website-development',
    title: 'Website Development in Kaithal | Fast, AI-Built Sites',
    description:
      'Get a fast, mobile-friendly website for your business in Kaithal or anywhere in India. Built with AI-assisted workflows, SEO-ready and delivered quickly.',
    h1: 'Website development in Kaithal, built fast and ready to rank',
    intro:
      'Need a website for your shop, clinic, school, consultancy or brand? We design and build responsive websites that load fast, look good on every phone and are set up for Google from the start. Based in Kaithal, working with clients across India.',
    icon: Globe,
    featuresTitle: 'What is included',
    features: [
      'Mobile-first, responsive design for all screen sizes',
      'On-page SEO: titles, descriptions, headings, schema, sitemap',
      'Fast loading with optimised code and compressed images',
      'Contact form, WhatsApp and instant call buttons',
      'Hosting, custom domain setup and search console assistance',
    ],
    processTitle: 'How it works',
    processSteps: [
      { title: '1. Tell us about your business', desc: 'Share your goals, required pages, and reference sites.' },
      { title: '2. We share a plan and timeline', desc: 'Get a clear quote, scope of work, and expected delivery date.' },
      { title: '3. We build and you review', desc: 'We craft your responsive site and incorporate your feedback.' },
      { title: '4. Launch and search tracking', desc: 'We deploy to live hosting and submit your sitemap to Google.' },
    ],
    faqsTitle: 'Frequently asked questions',
    faqs: [
      {
        q: 'How long does it take to build a website?',
        a: 'A simple business website can be ready in about one to two weeks. Larger sites with custom features take longer. You get a clear timeline after we discuss your project.',
      },
      {
        q: 'What does a website cost?',
        a: 'Pricing depends on the number of pages, custom features, and design requirements. We offer transparent pricing with a free quote after a short call.',
      },
      {
        q: 'Can you update or redesign my existing site?',
        a: 'Yes. We can modernise outdated websites, improve mobile responsiveness, speed up load times, and implement proper SEO tags.',
      },
    ],
  },
  'video-photo-editing': {
    slug: 'video-photo-editing',
    canonicalPath: '/services/video-photo-editing',
    title: 'Video & Photo Editing Services in Kaithal | Lakshya',
    description:
      'Professional video editing for YouTube, reels and ads, plus product photo retouching. Clean cuts, colour work and quick delivery for creators and brands.',
    h1: 'Video and photo editing for creators and brands',
    intro:
      'From YouTube videos and Instagram reels to product photos for your online shop, we deliver clean, consistent edits on time. Share your raw files and a short brief, and we handle the rest.',
    icon: Video,
    featuresTitle: 'What we deliver',
    features: [
      'Video cuts and pacing tailored for audience retention',
      'Dynamic animated captions and subtitles for reels and shorts',
      'Colour grading and visual correction',
      'Audio noise reduction, leveling, and background music mix',
      'High-CTR YouTube thumbnails and promotional graphics',
      'Product photo retouching and background clean-up',
    ],
    processTitle: 'How to start',
    processSteps: [
      { title: '1. Send files and brief', desc: 'Share your raw footage, photos, and instructions on WhatsApp or Google Drive.' },
      { title: '2. Confirm quote and style', desc: 'We agree on the style, format, and turn-around time.' },
      { title: '3. Receive initial cut', desc: 'Review the edited draft and request any fine-tune adjustments.' },
      { title: '4. Final delivery', desc: 'Download high-resolution exports ready for YouTube, Instagram, or print.' },
    ],
    faqsTitle: 'Video & photo editing FAQs',
    faqs: [
      {
        q: 'Can you edit videos for YouTube and Instagram reels?',
        a: 'Yes. We edit YouTube videos, reels and ads, including cuts, captions, colour correction and sound clean-up, and we retouch product and portrait photos.',
      },
      {
        q: 'What file formats can I send?',
        a: 'We accept MP4, MOV, raw camera files, JPG, PNG, and PSD via Google Drive or WhatsApp.',
      },
    ],
  },
  'ai-solutions': {
    slug: 'ai-solutions',
    canonicalPath: '/services/ai-solutions',
    title: 'AI Solutions for Small Business | Lakshya Digital Studio',
    description:
      'Practical AI for small businesses: chatbots, content workflows and automation that save time. Simple setup, no jargon, built around your business.',
    h1: 'AI solutions that save your team time',
    intro:
      'AI should make your work easier, not more complicated. We set up practical AI tools for small businesses, such as chatbots, content workflows and simple automations, built around how you already work.',
    icon: Sparkles,
    featuresTitle: 'What we can build',
    features: [
      'Custom website AI chatbots trained on your business details',
      'WhatsApp enquiry automation and instant customer replies',
      'AI content, blog, and social media caption workflows',
      'Lead qualification and CRM follow-up automations',
      'Custom internal tools that save hours of repetitive work',
    ],
    processTitle: 'Getting started',
    processSteps: [
      { title: '1. Discovery call', desc: 'A short discussion to identify your biggest bottlenecks and repetitive tasks.' },
      { title: '2. Prototype & testing', desc: 'We configure and test the AI solution on real business scenarios.' },
      { title: '3. Integration & launch', desc: 'Deploy smoothly into your website, WhatsApp, or daily workflow.' },
      { title: '4. Team training', desc: 'Brief walkthrough so your team can easily use and maintain it.' },
    ],
    faqsTitle: 'AI solutions FAQs',
    faqs: [
      {
        q: 'Do I need technical skills to use these AI tools?',
        a: 'No. Everything is configured with simple user interfaces so you and your team can use it without any programming knowledge.',
      },
      {
        q: 'How does a website AI chatbot help my business?',
        a: 'It answers customer questions 24/7, explains your services, captures leads, and guides visitors to contact you even outside business hours.',
      },
    ],
  },
  'game-development': {
    slug: 'game-development',
    canonicalPath: '/services/game-development',
    title: 'Game Development Studio | Interactive Browser Games',
    description:
      'Custom browser games for brands, events and campaigns. Playable on mobile and desktop with no download needed. Lakshya Digital Studio, India.',
    h1: 'Interactive browser games for your brand',
    intro:
      'Custom browser games for brands, events and campaigns. Playable on mobile and desktop with no download needed. Lakshya Digital Studio, India.',
    icon: Gamepad2,
    featuresTitle: 'Custom browser games',
    features: [
      'Interactive 2D browser games with tight, responsive controls',
      'No app install needed — plays instantly in any mobile or desktop browser',
      'Custom branding, logos, and promotional campaign hooks',
      'Scoreboards, shareable results, and viral challenge mechanics',
      'Foundational prototypes and basic Android game development',
    ],
    processTitle: 'Getting started',
    processSteps: [
      { title: '1. Gameplay concept', desc: 'Discuss your target audience, game idea, and promotional objective.' },
      { title: '2. Mechanics prototype', desc: 'We build a playable core mechanic to ensure the game is fun and smooth.' },
      { title: '3. Visual design & sound', desc: 'Apply custom pixel or vector artwork, UI elements, and sound effects.' },
      { title: '4. Web deployment', desc: 'Host on your website or campaign domain, ready for users to play anywhere.' },
    ],
    faqsTitle: 'Game development FAQs',
    faqs: [
      {
        q: 'Will the game work on mobile phones?',
        a: 'Yes. All our browser games are built with touch controls and responsive layouts that run smoothly on iPhones, Android devices, tablets, and desktops.',
      },
      {
        q: 'Can games be used for promotional marketing campaigns?',
        a: 'Absolutely. Interactive games produce much higher engagement and retention than static banners or videos.',
      },
    ],
  },
};

interface ServiceDetailPageProps {
  slug: ServiceSlug;
  projects?: ProjectItem[];
  settings?: SiteSettings;
}

export function ServiceDetailPage({ slug, projects = [], settings }: ServiceDetailPageProps) {
  const config = SERVICE_CONFIGS[slug];
  const Icon = config.icon;

  const breadcrumbs = [
    { name: 'Home', url: '/' },
    { name: 'Services', url: '/services' },
    { name: config.h1 },
  ];

  const filteredProjects = projects.filter((p) => {
    if (slug === 'website-development') return p.category === 'Websites';
    if (slug === 'video-photo-editing') return p.category === 'Editing';
    if (slug === 'ai-solutions') return p.category === 'AI Projects';
    if (slug === 'game-development') return p.category === 'Games';
    return true;
  });

  const showcaseProjects = filteredProjects.length > 0 ? filteredProjects.slice(0, 3) : projects.slice(0, 3);

  return (
    <div className="relative">
      <SeoHead
        title={config.title}
        description={config.description}
        canonicalPath={config.canonicalPath}
        breadcrumbs={breadcrumbs}
      />

      {/* Breadcrumb Navigation */}
      <div className="border-b border-white/[0.06] bg-[#070B18]">
        <div className="max-w-[1200px] mx-auto px-4 sm:px-6 py-3">
          <nav aria-label="Breadcrumb" className="flex items-center gap-2 text-xs text-slate-400">
            <Link to="/" className="hover:text-white transition-colors">Home</Link>
            <ChevronRight className="w-3.5 h-3.5 text-slate-600" />
            <Link to="/services" className="hover:text-white transition-colors">Services</Link>
            <ChevronRight className="w-3.5 h-3.5 text-slate-600" />
            <span className="text-slate-200 truncate max-w-[200px] sm:max-w-none">{config.h1}</span>
          </nav>
        </div>
      </div>

      <div className="max-w-[1200px] mx-auto px-4 sm:px-6 py-14 sm:py-20 space-y-16">
        {/* Header Hero */}
        <div className="max-w-3xl space-y-5">
          <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-lg bg-blue-600/10 border border-blue-500/20 text-xs font-medium text-blue-400">
            <Icon className="w-4 h-4 text-blue-400" />
            <span>Lakshya Digital Studio &middot; Kaithal, Haryana</span>
          </div>

          <h1 className="font-display text-3xl sm:text-4xl lg:text-5xl font-bold tracking-tight text-white leading-tight">
            {config.h1}
          </h1>

          <p className="text-base sm:text-lg text-slate-300 leading-relaxed">
            {config.intro}
          </p>

          <div className="flex flex-wrap items-center gap-3 pt-2">
            <Link
              to="/contact"
              className="inline-flex items-center gap-2 px-6 py-3 rounded-lg bg-blue-600 hover:bg-blue-500 text-sm font-medium text-white transition-colors"
            >
              <span>Get a Free Quote</span>
              <ArrowRight className="w-4 h-4" />
            </Link>

            <a
              href="https://wa.me/919671772205"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 px-5 py-3 rounded-lg bg-white/[0.06] hover:bg-white/[0.1] border border-white/10 text-sm font-medium text-emerald-400 hover:text-emerald-300 transition-colors"
            >
              <MessageSquare className="w-4 h-4" />
              <span>WhatsApp Us</span>
            </a>

            <a
              href="tel:+919671772205"
              className="inline-flex items-center gap-2 px-4 py-3 rounded-lg text-sm font-medium text-slate-300 hover:text-white transition-colors"
            >
              <Phone className="w-4 h-4 text-blue-400" />
              <span>+91 96717 72205</span>
            </a>
          </div>
        </div>

        {/* Features & Deliverables */}
        <section className="space-y-6">
          <h2 className="font-display text-2xl font-bold text-white tracking-tight">
            {config.featuresTitle}
          </h2>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {config.features.map((item, idx) => (
              <div
                key={idx}
                className="flex items-start gap-3 p-4 rounded-xl bg-[#0C1224] border border-white/[0.08]"
              >
                <div className="w-5 h-5 rounded-full bg-blue-600/20 text-blue-400 flex items-center justify-center shrink-0 mt-0.5">
                  <Check className="w-3.5 h-3.5" />
                </div>
                <p className="text-sm text-slate-200 leading-relaxed">{item}</p>
              </div>
            ))}
          </div>
        </section>

        {/* How it Works / Process */}
        <section className="space-y-6">
          <h2 className="font-display text-2xl font-bold text-white tracking-tight">
            {config.processTitle}
          </h2>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {config.processSteps.map((step, idx) => (
              <div
                key={idx}
                className="p-5 rounded-xl bg-[#080D1D] border border-white/[0.08] space-y-2 relative"
              >
                <span className="text-xs font-mono font-medium text-blue-400">Step {idx + 1}</span>
                <h3 className="text-base font-semibold text-white">{step.title}</h3>
                <p className="text-xs text-slate-400 leading-relaxed">{step.desc}</p>
              </div>
            ))}
          </div>
        </section>

        {/* Examples of our work */}
        {showcaseProjects.length > 0 && (
          <section className="space-y-6">
            <div className="flex items-center justify-between">
              <h2 className="font-display text-2xl font-bold text-white tracking-tight">
                Examples of our work
              </h2>
              <Link
                to="/portfolio"
                className="inline-flex items-center gap-1.5 text-xs font-medium text-blue-400 hover:text-blue-300 transition-colors"
              >
                <span>View Full Portfolio</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </Link>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
              {showcaseProjects.map((p) => (
                <div
                  key={p.id}
                  className="rounded-xl bg-[#0C1224] border border-white/[0.08] p-5 space-y-3 flex flex-col justify-between"
                >
                  <div className="space-y-2">
                    <span className="text-[11px] font-mono uppercase text-blue-400 tracking-wider">
                      {p.category}
                    </span>
                    <h3 className="font-display text-lg font-semibold text-white">{p.title}</h3>
                    <p className="text-xs text-slate-400 line-clamp-3 leading-relaxed">
                      {p.description}
                    </p>
                  </div>
                  {p.liveDemoUrl && (
                    <a
                      href={p.liveDemoUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1.5 text-xs font-medium text-blue-400 hover:text-blue-300 pt-2"
                    >
                      <span>Visit Live Project</span>
                      <ArrowRight className="w-3.5 h-3.5" />
                    </a>
                  )}
                </div>
              ))}
            </div>
          </section>
        )}

        {/* FAQs */}
        {config.faqs && config.faqs.length > 0 && (
          <section className="space-y-5">
            <h2 className="font-display text-2xl font-bold text-white tracking-tight">
              {config.faqsTitle || 'Frequently asked questions'}
            </h2>

            <div className="space-y-3">
              {config.faqs.map((faq, idx) => (
                <div
                  key={idx}
                  className="rounded-xl bg-[#0C1224] border border-white/[0.08] p-5 space-y-2"
                >
                  <h3 className="text-sm font-semibold text-white">{faq.q}</h3>
                  <p className="text-xs sm:text-sm text-slate-300 leading-relaxed">{faq.a}</p>
                </div>
              ))}
            </div>
          </section>
        )}

        {/* CTA Banner */}
        <section className="rounded-2xl bg-gradient-to-r from-blue-900/40 via-[#0C1224] to-violet-900/30 border border-blue-500/30 p-8 sm:p-10 space-y-5">
          <div className="max-w-2xl space-y-2">
            <h2 className="font-display text-2xl sm:text-3xl font-bold text-white">
              Ready to start your {config.slug.replace(/-/g, ' ')} project?
            </h2>
            <p className="text-sm text-slate-300 leading-relaxed">
              Based in Barta, Kaithal, Haryana — providing digital solutions for local businesses and
              clients across India. Call or WhatsApp <strong className="text-white">+91 96717 72205</strong> for a free quote.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3 pt-2">
            <Link
              to="/contact"
              className="inline-flex items-center gap-2 px-6 py-3 rounded-lg bg-blue-600 hover:bg-blue-500 text-sm font-medium text-white transition-colors"
            >
              <span>Get a Free Quote</span>
              <ArrowRight className="w-4 h-4" />
            </Link>
            <a
              href="https://wa.me/919671772205"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 px-5 py-3 rounded-lg bg-emerald-600/20 hover:bg-emerald-600/30 border border-emerald-500/30 text-sm font-medium text-emerald-300 transition-colors"
            >
              <MessageSquare className="w-4 h-4" />
              <span>WhatsApp Us</span>
            </a>
          </div>
        </section>
      </div>
    </div>
  );
}
