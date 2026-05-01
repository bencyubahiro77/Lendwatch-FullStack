import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAppDispatch, useAppSelector } from '@/store/hooks';
import {
  fetchBorrowers, createBorrower, updateBorrower, deleteBorrower,
} from '@/store/slices/borrowersSlice';
import { BorrowerForm } from '@/features/borrowers/BorrowerForm';
import { DeleteConfirmDialog } from '@/components/shared/DeleteConfirmDialog';
import axiosInstance from '@/config/axios';
import { API_ENDPOINTS } from '@/config/api';
import type { Borrower } from '@/types';
import {
  Search, Plus, Phone, Calendar, MoreHorizontal,
  Send, Pencil, Trash2, ChevronLeft, ChevronRight,
} from 'lucide-react';
import { avatarColor, initials } from '@/utils/dashboardUtils';
import { useToast } from '@/hooks/use-toast';
import { loanMonths, loanProgress, loanId, loanStatusStyle } from '@/utils/loanUtils';
import {
  RISK_BADGE, RISK_DOT, memberSince, computeRisk, generateInsights,
  insightIcon, insightBg,
} from '@/utils/borrowerUtils';
import type { Risk, BorrowerDetail } from '@/utils/borrowerUtils';
import DarkMode from '@/utils/darkmode';

// ── Component ────────────────────────────────────────────────────────────────

