import { useEffect, useState } from 'react';
import { useAppDispatch, useAppSelector } from '@/store/hooks';
import {
  fetchUsers, deleteUser, updateUser, isCacheValid, invalidateCache,
} from '@/store/slices/usersSlice';
import { UserForm } from '@/features/users/UserForm';
import { DeleteConfirmDialog } from '@/components/shared/DeleteConfirmDialog';
import type { User } from '@/types';
import { Search, RefreshCw, Phone, Mail, Pencil, MoreHorizontal, Trash2 } from 'lucide-react';
import { avatarColor, initials } from '@/utils/dashboardUtils';
import { USER_ROLES, ROLE_BADGE, ROLE_DOT, isUserActive, formatJoinedDate } from '@/utils/userUtils';
import DarkMode from '@/utils/darkmode';

const PAGE_LIMIT = 10;

export default function UsersPage() {
  const dispatch = useAppDispatch();
  const { users, isLoading, lastFetched } = useAppSelector((s) => s.users);

  const [search,       setSearch]       = useState('');
  const [roleFilter,   setRoleFilter]   = useState('All');
  const [page,         setPage]         = useState(1);
  const [formOpen,     setFormOpen]     = useState(false);
  const [editingUser,  setEditingUser]  = useState<User | null>(null);
  const [deleteOpen,   setDeleteOpen]   = useState(false);
  const [deletingId,   setDeletingId]   = useState<string | null>(null);
  const [isDeleting,   setIsDeleting]   = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [menuOpenId,   setMenuOpenId]   = useState<string | null>(null);

  useEffect(() => {
    if (!isCacheValid(lastFetched)) dispatch(fetchUsers({}));
  }, [dispatch, lastFetched]);

  useEffect(() => { setPage(1); }, [search, roleFilter]);

  const handleRefresh = () => {
    dispatch(invalidateCache());
    dispatch(fetchUsers({}));
  };

  // ── Derived ───────────────────────────────────────────────────────────────

  const filtered = users.filter((u) => {
    const q = search.toLowerCase();
    const matchSearch =
      u.full_name.toLowerCase().includes(q) ||
      u.email.toLowerCase().includes(q) ||
      (u.phone_number ?? '').includes(search);
    const matchRole = roleFilter === 'All' || u.role === roleFilter;
    return matchSearch && matchRole;
  });

  const totalPages = Math.ceil(filtered.length / PAGE_LIMIT);
  const paginated  = filtered.slice((page - 1) * PAGE_LIMIT, page * PAGE_LIMIT);

  // ── Handlers ──────────────────────────────────────────────────────────────

  const handleFormSubmit = async (data: { full_name: string; email: string }) => {
    if (!editingUser) return;
    setIsSubmitting(true);
    try {
      await dispatch(updateUser({ id: editingUser.id, userData: data })).unwrap();
      setFormOpen(false);
      setEditingUser(null);
      dispatch(invalidateCache());
      dispatch(fetchUsers({}));
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleDeleteConfirm = async () => {
    if (!deletingId) return;
    setIsDeleting(true);
    try {
      await dispatch(deleteUser(deletingId)).unwrap();
      setDeleteOpen(false);
      setDeletingId(null);
    } finally {
      setIsDeleting(false);
    }
  };

  const openEdit = (user: User) => {
    setEditingUser(user);
    setFormOpen(true);
    setMenuOpenId(null);
  };

  const openDelete = (id: string) => {
    setDeletingId(id);
    setDeleteOpen(true);
    setMenuOpenId(null);
  };

  // ── Render ────────────────────────────────────────────────────────────────

  return (
    <div className="-mx-4 md:-mx-6">

      {/* ── Sticky page header ── */}
      <div className="sticky top-0 z-20 px-4 md:px-6 pt-5 pb-4 bg-[#f0ede8] dark:bg-[#111318] border-b border-black/[0.06] dark:border-white/[0.05]">
        <div className="flex items-center justify-between">
          <div>
            <p className="text-[12px] text-gray-400 dark:text-gray-500 mb-0.5">
              Workspace · Access &amp; roles
            </p>
            <h1 className="text-2xl font-bold text-gray-900 dark:text-white tracking-tight">
              Users
            </h1>
          </div>
          <span className="hidden lg:flex"><DarkMode /></span>
        </div>
      </div>

      {/* ── Content ── */}
      <div className="px-4 md:px-6 py-6 space-y-4">

        {/* ── Filter pills + search + refresh ── */}
        <div className="flex flex-col sm:flex-row sm:items-center gap-3">

          {/* Role pills */}
          <div className="flex items-center gap-1.5 flex-wrap">
            {USER_ROLES.map((role) => (
              <button
                key={role}
                onClick={() => setRoleFilter(role)}
                className={`px-3.5 py-1.5 rounded-full text-[13px] font-semibold transition-colors ${
                  roleFilter === role
                    ? 'bg-gray-900 dark:bg-white text-white dark:text-gray-900'
                    : 'bg-white dark:bg-white/[0.06] text-gray-600 dark:text-gray-300 border border-gray-200 dark:border-white/[0.08] hover:bg-gray-50 dark:hover:bg-white/[0.1]'
                }`}
              >
                {role}
              </button>
            ))}
          </div>

          {/* Search + refresh */}
          <div className="flex items-center gap-2 sm:ml-auto">
            <div className="relative flex-1 sm:flex-none">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-gray-400 pointer-events-none" />
              <input
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search users..."
                className="w-full sm:w-[190px] pl-9 pr-3 py-[7px] text-[13px] rounded-lg border border-gray-200 dark:border-white/[0.08] bg-white dark:bg-white/[0.04] text-gray-900 dark:text-white placeholder-gray-400 dark:placeholder-gray-600 focus:outline-none focus:ring-2 focus:ring-blue-500/30 focus:border-blue-400 transition-colors"
              />
            </div>
            <button
              onClick={handleRefresh}
              title="Refresh"
              className="shrink-0 p-[7px] rounded-lg border border-gray-200 dark:border-white/[0.08] bg-white dark:bg-white/[0.04] text-gray-500 dark:text-gray-400 hover:bg-gray-50 dark:hover:bg-white/[0.08] transition-colors"
            >
              <RefreshCw className={`h-4 w-4 ${isLoading ? 'animate-spin' : ''}`} />
            </button>
          </div>
        </div>

        {/* ── Card (wraps both table on md+ and card list on mobile) ── */}
        <div className="bg-white dark:bg-[#1a1d27] rounded-2xl border border-gray-200/80 dark:border-white/[0.07] shadow-sm overflow-hidden">

          {/* ── MOBILE: card list (hidden on md+) ── */}
          <div className="divide-y divide-gray-50 dark:divide-white/[0.04] md:hidden">
            {isLoading && !users.length ? (
              Array.from({ length: 4 }).map((_, i) => (
                <div key={i} className="flex items-center gap-3 px-4 py-4">
                  <div className="h-10 w-10 rounded-full bg-gray-100 dark:bg-white/[0.06] animate-pulse shrink-0" />
                  <div className="flex-1 space-y-2">
                    <div className="h-3 w-32 bg-gray-100 dark:bg-white/[0.06] rounded animate-pulse" />
                    <div className="h-2.5 w-24 bg-gray-100 dark:bg-white/[0.06] rounded animate-pulse" />
                  </div>
                  <div className="h-5 w-14 bg-gray-100 dark:bg-white/[0.06] rounded-full animate-pulse" />
                </div>
              ))
            ) : paginated.length ? (
              paginated.map((user) => {
                const active    = isUserActive(user);
                const roleBadge = ROLE_BADGE[user.role] ?? 'bg-gray-100 text-gray-600 dark:bg-white/[0.08] dark:text-gray-400';
                const roleDot   = ROLE_DOT[user.role]   ?? 'bg-gray-400';
                return (
                  <div key={user.id} className="px-4 py-3.5 flex items-center gap-3">
                    {/* Avatar */}
                    <div
                      className="h-10 w-10 rounded-full flex items-center justify-center text-[12px] font-bold text-white shrink-0"
                      style={{ backgroundColor: avatarColor(user.full_name) }}
                    >
                      {initials(user.full_name)}
                    </div>

                    {/* Name + email */}
                    <div className="flex-1 min-w-0">
                      <p className="text-[13px] font-semibold text-gray-900 dark:text-white truncate leading-tight">
                        {user.full_name}
                      </p>
                      <p className="text-[11px] text-gray-400 dark:text-gray-500 truncate mt-0.5">
                        {user.email}
                      </p>
                      <div className="flex items-center gap-2 mt-1.5">
                        <span className={`inline-flex items-center gap-1 text-[10px] font-semibold px-2 py-0.5 rounded-full ${roleBadge}`}>
                          <span className={`h-1.5 w-1.5 rounded-full shrink-0 ${roleDot}`} />
                          {user.role}
                        </span>
                        <span className={`inline-flex items-center gap-1 text-[10px] font-semibold px-2 py-0.5 rounded-full ${
                          active
                            ? 'bg-emerald-100 text-emerald-700 dark:bg-emerald-900/30 dark:text-emerald-400'
                            : 'bg-gray-100 text-gray-500 dark:bg-white/[0.08] dark:text-gray-400'
                        }`}>
                          <span className={`h-1.5 w-1.5 rounded-full shrink-0 ${active ? 'bg-emerald-500' : 'bg-gray-400'}`} />
                          {active ? 'Active' : 'Inactive'}
                        </span>
                      </div>
                    </div>

                    {/* Actions */}
                    <div className="flex items-center gap-1 shrink-0">
                      <button
                        onClick={() => openEdit(user)}
                        className="p-1.5 rounded-lg text-gray-400 hover:text-gray-700 dark:hover:text-gray-200 hover:bg-gray-100 dark:hover:bg-white/[0.06] transition-colors"
                      >
                        <Pencil className="h-3.5 w-3.5" />
                      </button>
                      <button
                        onClick={() => openDelete(user.id)}
                        className="p-1.5 rounded-lg text-gray-400 hover:text-red-600 dark:hover:text-red-400 hover:bg-red-50 dark:hover:bg-red-950/20 transition-colors"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  </div>
                );
              })
            ) : (
              <div className="py-14 text-center text-sm text-gray-400 dark:text-gray-500">
                No users found
              </div>
            )}
          </div>

          {/* ── DESKTOP: full table (hidden below md) ── */}
          <table className="hidden md:table w-full">
            <thead>
              <tr className="border-b border-gray-100 dark:border-white/[0.06]">
                {['Name', 'Contact', 'Role', 'Status', 'Joined', ''].map((col) => (
                  <th
                    key={col}
                    className="px-5 py-3.5 text-left text-[10px] font-bold tracking-[0.1em] uppercase text-gray-400 dark:text-gray-500"
                  >
                    {col}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {isLoading && !users.length ? (
                Array.from({ length: 4 }).map((_, i) => (
                  <tr key={i} className="border-b border-gray-50 dark:border-white/[0.03]">
                    <td className="px-5 py-4">
                      <div className="flex items-center gap-3">
                        <div className="h-9 w-9 rounded-full bg-gray-100 dark:bg-white/[0.06] animate-pulse shrink-0" />
                        <div className="space-y-1.5">
                          <div className="h-3 w-32 bg-gray-100 dark:bg-white/[0.06] rounded animate-pulse" />
                          <div className="h-2.5 w-24 bg-gray-100 dark:bg-white/[0.06] rounded animate-pulse" />
                        </div>
                      </div>
                    </td>
                    {[1, 2, 3, 4, 5].map((j) => (
                      <td key={j} className="px-5 py-4">
                        <div className="h-3 w-20 bg-gray-100 dark:bg-white/[0.06] rounded animate-pulse" />
                      </td>
                    ))}
                  </tr>
                ))
              ) : paginated.length ? (
                paginated.map((user) => {
                  const active    = isUserActive(user);
                  const roleBadge = ROLE_BADGE[user.role] ?? 'bg-gray-100 text-gray-600 dark:bg-white/[0.08] dark:text-gray-400';
                  const roleDot   = ROLE_DOT[user.role]   ?? 'bg-gray-400';
                  return (
                    <tr
                      key={user.id}
                      className="border-b border-gray-50 dark:border-white/[0.03] last:border-b-0 hover:bg-gray-50/50 dark:hover:bg-white/[0.02] transition-colors"
                    >
                      {/* Name */}
                      <td className="px-5 py-4">
                        <div className="flex items-center gap-3">
                          <div
                            className="h-9 w-9 rounded-full flex items-center justify-center text-[12px] font-bold text-white shrink-0"
                            style={{ backgroundColor: avatarColor(user.full_name) }}
                          >
                            {initials(user.full_name)}
                          </div>
                          <div className="min-w-0">
                            <p className="text-[13px] font-semibold text-gray-900 dark:text-white leading-tight truncate">
                              {user.full_name}
                            </p>
                            <p className="text-[11px] text-gray-400 dark:text-gray-500 truncate">
                              {user.email}
                            </p>
                          </div>
                        </div>
                      </td>

                      {/* Contact */}
                      <td className="px-5 py-4">
                        <div className="space-y-1">
                          {user.phone_number && (
                            <div className="flex items-center gap-1.5 text-[12px] text-gray-500 dark:text-gray-400">
                              <Phone className="h-3 w-3 shrink-0 text-gray-400" />
                              {user.phone_number}
                            </div>
                          )}
                          <div className="flex items-center gap-1.5 text-[12px] text-gray-500 dark:text-gray-400">
                            <Mail className="h-3 w-3 shrink-0 text-gray-400" />
                            {user.email}
                          </div>
                        </div>
                      </td>

                      {/* Role */}
                      <td className="px-5 py-4">
                        <span className={`inline-flex items-center gap-1.5 text-[11px] font-semibold px-2.5 py-1 rounded-full ${roleBadge}`}>
                          <span className={`h-1.5 w-1.5 rounded-full shrink-0 ${roleDot}`} />
                          {user.role}
                        </span>
                      </td>

                      {/* Status */}
                      <td className="px-5 py-4">
                        <span className={`inline-flex items-center gap-1.5 text-[11px] font-semibold px-2.5 py-1 rounded-full ${
                          active
                            ? 'bg-emerald-100 text-emerald-700 dark:bg-emerald-900/30 dark:text-emerald-400'
                            : 'bg-gray-100 text-gray-500 dark:bg-white/[0.08] dark:text-gray-400'
                        }`}>
                          <span className={`h-1.5 w-1.5 rounded-full shrink-0 ${active ? 'bg-emerald-500' : 'bg-gray-400'}`} />
                          {active ? 'Active' : 'Inactive'}
                        </span>
                      </td>

                      {/* Joined */}
                      <td className="px-5 py-4 whitespace-nowrap">
                        <span className="text-[12px] text-gray-500 dark:text-gray-400">
                          {formatJoinedDate(user.created_at)}
                        </span>
                      </td>

                      {/* Actions */}
                      <td className="px-5 py-4">
                        <div className="flex items-center gap-1 justify-end">
                          <button
                            onClick={() => openEdit(user)}
                            className="p-1.5 rounded-lg text-gray-400 hover:text-gray-700 dark:hover:text-gray-200 hover:bg-gray-100 dark:hover:bg-white/[0.06] transition-colors"
                            title="Edit"
                          >
                            <Pencil className="h-3.5 w-3.5" />
                          </button>
                          <div className="relative">
                            <button
                              onClick={() => setMenuOpenId(menuOpenId === user.id ? null : user.id)}
                              className="p-1.5 rounded-lg text-gray-400 hover:text-gray-700 dark:hover:text-gray-200 hover:bg-gray-100 dark:hover:bg-white/[0.06] transition-colors"
                            >
                              <MoreHorizontal className="h-4 w-4" />
                            </button>
                            {menuOpenId === user.id && (
                              <>
                                <div className="fixed inset-0 z-10" onClick={() => setMenuOpenId(null)} />
                                <div className="absolute right-0 top-full mt-1.5 z-20 w-40 bg-white dark:bg-[#1a1d27] border border-gray-200 dark:border-white/[0.1] rounded-xl shadow-lg py-1.5 overflow-hidden">
                                  <button
                                    onClick={() => openEdit(user)}
                                    className="w-full flex items-center gap-2.5 px-3.5 py-2 text-[13px] text-gray-700 dark:text-gray-200 hover:bg-gray-50 dark:hover:bg-white/[0.05] transition-colors"
                                  >
                                    <Pencil className="h-3.5 w-3.5 text-gray-400" /> Edit
                                  </button>
                                  <button
                                    onClick={() => openDelete(user.id)}
                                    className="w-full flex items-center gap-2.5 px-3.5 py-2 text-[13px] text-red-600 dark:text-red-400 hover:bg-red-50 dark:hover:bg-red-950/20 transition-colors"
                                  >
                                    <Trash2 className="h-3.5 w-3.5" /> Delete
                                  </button>
                                </div>
                              </>
                            )}
                          </div>
                        </div>
                      </td>
                    </tr>
                  );
                })
              ) : (
                <tr>
                  <td colSpan={6} className="py-16 text-center text-sm text-gray-400 dark:text-gray-500">
                    No users found
                  </td>
                </tr>
              )}
            </tbody>
          </table>

          {/* ── Footer (pagination) ── */}
          <div className="flex items-center justify-between px-4 md:px-5 py-3.5 border-t border-gray-100 dark:border-white/[0.06]">
            <span className="text-[12px] text-gray-400 dark:text-gray-500">
              Showing {filtered.length === 0 ? 0 : (page - 1) * PAGE_LIMIT + 1}–{Math.min(page * PAGE_LIMIT, filtered.length)} of {filtered.length}
            </span>
            <div className="flex items-center gap-1.5">
              <button
                onClick={() => setPage((p) => Math.max(1, p - 1))}
                disabled={page === 1}
                className="px-3 py-1.5 text-[12px] font-semibold rounded-lg border border-gray-200 dark:border-white/[0.08] text-gray-600 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-white/[0.05] disabled:opacity-40 disabled:pointer-events-none transition-colors"
              >
                ← Prev
              </button>
              <button
                onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
                disabled={page === totalPages || totalPages === 0}
                className="px-3 py-1.5 text-[12px] font-semibold rounded-lg border border-gray-200 dark:border-white/[0.08] text-gray-600 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-white/[0.05] disabled:opacity-40 disabled:pointer-events-none transition-colors"
              >
                Next →
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* ── Modals ── */}
      <UserForm
        open={formOpen}
        onClose={() => { setFormOpen(false); setEditingUser(null); }}
        onSubmit={handleFormSubmit}
        user={editingUser}
        loading={isSubmitting}
      />
      <DeleteConfirmDialog
        open={deleteOpen}
        onOpenChange={setDeleteOpen}
        onConfirm={handleDeleteConfirm}
        title="Delete User"
        description="Are you sure you want to delete this user? This action cannot be undone."
        isLoading={isDeleting}
      />
    </div>
  );
}
