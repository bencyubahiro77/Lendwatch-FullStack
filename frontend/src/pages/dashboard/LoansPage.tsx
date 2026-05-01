import { useEffect, useState, useMemo } from 'react';
import { useAppDispatch, useAppSelector } from '@/store/hooks';
import {
  fetchLoans, createLoan, updateLoan, deleteLoan,
  invalidateCache, isCacheValid as isLoansCacheValid,
} from '@/store/slices/loansSlice';
import { fetchBorrowers, isCacheValid as isBorrowersCacheValid } from '@/store/slices/borrowersSlice';
import type { Loan, LoanFormData } from '@/types';
import { LoanForm } from '@/features/loans/LoanForm';
import { DeleteConfirmDialog } from '@/components/shared/DeleteConfirmDialog';
import { ExportButton } from '@/components/shared/ExportButton';
import DarkMode from '@/utils/darkmode';
import {
  LOAN_STATUS_FILTERS, LOAN_EXPORT_COLUMNS, PAGE_SIZES,
  formatRWF, computeLoanStats,
  SummaryCard, SortableHeader, LoanRow, LoanCard,
  type LoanStatusKey,
} from '@/utils/loanUtils';
import { Search, RefreshCw, Plus, Filter } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';

export default function LoansPage() {
  const dispatch = useAppDispatch();
  const { toast } = useToast();
  const { loans, isLoading, lastFetched }             = useAppSelector((s) => s.loans);
  const { borrowers, lastFetched: borrowersFetched }  = useAppSelector((s) => s.borrowers);

  // ── Local state ──
  const [statusFilter, setStatusFilter] = useState<LoanStatusKey>('all');
  const [search,       setSearch]       = useState('');
  const [expandedId,   setExpandedId]   = useState<string | null>(null);
  const [page,         setPage]         = useState(1);
  const [pageSize,     setPageSize]     = useState(10);
  const [sortBy,       setSortBy]       = useState<string | null>(null);
  const [sortOrder,    setSortOrder]    = useState<'asc' | 'desc'>('asc');

  const [formOpen,     setFormOpen]     = useState(false);
  const [editingLoan,  setEditingLoan]  = useState<Loan | null>(null);
  const [deleteOpen,   setDeleteOpen]   = useState(false);
  const [deletingId,   setDeletingId]   = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isDeleting,   setIsDeleting]   = useState(false);

  // ── Fetch on mount ──
  useEffect(() => {
    if (!isLoansCacheValid(lastFetched))          dispatch(fetchLoans({}));
    if (!isBorrowersCacheValid(borrowersFetched)) dispatch(fetchBorrowers({}));
  }, [dispatch, lastFetched, borrowersFetched]);

  // ── Derived data ──
  const filtered = useMemo(() => {
    const q = search.toLowerCase();
    let result = loans.filter((l) => {
      const matchStatus = statusFilter === 'all' || (l.status as string) === statusFilter;
      const matchSearch = !q
        || l.borrower?.name.toLowerCase().includes(q)
        || `LN-${String(l.id).padStart(4, '0')}`.toLowerCase().includes(q)
        || String(l.amount).includes(q);
      return matchStatus && matchSearch;
    });

    if (sortBy) {
      result = [...result].sort((a, b) => {
        let aVal: string | number = '';
        let bVal: string | number = '';
        switch (sortBy) {
          case 'borrower':      aVal = a.borrower?.name ?? '';  bVal = b.borrower?.name ?? '';  break;
          case 'id':            aVal = a.id;                    bVal = b.id;                    break;
          case 'amount':        aVal = a.amount;                bVal = b.amount;                break;
          case 'interest_rate': aVal = a.interest_rate ?? 0;    bVal = b.interest_rate ?? 0;    break;
          case 'due_date':      aVal = a.due_date ?? '';        bVal = b.due_date ?? '';        break;
          case 'status':        aVal = a.status as string;      bVal = b.status as string;      break;
        }
        const cmp = typeof aVal === 'number'
          ? aVal - (bVal as number)
          : String(aVal).localeCompare(String(bVal));
        return sortOrder === 'asc' ? cmp : -cmp;
      });
    }

    return result;
  }, [loans, statusFilter, search, sortBy, sortOrder]);

  const stats  = useMemo(() => computeLoanStats(filtered, loans), [filtered, loans]);
  const counts = useMemo(() => {
    const c: Record<string, number> = { all: loans.length };
    for (const l of loans) c[l.status as string] = (c[l.status as string] ?? 0) + 1;
    return c;
  }, [loans]);

  const totalPages = Math.max(1, Math.ceil(filtered.length / pageSize));
  const safePage   = Math.min(page, totalPages);
  const paginated  = filtered.slice((safePage - 1) * pageSize, safePage * pageSize);

  useEffect(() => { setPage(1); }, [statusFilter, search]);

  // ── Handlers ──
  const handleSort = (col: string) => {
    if (sortBy === col) setSortOrder((o) => (o === 'asc' ? 'desc' : 'asc'));
    else { setSortBy(col); setSortOrder('asc'); }
  };

  const handleRefresh = () => {
    dispatch(invalidateCache());
    dispatch(fetchLoans({}));
  };

  const handleToggleExpand = (id: string) =>
    setExpandedId((prev) => (prev === id ? null : id));

  const handleEdit = (loan: Loan) => { setEditingLoan(loan); setFormOpen(true); };

  const handleDelete = (id: string) => { setDeletingId(id); setDeleteOpen(true); };

  const handleFormSubmit = async (data: LoanFormData) => {
    setIsSubmitting(true);
    const payload: Partial<Loan> = {
      borrower_id:   data.borrower_id,
      amount:        Number(data.amount),
      interest_rate: data.interest_rate !== undefined && data.interest_rate !== ''
        ? Number(data.interest_rate)
        : undefined,
      due_date: data.due_date,
      status:   data.status,
    };
    try {
      if (editingLoan) {
        await dispatch(updateLoan({ id: editingLoan.id, loanData: payload })).unwrap();
        toast({ title: 'Loan updated', description: 'The loan has been updated.', variant: 'success' });
      } else {
        await dispatch(createLoan(payload)).unwrap();
        toast({ title: 'Loan created', description: 'New loan has been added.', variant: 'success' });
      }
      dispatch(invalidateCache());
      await dispatch(fetchLoans({}));
      setFormOpen(false);
      setEditingLoan(null);
    } catch (err: unknown) {
      const message = err instanceof Error ? err.message : 'Something went wrong.';
      toast({ title: 'Error', description: message, variant: 'destructive' });
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleConfirmDelete = async () => {
    if (!deletingId) return;
    setIsDeleting(true);
    try {
      await dispatch(deleteLoan(deletingId)).unwrap();
      toast({ title: 'Loan deleted', description: 'The loan has been removed.', variant: 'success' });
    } catch (err: unknown) {
      const message = err instanceof Error ? err.message : 'Something went wrong.';
      toast({ title: 'Error', description: message, variant: 'destructive' });
    } finally {
      setIsDeleting(false);
      setDeleteOpen(false);
      setDeletingId(null);
    }
  };

  // ── Render ──
  return (
    <div className="-mx-4 md:-mx-6">

      {/* ── Sticky header ── */}
      <div className="sticky top-0 z-20 px-4 md:px-6 pt-5 pb-4 bg-[#f0ede8] dark:bg-[#111318] border-b border-black/[0.06] dark:border-white/[0.05]">
        <div className="flex items-center justify-between">
          <div>
            <p className="text-[12px] text-gray-400 dark:text-gray-500 mb-0.5">
              Portfolio · {loans.length} total records
            </p>
            <h1 className="text-2xl font-bold text-gray-900 dark:text-white tracking-tight">Loans</h1>
          </div>
          <span className="hidden lg:flex"><DarkMode /></span>
        </div>
      </div>

      <div className="px-4 md:px-6 py-5 space-y-5">

        {/* ── Filter bar ── */}
        <div className="flex flex-col gap-3">

          {/* Status pills */}
          <div className="flex items-center gap-1.5 flex-wrap">
            {LOAN_STATUS_FILTERS.map(({ key, label }) => {
              const count  = key === 'all' ? loans.length : (counts[key] ?? 0);
              const active = statusFilter === key;
              return (
                <button
                  key={key}
                  onClick={() => setStatusFilter(key)}
                  className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-[13px] font-semibold transition-colors ${
                    active
                      ? 'bg-gray-900 dark:bg-white text-white dark:text-gray-900'
                      : 'bg-white dark:bg-white/[0.06] text-gray-600 dark:text-gray-300 border border-gray-200 dark:border-white/[0.08] hover:bg-gray-50 dark:hover:bg-white/[0.1]'
                  }`}
                >
                  {label}
                  <span className={`text-[11px] font-bold px-1.5 py-0.5 rounded-full leading-none ${
                    active
                      ? 'bg-white/20 dark:bg-black/20 text-white dark:text-gray-900'
                      : 'bg-gray-100 dark:bg-white/[0.08] text-gray-500 dark:text-gray-400'
                  }`}>
                    {count}
                  </span>
                </button>
              );
            })}
          </div>

          {/* Search + actions */}
          <div className="flex items-center gap-2 flex-wrap">
            <div className="flex-1 min-w-[200px] relative">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-gray-400" />
              <input
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search loans, borrowers, ID..."
                className="w-full pl-9 pr-3 py-2 text-[13px] bg-white dark:bg-[#1a1d27] border border-gray-200 dark:border-white/[0.08] rounded-lg text-gray-900 dark:text-white placeholder-gray-400 dark:placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-400 transition-colors"
              />
            </div>

            {/* Filter — placeholder until advanced filters are built */}
            <button
              disabled
              title="Advanced filters coming soon"
              className="p-2 rounded-lg border border-gray-200 dark:border-white/[0.08] bg-white dark:bg-[#1a1d27] text-gray-500 dark:text-gray-400 opacity-40 cursor-not-allowed"
            >
              <Filter className="h-3.5 w-3.5" />
            </button>

            <button
              onClick={handleRefresh}
              disabled={isLoading}
              title="Refresh"
              className="p-2 rounded-lg border border-gray-200 dark:border-white/[0.08] bg-white dark:bg-[#1a1d27] text-gray-500 dark:text-gray-400 hover:bg-gray-50 dark:hover:bg-white/[0.05] disabled:opacity-40 transition-colors"
            >
              <RefreshCw className={`h-3.5 w-3.5 ${isLoading ? 'animate-spin' : ''}`} />
            </button>

            <ExportButton
              data={filtered}
              columns={LOAN_EXPORT_COLUMNS}
              filename="loans"
              pdfTitle="Loans Report — Credora"
              disabled={isLoading}
            />

            <button
              onClick={() => { setEditingLoan(null); setFormOpen(true); }}
              className="inline-flex items-center gap-1.5 px-4 py-2 text-[13px] font-semibold bg-blue-600 hover:bg-blue-700 text-white rounded-lg transition-colors"
            >
              <Plus className="h-4 w-4" /> New loan
            </button>
          </div>
        </div>

        {/* ── Summary cards ── */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
          <SummaryCard
            label="Showing"
            value={`${stats.count} loan${stats.count !== 1 ? 's' : ''}`}
            sub={`of ${stats.totalLoans} total`}
          />
          <SummaryCard
            label="Total principal"
            value={formatRWF(stats.principal)}
            sub="across filtered"
          />
          <SummaryCard
            label="Outstanding"
            value={formatRWF(stats.outstanding)}
            sub="unpaid balance"
          />
          <SummaryCard
            label="Avg. progress"
            value={`${stats.avgProgress}%`}
            sub="weighted by loan"
          />
        </div>

        {/* ── Desktop table ── */}
        {isLoading && loans.length === 0 ? (
          <div className="hidden md:flex items-center justify-center py-20">
            <RefreshCw className="h-6 w-6 text-gray-300 dark:text-gray-600 animate-spin" />
          </div>
        ) : (
          <div className="hidden md:block bg-white dark:bg-[#1a1d27] border border-gray-200/80 dark:border-white/[0.07] rounded-2xl overflow-hidden shadow-sm">
            <table className="w-full">
              <thead>
                <tr className="border-b border-gray-100 dark:border-white/[0.06]">
                  {([
                    { label: 'Borrower',  col: 'borrower',      px: 'px-4' },
                    { label: 'Loan ID',   col: 'id',            px: 'px-3' },
                    { label: 'Principal', col: 'amount',        px: 'px-3' },
                    { label: 'Rate',      col: 'interest_rate', px: 'px-3' },
                    { label: 'Progress',  col: null,            px: 'px-3' },
                    { label: 'Due',       col: 'due_date',      px: 'px-3' },
                    { label: 'Status',    col: 'status',        px: 'px-3' },
                    { label: '',          col: null,            px: 'px-3' },
                  ] as { label: string; col: string | null; px: string }[]).map(({ label, col, px }) => (
                    <th
                      key={label || 'expand'}
                      className={`${px} py-3 text-left text-[11px] font-bold tracking-[0.06em] uppercase text-gray-400 dark:text-gray-500 whitespace-nowrap`}
                    >
                      {col
                        ? <SortableHeader col={col} label={label} sortBy={sortBy} sortOrder={sortOrder} onSort={handleSort} />
                        : label
                      }
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {paginated.length === 0 ? (
                  <tr>
                    <td colSpan={8} className="py-16 text-center text-[13px] text-gray-400 dark:text-gray-500">
                      No loans found.
                    </td>
                  </tr>
                ) : (
                  paginated.map((loan) => (
                    <LoanRow
                      key={loan.id}
                      loan={loan}
                      isExpanded={expandedId === loan.id}
                      onToggle={handleToggleExpand}
                      onEdit={handleEdit}
                      onDelete={handleDelete}
                    />
                  ))
                )}
              </tbody>
            </table>

            {/* Table footer */}
            <div className="flex items-center justify-between px-4 py-3 border-t border-gray-100 dark:border-white/[0.06]">
              <p className="text-[12px] text-gray-400 dark:text-gray-500">
                Showing {filtered.length === 0 ? 0 : (safePage - 1) * pageSize + 1}–{Math.min(safePage * pageSize, filtered.length)} of {filtered.length} loans
              </p>
              <div className="flex items-center gap-3">
                <select
                  value={pageSize}
                  onChange={(e) => { setPageSize(Number(e.target.value)); setPage(1); }}
                  className="text-[12px] bg-white dark:bg-[#1a1d27] border border-gray-200 dark:border-white/[0.08] rounded-lg px-2 py-1 text-gray-700 dark:text-gray-200 focus:outline-none"
                >
                  {PAGE_SIZES.map((s) => (
                    <option key={s} value={s}>{s} / p</option>
                  ))}
                </select>
                <div className="flex items-center gap-1">
                  <button
                    onClick={() => setPage((p) => Math.max(1, p - 1))}
                    disabled={safePage === 1}
                    className="px-2.5 py-1 text-[12px] font-semibold text-gray-600 dark:text-gray-300 border border-gray-200 dark:border-white/[0.08] rounded-lg hover:bg-gray-50 dark:hover:bg-white/[0.05] disabled:opacity-40 transition-colors"
                  >
                    ‹ Prev
                  </button>
                  <span className="px-3 py-1 text-[12px] font-bold bg-blue-600 text-white rounded-lg min-w-[32px] text-center">
                    {safePage}
                  </span>
                  <button
                    onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
                    disabled={safePage === totalPages}
                    className="px-2.5 py-1 text-[12px] font-semibold text-gray-600 dark:text-gray-300 border border-gray-200 dark:border-white/[0.08] rounded-lg hover:bg-gray-50 dark:hover:bg-white/[0.05] disabled:opacity-40 transition-colors"
                  >
                    Next ›
                  </button>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* ── Mobile card list ── */}
        <div className="md:hidden space-y-3">
          {isLoading && loans.length === 0 ? (
            <div className="flex items-center justify-center py-20">
              <RefreshCw className="h-6 w-6 text-gray-300 dark:text-gray-600 animate-spin" />
            </div>
          ) : paginated.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-16 text-center">
              <p className="text-[13px] text-gray-400 dark:text-gray-500">No loans found.</p>
            </div>
          ) : (
            paginated.map((loan) => (
              <LoanCard
                key={loan.id}
                loan={loan}
                isExpanded={expandedId === loan.id}
                onToggle={handleToggleExpand}
                onEdit={handleEdit}
                onDelete={handleDelete}
              />
            ))
          )}

          {paginated.length > 0 && (
            <div className="flex items-center justify-between pt-2">
              <p className="text-[11px] text-gray-400 dark:text-gray-500">
                {filtered.length === 0 ? 0 : (safePage - 1) * pageSize + 1}–{Math.min(safePage * pageSize, filtered.length)} of {filtered.length}
              </p>
              <div className="flex items-center gap-1">
                <button
                  onClick={() => setPage((p) => Math.max(1, p - 1))}
                  disabled={safePage === 1}
                  className="px-3 py-1.5 text-[12px] font-semibold text-gray-600 dark:text-gray-300 border border-gray-200 dark:border-white/[0.08] rounded-lg disabled:opacity-40"
                >
                  ‹ Prev
                </button>
                <span className="px-3 py-1.5 text-[12px] font-bold bg-blue-600 text-white rounded-lg">
                  {safePage}
                </span>
                <button
                  onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
                  disabled={safePage === totalPages}
                  className="px-3 py-1.5 text-[12px] font-semibold text-gray-600 dark:text-gray-300 border border-gray-200 dark:border-white/[0.08] rounded-lg disabled:opacity-40"
                >
                  Next ›
                </button>
              </div>
            </div>
          )}
        </div>

      </div>

      {/* ── Dialogs ── */}
      <LoanForm
        open={formOpen}
        onClose={() => { setFormOpen(false); setEditingLoan(null); }}
        onSubmit={handleFormSubmit}
        loan={editingLoan}
        borrowers={borrowers}
        loading={isSubmitting}
      />
      <DeleteConfirmDialog
        open={deleteOpen}
        onOpenChange={setDeleteOpen}
        onConfirm={handleConfirmDelete}
        title="Delete Loan"
        description="Are you sure you want to delete this loan? This action cannot be undone."
        isLoading={isDeleting}
      />
    </div>
  );
}
