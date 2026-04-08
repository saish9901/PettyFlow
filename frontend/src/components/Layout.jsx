import { useState, useEffect } from 'react';
import { NavLink, Outlet, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import {
  LayoutDashboard, Users, CalendarDays, Wallet, Receipt, LogOut, Zap, AlertTriangle, Copy, Check, Settings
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
          {/* Icon */}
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
            <button
              onClick={onCancel}
              className="btn btn-secondary flex-1"
            >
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

  useEffect(() => {
    authAPI.getInviteCode()
      .then(r => setInviteCode(r.data.data.inviteCode))
      .catch(() => { });
  }, []);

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

  return (
    <div className="flex h-screen overflow-hidden" style={{ background: 'var(--bg-primary)' }}>
      {/* Sidebar */}
      <aside
        className="flex flex-col w-64 flex-shrink-0 border-r"
        style={{ background: 'var(--bg-secondary)', borderColor: 'var(--border)' }}
      >
        {/* Logo */}
        <div className="flex items-center gap-3 px-6 py-5 border-b" style={{ borderColor: 'var(--border)' }}>
          <div className="w-9 h-9 rounded-xl flex items-center justify-center" style={{ background: 'var(--accent)' }}>
            <Zap size={18} className="text-white" />
          </div>
          <div>
            <p className="font-bold text-base leading-tight" style={{ color: 'var(--text-primary)' }}>PayFlow</p>
            <p className="text-xs" style={{ color: 'var(--text-secondary)' }}>Payroll Manager</p>
          </div>
        </div>

        {/* Business info + Invite Code */}
        <div className="px-4 mt-4 space-y-2">
          <div className="px-4 py-3 rounded-xl" style={{ background: 'var(--bg-elevated)', border: '1px solid var(--border)' }}>
            <p className="text-xs font-medium mb-0.5" style={{ color: 'var(--text-secondary)' }}>Business</p>
            <p className="text-sm font-semibold truncate" style={{ color: 'var(--text-primary)' }}>{user?.businessName}</p>
          </div>
          {/* Invite code card */}
          {inviteCode && (
            <div className="px-4 py-3 rounded-xl" style={{ background: 'rgba(99,102,241,0.08)', border: '1px solid rgba(99,102,241,0.25)' }}>
              <p className="text-xs font-medium mb-1" style={{ color: 'var(--text-secondary)' }}>Employee Invite Code</p>
              <div className="flex items-center justify-between gap-2">
                <span className="font-mono font-bold tracking-widest text-base" style={{ color: 'var(--accent)' }}>{inviteCode}</span>
                <button onClick={handleCopy} className="p-1 rounded transition-colors" title={copied ? 'Copied!' : 'Copy code'}
                  style={{ color: copied ? '#10b981' : 'var(--text-secondary)' }}>
                  {copied ? <Check size={14} /> : <Copy size={14} />}
                </button>
              </div>
              <p className="text-xs mt-1" style={{ color: 'var(--text-secondary)', opacity: 0.7 }}>Share with employees to join</p>
            </div>
          )}
        </div>

        {/* Nav */}
        <nav className="flex-1 px-4 py-4 space-y-1">
          {navItems.map(({ to, icon: Icon, label }) => (
            <NavLink
              key={to}
              to={to}
              className={({ isActive }) =>
                `flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-all duration-150 ${isActive ? 'text-white' : 'hover:bg-white/5'
                }`
              }
              style={({ isActive }) =>
                isActive
                  ? { background: 'var(--accent)', color: '#fff' }
                  : { color: 'var(--text-secondary)' }
              }
            >
              <Icon size={17} />
              {label}
            </NavLink>
          ))}
        </nav>

        {/* User + logout */}
        <div className="px-4 pb-4">
          <div className="flex items-center gap-3 p-3 rounded-xl" style={{ border: '1px solid var(--border)', background: 'var(--bg-elevated)' }}>
            <div
              className="w-9 h-9 rounded-full flex items-center justify-center flex-shrink-0 text-sm font-bold text-white"
              style={{ background: 'var(--accent)' }}
            >
              {user?.name?.charAt(0).toUpperCase()}
            </div>
            <div className="flex-1 min-w-0">
              <p className="text-sm font-medium truncate" style={{ color: 'var(--text-primary)' }}>{user?.name}</p>
              <p className="text-xs truncate" style={{ color: 'var(--text-secondary)' }}>{user?.email}</p>
            </div>
            <button
              onClick={() => setShowLogoutModal(true)}
              className="text-slate-400 hover:text-red-400 transition-colors p-1"
              title="Sign out"
            >
              <LogOut size={16} />
            </button>
          </div>
        </div>
      </aside>

      {/* Main */}
      <main className="flex-1 overflow-y-auto">
        <div className="p-8 animate-fadeIn">
          <Outlet />
        </div>
      </main>

      {/* Logout confirmation */}
      {showLogoutModal && (
        <LogoutConfirmModal
          onConfirm={handleLogoutConfirm}
          onCancel={() => setShowLogoutModal(false)}
        />
      )}
    </div>
  );
}
