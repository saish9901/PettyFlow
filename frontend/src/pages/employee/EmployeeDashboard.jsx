import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useEmployeeAuth } from '../../context/EmployeeAuthContext';
import { employeeDataAPI } from '../../services/api';
import toast from 'react-hot-toast';
import { format } from 'date-fns';
import { Download, LogOut, User, Wallet, CalendarDays, TrendingUp, Building2, AlertTriangle, ChevronLeft, ChevronRight } from 'lucide-react';
import Portal from '../../components/Portal';

const STATUS_STYLE = {
  present:  { label: 'P', color: '#10b981', bg: 'rgba(16,185,129,0.12)' },
  absent:   { label: 'A', color: '#ef4444', bg: 'rgba(239,68,68,0.12)' },
  halfday:  { label: 'H', color: '#f59e0b', bg: 'rgba(245,158,11,0.12)' },
  paidleave:{ label: 'PL', color: '#6366f1', bg: 'rgba(99,102,241,0.12)' },
  holiday:  { label: 'Holiday', color: '#94a3b8', bg: 'rgba(148,163,184,0.1)' },
};

function StatCard({ icon: Icon, label, value, accent }) {
  return (
    <div className="card flex items-center gap-4" style={{ padding: '16px 20px' }}>
      <div className="w-11 h-11 rounded-xl flex items-center justify-center flex-shrink-0"
        style={{ background: accent ? 'var(--accent-light)' : 'var(--bg-elevated)' }}>
        <Icon size={20} style={{ color: accent ? 'var(--accent)' : 'var(--text-secondary)' }} />
      </div>
      <div>
        <p className="text-xs" style={{ color: 'var(--text-secondary)' }}>{label}</p>
        <p className="font-bold text-lg leading-tight" style={{ color: 'var(--text-primary)' }}>{value}</p>
      </div>
    </div>
  );
}

// Logout confirmation modal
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

