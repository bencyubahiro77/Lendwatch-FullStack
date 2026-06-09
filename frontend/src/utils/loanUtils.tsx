/* eslint-disable react-refresh/only-export-components */
import type { Loan } from '@/types';
import type { ExportColumn } from '@/utils/exportUtils';
import { avatarColor, initials } from '@/utils/dashboardUtils';
import {
  ChevronUp, ChevronDown, ChevronRight,
  Send, CheckCircle2, Pencil, Trash2,
} from 'lucide-react';

// ── Types & static data ───────────────────────────────────────────────────────

export type LoanStatusKey = 'all' | 'pending' | 'overdue' | 'paid';

export const LOAN_STATUS_FILTERS: { key: LoanStatusKey; label: string }[] = [
  { key: 'all',     label: 'All'     },
  { key: 'overdue', label: 'Overdue' },
  { key: 'pending', label: 'Pending' },
  { key: 'paid',    label: 'Paid'    },
];

export const LOAN_STATUS_DOT: Record<string, string> = {
  overdue: 'bg-[#B42318]',
  pending: 'bg-[#B7791F]',
  paid:    'bg-[#0F8F6A]',
};

export const LOAN_STATUS_TEXT: Record<string, string> = {
  overdue: 'text-[#B42318] dark:text-[#F87171]',
  pending: 'text-[#B7791F] dark:text-[#F59E0B]',
  paid:    'text-[#0F8F6A] dark:text-[#34D399]',
};

export const LOAN_STATUS_BG: Record<string, string> = {
  overdue: 'bg-[#FEECEB] dark:bg-[#2B1513]',
  pending: 'bg-[#FBF1DD] dark:bg-[#2A2013]',
  paid:    'bg-[#E6F4EE] dark:bg-[#0E2A22]',
};

export const LOAN_PROGRESS_BAR: Record<string, string> = {
  overdue: 'bg-[#B42318]',
  paid:    'bg-[#0F8F6A]',
  pending: 'bg-[#B7791F] dark:bg-[#92400E]',
};

export const PAGE_SIZES = [10, 25, 50];

export const LOAN_EXPORT_COLUMNS: ExportColumn<Loan>[] = [
  { header: 'Borrower',      accessor: (l) => l.borrower?.name ?? ''   },
  { header: 'Amount (RWF)',  accessor: (l) => l.amount                 },
  { header: 'Total Payable', accessor: (l) => l.total_payable ?? ''    },
  { header: 'Interest Rate', accessor: (l) => l.interest_rate ?? ''    },
  { header: 'Status',        accessor: (l) => l.status                 },
  { header: 'Due Date',      accessor: (l) => l.due_date ?? ''         },
];

// ── Formatters ────────────────────────────────────────────────────────────────

export function formatRWF(n: number): string {
  return `RWF ${n.toLocaleString()}`;
}

export function formatLoanDate(d?: string): string {
  if (!d) return '—';
  return new Date(d).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
}

export function loanDaysLabel(dueDate?: string): { text: string; color: string } {
  if (!dueDate) return { text: '—', color: 'text-gray-400 dark:text-gray-500' };
  const diff = Math.round(
    (new Date(dueDate).getTime() - Date.now()) / (1000 * 60 * 60 * 24)
  );
  if (diff < 0)   return { text: `${Math.abs(diff)}d overdue`, color: 'text-red-500' };
  if (diff === 0) return { text: 'Due today',                  color: 'text-amber-500' };
  return            { text: `in ${diff}d`,                     color: 'text-gray-400 dark:text-gray-500' };
}

// ── Loan computation helpers ──────────────────────────────────────────────────

export function loanProgressFromLoan(loan: Loan): number {
  if (loan.status === 'paid') return 100;
  if (loan.status === 'pending') return 0;
  if (!loan.start_date || !loan.due_date) return 0;
  const start = new Date(loan.start_date).getTime();
  const due   = new Date(loan.due_date).getTime();
  const now   = Date.now();
  if (now >= due) return 99;
  return Math.max(0, Math.min(99, Math.round(((now - start) / (due - start)) * 100)));
}

export function loanAmountPaid(loan: Loan): number {
  const pct   = loanProgressFromLoan(loan);
  const total = loan.total_payable ?? loan.amount;
  return Math.round((pct / 100) * total);
}

