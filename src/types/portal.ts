export type Role =
  | 'member'
  | 'president'
  | 'vice-president'
  | 'treasurer'
  | 'secretary'
  | 'call-intake'
  | 'portal-admin';

export const ALL_ROLES: readonly Role[] = [
  'member',
  'president',
  'vice-president',
  'treasurer',
  'secretary',
  'call-intake',
  'portal-admin',
] as const;

export const OFFICER_ROLES: readonly Role[] = [
  'president',
  'vice-president',
  'treasurer',
  'secretary',
] as const;

export interface AuthUser {
  id: string;
  memberId: string;
  email: string;
  name: string;
  displayName: string;
  phone: string | null;
  image: string | null;
  roles: Role[];
}

export interface QuickLink {
  id: string;
  title: string;
  titleEs: string | null;
  url: string;
  sortOrder: number;
  createdAt: string;
  updatedAt: string;
}

export interface SignupEntry {
  id: string;
  memberId: string;
  memberName: string;
  note: string;
  signedUpAt: string;
}

export interface ScheduleSlot {
  id: string;
  date: string;
  timeLabel: string;
  task: string;
  capacity: number;
  signups: SignupEntry[];
}

export interface SignupSheet {
  id: string;
  title: string;
  description: string;
  createdBy: string;
  slots: ScheduleSlot[];
}
