import { describe, expect, it } from 'vitest';
import {
  canCreateSignupSheet,
  canEditOthersSignup,
  canEditSignup,
  canManageQuickLinks,
  getHighestRole,
  isOfficer,
  ROLE_PRIORITY,
} from './permissions';
import { ALL_ROLES, OFFICER_ROLES, type Role } from '../types/portal';

describe('Schedule RBAC permissions', () => {
  it('identifies officers accurately across all 7 roles', () => {
    for (const role of ALL_ROLES) {
      expect(isOfficer([role])).toBe(OFFICER_ROLES.includes(role));
    }
  });

  it('allows only treasurer to create signup sheets', () => {
    for (const role of ALL_ROLES) {
      expect(canCreateSignupSheet([role])).toBe(role === 'treasurer');
    }

    expect(canCreateSignupSheet(['member', 'president', 'portal-admin'])).toBe(false);
    expect(canCreateSignupSheet(['member', 'treasurer'])).toBe(true);
  });

  it('allows only portal-admin to manage quick links', () => {
    for (const role of ALL_ROLES) {
      expect(canManageQuickLinks([role])).toBe(role === 'portal-admin');
    }

    expect(canManageQuickLinks(['member', 'president', 'treasurer'])).toBe(false);
    expect(canManageQuickLinks(['member', 'portal-admin'])).toBe(true);
  });

  it('allows officers and call-intake to edit others signups', () => {
    const allowedRoles: Role[] = [
      'president',
      'vice-president',
      'treasurer',
      'secretary',
      'call-intake',
    ];
    const deniedRoles: Role[] = ['member', 'portal-admin'];

    for (const role of allowedRoles) {
      expect(canEditOthersSignup([role])).toBe(true);
    }

    for (const role of deniedRoles) {
      expect(canEditOthersSignup([role])).toBe(false);
    }
  });

  it('allows any role to edit their own signup, and restricts others by role', () => {
    for (const role of ALL_ROLES) {
      expect(canEditSignup([role], 'user-1', 'user-1')).toBe(true);
    }

    expect(canEditSignup(['member'], 'user-1', 'user-2')).toBe(false);
    expect(canEditSignup(['portal-admin'], 'user-1', 'user-2')).toBe(false);
    expect(canEditSignup(['call-intake'], 'user-1', 'user-2')).toBe(true);
    expect(canEditSignup(['president'], 'user-1', 'user-2')).toBe(true);
    expect(canEditSignup(['vice-president'], 'user-1', 'user-2')).toBe(true);
    expect(canEditSignup(['treasurer'], 'user-1', 'user-2')).toBe(true);
    expect(canEditSignup(['secretary'], 'user-1', 'user-2')).toBe(true);
    expect(canEditSignup(['member', 'call-intake'], 'user-1', 'user-2')).toBe(true);
  });

  it('orders all roles in ROLE_PRIORITY and selects the highest-ranking role', () => {
    expect([...ROLE_PRIORITY].sort()).toEqual([...ALL_ROLES].sort());

    for (let i = 0; i < ROLE_PRIORITY.length - 1; i++) {
      const higher = ROLE_PRIORITY[i];
      const lower = ROLE_PRIORITY[i + 1];
      expect(getHighestRole([lower, higher])).toBe(higher);
      expect(getHighestRole([higher, lower])).toBe(higher);
    }

    for (const role of ALL_ROLES) {
      expect(getHighestRole([role])).toBe(role);
    }

    expect(getHighestRole(['member', 'secretary', 'president'])).toBe('president');
    expect(getHighestRole(['member', 'treasurer', 'portal-admin'])).toBe('portal-admin');
    expect(getHighestRole([])).toBe('member');
  });
});