export function loanAmountRemaining(loan: Loan): number {
  return (loan.total_payable ?? loan.amount) - loanAmountPaid(loan);
}

export interface LoanStats {
  count: number;
  totalLoans: number;
  principal: number;
  outstanding: number;
  avgProgress: number;
}

export function computeLoanStats(filtered: Loan[], all: Loan[]): LoanStats {
  const principal   = filtered.reduce((s, l) => s + l.amount, 0);
  const outstanding = filtered
    .filter((l) => l.status !== 'paid')
    .reduce((s, l) => s + loanAmountRemaining(l), 0);
  const avgProgress = filtered.length
    ? Math.round(filtered.reduce((s, l) => s + loanProgressFromLoan(l), 0) / filtered.length)
    : 0;
  return { count: filtered.length, totalLoans: all.length, principal, outstanding, avgProgress };
}

// ── Legacy BorrowerLoan (used by BorrowersPage) ───────────────────────────────

export interface BorrowerLoan {
  id: string;
  amount: number;
  total_payable?: number;
  interest_rate?: number;
  start_date: string;
  due_date?: string;
  status: string;
  created_at: string;
}

export function loanMonths(start: string, due?: string): number {
  if (!due) return 1;
  return Math.max(1, Math.round(
    (new Date(due).getTime() - new Date(start).getTime()) / (30 * 86_400_000)
  ));
}

export function loanProgress(loan: BorrowerLoan): number {
  if (loan.status === 'paid') return 100;
  const start = new Date(loan.start_date).getTime();
  const end   = new Date(loan.due_date ?? loan.start_date).getTime();
  if (end <= start) return 0;
  return Math.min(100, Math.max(0, Math.round(((Date.now() - start) / (end - start)) * 100)));
}

export function loanId(id: string): string {
  return `LN-${String(id).padStart(4, '0')}`;
}

export function loanStatusStyle(status: string): string {
  if (status === 'paid')    return 'bg-[#E6F4EE] text-[#0F8F6A] dark:bg-[#0E2A22] dark:text-[#34D399]';
  if (status === 'overdue') return 'bg-[#FEECEB] text-[#B42318] dark:bg-[#2B1513] dark:text-[#F87171]';
  return 'bg-[#FBF1DD] text-[#B7791F] dark:bg-[#2A2013] dark:text-[#F59E0B]';
}

// ── Reusable UI components ────────────────────────────────────────────────────

export function SummaryCard({ label, value, sub }: { label: string; value: string; sub: string }) {
  return (
    <div className="bg-white dark:bg-[#11151D] border border-[#ECECE7] dark:border-[#1C2230] rounded-[14px] px-5 py-4 shadow-[0_1px_2px_rgba(11,18,32,0.04)]">
      <p className="text-[10px] font-bold tracking-[0.1em] uppercase text-gray-400 dark:text-gray-500 mb-1">{label}</p>
      <p className="text-[22px] font-bold text-gray-900 dark:text-white leading-tight">{value}</p>
      <p className="text-[11px] text-gray-400 dark:text-gray-500 mt-0.5">{sub}</p>
    </div>
  );
}

export function StatusBadge({ status }: { status: string }) {
  return (
    <span className={`inline-flex items-center gap-1.5 text-[12px] font-semibold px-2.5 py-1 rounded-full ${LOAN_STATUS_BG[status] ?? 'bg-gray-100 dark:bg-white/[0.06]'} ${LOAN_STATUS_TEXT[status] ?? 'text-gray-500'}`}>
      <span className={`h-1.5 w-1.5 rounded-full ${LOAN_STATUS_DOT[status] ?? 'bg-gray-400'}`} />
      {status}
    </span>
  );
}

export function ProgressBar({ value, status }: { value: number; status: string }) {
  return (
    <div className="h-1.5 w-full bg-gray-200 dark:bg-white/[0.08] rounded-full overflow-hidden">
      <div
        className={`h-full rounded-full transition-all ${LOAN_PROGRESS_BAR[status] ?? 'bg-gray-400'}`}
        style={{ width: `${value}%` }}
      />
    </div>
  );
}

