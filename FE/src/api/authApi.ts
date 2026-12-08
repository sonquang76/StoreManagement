import { apiRequest, setAuthSession, type AuthSession } from './client';

export async function loginApi(username: string, password: string): Promise<AuthSession> {
  const session = await apiRequest<AuthSession>('/api/v1/auth/login', {
    method: 'POST',
    skipAuth: true,
    body: JSON.stringify({
      username: username.trim(),
      password,
    }),
  });
  setAuthSession(session);
  return session;
}

export async function logoutApi(refreshToken?: string | null): Promise<void> {
  try {
    if (refreshToken) {
      await apiRequest<void>('/api/v1/auth/logout', {
        method: 'POST',
        skipAuth: true,
        body: JSON.stringify({ refreshToken }),
      });
    }
  } finally {
    setAuthSession(null);
  }
}
