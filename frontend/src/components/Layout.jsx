import { useState, useEffect } from 'react';
import { NavLink, Outlet, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import {
  LayoutDashboard, Users, CalendarDays, Wallet, Receipt,
  LogOut, Zap, Copy, Check, Settings, Menu, X
} from 'lucide-react';
import Portal from './Portal';
import { authAPI } from '../services/api';

const navItems = [
  { to: '/dashboard', icon: LayoutDashboard, label: 'Dashboard' },
  { to: '/employees', icon: Users, label: 'Employees' },
  { to: '/attendance', icon: CalendarDays, label: 'Attendance' },
  { to: '/adjustments', icon: Receipt, label: 'Adjustments' },
  { to: '/payroll', icon: Wallet, label: 'Payroll' },
  { to: '/settings', icon: Settings, label: 'Settings' },
];

function LogoutConfirmModal({ onConfirm, onCancel }) {
  return (
    <Portal>
      <div className="modal-overlay" onClick={onCancel}>
        <div
          className="modal"
          style={{ maxWidth: 380 }}
          onClick={e => e.stopPropagation()}
        >
          <div className="flex flex-col items-center text-center mb-5">
            <div
              className="w-14 h-14 rounded-full flex items-center justify-center mb-4"
              style={{ background: 'rgba(239,68,68,0.12)', border: '1px solid rgba(239,68,68,0.25)' }}
            >
              <LogOut size={24} style={{ color: '#ef4444' }} />
            </div>
            <h2 className="text-lg font-bold mb-1" style={{ color: 'var(--text-primary)' }}>
              Sign out?
            </h2>
            <p className="text-sm" style={{ color: 'var(--text-secondary)' }}>
              You'll be returned to the login screen. Any unsaved changes will be lost.
            </p>
          </div>

          <div className="flex gap-3">
            <button onClick={onCancel} className="btn btn-secondary flex-1">
              Cancel
            </button>
            <button
              onClick={onConfirm}
              className="btn flex-1"
              style={{
                background: 'rgba(239,68,68,0.12)',
                color: '#ef4444',
                border: '1px solid rgba(239,68,68,0.25)',
              }}
              onMouseEnter={e => e.currentTarget.style.background = 'rgba(239,68,68,0.22)'}
              onMouseLeave={e => e.currentTarget.style.background = 'rgba(239,68,68,0.12)'}
            >
              <LogOut size={15} /> Sign Out
            </button>
          </div>
        </div>
      </div>
    </Portal>
  );
}

export default function Layout() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [showLogoutModal, setShowLogoutModal] = useState(false);
  const [inviteCode, setInviteCode] = useState('');
  const [copied, setCopied] = useState(false);
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);

  useEffect(() => {
    authAPI.getInviteCode()
      .then(r => setInviteCode(r.data.data.inviteCode))
      .catch(() => { });
  }, []);

  // Auto-close sidebar when viewport grows to desktop
  useEffect(() => {
    const handleResize = () => {
      if (window.innerWidth >= 768) setIsSidebarOpen(false);
    };
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  // Lock body scroll while mobile sidebar is open
  useEffect(() => {
    document.body.style.overflow = isSidebarOpen ? 'hidden' : '';
    return () => { document.body.style.overflow = ''; };
  }, [isSidebarOpen]);

  const handleCopy = () => {
    navigator.clipboard.writeText(inviteCode).then(() => {
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    });
  };

  const handleLogoutConfirm = () => {
    logout();
    navigate('/login');
  };

  const closeSidebar = () => setIsSidebarOpen(false);

  return (
    <div className="flex h-screen overflow-hidden" style={{ background: 'var(--bg-primary)' }}>

      {/* ── Mobile backdrop overlay ── */}
      {isSidebarOpen && (
        <div
          className="fixed inset-0 bg-black/40 z-30 md:hidden"
          onClick={closeSidebar}
          aria-hidden="true"
        />
      )}

      {/* ── Sidebar ── */}
      <aside
        className={[
          'fixed inset-y-0 left-0 z-40 flex flex-col w-64 flex-shrink-0 border-r',
          'transition-transform duration-300 ease-in-out',
          'md:static md:z-auto md:translate-x-0',
          isSidebarOpen ? 'translate-x-0' : '-translate-x-full',
        ].join(' ')}
        style={{ background: 'var(--bg-secondary)', borderColor: 'var(--border)' }}
      >
        {/* Logo row */}
        <div
          className="flex items-center justify-between px-6 py-5 border-b flex-shrink-0"
          style={{ borderColor: 'var(--border)' }}
        >
          <div className="flex items-center gap-3">
            <div
              className="w-9 h-9 rounded-xl flex items-center justify-center"
              style={{ background: '#000000' }}
            >
              <Zap size={18} className="text-white" />
            </div>
            <div>
              <p className="font-bold text-base leading-tight" style={{ color: 'var(--text-primary)' }}>PayFlow</p>
              <p className="text-xs" style={{ color: 'var(--text-secondary)' }}>Payroll Manager</p>
            </div>
          </div>
          {/* Close button — mobile only */}
          <button
            onClick={closeSidebar}
            className="md:hidden p-1.5 rounded-lg transition-colors hover:bg-black/[0.04]"
            style={{ color: 'var(--text-secondary)' }}
            aria-label="Close menu"
          >
            <X size={18} />
          </button>
        </div>

        {/* Business info + Invite Code */}
        <div className="px-4 mt-4 space-y-2 flex-shrink-0">
          <div className="px-4 py-3 rounded-xl" style={{ background: 'var(--bg-elevated)', border: '1px solid var(--border)' }}>
            <p className="text-xs font-medium mb-0.5" style={{ color: 'var(--text-secondary)' }}>Business</p>
            <p className="text-sm font-semibold truncate" style={{ color: 'var(--text-primary)' }}>{user?.businessName}</p>
          </div>
          {inviteCode && (
            <div className="px-4 py-3 rounded-xl" style={{ background: 'var(--bg-elevated)', border: '1px solid var(--border)' }}>
              <p className="text-xs font-medium mb-1" style={{ color: 'var(--text-secondary)' }}>Employee Invite Code</p>
              <div className="flex items-center justify-between gap-2">
                <span className="font-mono font-bold tracking-widest text-base" style={{ color: 'var(--text-primary)' }}>{inviteCode}</span>
                <button
                  onClick={handleCopy}
                  className="p-1 rounded transition-colors"
                  title={copied ? 'Copied!' : 'Copy code'}
                  style={{ color: copied ? '#16a34a' : 'var(--text-secondary)' }}
                >
                  {copied ? <Check size={14} /> : <Copy size={14} />}
                </button>
              </div>
              <p className="text-xs mt-1" style={{ color: 'var(--text-secondary)', opacity: 0.7 }}>Share with employees to join</p>
            </div>
          )}
        </div>

        {/* Nav links */}
        <nav className="flex-1 px-4 py-4 space-y-1 overflow-y-auto">
          {navItems.map(({ to, icon: Icon, label }) => (
            <NavLink
              key={to}
              to={to}
              onClick={closeSidebar}
              className={({ isActive }) =>
                `flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-all duration-150 ${isActive ? '' : 'hover:bg-black/[0.04]'}`
              }
              style={({ isActive }) =>
                isActive
                  ? { background: '#000000', color: '#ffffff' }
                  : { color: 'var(--text-secondary)' }
              }
            >
              <Icon size={17} />
              {label}
            </NavLink>
          ))}
        </nav>

        {/* User card + logout */}
        <div className="px-4 pb-4 flex-shrink-0">
          <div
            className="flex items-center gap-3 p-3 rounded-xl"
            style={{ border: '1px solid var(--border)', background: 'var(--bg-elevated)' }}
          >
            <div
              className="w-9 h-9 rounded-full flex items-center justify-center flex-shrink-0 text-sm font-bold text-white"
              style={{ background: '#000000' }}
            >
              {user?.name?.charAt(0).toUpperCase()}
            </div>
            <div className="flex-1 min-w-0">
              <p className="text-sm font-medium truncate" style={{ color: 'var(--text-primary)' }}>{user?.name}</p>
              <p className="text-xs truncate" style={{ color: 'var(--text-secondary)' }}>{user?.email}</p>
            </div>
            <button
              onClick={() => setShowLogoutModal(true)}
              className="p-1 rounded transition-colors hover:text-red-500"
              style={{ color: 'var(--text-secondary)' }}
              title="Sign out"
            >
              <LogOut size={16} />
            </button>
          </div>
        </div>
      </aside>

      {/* ── Main content wrapper ── */}
      <div className="flex-1 flex flex-col min-w-0 overflow-hidden">

        {/* Mobile top navbar */}
        <header
          className="md:hidden flex items-center gap-3 px-4 py-3 border-b flex-shrink-0"
          style={{ background: 'var(--bg-secondary)', borderColor: 'var(--border)' }}
        >
          <button
            onClick={() => setIsSidebarOpen(true)}
            className="p-2 -ml-1 rounded-lg transition-colors hover:bg-black/[0.04]"
            style={{ color: 'var(--text-primary)' }}
            aria-label="Open menu"
          >
            <Menu size={20} />
          </button>
          <div className="flex items-center gap-2">
            <div
              className="w-7 h-7 rounded-lg flex items-center justify-center"
              style={{ background: '#000000' }}
            >
              <Zap size={14} className="text-white" />
            </div>
            <span className="font-bold text-sm" style={{ color: 'var(--text-primary)' }}>PayFlow</span>
          </div>
        </header>

        {/* Page content */}
        <main className="flex-1 overflow-y-auto">
          <div className="p-4 sm:p-6 md:p-8 animate-fadeIn">
            <Outlet />
          </div>
        </main>
      </div>

      {/* Logout confirmation modal */}
      {showLogoutModal && (
        <LogoutConfirmModal
          onConfirm={handleLogoutConfirm}
          onCancel={() => setShowLogoutModal(false)}
        />
      )}
    </div>
  );
}
