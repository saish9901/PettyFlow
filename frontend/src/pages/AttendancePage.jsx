import { useState, useEffect } from 'react';
import { employeeAPI, attendanceAPI } from '../services/api';
import toast from 'react-hot-toast';
import { format, getDaysInMonth, startOfMonth, getDay } from 'date-fns';
import { ChevronLeft, ChevronRight, Save } from 'lucide-react';
import { Skeleton, AttendanceSkeleton } from '../components/Skeletons';

const STATUS_OPTIONS = [
  { value: 'present', label: 'P', color: '#10b981', title: 'Present' },
  { value: 'absent', label: 'A', color: '#ef4444', title: 'Absent' },
  { value: 'paid_leave', label: 'PL', color: '#374151', title: 'Paid Leave' },
  { value: 'half_day', label: 'H', color: '#f59e0b', title: 'Half Day' },
];

function StatusCell({ status, onClick }) {
  const opt = STATUS_OPTIONS.find(o => o.value === status);
  return (
    <button
      onClick={onClick}
      title={opt?.title || 'Click to mark'}
      className="w-8 h-8 rounded text-xs font-bold transition-all hover:scale-110"
      style={{
        background: opt ? opt.color + '22' : 'var(--bg-elevated)',
        color: opt ? opt.color : 'var(--text-secondary)',
        border: `1px solid ${opt ? opt.color + '44' : 'var(--border)'}`,
      }}
    >
      {opt ? opt.label : '·'}
    </button>
  );
}

