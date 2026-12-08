import type { RoleType } from '../types';

export interface StoredAuthUser {
  id: string;
  username: string;
  fullName: string;
  role: RoleType;
}

export interface AuthSession {
  accessToken: string;
  refreshToken: string;
  expiresAt: string;
  user: StoredAuthUser;
}

export class ApiError extends Error {
  status: number;
  payload: unknown;

  constructor(message: string, status: number, payload: unknown = null) {
    super(message);
    this.name = 'ApiError';
    this.status = status;
    this.payload = payload;
  }
}

const SESSION_STORAGE_KEY = 'xuong360.auth.session';
const API_BASE_URL = (import.meta.env.VITE_API_BASE_URL ?? '').replace(/\/+$/, '');

let currentSession: AuthSession | null = loadStoredSession();
let refreshPromise: Promise<AuthSession | null> | null = null;
let unauthorizedHandler: (() => void) | null = null;

function loadStoredSession(): AuthSession | null {
  try {
    const raw = window.localStorage.getItem(SESSION_STORAGE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as AuthSession;
    if (!parsed?.accessToken || !parsed?.refreshToken || !parsed?.user?.role) return null;
    return parsed;
  } catch {
    return null;
  }
}

export function getAuthSession(): AuthSession | null {
  return currentSession;
}

export function setAuthSession(session: AuthSession | null): void {
  currentSession = session;
  try {
    if (session) {
      window.localStorage.setItem(SESSION_STORAGE_KEY, JSON.stringify(session));
    } else {
      window.localStorage.removeItem(SESSION_STORAGE_KEY);
    }
  } catch {
    // Ignore storage quota / private mode failures
  }
}

export function onSessionExpired(handler: () => void): () => void {
  unauthorizedHandler = handler;
  return () => {
    if (unauthorizedHandler === handler) unauthorizedHandler = null;
  };
}

function buildUrl(path: string): string {
  if (path.startsWith('http://') || path.startsWith('https://')) return path;
  const normalized = path.startsWith('/') ? path : `/${path}`;
  return `${API_BASE_URL}${normalized}`;
}

async function parseErrorMessage(res: Response): Promise<{ message: string; payload: unknown }> {
  let payload: unknown = null;
  try {
    const text = await res.text();
    payload = text ? JSON.parse(text) : null;
  } catch {
    payload = null;
  }

  if (payload && typeof payload === 'object') {
    const obj = payload as Record<string, unknown>;
    if (typeof obj.message === 'string' && obj.message.trim()) {
      return { message: obj.message, payload };
    }
    if (typeof obj.title === 'string' && obj.title.trim()) {
      return { message: obj.title, payload };
    }
  }

  if (res.status === 401) return { message: 'Phiên đăng nhập hết hạn hoặc không hợp lệ.', payload };
  if (res.status === 403) return { message: 'Bạn không có quyền thực hiện thao tác này.', payload };
  if (res.status === 404) return { message: 'Không tìm thấy dữ liệu yêu cầu.', payload };
  return { message: `Yêu cầu thất bại (HTTP ${res.status}).`, payload };
}

async function performRefresh(): Promise<AuthSession | null> {
  if (!currentSession?.refreshToken) return null;

  if (refreshPromise) return refreshPromise;

  refreshPromise = (async () => {
    try {
      const res = await fetch(buildUrl('/api/v1/auth/refresh'), {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ refreshToken: currentSession?.refreshToken }),
      });

      if (!res.ok) {
        setAuthSession(null);
        return null;
      }

      const data = (await res.json()) as AuthSession;
      setAuthSession(data);
      return data;
    } catch {
      return null;
    } finally {
      refreshPromise = null;
    }
  })();

  return refreshPromise;
}

export interface ApiFetchOptions extends RequestInit {
  skipAuth?: boolean;
  retryOnUnauthorized?: boolean;
}

export async function apiRequest<T>(path: string, options: ApiFetchOptions = {}): Promise<T> {
  const { skipAuth = false, retryOnUnauthorized = true, headers, ...rest } = options;

  const mergedHeaders = new Headers(headers);
  if (rest.body && !mergedHeaders.has('Content-Type')) {
    mergedHeaders.set('Content-Type', 'application/json');
  }
  if (!skipAuth && currentSession?.accessToken) {
    mergedHeaders.set('Authorization', `Bearer ${currentSession.accessToken}`);
  }

  let res: Response;
  try {
    res = await fetch(buildUrl(path), {
      ...rest,
      headers: mergedHeaders,
    });
  } catch {
    throw new ApiError(
      'Không thể kết nối tới Backend (kiểm tra BE đã chạy ở cổng 5050/7265 chưa).',
      0
    );
  }

  if (res.status === 401 && !skipAuth && retryOnUnauthorized && currentSession?.refreshToken) {
    const refreshed = await performRefresh();
    if (refreshed) {
      return apiRequest<T>(path, {
        ...options,
        retryOnUnauthorized: false,
      });
    }
    setAuthSession(null);
    unauthorizedHandler?.();
  }

  if (!res.ok) {
    const { message, payload } = await parseErrorMessage(res);
    throw new ApiError(message, res.status, payload);
  }

  if (res.status === 204) {
    return undefined as T;
  }

  const text = await res.text();
  return (text ? JSON.parse(text) : null) as T;
}
