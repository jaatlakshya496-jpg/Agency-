import { Mail, Phone, ArrowUpRight, Lock } from 'lucide-react';
import { Link } from '../lib/router';
import type { SiteSettings } from '../types';

interface FooterProps {
  settings: SiteSettings;
}

export function Footer({ settings }: FooterProps) {
  const cleanPhone = settings.contactPhone.replace(/[^+\d]/g, '');

  return (
    <footer className="border-t border-white/[0.08] bg-[#050811] text-slate-300">
      <div className="max-w-[1200px] mx-auto px-4 sm:px-6 py-14">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-12 gap-10">
          <div className="sm:col-span-2 lg:col-span-4 space-y-4">
            <Link to="/" className="font-display text-lg font-semibold text-white tracking-tight inline-block">
              {settings.agencyName}
            </Link>
            <p className="text-sm text-slate-400 max-w-md leading-relaxed">
              {settings.tagline} Website development, creative video and photo editing, AI-powered
              solutions, and interactive game experiences crafted by {settings.founderName} in Kaithal, Haryana.
            </p>
            <div className="flex flex-wrap items-center gap-4 pt-2">
              <a
                href={`tel:${cleanPhone}`}
                className="inline-flex items-center gap-2 text-sm text-slate-200 hover:text-blue-400 transition-colors min-h-[40px]"
              >
                <Phone className="w-4 h-4 text-blue-400" />
                <span className="font-mono-tabular">{settings.contactPhone}</span>
              </a>
              <span className="text-slate-600" aria-hidden="true">·</span>
              <a
                href={`mailto:${settings.contactEmail}`}
                className="inline-flex items-center gap-2 text-sm text-slate-200 hover:text-blue-400 transition-colors min-h-[40px]"
              >
                <Mail className="w-4 h-4 text-blue-400" />
                <span>{settings.contactEmail}</span>
              </a>
            </div>
          </div>

          <div className="lg:col-span-3 space-y-3">
            <h3 className="text-sm font-semibold text-white">Services</h3>
            <ul className="space-y-2 text-sm">
              <li>
                <Link to="/services/website-development" className="text-slate-400 hover:text-white transition-colors">
                  Website Development
                </Link>
              </li>
              <li>
                <Link to="/services/video-photo-editing" className="text-slate-400 hover:text-white transition-colors">
                  Video & Photo Editing
                </Link>
              </li>
              <li>
                <Link to="/services/ai-solutions" className="text-slate-400 hover:text-white transition-colors">
                  AI Solutions
                </Link>
              </li>
              <li>
                <Link to="/services/game-development" className="text-slate-400 hover:text-white transition-colors">
                  Game Development
                </Link>
              </li>
              <li className="pt-1">
                <Link to="/services" className="text-blue-400 hover:text-blue-300 text-xs font-medium transition-colors">
                  All Services Overview →
                </Link>
              </li>
            </ul>
          </div>

          <div className="lg:col-span-2 space-y-3">
            <h3 className="text-sm font-semibold text-white">Navigation</h3>
            <ul className="space-y-2 text-sm">
              <li><Link to="/" className="text-slate-400 hover:text-white transition-colors">Home</Link></li>
              <li><Link to="/about" className="text-slate-400 hover:text-white transition-colors">About Me</Link></li>
              <li><Link to="/portfolio" className="text-slate-400 hover:text-white transition-colors">Portfolio</Link></li>
              <li><Link to="/process" className="text-slate-400 hover:text-white transition-colors">My Process</Link></li>
              <li><Link to="/contact" className="text-slate-400 hover:text-white transition-colors">Contact</Link></li>
              <li><Link to="/start-project" className="text-blue-400 hover:text-blue-300 transition-colors">Start a Project</Link></li>
            </ul>
          </div>

          <div className="lg:col-span-3 space-y-3">
            <h3 className="text-sm font-semibold text-white">Connect</h3>
            <ul className="space-y-2 text-sm">
              {settings.socialLinks.map((link) => (
                <li key={`${link.label}-${link.url}`}>
                  <a
                    href={link.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 text-slate-400 hover:text-white transition-colors"
                  >
                    <span>{link.label}</span>
                    <ArrowUpRight className="w-3.5 h-3.5" />
                  </a>
                </li>
              ))}
            </ul>
          </div>
        </div>

        <div className="mt-12 pt-6 border-t border-white/[0.06] flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 text-xs text-slate-500">
          <p>
            © {new Date().getFullYear()} {settings.agencyName}. Founded by {settings.founderName}.
          </p>
          <p>Scope, pricing, timeline, and payment terms are agreed prior to project kickoff.</p>
        </div>

        <div className="mt-4 pt-4 border-t border-white/[0.04] flex justify-center sm:justify-end">
          <Link
            to="/admin"
            className="inline-flex items-center gap-1.5 text-xs text-slate-500 hover:text-slate-300 transition-colors py-1"
          >
            <Lock className="w-3.5 h-3.5" />
            <span>Admin Portal</span>
          </Link>
        </div>
      </div>
    </footer>
  );
}
