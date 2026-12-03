import Database from 'better-sqlite3';
import fs from 'fs';
import path from 'path';

const DATA_DIR = path.resolve(process.cwd(), 'data');
export const UPLOADS_DIR = path.join(DATA_DIR, 'uploads');

if (!fs.existsSync(DATA_DIR)) {
  fs.mkdirSync(DATA_DIR, { recursive: true });
}
if (!fs.existsSync(UPLOADS_DIR)) {
  fs.mkdirSync(UPLOADS_DIR, { recursive: true });
}

const DB_PATH = path.join(DATA_DIR, 'studio.db');
export const db = new Database(DB_PATH);

db.pragma('journal_mode = WAL');
db.pragma('foreign_keys = ON');

export function initDatabase(): void {
  db.exec(`
    CREATE TABLE IF NOT EXISTS admin_users (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      email TEXT NOT NULL UNIQUE,
      password_hash TEXT NOT NULL,
      created_at TEXT NOT NULL DEFAULT (datetime('now')),
      updated_at TEXT NOT NULL DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS admin_reset_tokens (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      admin_id INTEGER NOT NULL,
      token_hash TEXT NOT NULL,
      expires_at TEXT NOT NULL,
      used_at TEXT,
      created_at TEXT NOT NULL DEFAULT (datetime('now')),
      FOREIGN KEY (admin_id) REFERENCES admin_users(id) ON DELETE CASCADE
    );

    CREATE TABLE IF NOT EXISTS revoked_tokens (
      token_jti TEXT PRIMARY KEY,
      expires_at INTEGER NOT NULL
    );

    CREATE TABLE IF NOT EXISTS inquiries (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      full_name TEXT NOT NULL,
      email TEXT NOT NULL,
      phone TEXT NOT NULL DEFAULT '',
      project_type TEXT NOT NULL,
      description TEXT NOT NULL,
      budget_range TEXT NOT NULL,
      timeline TEXT NOT NULL,
      reference_link TEXT NOT NULL DEFAULT '',
      status TEXT NOT NULL DEFAULT 'New',
      internal_notes TEXT NOT NULL DEFAULT '',
      submission_fingerprint TEXT NOT NULL DEFAULT '',
      created_at TEXT NOT NULL DEFAULT (datetime('now')),
      updated_at TEXT NOT NULL DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS projects (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      title TEXT NOT NULL,
      slug TEXT NOT NULL UNIQUE,
      description TEXT NOT NULL,
      category TEXT NOT NULL,
      thumbnail_url TEXT NOT NULL DEFAULT '',
      tech_stack TEXT NOT NULL DEFAULT '[]',
      live_demo_url TEXT NOT NULL DEFAULT '',
      github_url TEXT NOT NULL DEFAULT '',
      featured INTEGER NOT NULL DEFAULT 0,
      published INTEGER NOT NULL DEFAULT 1,
      sort_order INTEGER NOT NULL DEFAULT 0,
      created_at TEXT NOT NULL DEFAULT (datetime('now')),
      updated_at TEXT NOT NULL DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS services (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      title TEXT NOT NULL,
      slug TEXT NOT NULL UNIQUE,
      summary TEXT NOT NULL,
      description TEXT NOT NULL,
      deliverables TEXT NOT NULL DEFAULT '[]',
      examples TEXT NOT NULL DEFAULT '[]',
      pricing_label TEXT NOT NULL DEFAULT 'Request a Quote',
      visible INTEGER NOT NULL DEFAULT 1,
      sort_order INTEGER NOT NULL DEFAULT 0,
      created_at TEXT NOT NULL DEFAULT (datetime('now')),
      updated_at TEXT NOT NULL DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS ai_settings (
      id INTEGER PRIMARY KEY CHECK (id = 1),
      enabled INTEGER NOT NULL DEFAULT 1,
      assistant_name TEXT NOT NULL DEFAULT 'Lakshya AI',
      greeting TEXT NOT NULL,
      verified_info TEXT NOT NULL,
      behavior_rules TEXT NOT NULL,
      total_conversations INTEGER NOT NULL DEFAULT 0,
      updated_at TEXT NOT NULL DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS ai_faqs (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      question TEXT NOT NULL,
      answer TEXT NOT NULL,
      sort_order INTEGER NOT NULL DEFAULT 0,
      created_at TEXT NOT NULL DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS site_settings (
      id INTEGER PRIMARY KEY CHECK (id = 1),
      agency_name TEXT NOT NULL,
      tagline TEXT NOT NULL,
      founder_name TEXT NOT NULL,
      founder_intro TEXT NOT NULL,
      contact_phone TEXT NOT NULL,
      contact_email TEXT NOT NULL,
      social_links TEXT NOT NULL DEFAULT '[]',
      announcement_text TEXT NOT NULL DEFAULT '',
      announcement_enabled INTEGER NOT NULL DEFAULT 0,
      updated_at TEXT NOT NULL DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS activity_logs (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      action TEXT NOT NULL,
      entity_type TEXT NOT NULL,
      entity_id TEXT NOT NULL DEFAULT '',
      summary TEXT NOT NULL,
      created_at TEXT NOT NULL DEFAULT (datetime('now'))
    );
  `);

  seedInitialData();
}

