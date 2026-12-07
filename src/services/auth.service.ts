import { LoginCredentials, RegisterCredentials, AuthResponse, User } from '@/types';
import { STORAGE_KEYS, API_BASE } from '@/constants';
import { fetchWithAuth } from '@/lib/api-client';
import { useAuthStore } from '@/store/auth.store';

// ── Helpers ────────────────────────────────────────────────────────────────
function delay(ms = 600) {
  return new Promise((res) => setTimeout(res, ms));
}

function getStoredToken(): string | null {
  if (typeof window === 'undefined') return null;
  return localStorage.getItem(STORAGE_KEYS.AUTH_TOKEN);
}

function nameFromEmail(email: string): { firstName: string; lastName: string } {
  const local = email.split('@')[0] || 'User';
  const parts = local.split(/[._-]/);
  const firstName = parts[0]
    ? parts[0].charAt(0).toUpperCase() + parts[0].slice(1)
    : 'User';
  const lastName = parts[1]
    ? parts[1].charAt(0).toUpperCase() + parts[1].slice(1)
    : 'Couture';
  return { firstName, lastName };
}

function buildUser(emailOrPhone: string, extra?: Partial<User>): User {
  const isEmail = emailOrPhone.includes('@');
  const email = isEmail ? emailOrPhone : `${emailOrPhone}@fciseller.com`;
  const phone = isEmail ? '' : emailOrPhone;
  const { firstName, lastName } = nameFromEmail(email);
  return {
    id: 'usr_' + Math.random().toString(36).slice(2, 10),
    email,
    firstName,
    lastName,
    phone,
    avatar: null,
    createdAt: new Date().toISOString(),
    ...extra,
  } as unknown as User;
}

function buildAuthResponse(user: User): AuthResponse {
  const token = 'mock_token_' + Math.random().toString(36).slice(2, 20);
  if (typeof window !== 'undefined') {
    localStorage.setItem(STORAGE_KEYS.AUTH_TOKEN, token);
  }
  return { user, token } as unknown as AuthResponse;
}