export function SortableHeader({
  col, label, sortBy, sortOrder, onSort,
}: { col: string; label: string; sortBy: string | null; sortOrder: 'asc' | 'desc'; onSort: (c: string) => void }) {
  const active = sortBy === col;
  return (
    <button onClick={() => onSort(col)} className="flex items-center gap-0.5 group">
      {label}
      <span className={`transition-opacity ${active ? 'opacity-100 text-gray-700 dark:text-gray-200' : 'opacity-0 group-hover:opacity-40'}`}>
        {active && sortOrder === 'desc'
          ? <ChevronDown className="h-3 w-3" />
          : <ChevronUp className="h-3 w-3" />
        }
      </span>
    </button>
  );
}

export function ExpandedDetail({
  loan, colSpan, onEdit, onDelete,
}: { loan: Loan; colSpan: number; onEdit: (l: Loan) => void; onDelete: (id: string) => void }) {
  const borrower  = loan.borrower;
  const progress  = loanProgressFromLoan(loan);
  const paid      = loanAmountPaid(loan);
  const remaining = loanAmountRemaining(loan);

  const termRows = [
    { label: 'Issued',        value: formatLoanDate(loan.start_date)              },
    { label: 'Due',           value: formatLoanDate(loan.due_date)                },
    { label: 'Rate',          value: `${loan.interest_rate ?? 0}%`               },
    { label: 'Principal',     value: formatRWF(loan.amount)                       },
    { label: 'Total payable', value: formatRWF(loan.total_payable ?? loan.amount) },
  ];

  return (
    <tr className="bg-gray-50/80 dark:bg-white/[0.015]">
      <td colSpan={colSpan} className="px-0 py-0">
        <div className="px-6 py-5 grid grid-cols-1 md:grid-cols-[1fr_2fr] gap-6 border-t border-gray-100 dark:border-white/[0.05]">

          <div>
            <div className="flex items-center gap-3 mb-4">
              <div
                className="h-12 w-12 rounded-full flex items-center justify-center text-[15px] font-bold text-white shrink-0"
                style={{ backgroundColor: avatarColor(borrower?.name ?? '') }}
              >
                {initials(borrower?.name ?? '?')}
              </div>
              <div className="min-w-0">
                <p className="text-[14px] font-semibold text-gray-900 dark:text-white truncate">{borrower?.name ?? '—'}</p>
                <p className="text-[11px] text-gray-400 dark:text-gray-500">{borrower?.phone ?? ''}</p>
              </div>
            </div>

            <ProgressBar value={progress} status={loan.status} />
            <div className="flex justify-between text-[11px] mt-1.5 mb-4">
              <span className="text-gray-500 dark:text-gray-400">{formatRWF(paid)} paid</span>
              <span className="text-gray-500 dark:text-gray-400">{formatRWF(remaining)} remaining</span>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              {/* TODO: implement send reminder */}
              <button
                disabled
                title="Coming soon"
                className="inline-flex items-center gap-1.5 px-3 py-1.5 text-[12px] font-semibold bg-blue-600 text-white rounded-lg opacity-40 cursor-not-allowed"
              >
                <Send className="h-3.5 w-3.5" /> Send reminder
              </button>
              {/* TODO: implement record payment */}
              <button
                disabled
                title="Coming soon"
                className="inline-flex items-center gap-1.5 px-3 py-1.5 text-[12px] font-semibold border border-gray-200 dark:border-white/[0.1] text-gray-700 dark:text-gray-200 rounded-lg opacity-40 cursor-not-allowed"
              >
                <CheckCircle2 className="h-3.5 w-3.5" /> Record payment
              </button>
              <button
                onClick={() => onEdit(loan)}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 text-[12px] font-semibold border border-gray-200 dark:border-white/[0.1] text-gray-700 dark:text-gray-200 rounded-lg hover:bg-gray-50 dark:hover:bg-white/[0.05] transition-colors"
              >
                <Pencil className="h-3.5 w-3.5" /> Edit
              </button>
              <button
                onClick={() => onDelete(loan.id)}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 text-[12px] font-semibold text-red-600 dark:text-red-400 border border-red-200 dark:border-red-800/40 rounded-lg hover:bg-red-50 dark:hover:bg-red-950/20 transition-colors"
              >
                <Trash2 className="h-3.5 w-3.5" /> Delete
              </button>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
            <div>
              <p className="text-[10px] font-bold tracking-[0.1em] uppercase text-gray-400 dark:text-gray-500 mb-3">Loan terms</p>
              <div className="space-y-2">
                {termRows.map(({ label, value }) => (
                  <div key={label} className="flex justify-between gap-4">
                    <span className="text-[12px] text-gray-400 dark:text-gray-500 shrink-0">{label}</span>
                    <span className="text-[12px] font-medium text-gray-900 dark:text-white text-right">{value}</span>
                  </div>
                ))}
              </div>
            </div>

            <div>
              <p className="text-[10px] font-bold tracking-[0.1em] uppercase text-gray-400 dark:text-gray-500 mb-3">Recent payments</p>
              {/* TODO: fetch payment history from API */}
              <p className="text-[12px] text-gray-400 dark:text-gray-500">Payment history coming soon.</p>
            </div>
          </div>
        </div>
      </td>
    </tr>
  );
}