export default function BorrowersPage() {
  const dispatch  = useAppDispatch();
  const navigate  = useNavigate();
  const { toast } = useToast();
  const { borrowers, isLoading } = useAppSelector((s) => s.borrowers);
  const { summary }              = useAppSelector((s) => s.dashboard);

  const [search,          setSearch]          = useState('');
  const [page,            setPage]            = useState(1);
  const [selected,        setSelected]        = useState<Borrower | null>(null);
  const [detail,          setDetail]          = useState<BorrowerDetail | null>(null);
  const [detailLoading,   setDetailLoading]   = useState(false);
  const [formOpen,        setFormOpen]        = useState(false);
  const [editingBorrower, setEditingBorrower] = useState<Borrower | null>(null);
  const [deleteOpen,      setDeleteOpen]      = useState(false);
  const [deletingId,      setDeletingId]      = useState<string | null>(null);
  const [isDeleting,      setIsDeleting]      = useState(false);
  const [isSubmitting,    setIsSubmitting]    = useState(false);
  const [menuOpen,        setMenuOpen]        = useState(false);

  const PAGE_LIMIT = 10;

  useEffect(() => { dispatch(fetchBorrowers({})); }, [dispatch]);

  useEffect(() => { setPage(1); }, [search]);

  useEffect(() => {
    if (!selected) return;
    setDetail(null);
    setDetailLoading(true);
    axiosInstance
      .get(API_ENDPOINTS.GET_BORROWER_LOANS(selected.id))
      .then((r) => setDetail(r.data))
      .catch(() => setDetail(null))
      .finally(() => setDetailLoading(false));
  }, [selected]);

  // ── Derived ──────────────────────────────────────────────────────────────

  const filtered   = borrowers.filter(b =>
    b.name.toLowerCase().includes(search.toLowerCase()) ||
    b.phone.includes(search)
  );
  const totalPages = Math.ceil(filtered.length / PAGE_LIMIT);
  const paginated  = filtered.slice((page - 1) * PAGE_LIMIT, page * PAGE_LIMIT);

  const getRiskForList = (b: Borrower): Risk => {
    if (selected?.id === b.id && detail) return computeRisk(detail.loans);
    const up = summary?.upcoming_loans ?? [];
    if (up.some(l => l.borrower === b.name && l.status === 'overdue')) return 'high';
    if (up.some(l => l.borrower === b.name && l.status === 'pending'))  return 'medium';
    return 'low';
  };

  const getLoanCount = (b: Borrower): number | null => {
    if (selected?.id === b.id && detail) return detail.loans.length;
    return summary?.top_borrowers?.find(tb => tb.name === b.name)?.value ?? null;
  };

  const detailRisk    = detail ? computeRisk(detail.loans) : null;
  const totalLifetime = detail?.loans.reduce((s, l) => s + l.amount, 0) ?? 0;
  const outstanding   = detail?.total_owed ?? 0;
  const loanCount     = detail?.loans.length ?? 0;
  const paidCount     = detail?.loans.filter(l => l.status === 'paid').length ?? 0;
  const onTimeRate    = loanCount > 0 ? Math.round((paidCount / loanCount) * 100) : 0;
  const insights      = detail
    ? generateInsights(detail.loans, outstanding, summary?.total_loan_amount ?? 0)
    : [];

  // ── Handlers ─────────────────────────────────────────────────────────────

  const handleFormSubmit = async (data: { name: string; phone: string }) => {
    setIsSubmitting(true);
    try {
      if (editingBorrower) {
        const result = await dispatch(updateBorrower({ id: editingBorrower.id, borrowerData: data })).unwrap();
        if (selected?.id === editingBorrower.id) setSelected((p) => p ? { ...p, ...result } : p);
        toast({ title: 'Borrower updated', description: `${data.name} has been updated.`, variant: 'success' });
      } else {
        await dispatch(createBorrower(data)).unwrap();
        toast({ title: 'Borrower created', description: `${data.name} has been added.`, variant: 'success' });
      }
      await dispatch(fetchBorrowers({}));
      setFormOpen(false);
      setEditingBorrower(null);
    } catch (err: unknown) {
      const message = err instanceof Error ? err.message : 'Something went wrong.';
      toast({ title: 'Error', description: message, variant: 'destructive' });
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleDeleteConfirm = async () => {
    if (!deletingId) return;
    setIsDeleting(true);
    try {
      await dispatch(deleteBorrower(deletingId)).unwrap();
      if (selected?.id === deletingId) setSelected(null);
      toast({ title: 'Borrower deleted', description: 'The borrower has been removed.', variant: 'success' });
      setDeleteOpen(false);
      setDeletingId(null);
    } catch (err: unknown) {
      const message = err instanceof Error ? err.message : 'Something went wrong.';
      toast({ title: 'Error', description: message, variant: 'destructive' });
    } finally {
      setIsDeleting(false);
    }
  };

  // ── Render ────────────────────────────────────────────────────────────────

  return (
    <div className="-mx-4 md:-mx-6">

      {/* ── Sticky page header ── */}
      <div className="sticky top-0 z-20 px-4 md:px-6 pt-5 pb-4 bg-[#f0ede8] dark:bg-[#111318] border-b border-black/[0.06] dark:border-white/[0.05]">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            {/* Mobile back button — visible only when borrower selected */}
            {selected && (
              <button
                onClick={() => setSelected(null)}
                className="md:hidden flex items-center gap-1 text-[13px] font-semibold text-blue-600 dark:text-blue-400 mr-1"
              >
                <ChevronLeft className="h-4 w-4" />
                Back
              </button>
            )}
            <div>
              <p className="text-[12px] text-gray-400 dark:text-gray-500 mb-0.5">
                People · {borrowers.length} active
              </p>
              <h1 className="text-2xl font-bold text-gray-900 dark:text-white tracking-tight">
                Borrowers
              </h1>
            </div>
          </div>
          <span className="hidden lg:flex"><DarkMode /></span>
        </div>
      </div>

      {/* ── Two-panel body ── */}
      {/* Mobile: one panel at a time. md+: side-by-side with fixed height */}
      <div className="flex flex-col md:flex-row md:overflow-hidden md:h-[calc(100vh-130px)] lg:h-[calc(100vh-74px)]">

        {/* ── Left panel — full width on mobile, card on md+ ── */}
        <div className={`
          flex flex-col bg-white dark:bg-[#1a1d27] overflow-hidden
          ${selected ? 'hidden md:flex' : 'flex'}
          w-full md:w-[300px] lg:w-[340px] md:shrink-0
          md:m-6 md:rounded-2xl md:border md:border-gray-200/80 md:dark:border-white/[0.07] md:shadow-sm
          border-b border-gray-100 dark:border-white/[0.06] md:border-b-0
        `}>

          {/* Search + Add */}
          <div className="px-4 pt-5 pb-3 shrink-0">
            <div className="flex items-center gap-2">
              <div className="relative flex-1">
                <Search className="absolute left-2.5 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-gray-400 pointer-events-none" />
                <input
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  placeholder="Search borrowers..."
                  className="w-full pl-8 pr-3 py-[7px] text-[13px] rounded-lg border border-gray-200 dark:border-white/[0.08] bg-gray-50 dark:bg-white/[0.04] text-gray-900 dark:text-white placeholder-gray-400 dark:placeholder-gray-600 focus:outline-none focus:ring-2 focus:ring-blue-500/30 focus:border-blue-400 transition-colors"
                />
              </div>
              <button
                onClick={() => { setEditingBorrower(null); setFormOpen(true); }}
                className="flex items-center gap-1 px-3 py-[7px] text-[12px] font-semibold bg-blue-600 hover:bg-blue-700 text-white rounded-lg transition-colors shrink-0"
              >
                <Plus className="h-3.5 w-3.5" />
                Add
              </button>
            </div>
          </div>

          {/* Count row */}
          <div className="flex items-center justify-between px-4 py-2 border-b border-gray-100 dark:border-white/[0.06] shrink-0">
            <span className="text-[10px] font-bold tracking-[0.1em] uppercase text-gray-400 dark:text-gray-500">
              {filtered.length} Borrowers
            </span>
            <span className="text-[10px] font-semibold tracking-[0.08em] uppercase text-gray-400 dark:text-gray-500">
              Sorted by activity
            </span>
          </div>

          {/* Scrollable list */}
          <div className="flex-1 overflow-y-auto min-h-0">
            {isLoading && !borrowers.length ? (
              <div className="p-3 space-y-1">
                {[1, 2, 3, 4, 5].map((i) => (
                  <div key={i} className="flex items-center gap-3 px-3 py-3 rounded-xl">
                    <div className="h-9 w-9 rounded-full bg-gray-100 dark:bg-white/[0.06] animate-pulse shrink-0" />
                    <div className="flex-1 space-y-2">
                      <div className="h-3 bg-gray-100 dark:bg-white/[0.06] rounded animate-pulse w-2/3" />
                      <div className="h-2.5 bg-gray-100 dark:bg-white/[0.06] rounded animate-pulse w-1/2" />
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="pl-3 pr-2 pt-2 pb-2 space-y-0.5">
                {paginated.map((b) => {
                  const risk       = getRiskForList(b);
                  const count      = getLoanCount(b);
                  const isSelected = selected?.id === b.id;
                  return (
                    <button
                      key={b.id}
                      onClick={() => setSelected(b)}
                      className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-left transition-all border-l-2 ${
                        isSelected
                          ? 'bg-blue-50 dark:bg-blue-900/20 border-blue-500'
                          : 'border-transparent hover:bg-gray-50 dark:hover:bg-white/[0.04]'
                      }`}
                    >
                      <div
                        className="h-9 w-9 rounded-full flex items-center justify-center text-[12px] font-bold text-white shrink-0"
                        style={{ backgroundColor: avatarColor(b.name) }}
                      >
                        {initials(b.name)}
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className="text-[13px] font-semibold text-gray-900 dark:text-white truncate leading-tight">
                          {b.name}
                        </p>
                        <p className="text-[11px] text-gray-400 dark:text-gray-500 truncate mt-0.5">
                          {b.phone}
                          {count != null && <> · {count} loan{count !== 1 ? 's' : ''}</>}
                        </p>
                      </div>
                      <span className={`text-[10px] font-semibold px-2 py-0.5 rounded-full shrink-0 flex items-center gap-1 ${RISK_BADGE[risk]}`}>
                        <span className={`h-1.5 w-1.5 rounded-full shrink-0 ${RISK_DOT[risk]}`} />
                        {risk}
                      </span>
                    </button>
                  );
                })}
                {!filtered.length && (
                  <div className="py-14 text-center text-sm text-gray-400 dark:text-gray-500">
                    No borrowers found
                  </div>
                )}
              </div>
            )}
          </div>

          {/* Pagination */}
          {totalPages > 1 && (
            <div className="shrink-0 flex items-center justify-between px-4 py-3 border-t border-gray-100 dark:border-white/[0.06]">
              <span className="text-[11px] text-gray-400 dark:text-gray-500">
                {(page - 1) * PAGE_LIMIT + 1}–{Math.min(page * PAGE_LIMIT, filtered.length)} of {filtered.length}
              </span>
              <div className="flex items-center gap-1">
                <button
                  onClick={() => setPage((p) => Math.max(1, p - 1))}
                  disabled={page === 1}
                  className="p-1 rounded-lg text-gray-400 hover:text-gray-700 dark:hover:text-gray-200 hover:bg-gray-100 dark:hover:bg-white/[0.06] disabled:opacity-30 disabled:pointer-events-none transition-colors"
                >
                  <ChevronLeft className="h-4 w-4" />
                </button>
                <span className="text-[11px] font-semibold text-gray-600 dark:text-gray-300 px-1 tabular-nums">
                  {page} / {totalPages}
                </span>
                <button
                  onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
                  disabled={page === totalPages}
                  className="p-1 rounded-lg text-gray-400 hover:text-gray-700 dark:hover:text-gray-200 hover:bg-gray-100 dark:hover:bg-white/[0.06] disabled:opacity-30 disabled:pointer-events-none transition-colors"
                >
                  <ChevronRight className="h-4 w-4" />
                </button>
              </div>
            </div>
          )}
        </div>

        {/* ── Right panel — hidden on mobile until borrower selected ── */}
        <div className={`min-w-0 overflow-y-auto bg-[#f0ede8] dark:bg-[#111318] ${selected ? 'flex-1' : 'hidden md:flex md:flex-1 md:items-center md:justify-center'}`}>
          {!selected ? (
            <div className="text-center px-8">
              <div className="h-14 w-14 mx-auto rounded-2xl bg-white dark:bg-white/[0.06] border border-gray-200 dark:border-white/[0.08] flex items-center justify-center mb-4 shadow-sm">
                <Search className="h-6 w-6 text-gray-300 dark:text-gray-600" />
              </div>
              <p className="text-[15px] font-semibold text-gray-600 dark:text-gray-300 mb-1">
                Select a borrower
              </p>
              <p className="text-sm text-gray-400 dark:text-gray-500 max-w-xs">
                Choose from the list to view their profile and loan history
              </p>
            </div>
          ) : (
            <div className="p-6 space-y-4">

              {/* ── Borrower header card ── */}
              <div className="bg-white dark:bg-[#22262f] border border-gray-200/80 dark:border-white/[0.07] rounded-2xl shadow-sm p-5 sm:p-6">

                {/* Row 1: avatar + name + action buttons */}
                <div className="flex items-start gap-3 mb-3">
                  {/* Avatar */}
                  <div
                    className="h-11 w-11 sm:h-14 sm:w-14 rounded-full flex items-center justify-center text-[14px] sm:text-[17px] font-bold text-white shrink-0"
                    style={{ backgroundColor: avatarColor(selected.name) }}
                  >
                    {initials(selected.name)}
                  </div>

                  {/* Name + risk badge */}
                  <div className="flex-1 min-w-0 pt-0.5">
                    <h2 className="text-[16px] sm:text-[19px] font-bold text-gray-900 dark:text-white leading-tight">
                      {selected.name}
                    </h2>
                    {detailRisk && (
                      <span className={`mt-1 inline-flex items-center gap-1 text-[11px] font-semibold px-2 py-0.5 rounded-full ${RISK_BADGE[detailRisk]}`}>
                        <span className={`h-1.5 w-1.5 rounded-full shrink-0 ${RISK_DOT[detailRisk]}`} />
                        {detailRisk} risk
                      </span>
                    )}
                  </div>

                  {/* Actions — icon-only on mobile, labelled on sm+ */}
                  <div className="flex items-center gap-1.5 shrink-0">
                    <button
                      onClick={() => navigate('/dashboard/chat')}
                      className="flex items-center gap-1.5 p-2 sm:px-3 sm:py-1.5 text-[12px] font-semibold text-gray-700 dark:text-gray-200 border border-gray-200 dark:border-white/[0.1] bg-white dark:bg-transparent rounded-lg hover:bg-gray-50 dark:hover:bg-white/[0.05] transition-colors"
                    >
                      <Send className="h-3.5 w-3.5 shrink-0" />
                      <span className="hidden sm:inline">Message</span>
                    </button>
                    <button
                      onClick={() => navigate('/dashboard/loans')}
                      className="flex items-center gap-1.5 p-2 sm:px-3 sm:py-1.5 text-[12px] font-semibold text-white bg-blue-600 hover:bg-blue-700 rounded-lg transition-colors"
                    >
                      <Plus className="h-3.5 w-3.5 shrink-0" />
                      <span className="hidden sm:inline">New loan</span>
                    </button>
                    <div className="relative">
                      <button
                        onClick={() => setMenuOpen((v) => !v)}
                        className="p-2 rounded-lg border border-gray-200 dark:border-white/[0.1] text-gray-500 dark:text-gray-400 hover:bg-gray-50 dark:hover:bg-white/[0.05] transition-colors"
                      >
                        <MoreHorizontal className="h-4 w-4" />
                      </button>
                      {menuOpen && (
                        <>
                          <div className="fixed inset-0 z-10" onClick={() => setMenuOpen(false)} />
                          <div className="absolute right-0 top-full mt-1.5 z-20 w-44 bg-white dark:bg-[#1a1d27] border border-gray-200 dark:border-white/[0.1] rounded-xl shadow-lg py-1.5 overflow-hidden">
                            <button
                              onClick={() => { setEditingBorrower(selected); setFormOpen(true); setMenuOpen(false); }}
                              className="w-full flex items-center gap-2.5 px-3.5 py-2 text-[13px] text-gray-700 dark:text-gray-200 hover:bg-gray-50 dark:hover:bg-white/[0.05] transition-colors"
                            >
                              <Pencil className="h-3.5 w-3.5 text-gray-400" /> Edit borrower
                            </button>
                            <button
                              onClick={() => { setDeletingId(selected.id); setDeleteOpen(true); setMenuOpen(false); }}
                              className="w-full flex items-center gap-2.5 px-3.5 py-2 text-[13px] text-red-600 dark:text-red-400 hover:bg-red-50 dark:hover:bg-red-950/20 transition-colors"
                            >
                              <Trash2 className="h-3.5 w-3.5" /> Delete borrower
                            </button>
                          </div>
                        </>
                      )}
                    </div>
                  </div>
                </div>

                {/* Row 2: contact info — indented to align with name */}
                <div className="flex flex-wrap gap-x-4 gap-y-1 ml-[56px] sm:ml-[68px] mb-5 text-[12px] text-gray-400 dark:text-gray-500">
                  <span className="flex items-center gap-1.5">
                    <Phone className="h-3.5 w-3.5 shrink-0" /> {selected.phone}
                  </span>
                  <span className="flex items-center gap-1.5">
                    <Calendar className="h-3.5 w-3.5 shrink-0" /> Since {memberSince(selected.created_at)}
                  </span>
                </div>

                <div className="border-t border-gray-100 dark:border-white/[0.06] mb-4" />

                {/* Stats — 2 cols on mobile, 4 on sm+ */}
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
                  {[
                    { label: 'Total Lifetime', value: `RWF ${totalLifetime.toLocaleString()}` },
                    { label: 'Outstanding',    value: `RWF ${outstanding.toLocaleString()}`   },
                    { label: 'Loans',          value: `${loanCount} total`                    },
                    { label: 'On-Time Rate',   value: `${onTimeRate}%`                        },
                  ].map((stat) => (
                    <div key={stat.label}>
                      <p className="text-[10px] font-bold tracking-[0.1em] uppercase text-gray-400 dark:text-gray-500 mb-1.5">
                        {stat.label}
                      </p>
                      {detailLoading ? (
                        <div className="h-5 w-20 bg-gray-100 dark:bg-white/[0.08] rounded-lg animate-pulse" />
                      ) : (
                        <p className="text-[16px] sm:text-[18px] font-bold text-gray-900 dark:text-white leading-tight">
                          {stat.value}
                        </p>
                      )}
                    </div>
                  ))}
                </div>
              </div>

              {/* ── Loan history + AI insights ── */}
              <div className="grid grid-cols-1 lg:grid-cols-5 gap-4">

                {/* Loan history */}
                <div className="lg:col-span-3 bg-white dark:bg-[#22262f] border border-gray-200/80 dark:border-white/[0.07] rounded-2xl shadow-sm p-5">
                  <h3 className="text-[14px] font-semibold text-gray-900 dark:text-white mb-4">
                    Loan history
                  </h3>
                  {detailLoading ? (
                    <div className="space-y-5">
                      {[1, 2].map((i) => (
                        <div key={i} className="flex items-start gap-3">
                          <div className="h-3 w-14 bg-gray-100 dark:bg-white/[0.06] rounded animate-pulse mt-1 shrink-0" />
                          <div className="flex-1 space-y-2.5">
                            <div className="h-3 bg-gray-100 dark:bg-white/[0.06] rounded animate-pulse w-3/4" />
                            <div className="h-1.5 bg-gray-100 dark:bg-white/[0.06] rounded-full animate-pulse" />
                          </div>
                        </div>
                      ))}
                    </div>
                  ) : detail?.loans.length ? (
                    <div className="space-y-5">
                      {detail.loans.map((loan) => (
                        <div key={loan.id} className="flex items-start gap-3">
                          <span className="text-[11px] font-mono text-gray-400 dark:text-gray-500 mt-0.5 shrink-0 w-[60px]">
                            {loanId(loan.id)}
                          </span>
                          <div className="flex-1 min-w-0">
                            <div className="flex items-start justify-between gap-3 mb-2">
                              <p className="text-[13px] font-semibold text-gray-900 dark:text-white leading-tight">
                                RWF {loan.amount.toLocaleString()}
                                <span className="text-[12px] font-normal text-gray-400 dark:text-gray-500">
                                  {' · '}{loanMonths(loan.start_date, loan.due_date)}mo
                                  {loan.interest_rate != null && ` · ${loan.interest_rate}%`}
                                </span>
                              </p>
                              <div className="text-right shrink-0">
                                <p className="text-[11px] text-gray-400 dark:text-gray-500 mb-1 whitespace-nowrap">
                                  {loan.due_date
                                    ? new Date(loan.due_date).toLocaleDateString(undefined, { month: 'short', day: 'numeric', year: 'numeric' })
                                    : '—'}
                                </p>
                                <span className={`text-[10px] font-semibold px-2 py-0.5 rounded-full ${loanStatusStyle(loan.status)}`}>
                                  {loan.status}
                                </span>
                              </div>
                            </div>
                            <div className="h-1.5 w-full bg-gray-100 dark:bg-gray-700/60 rounded-full overflow-hidden">
                              <div
                                className="h-full rounded-full bg-blue-500 transition-all duration-700"
                                style={{ width: `${loanProgress(loan)}%` }}
                              />
                            </div>
                          </div>
                        </div>
                      ))}
                    </div>
                  ) : (
                    <div className="py-10 text-center text-sm text-gray-400 dark:text-gray-500">
                      No loans yet
                    </div>
                  )}
                </div>

                {/* AI insights */}
                <div className="lg:col-span-2 bg-white dark:bg-[#22262f] border border-gray-200/80 dark:border-white/[0.07] rounded-2xl shadow-sm p-5">
                  <h3 className="text-[14px] font-semibold text-gray-900 dark:text-white mb-0.5">
                    AI insights
                  </h3>
                  <p className="text-[11px] text-gray-400 dark:text-gray-500 mb-4">
                    Behavioral signals · last 90 days
                  </p>
                  {detailLoading ? (
                    <div className="space-y-3">
                      {[1, 2, 3].map((i) => (
                        <div key={i} className="h-[68px] bg-gray-50 dark:bg-white/[0.03] rounded-xl animate-pulse" />
                      ))}
                    </div>
                  ) : insights.length ? (
                    <div className="space-y-2.5">
                      {insights.map((ins, i) => (
                        <div key={i} className={`flex items-start gap-3 p-3 rounded-xl ${insightBg(ins.type)}`}>
                          <div className="mt-0.5 shrink-0">{insightIcon(ins.type)}</div>
                          <div>
                            <p className="text-[12px] font-semibold text-gray-900 dark:text-white leading-tight">
                              {ins.title}
                            </p>
                            <p className="text-[11px] text-gray-500 dark:text-gray-400 mt-0.5 leading-snug">
                              {ins.description}
                            </p>
                          </div>
                        </div>
                      ))}
                    </div>
                  ) : (
                    <div className="py-8 text-center text-sm text-gray-400 dark:text-gray-500">
                      No insights available yet
                    </div>
                  )}
                </div>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* ── Modals ── */}
      <BorrowerForm
        open={formOpen}
        onClose={() => { setFormOpen(false); setEditingBorrower(null); }}
        onSubmit={handleFormSubmit}
        borrower={editingBorrower}
        loading={isSubmitting}
      />
      <DeleteConfirmDialog
        open={deleteOpen}
        onOpenChange={setDeleteOpen}
        onConfirm={handleDeleteConfirm}
        title="Delete Borrower"
        description="Are you sure you want to delete this borrower? This action cannot be undone and will affect all related loans."
        isLoading={isDeleting}
      />
    </div>
  );
}
