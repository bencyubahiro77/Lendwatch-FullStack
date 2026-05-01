import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { useAppDispatch, useAppSelector } from '@/store/hooks';
import { dashboardSummary } from '@/store/actions/dashboardAction';
import {
  Zap, AlertTriangle, Home, CheckCircle2,
  Clock, TrendingUp, Calendar, Send, Download, ChevronRight,
  BarChart2,
} from 'lucide-react';
import { Skeleton } from '@/components/ui/skeleton';
import {
  BarChart, Bar, XAxis, YAxis, Tooltip,
  ResponsiveContainer, CartesianGrid,
  PieChart, Pie, Cell,
} from 'recharts';
import { avatarColor, initials, MIX_COLORS } from '@/utils/dashboardUtils';
import DarkMode from '@/utils/darkmode';

type Period = '7D' | '30D' | '90D' | 'YTD';

// ── component ──────────────────────────────────────────────────────────────

export default function DashboardPage() {
  const dispatch = useAppDispatch();
  const { summary, loading, error } = useAppSelector((state) => state.dashboard);
  const [headerPeriod, setHeaderPeriod] = useState<Period>('30D');
  const [chartPeriod, setChartPeriod]   = useState<Period>('30D');

  useEffect(() => {
    dispatch(dashboardSummary(headerPeriod));
  }, [dispatch, headerPeriod]);

  const filteredActivity = (() => {
    const activity = summary?.recent_activity ?? [];
    if (!activity.length) return activity;
    const days = chartPeriod === '7D' ? 7 : chartPeriod === '90D' ? 90 : chartPeriod === 'YTD' ? 365 : 30;
    const cutoff = new Date(Date.now() - days * 86_400_000);
    return activity.filter(d => new Date(d.date) >= cutoff);
  })();

  const handleExport = () => {
    const rows: string[][] = [
      ['Dashboard Export', new Date().toLocaleDateString()],
      [],
      ['Summary'],
      ['Total Portfolio (RWF)', String(summary?.total_loan_amount ?? 0)],
      ['Total Loans', String((summary?.loan_status_breakdown?.paid ?? 0) + (summary?.loan_status_breakdown?.pending ?? 0) + (summary?.loan_status_breakdown?.overdue ?? 0) + (summary?.total_active_loans ?? 0))],
      ['Active Loans', String(summary?.total_active_loans ?? 0)],
      ['Overdue Loans', String(summary?.total_overdue_loans ?? 0)],
      ['Total Borrowers', String(summary?.total_borrowers ?? 0)],
      [],
      ['Loan Activity'],
      ['Date', 'Amount (RWF)'],
      ...(summary?.recent_activity?.map(d => [d.date, String(d.amount)]) ?? []),
      [],
      ['Top Borrowers'],
      ['Name', 'Loans'],
      ...(summary?.top_borrowers?.map(b => [b.name, String(b.value)]) ?? []),
      [],
      ['Upcoming & Overdue'],
      ['Borrower', 'Due Date', 'Amount (RWF)', 'Status'],
      ...(summary?.upcoming_loans?.map(l => [l.borrower, l.due_date, String(l.amount), l.status]) ?? []),
    ];
    const csv = rows.map(r => r.map(c => `"${c}"`).join(',')).join('\n');
    const blob = new Blob([csv], { type: 'text/csv' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `dashboard-${new Date().toISOString().split('T')[0]}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  // ── error state ──
  if (error) {
    return (
      <div className="space-y-4">
        <h1 className="text-2xl font-bold text-gray-900 dark:text-white">Dashboard</h1>
        <div className="bg-red-50 dark:bg-red-950/30 border border-red-200 dark:border-red-800 rounded-xl p-4">
          <p className="text-sm text-red-700 dark:text-red-400">{error}</p>
        </div>
      </div>
    );
  }

  // ── loading skeleton ──
  if (loading && !summary) {
    return (
      <div className="space-y-5">
        <div className="flex items-start justify-between">
          <div><Skeleton className="h-4 w-40 mb-2" /><Skeleton className="h-7 w-28" /></div>
          <Skeleton className="h-8 w-52" />
        </div>
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          <Skeleton className="col-span-2 h-[180px] rounded-2xl" />
          <Skeleton className="h-[180px] rounded-2xl" />
          <Skeleton className="h-[180px] rounded-2xl" />
        </div>
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          {[1,2,3,4].map(i => <Skeleton key={i} className="h-28 rounded-2xl" />)}
        </div>
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
          <Skeleton className="lg:col-span-2 h-[360px] rounded-2xl" />
          <Skeleton className="h-[360px] rounded-2xl" />
        </div>
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
          <Skeleton className="h-[300px] rounded-2xl" />
          <Skeleton className="h-[300px] rounded-2xl" />
        </div>
      </div>
    );
  }

  // ── derived data ──
  const breakdown     = summary?.loan_status_breakdown;
  const totalLoans = breakdown?.total ?? 0;
  const collectionRate = totalLoans > 0 && breakdown ? Math.round((breakdown.paid / totalLoans) * 100) : 0;
  const totalActivity  = summary?.recent_activity?.reduce((s, d) => s + d.amount, 0) ?? 0;
  const overdueAmount  = summary?.upcoming_loans?.filter(l => l.status === 'overdue').reduce((s, l) => s + l.amount, 0) ?? 0;
  const maxBorrowerLoans = Math.max(...(summary?.top_borrowers?.map(b => b.value) ?? [1]), 1);
  const today = new Date();

  const mixData = breakdown
    ? [
        { name: 'Paid',    value: breakdown.paid,    color: MIX_COLORS.Paid    },
        { name: 'Pending', value: breakdown.pending, color: MIX_COLORS.Pending },
        { name: 'Overdue', value: breakdown.overdue, color: MIX_COLORS.Overdue },
      ].filter(d => d.value > 0)
    : [];

  const emptyMix = [{ name: 'empty', value: 1, color: '#e5e7eb' }];

  // ── render ──
  return (
    <>
      <div className="sticky top-0 z-20 -mx-4 md:-mx-6 px-4 md:px-6 pt-5 pb-4 bg-[#f0ede8] dark:bg-[#111318] border-b border-black/[0.06] dark:border-white/[0.05]">
        <div className="flex flex-col sm:flex-row sm:items-end sm:justify-between gap-3 max-w-[1600px] mx-auto">
          <div>
            <p className="text-[12px] text-gray-400 dark:text-gray-500 mb-0.5">Overview · Kigali Desk</p>
            <h1 className="text-2xl font-bold text-gray-900 dark:text-white tracking-tight">Dashboard</h1>
          </div>
          <div className="flex items-center gap-2">
            {/* Period toggle */}
            <div className="flex items-center border border-gray-200 dark:border-gray-700 rounded-lg overflow-hidden bg-white dark:bg-gray-800/60">
              {(['7D', '30D', '90D'] as Period[]).map(p => (
                <button
                  key={p}
                  onClick={() => setHeaderPeriod(p)}
                  className={`px-3 py-1.5 text-[11px] font-semibold transition-colors ${
                    headerPeriod === p
                      ? 'bg-gray-900 dark:bg-white text-white dark:text-gray-900'
                      : 'text-gray-500 dark:text-gray-400 hover:text-gray-800 dark:hover:text-gray-200'
                  }`}
                >
                  {p}
                </button>
              ))}
            </div>
            {/* Export */}
            <button onClick={handleExport} className="flex items-center gap-1.5 px-3 py-1.5 text-[11px] font-semibold text-gray-700 dark:text-gray-200 bg-white dark:bg-gray-800/60 border border-gray-200 dark:border-gray-700 rounded-lg hover:bg-gray-50 dark:hover:bg-gray-700 transition-colors">
              <Download className="h-3.5 w-3.5" />
              Export
            </button>
            <div className="hidden lg:block">
              <DarkMode />
            </div>
          </div>
        </div>
      </div>

      {/* ── Scrollable content ── */}
      <div className="space-y-5 pt-5">

      {/* ── Row 1: Outstanding Portfolio + Active + Overdue ── */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">

        {/* Outstanding Portfolio */}
        <div className="col-span-2 relative overflow-hidden rounded-2xl bg-gradient-to-br from-[#1d4ed8] via-[#2563eb] to-[#60a5fa] p-6 text-white">
          {/* bright radial glow top-right */}
          <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_85%_-15%,rgba(255,255,255,0.28),transparent_60%)]" />
          {/* subtle bottom-left tint for depth */}
          <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_0%_100%,rgba(0,0,0,0.18),transparent_55%)]" />
          <div className="relative">
            <div className="flex items-center gap-1.5 mb-3">
              <Zap className="h-3.5 w-3.5 text-white/70" />
              <span className="text-[10px] font-bold tracking-[0.14em] uppercase text-white/70">
                Outstanding Portfolio
              </span>
            </div>
            <p className="text-[36px] font-bold tracking-tight leading-none mb-2">
              RWF {(summary?.total_loan_amount ?? 0).toLocaleString()}
            </p>
            <p className="text-sm text-white/60">
              across {totalLoans} loan{totalLoans !== 1 ? 's' : ''} · {summary?.total_borrowers ?? 0} borrowers
            </p>
            <div className="mt-5 pt-4 border-t border-white/20 grid grid-cols-3 gap-2">
              <div>
                <p className="text-[9px] font-semibold uppercase tracking-[0.12em] text-white/50 mb-1">Collected</p>
                <p className="text-sm font-bold">{breakdown?.paid ?? 0} loans</p>
              </div>
              <div>
                <p className="text-[9px] font-semibold uppercase tracking-[0.12em] text-white/50 mb-1">Overdue</p>
                <p className="text-sm font-bold">
                  {overdueAmount > 0
                    ? `RWF ${overdueAmount.toLocaleString()}`
                    : `${breakdown?.overdue ?? 0} loans`}
                </p>
              </div>
              <div>
                <p className="text-[9px] font-semibold uppercase tracking-[0.12em] text-white/50 mb-1">Collection Rate</p>
                <p className="text-sm font-bold">{collectionRate}%</p>
              </div>
            </div>
          </div>
        </div>

        {/* Disbursed This Month */}
        <div className="col-span-1 bg-white dark:bg-[#22262f] border border-gray-200/80 dark:border-white/[0.07] rounded-2xl shadow-sm p-5 flex flex-col justify-between">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-1.5 text-gray-400 dark:text-gray-500">
              <TrendingUp className="h-[15px] w-[15px]" />
              <span className="text-[12px] font-medium">This Month</span>
            </div>
          </div>
          <div className="mt-4">
            <p className="text-[22px] font-bold text-gray-900 dark:text-white leading-none mb-1.5 truncate">
              RWF {totalActivity.toLocaleString()}
            </p>
            <p className="text-xs text-gray-400 dark:text-gray-500">New loans issued</p>
          </div>
        </div>

        {/* Overdue */}
        <div className="col-span-1 bg-white dark:bg-[#22262f] border border-gray-200/80 dark:border-white/[0.07] rounded-2xl shadow-sm p-5 flex flex-col justify-between">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-1.5 text-gray-400 dark:text-gray-500">
              <AlertTriangle className="h-[15px] w-[15px]" />
              <span className="text-[12px] font-medium">Overdue</span>
            </div>
            {(summary?.total_overdue_loans ?? 0) > 0 && (
              <span className="text-[10px] font-semibold px-2 py-0.5 rounded-full bg-amber-100 text-amber-700 dark:bg-amber-900/30 dark:text-amber-400 leading-none">
                at risk
              </span>
            )}
          </div>
          <div className="mt-4">
            <p className="text-[32px] font-bold text-gray-900 dark:text-white leading-none mb-1.5">
              {summary?.total_overdue_loans ?? 0}
            </p>
            <p className="text-xs text-gray-400 dark:text-gray-500">
              {overdueAmount > 0
                ? `RWF ${overdueAmount.toLocaleString()} outstanding`
                : 'No outstanding overdue'}
            </p>
          </div>
        </div>
      </div>

      {/* ── Row 2: 4 equal stat cards ── */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">

        {/* Borrowers */}
        <div className="bg-white dark:bg-[#22262f] border border-gray-200/80 dark:border-white/[0.07] rounded-2xl shadow-sm p-5">
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center gap-1.5 text-gray-400 dark:text-gray-500">
              <Home className="h-[15px] w-[15px]" />
              <span className="text-[12px] font-medium">Borrowers</span>
            </div>
          </div>
          <p className="text-[26px] font-bold text-gray-900 dark:text-white leading-none mb-1.5">
            {summary?.total_borrowers ?? 0}
          </p>
          <p className="text-xs text-gray-400 dark:text-gray-500">Total registered</p>
        </div>

        {/* Paid Loans */}
        <div className="bg-white dark:bg-[#22262f] border border-gray-200/80 dark:border-white/[0.07] rounded-2xl shadow-sm p-5">
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center gap-1.5 text-gray-400 dark:text-gray-500">
              <CheckCircle2 className="h-[15px] w-[15px]" />
              <span className="text-[12px] font-medium">Paid Loans</span>
            </div>
          </div>
          <p className="text-[26px] font-bold text-gray-900 dark:text-white leading-none mb-1.5">
            {breakdown?.paid ?? 0}
          </p>
          <p className="text-xs text-gray-400 dark:text-gray-500">
            {breakdown?.paid ?? 0} of {totalLoans} loans
          </p>
        </div>

        {/* Pending */}
        <div className="bg-white dark:bg-[#22262f] border border-gray-200/80 dark:border-white/[0.07] rounded-2xl shadow-sm p-5">
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center gap-1.5 text-gray-400 dark:text-gray-500">
              <Clock className="h-[15px] w-[15px]" />
              <span className="text-[12px] font-medium">Pending</span>
            </div>
          </div>
          <p className="text-[26px] font-bold text-gray-900 dark:text-white leading-none mb-1.5">
            {breakdown?.pending ?? 0}
          </p>
          <p className="text-xs text-gray-400 dark:text-gray-500">Awaiting disbursement</p>
        </div>

        {/* Avg. Interest */}
        <div className="bg-white dark:bg-[#22262f] border border-gray-200/80 dark:border-white/[0.07] rounded-2xl shadow-sm p-5">
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center gap-1.5 text-gray-400 dark:text-gray-500">
              <TrendingUp className="h-[15px] w-[15px]" />
              <span className="text-[12px] font-medium">Avg. Interest</span>
            </div>
          </div>
          <p className="text-[26px] font-bold text-gray-900 dark:text-white leading-none mb-1.5">—</p>
          <p className="text-xs text-gray-400 dark:text-gray-500">Weighted by principal</p>
        </div>
      </div>

      {/* ── Row 3: Loan Activity + Portfolio Mix ── */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">

        {/* Loan Activity Chart */}
        <div className="lg:col-span-2 bg-white dark:bg-[#22262f] border border-gray-200/80 dark:border-white/[0.07] rounded-2xl shadow-sm p-5">
          <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-3 mb-4">
            <div>
              <h3 className="text-[14px] font-semibold text-gray-900 dark:text-white">Loan Activity</h3>
              <p className="text-[11px] text-gray-400 dark:text-gray-500 mt-0.5">Issued principal · last {chartPeriod === 'YTD' ? 'year' : chartPeriod.toLowerCase()}</p>
            </div>
            {/* Chart period toggle */}
            <div className="flex items-center border border-gray-100 dark:border-gray-700 rounded-lg overflow-hidden bg-gray-50 dark:bg-gray-800/60 self-start">
              {(['7D', '30D', '90D', 'YTD'] as Period[]).map(p => (
                <button
                  key={p}
                  onClick={() => setChartPeriod(p)}
                  className={`px-2.5 py-1 text-[10px] font-semibold transition-colors ${
                    chartPeriod === p
                      ? 'bg-gray-900 dark:bg-white text-white dark:text-gray-900'
                      : 'text-gray-400 dark:text-gray-500 hover:text-gray-700 dark:hover:text-gray-200'
                  }`}
                >
                  {p}
                </button>
              ))}
            </div>
          </div>

          {/* Summary number */}
          <div className="mb-4">
            <p className="text-[22px] font-bold text-gray-900 dark:text-white leading-none">
              RWF {totalActivity.toLocaleString()}
            </p>
            <p className="text-[11px] text-gray-400 dark:text-gray-500 mt-1">Total in selected period</p>
          </div>

          {/* Bar chart */}
          <div className="h-[200px]">
            {filteredActivity.some(d => d.amount > 0) ? (
              <ResponsiveContainer width="100%" height="100%">
                <BarChart
                  data={filteredActivity}
                  margin={{ top: 4, right: 4, left: -24, bottom: 0 }}
                >
                  <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f0f0f0" className="dark:hidden" />
                  <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#1f2937" className="hidden dark:block" />
                  <XAxis
                    dataKey="date"
                    tickFormatter={v =>
                      new Date(v).toLocaleDateString(undefined, { month: 'short', day: 'numeric' })
                    }
                    fontSize={10}
                    tickLine={false}
                    axisLine={false}
                    tick={{ fill: '#9ca3af' }}
                    dy={8}
                  />
                  <YAxis
                    fontSize={10}
                    tickLine={false}
                    axisLine={false}
                    tick={{ fill: '#9ca3af' }}
                    tickFormatter={v => v === 0 ? '0' : `${Math.round(v / 1000)}k`}
                  />
                  <Tooltip
                    contentStyle={{
                      borderRadius: '8px',
                      border: '1px solid #e5e7eb',
                      boxShadow: '0 4px 16px rgba(0,0,0,0.08)',
                      fontSize: '12px',
                      padding: '8px 12px',
                    }}
                    formatter={(value: number) => [`RWF ${value.toLocaleString()}`, 'Amount']}
                    labelFormatter={label =>
                      new Date(label).toLocaleDateString(undefined, {
                        weekday: 'short', month: 'long', day: 'numeric',
                      })
                    }
                    cursor={{ fill: 'rgba(0,0,0,0.03)' }}
                  />
                  <Bar dataKey="amount" fill="#93c5fd" radius={[3, 3, 0, 0]} maxBarSize={22} />
                </BarChart>
              </ResponsiveContainer>
            ) : (
              <div className="h-full flex flex-col items-center justify-center text-gray-200 dark:text-gray-700 gap-2">
                <BarChart2 className="h-10 w-10" />
                <p className="text-sm text-gray-400 dark:text-gray-500">No loan activity in this period</p>
              </div>
            )}
          </div>
        </div>

        {/* Portfolio Mix */}
        <div className="bg-white dark:bg-[#22262f] border border-gray-200/80 dark:border-white/[0.07] rounded-2xl shadow-sm p-5 flex flex-col">
          <h3 className="text-[14px] font-semibold text-gray-900 dark:text-white">Portfolio Mix</h3>
          <p className="text-[11px] text-gray-400 dark:text-gray-500 mt-0.5 mb-4">
            {totalLoans} loans by status
          </p>

          {/* Donut */}
          <div className="flex justify-center mb-4">
            <div className="relative w-[180px] h-[180px]">
              <PieChart width={180} height={180}>
                <Pie
                  data={mixData.length ? mixData : emptyMix}
                  cx={90}
                  cy={90}
                  innerRadius={58}
                  outerRadius={82}
                  paddingAngle={mixData.length > 1 ? 2 : 0}
                  dataKey="value"
                  strokeWidth={0}
                  startAngle={90}
                  endAngle={-270}
                >
                  {(mixData.length ? mixData : emptyMix).map(entry => (
                    <Cell key={entry.name} fill={entry.color} />
                  ))}
                </Pie>
              </PieChart>
              {/* Center label */}
              <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none">
                <span className="text-[22px] font-bold text-gray-900 dark:text-white leading-none">
                  {collectionRate}%
                </span>
                <span className="text-[9px] font-semibold uppercase tracking-[0.1em] text-gray-400 dark:text-gray-500 mt-0.5">
                  Collected
                </span>
              </div>
            </div>
          </div>

          {/* Legend */}
          <div className="space-y-2.5 mt-auto">
            {([
              { name: 'Paid',    value: breakdown?.paid    ?? 0, color: MIX_COLORS.Paid    },
              { name: 'Pending', value: breakdown?.pending ?? 0, color: MIX_COLORS.Pending },
              { name: 'Overdue', value: breakdown?.overdue ?? 0, color: MIX_COLORS.Overdue },
            ] as const).map(item => (
              <div key={item.name} className="flex items-center gap-2.5">
                <div className="h-2 w-2 rounded-full shrink-0" style={{ backgroundColor: item.color }} />
                <span className="text-[13px] text-gray-600 dark:text-gray-300 flex-1">{item.name}</span>
                <span className="text-[13px] font-semibold text-gray-900 dark:text-white tabular-nums">
                  {item.value}
                </span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* ── Row 4: Top Borrowers + Upcoming & Overdue ── */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">

        {/* Top Borrowers */}
        <div className="bg-white dark:bg-[#22262f] border border-gray-200/80 dark:border-white/[0.07] rounded-2xl shadow-sm p-5">
          <div className="flex items-center justify-between mb-0.5">
            <h3 className="text-[14px] font-semibold text-gray-900 dark:text-white">Top Borrowers</h3>
            <Link
              to="/dashboard/borrowers"
              className="flex items-center gap-0.5 text-[12px] text-gray-400 dark:text-gray-500 hover:text-gray-700 dark:hover:text-gray-200 transition-colors font-medium"
            >
              View all <ChevronRight className="h-3.5 w-3.5" />
            </Link>
          </div>
          <p className="text-[11px] text-gray-400 dark:text-gray-500 mb-4">Most active by loan count</p>

          <div className="space-y-4">
            {summary?.top_borrowers?.length ? (
              summary.top_borrowers.map((borrower, i) => (
                <div key={i} className="flex items-center gap-3">
                  <span className="text-[11px] text-gray-400 dark:text-gray-500 w-5 shrink-0 tabular-nums font-medium text-right">
                    {String(i + 1).padStart(2, '0')}
                  </span>
                  <div
                    className="h-8 w-8 rounded-full flex items-center justify-center text-[11px] font-bold text-white shrink-0"
                    style={{ backgroundColor: avatarColor(borrower.name) }}
                  >
                    {initials(borrower.name)}
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-[13px] font-medium text-gray-900 dark:text-white truncate leading-tight">
                      {borrower.name}
                    </p>
                    <div className="mt-1.5 h-1.5 w-full bg-gray-100 dark:bg-gray-700 rounded-full overflow-hidden">
                      <div
                        className="h-full rounded-full bg-blue-500 transition-all duration-500"
                        style={{ width: `${(borrower.value / maxBorrowerLoans) * 100}%` }}
                      />
                    </div>
                  </div>
                  <span className="text-[12px] font-semibold text-gray-500 dark:text-gray-400 shrink-0 tabular-nums whitespace-nowrap">
                    {borrower.value} loan{borrower.value !== 1 ? 's' : ''}
                  </span>
                </div>
              ))
            ) : (
              <div className="py-10 text-center text-sm text-gray-400 dark:text-gray-500">
                No borrowers found
              </div>
            )}
          </div>
        </div>

        {/* Upcoming & Overdue */}
        <div className="bg-white dark:bg-[#22262f] border border-gray-200/80 dark:border-white/[0.07] rounded-2xl shadow-sm p-5">
          <div className="flex items-center justify-between mb-0.5">
            <div className="flex items-center gap-2">
              <Calendar className="h-4 w-4 text-gray-400 dark:text-gray-500" />
              <h3 className="text-[14px] font-semibold text-gray-900 dark:text-white">Upcoming &amp; Overdue</h3>
            </div>
            <button className="flex items-center gap-1 text-[12px] font-medium text-gray-400 dark:text-gray-500 hover:text-gray-700 dark:hover:text-gray-200 transition-colors">
              <Send className="h-3 w-3" />
              Send reminders
            </button>
          </div>
          <p className="text-[11px] text-gray-400 dark:text-gray-500 mb-4">Next 30 days of repayments</p>

          <div className="space-y-3.5">
            {summary?.upcoming_loans?.length ? (
              summary.upcoming_loans.map((loan, i) => {
                const dueDate  = new Date(loan.due_date);
                const daysLate = Math.floor((today.getTime() - dueDate.getTime()) / 86_400_000);
                return (
                  <div key={i} className="flex items-center gap-3">
                    <div
                      className="h-9 w-9 rounded-full flex items-center justify-center text-[11px] font-bold text-white shrink-0"
                      style={{ backgroundColor: avatarColor(loan.borrower) }}
                    >
                      {initials(loan.borrower)}
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-[13px] font-medium text-gray-900 dark:text-white truncate leading-tight">
                        {loan.borrower}
                      </p>
                      <p className="text-[11px] text-gray-400 dark:text-gray-500 mt-0.5">
                        Due {dueDate.toLocaleDateString(undefined, { month: 'short', day: 'numeric', year: 'numeric' })}
                        {loan.status === 'overdue' && daysLate > 0 && (
                          <span className="ml-1.5 text-red-500 dark:text-red-400 font-semibold">
                            · {daysLate}d late
                          </span>
                        )}
                      </p>
                    </div>
                    <div className="text-right shrink-0">
                      <p className="text-[13px] font-bold text-gray-900 dark:text-white">
                        RWF {loan.amount.toLocaleString()}
                      </p>
                      <span
                        className={`text-[10px] font-semibold px-2 py-0.5 rounded-full inline-block mt-0.5 leading-none ${
                          loan.status === 'overdue'
                            ? 'bg-red-100 text-red-600 dark:bg-red-900/30 dark:text-red-400'
                            : loan.status === 'pending'
                            ? 'bg-gray-100 text-gray-500 dark:bg-gray-700 dark:text-gray-400'
                            : 'bg-blue-100 text-blue-600 dark:bg-blue-900/30 dark:text-blue-400'
                        }`}
                      >
                        {loan.status}
                      </span>
                    </div>
                  </div>
                );
              })
            ) : (
              <div className="py-10 text-center text-sm text-gray-400 dark:text-gray-500">
                No upcoming loans
              </div>
            )}
          </div>
        </div>
      </div>

      </div>
    </>
  );
}