export function LoanRow({
  loan, isExpanded, onToggle, onEdit, onDelete,
}: {
  loan: Loan;
  isExpanded: boolean;
  onToggle: (id: string) => void;
  onEdit: (l: Loan) => void;
  onDelete: (id: string) => void;
}) {
  const borrower = loan.borrower;
  const progress = loanProgressFromLoan(loan);
  const paid     = loanAmountPaid(loan);
  const total    = loan.total_payable ?? loan.amount;
  const months   = loanMonths(loan.start_date, loan.due_date);
  const days     = loanDaysLabel(loan.due_date);

  return (
    <>
      <tr
        onClick={() => onToggle(loan.id)}
        className={`cursor-pointer border-b border-gray-100 dark:border-white/[0.05] transition-colors ${
          isExpanded
            ? 'bg-gray-50/80 dark:bg-white/[0.02]'
            : 'hover:bg-gray-50 dark:hover:bg-white/[0.02]'
        }`}
      >
        <td className="px-4 py-3">
          <div className="flex items-center gap-3">
            <div
              className="h-8 w-8 rounded-full flex items-center justify-center text-[11px] font-bold text-white shrink-0"
              style={{ backgroundColor: avatarColor(borrower?.name ?? '') }}
            >
              {initials(borrower?.name ?? '?')}
            </div>
            <div className="min-w-0">
              <p className="text-[13px] font-semibold text-gray-900 dark:text-white truncate">{borrower?.name ?? '—'}</p>
              <p className="text-[11px] text-gray-400 dark:text-gray-500">{borrower?.phone ?? ''}</p>
            </div>
          </div>
        </td>

        <td className="px-3 py-3">
          <span className="text-[13px] text-gray-600 dark:text-gray-300 font-mono">{loanId(loan.id)}</span>
        </td>

        <td className="px-3 py-3">
          <p className="text-[13px] font-semibold text-gray-900 dark:text-white">{formatRWF(loan.amount)}</p>
          <p className="text-[11px] text-gray-400 dark:text-gray-500">{months}mo · {formatRWF(total)}</p>
        </td>

        <td className="px-3 py-3 text-[13px] text-gray-700 dark:text-gray-200">
          {loan.interest_rate ?? 0}%
        </td>

        <td className="px-3 py-3 min-w-[160px]">
          <div className="flex items-center gap-2 mb-1">
            <div className="flex-1">
              <ProgressBar value={progress} status={loan.status} />
            </div>
            <span className="text-[12px] font-semibold text-gray-700 dark:text-gray-200 shrink-0 w-9 text-right">
              {progress}%
            </span>
          </div>
          <p className="text-[11px] text-gray-400 dark:text-gray-500">
            {formatRWF(paid)} of {formatRWF(total)}
          </p>
        </td>

        <td className="px-3 py-3">
          <p className="text-[13px] text-gray-700 dark:text-gray-200 whitespace-nowrap">{formatLoanDate(loan.due_date)}</p>
          {loan.status !== 'paid' && (
            <p className={`text-[11px] whitespace-nowrap ${days.color}`}>{days.text}</p>
          )}
        </td>

        <td className="px-3 py-3">
          <StatusBadge status={loan.status} />
        </td>

        <td className="pl-2 pr-4 py-3 text-gray-400">
          {isExpanded
            ? <ChevronDown className="h-4 w-4" />
            : <ChevronRight className="h-4 w-4" />
          }
        </td>
      </tr>

      {isExpanded && (
        <ExpandedDetail loan={loan} colSpan={8} onEdit={onEdit} onDelete={onDelete} />
      )}
    </>
  );
}

