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
import { AdminPage } from './pages/AdminPage';

const FALLBACK_BOOTSTRAP: PublicBootstrap = {
  settings: {
    agencyName: 'Lakshya Digital Studio',
    tagline: 'Build. Create. Innovate.',
    founderName: 'Lakshya Malik',
    founderIntro:
      "Hi, I'm Lakshya Malik. I'm a creative digital developer and AI enthusiast who helps businesses, creators, and individuals build their digital presence.\n\nI work on website development, video editing, AI-powered solutions, and interactive game experiences.\n\nMy goal is to turn ideas into modern, functional, and visually engaging digital products.",
    contactPhone: '9671772205',
    contactEmail: 'lakshyabarta7@gmail.com',
    socialLinks: [],
    announcementText: '',
    announcementEnabled: false,
  },
  services: [],
  projects: [],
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
      setData(res);
    } catch {
      // Keep fallback structure so UI remains responsive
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
