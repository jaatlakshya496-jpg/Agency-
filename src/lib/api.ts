import type {
  AdminAiConfig,
  AdminAuthStatus,
  AdminDashboardData,
  AiFaq,
  InquiryItem,
  ProjectItem,
  PublicBootstrap,
  ServiceItem,
  SiteSettings,
} from '../types';

const RENDER_BACKEND_URL = 'https://agency-sx9o.onrender.com';

async function requestJson<T>(url: string, options: RequestInit = {}): Promise<T> {
  const tryFetch = async (targetUrl: string) => {
    const res = await fetch(targetUrl, {
      ...options,
      headers: {
        'Content-Type': 'application/json',
        Accept: 'application/json',
        ...(options.headers || {}),
      },
    });
    const contentType = res.headers.get('content-type') || '';
    if (!contentType.includes('application/json')) {
      throw new Error(`Non-JSON response received from ${targetUrl}`);
    }
    const data = await res.json();
    if (!res.ok) {
      throw new Error((data as { error?: string }).error || `Request failed (${res.status})`);
    }
    return data as T;
  };

  try {
    return await tryFetch(url);
  } catch (err) {
    if (url.startsWith('/api/')) {
      return await tryFetch(`${RENDER_BACKEND_URL}${url}`);
    }
    throw err;
  }
}

function authHeaders(token: string): Record<string, string> {
  return { Authorization: `Bearer ${token}` };
}

export const publicApi = {
  getBootstrap: () => requestJson<PublicBootstrap>('/api/public/bootstrap'),
  submitInquiry: (payload: {
    fullName: string;
    email: string;
    phone: string;
    projectType: string;
    description: string;
    budgetRange: string;
    timeline: string;
    referenceLink: string;
  }) =>
    requestJson<{ id: number; notifiedByEmail: boolean; message: string }>('/api/public/inquiries', {
      method: 'POST',
      body: JSON.stringify(payload),
    }),
  sendAiMessage: (messages: Array<{ role: 'user' | 'assistant'; content: string }>) =>
    requestJson<{ reply: string; mode: 'live' | 'demo' }>('/api/public/ai/chat', {
      method: 'POST',
      body: JSON.stringify({ messages }),
    }),
};

