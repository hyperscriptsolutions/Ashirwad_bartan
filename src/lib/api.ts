const API_BASE = (process.env.NEXT_PUBLIC_API_URL || '/api').replace(/\/$/, '');
const TOKEN_KEY = 'aashirwad_admin_jwt_v1';

export function getAdminToken(): string | null {
  try {
    return sessionStorage.getItem(TOKEN_KEY);
  } catch {
    return null;
  }
}

export function setAdminToken(token: string | null) {
  try {
    if (token) sessionStorage.setItem(TOKEN_KEY, token);
    else sessionStorage.removeItem(TOKEN_KEY);
  } catch {
    // ignore storage errors
  }
}

export class ApiError extends Error {
  status: number;
  constructor(message: string, status: number) {
    super(message);
    this.status = status;
  }
}

async function request<T>(path: string, options: RequestInit = {}): Promise<T> {
  const token = getAdminToken();
  const headers = new Headers(options.headers);
  if (token && !headers.has('Authorization')) {
    headers.set('Authorization', `Bearer ${token}`);
  }
  const isFormData = options.body instanceof FormData;
  if (!isFormData && options.body && !headers.has('Content-Type')) {
    headers.set('Content-Type', 'application/json');
  }

  const res = await fetch(`${API_BASE}${path}`, { ...options, headers });
  const contentType = res.headers.get('content-type') || '';

  if (!res.ok) {
    let msg = `Request failed (${res.status})`;
    if (contentType.includes('application/json')) {
      try {
        const data = await res.json();
        msg = data?.error || data?.message || msg;
      } catch {
        // keep default message
      }
    }
    throw new ApiError(msg, res.status);
  }

  if (contentType.includes('application/json')) {
    return (await res.json()) as T;
  }
  return (await res.text()) as unknown as T;
}

export async function checkApiHealth(timeoutMs = 3000): Promise<{ ok: boolean; mongoConnected: boolean }> {
  const controller = new AbortController();
  const id = window.setTimeout(() => controller.abort(), timeoutMs);
  try {
    const res = await fetch(`${API_BASE}/health`, { signal: controller.signal });
    if (!res.ok) return { ok: false, mongoConnected: false };
    const data = await res.json();
    return {
      ok: Boolean(data?.ok),
      mongoConnected: Boolean(data?.mongoConnected ?? false),
    };
  } catch {
    return { ok: false, mongoConnected: false };
  } finally {
    window.clearTimeout(id);
  }
}

export const api = {
  get: <T>(path: string) => request<T>(path, { method: 'GET' }),
  post: <T>(path: string, body?: unknown) =>
    request<T>(path, {
      method: 'POST',
      body: body instanceof FormData ? body : JSON.stringify(body ?? {}),
    }),
  put: <T>(path: string, body?: unknown) =>
    request<T>(path, {
      method: 'PUT',
      body: body instanceof FormData ? body : JSON.stringify(body ?? {}),
    }),
  del: <T>(path: string) => request<T>(path, { method: 'DELETE' }),
  uploadImages: async (files: File[]): Promise<string[]> => {
    const fd = new FormData();
    files.forEach((f) => fd.append('images', f));
    const data = await request<{ urls: string[] }>('/upload', { method: 'POST', body: fd });
    return data.urls || [];
  },
  uploadBulkProducts: async (file: File): Promise<{ created: number }> => {
    const fd = new FormData();
    fd.append('file', file);
    return request<{ created: number }>('/admin/products/bulk-upload', { method: 'POST', body: fd });
  },
  downloadFile: async (path: string, fallbackFilename: string) => {
    const token = getAdminToken();
    const res = await fetch(`${API_BASE}${path}`, {
      headers: token ? { Authorization: `Bearer ${token}` } : undefined,
    });
    if (!res.ok) {
      throw new ApiError(`Download failed (${res.status})`, res.status);
    }
    const blob = await res.blob();
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = fallbackFilename;
    document.body.appendChild(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(url);
  },
};

export const ALL_ADMIN_MODULES = [
  'overview',
  'products',
  'categories',
  'orders',
  'inventory',
  'customers',
  'brands',
  'promos',
  'cross_sell',
  'payments',
  'shipping',
  'reviews',
  'content',
  'reports',
  'users',
  'notifications',
  'settings',
] as const;

export type AdminModuleKey = (typeof ALL_ADMIN_MODULES)[number];
