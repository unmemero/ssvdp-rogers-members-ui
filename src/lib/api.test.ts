import { afterEach, describe, expect, it, vi } from 'vitest';
import {
  ApiError,
  createQuickLink,
  deleteQuickLink,
  fetchCurrentMember,
  fetchQuickLinks,
  getLocalizedQuickLinkTitle,
  isSafeQuickLinkUrl,
  requestEmailOtp,
  resolveApiBaseUrl,
  sanitizeRedirectPath,
  updateQuickLink,
  verifyEmailOtp,
} from './api';

afterEach(() => {
  vi.unstubAllGlobals();
  vi.unstubAllEnvs();
});

describe('resolveApiBaseUrl', () => {
  it('trims whitespace and trailing slashes from valid URLs', () => {
    expect(resolveApiBaseUrl('  https://api.society-svdp-rogers.org///  ', false)).toBe(
      'https://api.society-svdp-rogers.org',
    );
    expect(resolveApiBaseUrl('http://localhost:8787/', true)).toBe(
      'http://localhost:8787',
    );
  });

  it('defaults to localhost:8787 in dev when unset or blank', () => {
    expect(resolveApiBaseUrl(undefined, true)).toBe('http://localhost:8787');
    expect(resolveApiBaseUrl('   ', true)).toBe('http://localhost:8787');
  });

  it('throws in production when VITE_API_URL is missing', () => {
    expect(() => resolveApiBaseUrl(undefined, false)).toThrow(
      /VITE_API_URL is required/,
    );
  });

  it('rejects non-HTTP(S) protocols', () => {
    expect(() => resolveApiBaseUrl('javascript:alert(1)', true)).toThrow(
      /http:\/\/ or https:\/\//,
    );
    expect(() => resolveApiBaseUrl('ftp://example.com', false)).toThrow(
      /http:\/\/ or https:\/\//,
    );
  });
});

describe('sanitizeRedirectPath', () => {
  it('preserves safe relative paths with query strings', () => {
    expect(sanitizeRedirectPath('/')).toBe('/');
    expect(sanitizeRedirectPath('/schedule')).toBe('/schedule');
    expect(sanitizeRedirectPath('/schedule?tab=open')).toBe('/schedule?tab=open');
  });

  it('rejects external URLs, protocol-relative paths, and empty values', () => {
    expect(sanitizeRedirectPath('https://evil.example')).toBe('/');
    expect(sanitizeRedirectPath('//evil.example/path')).toBe('/');
    expect(sanitizeRedirectPath('schedule')).toBe('/');
    expect(sanitizeRedirectPath('')).toBe('/');
    expect(sanitizeRedirectPath(null)).toBe('/');
    expect(sanitizeRedirectPath(undefined)).toBe('/');
  });
});

describe('fetchCurrentMember', () => {
  it('returns null when API responds with 401', async () => {
    const fetchMock = vi.fn().mockResolvedValue(
      new Response(JSON.stringify({ authenticated: false }), {
        status: 401,
        headers: { 'Content-Type': 'application/json' },
      }),
    );
    vi.stubGlobal('fetch', fetchMock);
    vi.stubEnv('VITE_API_URL', 'http://localhost:8787');

    const result = await fetchCurrentMember();
    expect(result).toBeNull();
    expect(fetchMock).toHaveBeenCalledWith(
      'http://localhost:8787/api/me',
      expect.objectContaining({
        method: 'GET',
        credentials: 'include',
      }),
    );
  });

  it('returns a typed AuthUser when API responds with 200 and valid member', async () => {
    const fetchMock = vi.fn().mockResolvedValue(
      new Response(
        JSON.stringify({
          authenticated: true,
          user: {
            id: 'usr_123',
            memberId: 'mem_abc123def456',
            email: 'member@society-svdp-rogers.org',
            name: 'Maria Lopez',
            displayName: 'Maria Lopez',
            phone: null,
            image: 'https://example.com/avatar.png',
            roles: ['member', 'treasurer'],
          },
        }),
        { status: 200, headers: { 'Content-Type': 'application/json' } },
      ),
    );
    vi.stubGlobal('fetch', fetchMock);
    vi.stubEnv('VITE_API_URL', 'http://localhost:8787');

    const result = await fetchCurrentMember();
    expect(result).toEqual({
      id: 'usr_123',
      memberId: 'mem_abc123def456',
      email: 'member@society-svdp-rogers.org',
      name: 'Maria Lopez',
      displayName: 'Maria Lopez',
      phone: null,
      image: 'https://example.com/avatar.png',
      roles: ['member', 'treasurer'],
    });
  });

  it('throws ApiError on 500 response', async () => {
    const fetchMock = vi.fn().mockResolvedValue(
      new Response(JSON.stringify({ message: 'Internal error' }), {
        status: 500,
        headers: { 'Content-Type': 'application/json' },
      }),
    );
    vi.stubGlobal('fetch', fetchMock);
    vi.stubEnv('VITE_API_URL', 'http://localhost:8787');

    await expect(fetchCurrentMember()).rejects.toMatchObject({
      name: 'ApiError',
      status: 500,
    });
  });

  it('throws ApiError when member payload contains no valid roles', async () => {
    const fetchMock = vi.fn().mockResolvedValue(
      new Response(
        JSON.stringify({
          authenticated: true,
          user: {
            id: 'usr_123',
            memberId: 'mem_abc123def456',
            email: 'member@society-svdp-rogers.org',
            name: 'Maria Lopez',
            displayName: 'Maria Lopez',
            phone: null,
            image: null,
            roles: ['unknown-role'],
          },
        }),
        { status: 200, headers: { 'Content-Type': 'application/json' } },
      ),
    );
    vi.stubGlobal('fetch', fetchMock);
    vi.stubEnv('VITE_API_URL', 'http://localhost:8787');

    await expect(fetchCurrentMember()).rejects.toBeInstanceOf(ApiError);
  });
});

