import React, { useCallback, useEffect, useState } from 'react';
import {
  LayoutDashboard,
  Inbox,
  Briefcase,
  Layers,
  MessageSquare,
  Settings,
  LogOut,
  Lock,
  Plus,
  Trash2,
  ArrowUp,
  ArrowDown,
  Eye,
  EyeOff,
  Edit3,
  Upload,
  CheckCircle2,
  AlertCircle,
  Search,
  ExternalLink,
  ArrowLeft,
} from 'lucide-react';
import { adminApi } from '../lib/api';
import { Link, useRouter } from '../lib/router';
import { SafeImage } from '../components/SafeImage';
import type {
  AdminAiConfig,
  AdminAuthStatus,
  AdminDashboardData,
  AiFaq,
  InquiryItem,
  InquiryStatus,
  ProjectItem,
  ServiceItem,
  SiteSettings,
} from '../types';

type AdminTab = 'overview' | 'inquiries' | 'portfolio' | 'services' | 'ai' | 'settings';

const INQUIRY_STATUSES: InquiryStatus[] = [
  'New',
  'Contacted',
  'Discussion',
  'Quotation Sent',
  'In Progress',
  'Completed',
  'Cancelled',
];

const PROJECT_TYPES = [
  'All',
  'Website Development',
  'Video Editing',
  'Photo Editing',
  'AI Solution',
  'Game Development',
  'Other',
];

const PORTFOLIO_CATEGORIES = ['Websites', 'AI Projects', 'Editing', 'Games'];

interface AdminPageProps {
  token: string | null;
  onTokenChange: (token: string | null) => void;
  onPublicDataChanged: () => void;
}

