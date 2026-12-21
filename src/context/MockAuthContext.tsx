import {
  createContext,
  useCallback,
  useContext,
  useMemo,
  useState,
  type ReactNode,
} from 'react';
import { MOCK_USERS } from '../data/mockSchedule';
import type { MockUser, Role } from '../types/portal';

interface MockAuthContextValue {
  currentUser: MockUser;
  activeRoles: Role[];
  availableUsers: readonly MockUser[];
  selectUser: (userId: string) => void;
  toggleRole: (role: Role) => void;
  setSingleRole: (role: Role) => void;
}

const MockAuthContext = createContext<MockAuthContextValue | null>(null);

export function MockAuthProvider({ children }: { children: ReactNode }) {
  const [selectedUserId, setSelectedUserId] = useState<string>(MOCK_USERS[0].id);
  const [activeRoles, setActiveRoles] = useState<Role[]>(['member']);

  const selectUser = useCallback((userId: string) => {
    setSelectedUserId(userId);
  }, []);

  const toggleRole = useCallback((role: Role) => {
    setActiveRoles((prev) => {
      if (prev.includes(role)) {
        const next = prev.filter((r) => r !== role);
        return next.length > 0 ? next : ['member'];
      }
      return [...prev, role];
    });
  }, []);

  const setSingleRole = useCallback((role: Role) => {
    setActiveRoles([role]);
  }, []);

  const currentUser = useMemo<MockUser>(() => {
    const base = MOCK_USERS.find((u) => u.id === selectedUserId) ?? MOCK_USERS[0];
    return {
      ...base,
      roles: activeRoles,
    };
  }, [selectedUserId, activeRoles]);

  const value = useMemo<MockAuthContextValue>(
    () => ({
      currentUser,
      activeRoles,
      availableUsers: MOCK_USERS,
      selectUser,
      toggleRole,
      setSingleRole,
    }),
    [currentUser, activeRoles, selectUser, toggleRole, setSingleRole],
  );

  return <MockAuthContext.Provider value={value}>{children}</MockAuthContext.Provider>;
}

export function useMockAuth(): MockAuthContextValue {
  const context = useContext(MockAuthContext);
  if (!context) {
    throw new Error('useMockAuth must be used within MockAuthProvider');
  }
  return context;
}
