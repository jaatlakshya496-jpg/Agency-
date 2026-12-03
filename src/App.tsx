import { useCallback, useEffect, useState } from 'react';
import { MotionConfig, motion, AnimatePresence } from 'motion/react';
import { RouterProvider, useRouter } from './lib/router';
import { publicApi } from './lib/api';
import type { PublicBootstrap } from './types';
import { Navbar } from './components/Navbar';
import { Footer } from './components/Footer';
import { LakshyaAiWidget } from './components/LakshyaAiWidget';
import { HomePage } from './pages/HomePage';
import { AboutPage } from './pages/AboutPage';
import { ServicesPage } from './pages/ServicesPage';
import { PortfolioPage } from './pages/PortfolioPage';
import { ProcessPage } from './pages/ProcessPage';
import { ContactPage } from './pages/ContactPage';
import { StartProjectPage } from './pages/StartProjectPage';
import { ServiceDetailPage } from './pages/ServiceDetailPage';
import { AdminPage } from './pages/AdminPage';

const FALLBACK_BOOTSTRAP: PublicBootstrap = {
  settings: {
    agencyName: 'Lakshya Digital Studio',
    tagline: 'Build. Create. Innovate.',
    founderName: 'Lakshya Malik',
    founderIntro:
      "Hi, I'm Lakshya Malik. I'm a creative digital developer and AI enthusiast who helps businesses, creators, and individuals build their digital presence.\n\nI work on website development, video editing, AI-powered solutions, and interactive game experiences.\n\nMy goal is to turn ideas into modern, functional, and visually engaging digital products.",
    contactPhone: '9671772205',
    contactEmail: 'jaatlakshya496@gmail.com',
    socialLinks: [
      { label: 'Portfolio', url: 'https://lm-protfolio.vercel.app/' },
      { label: 'Personal Site', url: 'https://lakshya-malik.vercel.app/' },
    ],
    announcementText: '',
    announcementEnabled: false,
  },
  services: [
    {
      id: 1,
      title: 'Website Development',
      slug: 'website-development',
      summary: 'Fast, responsive websites and web applications built for businesses, schools, and creators.',
      description:
        'Custom-crafted websites engineered for clarity, speed, and mobile usability. From institutional portals and business sites to interactive dashboards and personal portfolios, every build is structured cleanly from wireframe to launch.',
      deliverables: [
        'Business websites',
        'Personal portfolios',
        'Landing pages',
        'School websites',
        'Responsive websites',
        'Web applications',
        'Dashboard interfaces',
      ],
      examples: [
        'Bal Vikas Public School Website',
        'Exovisa',
        'Lakshya Malik Portfolio',
      ],
      pricingLabel: 'Request a Quote',
      sortOrder: 1,
    },
    {
      id: 2,
      title: 'Video and Photo Editing',
      slug: 'video-and-photo-editing',
      summary: 'Retention-focused video edits, cinematic cuts, thumbnails, and social media visuals.',
      description:
        'Clean visual storytelling tailored for YouTube creators, brands, and campaigns. Combining tight pacing, color grading, and high-contrast promotional design to keep audiences engaged across horizontal and vertical formats.',
      deliverables: [
        'YouTube videos',
        'Shorts and Reels',
        'Cinematic editing',
        'Social media creatives',
        'Thumbnails',
        'Posters and promotional graphics',
      ],
      examples: ['Creator Video & Thumbnail Packages', 'Promotional Visual Campaigns'],
      pricingLabel: 'Request a Quote',
      sortOrder: 2,
    },
    {
      id: 3,
      title: 'AI Solutions',
      slug: 'ai-solutions',
      summary: 'Practical AI chatbots, website assistants, and automated workflows tailored to your workflow.',
      description:
        'Thoughtful integration of modern AI capabilities into real websites and daily operations. Focused on helpful, accurate customer assistants, custom AI-powered web tools, and streamlined content or business automation.',
      deliverables: [
        'AI chatbot integration',
        'Website AI assistants',
        'AI-powered web tools',
        'AI content workflows',
        'Business automation',
        'AI application development',
      ],
      examples: ['Website AI Assistants', 'Automated Content & Support Workflows'],
      pricingLabel: 'Request a Quote',
      sortOrder: 3,
    },
    {
      id: 4,
      title: 'Game Development',
      slug: 'game-development',
      summary: 'Interactive 2D experiences, browser games, prototypes, and responsive game interfaces.',
      description:
        'Playable digital experiences built with tight controls, clear HUD design, and engaging mechanics. Ideal for browser-based interactive campaigns, 2D prototypes, and foundational Android game projects.',
      deliverables: [
        'Browser games',
        '2D game development',
        'Game UI design',
        'Interactive experiences',
        'Game prototypes',
        'Basic Android game development',
      ],
      examples: ['Browser-Based 2D Experiences', 'Interactive Prototypes & Game UI'],
      pricingLabel: 'Request a Quote',
      sortOrder: 4,
    },
  ],
  projects: [
    {
      id: 1,
      title: 'Bal Vikas Public School Website',
      slug: 'bal-vikas-public-school',
      description:
        'A responsive school website designed to present academic information, admissions details, notices, and campus updates cleanly for students and parents.',
      category: 'Websites',
      thumbnailUrl: '',
      techStack: ['React', 'Responsive Design', 'Vite'],
      liveDemoUrl: 'https://bvps-school.vercel.app/',
      githubUrl: '',
      featured: true,
      sortOrder: 1,
    },
    {
      id: 2,
      title: 'Lakshya Malik Portfolio',
      slug: 'lakshya-malik-portfolio',
      description:
        'Personal developer portfolio showcasing digital craft, creative projects, skills, and direct contact pathways in a clean modern interface.',
      category: 'Websites',
      thumbnailUrl: '',
      techStack: ['Next.js', 'Tailwind CSS', 'Portfolio'],
      liveDemoUrl: 'https://lm-protfolio.vercel.app/',
      githubUrl: '',
      featured: true,
      sortOrder: 2,
    },
    {
      id: 3,
      title: 'Exovisa',
      slug: 'exovisa',
      description:
        'Modern web platform crafted for international visa and global mobility services with clear structured flows and responsive navigation.',
      category: 'Websites',
      thumbnailUrl: '',
      techStack: ['Web Platform', 'Modern UI', 'Responsive Design'],
      liveDemoUrl: 'https://exovisa.vercel.app/',
      githubUrl: '',
      featured: true,
      sortOrder: 3,
    },
    {
      id: 4,
      title: 'Lakshya Malik Website',
      slug: 'lakshya-malik-website',
      description:
        'Personal web presence presenting digital development services, creative work, and project inquiry channels with responsive design.',
      category: 'Websites',
      thumbnailUrl: '',
      techStack: ['Frontend Architecture', 'Web Development'],
      liveDemoUrl: 'https://lakshya-malik.vercel.app/',
      githubUrl: '',
      featured: true,
      sortOrder: 4,
    },
  ],
  ai: {
    enabled: true,
    assistantName: 'Lakshya AI',
    greeting:
      "Hi! I'm Lakshya AI. I can help you explore Lakshya Digital Studio's services, portfolio, and project inquiry process. What would you like to build?",
    geminiConfigured: false,
    faqs: [],
  },
};

