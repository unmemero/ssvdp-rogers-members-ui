import { ALL_ROLES, type AuthUser, type Role } from '../types/portal';

const DEFAULT_DEV_API_URL = 'http://localhost:8787';
const HTTP_URL_PATTERN = /^https?:\/\//i;

export class ApiError extends Error {
  readonly status: number;
  readonly code?: string;

  constructor(status: number, message: string, code?: string) {
    super(message);
    this.name = 'ApiError';
    this.status = status;
    this.code = code;
  }
}

export function resolveApiBaseUrl(rawUrl: string | undefined, isDev: boolean): string {
  const trimmed = rawUrl?.trim().replace(/\/+$/, '') ?? '';
  if (!trimmed) {
    if (isDev) {
      return DEFAULT_DEV_API_URL;
    }
    throw new Error('VITE_API_URL is required in production builds.');
  }

  if (!HTTP_URL_PATTERN.test(trimmed)) {
    throw new Error('VITE_API_URL must start with http:// or https://.');
  }

  return trimmed;
}

export function getApiBaseUrl(): string {
  return resolveApiBaseUrl(import.meta.env.VITE_API_URL, import.meta.env.DEV);
}

export function sanitizeRedirectPath(path: string | null | undefined): string {
  if (!path || !path.startsWith('/') || path.startsWith('//')) {
    return '/';
  }
  return path;
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

function parseRoles(rawRoles: unknown): Role[] {
  if (!Array.isArray(rawRoles)) {
    throw new ApiError(502, 'Invalid member roles payload.');
  }

  const validSet = new Set<string>(ALL_ROLES);
  const roles = new Set<Role>();

  for (const item of rawRoles) {
    if (typeof item === 'string' && validSet.has(item)) {
      roles.add(item as Role);
    }
  }

  if (roles.size === 0) {
    throw new ApiError(502, 'Member response contained no valid roles.');
  }

  return [...roles];
}

function parseAuthUser(payload: unknown): AuthUser {
  if (!isRecord(payload) || payload.authenticated !== true || !isRecord(payload.user)) {
    throw new ApiError(502, 'Invalid /api/me response payload.');
  }

  const { user } = payload;
  if (
    typeof user.id !== 'string' ||
    typeof user.memberId !== 'string' ||
    typeof user.email !== 'string' ||
    typeof user.name !== 'string' ||
    typeof user.displayName !== 'string'
  ) {
    throw new ApiError(502, 'Incomplete member profile in /api/me response.');
  }

  return {
    id: user.id,
    memberId: user.memberId,
    email: user.email,
    name: user.name,
    displayName: user.displayName,
    phone: typeof user.phone === 'string' ? user.phone : null,
    image: typeof user.image === 'string' ? user.image : null,
    roles: parseRoles(user.roles),
  };
}

async function readJsonSafe(response: Response): Promise<unknown> {
  try {
    return await response.json();
  } catch {
    return null;
  }
}

async function toApiError(response: Response, fallbackMessage: string): Promise<ApiError> {
  const body = await readJsonSafe(response);
  if (isRecord(body)) {
    const message = typeof body.message === 'string' && body.message.trim()
      ? body.message
      : fallbackMessage;
    const code = typeof body.code === 'string' ? body.code : undefined;
    return new ApiError(response.status, message, code);
  }
  return new ApiError(response.status, fallbackMessage);
}

export async function fetchCurrentMember(signal?: AbortSignal): Promise<AuthUser | null> {
  const apiBase = getApiBaseUrl();
  const response = await fetch(`${apiBase}/api/me`, {
    method: 'GET',
    credentials: 'include',
    headers: {
      Accept: 'application/json',
    },
    signal,
  });

  if (response.status === 401) {
    return null;
  }

  if (!response.ok) {
    throw await toApiError(response, 'Failed to check member session.');
  }

  const body = await readJsonSafe(response);
  return parseAuthUser(body);
}

export async function startGoogleSignIn(redirectPath = '/'): Promise<void> {
  const apiBase = getApiBaseUrl();
  const safePath = sanitizeRedirectPath(redirectPath);
  const callbackURL = `${window.location.origin}${safePath}`;
  const errorCallbackURL = `${window.location.origin}/login`;

  const response = await fetch(`${apiBase}/api/auth/sign-in/social`, {
    method: 'POST',
    credentials: 'include',
    headers: {
      'Content-Type': 'application/json',
      Accept: 'application/json',
    },
    body: JSON.stringify({
      provider: 'google',
      callbackURL,
      errorCallbackURL,
    }),
  });

  if (!response.ok) {
    throw await toApiError(response, 'Could not start Google sign-in.');
  }

  const body = await readJsonSafe(response);
  const redirectUrl = isRecord(body) && typeof body.url === 'string' ? body.url : null;
  if (!redirectUrl || !HTTP_URL_PATTERN.test(redirectUrl)) {
    throw new ApiError(502, 'Invalid Google sign-in redirect URL.');
  }

  window.location.assign(redirectUrl);
}

export async function requestEmailOtp(email: string): Promise<void> {
  const apiBase = getApiBaseUrl();
  const response = await fetch(`${apiBase}/api/auth/email-otp/send-verification-otp`, {
    method: 'POST',
    credentials: 'include',
    headers: {
      'Content-Type': 'application/json',
      Accept: 'application/json',
    },
    body: JSON.stringify({
      email: email.trim().toLowerCase(),
      type: 'sign-in',
    }),
  });

  if (!response.ok) {
    throw await toApiError(response, 'Could not send verification code.');
  }
}

export async function verifyEmailOtp(email: string, otp: string): Promise<void> {
  const apiBase = getApiBaseUrl();
  const response = await fetch(`${apiBase}/api/auth/sign-in/email-otp`, {
    method: 'POST',
    credentials: 'include',
    headers: {
      'Content-Type': 'application/json',
      Accept: 'application/json',
    },
    body: JSON.stringify({
      email: email.trim().toLowerCase(),
      otp: otp.replace(/\s+/g, ''),
    }),
  });

  if (!response.ok) {
    throw await toApiError(response, 'Could not verify sign-in code.');
  }
}

export async function signOutRequest(): Promise<void> {
  const apiBase = getApiBaseUrl();
  const response = await fetch(`${apiBase}/api/auth/sign-out`, {
    method: 'POST',
    credentials: 'include',
    headers: {
      'Content-Type': 'application/json',
      Accept: 'application/json',
    },
    body: '{}',
  });

  if (!response.ok) {
    throw await toApiError(response, 'Could not sign out.');
  }
}