export default function EmployeeDashboard() {
  const { employee, empLogout } = useEmployeeAuth();
  const navigate = useNavigate();
  const [profile, setProfile] = useState(null);
  const [payrollMonths, setPayrollMonths] = useState([]);
  const [selectedMonth, setSelectedMonth] = useState(format(new Date(), 'yyyy-MM'));
  const [payslip, setPayslip] = useState(null);
  const [attendance, setAttendance] = useState([]);
  const [adjustments, setAdjustments] = useState([]);
  const [activeTab, setActiveTab] = useState('overview');
  const [showLogout, setShowLogout] = useState(false);
  const [loading, setLoading] = useState(true);

  const fmt = (n) => `₹${Number(n || 0).toLocaleString('en-IN')}`;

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

  useEffect(() => {
    const fetchMonthData = async () => {
      try {
        const [slipRes, attRes, adjRes] = await Promise.all([
          employeeDataAPI.getPayslip(selectedMonth).catch(() => ({ data: { data: null } })),
          employeeDataAPI.getAttendance(selectedMonth),
          employeeDataAPI.getAdjustments(selectedMonth),
        ]);
        setPayslip(slipRes.data.data);
        setAttendance(attRes.data.data);
        setAdjustments(adjRes.data.data);
      } catch {}
    };
    fetchMonthData();
  }, [selectedMonth]);

  const handleLogout = () => { empLogout(); navigate('/employee/login'); };

  const handleDownload = async () => {
    if (!payslip) return;
    try {
      const { payrollAPI } = await import('../../services/api');
      const res = await payrollAPI.downloadPayslip(selectedMonth, profile.employee?._id);
      const url = URL.createObjectURL(new Blob([res.data], { type: 'application/pdf' }));
      const a = document.createElement('a'); a.href = url;
      a.download = `payslip-${employee?.name?.replace(/\s+/g, '_')}-${selectedMonth}.pdf`;
      a.click(); URL.revokeObjectURL(url);
      toast.success('Payslip downloaded');
    } catch { toast.error('Download failed'); }
  };

  // Build calendar days for attendance
  const buildCalendar = () => {
    const [year, mon] = selectedMonth.split('-').map(Number);
    const daysInMonth = new Date(year, mon, 0).getDate();
    const map = {};
    attendance.forEach(a => { map[new Date(a.date).getDate()] = a.status; });
    return Array.from({ length: daysInMonth }, (_, i) => ({ day: i + 1, status: map[i + 1] || null }));
  };

  const calDays = buildCalendar();
  const presentCount = calDays.filter(d => d.status === 'present').length;
  const absentCount  = calDays.filter(d => d.status === 'absent').length;
  const monthLabel   = format(new Date(selectedMonth + '-01'), 'MMMM yyyy');

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center" style={{ background: 'var(--bg-primary)' }}>
        <p style={{ color: 'var(--text-secondary)' }}>Loading...</p>
      </div>
    );
  }

  const empDetail = profile?.employee;
  const empAuth   = profile?.auth;

  const tabs = [
    { id: 'overview', label: 'Overview', icon: TrendingUp },
    { id: 'payslip',  label: 'Payslip',  icon: Wallet },
    { id: 'attendance',label: 'Attendance',icon: CalendarDays },
  ];

  return (
    <div className="min-h-screen" style={{ background: 'var(--bg-primary)' }}>
      {/* Header */}
      <header className="px-6 py-4 flex items-center justify-between" style={{ background: 'var(--bg-secondary)', borderBottom: '1px solid var(--border)' }}>
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 rounded-xl flex items-center justify-center" style={{ background: 'var(--accent)' }}>
            <span className="text-white font-bold text-sm">{employee?.name?.charAt(0).toUpperCase()}</span>
          </div>
          <div>
            <p className="font-semibold text-sm" style={{ color: 'var(--text-primary)' }}>{employee?.name}</p>
            <p className="text-xs" style={{ color: 'var(--text-secondary)' }}>{profile?.businessName}</p>
          </div>
        </div>
        <div className="flex items-center gap-3">
          <span className="badge badge-blue hidden sm:inline-flex">{empDetail?.role || 'Employee'}</span>
          <button onClick={() => setShowLogout(true)} className="btn btn-sm btn-secondary" title="Sign out">
            <LogOut size={14} /> <span className="hidden sm:inline">Sign out</span>
          </button>
        </div>
      </header>

      <div className="max-w-4xl mx-auto p-4 sm:p-6">
        {/* Month selector */}
        <div className="flex items-center justify-between mb-6">
          <h1 className="text-xl font-bold" style={{ color: 'var(--text-primary)' }}>{monthLabel}</h1>
          <input type="month" className="form-input" style={{ width: 'auto' }}
            value={selectedMonth} onChange={e => setSelectedMonth(e.target.value)} />
        </div>

        {/* Tabs */}
        <div className="flex gap-1 mb-6 p-1 rounded-xl" style={{ background: 'var(--bg-secondary)', border: '1px solid var(--border)' }}>
          {tabs.map(t => (
            <button key={t.id} onClick={() => setActiveTab(t.id)}
              className="flex-1 flex items-center justify-center gap-2 py-2 px-3 rounded-lg text-sm font-medium transition-all"
              style={activeTab === t.id
                ? { background: 'var(--accent)', color: '#fff' }
                : { color: 'var(--text-secondary)' }}>
              <t.icon size={15} /> <span className="hidden sm:inline">{t.label}</span>
            </button>
          ))}
        </div>

        {/* OVERVIEW TAB */}
        {activeTab === 'overview' && (
          <div className="space-y-4">
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
              <StatCard icon={Building2} label="Business" value={profile?.businessName || '—'} />
              <StatCard icon={User} label="Role" value={empDetail?.role || 'Not set'} />
              <StatCard icon={Wallet} label="Monthly Salary" value={empDetail?.salary ? fmt(empDetail.salary) : 'Not set'} accent />
              <StatCard icon={CalendarDays} label="Joined" value={empAuth?.joiningDate ? format(new Date(empAuth.joiningDate), 'dd MMM yy') : '—'} />
            </div>

            {!empDetail?.salary && (
              <div className="card flex items-start gap-3" style={{ padding: '14px 18px' }}>
                <AlertTriangle size={18} style={{ color: 'var(--warning)', flexShrink: 0 }} />
                <p className="text-sm" style={{ color: 'var(--text-secondary)' }}>
                  Your salary and role haven't been set yet. Your employer will complete your profile shortly.
                </p>
              </div>
            )}

            {payslip && (
              <div className="card">
                <div className="flex items-center justify-between mb-4">
                  <h2 className="font-semibold" style={{ color: 'var(--text-primary)' }}>{monthLabel} Summary</h2>
                  <button onClick={handleDownload} className="btn btn-sm btn-secondary"><Download size={13} /> PDF</button>
                </div>
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                  {[
                    ['Base Salary', fmt(payslip.baseSalary), 'var(--text-primary)'],
                    ['Leave Deduction', payslip.unpaidLeaveDeduction > 0 ? `-${fmt(payslip.unpaidLeaveDeduction)}` : '—', '#ef4444'],
                    ['Overtime', payslip.overtimePay > 0 ? `+${fmt(payslip.overtimePay)}` : '—', '#10b981'],
                    ['Net Pay', fmt(payslip.finalSalary), 'var(--accent)'],
                  ].map(([label, val, color]) => (
                    <div key={label} className="p-3 rounded-lg" style={{ background: 'var(--bg-elevated)', border: '1px solid var(--border)' }}>
                      <p className="text-xs mb-1" style={{ color: 'var(--text-secondary)' }}>{label}</p>
                      <p className="font-bold" style={{ color }}>{val}</p>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Adjustments summary */}
            {adjustments.length > 0 && (
              <div className="card">
                <h2 className="font-semibold mb-3" style={{ color: 'var(--text-primary)' }}>Adjustments</h2>
                <div className="space-y-2">
                  {adjustments.map(adj => (
                    <div key={adj._id} className="flex items-center justify-between p-3 rounded-lg"
                      style={{ background: 'var(--bg-elevated)', border: '1px solid var(--border)' }}>
                      <div className="flex items-center gap-2">
                        <span className={`badge ${adj.type === 'bonus' ? 'badge-green' : 'badge-red'}`}>{adj.type}</span>
                        <span className="text-sm" style={{ color: 'var(--text-primary)' }}>{adj.label}</span>
                      </div>
                      <span className="font-semibold text-sm" style={{ color: adj.type === 'bonus' ? '#10b981' : '#ef4444' }}>
                        {adj.type === 'bonus' ? '+' : '-'}{fmt(adj.amount)}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {payrollMonths.length > 0 && (
              <div className="card">
                <h2 className="font-semibold mb-3" style={{ color: 'var(--text-primary)' }}>Salary History</h2>
                <div className="space-y-2">
                  {payrollMonths.map(p => (
                    <button key={p._id} onClick={() => setSelectedMonth(p.month)}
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

        {/* PAYSLIP TAB */}
        {activeTab === 'payslip' && (
          <div className="card">
            <div className="flex items-center justify-between mb-5">
              <h2 className="font-semibold" style={{ color: 'var(--text-primary)' }}>Payslip — {monthLabel}</h2>
              {payslip && (
                <button onClick={handleDownload} className="btn btn-primary btn-sm"><Download size={13} /> Download PDF</button>
              )}
            </div>
            {!payslip ? (
              <div className="text-center py-12">
                <Wallet size={36} className="mx-auto mb-3" style={{ color: 'var(--text-secondary)' }} />
                <p className="font-medium" style={{ color: 'var(--text-primary)' }}>No payslip for {monthLabel}</p>
                <p className="text-sm mt-1" style={{ color: 'var(--text-secondary)' }}>Payroll hasn't been generated yet for this month.</p>
              </div>
            ) : (
              <div className="space-y-3">
                {[
                  ['Working Days', payslip.workingDays],
                  ['Days Present', payslip.presentDays],
                  ['Days Absent', payslip.absentDays],
                  ['Paid Leave Days', payslip.paidLeaveDays],
                  ['Half Days', payslip.halfDays],
                  ['Per Day Salary', fmt(payslip.perDaySalary)],
                  ['Base Salary', fmt(payslip.baseSalary)],
                  ['Leave Deduction', payslip.unpaidLeaveDeduction > 0 ? `-${fmt(payslip.unpaidLeaveDeduction)}` : '—'],
                  ['Overtime Hours', `${payslip.overtimeHours || 0}h`],
                  ['Overtime Pay', payslip.overtimePay > 0 ? `+${fmt(payslip.overtimePay)}` : '—'],
                  ['Bonuses', payslip.bonuses > 0 ? `+${fmt(payslip.bonuses)}` : '—'],
                  ['Deductions', payslip.deductions > 0 ? `-${fmt(payslip.deductions)}` : '—'],
                ].map(([label, value]) => (
                  <div key={label} className="flex justify-between py-2 text-sm" style={{ borderBottom: '1px solid var(--border)' }}>
                    <span style={{ color: 'var(--text-secondary)' }}>{label}</span>
                    <span style={{ color: 'var(--text-primary)' }}>{value}</span>
                  </div>
                ))}
                <div className="flex justify-between py-3 mt-2">
                  <span className="font-bold" style={{ color: 'var(--text-primary)' }}>Net Pay</span>
                  <span className="font-bold text-xl" style={{ color: 'var(--accent)' }}>{fmt(payslip.finalSalary)}</span>
                </div>
              </div>
            )}
          </div>
        )}

        {/* ATTENDANCE TAB */}
        {activeTab === 'attendance' && (
          <div className="card">
            <div className="flex items-center justify-between mb-4">
              <h2 className="font-semibold" style={{ color: 'var(--text-primary)' }}>Attendance — {monthLabel}</h2>
              <div className="flex gap-2 text-xs">
                <span className="badge badge-green">{presentCount} Present</span>
                <span className="badge badge-red">{absentCount} Absent</span>
              </div>
            </div>
            {calDays.length === 0 ? (
              <p className="text-center py-8 text-sm" style={{ color: 'var(--text-secondary)' }}>No attendance data</p>
            ) : (
              <div className="grid grid-cols-7 gap-1.5">
                {['Sun','Mon','Tue','Wed','Thu','Fri','Sat'].map(d => (
                  <div key={d} className="text-center text-xs font-semibold py-1" style={{ color: 'var(--text-secondary)' }}>{d}</div>
                ))}
                {/* spacer for first day */}
                {Array.from({ length: new Date(selectedMonth + '-01').getDay() }, (_, i) => (
                  <div key={`sp-${i}`} />
                ))}
                {calDays.map(({ day, status }) => {
                  const s = status ? STATUS_STYLE[status] : null;
                  return (
                    <div key={day} className="aspect-square flex flex-col items-center justify-center rounded-lg text-xs"
                      style={{ background: s ? s.bg : 'var(--bg-elevated)', border: '1px solid var(--border)' }}>
                      <span style={{ color: s ? s.color : 'var(--text-secondary)', fontWeight: status ? 700 : 400 }}>{day}</span>
                      {s && <span className="text-xs font-bold" style={{ color: s.color, fontSize: 9 }}>{s.label}</span>}
                    </div>
                  );
                })}
              </div>
            )}
            <div className="flex flex-wrap gap-2 mt-4 pt-4" style={{ borderTop: '1px solid var(--border)' }}>
              {Object.values(STATUS_STYLE).map(s => (
                <span key={s.label} className="flex items-center gap-1 text-xs" style={{ color: 'var(--text-secondary)' }}>
                  <span className="w-3 h-3 rounded" style={{ background: s.bg, border: `1px solid ${s.color}` }} />
                  {s.label}
                </span>
              ))}
            </div>
          </div>
        )}
      </div>

      {showLogout && <LogoutModal onConfirm={handleLogout} onCancel={() => setShowLogout(false)} />}
    </div>
  );
}