// ── Real Auth Service (connects to backend /api/auth/*) ──────────────────────
export const authService = {
  async login(credentials: LoginCredentials): Promise<AuthResponse> {
    try {
      const res = await fetch(`${API_BASE}/api/auth/login`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          email: credentials.email,
          password: credentials.password,
        }),
      });
      const json = await res.json();
      if (!res.ok) {
        throw new Error(json.message || 'Invalid email or password.');
      }
      const data = json.data ?? json;
      const token = data.accessToken || data.token;
      const refreshToken = data.refreshToken;
      const user = data.user;

      if (typeof window !== 'undefined') {
        if (token) localStorage.setItem(STORAGE_KEYS.AUTH_TOKEN, token);
        if (refreshToken) localStorage.setItem(STORAGE_KEYS.REFRESH_TOKEN, refreshToken);
      }
      return { user, token } as unknown as AuthResponse;
    } catch (e: any) {
      throw { response: { data: { message: e.message || 'Invalid email or password.' } } };
    }
  },

  async register(credentials: RegisterCredentials): Promise<AuthResponse> {
    try {
      const res = await fetch(`${API_BASE}/api/auth/register`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          email: credentials.email,
          password: credentials.password,
          firstName: (credentials as any).firstName || (credentials as any).name || nameFromEmail(credentials.email).firstName,
          lastName: (credentials as any).lastName || nameFromEmail(credentials.email).lastName,
          phone: (credentials as any).phone || '',
        }),
      });
      const json = await res.json();
      if (!res.ok) {
        throw new Error(json.message || 'Registration failed.');
      }
      const data = json.data ?? json;
      const token = data.accessToken || data.token;
      const refreshToken = data.refreshToken;
      const user = data.user;

      if (typeof window !== 'undefined') {
        if (token) localStorage.setItem(STORAGE_KEYS.AUTH_TOKEN, token);
        if (refreshToken) localStorage.setItem(STORAGE_KEYS.REFRESH_TOKEN, refreshToken);
      }
      return { user, token } as unknown as AuthResponse;
    } catch (e: any) {
      throw { response: { data: { message: e.message || 'Registration failed.' } } };
    }
  },

  async logout(): Promise<void> {
    if (typeof window !== 'undefined') {
      const token = localStorage.getItem(STORAGE_KEYS.AUTH_TOKEN) || localStorage.getItem('auth_token');
      const refreshToken = localStorage.getItem(STORAGE_KEYS.REFRESH_TOKEN) || localStorage.getItem('refresh_token');
      if (token || refreshToken) {
        fetch(`${API_BASE}/api/auth/logout`, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            ...(token ? { Authorization: `Bearer ${token}` } : {}),
          },
          body: JSON.stringify({ refreshToken: refreshToken || '' }),
        }).catch(() => {});
      }
      localStorage.removeItem(STORAGE_KEYS.AUTH_TOKEN);
      localStorage.removeItem(STORAGE_KEYS.REFRESH_TOKEN);
      localStorage.removeItem(STORAGE_KEYS.USER_DATA);
      localStorage.removeItem('auth_token');
      localStorage.removeItem('refresh_token');
      localStorage.removeItem('user_data');
    }
  },

  async refreshToken(refreshToken: string): Promise<AuthResponse> {
    try {
      const res = await fetch(`${API_BASE}/api/auth/refresh`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ refreshToken }),
      });
      const json = await res.json();
      if (!res.ok) throw new Error(json.message || 'Session expired.');
      const data = json.data ?? json;
      const token = data.accessToken || data.token;
      if (typeof window !== 'undefined' && token) {
        localStorage.setItem(STORAGE_KEYS.AUTH_TOKEN, token);
      }
      return { user: data.user, token } as unknown as AuthResponse;
    } catch (e: any) {
      throw { response: { data: { message: e.message || 'Session expired.' } } };
    }
  },

  async forgotPassword(email: string): Promise<void> {
    await delay(600);
    if (!email) throw { response: { data: { message: 'Email is required.' } } };
    // Mock: just resolves
  },

  async resetPassword(_token: string, _password: string): Promise<void> {
    await delay(600);
  },

  async verifyOtp(_email: string, _otp: string): Promise<AuthResponse> {
    await delay(600);
    throw { response: { data: { message: 'OTP feature not available in demo.' } } };
  },

  async getProfile(): Promise<User> {
    await delay(300);
    const stored = typeof window !== 'undefined'
      ? localStorage.getItem(STORAGE_KEYS.USER_DATA)
      : null;
    if (stored) {
      try {
        const parsed = JSON.parse(stored);
        if (parsed?.state?.user) return parsed.state.user;
      } catch {/* ignore */}
    }
    throw { response: { data: { message: 'Not authenticated.' } } };
  },

  async updateProfile(data: Partial<User>): Promise<User> {
    try {
      const res = await fetchWithAuth(`${API_BASE}/api/v1/web/users/me`, {
        method: 'PATCH',
        body: JSON.stringify({
          firstName: data.firstName,
          lastName: data.lastName,
          phone: data.phone,
          avatarUrl: data.avatar || (data as any).avatarUrl,
        }),
      });
      if (res.ok) {
        const json = await res.json();
        const updated = json?.data ?? json;
        const stored = typeof window !== 'undefined'
          ? localStorage.getItem(STORAGE_KEYS.USER_DATA)
          : null;
        let user: User = buildUser('user@fciseller.com');
        if (stored) {
          try {
            const parsed = JSON.parse(stored);
            if (parsed?.state?.user) user = parsed.state.user;
          } catch {/* ignore */}
        }
        return {
          ...user,
          ...updated,
          firstName: updated.firstName ?? data.firstName ?? user.firstName,
          lastName: updated.lastName ?? data.lastName ?? user.lastName,
          phone: updated.phone ?? data.phone ?? user.phone,
        };
      }
    } catch (e) {
      console.warn('Backend profile update failed, falling back to local update:', e);
    }

    const stored = typeof window !== 'undefined'
      ? localStorage.getItem(STORAGE_KEYS.USER_DATA)
      : null;
    let user: User = buildUser('user@fciseller.com');
    if (stored) {
      try {
        const parsed = JSON.parse(stored);
        if (parsed?.state?.user) user = parsed.state.user;
      } catch {/* ignore */}
    }
    return { ...user, ...data };
  },

  /**
   * Upload a profile avatar image to the real backend.
   * Uses PATCH /api/users/me with multipart/form-data.
   * Returns the updated user object with the new avatarUrl.
   */
  async uploadAvatar(file: File): Promise<User> {
    const allowedTypes = new Set(['image/jpeg', 'image/jpg', 'image/png', 'image/webp']);
    if (file.type && !allowedTypes.has(file.type.toLowerCase())) {
      throw { response: { data: { message: 'Only JPG, PNG, and WebP images are supported.' } } };
    }
    if (file.size > 10 * 1024 * 1024) {
      throw { response: { data: { message: 'Profile image must be 10MB or smaller.' } } };
    }

    const formData = new FormData();
    formData.append('avatar', file);

    const res = await fetchWithAuth(`${API_BASE}/api/v1/web/users/me`, {
      method: 'PATCH',
      body: formData,
    });

    const contentType = res.headers.get('content-type') || '';
    if (!res.ok) {
      let message = `Avatar upload failed (${res.status})`;
      if (contentType.includes('application/json')) {
        const err = await res.json().catch(() => ({}));
        if (err?.message) message = err.message;
      } else {
        const text = await res.text().catch(() => '');
        if (text && text.trim().length > 0 && text.trim().length < 200) {
          message = text.trim();
        }
      }
      throw { response: { data: { message } } };
    }

    if (!contentType.includes('application/json')) {
      throw { response: { data: { message: 'Unexpected non-JSON response from upload server.' } } };
    }

    const json = await res.json();
    const updated = json?.data ?? json;

    const currentStoreUser = useAuthStore.getState().user;
    let user: User = currentStoreUser ?? buildUser('');
    if (!currentStoreUser && typeof window !== 'undefined') {
      const stored = localStorage.getItem(STORAGE_KEYS.USER_DATA);
      if (stored) {
        try {
          const parsed = JSON.parse(stored);
          if (parsed?.state?.user) user = parsed.state.user;
        } catch {
          // ignore
        }
      }
    }

    const nextAvatar = updated.avatarUrl ?? updated.avatar ?? user.avatar;
    return {
      ...user,
      ...(updated.firstName ? { firstName: updated.firstName } : {}),
      ...(updated.lastName ? { lastName: updated.lastName } : {}),
      ...(updated.email ? { email: updated.email } : {}),
      avatar: nextAvatar,
    };
  },

  async changePassword(_currentPassword: string, _newPassword: string): Promise<void> {
    await delay(500);
    // Mock: always succeeds
  },
};

