import { useState, useEffect, useCallback } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { useEmployeeAuth } from '../../context/EmployeeAuthContext';
import { employeeDataAPI } from '../../services/api';
import toast from 'react-hot-toast';
import { format } from 'date-fns';
import {
  Download, LogOut, User, Wallet, CalendarDays, TrendingUp,
  Building2, AlertTriangle, Lock, CheckCircle, ChevronDown
} from 'lucide-react';
import Portal from '../../components/Portal';
import { useIsMobile } from '../../hooks/useIsMobile';
import MobileEmployeeDashboard from './MobileEmployeeDashboard';
import { Skeleton, EmployeeDashboardSkeleton } from '../../components/Skeletons';

// Attendance status config
const STATUS_CONFIG = {
  present:    { label: 'Present',    short: 'P',  color: '#10b981', bg: 'rgba(16,185,129,0.12)',  badgeClass: 'badge-green' },
  absent:     { label: 'Absent',     short: 'A',  color: '#ef4444', bg: 'rgba(239,68,68,0.12)',   badgeClass: 'badge-red'   },
  paid_leave: { label: 'Paid Leave', short: 'PL', color: '#6366f1', bg: 'rgba(99,102,241,0.12)',  badgeClass: 'badge-blue'  },
  half_day:   { label: 'Half Day',   short: 'H',  color: '#f59e0b', bg: 'rgba(245,158,11,0.12)', badgeClass: 'badge-yellow'},
};

const STATUS_CYCLE = ['present', 'absent', 'paid_leave', 'half_day', null]; // null = remove

function StatCard({ icon: Icon, label, value, accent }) {
  return (
    <div className="card flex items-center gap-4" style={{ padding: '14px 18px' }}>
      <div className="w-10 h-10 rounded-xl flex items-center justify-center flex-shrink-0"
        style={{ background: accent ? 'var(--accent-light)' : 'var(--bg-elevated)' }}>
        <Icon size={18} style={{ color: accent ? 'var(--accent)' : 'var(--text-secondary)' }} />
      </div>
      <div>
        <p className="text-xs" style={{ color: 'var(--text-secondary)' }}>{label}</p>
        <p className="font-bold text-base leading-tight" style={{ color: 'var(--text-primary)' }}>{value}</p>
      </div>
    </div>
  );
}

function LogoutModal({ onConfirm, onCancel }) {
  return (
    <Portal>
      <div className="modal-overlay" onClick={onCancel}>
        <div className="modal" style={{ maxWidth: 360 }} onClick={e => e.stopPropagation()}>
          <div className="flex flex-col items-center text-center mb-5">
            <div className="w-14 h-14 rounded-full flex items-center justify-center mb-4"
              style={{ background: 'rgba(239,68,68,0.12)', border: '1px solid rgba(239,68,68,0.25)' }}>
              <LogOut size={24} style={{ color: '#ef4444' }} />
            </div>
            <h2 className="text-lg font-bold mb-1" style={{ color: 'var(--text-primary)' }}>Sign out?</h2>
            <p className="text-sm" style={{ color: 'var(--text-secondary)' }}>You'll be returned to the employee login screen.</p>
          </div>
          <div className="flex gap-3">
            <button onClick={onCancel} className="btn btn-secondary flex-1">Cancel</button>
            <button onClick={onConfirm} className="btn flex-1"
              style={{ background: 'rgba(239,68,68,0.12)', color: '#ef4444', border: '1px solid rgba(239,68,68,0.25)' }}>
              <LogOut size={15} /> Sign Out
            </button>
          </div>
        </div>
      </div>
    </Portal>
  );
}

// Salary lock screen
function SalaryLocked({ salaryDay }) {
  const ord = (n) => { const s=['th','st','nd','rd'],v=n%100; return n+(s[(v-20)%10]||s[v]||s[0]); };
  return (
    <div className="card flex flex-col items-center text-center py-12">
      <div className="w-16 h-16 rounded-full flex items-center justify-center mb-4"
        style={{ background: 'rgba(99,102,241,0.1)', border: '1px solid rgba(99,102,241,0.25)' }}>
        <Lock size={28} style={{ color: 'var(--accent)' }} />
      </div>
      <h2 className="text-lg font-bold mb-2" style={{ color: 'var(--text-primary)' }}>Salary Not Yet Released</h2>
      <p className="text-sm max-w-xs" style={{ color: 'var(--text-secondary)' }}>
        Your salary for this month will be available on the{' '}
        <strong style={{ color: 'var(--accent)' }}>{ord(salaryDay)} of every month</strong>.
      </p>
      <div className="mt-4 px-4 py-2 rounded-lg" style={{ background: 'var(--bg-elevated)', border: '1px solid var(--border)' }}>
        <p className="text-xs" style={{ color: 'var(--text-secondary)' }}>
          Come back on the {ord(salaryDay)} to view your full payslip.
        </p>
      </div>
    </div>
  );
}

