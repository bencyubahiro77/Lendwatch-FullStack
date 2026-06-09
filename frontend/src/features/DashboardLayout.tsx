import { useState } from 'react';
import { Link, useNavigate, useLocation, Outlet } from 'react-router-dom';
import { useAppDispatch, useAppSelector } from '@/store/hooks';
import { logout } from '@/store/slices/authSlice';
import {
  LayoutDashboard, Layers, Users, CreditCard, Contact,
  MessageCircle, Settings, Bell, LogOut, Menu,
  ChevronLeft, ChevronRight, ChevronDown,
} from 'lucide-react';
import DarkMode from '@/utils/darkmode';

export default function DashboardLayout() {
  const navigate = useNavigate();
  const location = useLocation();
  const dispatch = useAppDispatch();
  const { user } = useAppSelector((state) => state.auth);
  const loansTotal = useAppSelector((state) => state.loans.total);
  const { summary } = useAppSelector((state) => state.dashboard);

  const loansBadge = loansTotal || (() => {
    if (!summary) return 0;
    const bd = summary.loan_status_breakdown;
    return (summary.total_active_loans ?? 0) + (bd?.paid ?? 0) + (bd?.pending ?? 0) + (bd?.overdue ?? 0);
  })();
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [collapsed, setCollapsed] = useState(false);

  const handleLogout = async () => {
    await dispatch(logout());
    navigate('/');
  };

  const getInitials = (name: string) =>
    name.split(' ').map((n) => n[0]).join('').toUpperCase().slice(0, 2);

  const navItems = [
    { icon: LayoutDashboard, label: 'Dashboard', path: '/dashboard' },
    { icon: CreditCard,      label: 'Loans',     path: '/dashboard/loans',      badge: loansBadge || null },
    { icon: Contact,         label: 'Borrowers', path: '/dashboard/borrowers',  badge: null },
    ...(user?.role === 'Admin' ? [{ icon: Users, label: 'Users', path: '/dashboard/users', badge: null }] : []),
    { icon: MessageCircle,   label: 'Chat',      path: '/dashboard/chat' },
    { icon: Settings,        label: 'Settings',  path: '/dashboard/settings' },
  ];

  return (
    <div className="min-h-screen bg-[#FAFAF7] dark:bg-[#0B0E14]">
      {/* Mobile backdrop */}
      {sidebarOpen && (
        <div
          className="fixed inset-0 bg-black/50 z-40 lg:hidden"
          onClick={() => setSidebarOpen(false)}
        />
      )}

      {/* ── Sidebar ── */}
      <aside
        className={`fixed top-0 left-0 z-50 h-full bg-white dark:bg-[#11151D] border-r border-gray-100 dark:border-[#1C2230] flex flex-col transform transition-all duration-300 ease-in-out lg:translate-x-0 ${sidebarOpen ? 'translate-x-0' : '-translate-x-full'} ${collapsed ? 'lg:w-[68px]' : 'lg:w-[232px]'} w-[232px]`}
      >
        {/* ── Logo + Bell ── */}
        <div className={`flex items-center h-[60px] px-4 ${collapsed ? 'lg:justify-center' : 'justify-between'}`}>
          <Link to="/dashboard" className="flex items-center gap-2.5">
            <div className="w-[30px] h-[30px] rounded-lg flex items-center justify-center shrink-0 bg-gradient-to-br from-[#0E2A73] via-[#1E5AE8] to-[#3D7CEC] shadow-[0_2px_8px_rgba(30,90,232,0.35)]">
              <Layers className="h-[16px] w-[16px] text-white" />
            </div>
            {!collapsed && (
              <span className="text-[15.5px] font-semibold tracking-[-0.2px] text-gray-900 dark:text-white">Credora</span>
            )}
          </Link>

          {!collapsed && (
            <button
              className="relative p-1.5 rounded-lg text-gray-400 hover:text-gray-600 hover:bg-gray-50 dark:hover:bg-white/[0.06] dark:hover:text-gray-200 transition-colors"
              title="Notifications"
            >
              <Bell className="h-4 w-4" />
              <span className="absolute top-[5px] right-[5px] h-1.5 w-1.5 rounded-full bg-blue-500" />
            </button>
          )}
        </div>

        {/* ── Workspace block ── */}
        {!collapsed && (
          <div className="px-3 pt-1 mr-2 pb-6 ">
            <div className="flex items-center gap-2 px-2.5 py-2 rounded-lg border border-[#ECECE7] dark:border-[#1C2230] bg-gray-50 dark:bg-transparent hover:bg-gray-100 dark:hover:bg-[#1C2230] cursor-pointer transition-colors group">
              <div className="h-6 w-6 rounded-sm bg-indigo-500 shrink-0" />
              <div className="flex-1 min-w-0 ">
                <p className="text-[12px] font-semibold text-gray-900 dark:text-white truncate leading-tight">
                  Kigali Desk
                </p>
                <p className="text-[11px] text-gray-400 dark:text-gray-500 truncate leading-tight">
                  Production · {user?.role ?? 'Member'}
                </p>
              </div>
              <ChevronDown className="h-3 w-3 text-gray-400 shrink-0" />
            </div>
          </div>
        )}

        {/* ── Section label ── */}
        {!collapsed && (
          <p className="px-4 pb-1 text-[10px] font-semibold tracking-[0.1em] text-gray-400 dark:text-gray-500 uppercase">
            Workspace
          </p>
        )}

        {/* ── Nav ── */}
        <nav className="flex-1 px-2 py-1 space-y-0.5 overflow-y-auto">
          {navItems.map((item) => {
            const Icon = item.icon;
            const isActive = location.pathname === item.path;
            return (
              <Link
                key={item.path}
                to={item.path}
                onClick={() => setSidebarOpen(false)}
                title={collapsed ? item.label : ''}
                className={`flex items-center gap-[10px] px-[10px] py-[8px] rounded-lg text-[13.5px] leading-[1.4] transition-all duration-150 ${collapsed ? 'lg:justify-center' : ''} ${
                  isActive
                    ? 'bg-[#EEF3FE] text-[#0B3AA8] font-semibold dark:bg-[#152649] dark:text-[#93B4F8]'
                    : 'font-medium text-gray-600 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-[#1C2230] hover:text-gray-900 dark:hover:text-white'
                }`}
              >
                <Icon className="h-[15px] w-[15px] shrink-0" />
                {!collapsed && (
                  <>
                    <span className="flex-1 leading-none">{item.label}</span>
                    {item.badge != null && item.badge > 0 && (
                      <span
                        className={`text-[11px] font-semibold px-1.5 py-0.5 rounded- leading-none tabular-nums ${
                          isActive
                            ? 'bg-[#0B3AA8]/10 text-[#0B3AA8] dark:bg-[#1E5AE8]/20 dark:text-[#93B4F8]'
                            : 'bg-gray-100 dark:bg-[#1C2230] text-gray-600 dark:text-gray-400'
                        }`}
                      >
                        {item.badge}
                      </span>
                    )}
                  </>
                )}
              </Link>
            );
          })}
        </nav>

        {/* ── Footer ── */}
        <div className="border-t border-gray-100 dark:border-[#1C2230] px-3 py-3">
          {collapsed ? (
            <div className="flex flex-col items-center gap-2">
              <div className="h-7 w-7 rounded-full bg-blue-600 flex items-center justify-center">
                <span className="text-[10px] font-bold text-white">
                  {user?.full_name ? getInitials(user.full_name) : '?'}
                </span>
              </div>
              <button
                onClick={handleLogout}
                title="Logout"
                className="p-1.5 rounded-lg text-gray-400 hover:bg-gray-100 dark:hover:bg-white/[0.06] transition-colors"
              >
                <LogOut className="h-4 w-4" />
              </button>
            </div>
          ) : (
            <div className="flex items-center gap-2">
              <div className="h-8 w-8 rounded-full bg-blue-600 flex items-center justify-center shrink-0">
                <span className="text-xs font-bold text-white">
                  {user?.full_name ? getInitials(user.full_name) : '?'}
                </span>
              </div>
              <div className="flex-1 min-w-0">
                <p className="text-[12px] font-semibold text-gray-900 dark:text-white truncate leading-tight">
                  {user?.full_name || 'User'}
                </p>
                <p className="text-[11px] text-gray-400 dark:text-gray-500 truncate leading-tight">
                  {user?.email}
                </p>
              </div>
              <button
                onClick={handleLogout}
                title="Logout"
                className="p-1.5 rounded-sm border border-gray-200 text-gray-400 hover:bg-gray-100 dark:hover:bg-white/[0.06] hover:text-gray-600 dark:hover:text-gray-200 transition-colors shrink-0"
              >
                <LogOut className="h-4 w-4" />
              </button>
            </div>
          )}
        </div>

        {/* ── Collapse toggle (desktop only) ── */}
        <button
          onClick={() => setCollapsed(!collapsed)}
          className="hidden lg:flex items-center justify-center absolute -right-3 top-[60px] h-6 w-6 rounded-full border border-gray-200 dark:border-white/10 bg-white dark:bg-[#11151D] shadow-sm text-gray-400 hover:text-gray-700 dark:hover:text-gray-200 transition-colors"
          title={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
        >
          {collapsed ? <ChevronRight className="h-3.5 w-3.5" /> : <ChevronLeft className="h-3.5 w-3.5" />}
        </button>
      </aside>

      {/* ── Main content ── */}
      <div className={`transition-[padding] duration-300 ${collapsed ? 'lg:pl-[68px]' : 'lg:pl-[232px]'}`}>
        <header className="lg:hidden bg-white dark:bg-[#11151D] border-b border-gray-100 dark:border-[#1C2230] sticky top-0 z-30">
          <div className="flex items-center px-4 h-[56px]">
            <button
              onClick={() => setSidebarOpen(true)}
              className="text-gray-600 dark:text-gray-300 mr-3"
            >
              <Menu className="h-5 w-5" />
            </button>
            <div className="flex-1" />
            <DarkMode />
          </div>
        </header>

        <main className="px-4 md:px-6 pb-6 h-[calc(100vh/0.9-56px)] lg:h-screen overflow-y-auto">
          <div className="max-w-[1600px] mx-auto">
            <Outlet />
          </div>
        </main>
      </div>
    </div>
  );
}