export function AdminPage({ token, onTokenChange, onPublicDataChanged }: AdminPageProps) {
  const { query, navigate } = useRouter();
  const resetTokenParam = query.get('resetToken') || '';

  const [authStatus, setAuthStatus] = useState<AdminAuthStatus | null>(null);
  const [authLoading, setAuthLoading] = useState(true);
  const [authMode, setAuthMode] = useState<'login' | 'forgot' | 'reset'>(
    resetTokenParam ? 'reset' : 'login'
  );

  // Auth form fields
  const [passcode, setPasscode] = useState('');
  const [authError, setAuthError] = useState('');
  const [authNotice, setAuthNotice] = useState('');
  const [authSubmitting, setAuthSubmitting] = useState(false);

  // Portal state
  const [tab, setTab] = useState<AdminTab>('overview');
  const [feedback, setFeedback] = useState<{ type: 'success' | 'error'; text: string } | null>(null);

  const [dashboard, setDashboard] = useState<AdminDashboardData | null>(null);
  const [inquiries, setInquiries] = useState<InquiryItem[]>([]);
  const [selectedInquiry, setSelectedInquiry] = useState<InquiryItem | null>(null);
  const [inquirySearch, setInquirySearch] = useState('');
  const [inquiryStatusFilter, setInquiryStatusFilter] = useState('All');
  const [inquiryTypeFilter, setInquiryTypeFilter] = useState('All');
  const [notesDraft, setNotesDraft] = useState('');

  const [projects, setProjects] = useState<ProjectItem[]>([]);
  const [editingProject, setEditingProject] = useState<Partial<ProjectItem> | null>(null);
  const [projectTechInput, setProjectTechInput] = useState('');
  const [uploadingImage, setUploadingImage] = useState(false);

  const [services, setServices] = useState<ServiceItem[]>([]);
  const [editingService, setEditingService] = useState<Partial<ServiceItem> | null>(null);
  const [serviceDeliverablesInput, setServiceDeliverablesInput] = useState('');
  const [serviceExamplesInput, setServiceExamplesInput] = useState('');

  const [aiConfig, setAiConfig] = useState<AdminAiConfig | null>(null);
  const [aiFaqs, setAiFaqs] = useState<AiFaq[]>([]);
  const [faqQuestion, setFaqQuestion] = useState('');
  const [faqAnswer, setFaqAnswer] = useState('');

  const [settings, setSettings] = useState<SiteSettings | null>(null);
  const [confirmDelete, setConfirmDelete] = useState<{
    type: 'inquiry' | 'project' | 'service';
    id: number;
    label: string;
  } | null>(null);

  const showFeedback = (type: 'success' | 'error', text: string) => {
    setFeedback({ type, text });
    window.setTimeout(() => {
      setFeedback((curr) => (curr?.text === text ? null : curr));
    }, 4500);
  };

  const loadAuthStatus = useCallback(async () => {
    setAuthLoading(true);
    try {
      const status = await adminApi.getAuthStatus(token);
      setAuthStatus(status);
      if (token && !status.authenticated) {
        onTokenChange(null);
      }
    } catch {
      onTokenChange(null);
    } finally {
      setAuthLoading(false);
    }
  }, [token, onTokenChange]);

  useEffect(() => {
    void loadAuthStatus();
  }, [loadAuthStatus]);

  const loadOverview = useCallback(async () => {
    if (!token) return;
    const data = await adminApi.getDashboard(token);
    setDashboard(data);
  }, [token]);

  const loadInquiries = useCallback(async () => {
    if (!token) return;
    const data = await adminApi.getInquiries(token, {
      search: inquirySearch,
      status: inquiryStatusFilter,
      projectType: inquiryTypeFilter,
    });
    setInquiries(data.inquiries);
    setSelectedInquiry((curr) => {
      if (!curr) return null;
      return data.inquiries.find((i) => i.id === curr.id) || null;
    });
  }, [token, inquirySearch, inquiryStatusFilter, inquiryTypeFilter]);

  const loadProjects = useCallback(async () => {
    if (!token) return;
    const data = await adminApi.getProjects(token);
    setProjects(data.projects);
  }, [token]);

  const loadServices = useCallback(async () => {
    if (!token) return;
    const data = await adminApi.getServices(token);
    setServices(data.services);
  }, [token]);

  const loadAi = useCallback(async () => {
    if (!token) return;
    const data = await adminApi.getAiConfig(token);
    setAiConfig(data.config);
    setAiFaqs(data.faqs);
  }, [token]);

  const loadSettings = useCallback(async () => {
    if (!token) return;
    const data = await adminApi.getSettings(token);
    setSettings(data.settings);
  }, [token]);

  useEffect(() => {
    if (!token || !authStatus?.authenticated) return;
    if (tab === 'overview') void loadOverview();
    if (tab === 'inquiries') void loadInquiries();
    if (tab === 'portfolio') void loadProjects();
    if (tab === 'services') void loadServices();
    if (tab === 'ai') void loadAi();
    if (tab === 'settings') void loadSettings();
  }, [
    token,
    authStatus?.authenticated,
    tab,
    loadOverview,
    loadInquiries,
    loadProjects,
    loadServices,
    loadAi,
    loadSettings,
  ]);

  const handleLoginSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setAuthError('');
    setAuthNotice('');
    setAuthSubmitting(true);
    try {
      const res = await adminApi.login(passcode);
      onTokenChange(res.token);
      setPasscode('');
    } catch (err) {
      setAuthError(err instanceof Error ? err.message : 'Invalid admin passcode.');
    } finally {
      setAuthSubmitting(false);
    }
  };

  const handleLogout = async () => {
    if (token) {
      await adminApi.logout(token).catch(() => {});
    }
    onTokenChange(null);
    setDashboard(null);
  };

  // --- Auth Screens ---
  if (authLoading) {
    return (
      <div className="min-h-screen bg-[#060914] flex items-center justify-center p-6">
        <div className="text-sm text-slate-400">Verifying admin session...</div>
      </div>
    );
  }

  if (!token || !authStatus?.authenticated) {
    return (
      <div className="min-h-screen bg-[#060914] flex flex-col justify-center items-center p-4 sm:p-6">
        <div className="w-full max-w-md space-y-6">
          <div className="flex items-center justify-between">
            <Link
              to="/"
              className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-400 hover:text-white transition-colors"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              <span>Back to Studio Website</span>
            </Link>
          </div>

          <div className="rounded-2xl bg-[#0C1224] border border-white/10 p-6 sm:p-8 space-y-6">
            <div className="space-y-2">
              <div className="inline-flex items-center gap-2 text-xs font-medium text-blue-400">
                <Lock className="w-3.5 h-3.5" />
                <span>Protected Admin Portal</span>
              </div>
              <h1 className="font-display text-2xl font-bold text-white">Admin Passcode Access</h1>
              <p className="text-sm text-slate-400">
                Enter your secure admin passcode to access the portal.
              </p>
            </div>

            {authError && (
              <div
                role="alert"
                className="flex items-start gap-2 rounded-lg bg-red-500/10 border border-red-500/30 p-3 text-xs text-red-200"
              >
                <AlertCircle className="w-4 h-4 text-red-400 shrink-0 mt-0.5" />
                <span>{authError}</span>
              </div>
            )}

            <form onSubmit={handleLoginSubmit} className="space-y-4">
              <div className="space-y-1.5">
                <label htmlFor="login-passcode" className="block text-xs font-medium text-slate-300">
                  Passcode
                </label>
                <input
                  id="login-passcode"
                  type="password"
                  required
                  value={passcode}
                  onChange={(e) => setPasscode(e.target.value)}
                  placeholder="Enter passcode..."
                  className="w-full rounded-lg bg-[#070B18] border border-white/10 px-3.5 py-2.5 min-h-[44px] text-sm text-white focus:outline-none focus:border-blue-500"
                />
              </div>
              <button
                type="submit"
                disabled={authSubmitting}
                className="w-full py-3 min-h-[44px] rounded-lg bg-blue-600 hover:bg-blue-500 disabled:opacity-60 text-sm font-medium text-white transition-colors"
              >
                {authSubmitting ? 'Verifying...' : 'Access Admin Portal'}
              </button>
            </form>
          </div>
        </div>
      </div>
    );
  }

  // --- Action Handlers ---
  const updateInquiryStatus = async (id: number, status: InquiryStatus) => {
    try {
      await adminApi.updateInquiry(token, id, { status });
      await loadInquiries();
      showFeedback('success', `Inquiry #${id} marked as ${status}.`);
    } catch (err) {
      showFeedback('error', err instanceof Error ? err.message : 'Update failed.');
    }
  };

  const saveInquiryNotes = async () => {
    if (!selectedInquiry) return;
    try {
      await adminApi.updateInquiry(token, selectedInquiry.id, { internalNotes: notesDraft });
      await loadInquiries();
      showFeedback('success', 'Internal notes saved.');
    } catch (err) {
      showFeedback('error', err instanceof Error ? err.message : 'Failed to save notes.');
    }
  };

  const handleUploadThumbnail = async (file: File) => {
    setUploadingImage(true);
    try {
      const dataUrl = await new Promise<string>((resolve, reject) => {
        const reader = new FileReader();
        reader.onload = () => resolve(String(reader.result || ''));
        reader.onerror = () => reject(new Error('Failed to read file'));
        reader.readAsDataURL(file);
      });
      const res = await adminApi.uploadImage(token, dataUrl);
      setEditingProject((prev) => (prev ? { ...prev, thumbnailUrl: res.url } : prev));
      showFeedback('success', 'Thumbnail uploaded.');
    } catch (err) {
      showFeedback('error', err instanceof Error ? err.message : 'Upload failed.');
    } finally {
      setUploadingImage(false);
    }
  };

  const saveProject = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingProject) return;
    const payload: Partial<ProjectItem> = {
      ...editingProject,
      techStack: projectTechInput
        .split(',')
        .map((s) => s.trim())
        .filter(Boolean),
    };
    try {
      if (editingProject.id) {
        await adminApi.updateProject(token, editingProject.id, payload);
        showFeedback('success', 'Project updated.');
      } else {
        await adminApi.createProject(token, payload);
        showFeedback('success', 'Project created.');
      }
      setEditingProject(null);
      await loadProjects();
      onPublicDataChanged();
    } catch (err) {
      showFeedback('error', err instanceof Error ? err.message : 'Could not save project.');
    }
  };

  const moveProject = async (index: number, dir: -1 | 1) => {
    const target = index + dir;
    if (target < 0 || target >= projects.length) return;
    const copy = [...projects];
    const [item] = copy.splice(index, 1);
    copy.splice(target, 0, item);
    setProjects(copy);
    await adminApi.reorderProjects(
      token,
      copy.map((p) => p.id)
    );
    onPublicDataChanged();
  };

  const saveService = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingService) return;
    const payload: Partial<ServiceItem> = {
      ...editingService,
      deliverables: serviceDeliverablesInput
        .split('\n')
        .map((s) => s.trim())
        .filter(Boolean),
      examples: serviceExamplesInput
        .split('\n')
        .map((s) => s.trim())
        .filter(Boolean),
    };
    try {
      if (editingService.id) {
        await adminApi.updateService(token, editingService.id, payload);
        showFeedback('success', 'Service updated.');
      } else {
        await adminApi.createService(token, payload);
        showFeedback('success', 'Service added.');
      }
      setEditingService(null);
      await loadServices();
      onPublicDataChanged();
    } catch (err) {
      showFeedback('error', err instanceof Error ? err.message : 'Could not save service.');
    }
  };

  const moveService = async (index: number, dir: -1 | 1) => {
    const target = index + dir;
    if (target < 0 || target >= services.length) return;
    const copy = [...services];
    const [item] = copy.splice(index, 1);
    copy.splice(target, 0, item);
    setServices(copy);
    await adminApi.reorderServices(
      token,
      copy.map((s) => s.id)
    );
    onPublicDataChanged();
  };

  const saveAiSettings = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!aiConfig) return;
    try {
      await adminApi.updateAiConfig(token, {
        enabled: aiConfig.enabled,
        greeting: aiConfig.greeting,
        verifiedInfo: aiConfig.verifiedInfo,
        behaviorRules: aiConfig.behaviorRules,
      });
      showFeedback('success', 'Lakshya AI settings saved.');
      onPublicDataChanged();
    } catch (err) {
      showFeedback('error', err instanceof Error ? err.message : 'Failed to update AI settings.');
    }
  };

  const addFaq = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await adminApi.createFaq(token, { question: faqQuestion, answer: faqAnswer });
      setFaqQuestion('');
      setFaqAnswer('');
      await loadAi();
      onPublicDataChanged();
      showFeedback('success', 'FAQ added.');
    } catch (err) {
      showFeedback('error', err instanceof Error ? err.message : 'Failed to add FAQ.');
    }
  };

  const saveWebsiteSettings = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!settings) return;
    try {
      await adminApi.updateSettings(token, settings);
      showFeedback('success', 'Website settings updated.');
      onPublicDataChanged();
    } catch (err) {
      showFeedback('error', err instanceof Error ? err.message : 'Failed to save settings.');
    }
  };

  const executeConfirmedDelete = async () => {
    if (!confirmDelete) return;
    try {
      if (confirmDelete.type === 'inquiry') {
        await adminApi.deleteInquiry(token, confirmDelete.id);
        await loadInquiries();
        if (selectedInquiry?.id === confirmDelete.id) setSelectedInquiry(null);
      } else if (confirmDelete.type === 'project') {
        await adminApi.deleteProject(token, confirmDelete.id);
        await loadProjects();
        onPublicDataChanged();
      } else if (confirmDelete.type === 'service') {
        await adminApi.deleteService(token, confirmDelete.id);
        await loadServices();
        onPublicDataChanged();
      }
      showFeedback('success', `Deleted "${confirmDelete.label}".`);
    } catch (err) {
      showFeedback('error', err instanceof Error ? err.message : 'Delete failed.');
    } finally {
      setConfirmDelete(null);
    }
  };

  const NAV_ITEMS: Array<{ id: AdminTab; label: string; icon: React.ComponentType<{ className?: string }> }> = [
    { id: 'overview', label: 'Dashboard', icon: LayoutDashboard },
    { id: 'inquiries', label: 'Inquiries', icon: Inbox },
    { id: 'portfolio', label: 'Portfolio', icon: Briefcase },
    { id: 'services', label: 'Services', icon: Layers },
    { id: 'ai', label: 'Lakshya AI', icon: MessageSquare },
    { id: 'settings', label: 'Website Settings', icon: Settings },
  ];

  return (
    <div className="min-h-screen bg-[#060914] text-slate-100 flex flex-col lg:flex-row">
      {/* Sidebar */}
      <aside className="lg:w-64 shrink-0 border-b lg:border-b-0 lg:border-r border-white/[0.08] bg-[#080D1D] flex flex-col justify-between">
        <div className="p-4 sm:p-5 space-y-5">
          <div className="flex items-center justify-between lg:block space-y-0 lg:space-y-1">
            <div>
              <p className="font-display text-base font-semibold text-white">Studio Admin</p>
              <p className="text-xs text-slate-400 truncate">jaatlakshya496@gmail.com</p>
            </div>
            <button
              type="button"
              onClick={handleLogout}
              className="lg:hidden inline-flex items-center gap-1.5 px-3 py-2 rounded-lg bg-white/[0.05] text-xs font-medium text-slate-200"
            >
              <LogOut className="w-3.5 h-3.5" />
              <span>Logout</span>
            </button>
          </div>

          <nav className="flex lg:flex-col gap-1 overflow-x-auto pb-1 lg:pb-0" aria-label="Admin sections">
            {NAV_ITEMS.map((item) => {
              const Icon = item.icon;
              const active = tab === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setTab(item.id)}
                  className={`inline-flex items-center gap-2.5 px-3.5 py-2.5 min-h-[42px] rounded-lg text-sm font-medium transition-colors whitespace-nowrap shrink-0 ${
                    active
                      ? 'bg-blue-600 text-white'
                      : 'text-slate-300 hover:bg-white/[0.05] hover:text-white'
                  }`}
                >
                  <Icon className="w-4 h-4 shrink-0" />
                  <span>{item.label}</span>
                </button>
              );
            })}
          </nav>
        </div>

        <div className="hidden lg:block p-5 border-t border-white/[0.08] space-y-2">
          <Link
            to="/"
            className="flex items-center justify-between px-3 py-2 rounded-lg text-xs text-slate-300 hover:bg-white/[0.05] hover:text-white transition-colors"
          >
            <span>Public Website</span>
            <ExternalLink className="w-3.5 h-3.5" />
          </Link>
          <button
            type="button"
            onClick={handleLogout}
            className="flex items-center gap-2 w-full px-3 py-2 rounded-lg text-xs font-medium text-slate-300 hover:bg-red-500/10 hover:text-red-300 transition-colors"
          >
            <LogOut className="w-3.5 h-3.5" />
            <span>Sign Out</span>
          </button>
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 min-w-0 p-4 sm:p-8 space-y-6">
        {feedback && (
          <div
            role="status"
            className={`flex items-center gap-2 rounded-lg px-4 py-3 text-sm border ${
              feedback.type === 'success'
                ? 'bg-emerald-500/10 border-emerald-500/30 text-emerald-200'
                : 'bg-red-500/10 border-red-500/30 text-red-200'
            }`}
          >
            {feedback.type === 'success' ? (
              <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
            ) : (
              <AlertCircle className="w-4 h-4 text-red-400 shrink-0" />
            )}
            <span>{feedback.text}</span>
          </div>
        )}

        {/* 1. OVERVIEW TAB */}
        {tab === 'overview' && dashboard && (
          <div className="space-y-8">
            <div>
              <h1 className="font-display text-2xl font-semibold text-white">Dashboard Overview</h1>
              <p className="text-sm text-slate-400">Live studio counts and recent portal activity.</p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
              {[
                { label: 'Total Inquiries', value: dashboard.stats.totalInquiries },
                { label: 'New Inquiries', value: dashboard.stats.newInquiries },
                { label: 'In Progress', value: dashboard.stats.inProgressInquiries },
                { label: 'Completed', value: dashboard.stats.completedInquiries },
                { label: 'Published Projects', value: dashboard.stats.publishedProjects },
              ].map((stat) => (
                <div
                  key={stat.label}
                  className="rounded-xl bg-[#0C1224] border border-white/[0.08] p-5 space-y-1.5"
                >
                  <p className="text-xs text-slate-400">{stat.label}</p>
                  <p className="font-mono-tabular text-2xl font-semibold text-white">
                    {stat.value}
                  </p>
                </div>
              ))}
            </div>

            <div className="rounded-2xl bg-[#0C1224] border border-white/[0.08] overflow-hidden">
              <div className="px-6 py-4 border-b border-white/[0.08] flex items-center justify-between">
                <h2 className="font-display text-base font-semibold text-white">Recent Activity</h2>
                <span className="font-mono-tabular text-xs text-slate-400">
                  AI Chats: {dashboard.stats.aiConversations}
                </span>
              </div>
              {dashboard.recentActivity.length === 0 ? (
                <p className="p-6 text-sm text-slate-400">No recorded activity yet.</p>
              ) : (
                <div className="divide-y divide-white/[0.06]">
                  {dashboard.recentActivity.map((act) => (
                    <div
                      key={act.id}
                      className="px-6 py-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-sm"
                    >
                      <span className="text-slate-200">{act.summary}</span>
                      <span className="font-mono-tabular text-xs text-slate-500 shrink-0">
                        {act.created_at}
                      </span>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        )}

        {/* 2. INQUIRIES TAB */}
        {tab === 'inquiries' && (
          <div className="space-y-6">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div>
                <h1 className="font-display text-2xl font-semibold text-white">Client Inquiries</h1>
                <p className="text-sm text-slate-400">Review, filter, annotate, and update project leads.</p>
              </div>
            </div>

            {/* Filters */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <div className="relative">
                <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  value={inquirySearch}
                  onChange={(e) => setInquirySearch(e.target.value)}
                  placeholder="Search name, email, or details..."
                  className="w-full rounded-lg bg-[#0C1224] border border-white/10 pl-9 pr-3 py-2.5 min-h-[42px] text-sm text-white placeholder:text-slate-500 focus:outline-none focus:border-blue-500"
                />
              </div>

              <select
                value={inquiryTypeFilter}
                onChange={(e) => setInquiryTypeFilter(e.target.value)}
                aria-label="Filter by project type"
                className="rounded-lg bg-[#0C1224] border border-white/10 px-3 py-2.5 min-h-[42px] text-sm text-white focus:outline-none focus:border-blue-500"
              >
                {PROJECT_TYPES.map((t) => (
                  <option key={t} value={t} className="bg-[#0C1224]">
                    Type: {t}
                  </option>
                ))}
              </select>

              <select
                value={inquiryStatusFilter}
                onChange={(e) => setInquiryStatusFilter(e.target.value)}
                aria-label="Filter by status"
                className="rounded-lg bg-[#0C1224] border border-white/10 px-3 py-2.5 min-h-[42px] text-sm text-white focus:outline-none focus:border-blue-500"
              >
                <option value="All" className="bg-[#0C1224]">
                  Status: All
                </option>
                {INQUIRY_STATUSES.map((s) => (
                  <option key={s} value={s} className="bg-[#0C1224]">
                    {s}
                  </option>
                ))}
              </select>
            </div>

            <div className="grid grid-cols-1 xl:grid-cols-12 gap-6 items-start">
              <div className="xl:col-span-7 rounded-2xl bg-[#0C1224] border border-white/[0.08] overflow-hidden">
                {inquiries.length === 0 ? (
                  <div className="p-10 text-center text-sm text-slate-400">
                    No inquiries match your current filters.
                  </div>
                ) : (
                  <div className="divide-y divide-white/[0.06]">
                    {inquiries.map((inq) => (
                      <button
                        key={inq.id}
                        type="button"
                        onClick={() => {
                          setSelectedInquiry(inq);
                          setNotesDraft(inq.internalNotes);
                        }}
                        className={`w-full text-left px-5 py-4 transition-colors hover:bg-white/[0.03] ${
                          selectedInquiry?.id === inq.id ? 'bg-blue-600/10' : ''
                        }`}
                      >
                        <div className="flex items-start justify-between gap-3">
                          <div className="space-y-1 min-w-0">
                            <p className="text-sm font-semibold text-white truncate">
                              #{inq.id} · {inq.fullName}
                            </p>
                            <p className="text-xs text-slate-400 truncate">
                              {inq.projectType} · {inq.email}
                            </p>
                          </div>
                          <div className="text-right shrink-0 space-y-1">
                            <span className="block text-xs font-medium text-blue-400">
                              {inq.status}
                            </span>
                            <span className="block font-mono-tabular text-[11px] text-slate-500">
                              {inq.createdAt.slice(0, 10)}
                            </span>
                          </div>
                        </div>
                      </button>
                    ))}
                  </div>
                )}
              </div>

              <div className="xl:col-span-5 rounded-2xl bg-[#0C1224] border border-white/[0.08] p-6">
                {!selectedInquiry ? (
                  <p className="text-sm text-slate-400 py-8 text-center">
                    Select an inquiry to view full details, update status, or add internal notes.
                  </p>
                ) : (
                  <div className="space-y-5">
                    <div className="flex items-start justify-between gap-4">
                      <div>
                        <p className="text-xs text-blue-400 font-mono-tabular">
                          Inquiry #{selectedInquiry.id}
                        </p>
                        <h2 className="font-display text-xl font-semibold text-white">
                          {selectedInquiry.fullName}
                        </h2>
                        <p className="text-xs text-slate-400">{selectedInquiry.email}</p>
                        {selectedInquiry.phone && (
                          <p className="text-xs text-slate-400 font-mono-tabular">
                            {selectedInquiry.phone}
                          </p>
                        )}
                      </div>
                      <button
                        type="button"
                        onClick={() =>
                          setConfirmDelete({
                            type: 'inquiry',
                            id: selectedInquiry.id,
                            label: selectedInquiry.fullName,
                          })
                        }
                        aria-label="Delete inquiry"
                        className="p-2 rounded-lg text-red-400 hover:bg-red-500/10 transition-colors"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>

                    <div className="grid grid-cols-2 gap-3 text-xs border-y border-white/[0.06] py-3">
                      <div>
                        <span className="text-slate-400 block">Project Type</span>
                        <span className="text-white font-medium">{selectedInquiry.projectType}</span>
                      </div>
                      <div>
                        <span className="text-slate-400 block">Budget Range</span>
                        <span className="text-white font-medium">{selectedInquiry.budgetRange}</span>
                      </div>
                      <div>
                        <span className="text-slate-400 block">Timeline</span>
                        <span className="text-white font-medium">{selectedInquiry.timeline}</span>
                      </div>
                      <div>
                        <span className="text-slate-400 block">Reference</span>
                        {selectedInquiry.referenceLink ? (
                          <a
                            href={selectedInquiry.referenceLink}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="text-blue-400 hover:underline truncate block"
                          >
                            Open Link
                          </a>
                        ) : (
                          <span className="text-slate-500">None</span>
                        )}
                      </div>
                    </div>

                    <div className="space-y-1.5">
                      <p className="text-xs font-medium text-slate-400">Project Description</p>
                      <p className="text-sm text-slate-200 whitespace-pre-wrap leading-relaxed bg-[#070B18] border border-white/[0.06] rounded-lg p-3.5">
                        {selectedInquiry.description}
                      </p>
                    </div>

                    <div className="space-y-2">
                      <label htmlFor="inq-status-select" className="block text-xs font-medium text-slate-400">
                        Status
                      </label>
                      <select
                        id="inq-status-select"
                        value={selectedInquiry.status}
                        onChange={(e) =>
                          void updateInquiryStatus(
                            selectedInquiry.id,
                            e.target.value as InquiryStatus
                          )
                        }
                        className="w-full rounded-lg bg-[#070B18] border border-white/10 px-3 py-2 text-sm text-white"
                      >
                        {INQUIRY_STATUSES.map((s) => (
                          <option key={s} value={s} className="bg-[#0C1224]">
                            {s}
                          </option>
                        ))}
                      </select>

                      <div className="flex flex-wrap gap-2 pt-1">
                        <button
                          type="button"
                          onClick={() => void updateInquiryStatus(selectedInquiry.id, 'Contacted')}
                          className="px-3 py-1.5 rounded-lg bg-white/[0.06] hover:bg-white/10 text-xs font-medium text-slate-200"
                        >
                          Mark as Contacted
                        </button>
                        <button
                          type="button"
                          onClick={() => void updateInquiryStatus(selectedInquiry.id, 'Completed')}
                          className="px-3 py-1.5 rounded-lg bg-emerald-600/20 hover:bg-emerald-600/30 border border-emerald-500/30 text-xs font-medium text-emerald-200"
                        >
                          Mark as Completed
                        </button>
                      </div>
                    </div>

                    <div className="space-y-2">
                      <label htmlFor="inq-notes" className="block text-xs font-medium text-slate-400">
                        Internal Notes
                      </label>
                      <textarea
                        id="inq-notes"
                        rows={3}
                        value={notesDraft}
                        onChange={(e) => setNotesDraft(e.target.value)}
                        placeholder="Add private notes about calls, quotation, or follow-ups..."
                        className="w-full rounded-lg bg-[#070B18] border border-white/10 p-3 text-sm text-white"
                      />
                      <button
                        type="button"
                        onClick={() => void saveInquiryNotes()}
                        className="px-4 py-2 rounded-lg bg-blue-600 hover:bg-blue-500 text-xs font-medium text-white"
                      >
                        Save Notes
                      </button>
                    </div>
                  </div>
                )}
              </div>
            </div>
          </div>
        )}

        {/* 3. PORTFOLIO TAB */}
        {tab === 'portfolio' && (
          <div className="space-y-6">
            <div className="flex flex-wrap items-center justify-between gap-4">
              <div>
                <h1 className="font-display text-2xl font-semibold text-white">Portfolio Projects</h1>
                <p className="text-sm text-slate-400">
                  Add, edit, upload thumbnails, reorder, or publish live projects.
                </p>
              </div>
              <button
                type="button"
                onClick={() => {
                  setEditingProject({
                    title: '',
                    description: '',
                    category: 'Websites',
                    thumbnailUrl: '',
                    liveDemoUrl: '',
                    githubUrl: '',
                    featured: true,
                    published: true,
                  });
                  setProjectTechInput('');
                }}
                className="inline-flex items-center gap-2 px-4 py-2.5 min-h-[42px] rounded-lg bg-blue-600 hover:bg-blue-500 text-sm font-medium text-white"
              >
                <Plus className="w-4 h-4" />
                <span>Add Project</span>
              </button>
            </div>

            {editingProject && (
              <form
                onSubmit={saveProject}
                className="rounded-2xl bg-[#0C1224] border border-blue-500/30 p-6 space-y-4"
              >
                <h2 className="font-display text-lg font-semibold text-white">
                  {editingProject.id ? 'Edit Project' : 'New Portfolio Project'}
                </h2>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div className="space-y-1">
                    <label className="text-xs text-slate-300">Project Title</label>
                    <input
                      type="text"
                      required
                      value={editingProject.title || ''}
                      onChange={(e) => setEditingProject({ ...editingProject, title: e.target.value })}
                      className="w-full rounded-lg bg-[#070B18] border border-white/10 px-3 py-2.5 text-sm text-white"
                    />
                  </div>
                  <div className="space-y-1">
                    <label className="text-xs text-slate-300">Category</label>
                    <select
                      value={editingProject.category || 'Websites'}
                      onChange={(e) => setEditingProject({ ...editingProject, category: e.target.value })}
                      className="w-full rounded-lg bg-[#070B18] border border-white/10 px-3 py-2.5 text-sm text-white"
                    >
                      {PORTFOLIO_CATEGORIES.map((c) => (
                        <option key={c} value={c} className="bg-[#0C1224]">
                          {c}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>

                <div className="space-y-1">
                  <label className="text-xs text-slate-300">Description</label>
                  <textarea
                    required
                    rows={3}
                    value={editingProject.description || ''}
                    onChange={(e) => setEditingProject({ ...editingProject, description: e.target.value })}
                    className="w-full rounded-lg bg-[#070B18] border border-white/10 px-3 py-2.5 text-sm text-white"
                  />
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div className="space-y-1">
                    <label className="text-xs text-slate-300">Live Demo URL</label>
                    <input
                      type="url"
                      value={editingProject.liveDemoUrl || ''}
                      onChange={(e) =>
                        setEditingProject({ ...editingProject, liveDemoUrl: e.target.value })
                      }
                      placeholder="https://..."
                      className="w-full rounded-lg bg-[#070B18] border border-white/10 px-3 py-2.5 text-sm text-white"
                    />
                  </div>
                  <div className="space-y-1">
                    <label className="text-xs text-slate-300">GitHub URL (optional)</label>
                    <input
                      type="url"
                      value={editingProject.githubUrl || ''}
                      onChange={(e) =>
                        setEditingProject({ ...editingProject, githubUrl: e.target.value })
                      }
                      placeholder="https://github.com/..."
                      className="w-full rounded-lg bg-[#070B18] border border-white/10 px-3 py-2.5 text-sm text-white"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 items-end">
                  <div className="space-y-1">
                    <label className="text-xs text-slate-300">Thumbnail URL or Upload</label>
                    <input
                      type="text"
                      value={editingProject.thumbnailUrl || ''}
                      onChange={(e) =>
                        setEditingProject({ ...editingProject, thumbnailUrl: e.target.value })
                      }
                      placeholder="/uploads/... or https://..."
                      className="w-full rounded-lg bg-[#070B18] border border-white/10 px-3 py-2.5 text-sm text-white"
                    />
                  </div>
                  <div>
                    <label className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg bg-white/[0.06] hover:bg-white/10 border border-white/10 text-xs font-medium text-white cursor-pointer">
                      <Upload className="w-4 h-4" />
                      <span>{uploadingImage ? 'Uploading...' : 'Upload Thumbnail (PNG/JPG/WebP)'}</span>
                      <input
                        type="file"
                        accept="image/png,image/jpeg,image/webp"
                        className="sr-only"
                        onChange={(e) => {
                          const file = e.target.files?.[0];
                          if (file) void handleUploadThumbnail(file);
                        }}
                      />
                    </label>
                  </div>
                </div>

                <div className="space-y-1">
                  <label className="text-xs text-slate-300">
                    Verified Tech Stack (comma-separated, optional)
                  </label>
                  <input
                    type="text"
                    value={projectTechInput}
                    onChange={(e) => setProjectTechInput(e.target.value)}
                    placeholder="React, TypeScript, Tailwind CSS"
                    className="w-full rounded-lg bg-[#070B18] border border-white/10 px-3 py-2.5 text-sm text-white"
                  />
                </div>

                <div className="flex flex-wrap items-center gap-6 pt-1 text-sm">
                  <label className="inline-flex items-center gap-2 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={Boolean(editingProject.published)}
                      onChange={(e) =>
                        setEditingProject({ ...editingProject, published: e.target.checked })
                      }
                      className="rounded border-white/20"
                    />
                    <span>Published on website</span>
                  </label>
                  <label className="inline-flex items-center gap-2 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={Boolean(editingProject.featured)}
                      onChange={(e) =>
                        setEditingProject({ ...editingProject, featured: e.target.checked })
                      }
                      className="rounded border-white/20"
                    />
                    <span>Featured on homepage</span>
                  </label>
                </div>

                <div className="flex items-center gap-3 pt-2">
                  <button
                    type="submit"
                    className="px-5 py-2.5 rounded-lg bg-blue-600 hover:bg-blue-500 text-sm font-medium text-white"
                  >
                    Save Project
                  </button>
                  <button
                    type="button"
                    onClick={() => setEditingProject(null)}
                    className="px-4 py-2.5 rounded-lg text-sm text-slate-300 hover:text-white"
                  >
                    Cancel
                  </button>
                </div>
              </form>
            )}

            <div className="space-y-3">
              {projects.map((p, idx) => (
                <div
                  key={p.id}
                  className="rounded-xl bg-[#0C1224] border border-white/[0.08] p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
                >
                  <div className="flex items-center gap-4 min-w-0">
                    <div className="w-20 h-14 rounded-lg overflow-hidden bg-[#070B18] shrink-0">
                      <SafeImage
                        src={p.thumbnailUrl}
                        alt={p.title}
                        fallbackTitle={p.title}
                        className="w-full h-full object-cover"
                      />
                    </div>
                    <div className="min-w-0 space-y-1">
                      <h3 className="text-sm font-semibold text-white truncate">{p.title}</h3>
                      <p className="text-xs text-slate-400 truncate">
                        {p.category} · {p.published ? 'Published' : 'Unpublished'}
                        {p.featured ? ' · Featured' : ''}
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center gap-1.5 shrink-0">
                    <button
                      type="button"
                      onClick={() => void moveProject(idx, -1)}
                      disabled={idx === 0}
                      aria-label="Move project up"
                      className="p-2 rounded-lg text-slate-400 hover:text-white disabled:opacity-30"
                    >
                      <ArrowUp className="w-4 h-4" />
                    </button>
                    <button
                      type="button"
                      onClick={() => void moveProject(idx, 1)}
                      disabled={idx === projects.length - 1}
                      aria-label="Move project down"
                      className="p-2 rounded-lg text-slate-400 hover:text-white disabled:opacity-30"
                    >
                      <ArrowDown className="w-4 h-4" />
                    </button>
                    <button
                      type="button"
                      onClick={async () => {
                        await adminApi.updateProject(token, p.id, { published: !p.published });
                        await loadProjects();
                        onPublicDataChanged();
                      }}
                      title={p.published ? 'Unpublish' : 'Publish'}
                      className="p-2 rounded-lg text-slate-300 hover:text-white hover:bg-white/[0.06]"
                    >
                      {p.published ? <Eye className="w-4 h-4" /> : <EyeOff className="w-4 h-4" />}
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setEditingProject(p);
                        setProjectTechInput((p.techStack || []).join(', '));
                      }}
                      aria-label="Edit project"
                      className="p-2 rounded-lg text-slate-300 hover:text-white hover:bg-white/[0.06]"
                    >
                      <Edit3 className="w-4 h-4" />
                    </button>
                    <button
                      type="button"
                      onClick={() =>
                        setConfirmDelete({ type: 'project', id: p.id, label: p.title })
                      }
                      aria-label="Delete project"
                      className="p-2 rounded-lg text-red-400 hover:bg-red-500/10"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* 4. SERVICES TAB */}
        {tab === 'services' && (
          <div className="space-y-6">
            <div className="flex flex-wrap items-center justify-between gap-4">
              <div>
                <h1 className="font-display text-2xl font-semibold text-white">Services</h1>
                <p className="text-sm text-slate-400">
                  Manage agency offerings, deliverables, visibility, and display order.
                </p>
              </div>
              <button
                type="button"
                onClick={() => {
                  setEditingService({
                    title: '',
                    summary: '',
                    description: '',
                    pricingLabel: 'Request a Quote',
                    visible: true,
                  });
                  setServiceDeliverablesInput('');
                  setServiceExamplesInput('');
                }}
                className="inline-flex items-center gap-2 px-4 py-2.5 min-h-[42px] rounded-lg bg-blue-600 hover:bg-blue-500 text-sm font-medium text-white"
              >
                <Plus className="w-4 h-4" />
                <span>Add Service</span>
              </button>
            </div>

            {editingService && (
              <form
                onSubmit={saveService}
                className="rounded-2xl bg-[#0C1224] border border-blue-500/30 p-6 space-y-4"
              >
                <h2 className="font-display text-lg font-semibold text-white">
                  {editingService.id ? 'Edit Service' : 'New Service'}
                </h2>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div className="space-y-1">
                    <label className="text-xs text-slate-300">Service Title</label>
                    <input
                      type="text"
                      required
                      value={editingService.title || ''}
                      onChange={(e) => setEditingService({ ...editingService, title: e.target.value })}
                      className="w-full rounded-lg bg-[#070B18] border border-white/10 px-3 py-2.5 text-sm text-white"
                    />
                  </div>
                  <div className="space-y-1">
                    <label className="text-xs text-slate-300">Pricing Label</label>
                    <input
                      type="text"
                      value={editingService.pricingLabel || 'Request a Quote'}
                      onChange={(e) =>
                        setEditingService({ ...editingService, pricingLabel: e.target.value })
                      }
                      className="w-full rounded-lg bg-[#070B18] border border-white/10 px-3 py-2.5 text-sm text-white"
                    />
                  </div>
                </div>

                <div className="space-y-1">
                  <label className="text-xs text-slate-300">Short Summary</label>
                  <input
                    type="text"
                    required
                    value={editingService.summary || ''}
                    onChange={(e) => setEditingService({ ...editingService, summary: e.target.value })}
                    className="w-full rounded-lg bg-[#070B18] border border-white/10 px-3 py-2.5 text-sm text-white"
                  />
                </div>

                <div className="space-y-1">
                  <label className="text-xs text-slate-300">Full Description</label>
                  <textarea
                    required
                    rows={3}
                    value={editingService.description || ''}
                    onChange={(e) =>
                      setEditingService({ ...editingService, description: e.target.value })
                    }
                    className="w-full rounded-lg bg-[#070B18] border border-white/10 px-3 py-2.5 text-sm text-white"
                  />
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div className="space-y-1">
                    <label className="text-xs text-slate-300">Deliverables (one per line)</label>
                    <textarea
                      rows={4}
                      value={serviceDeliverablesInput}
                      onChange={(e) => setServiceDeliverablesInput(e.target.value)}
                      className="w-full rounded-lg bg-[#070B18] border border-white/10 px-3 py-2.5 text-sm text-white"
                    />
                  </div>
                  <div className="space-y-1">
                    <label className="text-xs text-slate-300">Relevant Examples (one per line)</label>
                    <textarea
                      rows={4}
                      value={serviceExamplesInput}
                      onChange={(e) => setServiceExamplesInput(e.target.value)}
                      className="w-full rounded-lg bg-[#070B18] border border-white/10 px-3 py-2.5 text-sm text-white"
                    />
                  </div>
                </div>

                <label className="inline-flex items-center gap-2 text-sm cursor-pointer">
                  <input
                    type="checkbox"
                    checked={editingService.visible !== false}
                    onChange={(e) =>
                      setEditingService({ ...editingService, visible: e.target.checked })
                    }
                  />
                  <span>Visible on public website</span>
                </label>

                <div className="flex items-center gap-3 pt-2">
                  <button
                    type="submit"
                    className="px-5 py-2.5 rounded-lg bg-blue-600 hover:bg-blue-500 text-sm font-medium text-white"
                  >
                    Save Service
                  </button>
                  <button
                    type="button"
                    onClick={() => setEditingService(null)}
                    className="px-4 py-2.5 rounded-lg text-sm text-slate-300 hover:text-white"
                  >
                    Cancel
                  </button>
                </div>
              </form>
            )}

            <div className="space-y-3">
              {services.map((s, idx) => (
                <div
                  key={s.id}
                  className="rounded-xl bg-[#0C1224] border border-white/[0.08] p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
                >
                  <div className="space-y-1">
                    <h3 className="text-base font-semibold text-white">{s.title}</h3>
                    <p className="text-xs text-slate-400">
                      {s.visible ? 'Visible' : 'Hidden'} · {s.deliverables.length} deliverables ·{' '}
                      {s.pricingLabel}
                    </p>
                  </div>
                  <div className="flex items-center gap-1.5 shrink-0">
                    <button
                      type="button"
                      onClick={() => void moveService(idx, -1)}
                      disabled={idx === 0}
                      aria-label="Move service up"
                      className="p-2 rounded-lg text-slate-400 hover:text-white disabled:opacity-30"
                    >
                      <ArrowUp className="w-4 h-4" />
                    </button>
                    <button
                      type="button"
                      onClick={() => void moveService(idx, 1)}
                      disabled={idx === services.length - 1}
                      aria-label="Move service down"
                      className="p-2 rounded-lg text-slate-400 hover:text-white disabled:opacity-30"
                    >
                      <ArrowDown className="w-4 h-4" />
                    </button>
                    <button
                      type="button"
                      onClick={async () => {
                        await adminApi.updateService(token, s.id, { visible: !s.visible });
                        await loadServices();
                        onPublicDataChanged();
                      }}
                      title={s.visible ? 'Hide service' : 'Show service'}
                      className="p-2 rounded-lg text-slate-300 hover:text-white hover:bg-white/[0.06]"
                    >
                      {s.visible ? <Eye className="w-4 h-4" /> : <EyeOff className="w-4 h-4" />}
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setEditingService(s);
                        setServiceDeliverablesInput(s.deliverables.join('\n'));
                        setServiceExamplesInput(s.examples.join('\n'));
                      }}
                      aria-label="Edit service"
                      className="p-2 rounded-lg text-slate-300 hover:text-white hover:bg-white/[0.06]"
                    >
                      <Edit3 className="w-4 h-4" />
                    </button>
                    <button
                      type="button"
                      onClick={() =>
                        setConfirmDelete({ type: 'service', id: s.id, label: s.title })
                      }
                      aria-label="Delete service"
                      className="p-2 rounded-lg text-red-400 hover:bg-red-500/10"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* 5. AI ASSISTANT TAB */}
        {tab === 'ai' && aiConfig && (
          <div className="space-y-8">
            <div className="flex flex-wrap items-center justify-between gap-4">
              <div>
                <h1 className="font-display text-2xl font-semibold text-white">Lakshya AI Settings</h1>
                <p className="text-sm text-slate-400">
                  Configure assistant availability, greeting, verified studio knowledge, and FAQs.
                </p>
              </div>
              <div className="text-xs text-slate-400 font-mono-tabular">
                Mode: {aiConfig.geminiConfigured ? 'Live Gemini API' : 'Demo Mode'} · Messages:{' '}
                {aiConfig.totalConversations}
              </div>
            </div>

            <form
              onSubmit={saveAiSettings}
              className="rounded-2xl bg-[#0C1224] border border-white/[0.08] p-6 space-y-5"
            >
              <label className="inline-flex items-center gap-2.5 text-sm font-medium text-white cursor-pointer">
                <input
                  type="checkbox"
                  checked={aiConfig.enabled}
                  onChange={(e) => setAiConfig({ ...aiConfig, enabled: e.target.checked })}
                />
                <span>Enable Lakshya AI movable floating assistant widget</span>
              </label>

              <div className="space-y-1.5">
                <label className="text-xs text-slate-300">Assistant Greeting</label>
                <textarea
                  rows={2}
                  required
                  value={aiConfig.greeting}
                  onChange={(e) => setAiConfig({ ...aiConfig, greeting: e.target.value })}
                  className="w-full rounded-lg bg-[#070B18] border border-white/10 p-3 text-sm text-white"
                />
              </div>

              <div className="space-y-1.5">
                <label className="text-xs text-slate-300">Verified Agency Context</label>
                <textarea
                  rows={4}
                  required
                  value={aiConfig.verifiedInfo}
                  onChange={(e) => setAiConfig({ ...aiConfig, verifiedInfo: e.target.value })}
                  className="w-full rounded-lg bg-[#070B18] border border-white/10 p-3 text-sm text-white"
                />
              </div>

              <div className="space-y-1.5">
                <label className="text-xs text-slate-300">Behavior & Guardrail Rules</label>
                <textarea
                  rows={3}
                  value={aiConfig.behaviorRules}
                  onChange={(e) => setAiConfig({ ...aiConfig, behaviorRules: e.target.value })}
                  className="w-full rounded-lg bg-[#070B18] border border-white/10 p-3 text-sm text-white"
                />
              </div>

              <button
                type="submit"
                className="px-5 py-2.5 rounded-lg bg-blue-600 hover:bg-blue-500 text-sm font-medium text-white"
              >
                Save AI Configuration
              </button>
            </form>

            {/* FAQs */}
            <div className="rounded-2xl bg-[#0C1224] border border-white/[0.08] p-6 space-y-5">
              <h2 className="font-display text-lg font-semibold text-white">
                Frequently Asked Questions
              </h2>

              <form onSubmit={addFaq} className="space-y-3 border-b border-white/[0.06] pb-5">
                <input
                  type="text"
                  required
                  value={faqQuestion}
                  onChange={(e) => setFaqQuestion(e.target.value)}
                  placeholder="Question (e.g. Do you build custom school websites?)"
                  className="w-full rounded-lg bg-[#070B18] border border-white/10 px-3.5 py-2.5 text-sm text-white"
                />
                <textarea
                  rows={2}
                  required
                  value={faqAnswer}
                  onChange={(e) => setFaqAnswer(e.target.value)}
                  placeholder="Verified answer..."
                  className="w-full rounded-lg bg-[#070B18] border border-white/10 p-3 text-sm text-white"
                />
                <button
                  type="submit"
                  className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-white/[0.08] hover:bg-white/15 text-xs font-medium text-white"
                >
                  <Plus className="w-3.5 h-3.5" />
                  <span>Add FAQ</span>
                </button>
              </form>

              <div className="space-y-3">
                {aiFaqs.map((faq) => (
                  <div
                    key={faq.id}
                    className="rounded-xl bg-[#070B18] border border-white/[0.06] p-4 flex items-start justify-between gap-4"
                  >
                    <div className="space-y-1">
                      <p className="text-sm font-medium text-white">{faq.question}</p>
                      <p className="text-xs text-slate-400 leading-relaxed">{faq.answer}</p>
                    </div>
                    <button
                      type="button"
                      onClick={async () => {
                        await adminApi.deleteFaq(token, faq.id);
                        await loadAi();
                        onPublicDataChanged();
                      }}
                      aria-label="Delete FAQ"
                      className="p-2 rounded-lg text-red-400 hover:bg-red-500/10 shrink-0"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* 6. WEBSITE SETTINGS TAB */}
        {tab === 'settings' && settings && (
          <div className="space-y-6 max-w-3xl">
            <div>
              <h1 className="font-display text-2xl font-semibold text-white">Website Settings</h1>
              <p className="text-sm text-slate-400">
                Update public agency branding, founder bio, contact details, and announcements.
              </p>
            </div>

            <form
              onSubmit={saveWebsiteSettings}
              className="rounded-2xl bg-[#0C1224] border border-white/[0.08] p-6 space-y-5"
            >
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="space-y-1">
                  <label className="text-xs text-slate-300">Agency Name</label>
                  <input
                    type="text"
                    required
                    value={settings.agencyName}
                    onChange={(e) => setSettings({ ...settings, agencyName: e.target.value })}
                    className="w-full rounded-lg bg-[#070B18] border border-white/10 px-3 py-2.5 text-sm text-white"
                  />
                </div>
                <div className="space-y-1">
                  <label className="text-xs text-slate-300">Tagline</label>
                  <input
                    type="text"
                    required
                    value={settings.tagline}
                    onChange={(e) => setSettings({ ...settings, tagline: e.target.value })}
                    className="w-full rounded-lg bg-[#070B18] border border-white/10 px-3 py-2.5 text-sm text-white"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="space-y-1">
                  <label className="text-xs text-slate-300">Contact Phone</label>
                  <input
                    type="text"
                    required
                    value={settings.contactPhone}
                    onChange={(e) => setSettings({ ...settings, contactPhone: e.target.value })}
                    className="w-full rounded-lg bg-[#070B18] border border-white/10 px-3 py-2.5 text-sm text-white"
                  />
                </div>
                <div className="space-y-1">
                  <label className="text-xs text-slate-300">Contact Email</label>
                  <input
                    type="email"
                    required
                    value={settings.contactEmail}
                    onChange={(e) => setSettings({ ...settings, contactEmail: e.target.value })}
                    className="w-full rounded-lg bg-[#070B18] border border-white/10 px-3 py-2.5 text-sm text-white"
                  />
                </div>
              </div>

              <div className="space-y-1">
                <label className="text-xs text-slate-300">Founder Introduction</label>
                <textarea
                  rows={5}
                  required
                  value={settings.founderIntro}
                  onChange={(e) => setSettings({ ...settings, founderIntro: e.target.value })}
                  className="w-full rounded-lg bg-[#070B18] border border-white/10 p-3 text-sm text-white"
                />
              </div>

              <div className="space-y-2 border-t border-white/[0.06] pt-4">
                <label className="inline-flex items-center gap-2 text-sm text-white cursor-pointer">
                  <input
                    type="checkbox"
                    checked={settings.announcementEnabled}
                    onChange={(e) =>
                      setSettings({ ...settings, announcementEnabled: e.target.checked })
                    }
                  />
                  <span>Show Website Announcement Banner</span>
                </label>
                <input
                  type="text"
                  value={settings.announcementText}
                  onChange={(e) => setSettings({ ...settings, announcementText: e.target.value })}
                  placeholder="Optional announcement text..."
                  className="w-full rounded-lg bg-[#070B18] border border-white/10 px-3 py-2.5 text-sm text-white"
                />
              </div>

              <div className="space-y-3 border-t border-white/[0.06] pt-4">
                <div className="flex items-center justify-between">
                  <label className="text-xs font-medium text-slate-300">Social & Portfolio Links</label>
                  <button
                    type="button"
                    onClick={() =>
                      setSettings({
                        ...settings,
                        socialLinks: [...settings.socialLinks, { label: '', url: '' }],
                      })
                    }
                    className="text-xs text-blue-400 hover:text-blue-300"
                  >
                    + Add Link
                  </button>
                </div>
                {settings.socialLinks.map((link, i) => (
                  <div key={i} className="grid grid-cols-1 sm:grid-cols-12 gap-2">
                    <input
                      type="text"
                      placeholder="Label (e.g. GitHub)"
                      value={link.label}
                      onChange={(e) => {
                        const copy = [...settings.socialLinks];
                        copy[i] = { ...copy[i], label: e.target.value };
                        setSettings({ ...settings, socialLinks: copy });
                      }}
                      className="sm:col-span-4 rounded-lg bg-[#070B18] border border-white/10 px-3 py-2 text-sm text-white"
                    />
                    <input
                      type="url"
                      placeholder="https://..."
                      value={link.url}
                      onChange={(e) => {
                        const copy = [...settings.socialLinks];
                        copy[i] = { ...copy[i], url: e.target.value };
                        setSettings({ ...settings, socialLinks: copy });
                      }}
                      className="sm:col-span-7 rounded-lg bg-[#070B18] border border-white/10 px-3 py-2 text-sm text-white"
                    />
                    <button
                      type="button"
                      onClick={() => {
                        const copy = settings.socialLinks.filter((_, idx) => idx !== i);
                        setSettings({ ...settings, socialLinks: copy });
                      }}
                      aria-label="Remove link"
                      className="sm:col-span-1 flex items-center justify-center rounded-lg text-red-400 hover:bg-red-500/10 py-2"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                ))}
              </div>

              <button
                type="submit"
                className="px-6 py-2.5 rounded-lg bg-blue-600 hover:bg-blue-500 text-sm font-medium text-white"
              >
                Save Website Settings
              </button>
            </form>
          </div>
        )}
      </main>

      {/* Delete Confirmation Modal */}
      {confirmDelete && (
        <div
          role="dialog"
          aria-modal="true"
          className="fixed inset-0 z-50 bg-black/75 flex items-center justify-center p-4"
        >
          <div className="w-full max-w-sm rounded-2xl bg-[#0C1224] border border-white/10 p-6 space-y-4">
            <h2 className="font-display text-lg font-semibold text-white">Confirm Deletion</h2>
            <p className="text-sm text-slate-300">
              Are you sure you want to permanently delete "{confirmDelete.label}"? This action cannot
              be undone.
            </p>
            <div className="flex items-center justify-end gap-3 pt-2">
              <button
                type="button"
                onClick={() => setConfirmDelete(null)}
                className="px-4 py-2 rounded-lg text-sm text-slate-300 hover:text-white"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={() => void executeConfirmedDelete()}
                className="px-4 py-2 rounded-lg bg-red-600 hover:bg-red-500 text-sm font-medium text-white"
              >
                Delete
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
