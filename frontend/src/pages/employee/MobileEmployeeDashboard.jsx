import { useState, useEffect, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { useEmployeeAuth } from '../../context/EmployeeAuthContext';
import { employeeDataAPI } from '../../services/api';
import toast from 'react-hot-toast';
import { format } from 'date-fns';
import { LogOut, Wallet, Lock, LayoutDashboard, CheckCircle, Zap } from 'lucide-react';
import Portal from '../../components/Portal';

// ─── Shared attendance config ────────────────────────────────────────────────
const ACTIONS = [
  { status: 'present',    label: 'Present',    emoji: '✅', color: '#10b981', bg: 'rgba(16,185,129,0.12)',  border: 'rgba(16,185,129,0.35)' },
  { status: 'absent',     label: 'Absent',     emoji: '❌', color: '#ef4444', bg: 'rgba(239,68,68,0.12)',   border: 'rgba(239,68,68,0.35)'  },
  { status: 'half_day',   label: 'Half Day',   emoji: '⏳', color: '#f59e0b', bg: 'rgba(245,158,11,0.12)', border: 'rgba(245,158,11,0.35)' },
  { status: 'paid_leave', label: 'Paid Leave', emoji: '🏖️', color: '#6366f1', bg: 'rgba(99,102,241,0.12)',  border: 'rgba(99,102,241,0.35)' },
];

function ordinal(n) {
  const s = ['th', 'st', 'nd', 'rd'];
  const v = n % 100;
  return n + (s[(v - 20) % 10] || s[v] || s[0]);
}

// ─── Logout confirmation modal ───────────────────────────────────────────────
function LogoutModal({ onConfirm, onCancel }) {
  return (
    <Portal>
      <div className="modal-overlay" onClick={onCancel}>
        <div className="modal" style={{ maxWidth: 340 }} onClick={e => e.stopPropagation()}>
          <div className="flex flex-col items-center text-center mb-5">
            <div className="w-14 h-14 rounded-full flex items-center justify-center mb-3"
              style={{ background: 'rgba(239,68,68,0.12)', border: '1px solid rgba(239,68,68,0.25)' }}>
              <LogOut size={22} style={{ color: '#ef4444' }} />
            </div>
            <h2 className="text-lg font-bold" style={{ color: 'var(--text-primary)' }}>Sign out?</h2>
            <p className="text-sm mt-1" style={{ color: 'var(--text-secondary)' }}>
              You'll be returned to the employee login screen.
            </p>
          </div>
          <div className="flex gap-3">
            <button onClick={onCancel} className="btn btn-secondary flex-1">Cancel</button>
            <button onClick={onConfirm} className="btn flex-1"
              style={{ background: 'rgba(239,68,68,0.12)', color: '#ef4444', border: '1px solid rgba(239,68,68,0.25)' }}>
              <LogOut size={14} /> Sign Out
            </button>
          </div>
        </div>
      </div>
    </Portal>
  );
}

// ─── Main mobile dashboard ───────────────────────────────────────────────────
export default function MobileEmployeeDashboard() {
  const { employee: empState, empLogout } = useEmployeeAuth();
  const navigate = useNavigate();

  const today      = new Date();
  // Use UTC date string so it matches what the backend stores
  const todayStr   = `${today.getUTCFullYear()}-${String(today.getUTCMonth() + 1).padStart(2, '0')}-${String(today.getUTCDate()).padStart(2, '0')}`;
  const todayMonth = format(today, 'yyyy-MM');

  const [profile,       setProfile]       = useState(null);
  const [todayStatus,   setTodayStatus]   = useState(null);   // current attendance for today
  const [salaryLocked,  setSalaryLocked]  = useState(false);
  const [salaryDay,     setSalaryDay]     = useState(1);
  const [submitting,    setSubmitting]    = useState(false);
  const [showLogout,    setShowLogout]    = useState(false);
  const [loading,       setLoading]       = useState(true);

  // ── Load minimal data ──────────────────────────────────────────────────────
  useEffect(() => {
    const init = async () => {
      try {
        const meRes = await employeeDataAPI.getMe();
        const data  = meRes.data.data;
        setProfile(data);

        const day = data.companySettings?.salaryDay || 1;
        setSalaryDay(day);
        setSalaryLocked(today.getDate() < day);

        // Fetch today's attendance
        if (data.employee?._id) {
          const attRes = await employeeDataAPI.getAttendance(todayMonth);
          const records = attRes.data.data || [];
          const todayRecord = records.find(r => {
            const d = new Date(r.date);
            const utc = `${d.getUTCFullYear()}-${String(d.getUTCMonth() + 1).padStart(2, '0')}-${String(d.getUTCDate()).padStart(2, '0')}`;
            return utc === todayStr;
          });
          if (todayRecord) setTodayStatus(todayRecord.status);
        }
      } catch {
        toast.error('Failed to load. Please try again.');
      } finally {
        setLoading(false);
      }
    };
    init();
  }, []);

  // ── Mark attendance ────────────────────────────────────────────────────────
  const handleMark = useCallback(async (status) => {
    if (!profile?.employee?._id) {
      toast.error('Profile not set up yet. Contact your employer.');
      return;
    }
    // Toggle off if same status tapped again
    if (todayStatus === status) {
      toast('Already marked as ' + ACTIONS.find(a => a.status === status)?.label, { icon: 'ℹ️' });
      return;
    }
    setSubmitting(true);
    try {
      await employeeDataAPI.markAttendance({ date: todayStr, status });
      setTodayStatus(status);
      const label = ACTIONS.find(a => a.status === status)?.label;
      toast.success(`Marked as ${label} for today`);
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to mark attendance');
    } finally {
      setSubmitting(false);
    }
  }, [profile, todayStatus, todayStr]);

  const handleLogout = () => { empLogout(); navigate('/employee/login'); };

  // ── Derived display values ─────────────────────────────────────────────────
  const greeting = () => {
    const h = today.getHours();
    if (h < 12) return 'Good morning';
    if (h < 17) return 'Good afternoon';
    return 'Good evening';
  };

  const currentStatusInfo = ACTIONS.find(a => a.status === todayStatus);

  // ── Loading state ──────────────────────────────────────────────────────────
  if (loading) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center gap-4"
        style={{ background: 'var(--bg-primary)' }}>
        <div className="w-12 h-12 rounded-2xl flex items-center justify-center"
          style={{ background: 'var(--accent)' }}>
          <Zap size={22} className="text-white" />
        </div>
        <p className="text-sm animate-pulse" style={{ color: 'var(--text-secondary)' }}>Loading...</p>
      </div>
    );
  }

  const empDetail = profile?.employee;
  const canMark   = !!empDetail?._id;

  return (
    <div className="min-h-screen flex flex-col" style={{ background: 'var(--bg-primary)' }}>

      {/* ── Top bar ── */}
      <header className="px-5 pt-10 pb-5"
        style={{ background: 'var(--bg-secondary)', borderBottom: '1px solid var(--border)' }}>
        <div className="flex items-start justify-between">
          <div>
            <p className="text-sm font-medium" style={{ color: 'var(--text-secondary)' }}>
              {greeting()},
            </p>
            <h1 className="text-2xl font-bold mt-0.5" style={{ color: 'var(--text-primary)' }}>
              {empState?.name?.split(' ')[0]} 👋
            </h1>
            <p className="text-xs mt-1" style={{ color: 'var(--text-secondary)' }}>
              {profile?.businessName} · {empDetail?.role || 'Employee'}
            </p>
          </div>
          <div className="w-11 h-11 rounded-2xl flex items-center justify-center text-white font-bold text-lg flex-shrink-0"
            style={{ background: 'var(--accent)' }}>
            {empState?.name?.charAt(0).toUpperCase()}
          </div>
        </div>

        {/* Date pill */}
        <div className="mt-4 inline-flex items-center gap-2 px-3 py-1.5 rounded-full"
          style={{ background: 'var(--bg-elevated)', border: '1px solid var(--border)' }}>
          <span className="w-2 h-2 rounded-full" style={{ background: 'var(--accent)' }} />
          <span className="text-xs font-medium" style={{ color: 'var(--text-secondary)' }}>
            {format(today, 'EEEE, d MMMM yyyy')}
          </span>
        </div>
      </header>

      {/* ── Scrollable body ── */}
      <div className="flex-1 px-4 py-5 space-y-4 overflow-y-auto">

        {/* ── Today's status card ── */}
        <div className="card" style={{ padding: '18px 20px' }}>
          <p className="text-xs font-semibold uppercase tracking-wider mb-3"
            style={{ color: 'var(--text-secondary)' }}>Today's Status</p>

          {currentStatusInfo ? (
            <div className="flex items-center gap-3 p-3 rounded-xl"
              style={{ background: currentStatusInfo.bg, border: `1px solid ${currentStatusInfo.border}` }}>
              <span className="text-2xl">{currentStatusInfo.emoji}</span>
              <div>
                <p className="font-bold" style={{ color: currentStatusInfo.color }}>
                  {currentStatusInfo.label}
                </p>
                <p className="text-xs" style={{ color: 'var(--text-secondary)' }}>
                  Marked for today · Tap below to change
                </p>
              </div>
              <CheckCircle size={18} className="ml-auto" style={{ color: currentStatusInfo.color }} />
            </div>
          ) : (
            <div className="flex items-center gap-3 p-3 rounded-xl"
              style={{ background: 'var(--bg-elevated)', border: '1px solid var(--border)' }}>
              <span className="text-2xl">🕐</span>
              <p className="text-sm" style={{ color: 'var(--text-secondary)' }}>
                {canMark ? 'Not marked yet — tap an action below.' : 'Your profile is being set up by your employer.'}
              </p>
            </div>
          )}
        </div>

        {/* ── Mark Attendance ── */}
        <div className="card" style={{ padding: '18px 20px' }}>
          <p className="text-xs font-semibold uppercase tracking-wider mb-3"
            style={{ color: 'var(--text-secondary)' }}>Mark Attendance</p>

          <div className="grid grid-cols-2 gap-3">
            {ACTIONS.map(action => {
              const isSelected = todayStatus === action.status;
              const isDisabled = submitting || !canMark;
              return (
                <button
                  key={action.status}
                  onClick={() => handleMark(action.status)}
                  disabled={isDisabled}
                  style={{
                    background: isSelected ? action.bg : 'var(--bg-elevated)',
                    border: `2px solid ${isSelected ? action.color : 'var(--border)'}`,
                    borderRadius: 14,
                    padding: '18px 12px',
                    display: 'flex',
                    flexDirection: 'column',
                    alignItems: 'center',
                    gap: 8,
                    cursor: isDisabled ? 'not-allowed' : 'pointer',
                    opacity: isDisabled && !isSelected ? 0.5 : 1,
                    transition: 'all 0.18s ease',
                    transform: isSelected ? 'scale(1.02)' : 'scale(1)',
                    boxShadow: isSelected ? `0 4px 16px ${action.color}30` : 'none',
                  }}>
                  <span style={{ fontSize: 28 }}>{action.emoji}</span>
                  <span style={{
                    fontSize: 13,
                    fontWeight: 600,
                    color: isSelected ? action.color : 'var(--text-primary)',
                  }}>
                    {action.label}
                  </span>
                  {isSelected && (
                    <span style={{ fontSize: 10, color: action.color, fontWeight: 500 }}>✓ Selected</span>
                  )}
                </button>
              );
            })}
          </div>

          {!canMark && (
            <p className="text-xs mt-3 text-center" style={{ color: 'var(--text-secondary)' }}>
              Your employer needs to configure your profile before you can mark attendance.
            </p>
          )}
        </div>

        {/* ── Salary status ── */}
        <div className="card" style={{ padding: '16px 20px' }}>
          <p className="text-xs font-semibold uppercase tracking-wider mb-3"
            style={{ color: 'var(--text-secondary)' }}>Salary Status</p>

          {salaryLocked ? (
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl flex items-center justify-center flex-shrink-0"
                style={{ background: 'rgba(99,102,241,0.1)', border: '1px solid rgba(99,102,241,0.2)' }}>
                <Lock size={18} style={{ color: 'var(--accent)' }} />
              </div>
              <div>
                <p className="font-semibold text-sm" style={{ color: 'var(--text-primary)' }}>
                  Salary Locked
                </p>
                <p className="text-xs" style={{ color: 'var(--text-secondary)' }}>
                  Available on the {ordinal(salaryDay)} of each month
                  · {salaryDay - today.getDate()} day{salaryDay - today.getDate() !== 1 ? 's' : ''} to go
                </p>
              </div>
            </div>
          ) : (
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl flex items-center justify-center flex-shrink-0"
                style={{ background: 'rgba(16,185,129,0.1)', border: '1px solid rgba(16,185,129,0.2)' }}>
                <Wallet size={18} style={{ color: '#10b981' }} />
              </div>
              <div>
                <p className="font-semibold text-sm" style={{ color: '#10b981' }}>
                  Salary Available
                </p>
                <p className="text-xs" style={{ color: 'var(--text-secondary)' }}>
                  View your payslip in the full dashboard
                </p>
              </div>
            </div>
          )}
        </div>

      </div>

      {/* ── Fixed bottom navigation ── */}
      <div className="px-4 pb-8 pt-3 space-y-2.5"
        style={{ borderTop: '1px solid var(--border)', background: 'var(--bg-secondary)' }}>
        <button
          onClick={() => navigate('/employee/dashboard', { state: { forceFull: true } })}
          className="btn btn-secondary w-full"
          style={{ padding: '13px 20px', fontSize: 15, borderRadius: 12 }}>
          <LayoutDashboard size={17} />
          View Full Dashboard
        </button>
        <button
          onClick={() => setShowLogout(true)}
          className="btn w-full"
          style={{
            padding: '13px 20px',
            fontSize: 15,
            borderRadius: 12,
            background: 'rgba(239,68,68,0.08)',
            color: '#ef4444',
            border: '1px solid rgba(239,68,68,0.2)',
          }}>
          <LogOut size={17} />
          Sign Out
        </button>
      </div>

      {showLogout && (
        <LogoutModal onConfirm={handleLogout} onCancel={() => setShowLogout(false)} />
      )}
    </div>
  );
}
