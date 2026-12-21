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

export const ROLE_LABELS: Record<Role, string> = {
  member: 'Member',
  president: 'President',
  'vice-president': 'Vice President',
  treasurer: 'Treasurer',
  secretary: 'Secretary',
  'call-intake': 'Call Intake',
  'portal-admin': 'Portal Admin',
};

export interface MockUser {
  id: string;
  name: string;
  email: string;
  roles: Role[];
}

export interface QuickLink {
  title: string;
  url: string;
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
