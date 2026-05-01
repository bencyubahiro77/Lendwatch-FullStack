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
  if (status === 'paid')    return 'bg-emerald-100 text-emerald-700 dark:bg-emerald-900/30 dark:text-emerald-400';
  if (status === 'overdue') return 'bg-red-100 text-red-600 dark:bg-red-900/30 dark:text-red-400';
  return 'bg-gray-100 text-gray-500 dark:bg-white/[0.08] dark:text-gray-400';
}