export default function AttendancePage() {
  const [employees, setEmployees] = useState([]);
  const [attendance, setAttendance] = useState({}); // { empId+date: status }
  const [currentDate, setCurrentDate] = useState(new Date());
  const [saving, setSaving] = useState(false);
  const [changes, setChanges] = useState({});
  const [loading, setLoading] = useState(true);

  const month = format(currentDate, 'yyyy-MM');
  const year = currentDate.getFullYear();
  const mon = currentDate.getMonth();
  const totalDays = getDaysInMonth(currentDate);

  const days = Array.from({ length: totalDays }, (_, i) => i + 1);

  useEffect(() => {
    setLoading(true);
    employeeAPI.getAll()
      .then(r => setEmployees(r.data.data.filter(e => e.isActive)))
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  useEffect(() => {
    if (!employees.length) return;
    attendanceAPI.getByMonth(month).then(res => {
      const map = {};
      res.data.data.forEach(rec => {
        const date = format(new Date(rec.date), 'yyyy-MM-dd');
        map[`${rec.employeeId}_${date}`] = rec.status;
      });
      setAttendance(map);
      setChanges({});
    }).catch(() => {});
  }, [month, employees.length]);

  const cycleStatus = (empId, day) => {
    const date = format(new Date(year, mon, day), 'yyyy-MM-dd');
    const key = `${empId}_${date}`;
    const current = changes[key] ?? attendance[key] ?? null;
    const idx = STATUS_OPTIONS.findIndex(o => o.value === current);
    const next = STATUS_OPTIONS[(idx + 1) % STATUS_OPTIONS.length].value;
    setChanges(p => ({ ...p, [key]: next }));
  };

  const getStatus = (empId, day) => {
    const date = format(new Date(year, mon, day), 'yyyy-MM-dd');
    const key = `${empId}_${date}`;
    return changes[key] ?? attendance[key] ?? null;
  };

  const handleSave = async () => {
    if (!Object.keys(changes).length) { toast('No changes to save'); return; }
    setSaving(true);
    try {
      const records = Object.entries(changes).map(([key, status]) => {
        const [empId, date] = key.split('_');
        return { employeeId: empId, date, status };
      });
      await attendanceAPI.save({ records });
      setAttendance(p => ({ ...p, ...changes }));
      setChanges({});
      toast.success(`${records.length} records saved`);
    } catch (err) {
      toast.error(err.response?.data?.message || 'Save failed');
    } finally {
      setSaving(false);
    }
  };

  const isWeekend = (day) => {
    const d = getDay(new Date(year, mon, day));
    return d === 0; // Sunday only
  };

  const monthSummary = (empId) => {
    const counts = { present: 0, absent: 0, paid_leave: 0, half_day: 0 };
    days.forEach(day => {
      if (!isWeekend(day)) {
        const s = getStatus(empId, day);
        if (s && counts[s] !== undefined) counts[s]++;
      }
    });
    return counts;
  };

  const prevMonth = () => setCurrentDate(d => new Date(d.getFullYear(), d.getMonth() - 1, 1));
  const nextMonth = () => setCurrentDate(d => new Date(d.getFullYear(), d.getMonth() + 1, 1));

  return (
    <div>
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-6">
        <div>
          <h1 className="text-2xl font-bold" style={{ color: 'var(--text-primary)' }}>Attendance</h1>
          <p className="text-sm mt-1" style={{ color: 'var(--text-secondary)' }}>Click cells to cycle: P → A → PL → H</p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <div className="flex items-center gap-1 p-1" style={{ background: 'var(--bg-card)', border: '1px solid var(--border)', borderRadius: 8 }}>
            <button onClick={prevMonth} className="btn btn-sm btn-secondary p-1.5"><ChevronLeft size={15} /></button>
            <span className="px-2 font-medium text-sm" style={{ color: 'var(--text-primary)' }}>{format(currentDate, 'MMMM yyyy')}</span>
            <button onClick={nextMonth} className="btn btn-sm btn-secondary p-1.5"><ChevronRight size={15} /></button>
          </div>
          {Object.keys(changes).length > 0 && (
            <button onClick={handleSave} disabled={saving} className="btn btn-primary">
              <Save size={15} /> {saving ? 'Saving...' : `Save ${Object.keys(changes).length} changes`}
            </button>
          )}
        </div>
      </div>

      {/* Legend */}
      <div className="flex gap-4 mb-4">
        {STATUS_OPTIONS.map(o => (
          <span key={o.value} className="flex items-center gap-1.5 text-xs" style={{ color: 'var(--text-secondary)' }}>
            <span className="w-5 h-5 rounded text-xs font-bold flex items-center justify-center" style={{ background: o.color + '22', color: o.color, border: `1px solid ${o.color}44` }}>{o.label}</span>
            {o.title}
          </span>
        ))}
      </div>

      <Skeleton loading={loading} name="attendance" fallback={<AttendanceSkeleton />}>
        {employees.length === 0 ? (
          <div className="card text-center py-12" style={{ color: 'var(--text-secondary)' }}>No active employees found.</div>
        ) : (
          <div className="card p-0 overflow-hidden">
            <div style={{ overflowX: 'auto' }}>
              <table style={{ minWidth: `${100 + employees.length > 0 ? days.length * 38 + 300 : 600}px` }}>
                <thead>
                  <tr style={{ borderBottom: '1px solid var(--border)' }}>
                    <th style={{ minWidth: 160, position: 'sticky', left: 0, background: 'var(--bg-card)', zIndex: 2 }}>Employee</th>
                    {days.map(d => (
                      <th key={d} style={{
                        minWidth: 36, padding: '8px 4px', textAlign: 'center', fontSize: 11,
                        color: isWeekend(d) ? 'var(--text-secondary)' : 'inherit',
                        opacity: isWeekend(d) ? 0.5 : 1,
                      }}>
                        <div>{d}</div>
                        <div style={{ fontSize: 10, color: 'var(--text-secondary)' }}>{format(new Date(year, mon, d), 'EEE').slice(0,1)}</div>
                      </th>
                    ))}
                    <th style={{ minWidth: 180, fontSize: 11 }}>Summary</th>
                  </tr>
                </thead>
                <tbody>
                  {employees.map(emp => {
                    const summary = monthSummary(emp._id);
                    return (
                      <tr key={emp._id}>
                        <td style={{ position: 'sticky', left: 0, background: 'var(--bg-card)', zIndex: 1 }}>
                          <div className="flex items-center gap-2">
                            <div className="w-7 h-7 rounded-full flex items-center justify-center text-xs font-bold text-white flex-shrink-0"
                              style={{ background: 'var(--accent)' }}>{emp.name.charAt(0).toUpperCase()}</div>
                            <div>
                              <p className="text-sm font-medium" style={{ color: 'var(--text-primary)' }}>{emp.name}</p>
                              <p className="text-xs" style={{ color: 'var(--text-secondary)' }}>{emp.role}</p>
                            </div>
                          </div>
                        </td>
                        {days.map(d => (
                          <td key={d} style={{ padding: '6px 4px', textAlign: 'center', opacity: isWeekend(d) ? 0.3 : 1 }}>
                            {isWeekend(d)
                              ? <span className="text-xs" style={{ color: 'var(--text-secondary)' }}>—</span>
                              : <StatusCell status={getStatus(emp._id, d)} onClick={() => cycleStatus(emp._id, d)} />}
                          </td>
                        ))}
                        <td>
                          <div className="flex gap-1.5 flex-wrap">
                            {[
                              { key: 'present', label: 'P', color: '#10b981' },
                              { key: 'absent', label: 'A', color: '#ef4444' },
                              { key: 'paid_leave', label: 'PL', color: '#374151' },
                              { key: 'half_day', label: 'H', color: '#f59e0b' },
                            ].map(({ key, label, color }) => (
                              <span key={key} className="text-xs px-1.5 py-0.5 rounded font-medium" style={{ background: color + '22', color }}>
                                {label}: {summary[key]}
                              </span>
                            ))}
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>
        )}
      </Skeleton>
    </div>
  );
}