export const adminApi = {
  getAuthStatus: (token?: string | null) =>
    requestJson<AdminAuthStatus>('/api/admin/auth/status', {
      headers: token ? authHeaders(token) : {},
    }),
  login: (passcode: string) =>
    requestJson<{ token: string }>('/api/admin/auth/login', {
      method: 'POST',
      body: JSON.stringify({ passcode }),
    }),
  logout: (token: string) =>
    requestJson<{ ok: boolean }>('/api/admin/auth/logout', {
      method: 'POST',
      headers: authHeaders(token),
    }),

  getDashboard: (token: string) =>
    requestJson<AdminDashboardData>('/api/admin/dashboard', { headers: authHeaders(token) }),

  getInquiries: (token: string, params: { search?: string; status?: string; projectType?: string }) => {
    const qs = new URLSearchParams();
    if (params.search) qs.set('search', params.search);
    if (params.status && params.status !== 'All') qs.set('status', params.status);
    if (params.projectType && params.projectType !== 'All') qs.set('projectType', params.projectType);
    const suffix = qs.toString() ? `?${qs.toString()}` : '';
    return requestJson<{ inquiries: InquiryItem[] }>(`/api/admin/inquiries${suffix}`, {
      headers: authHeaders(token),
    });
  },
  updateInquiry: (token: string, id: number, data: { status?: string; internalNotes?: string }) =>
    requestJson<{ ok: boolean }>(`/api/admin/inquiries/${id}`, {
      method: 'PATCH',
      headers: authHeaders(token),
      body: JSON.stringify(data),
    }),
  deleteInquiry: (token: string, id: number) =>
    requestJson<{ ok: boolean }>(`/api/admin/inquiries/${id}`, {
      method: 'DELETE',
      headers: authHeaders(token),
    }),

  uploadImage: (token: string, dataUrl: string) =>
    requestJson<{ url: string }>('/api/admin/upload', {
      method: 'POST',
      headers: authHeaders(token),
      body: JSON.stringify({ dataUrl }),
    }),

  getProjects: (token: string) =>
    requestJson<{ projects: ProjectItem[] }>('/api/admin/projects', { headers: authHeaders(token) }),
  createProject: (token: string, data: Partial<ProjectItem>) =>
    requestJson<{ id: number }>('/api/admin/projects', {
      method: 'POST',
      headers: authHeaders(token),
      body: JSON.stringify(data),
    }),
  updateProject: (token: string, id: number, data: Partial<ProjectItem>) =>
    requestJson<{ ok: boolean }>(`/api/admin/projects/${id}`, {
      method: 'PATCH',
      headers: authHeaders(token),
      body: JSON.stringify(data),
    }),
  reorderProjects: (token: string, orderedIds: number[]) =>
    requestJson<{ ok: boolean }>('/api/admin/projects/reorder', {
      method: 'PUT',
      headers: authHeaders(token),
      body: JSON.stringify({ orderedIds }),
    }),
  deleteProject: (token: string, id: number) =>
    requestJson<{ ok: boolean }>(`/api/admin/projects/${id}`, {
      method: 'DELETE',
      headers: authHeaders(token),
    }),

  getServices: (token: string) =>
    requestJson<{ services: ServiceItem[] }>('/api/admin/services', { headers: authHeaders(token) }),
  createService: (token: string, data: Partial<ServiceItem>) =>
    requestJson<{ id: number }>('/api/admin/services', {
      method: 'POST',
      headers: authHeaders(token),
      body: JSON.stringify(data),
    }),
  updateService: (token: string, id: number, data: Partial<ServiceItem>) =>
    requestJson<{ ok: boolean }>(`/api/admin/services/${id}`, {
      method: 'PATCH',
      headers: authHeaders(token),
      body: JSON.stringify(data),
    }),
  reorderServices: (token: string, orderedIds: number[]) =>
    requestJson<{ ok: boolean }>('/api/admin/services/reorder', {
      method: 'PUT',
      headers: authHeaders(token),
      body: JSON.stringify({ orderedIds }),
    }),
  deleteService: (token: string, id: number) =>
    requestJson<{ ok: boolean }>(`/api/admin/services/${id}`, {
      method: 'DELETE',
      headers: authHeaders(token),
    }),

  getAiConfig: (token: string) =>
    requestJson<{ config: AdminAiConfig; faqs: AiFaq[] }>('/api/admin/ai', {
      headers: authHeaders(token),
    }),
  updateAiConfig: (
    token: string,
    data: { enabled: boolean; greeting: string; verifiedInfo: string; behaviorRules: string }
  ) =>
    requestJson<{ ok: boolean }>('/api/admin/ai', {
      method: 'PUT',
      headers: authHeaders(token),
      body: JSON.stringify(data),
    }),
  createFaq: (token: string, data: { question: string; answer: string }) =>
    requestJson<{ id: number }>('/api/admin/ai/faqs', {
      method: 'POST',
      headers: authHeaders(token),
      body: JSON.stringify(data),
    }),
  deleteFaq: (token: string, id: number) =>
    requestJson<{ ok: boolean }>(`/api/admin/ai/faqs/${id}`, {
      method: 'DELETE',
      headers: authHeaders(token),
    }),

  getSettings: (token: string) =>
    requestJson<{ settings: SiteSettings }>('/api/admin/settings', { headers: authHeaders(token) }),
  updateSettings: (token: string, settings: SiteSettings) =>
    requestJson<{ ok: boolean }>('/api/admin/settings', {
      method: 'PUT',
      headers: authHeaders(token),
      body: JSON.stringify(settings),
    }),
};