describe('OTP endpoints', () => {
  it('posts normalized email to send-verification-otp with credentials included', async () => {
    const fetchMock = vi.fn().mockResolvedValue(new Response('{}', { status: 200 }));
    vi.stubGlobal('fetch', fetchMock);
    vi.stubEnv('VITE_API_URL', 'http://localhost:8787');

    await requestEmailOtp('  Member@SVDP.org ');
    expect(fetchMock).toHaveBeenCalledWith(
      'http://localhost:8787/api/auth/email-otp/send-verification-otp',
      expect.objectContaining({
        method: 'POST',
        credentials: 'include',
        body: JSON.stringify({ email: 'member@svdp.org', type: 'sign-in' }),
      }),
    );
  });

  it('throws ApiError with status 429 when OTP request is rate limited', async () => {
    const fetchMock = vi.fn().mockResolvedValue(
      new Response(JSON.stringify({ message: 'Too many requests' }), {
        status: 429,
        headers: { 'Content-Type': 'application/json' },
      }),
    );
    vi.stubGlobal('fetch', fetchMock);
    vi.stubEnv('VITE_API_URL', 'http://localhost:8787');

    await expect(requestEmailOtp('member@svdp.org')).rejects.toMatchObject({
      name: 'ApiError',
      status: 429,
    });
  });

  it('posts stripped OTP and throws ApiError on 400/403', async () => {
    const fetchMock = vi
      .fn()
      .mockResolvedValueOnce(new Response('{}', { status: 200 }))
      .mockResolvedValueOnce(
        new Response(JSON.stringify({ message: 'Invalid OTP' }), { status: 400 }),
      )
      .mockResolvedValueOnce(
        new Response(JSON.stringify({ message: 'Forbidden' }), { status: 403 }),
      );
    vi.stubGlobal('fetch', fetchMock);
    vi.stubEnv('VITE_API_URL', 'http://localhost:8787');

    await verifyEmailOtp(' User@Example.ORG ', '123 456');
    expect(fetchMock).toHaveBeenCalledWith(
      'http://localhost:8787/api/auth/sign-in/email-otp',
      expect.objectContaining({
        method: 'POST',
        credentials: 'include',
        body: JSON.stringify({ email: 'user@example.org', otp: '123456' }),
      }),
    );

    await expect(verifyEmailOtp('user@example.org', '000000')).rejects.toMatchObject({
      status: 400,
    });
    await expect(verifyEmailOtp('user@example.org', '123456')).rejects.toMatchObject({
      status: 403,
    });
  });
});

