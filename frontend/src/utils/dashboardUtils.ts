export const AVATAR_COLORS = [
  '#f97316', '#3b82f6', '#f59e0b', '#22c55e',
  '#a855f7', '#ec4899', '#14b8a6', '#ef4444',
];

export function avatarColor(name: string): string {
  const hash = name.split('').reduce((acc, c) => acc + c.charCodeAt(0), 0);
  return AVATAR_COLORS[hash % AVATAR_COLORS.length];
}

export function initials(name: string): string {
  return name.split(' ').map(n => n[0]).join('').toUpperCase().slice(0, 2);
}

export const MIX_COLORS = {
  Paid:    '#10b981',
  Pending: '#94a3b8',
  Overdue: '#f59e0b',
} as const;
