import React, { useState } from 'react';
import { Link, NavLink, Outlet, useNavigate } from 'react-router-dom';
import {
  LayoutDashboard,
  Building2,
  Users,
  Package,
  ArrowLeftRight,
  CalendarClock,
  Wrench,
  ClipboardCheck,
  BarChart3,
  Activity,
  Settings,
  Bell,
  LogOut,
  Menu,
  X,
  Layers,
  CheckCheck,
  Send,
} from 'lucide-react';
import { useAuth, getRoleDashboardPath } from '@/context/AuthContext';
import { useSocket } from '@/context/SocketContext';
import { Button } from '@/components/ui/Button';

const NAV_BY_ROLE = {
  Admin: [
    { label: 'Dashboard', to: '/admin/dashboard', icon: LayoutDashboard },
    { label: 'Departments', to: '/departments', icon: Building2 },
    { label: 'Employees', to: '/employees', icon: Users },
    { label: 'Assets & Inventory', to: '/assets', icon: Package },
    { label: 'Allocations', to: '/allocations', icon: Send },
    { label: 'Transfers', to: '/transfers', icon: ArrowLeftRight },
    { label: 'Resource Bookings', to: '/bookings', icon: CalendarClock },
    { label: 'Maintenance', to: '/maintenance', icon: Wrench },
    { label: 'Audits', to: '/audits', icon: ClipboardCheck },
    { label: 'Reports', to: '/reports', icon: BarChart3 },
    { label: 'Activity Logs', to: '/activity-logs', icon: Activity },
    { label: 'Settings', to: '/settings', icon: Settings },
  ],
  'Asset Manager': [
    { label: 'Dashboard', to: '/manager/dashboard', icon: LayoutDashboard },
    { label: 'Assets & Inventory', to: '/assets', icon: Package },
    { label: 'Allocations', to: '/allocations', icon: Send },
    { label: 'Transfers', to: '/transfers', icon: ArrowLeftRight },
    { label: 'Resource Bookings', to: '/bookings', icon: CalendarClock },
    { label: 'Maintenance', to: '/maintenance', icon: Wrench },
    { label: 'Audits', to: '/audits', icon: ClipboardCheck },
    { label: 'Reports', to: '/reports', icon: BarChart3 },
    { label: 'Activity Logs', to: '/activity-logs', icon: Activity },
  ],
  'Department Head': [
    { label: 'Dashboard', to: '/department/dashboard', icon: LayoutDashboard },
    { label: 'Department Employees', to: '/employees', icon: Users },
    { label: 'Department Assets', to: '/assets', icon: Package },
    { label: 'Allocations', to: '/allocations', icon: Send },
    { label: 'Transfers', to: '/transfers', icon: ArrowLeftRight },
    { label: 'Resource Bookings', to: '/bookings', icon: CalendarClock },
    { label: 'Maintenance', to: '/maintenance', icon: Wrench },
    { label: 'Reports', to: '/reports', icon: BarChart3 },
  ],
  Employee: [
    { label: 'Dashboard', to: '/employee/dashboard', icon: LayoutDashboard },
    { label: 'My Assets', to: '/allocations', icon: Package },
    { label: 'Asset Transfers', to: '/transfers', icon: ArrowLeftRight },
    { label: 'Resource Bookings', to: '/bookings', icon: CalendarClock },
    { label: 'Maintenance', to: '/maintenance', icon: Wrench },
  ],
};

