export interface SocialLink {
  label: string;
  url: string;
}

export interface SiteSettings {
  agencyName: string;
  tagline: string;
  founderName: string;
  founderIntro: string;
  contactPhone: string;
  contactEmail: string;
  socialLinks: SocialLink[];
  announcementText: string;
  announcementEnabled: boolean;
}

export interface ServiceItem {
  id: number;
  title: string;
  slug: string;
  summary: string;
  description: string;
  deliverables: string[];
  examples: string[];
  pricingLabel: string;
  visible?: boolean;
  sortOrder: number;
}

export interface ProjectItem {
  id: number;
  title: string;
  slug: string;
  description: string;
  category: 'Websites' | 'AI Projects' | 'Editing' | 'Games' | string;
  thumbnailUrl: string;
  techStack: string[];
  liveDemoUrl: string;
  githubUrl: string;
  featured: boolean;
  published?: boolean;
  sortOrder: number;
  createdAt?: string;
}

export interface AiFaq {
  id: number;
  question: string;
  answer: string;
  sort_order?: number;
}

export interface PublicAiConfig {
  enabled: boolean;
  assistantName: string;
  greeting: string;
  geminiConfigured: boolean;
  faqs: AiFaq[];
}

export interface PublicBootstrap {
  settings: SiteSettings;
  services: ServiceItem[];
  projects: ProjectItem[];
  ai: PublicAiConfig;
}

export type InquiryStatus =
  | 'New'
  | 'Contacted'
  | 'Discussion'
  | 'Quotation Sent'
  | 'In Progress'
  | 'Completed'
  | 'Cancelled';

export interface InquiryItem {
  id: number;
  fullName: string;
  email: string;
  phone: string;
  projectType: string;
  description: string;
  budgetRange: string;
  timeline: string;
  referenceLink: string;
  status: InquiryStatus;
  internalNotes: string;
  createdAt: string;
  updatedAt: string;
}

export interface ActivityLog {
  id: number;
  action: string;
  entity_type: string;
  entity_id: string;
  summary: string;
  created_at: string;
}

export interface AdminAuthStatus {
  smtpConfigured: boolean;
  authenticated: boolean;
}

export interface AdminDashboardData {
  stats: {
    totalInquiries: number;
    newInquiries: number;
    inProgressInquiries: number;
    completedInquiries: number;
    publishedProjects: number;
    totalProjects: number;
    visibleServices: number;
    aiEnabled: boolean;
    aiConversations: number;
  };
  recentActivity: ActivityLog[];
}

export interface AdminAiConfig {
  enabled: boolean;
  assistantName: string;
  greeting: string;
  verifiedInfo: string;
  behaviorRules: string;
  totalConversations: number;
  geminiConfigured: boolean;
}
