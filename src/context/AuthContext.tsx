import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from 'react';
import {
  fetchCurrentMember,
  requestEmailOtp as requestEmailOtpApi,
  signOutRequest,
  startGoogleSignIn as startGoogleSignInApi,
  verifyEmailOtp as verifyEmailOtpApi,
} from '../lib/api';
import type { AuthUser } from '../types/portal';

export type AuthStatus = 'loading' | 'authenticated' | 'unauthenticated' | 'error';

interface AuthContextValue {
  status: AuthStatus;
  user: AuthUser | null;
  refreshSession: () => Promise<AuthUser | null>;
  signOut: () => Promise<void>;
  startGoogleSignIn: (redirectPath?: string) => Promise<void>;
  requestEmailOtp: (email: string) => Promise<void>;
  verifyEmailOtp: (email: string, otp: string) => Promise<AuthUser | null>;
}

const AuthContext = createContext<AuthContextValue | null>(null);

function isAbortError(error: unknown): boolean {
  return error instanceof DOMException && error.name === 'AbortError';
}

export function AuthProvider({ children }: { children: ReactNode }) {
  const [status, setStatus] = useState<AuthStatus>('loading');
  const [user, setUser] = useState<AuthUser | null>(null);

  const loadSession = useCallback(async (signal?: AbortSignal): Promise<AuthUser | null> => {
    try {
      const member = await fetchCurrentMember(signal);
      if (signal?.aborted) {
        return null;
      }

      if (member) {
        setUser(member);
        setStatus('authenticated');
        return member;
      }

      setUser(null);
      setStatus('unauthenticated');
      return null;
    } catch (error) {
      if (isAbortError(error) || signal?.aborted) {
        return null;
      }

      setUser(null);
      setStatus('error');
      return null;
    }
  }, []);

  useEffect(() => {
    const controller = new AbortController();
    void loadSession(controller.signal);
    return () => controller.abort();
  }, [loadSession]);

  const refreshSession = useCallback(async (): Promise<AuthUser | null> => {
    setStatus('loading');
    return loadSession();
  }, [loadSession]);

  const signOut = useCallback(async (): Promise<void> => {
    await signOutRequest();
    setUser(null);
    setStatus('unauthenticated');
  }, []);

  const startGoogleSignIn = useCallback(async (redirectPath = '/'): Promise<void> => {
    await startGoogleSignInApi(redirectPath);
  }, []);

  const requestEmailOtp = useCallback(async (email: string): Promise<void> => {
    await requestEmailOtpApi(email);
  }, []);

  const verifyEmailOtp = useCallback(
    async (email: string, otp: string): Promise<AuthUser | null> => {
      await verifyEmailOtpApi(email, otp);
      const member = await fetchCurrentMember();
      if (member) {
        setUser(member);
        setStatus('authenticated');
        return member;
      }
      setUser(null);
      setStatus('unauthenticated');
      return null;
    },
    [],
  );

  const value = useMemo<AuthContextValue>(
    () => ({
      status,
      user,
      refreshSession,
      signOut,
      startGoogleSignIn,
      requestEmailOtp,
      verifyEmailOtp,
    }),
    [
      status,
      user,
      refreshSession,
      signOut,
      startGoogleSignIn,
      requestEmailOtp,
      verifyEmailOtp,
    ],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth(): AuthContextValue {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within AuthProvider');
  }
  return context;
}

export function useAuthenticatedUser(): AuthUser {
  const { user } = useAuth();
  if (!user) {
    throw new Error('useAuthenticatedUser must be used within RequireAuth');
  }
  return user;
}