export function LoanCard({
  loan, isExpanded, onToggle, onEdit, onDelete,
}: {
  loan: Loan;
  isExpanded: boolean;
  onToggle: (id: string) => void;
  onEdit: (l: Loan) => void;
  onDelete: (id: string) => void;
}) {
  const borrower = loan.borrower;
  const progress = loanProgressFromLoan(loan);
  const paid     = loanAmountPaid(loan);
  const total    = loan.total_payable ?? loan.amount;
  const days     = loanDaysLabel(loan.due_date);

  return (
    <div className="bg-white dark:bg-[#11151D] border border-[#ECECE7] dark:border-[#1C2230] rounded-[14px] overflow-hidden shadow-[0_1px_2px_rgba(11,18,32,0.04)]">
      <div
        className="flex items-center gap-3 px-4 py-3.5 cursor-pointer"
        onClick={() => onToggle(loan.id)}
      >
        <div
          className="h-9 w-9 rounded-full flex items-center justify-center text-[12px] font-bold text-white shrink-0"
          style={{ backgroundColor: avatarColor(borrower?.name ?? '') }}
        >
          {initials(borrower?.name ?? '?')}
        </div>
        <div className="flex-1 min-w-0">
          <div className="flex items-center justify-between gap-2">
            <p className="text-[13px] font-semibold text-gray-900 dark:text-white truncate">{borrower?.name ?? '—'}</p>
            <StatusBadge status={loan.status} />
          </div>
          <div className="flex items-center justify-between mt-0.5">
            <p className="text-[11px] text-gray-400 dark:text-gray-500">{loanId(loan.id)}</p>
            <p className="text-[12px] font-semibold text-gray-700 dark:text-gray-200">{formatRWF(loan.amount)}</p>
          </div>
        </div>
        {isExpanded
          ? <ChevronDown className="h-4 w-4 text-gray-400 shrink-0" />
          : <ChevronRight className="h-4 w-4 text-gray-400 shrink-0" />
        }
      </div>

      <div className="px-4 pb-3.5">
        <div className="flex items-center gap-2 mb-1">
          <div className="flex-1">
            <ProgressBar value={progress} status={loan.status} />
          </div>
          <span className="text-[11px] font-semibold text-gray-500 dark:text-gray-400 shrink-0">{progress}%</span>
        </div>
        <div className="flex justify-between text-[11px] text-gray-400 dark:text-gray-500">
          <span>{formatRWF(paid)} of {formatRWF(total)}</span>
          {loan.status !== 'paid' && <span className={days.color}>{days.text}</span>}
        </div>
      </div>

      {isExpanded && (
        <div className="border-t border-gray-100 dark:border-white/[0.06] px-4 py-4 space-y-4">
          <div className="grid grid-cols-2 gap-x-4 gap-y-2">
            {[
              { label: 'Due',       value: formatLoanDate(loan.due_date)                  },
              { label: 'Rate',      value: `${loan.interest_rate ?? 0}%`                 },
              { label: 'Principal', value: formatRWF(loan.amount)                         },
              { label: 'Total',     value: formatRWF(loan.total_payable ?? loan.amount)   },
            ].map(({ label, value }) => (
              <div key={label}>
                <p className="text-[10px] text-gray-400 dark:text-gray-500">{label}</p>
                <p className="text-[12px] font-semibold text-gray-900 dark:text-white">{value}</p>
              </div>
            ))}
          </div>
          <div className="flex flex-wrap gap-2 pt-1">
            <button
              onClick={() => onEdit(loan)}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 text-[12px] font-semibold border border-gray-200 dark:border-white/[0.1] text-gray-700 dark:text-gray-200 rounded-lg hover:bg-gray-50 dark:hover:bg-white/[0.05] transition-colors"
            >
              <Pencil className="h-3.5 w-3.5" /> Edit
            </button>
            <button
              onClick={() => onDelete(loan.id)}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 text-[12px] font-semibold text-red-600 dark:text-red-400 border border-red-200 dark:border-red-800/40 rounded-lg hover:bg-red-50 dark:hover:bg-red-950/20 transition-colors"
            >
              <Trash2 className="h-3.5 w-3.5" /> Delete
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
