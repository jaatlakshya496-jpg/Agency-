import { useEffect } from 'react';
import { X, ArrowUpRight, Code2 } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import type { ProjectItem } from '../types';
import { SafeImage } from './SafeImage';
import { Link } from '../lib/router';

interface ProjectModalProps {
  project: ProjectItem | null;
  onClose: () => void;
}

export function ProjectModal({ project, onClose }: ProjectModalProps) {
  useEffect(() => {
    if (!project) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [project, onClose]);

  return (
    <AnimatePresence>
      {project && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.18 }}
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm"
          onClick={onClose}
          role="dialog"
          aria-modal="true"
          aria-labelledby="project-modal-title"
        >
          <motion.div
            initial={{ opacity: 0, y: 16, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 12, scale: 0.98 }}
            transition={{ duration: 0.2, ease: [0.16, 1, 0.3, 1] }}
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-2xl rounded-2xl bg-[#0C1224] border border-white/10 overflow-hidden shadow-2xl"
          >
            <div className="relative aspect-[4/3] w-full bg-[#070B18] overflow-hidden">
              <SafeImage
                src={project.thumbnailUrl}
                alt={project.title}
                fallbackTitle={project.title}
                className="w-full h-full object-cover"
              />
              <button
                type="button"
                onClick={onClose}
                aria-label="Close project preview"
                className="absolute top-4 right-4 w-10 h-10 rounded-lg bg-black/70 hover:bg-black/90 text-white flex items-center justify-center transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-400"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="p-6 sm:p-8 space-y-5">
              <div className="space-y-2">
                <div className="flex items-center gap-2 text-xs text-blue-400 font-medium">
                  <span>{project.category}</span>
                  {project.techStack.length > 0 && (
                    <>
                      <span aria-hidden="true">·</span>
                      <span className="text-slate-400">{project.techStack.join(' · ')}</span>
                    </>
                  )}
                </div>
                <h3 id="project-modal-title" className="font-display text-2xl font-semibold text-white">
                  {project.title}
                </h3>
              </div>

              <p className="text-sm sm:text-base text-slate-300 leading-relaxed">{project.description}</p>

              <div className="flex flex-wrap items-center gap-3 pt-2">
                {project.liveDemoUrl && (
                  <a
                    href={project.liveDemoUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-2 px-5 py-2.5 min-h-[44px] rounded-lg bg-blue-600 hover:bg-blue-500 text-sm font-medium text-white transition-colors whitespace-nowrap shrink-0"
                  >
                    <span>Live Demo</span>
                    <ArrowUpRight className="w-4 h-4" />
                  </a>
                )}

                {project.githubUrl && (
                  <a
                    href={project.githubUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-2 px-5 py-2.5 min-h-[44px] rounded-lg bg-white/[0.06] hover:bg-white/10 border border-white/10 text-sm font-medium text-slate-200 transition-colors whitespace-nowrap shrink-0"
                  >
                    <Code2 className="w-4 h-4" />
                    <span>View Repository</span>
                  </a>
                )}

                <Link
                  to="/start-project"
                  onClick={onClose}
                  className="inline-flex items-center px-5 py-2.5 min-h-[44px] rounded-lg text-sm font-medium text-slate-300 hover:text-white transition-colors whitespace-nowrap shrink-0"
                >
                  Build Something Similar
                </Link>
              </div>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
