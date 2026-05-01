import { TrendingUp, AlertTriangle, Zap } from 'lucide-react';
import type { BorrowerLoan } from './loanUtils';

export type Risk = 'low' | 'medium' | 'high';
export type InsightType = 'positive' | 'info' | 'warning';

export interface Insight {
  type: InsightType;
  title: string;
  description: string;
}

export interface BorrowerDetail {
  borrower: { id: string; name: string; phone: string; created_at: string };
  loans: BorrowerLoan[];
  total_owed: number;
  active_loans_count: number;
}

export const RISK_BADGE: Record<Risk, string> = {
  low:    'bg-emerald-100 text-emerald-700 dark:bg-emerald-900/30 dark:text-emerald-400',
  medium: 'bg-amber-100 text-amber-700 dark:bg-amber-900/30 dark:text-amber-400',
  high:   'bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-400',
};

export const RISK_DOT: Record<Risk, string> = {
  low:    'bg-emerald-500',
  medium: 'bg-amber-500',
  high:   'bg-red-500',
};

export function memberSince(d: string): string {
  return new Date(d).toLocaleDateString(undefined, { month: 'short', year: 'numeric' });
}

export function computeRisk(loans: BorrowerLoan[]): Risk {
  if (loans.some(l => l.status === 'overdue')) return 'high';
  if (loans.some(l => l.status === 'pending'))  return 'medium';
  return 'low';
}

export function generateInsights(
  loans: BorrowerLoan[],
  totalOwed: number,
  portfolioTotal: number,
): Insight[] {
  const insights: Insight[] = [];
  const paid    = loans.filter(l => l.status === 'paid');
  const overdue = loans.filter(l => l.status === 'overdue');
  const total   = loans.reduce((s, l) => s + l.amount, 0);

  if (overdue.length === 0 && paid.length >= 2) {
    insights.push({
      type: 'positive',
      title: 'Improving repayment',
      description: `${paid.length} consecutive loans repaid on time.`,
    });
  } else if (overdue.length > 0) {
    insights.push({
      type: 'warning',
      title: 'Payment delays detected',
      description: `${overdue.length} loan${overdue.length > 1 ? 's are' : ' is'} overdue.`,
    });
  }

  if (totalOwed === 0 && paid.length >= 1) {
    const max       = Math.max(...paid.map(l => l.amount), 1000);
    const suggested = Math.round(max * 1.5 / 1000) * 1000;
    insights.push({
      type: 'info',
      title: 'Eligible for upgrade',
      description: `Credit ceiling can safely increase by RWF ${suggested.toLocaleString()}.`,
    });
  }

  if (portfolioTotal > 0 && total > 0) {
    const pct = Math.round((total / portfolioTotal) * 100);
    if (pct >= 10) {
      insights.push({
        type: 'warning',
        title: 'Concentration risk',
        description: `Borrower represents ${pct}% of open portfolio.`,
      });
    }
  }

  return insights;
}

export function insightIcon(type: InsightType) {
  if (type === 'positive') return <TrendingUp   className="h-4 w-4 text-emerald-500" />;
  if (type === 'info')     return <Zap           className="h-4 w-4 text-blue-500"    />;
  return                          <AlertTriangle className="h-4 w-4 text-amber-500"   />;
}

export function insightBg(type: InsightType): string {
  if (type === 'positive') return 'bg-emerald-50 dark:bg-emerald-950/30';
  if (type === 'info')     return 'bg-blue-50 dark:bg-blue-950/30';
  return                          'bg-amber-50 dark:bg-amber-950/20';
}
