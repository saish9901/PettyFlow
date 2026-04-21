import { useState, useEffect } from 'react';
import { payrollAPI, employeeAPI } from '../services/api';
import toast from 'react-hot-toast';
import { format } from 'date-fns';
import { Download, TrendingUp, ChevronDown, ChevronUp, AlertTriangle } from 'lucide-react';
import { Skeleton, PayrollSkeleton } from '../components/Skeletons';

function PayslipRow({ record, month }) {
  const [expanded, setExpanded] = useState(false);
  const [downloading, setDownloading] = useState(false);
  const emp = record.employeeId;
  const fmt = (n) => `₹${Number(n || 0).toLocaleString('en-IN')}`;

  const handleDownload = async () => {
    setDownloading(true);
    try {
      const res = await payrollAPI.downloadPayslip(month, emp._id);
      const url = URL.createObjectURL(new Blob([res.data], { type: 'application/pdf' }));
      const a = document.createElement('a');
      a.href = url;
      a.download = `payslip-${emp.name.replace(/\s+/g, '_')}-${month}.pdf`;
      a.click();
      URL.revokeObjectURL(url);
      toast.success('Payslip downloaded');
    } catch {
      toast.error('Download failed');
    } finally {
      setDownloading(false);
    }
  };

  return (
    <>
      <tr>
        <td>
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 rounded-full flex items-center justify-center text-xs font-bold text-white"
              style={{ background: 'var(--accent)' }}>
              {emp?.name?.charAt(0).toUpperCase()}
            </div>
            <div>
              <p className="font-medium text-sm" style={{ color: 'var(--text-primary)' }}>{emp?.name}</p>
              <p className="text-xs" style={{ color: 'var(--text-secondary)' }}>{emp?.role}</p>
            </div>
          </div>
        </td>
        <td>
          <div className="text-xs" style={{ color: 'var(--text-secondary)' }}>
            <span className="badge badge-blue mr-1">{record.presentDays}P</span>
            {record.absentDays > 0 && <span className="badge badge-red mr-1">{record.absentDays}A</span>}
            {record.paidLeaveDays > 0 && <span className="badge badge-blue mr-1">{record.paidLeaveDays}PL</span>}
            {record.halfDays > 0 && <span className="badge badge-yellow">{record.halfDays}H</span>}
          </div>
        </td>
        <td className="text-sm">{fmt(record.baseSalary)}</td>
        <td className="text-sm" style={{ color: record.unpaidLeaveDeduction > 0 ? '#ef4444' : 'var(--text-secondary)' }}>
          {record.unpaidLeaveDeduction > 0 ? `-${fmt(record.unpaidLeaveDeduction)}` : '—'}
        </td>
        <td className="text-sm" style={{ color: record.overtimePay > 0 ? '#10b981' : 'var(--text-secondary)' }}>
          {record.overtimePay > 0 ? `+${fmt(record.overtimePay)}` : '—'}
        </td>
        <td className="text-sm" style={{ color: (record.bonuses - record.deductions) >= 0 ? '#10b981' : '#ef4444' }}>
          {record.bonuses > 0 || record.deductions > 0
            ? `${record.bonuses - record.deductions >= 0 ? '+' : ''}${fmt(record.bonuses - record.deductions)}`
            : '—'}
        </td>
        <td>
          <span className="font-bold text-sm" style={{ color: 'var(--accent)' }}>{fmt(record.finalSalary)}</span>
        </td>
        <td>
          <div className="flex items-center gap-2">
            <button onClick={handleDownload} disabled={downloading} className="btn btn-sm btn-secondary" title="Download Payslip">
              <Download size={13} />
            </button>
            <button onClick={() => setExpanded(v => !v)} className="btn btn-sm btn-secondary" title="Details">
              {expanded ? <ChevronUp size={13} /> : <ChevronDown size={13} />}
            </button>
          </div>
        </td>
      </tr>
      {expanded && (
        <tr style={{ background: '#f9fafb' }}>
          <td colSpan={8} className="p-4">
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              <div className="p-3 rounded-lg" style={{ background: 'var(--bg-elevated)', border: '1px solid var(--border)' }}>
                <p className="text-xs mb-1" style={{ color: 'var(--text-secondary)' }}>Working Days</p>
                <p className="font-bold" style={{ color: 'var(--text-primary)' }}>{record.workingDays}</p>
              </div>
              <div className="p-3 rounded-lg" style={{ background: 'var(--bg-elevated)', border: '1px solid var(--border)' }}>
                <p className="text-xs mb-1" style={{ color: 'var(--text-secondary)' }}>Per Day Salary</p>
                <p className="font-bold" style={{ color: 'var(--text-primary)' }}>{fmt(record.perDaySalary)}</p>
              </div>
              <div className="p-3 rounded-lg" style={{ background: 'var(--bg-elevated)', border: '1px solid var(--border)' }}>
                <p className="text-xs mb-1" style={{ color: 'var(--text-secondary)' }}>Overtime Hours</p>
                <p className="font-bold" style={{ color: record.overtimeHours > 0 ? '#10b981' : 'var(--text-primary)' }}>{record.overtimeHours}h</p>
              </div>
              <div className="p-3 rounded-lg" style={{ background: 'var(--bg-elevated)', border: '1px solid var(--border)' }}>
                <p className="text-xs mb-1" style={{ color: 'var(--text-secondary)' }}>Net Pay</p>
                <p className="font-bold text-lg" style={{ color: 'var(--accent)' }}>{fmt(record.finalSalary)}</p>
              </div>
            </div>
            {record.adjustmentDetails?.length > 0 && (
              <div className="mt-3">
                <p className="text-xs font-semibold uppercase tracking-wider mb-2" style={{ color: 'var(--text-secondary)' }}>Adjustments</p>
                <div className="flex flex-wrap gap-2">
                  {record.adjustmentDetails.map((adj, i) => (
                    <span key={i} className={`badge ${adj.type === 'bonus' ? 'badge-green' : 'badge-red'}`}>
                      {adj.type === 'bonus' ? '+' : '-'}{fmt(adj.amount)} · {adj.label}
                    </span>
                  ))}
                </div>
              </div>
            )}
          </td>
        </tr>
      )}
    </>
  );
}

