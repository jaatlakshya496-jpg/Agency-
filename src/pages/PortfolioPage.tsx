import { useState } from 'react';
import { motion } from 'motion/react';
import { ArrowUpRight, Code2 } from 'lucide-react';
import { SafeImage } from '../components/SafeImage';
import { ProjectModal } from '../components/ProjectModal';
import { SeoHead } from '../components/SeoHead';
import { Link } from '../lib/router';
import type { ProjectItem } from '../types';

const CATEGORIES = ['All', 'Websites', 'AI Projects', 'Editing', 'Games'];

export function PortfolioPage({ projects }: { projects: ProjectItem[] }) {
  const [filter, setFilter] = useState('All');
  const [selectedProject, setSelectedProject] = useState<ProjectItem | null>(null);

  const filtered =
    filter === 'All' ? projects : projects.filter((p) => p.category === filter);

  return (
    <div className="max-w-[1200px] mx-auto px-4 sm:px-6 py-14 sm:py-20 space-y-12">
      <SeoHead
        title="Portfolio | Websites, Apps & Games by Lakshya Digital Studio"
        description="See live websites, web apps and tools built by Lakshya Digital Studio for local businesses, consultancies and e-commerce brands."
        canonicalPath="/portfolio"
        breadcrumbs={[
          { name: 'Home', url: '/' },
          { name: 'Portfolio' },
        ]}
      />

      <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
        <div className="max-w-2xl space-y-3">
          <p className="text-sm font-medium text-blue-400">Portfolio</p>
          <h1 className="font-display text-3xl sm:text-5xl font-bold text-white tracking-tight">
            Our work: live websites, apps and tools
          </h1>
          <p className="text-base text-slate-300 leading-relaxed">
            See live websites, web apps and tools built by Lakshya Digital Studio for local businesses,
            consultancies and e-commerce brands.
          </p>
        </div>

        {/* Category Filters */}
        <div
          role="tablist"
          aria-label="Filter projects by category"
          className="inline-flex flex-wrap items-center gap-1 p-1 bg-[#0C1224] border border-white/[0.08] rounded-xl"
        >
          {CATEGORIES.map((cat) => {
            const active = filter === cat;
            return (
              <button
                key={cat}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => setFilter(cat)}
                className={`px-3.5 py-2 min-h-[38px] text-xs font-medium rounded-lg transition-colors whitespace-nowrap shrink-0 ${
                  active
                    ? 'bg-blue-600 text-white'
                    : 'text-slate-300 hover:text-white hover:bg-white/[0.05]'
                }`}
              >
                {cat}
              </button>
            );
          })}
        </div>
      </div>

      {filtered.length === 0 ? (
        <div className="rounded-2xl bg-[#0C1224] border border-white/[0.08] p-12 text-center space-y-4">
          <p className="text-base text-slate-300">
            No published projects in the "{filter}" category yet.
          </p>
          <button
            type="button"
            onClick={() => setFilter('All')}
            className="px-4 py-2 min-h-[40px] rounded-lg bg-blue-600 hover:bg-blue-500 text-sm font-medium text-white transition-colors"
          >
            Show All Projects
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-7">
          {filtered.map((project, idx) => (
            <motion.article
              key={project.id}
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.3, delay: idx * 0.04 }}
              className="group rounded-2xl bg-[#0C1224] border border-white/[0.08] overflow-hidden flex flex-col justify-between"
            >
              <button
                type="button"
                onClick={() => setSelectedProject(project)}
                className="block w-full aspect-[4/3] overflow-hidden bg-[#070B18] text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500"
              >
                <SafeImage
                  src={project.thumbnailUrl}
                  alt={project.title}
                  fallbackTitle={project.title}
                  className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-[1.03]"
                />
              </button>

              <div className="p-6 sm:p-7 space-y-4 flex-1 flex flex-col justify-between">
                <div className="space-y-2.5">
                  <div className="flex items-center gap-2 text-xs text-slate-400">
                    <span className="text-blue-400 font-medium">{project.category}</span>
                    {project.techStack.length > 0 && (
                      <>
                        <span aria-hidden="true">·</span>
                        <span>{project.techStack.join(' · ')}</span>
                      </>
                    )}
                  </div>
                  <h2 className="font-display text-2xl font-semibold text-white">
                    {project.title}
                  </h2>
                  <p className="text-sm text-slate-300 leading-relaxed">{project.description}</p>
                </div>

                <div className="pt-3 flex flex-wrap items-center gap-3">
                  {project.liveDemoUrl && (
                    <a
                      href={project.liveDemoUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1.5 px-4 py-2.5 min-h-[40px] rounded-lg bg-blue-600 hover:bg-blue-500 text-xs font-medium text-white transition-colors"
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
                      className="inline-flex items-center gap-1.5 px-4 py-2.5 min-h-[40px] rounded-lg bg-white/[0.06] hover:bg-white/10 text-xs font-medium text-slate-200 transition-colors"
                    >
                      <Code2 className="w-3.5 h-3.5" />
                      <span>GitHub</span>
                    </a>
                  )}
                  <Link
                    to="/start-project"
                    className="text-xs font-medium text-slate-400 hover:text-white px-2 py-2 transition-colors"
                  >
                    Request Similar Build
                  </Link>
                </div>
              </div>
            </motion.article>
          ))}
        </div>
      )}

      <ProjectModal project={selectedProject} onClose={() => setSelectedProject(null)} />
    </div>
  );
}