describe('quick links API helpers', () => {
  const sampleLink = {
    id: 'ql_abc123def456',
    title: 'ServWare',
    titleEs: 'ServWare Gestión',
    url: 'https://servware.org',
    sortOrder: 1,
    createdAt: '2026-12-26T12:00:00.000Z',
    updatedAt: '2026-12-26T12:00:00.000Z',
  };

  it('selects Spanish title when language is Spanish and falls back to English', () => {
    expect(getLocalizedQuickLinkTitle(sampleLink, 'en')).toBe('ServWare');
    expect(getLocalizedQuickLinkTitle(sampleLink, 'es')).toBe('ServWare Gestión');
    expect(getLocalizedQuickLinkTitle(sampleLink, 'es-MX')).toBe('ServWare Gestión');
    expect(getLocalizedQuickLinkTitle({ title: 'ServWare', titleEs: null }, 'es')).toBe(
      'ServWare',
    );
    expect(getLocalizedQuickLinkTitle({ title: 'ServWare', titleEs: '   ' }, 'es')).toBe(
      'ServWare',
    );
  });

  it('validates safe quick link URLs', () => {
    expect(isSafeQuickLinkUrl('https://servware.org')).toBe(true);
    expect(isSafeQuickLinkUrl('http://localhost:5173/schedule')).toBe(true);
    expect(isSafeQuickLinkUrl('/schedule')).toBe(true);
    expect(isSafeQuickLinkUrl('javascript:alert(1)')).toBe(false);
    expect(isSafeQuickLinkUrl('data:text/html,hi')).toBe(false);
    expect(isSafeQuickLinkUrl('//evil.example')).toBe(false);
    expect(isSafeQuickLinkUrl('/\\evil')).toBe(false);
    expect(isSafeQuickLinkUrl('https://user:pass@example.com')).toBe(false);
    expect(isSafeQuickLinkUrl('https://example.com/a b')).toBe(false);
    expect(isSafeQuickLinkUrl('')).toBe(false);
  });

  it('fetches quick links and rejects unsafe URLs in payloads', async () => {
    const fetchMock = vi
      .fn()
      .mockResolvedValueOnce(
        new Response(JSON.stringify({ quickLinks: [sampleLink] }), {
          status: 200,
          headers: { 'Content-Type': 'application/json' },
        }),
      )
      .mockResolvedValueOnce(
        new Response(
          JSON.stringify({
            quickLinks: [{ ...sampleLink, url: 'javascript:alert(1)' }],
          }),
          { status: 200, headers: { 'Content-Type': 'application/json' } },
        ),
      );
    vi.stubGlobal('fetch', fetchMock);
    vi.stubEnv('VITE_API_URL', 'http://localhost:8787');

    const links = await fetchQuickLinks();
    expect(links).toEqual([sampleLink]);
    expect(fetchMock).toHaveBeenCalledWith(
      'http://localhost:8787/api/quicklinks',
      expect.objectContaining({ method: 'GET', credentials: 'include' }),
    );

    await expect(fetchQuickLinks()).rejects.toBeInstanceOf(ApiError);
  });

  it('supports create, update, and delete and parses { error } responses', async () => {
    const fetchMock = vi
      .fn()
      .mockResolvedValueOnce(
        new Response(JSON.stringify({ quickLink: sampleLink }), { status: 201 }),
      )
      .mockResolvedValueOnce(
        new Response(
          JSON.stringify({ quickLink: { ...sampleLink, title: 'Updated' } }),
          { status: 200 },
        ),
      )
      .mockResolvedValueOnce(
        new Response(JSON.stringify({ deleted: true, id: sampleLink.id }), {
          status: 200,
        }),
      )
      .mockResolvedValueOnce(
        new Response(JSON.stringify({ error: 'Forbidden' }), { status: 403 }),
      )
      .mockResolvedValueOnce(
        new Response(JSON.stringify({ error: 'Quick link not found' }), {
          status: 404,
        }),
      );
    vi.stubGlobal('fetch', fetchMock);
    vi.stubEnv('VITE_API_URL', 'http://localhost:8787');

    const created = await createQuickLink({
      title: 'ServWare',
      url: 'https://servware.org',
      sortOrder: 1,
    });
    expect(created).toEqual(sampleLink);

    const updated = await updateQuickLink(sampleLink.id, {
      title: 'Updated',
      url: 'https://servware.org',
      sortOrder: 1,
    });
    expect(updated.title).toBe('Updated');

    await deleteQuickLink(sampleLink.id);

    await expect(
      createQuickLink({ title: 'Blocked', url: '/schedule', sortOrder: 0 }),
    ).rejects.toMatchObject({
      status: 403,
      message: 'Forbidden',
    });

    await expect(deleteQuickLink(sampleLink.id)).rejects.toMatchObject({
      status: 404,
      message: 'Quick link not found',
    });
  });
});
