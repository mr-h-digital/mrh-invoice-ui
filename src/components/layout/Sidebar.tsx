import { NavLink } from 'react-router-dom';
import { LayoutDashboard, FileText, Users, LogOut, MessageSquare, FileCheck, Briefcase, BarChart2, User, X } from 'lucide-react';
import { clsx } from 'clsx';
import { toast } from 'sonner';
import logoGreen from '../../assets/mrhdigital-logo-green.png';
import navBg from '../../assets/nav-bg.jpg';
import { useAuthStore } from '../../store/authStore';

const adminNavGroups = [
  {
    label: 'Overview',
    items: [
      { to: '/dashboard', label: 'Dashboard', icon: LayoutDashboard },
      { to: '/analytics', label: 'Analytics',  icon: BarChart2 },
    ],
  },
  {
    label: 'Operations Hub',
    items: [
      { to: '/admin/requests', label: 'Requests', icon: MessageSquare },
      { to: '/admin/quotes',   label: 'Quotes',   icon: FileCheck },
      { to: '/admin/jobs',     label: 'Jobs',      icon: Briefcase },
    ],
  },
  {
    label: 'Billing',
    items: [
      { to: '/invoices', label: 'Invoices', icon: FileText },
      { to: '/clients',  label: 'Clients',  icon: Users },
    ],
  },
];

interface SidebarProps {
  onNavClick?: () => void;
}

export function Sidebar({ onNavClick }: SidebarProps) {
  const { user, logout } = useAuthStore();

  function handleLogout() {
    logout();
    toast.success('Signed out');
  }

  return (
    <aside
      className="w-64 shrink-0 h-screen sticky top-0 flex flex-col border-r border-brand-border print:hidden"
      style={{ backgroundImage: `url(${navBg})`, backgroundSize: 'cover', backgroundPosition: 'center' }}
    >
      <div className="absolute inset-0 bg-brand-charcoal/85 pointer-events-none" />

      <div className="relative flex flex-col flex-1 min-h-0">
        {/* Logo */}
        <div className="flex items-center justify-between px-6 py-6 border-b border-brand-border/60">
          <div className="flex items-center gap-3">
            <img src={logoGreen} alt="Mr. H Digital" className="w-9 h-9 object-contain shrink-0" />
            <div>
              <p className="font-display font-bold text-brand-white text-sm leading-tight">Mr. H Digital</p>
              <p className="text-brand-muted text-xs leading-tight">{user?.role === 'CLIENT' ? 'Client Zone' : 'Operations Hub'}</p>
            </div>
            {onNavClick && (
              <button onClick={onNavClick} aria-label="Close navigation" className="rounded-lg p-2 text-brand-text hover:bg-white/10 lg:hidden">
                <X size={18} />
              </button>
            )}
          </div>
        </div>

        {/* Nav */}
        <nav className="flex-1 px-3 py-4 space-y-4 overflow-y-auto">
          {user?.role === 'CLIENT' ? (
            // Client nav — simple
            <div className="space-y-0.5">
              {[
                { to: '/client-portal', label: 'My Portal',     icon: LayoutDashboard },
                { to: '/new-request',   label: 'New Request',   icon: MessageSquare },
                { to: '/profile',       label: 'My Profile',    icon: User },
              ].map(({ to, label, icon: Icon }) => (
                <NavLink key={to} to={to} onClick={onNavClick}
                  className={({ isActive }) => clsx('flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm transition-colors',
                    isActive ? 'bg-lime text-brand-dark font-medium' : 'text-brand-text hover:bg-white/5 hover:text-brand-white')}>
                  <Icon size={17} />{label}
                </NavLink>
              ))}
            </div>
          ) : (
            // Admin nav — grouped
            adminNavGroups.map(({ label, items }) => (
              <div key={label}>
                <p className="px-3 text-[10px] font-semibold uppercase tracking-widest text-brand-muted/60 mb-1">{label}</p>
                <div className="space-y-0.5">
                  {items.map(({ to, label: itemLabel, icon: Icon }) => (
                    <NavLink key={to} to={to} onClick={onNavClick}
                      className={({ isActive }) => clsx('flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm transition-colors',
                        isActive ? 'bg-lime text-brand-dark font-medium' : 'text-brand-text hover:bg-white/5 hover:text-brand-white')}>
                      <Icon size={17} />{itemLabel}
                    </NavLink>
                  ))}
                </div>
              </div>
            ))
          )}
        </nav>

        {/* Bottom */}
        <div className="px-3 py-4 border-t border-brand-border/60 space-y-0.5">
          {user?.role === 'ADMIN' && (
            <NavLink to="/settings"
              className={({ isActive }) => clsx('flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm transition-colors',
                isActive ? 'bg-lime text-brand-dark font-medium' : 'text-brand-text hover:bg-white/5 hover:text-brand-white'
              )}>
              <User size={17} /> Profile
            </NavLink>
          )}

          {/* User info + logout — always visible logout on mobile */}
          <div className="mt-2">
            <div className="flex items-center justify-between px-3 py-2.5 rounded-lg hover:bg-white/5 group transition-colors">
              <div className="min-w-0">
                <p className="text-brand-text text-xs font-medium truncate">{user?.email ?? 'Lee Hildebrandt'}</p>
                <p className="text-brand-muted text-xs opacity-70 capitalize">{user?.role ?? 'admin'}</p>
              </div>
              <button
                onClick={handleLogout}
                title="Sign out"
                aria-label="Sign out"
                className="p-2 rounded-md text-brand-muted hover:text-red-400 transition-colors"
              >
                <LogOut size={15} />
              </button>
            </div>
          </div>
        </div>
      </div>
    </aside>
  );
}
