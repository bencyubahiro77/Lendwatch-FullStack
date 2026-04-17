const AVATAR_COLORS = [
  { bg: "#FCEBEB", text: "#A32D2D" },
  { bg: "#EEEDFE", text: "#3C3489" },
  { bg: "#EAF3DE", text: "#3B6D11" },
  { bg: "#FAEEDA", text: "#854F0B" },
  { bg: "#FAECE7", text: "#993C1D" },
  { bg: "#E1F5EE", text: "#0F6E56" },
];

export function avatarColor(name: string): { bg: string; text: string } {
  let hash = 0;
  for (let i = 0; i < name.length; i++) hash = name.charCodeAt(i) + ((hash << 5) - hash);
  return AVATAR_COLORS[Math.abs(hash) % AVATAR_COLORS.length];
}

export function formatCurrency(value: number): string {
  if (value >= 1_000_000) return `RWF ${(value / 1_000_000).toFixed(1)}M`;
  return `RWF ${Math.round(value).toLocaleString()}`;
}

export function formatDueDate(iso: string): string {
  return new Date(iso).toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
  });
}

export function getDueDaysDiff(iso: string): number {
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const due = new Date(iso);
  due.setHours(0, 0, 0, 0);
  return Math.round((due.getTime() - today.getTime()) / (1000 * 60 * 60 * 24));
}

export const STATUS_CONFIG = {
  pending: { label: "Pending", bg: "rgba(19,97,189,0.10)", text: "#1361BD", dot: "#378ADD" },
  overdue: { label: "Overdue", bg: "rgba(220,38,38,0.10)", text: "#A32D2D", dot: "#E24B4A" },
  paid:    { label: "Paid",    bg: "rgba(59,109,17,0.10)",  text: "#3B6D11", dot: "#97C459" },
};

export const PROGRESS_COLORS = {
  pending: "#378ADD",
  overdue: "#E24B4A",
  paid:    "#639922",
};