export default function PayrollPage() {
  const [monthDate, setMonthDate] = useState(new Date());
  const [payroll, setPayroll] = useState({ data: [], totalPayroll: 0, count: 0 });
  const [loading, setLoading] = useState(true);
  const [generating, setGenerating] = useState(false);
  const [activeCount, setActiveCount] = useState(0);

  const month = format(monthDate, 'yyyy-MM');
  const monthLabel = format(monthDate, 'MMMM yyyy');
  const fmt = (n) => `₹${Number(n || 0).toLocaleString('en-IN')}`;

  const fetchPayroll = async () => {
    setLoading(true);
    try {
      const res = await payrollAPI.getByMonth(month);
      setPayroll(res.data);
    } catch { setPayroll({ data: [], totalPayroll: 0, count: 0 }); }
    finally { setLoading(false); }
  };

  useEffect(() => {
    fetchPayroll();
    employeeAPI.getAll().then(r => setActiveCount(r.data.data.filter(e => e.isActive).length)).catch(() => {});
  }, [month]);

  const handleGenerate = async () => {
    setGenerating(true);
    try {
      await payrollAPI.generate(month);
      await fetchPayroll();
      toast.success(`Payroll generated for ${monthLabel}`);
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to generate payroll');
    } finally {
      setGenerating(false);
    }
  };

  const payrollGenerated = payroll.count > 0;

  return (
    <div>
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-8">
        <div>
          <h1 className="text-2xl font-bold" style={{ color: 'var(--text-primary)' }}>Payroll</h1>
          <p className="text-sm mt-1" style={{ color: 'var(--text-secondary)' }}>
            {payrollGenerated ? `${payroll.count} employees · Total ${fmt(payroll.totalPayroll)}` : `Generate payroll for ${monthLabel}`}
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <input type="month" className="form-input"
            value={month}
            onChange={e => setMonthDate(new Date(e.target.value + '-01'))} />
          <button onClick={handleGenerate} disabled={generating || activeCount === 0} className="btn btn-primary">
            {generating
              ? <><span className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" /> Generating...</>
              : <><TrendingUp size={15} /> {payrollGenerated ? 'Re-generate' : 'Generate Payroll'}</>
            }
          </button>
        </div>
      </div>

      <Skeleton loading={loading} name="payroll" fallback={<PayrollSkeleton />}>
        {!payrollGenerated ? (
          <div className="card text-center py-16">
            <AlertTriangle size={40} className="mx-auto mb-3" style={{ color: 'var(--warning)' }} />
            <p className="font-semibold text-lg mb-1" style={{ color: 'var(--text-primary)' }}>No payroll generated</p>
            <p className="text-sm mb-6" style={{ color: 'var(--text-secondary)' }}>
              {activeCount === 0 ? 'Add active employees first.' : `Click "Generate Payroll" to calculate salaries for all ${activeCount} active employees.`}
            </p>
            {activeCount > 0 && (
              <button onClick={handleGenerate} disabled={generating} className="btn btn-primary mx-auto">
                <TrendingUp size={15} /> Generate Payroll for {monthLabel}
              </button>
            )}
          </div>
        ) : (
        <div className="card p-0">
          <div className="flex items-center justify-between p-5" style={{ borderBottom: '1px solid var(--border)' }}>
            <h2 className="font-semibold" style={{ color: 'var(--text-primary)' }}>{monthLabel} Salary Sheet</h2>
            <div className="flex items-center gap-4">
              <div className="text-right">
                <p className="text-xs" style={{ color: 'var(--text-secondary)' }}>Total Payroll</p>
                <p className="font-bold text-xl" style={{ color: 'var(--text-primary)' }}>{fmt(payroll.totalPayroll)}</p>
              </div>
              <span className="badge badge-green">Generated</span>
            </div>
          </div>
          <div className="table-wrapper">
            <table>
              <thead>
                <tr>
                  <th>Employee</th>
                  <th>Attendance</th>
                  <th>Base Salary</th>
                  <th>Leave Ded.</th>
                  <th>Overtime</th>
                  <th>Adjustments</th>
                  <th>Net Pay</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {payroll.data.map(record => (
                  <PayslipRow key={record._id} record={record} month={month} />
                ))}
              </tbody>
            </table>
          </div>
          <div className="p-5 flex justify-end" style={{ borderTop: '1px solid var(--border)' }}>
            <div className="text-right">
              <p className="text-sm" style={{ color: 'var(--text-secondary)' }}>Total Payroll ({payroll.count} employees)</p>
              <p className="text-3xl font-bold mt-1" style={{ color: 'var(--text-primary)' }}>{fmt(payroll.totalPayroll)}</p>
            </div>
          </div>
          </div>
        )}
      </Skeleton>
    </div>
  );
}