export function DashboardLayout() {
  const { user, logout } = useAuth();
  const { notifications, unreadCount, markAsRead, markAllAsRead } = useSocket();
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [notifOpen, setNotifOpen] = useState(false);
  const navigate = useNavigate();

  const navItems = NAV_BY_ROLE[user?.role] || [];

  const handleLogout = async () => {
    const isAdmin = user?.role === 'Admin';
    await logout();
    navigate(isAdmin ? '/admin/login' : '/login', { replace: true });
  };

  return (
    <div className="flex min-h-screen bg-slate-50">
      {/* Mobile backdrop */}
      {sidebarOpen && (
        <div
          className="fixed inset-0 z-30 bg-slate-900/40 lg:hidden"
          onClick={() => setSidebarOpen(false)}
        />
      )}

      {/* Sidebar */}
      <aside
        className={`fixed inset-y-0 left-0 z-40 flex w-64 flex-col border-r border-slate-200 bg-white transition-transform lg:static lg:translate-x-0 ${
          sidebarOpen ? 'translate-x-0' : '-translate-x-full'
        }`}
      >
        <div className="flex h-16 items-center justify-between border-b border-slate-200 px-5">
          <Link
            to={getRoleDashboardPath(user?.role)}
            className="flex items-center gap-2.5 font-bold text-slate-900"
          >
            <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-primary text-white">
              <Layers className="h-4 w-4" />
            </div>
            <span className="text-lg tracking-tight">AssetFlow</span>
          </Link>
          <button
            type="button"
            className="rounded-md p-1 text-slate-500 lg:hidden"
            onClick={() => setSidebarOpen(false)}
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="border-b border-slate-100 px-5 py-3">
          <p className="truncate text-xs font-semibold uppercase tracking-wider text-slate-400">
            {user?.organization?.name || 'Organization'}
          </p>
          <p className="mt-0.5 text-xs text-slate-500">{user?.role}</p>
        </div>

        <nav className="flex-1 space-y-1 overflow-y-auto px-3 py-4">
          {navItems.map((item) => {
            const Icon = item.icon;
            return (
              <NavLink
                key={item.to}
                to={item.to}
                onClick={() => setSidebarOpen(false)}
                className={({ isActive }) =>
                  `flex items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium transition-colors ${
                    isActive
                      ? 'bg-primary/10 text-primary'
                      : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900'
                  }`
                }
              >
                <Icon className="h-4 w-4 shrink-0" />
                <span>{item.label}</span>
              </NavLink>
            );
          })}
        </nav>

        <div className="border-t border-slate-200 p-3">
          <Button
            variant="ghost"
            className="w-full justify-start text-slate-600 hover:text-red-600"
            onClick={handleLogout}
          >
            <LogOut className="h-4 w-4" />
            Sign Out
          </Button>
        </div>
      </aside>

      {/* Main Content */}
      <div className="flex flex-1 flex-col min-w-0">
        <header className="sticky top-0 z-20 flex h-16 items-center justify-between border-b border-slate-200 bg-white px-4 sm:px-6">
          <div className="flex items-center gap-3">
            <button
              type="button"
              className="rounded-md p-2 text-slate-500 hover:bg-slate-100 lg:hidden"
              onClick={() => setSidebarOpen(true)}
            >
              <Menu className="h-5 w-5" />
            </button>
            <div className="hidden sm:block">
              <h2 className="text-sm font-semibold text-slate-800">
                {user?.organization?.name}
              </h2>
              <p className="text-xs text-slate-500">
                {user?.department?.name ? `${user.department.name} • ` : ''}
                {user?.role}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-3">
            {/* Notification Bell */}
            <div className="relative">
              <button
                type="button"
                onClick={() => setNotifOpen((v) => !v)}
                className="relative rounded-full p-2 text-slate-600 hover:bg-slate-100"
                aria-label="Notifications"
              >
                <Bell className="h-5 w-5" />
                {unreadCount > 0 && (
                  <span className="absolute right-1 top-1 flex h-4 min-w-[16px] items-center justify-center rounded-full bg-red-600 px-1 text-[10px] font-bold text-white">
                    {unreadCount > 9 ? '9+' : unreadCount}
                  </span>
                )}
              </button>

              {notifOpen && (
                <div className="absolute right-0 mt-2 w-80 rounded-xl border border-slate-200 bg-white shadow-xl z-50">
                  <div className="flex items-center justify-between border-b border-slate-100 px-4 py-3">
                    <span className="text-sm font-semibold text-slate-900">Notifications</span>
                    {unreadCount > 0 && (
                      <button
                        type="button"
                        onClick={markAllAsRead}
                        className="inline-flex items-center gap-1 text-xs font-medium text-primary hover:underline"
                      >
                        <CheckCheck className="h-3.5 w-3.5" /> Mark all read
                      </button>
                    )}
                  </div>
                  <div className="max-h-80 overflow-y-auto divide-y divide-slate-100">
                    {notifications.length === 0 ? (
                      <p className="px-4 py-6 text-center text-xs text-slate-500">
                        No notifications yet
                      </p>
                    ) : (
                      notifications.slice(0, 15).map((n) => (
                        <button
                          key={n._id}
                          type="button"
                          onClick={() => !n.isRead && markAsRead(n._id)}
                          className={`w-full px-4 py-3 text-left transition-colors hover:bg-slate-50 ${
                            !n.isRead ? 'bg-blue-50/50' : ''
                          }`}
                        >
                          <div className="flex items-start justify-between gap-2">
                            <p className="text-xs font-semibold text-slate-900">{n.title}</p>
                            {!n.isRead && (
                              <span className="mt-1 h-2 w-2 shrink-0 rounded-full bg-primary" />
                            )}
                          </div>
                          <p className="mt-0.5 text-xs text-slate-600">{n.message}</p>
                          <p className="mt-1 text-[10px] text-slate-400">
                            {new Date(n.createdAt).toLocaleString()}
                          </p>
                        </button>
                      ))
                    )}
                  </div>
                </div>
              )}
            </div>

            <div className="flex items-center gap-2.5 border-l border-slate-200 pl-3">
              <div className="flex h-8 w-8 items-center justify-center rounded-full bg-primary/10 text-xs font-bold text-primary">
                {user?.fullName?.charAt(0)?.toUpperCase() || 'U'}
              </div>
              <div className="hidden md:block">
                <p className="text-sm font-medium text-slate-900 leading-none">{user?.fullName}</p>
                <p className="mt-0.5 text-xs text-slate-500">{user?.email}</p>
              </div>
            </div>
          </div>
        </header>

        <main className="flex-1 p-4 sm:p-6">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
