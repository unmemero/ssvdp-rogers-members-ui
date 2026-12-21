import { OFFICER_ROLES, type Role } from '../types/portal';

/**
 * Returns true when the user holds any conference officer role
 * (president, vice-president, treasurer, or secretary).
 */
export function isOfficer(roles: readonly Role[]): boolean {
  return roles.some((role) => OFFICER_ROLES.includes(role));
}

/**
 * Only the conference treasurer can create new signup sheets.
 */
export function canCreateSignupSheet(roles: readonly Role[]): boolean {
  return roles.includes('treasurer');
}

/**
 * Officers and call-intake coordinators can edit or remove
 * another member's signup or add signups on another member's behalf.
 */
export function canEditOthersSignup(roles: readonly Role[]): boolean {
  return isOfficer(roles) || roles.includes('call-intake');
}

/**
 * Any authenticated user can edit/remove their own signup;
 * officers and call-intake can edit/remove any member's signup.
 */
export function canEditSignup(
  roles: readonly Role[],
  currentUserId: string,
  signupMemberId: string,
): boolean {
  return currentUserId === signupMemberId || canEditOthersSignup(roles);
}