function seedInitialData(): void {
  const settingsCount = (db.prepare('SELECT COUNT(*) as c FROM site_settings').get() as { c: number }).c;
  if (settingsCount === 0) {
    const founderIntro = `Hi, I'm Lakshya Malik. I'm a creative digital developer and AI enthusiast who helps businesses, creators, and individuals build their digital presence.

I work on website development, video editing, AI-powered solutions, and interactive game experiences.

My goal is to turn ideas into modern, functional, and visually engaging digital products.`;

    const defaultSocials = JSON.stringify([
      { label: 'Portfolio', url: 'https://lm-protfolio.vercel.app/' },
      { label: 'Personal Site', url: 'https://lakshya-malik.vercel.app/' },
    ]);

    db.prepare(`
      INSERT INTO site_settings (
        id, agency_name, tagline, founder_name, founder_intro,
        contact_phone, contact_email, social_links, announcement_text, announcement_enabled
      ) VALUES (1, ?, ?, ?, ?, ?, ?, ?, ?, 0)
    `).run(
      'Lakshya Digital Studio',
      'Build. Create. Innovate.',
      'Lakshya Malik',
      founderIntro,
      '9671772205',
      'jaatlakshya496@gmail.com',
      defaultSocials,
      ''
    );
  }

  const projectsCount = (db.prepare('SELECT COUNT(*) as c FROM projects').get() as { c: number }).c;
  if (projectsCount === 0) {
    const insertProject = db.prepare(`
      INSERT INTO projects (
        title, slug, description, category, thumbnail_url, tech_stack,
        live_demo_url, github_url, featured, published, sort_order
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, 1, ?)
    `);

    insertProject.run(
      'Bal Vikas Public School Website',
      'bal-vikas-public-school',
      'A responsive school website designed to present academic information, admissions details, notices, and campus updates cleanly for students and parents.',
      'Websites',
      '/src/assets/images/project_bvps_school_1796262653261.jpg',
      JSON.stringify([]),
      'https://bvps-school.vercel.app/',
      '',
      1,
      1
    );

    insertProject.run(
      'Lakshya Malik Portfolio',
      'lakshya-malik-portfolio',
      'Personal developer portfolio showcasing digital craft, creative projects, skills, and direct contact pathways in a clean modern interface.',
      'Websites',
      '/src/assets/images/project_lm_portfolio_1796262653292.jpg',
      JSON.stringify([]),
      'https://lm-protfolio.vercel.app/',
      '',
      1,
      2
    );

    insertProject.run(
      'Exovisa',
      'exovisa',
      'Modern web platform crafted for international visa and global mobility services with clear structured flows and responsive navigation.',
      'Websites',
      '/src/assets/images/project_exovisa_1796262653420.jpg',
      JSON.stringify([]),
      'https://exovisa.vercel.app/',
      '',
      1,
      3
    );

    insertProject.run(
      'Lakshya Malik Website',
      'lakshya-malik-website',
      'Personal web presence presenting digital development services, creative work, and project inquiry channels with responsive design.',
      'Websites',
      '/src/assets/images/project_lakshya_web_1796262653859.jpg',
      JSON.stringify([]),
      'https://lakshya-malik.vercel.app/',
      '',
      1,
      4
    );
  }

  const servicesCount = (db.prepare('SELECT COUNT(*) as c FROM services').get() as { c: number }).c;
  if (servicesCount === 0) {
    const insertService = db.prepare(`
      INSERT INTO services (
        title, slug, summary, description, deliverables, examples, pricing_label, visible, sort_order
      ) VALUES (?, ?, ?, ?, ?, ?, 'Request a Quote', 1, ?)
    `);

    insertService.run(
      'Website Development',
      'website-development',
      'Fast, responsive websites and web applications built for businesses, schools, and creators.',
      'Custom-crafted websites engineered for clarity, speed, and mobile usability. From institutional portals and business sites to interactive dashboards and personal portfolios, every build is structured cleanly from wireframe to launch.',
      JSON.stringify([
        'Business websites',
        'Personal portfolios',
        'Landing pages',
        'School websites',
        'Responsive websites',
        'Web applications',
        'Dashboard interfaces',
      ]),
      JSON.stringify([
        'Bal Vikas Public School Website',
        'Exovisa',
        'Lakshya Malik Portfolio',
      ]),
      1
    );

    insertService.run(
      'Video and Photo Editing',
      'video-and-photo-editing',
      'Retention-focused video edits, cinematic cuts, thumbnails, and social media visuals.',
      'Clean visual storytelling tailored for YouTube creators, brands, and campaigns. Combining tight pacing, color grading, and high-contrast promotional design to keep audiences engaged across horizontal and vertical formats.',
      JSON.stringify([
        'YouTube videos',
        'Shorts and Reels',
        'Cinematic editing',
        'Social media creatives',
        'Thumbnails',
        'Posters and promotional graphics',
      ]),
      JSON.stringify(['Creator Video & Thumbnail Packages', 'Promotional Visual Campaigns']),
      2
    );

    insertService.run(
      'AI Solutions',
      'ai-solutions',
      'Practical AI chatbots, website assistants, and automated workflows tailored to your workflow.',
      'Thoughtful integration of modern AI capabilities into real websites and daily operations. Focused on helpful, accurate customer assistants, custom AI-powered web tools, and streamlined content or business automation.',
      JSON.stringify([
        'AI chatbot integration',
        'Website AI assistants',
        'AI-powered web tools',
        'AI content workflows',
        'Business automation',
        'AI application development',
      ]),
      JSON.stringify(['Website AI Assistants', 'Automated Content & Support Workflows']),
      3
    );

    insertService.run(
      'Game Development',
      'game-development',
      'Interactive 2D experiences, browser games, prototypes, and responsive game interfaces.',
      'Playable digital experiences built with tight controls, clear HUD design, and engaging mechanics. Ideal for browser-based interactive campaigns, 2D prototypes, and foundational Android game projects.',
      JSON.stringify([
        'Browser games',
        '2D game development',
        'Game UI design',
        'Interactive experiences',
        'Game prototypes',
        'Basic Android game development',
      ]),
      JSON.stringify(['Browser-Based 2D Experiences', 'Interactive Prototypes & Game UI']),
      4
    );
  }

  const aiCount = (db.prepare('SELECT COUNT(*) as c FROM ai_settings').get() as { c: number }).c;
  if (aiCount === 0) {
    db.prepare(`
      INSERT INTO ai_settings (
        id, enabled, assistant_name, greeting, verified_info, behavior_rules, total_conversations
      ) VALUES (1, 1, 'Lakshya AI', ?, ?, ?, 0)
    `).run(
      "Hi! I'm Lakshya AI. I can help you explore Lakshya Digital Studio's services, portfolio, and project inquiry process. What would you like to build?",
      'Lakshya Digital Studio is a personal digital agency founded by Lakshya Malik (tagline: Build. Create. Innovate.). Core services are Website Development, Video and Photo Editing, AI Solutions, and Game Development. All pricing is provided on a "Request a Quote" basis after reviewing project requirements. Project scope, pricing, timeline, and payment terms are agreed before work begins.',
      'Be helpful, concise, and honest. Only mention verified services and live projects listed in the studio database. Never invent projects, client numbers, testimonials, certifications, fixed prices, or unconfirmed delivery timelines. Never claim an inquiry has been submitted—guide the visitor to submit the Project Inquiry form or contact Lakshya Malik directly by phone or email.'
    );
  }

  const faqCount = (db.prepare('SELECT COUNT(*) as c FROM ai_faqs').get() as { c: number }).c;
  if (faqCount === 0) {
    const insertFaq = db.prepare('INSERT INTO ai_faqs (question, answer, sort_order) VALUES (?, ?, ?)');
    insertFaq.run(
      'What services does Lakshya Digital Studio offer?',
      'Lakshya Digital Studio offers four core services: Website Development (business sites, school sites, portfolios, web apps, dashboards), Video and Photo Editing (YouTube videos, Shorts/Reels, thumbnails, posters), AI Solutions (website chatbots, AI tools, automation workflows), and Game Development (browser games, 2D games, game UI, prototypes, basic Android games).',
      1
    );
    insertFaq.run(
      'How much does a project cost?',
      'Every project is scoped individually based on requirements, complexity, and deliverables. Select "Request a Quote" or submit the Start a Project inquiry form to discuss your needs and receive a tailored quotation before work begins.',
      2
    );
    insertFaq.run(
      'How does the working process work?',
      'The studio follows a clear 6-step workflow: 1. Submit project inquiry, 2. Requirements discussion, 3. Project scope and quotation, 4. Design and development, 5. Testing and client review, and 6. Final delivery. Scope, pricing, timeline, and payment terms are always agreed upfront before work starts.',
      3
    );
  }
}

export function logActivity(action: string, entityType: string, entityId: string, summary: string): void {
  db.prepare(
    'INSERT INTO activity_logs (action, entity_type, entity_id, summary) VALUES (?, ?, ?, ?)'
  ).run(action, entityType, entityId, summary);
}