export default function EmployeeDashboard() {
  const { employee: empState, empLogout } = useEmployeeAuth();
  const navigate = useNavigate();
  const location = useLocation();

  // Mobile gate — show minimal mobile UI unless the employee explicitly
  // asked for the full dashboard via the "View Full Dashboard" button.
  const isMobile   = useIsMobile();
  const forceFull  = location.state?.forceFull === true;
  if (isMobile && !forceFull) return <MobileEmployeeDashboard />;

  const [profile, setProfile] = useState(null);
  const [payrollMonths, setPayrollMonths] = useState([]);
  const [selectedMonth, setSelectedMonth] = useState(format(new Date(), 'yyyy-MM'));
  const [payslip, setPayslip] = useState(null);
  const [payslipLocked, setPayslipLocked] = useState(false);
  const [payslipLockDay, setPayslipLockDay] = useState(1);
  const [attendance, setAttendance] = useState([]);
  const [adjustments, setAdjustments] = useState([]);
  const [activeTab, setActiveTab] = useState('overview');
  const [showLogout, setShowLogout] = useState(false);
  const [loading, setLoading] = useState(true);
  const [markingDate, setMarkingDate] = useState(null); // date being toggled

  const fmt = (n) => `₹${Number(n || 0).toLocaleString('en-IN')}`;
  const today = new Date();

  // Initial load
  useEffect(() => {
    const init = async () => {
      try {
        const [meRes, monthsRes] = await Promise.all([
          employeeDataAPI.getMe(),
          employeeDataAPI.getPayrollMonths(),
        ]);
        setProfile(meRes.data.data);
        setPayrollMonths(monthsRes.data.data);
      } catch {
        toast.error('Failed to load profile');
      } finally {
        setLoading(false);
      }
    };
    init();
  }, []);

  // Month-specific data
  const fetchMonthData = useCallback(async (month) => {
    try {
      const [slipRes, attRes, adjRes] = await Promise.all([
        employeeDataAPI.getPayslip(month).catch(err => {
          if (err.response?.data?.locked) {
            setPayslipLocked(true);
            setPayslipLockDay(err.response.data.salaryDay);
          } else {
            setPayslipLocked(false);
          }
          return { data: { data: null } };
        }),
        employeeDataAPI.getAttendance(month),
        employeeDataAPI.getAdjustments(month),
      ]);
      setPayslip(slipRes.data.data);
      setAttendance(attRes.data.data);
      setAdjustments(adjRes.data.data);
    } catch {}
  }, []);

  useEffect(() => {
    setPayslipLocked(false);
    setPayslip(null);
    fetchMonthData(selectedMonth);
  }, [selectedMonth, fetchMonthData]);

  const handleLogout = () => { empLogout(); navigate('/employee/login'); };

  const handleDownload = async () => {
    if (!payslip) return;
    try {
      const { payrollAPI } = await import('../../services/api');
      const res = await payrollAPI.downloadPayslip(selectedMonth, profile.employee?._id);
      const url = URL.createObjectURL(new Blob([res.data], { type: 'application/pdf' }));
      const a = document.createElement('a');
      a.href = url;
      a.download = `payslip-${empState?.name?.replace(/\s+/g, '_')}-${selectedMonth}.pdf`;
      a.click();
      URL.revokeObjectURL(url);
      toast.success('Payslip downloaded');
    } catch { toast.error('Download failed'); }
  };

  // Mark attendance for a day
  const handleMarkAttendance = async (day, currentStatus) => {
    const dateStr = `${selectedMonth}-${String(day).padStart(2, '0')}`;
    const clickedDate = new Date(dateStr);
    
    // Block future dates
    if (clickedDate > today) {
      toast.error('Cannot mark attendance for future dates');
      return;
    }

    // Block if no employeeId yet
    if (!profile?.employee?._id) {
      toast.error('Your payroll profile is not set up yet. Contact your employer.');
      return;
    }

    // Cycle through statuses
    const idx = STATUS_CYCLE.indexOf(currentStatus);
    const nextStatus = STATUS_CYCLE[(idx + 1) % STATUS_CYCLE.length];

    setMarkingDate(day);
    try {
      if (nextStatus === null) {
        // Remove entry — we don't have a delete endpoint, so mark as absent
        await employeeDataAPI.markAttendance({ date: dateStr, status: 'absent' });
      } else {
        await employeeDataAPI.markAttendance({ date: dateStr, status: nextStatus });
      }
      await fetchMonthData(selectedMonth);
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to mark attendance');
    } finally {
      setMarkingDate(null);
    }
  };

  // Build calendar
  const buildCalendar = () => {
    const [year, mon] = selectedMonth.split('-').map(Number);
    const daysInMonth = new Date(year, mon, 0).getDate();
    const map = {};
    attendance.forEach(a => { map[new Date(a.date).getDate()] = a.status; });
    return Array.from({ length: daysInMonth }, (_, i) => ({
      day: i + 1,
      status: map[i + 1] || null,
      isFuture: new Date(`${selectedMonth}-${String(i + 1).padStart(2, '0')}`) > today,
      isSunday: new Date(year, mon - 1, i + 1).getDay() === 0,
    }));
  };

  const calDays = buildCalendar();
  const [calYear, calMon] = selectedMonth.split('-').map(Number);
  const firstWeekday = new Date(calYear, calMon - 1, 1).getDay();
  const presentCount = calDays.filter(d => d.status === 'present').length;
  const monthLabel = format(new Date(selectedMonth + '-01'), 'MMMM yyyy');
  const isCurrentMonth = selectedMonth === format(today, 'yyyy-MM');

  const empDetail = profile?.employee;
  const empAuth   = profile?.auth;
  const salaryDay = profile?.companySettings?.salaryDay || 1;

  const tabs = [
    { id: 'overview',    label: 'Overview',    icon: TrendingUp   },
    { id: 'attendance',  label: 'Attendance',  icon: CalendarDays },
    { id: 'payslip',     label: 'Payslip',     icon: Wallet       },
  ];

  return (
    <div className="min-h-screen" style={{ background: 'var(--bg-primary)' }}>
      {/* Header */}
      <header className="px-5 py-4 flex items-center justify-between sticky top-0 z-10"
        style={{ background: 'var(--bg-secondary)', borderBottom: '1px solid var(--border)' }}>
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 rounded-xl flex items-center justify-center text-white font-bold text-sm"
            style={{ background: 'var(--accent)' }}>
            {empState?.name?.charAt(0).toUpperCase()}
          </div>
          <div>
            <p className="font-semibold text-sm" style={{ color: 'var(--text-primary)' }}>{empState?.name}</p>
            <p className="text-xs" style={{ color: 'var(--text-secondary)' }}>{profile?.businessName}</p>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <span className="badge badge-blue hidden sm:inline-flex">{empDetail?.role || 'Employee'}</span>
          <button onClick={() => setShowLogout(true)} className="btn btn-sm btn-secondary">
            <LogOut size={14} /> <span className="hidden sm:inline">Sign out</span>
          </button>
        </div>
      </header>

      <div className="max-w-3xl mx-auto p-4 sm:p-6">
        {/* Month selector */}
        <div className="flex items-center justify-between mb-5">
          <h1 className="text-lg font-bold" style={{ color: 'var(--text-primary)' }}>{monthLabel}</h1>
          <input type="month" className="form-input" style={{ width: 'auto' }}
            value={selectedMonth} onChange={e => setSelectedMonth(e.target.value)} />
        </div>

        {/* Tabs */}
        <div className="flex gap-1 mb-5 p-1 rounded-xl" style={{ background: 'var(--bg-secondary)', border: '1px solid var(--border)' }}>
          {tabs.map(t => (
            <button key={t.id} onClick={() => setActiveTab(t.id)}
              className="flex-1 flex items-center justify-center gap-2 py-2 px-3 rounded-lg text-sm font-medium transition-all"
              style={activeTab === t.id ? { background: 'var(--accent)', color: '#fff' } : { color: 'var(--text-secondary)' }}>
              <t.icon size={15} /> <span className="hidden sm:inline">{t.label}</span>
            </button>
          ))}
        </div>

        {/* ─── TAB CONTENT with skeleton ─── */}
        <Skeleton loading={loading} name="employee-dashboard" fallback={<EmployeeDashboardSkeleton />}>
        <div>
        {/* ─── OVERVIEW TAB ─── */}
        {activeTab === 'overview' && (
          <div className="space-y-4">
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
              <StatCard icon={Building2} label="Business"      value={profile?.businessName || '—'} />
              <StatCard icon={User}      label="Role"          value={empDetail?.role || 'Not set'} />
              <StatCard icon={Wallet}    label="Monthly Salary" value={empDetail?.salary ? fmt(empDetail.salary) : 'Not set'} accent />
              <StatCard icon={CalendarDays} label="Joined"     value={empAuth?.joiningDate ? format(new Date(empAuth.joiningDate), 'dd MMM yy') : '—'} />
            </div>

            {!empDetail?.salary && (
              <div className="card flex items-start gap-3" style={{ padding: '12px 16px' }}>
                <AlertTriangle size={18} style={{ color: '#f59e0b', flexShrink: 0 }} />
                <p className="text-sm" style={{ color: 'var(--text-secondary)' }}>
                  Your salary and role haven't been configured yet. Your employer will complete your profile shortly.
                </p>
              </div>
            )}

            {/* Salary cycle info */}
            <div className="card" style={{ padding: '12px 16px' }}>
              <div className="flex items-center gap-2">
                <CheckCircle size={15} style={{ color: 'var(--accent)' }} />
                <p className="text-sm" style={{ color: 'var(--text-secondary)' }}>
                  Salary is released on the <strong style={{ color: 'var(--accent)' }}>{salaryDay}{['th','st','nd','rd'][salaryDay%10]||'th'}</strong> of every month.
                  {isCurrentMonth && today.getDate() < salaryDay && (
                    <span> This month's payslip will be available in {salaryDay - today.getDate()} days.</span>
                  )}
                </p>
              </div>
            </div>

            {payslip && !payslipLocked && (
              <div className="card">
                <div className="flex items-center justify-between mb-4">
                  <h2 className="font-semibold" style={{ color: 'var(--text-primary)' }}>{monthLabel} Summary</h2>
                  <button onClick={handleDownload} className="btn btn-sm btn-secondary"><Download size={13} /> PDF</button>
                </div>
                {payslip.isProRated && (
                  <div className="mb-3 px-3 py-2 rounded-lg text-xs" style={{ background: 'rgba(245,158,11,0.1)', border: '1px solid rgba(245,158,11,0.25)', color: '#f59e0b' }}>
                    ★ Pro-rated salary ({payslip.proRatedDays} of {payslip.workingDays} working days — joined mid-cycle)
                  </div>
                )}
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                  {[
                    ['Base Salary',      fmt(payslip.baseSalary),           'var(--text-primary)'],
                    ['Leave Deduction',  payslip.unpaidLeaveDeduction > 0 ? `-${fmt(payslip.unpaidLeaveDeduction)}` : '—', '#ef4444'],
                    ['Overtime',         payslip.overtimePay > 0 ? `+${fmt(payslip.overtimePay)}` : '—', '#10b981'],
                    ['Net Pay',          fmt(payslip.finalSalary),           'var(--accent)'],
                  ].map(([label, val, color]) => (
                    <div key={label} className="p-3 rounded-lg" style={{ background: 'var(--bg-elevated)', border: '1px solid var(--border)' }}>
                      <p className="text-xs mb-1" style={{ color: 'var(--text-secondary)' }}>{label}</p>
                      <p className="font-bold" style={{ color }}>{val}</p>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {payslipLocked && isCurrentMonth && <SalaryLocked salaryDay={payslipLockDay} />}

            {/* Payroll history */}
            {payrollMonths.length > 0 && (
              <div className="card">
                <h2 className="font-semibold mb-3" style={{ color: 'var(--text-primary)' }}>Salary History</h2>
                <div className="space-y-2">
                  {payrollMonths.map(p => (
                    <button key={p._id} onClick={() => { setSelectedMonth(p.month); setActiveTab('payslip'); }}
                      className="w-full flex items-center justify-between p-3 rounded-lg transition-all text-left"
                      style={{ background: p.month === selectedMonth ? 'var(--accent-light)' : 'var(--bg-elevated)', border: `1px solid ${p.month === selectedMonth ? 'var(--accent)' : 'var(--border)'}` }}>
                      <span className="text-sm font-medium" style={{ color: 'var(--text-primary)' }}>
                        {format(new Date(p.month + '-01'), 'MMMM yyyy')}
                      </span>
                      <span className="font-bold text-sm" style={{ color: 'var(--accent)' }}>{fmt(p.finalSalary)}</span>
                    </button>
                  ))}
                </div>
              </div>
            )}
          </div>
        )}

        {/* ─── ATTENDANCE TAB ─── */}
        {activeTab === 'attendance' && (
          <div className="card">
            <div className="flex items-start justify-between mb-4">
              <div>
                <h2 className="font-semibold" style={{ color: 'var(--text-primary)' }}>
                  Attendance — {monthLabel}
                </h2>
                <p className="text-xs mt-0.5" style={{ color: 'var(--text-secondary)' }}>
                  Tap any past or present date to mark your status
                </p>
              </div>
              <div className="flex gap-2">
                <span className="badge badge-green">{presentCount} Present</span>
              </div>
            </div>

            {/* Calendar grid */}
            <div className="grid grid-cols-7 gap-1 mb-3">
              {['Su','Mo','Tu','We','Th','Fr','Sa'].map(d => (
                <div key={d} className="text-center text-xs font-semibold py-1" style={{ color: 'var(--text-secondary)' }}>{d}</div>
              ))}
              {/* Spacer for first day of month */}
              {Array.from({ length: firstWeekday }, (_, i) => <div key={`sp-${i}`} />)}
              {calDays.map(({ day, status, isFuture, isSunday }) => {
                const s = status ? STATUS_CONFIG[status] : null;
                const isLoading = markingDate === day;
                return (
                  <button
                    key={day}
                    onClick={() => !isFuture && !isSunday && handleMarkAttendance(day, status)}
                    disabled={isFuture || isSunday || isLoading}
                    className="aspect-square flex flex-col items-center justify-center rounded-lg text-xs transition-all"
                    style={{
                      background: s ? s.bg : (isSunday ? 'transparent' : 'var(--bg-elevated)'),
                      border: `1px solid ${s ? s.color + '55' : 'var(--border)'}`,
                      opacity: isFuture ? 0.35 : 1,
                      cursor: isFuture || isSunday ? 'default' : 'pointer',
                    }}>
                    <span style={{ color: s ? s.color : (isSunday ? 'var(--text-secondary)' : 'var(--text-primary)'), fontWeight: status ? 700 : 400 }}>
                      {isLoading ? '…' : day}
                    </span>
                    {s && !isLoading && (
                      <span className="font-bold leading-none" style={{ color: s.color, fontSize: 8 }}>{s.short}</span>
                    )}
                  </button>
                );
              })}
            </div>

            {/* Legend */}
            <div className="flex flex-wrap gap-3 pt-3" style={{ borderTop: '1px solid var(--border)' }}>
              {Object.values(STATUS_CONFIG).map(s => (
                <span key={s.label} className="flex items-center gap-1.5 text-xs" style={{ color: 'var(--text-secondary)' }}>
                  <span className="w-3 h-3 rounded" style={{ background: s.bg, border: `1px solid ${s.color}` }} />
                  {s.label}
                </span>
              ))}
              <span className="text-xs" style={{ color: 'var(--text-secondary)', opacity: 0.6 }}>· Tap a date to mark/change status</span>
            </div>
          </div>
        )}

        {/* ─── PAYSLIP TAB ─── */}
        {activeTab === 'payslip' && (
          <div className="card">
            <div className="flex items-center justify-between mb-5">
              <h2 className="font-semibold" style={{ color: 'var(--text-primary)' }}>Payslip — {monthLabel}</h2>
              {payslip && !payslipLocked && (
                <button onClick={handleDownload} className="btn btn-primary btn-sm"><Download size={13} /> Download PDF</button>
              )}
            </div>

            {payslipLocked ? (
              <SalaryLocked salaryDay={payslipLockDay} />
            ) : !payslip ? (
              <div className="text-center py-12">
                <Wallet size={36} className="mx-auto mb-3" style={{ color: 'var(--text-secondary)' }} />
                <p className="font-medium" style={{ color: 'var(--text-primary)' }}>No payslip for {monthLabel}</p>
                <p className="text-sm mt-1" style={{ color: 'var(--text-secondary)' }}>Payroll hasn't been generated by your employer yet.</p>
              </div>
            ) : (
              <div className="space-y-2">
                {payslip.isProRated && (
                  <div className="px-3 py-2 rounded-lg text-xs mb-3" style={{ background: 'rgba(245,158,11,0.1)', border: '1px solid rgba(245,158,11,0.25)', color: '#f59e0b' }}>
                    ★ Pro-rated: {payslip.proRatedDays} of {payslip.workingDays} working days applied
                  </div>
                )}
                {payslip.cycleStart && (
                  <div className="flex justify-between py-2 text-sm" style={{ borderBottom: '1px solid var(--border)' }}>
                    <span style={{ color: 'var(--text-secondary)' }}>Pay Period</span>
                    <span style={{ color: 'var(--text-primary)' }}>
                      {format(new Date(payslip.cycleStart), 'dd MMM')} → {format(new Date(payslip.cycleEnd), 'dd MMM yyyy')}
                    </span>
                  </div>
                )}
                {[
                  ['Working Days',       payslip.workingDays],
                  ['Days Present',       payslip.presentDays],
                  ['Half Days',          payslip.halfDays],
                  ['Paid Leave',         payslip.paidLeaveDays],
                  ['Absent Days',        payslip.absentDays],
                  ['Per Day Salary',     fmt(payslip.perDaySalary)],
                  ['Base Salary',        fmt(payslip.baseSalary)],
                  ['Leave Deduction',    payslip.unpaidLeaveDeduction > 0 ? `-${fmt(payslip.unpaidLeaveDeduction)}` : '—'],
                  ['Overtime Hours',     `${payslip.overtimeHours || 0}h`],
                  ['Overtime Pay',       payslip.overtimePay > 0 ? `+${fmt(payslip.overtimePay)}` : '—'],
                  ['Bonuses',            payslip.bonuses > 0 ? `+${fmt(payslip.bonuses)}` : '—'],
                  ['Manual Deductions',  payslip.deductions > 0 ? `-${fmt(payslip.deductions)}` : '—'],
                  ['Income Tax',         payslip.taxAmount > 0 ? `-${fmt(payslip.taxAmount)}` : '—'],
                  ['Provident Fund (PF)',payslip.pfAmount > 0 ? `-${fmt(payslip.pfAmount)}` : '—'],
                  ['Professional Tax',   payslip.professionalTax > 0 ? `-${fmt(payslip.professionalTax)}` : '—'],
                ].map(([label, value]) => (
                  <div key={label} className="flex justify-between py-2 text-sm" style={{ borderBottom: '1px solid var(--border)' }}>
                    <span style={{ color: 'var(--text-secondary)' }}>{label}</span>
                    <span style={{ color: 'var(--text-primary)' }}>{value}</span>
                  </div>
                ))}
                {(payslip.otherDeductDetails || []).map(od => (
                  <div key={od.label} className="flex justify-between py-2 text-sm" style={{ borderBottom: '1px solid var(--border)' }}>
                    <span style={{ color: 'var(--text-secondary)' }}>{od.label}</span>
                    <span style={{ color: '#ef4444' }}>-{fmt(od.amount)}</span>
                  </div>
                ))}
                <div className="flex justify-between py-4 mt-2">
                  <span className="font-bold text-base" style={{ color: 'var(--text-primary)' }}>Net Pay</span>
                  <span className="font-bold text-2xl" style={{ color: 'var(--accent)' }}>{fmt(payslip.finalSalary)}</span>
                </div>
              </div>
            )}
          </div>
        )}        </div>
        </Skeleton>
      </div>

      {showLogout && <LogoutModal onConfirm={handleLogout} onCancel={() => setShowLogout(false)} />}
    </div>
  );
}
