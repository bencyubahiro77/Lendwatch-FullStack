/* eslint-disable react-refresh/only-export-components */
import React from 'react';
import {
  User, Layers, Bell, ShieldCheck, DollarSign, Zap,
} from 'lucide-react';

// ── Types ─────────────────────────────────────────────────────────────────────

export type Section =
  | 'profile' | 'workspace' | 'notifications'
  | 'security' | 'billing'  | 'integrations';

export type NotificationPrefKey =
  | 'email' | 'sms' | 'push'
  | 'overdue_alerts' | 'weekly_summary' | 'ai_insights';

export interface Integration {
  name: string;
  desc: string;
  color: string;
  iconColor: string;
  connected: boolean;
}

// ── Static data ───────────────────────────────────────────────────────────────

export const SETTING_NAV: { id: Section; label: string; icon: React.ElementType }[] = [
  { id: 'profile',       label: 'Profile',       icon: User        },
  { id: 'workspace',     label: 'Workspace',      icon: Layers      },
  { id: 'notifications', label: 'Notifications',  icon: Bell        },
  { id: 'security',      label: 'Security',       icon: ShieldCheck },
  { id: 'billing',       label: 'Billing',        icon: DollarSign  },
  { id: 'integrations',  label: 'Integrations',   icon: Zap         },
];

export interface WorkspaceField {
  label: string;
  value: string | null;
  hint?: string;
}

export const WORKSPACE_FIELDS: WorkspaceField[] = [
  { label: 'Workspace name',        value: 'Kigali Desk'          },
  { label: 'Currency',              value: 'Rwandan Franc (RWF)',  hint: 'Only supported currency' },
  { label: 'Default interest rate', value: null                    }, // TODO: fetch from workspace API
  { label: 'Default loan term',     value: null                    }, // TODO: fetch from workspace API
  { label: 'Grace period',          value: null                    }, // TODO: fetch from workspace API
];

export const NOTIFICATION_ROWS: { key: NotificationPrefKey; label: string; disabled?: boolean }[] = [
  { key: 'email',          label: 'Email'              },
  { key: 'sms',            label: 'SMS'                },
  { key: 'push',           label: 'Push (mobile app)', disabled: true }, // TODO: mobile app push not yet built
  { key: 'overdue_alerts', label: 'Overdue alerts'     },
  { key: 'weekly_summary', label: 'Weekly summary'     },
  { key: 'ai_insights',    label: 'AI insights'        },
];

export const DEFAULT_NOTIFICATION_PREFS: Record<NotificationPrefKey, boolean> = {
  email:          true,
  sms:            true,
  push:           false,
  overdue_alerts: true,
  weekly_summary: true,
  ai_insights:    true,
};

export const INTEGRATIONS: Integration[] = [
  {
    name: 'MTN Mobile Money', desc: 'Collect repayments via MoMo push.',
    color: 'bg-yellow-100 dark:bg-yellow-900/20', iconColor: 'text-yellow-600',
    connected: false,
  },
  {
    name: 'Airtel Money', desc: 'Alternative payment rail.',
    color: 'bg-red-100 dark:bg-red-900/20', iconColor: 'text-red-500',
    connected: false,
  },
  {
    name: 'Slack', desc: 'Post daily digests to a channel.',
    color: 'bg-purple-100 dark:bg-purple-900/20', iconColor: 'text-purple-600',
    connected: false,
  },
  {
    name: 'Google Sheets', desc: 'Sync loan exports automatically.',
    color: 'bg-emerald-100 dark:bg-emerald-900/20', iconColor: 'text-emerald-600',
    connected: false,
  },
];

// ── Shared UI primitives ──────────────────────────────────────────────────────

export function Card({ children }: { children: React.ReactNode }) {
  return (
    <div className="bg-white dark:bg-[#1a1d27] border border-gray-200/80 dark:border-white/[0.07] rounded-2xl shadow-sm overflow-hidden">
      {children}
    </div>
  );
}

export function CardHead({
  title, subtitle, action,
}: { title: string; subtitle?: string; action?: React.ReactNode }) {
  return (
    <div className="px-6 py-5 flex items-center justify-between border-b border-gray-100 dark:border-white/[0.06]">
      <div>
        <h3 className="text-[15px] font-semibold text-gray-900 dark:text-white leading-tight">{title}</h3>
        {subtitle && <p className="text-[12px] text-gray-400 dark:text-gray-500 mt-0.5">{subtitle}</p>}
      </div>
      {action}
    </div>
  );
}

export function FieldRow({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div className="flex items-center px-6 py-4 border-b border-gray-50 dark:border-white/[0.04] last:border-b-0">
      <p className="w-[100px] md:w-[160px] shrink-0 text-[13px] text-gray-400 dark:text-gray-500">{label}</p>
      <div className="flex-1 min-w-0 text-[13px] font-medium text-gray-900 dark:text-white">{children}</div>
    </div>
  );
}

export function Btn({
  children, onClick, disabled, variant = 'outline', className = '', title,
}: {
  children: React.ReactNode;
  onClick?: () => void;
  disabled?: boolean;
  variant?: 'outline' | 'primary' | 'danger';
  className?: string;
  title?: string;
}) {
  const base = 'inline-flex items-center gap-1.5 px-3.5 py-1.5 text-[12px] font-semibold rounded-lg transition-colors';
  const styles = {
    outline: 'border border-gray-200 dark:border-white/[0.1] text-gray-700 dark:text-gray-200 hover:bg-gray-50 dark:hover:bg-white/[0.05]',
    primary: 'bg-blue-600 hover:bg-blue-700 text-white',
    danger:  'text-red-600 dark:text-red-400 hover:bg-red-50 dark:hover:bg-red-950/20',
  };
  return (
    <button
      onClick={onClick}
      disabled={disabled}
      title={title}
      className={`${base} ${styles[variant]} ${disabled ? 'opacity-40 cursor-not-allowed pointer-events-none' : ''} ${className}`}
    >
      {children}
    </button>
  );
}

export function Toggle({
  enabled, onChange, disabled,
}: { enabled: boolean; onChange: () => void; disabled?: boolean }) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={enabled}
      onClick={onChange}
      disabled={disabled}
      className={`relative inline-flex h-6 w-11 shrink-0 rounded-full border-2 border-transparent transition-colors duration-200 ease-in-out focus:outline-none ${
        enabled ? 'bg-blue-600' : 'bg-gray-200 dark:bg-white/[0.12]'
      } ${disabled ? 'opacity-40 cursor-not-allowed pointer-events-none' : 'cursor-pointer'}`}
    >
      <span
        className={`pointer-events-none inline-block h-5 w-5 rounded-full bg-white shadow ring-0 transition-transform duration-200 ease-in-out ${
          enabled ? 'translate-x-5' : 'translate-x-0'
        }`}
      />
    </button>
  );
}
