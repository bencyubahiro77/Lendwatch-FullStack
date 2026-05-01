import type { User } from '@/types';

export const USER_ROLES = ['All', 'Admin', 'User'] as const;
export type UserRole = typeof USER_ROLES[number];

export const ROLE_BADGE: Record<string, string> = {
  Admin: 'bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-400',
  User:  'bg-gray-100 text-gray-600 dark:bg-white/[0.08] dark:text-gray-400',
};

export const ROLE_DOT: Record<string, string> = {
  Admin: 'bg-blue-500',
  User:  'bg-gray-400',
};

export function isUserActive(u: User): boolean {
  return (u as User & { is_active?: boolean }).is_active !== false;
}

export function formatJoinedDate(dateStr?: string): string {
  if (!dateStr) return '—';
  return new Date(dateStr).toLocaleDateString(undefined, {
    month: 'short', day: 'numeric', year: 'numeric',
  });
}