function StudioAppShell() {
  const { path } = useRouter();
  const [data, setData] = useState<PublicBootstrap>(FALLBACK_BOOTSTRAP);
  const [loaded, setLoaded] = useState(false);
  const [aiWidgetOpen, setAiWidgetOpen] = useState(false);
  const [adminToken, setAdminToken] = useState<string | null>(null);

  const loadBootstrap = useCallback(async () => {
    try {
      const res = await publicApi.getBootstrap();
      if (res && res.settings && Array.isArray(res.services) && res.services.length > 0) {
        setData(res);
      }
    } catch {
      // Keep rich fallback structure so UI remains responsive and fully populated
    } finally {
      setLoaded(true);
    }
  }, []);

  useEffect(() => {
    void loadBootstrap();
  }, [loadBootstrap]);

  if (path.startsWith('/admin')) {
    return (
      <AdminPage
        token={adminToken}
        onTokenChange={setAdminToken}
        onPublicDataChanged={() => void loadBootstrap()}
      />
    );
  }

  const renderPage = () => {
    switch (path) {
      case '/about':
        return <AboutPage settings={data.settings} />;
      case '/services':
        return <ServicesPage services={data.services} />;
      case '/services/website-development':
        return (
          <ServiceDetailPage
            slug="website-development"
            projects={data.projects}
            settings={data.settings}
          />
        );
      case '/services/video-photo-editing':
        return (
          <ServiceDetailPage
            slug="video-photo-editing"
            projects={data.projects}
            settings={data.settings}
          />
        );
      case '/services/ai-solutions':
        return (
          <ServiceDetailPage
            slug="ai-solutions"
            projects={data.projects}
            settings={data.settings}
          />
        );
      case '/services/game-development':
        return (
          <ServiceDetailPage
            slug="game-development"
            projects={data.projects}
            settings={data.settings}
          />
        );
      case '/portfolio':
        return <PortfolioPage projects={data.projects} />;
      case '/process':
        return <ProcessPage />;
      case '/contact':
        return <ContactPage settings={data.settings} />;
      case '/start-project':
        return <StartProjectPage settings={data.settings} />;
      case '/':
      default:
        return (
          <HomePage
            settings={data.settings}
            services={data.services}
            projects={data.projects}
            aiEnabled={data.ai.enabled}
            onOpenAi={() => setAiWidgetOpen(true)}
          />
        );
    }
  };

  return (
    <div className="min-h-screen flex flex-col bg-[#060914] text-slate-100">
      <Navbar settings={data.settings} />

      <main className="flex-1">
        {!loaded && data.services.length === 0 ? (
          <div className="max-w-[1200px] mx-auto px-4 sm:px-6 py-24 text-sm text-slate-400">
            Loading studio...
          </div>
        ) : (
          <AnimatePresence mode="wait">
            <motion.div
              key={path}
              initial={{ opacity: 0, y: 6 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -4 }}
              transition={{ duration: 0.18, ease: [0.16, 1, 0.3, 1] }}
            >
              {renderPage()}
            </motion.div>
          </AnimatePresence>
        )}
      </main>

      <Footer settings={data.settings} />

      <LakshyaAiWidget
        aiConfig={data.ai}
        settings={data.settings}
        isOpenExternal={aiWidgetOpen}
        onToggleExternal={setAiWidgetOpen}
      />
    </div>
  );
}

export default function App() {
  return (
    <MotionConfig reducedMotion="user">
      <RouterProvider>
        <StudioAppShell />
      </RouterProvider>
    </MotionConfig>
  );
}
