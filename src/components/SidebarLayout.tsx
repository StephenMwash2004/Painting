import {
  Briefcase,
  Code2,
  CreditCard,
  LayoutDashboard,
  LogOut,
  Menu,
  Plus,
  RotateCcw,
  Users,
  X,
} from 'lucide-react';
import { useState, type ReactNode } from 'react';
import type { User, UserRole } from '../types/painting';

export type WorkspaceTab =
  | 'overview'
  | 'jobs'
  | 'new-request'
  | 'painters'
  | 'payments'
  | 'api-routes';

interface SidebarLayoutProps {
  user: User;
  activeTab: WorkspaceTab;
  breadcrumb: string;
  onSelectTab: (tab: WorkspaceTab) => void;
  onSwitchRoleUser: (role: UserRole) => void;
  onResetDemo: () => void;
  onLogout: () => void;
  primaryAction?: {
    label: string;
    onClick: () => void;
  };
  children: ReactNode;
}

export function SidebarLayout({
  user,
  activeTab,
  breadcrumb,
  onSelectTab,
  onSwitchRoleUser,
  onResetDemo,
  onLogout,
  primaryAction,
  children,
}: SidebarLayoutProps) {
  const [mobileNavOpen, setMobileNavOpen] = useState(false);

  const navItems: Array<{ id: WorkspaceTab; label: string; icon: typeof LayoutDashboard; roles: UserRole[] }> = [
    { id: 'overview', label: 'Overview', icon: LayoutDashboard, roles: ['CUSTOMER', 'ADMIN', 'PAINTER'] },
    { id: 'jobs', label: user.role === 'PAINTER' ? 'Assigned Jobs' : 'Painting Jobs', icon: Briefcase, roles: ['CUSTOMER', 'ADMIN', 'PAINTER'] },
    { id: 'new-request', label: 'Request Service', icon: Plus, roles: ['CUSTOMER'] },
    { id: 'painters', label: 'Painters & Customers', icon: Users, roles: ['ADMIN'] },
    { id: 'payments', label: 'Payments Ledger', icon: CreditCard, roles: ['CUSTOMER', 'ADMIN'] },
    { id: 'api-routes', label: 'Backend API Routes', icon: Code2, roles: ['CUSTOMER', 'ADMIN', 'PAINTER'] },
  ];

  const visibleNav = navItems.filter((item) => item.roles.includes(user.role));

  const sidebarContent = (
    <div className="flex flex-col h-full bg-white border-r border-slate-200 w-[256px]">
      <div className="px-5 py-4 border-b border-slate-200 flex items-center justify-between">
        <span className="font-display text-lg font-bold tracking-tight text-slate-900 whitespace-nowrap">
          CoatCraft
        </span>
        <button
          type="button"
          onClick={() => setMobileNavOpen(false)}
          className="lg:hidden p-1.5 text-slate-500 hover:text-slate-900 rounded-md cursor-pointer"
          aria-label="Close navigation"
        >
          <X className="h-5 w-5" />
        </button>
      </div>

      <nav className="flex-1 px-3 py-4 space-y-1 overflow-y-auto" aria-label="Workspace navigation">
        {visibleNav.map((item) => {
          const Icon = item.icon;
          const active = activeTab === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => {
                onSelectTab(item.id);
                setMobileNavOpen(false);
              }}
              className={`w-full flex items-center gap-3 px-3 py-2.5 text-sm font-medium rounded-lg transition-colors whitespace-nowrap cursor-pointer ${
                active
                  ? 'bg-blue-50 text-blue-700'
                  : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900'
              }`}
            >
              <Icon className="h-4 w-4 shrink-0" aria-hidden="true" />
              <span className="truncate">{item.label}</span>
            </button>
          );
        })}
      </nav>

      {/* Role Switcher & Account Footer */}
      <div className="p-4 border-t border-slate-200 space-y-3 bg-slate-50/70">
        <div>
          <div className="text-[11px] font-semibold text-slate-500 mb-1.5">
            Active Role View
          </div>
          <div className="grid grid-cols-3 gap-1 p-1 bg-slate-200/70 rounded-lg">
            {(['CUSTOMER', 'ADMIN', 'PAINTER'] as UserRole[]).map((role) => (
              <button
                key={role}
                type="button"
                onClick={() => onSwitchRoleUser(role)}
                className={`py-1.5 px-1 text-[11px] font-semibold rounded-md transition-colors cursor-pointer ${
                  user.role === role
                    ? 'bg-white text-slate-900 shadow-xs'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                {role === 'CUSTOMER' ? 'Client' : role === 'ADMIN' ? 'Admin' : 'Painter'}
              </button>
            ))}
          </div>
        </div>

        <div className="pt-2 border-t border-slate-200">
          <div className="text-xs font-semibold text-slate-900 truncate">{user.name}</div>
          <div className="text-[11px] text-slate-500 truncate">
            {user.role.charAt(0) + user.role.slice(1).toLowerCase()} · {user.location}
          </div>
        </div>

        <div className="flex items-center justify-between gap-2 pt-1">
          <button
            type="button"
            onClick={onResetDemo}
            className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-600 hover:text-slate-900 cursor-pointer"
          >
            <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Reset Data</span>
          </button>
          <button
            type="button"
            onClick={onLogout}
            className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-600 hover:text-red-700 cursor-pointer"
          >
            <LogOut className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Sign Out</span>
          </button>
        </div>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-slate-50 flex">
      {/* Desktop Sidebar */}
      <aside className="hidden lg:block shrink-0 sticky top-0 h-screen">
        {sidebarContent}
      </aside>

      {/* Mobile Drawer */}
      {mobileNavOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex">
          <div
            className="fixed inset-0 bg-slate-900/40"
            onClick={() => setMobileNavOpen(false)}
          />
          <div className="relative z-10 h-full">{sidebarContent}</div>
        </div>
      )}

      {/* Main Content Area */}
      <div className="flex-1 min-w-0 flex flex-col">
        <header className="bg-white border-b border-slate-200 sticky top-0 z-20">
          <div className="px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-4">
            <div className="flex items-center gap-3 min-w-0">
              <button
                type="button"
                onClick={() => setMobileNavOpen(true)}
                className="lg:hidden p-2 text-slate-600 hover:text-slate-900 rounded-lg border border-slate-200 cursor-pointer"
                aria-label="Open navigation"
              >
                <Menu className="h-4 w-4" />
              </button>
              <div className="text-sm font-medium text-slate-600 truncate">
                {breadcrumb}
              </div>
            </div>

            {primaryAction && (
              <button
                type="button"
                onClick={primaryAction.onClick}
                className="px-4 py-2 bg-blue-700 hover:bg-blue-800 text-white text-xs font-semibold rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                {primaryAction.label}
              </button>
            )}
          </div>
        </header>

        <main className="flex-1 p-4 sm:p-6 lg:p-8 max-w-[1280px] w-full mx-auto">
          {children}
        </main>
      </div>
    </div>
  );
}
