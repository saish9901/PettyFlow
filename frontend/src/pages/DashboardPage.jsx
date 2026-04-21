import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { employeeAPI, payrollAPI } from '../services/api';
import { useAuth } from '../context/AuthContext';
import { Users, Wallet, CheckCircle, AlertCircle, ArrowRight, TrendingUp, Clock } from 'lucide-react';
import { format } from 'date-fns';
import toast from 'react-hot-toast';
import { Skeleton, DashboardSkeleton } from '../components/Skeletons';

function StatCard({ icon: Icon, label, value, color, sub }) {
  return (
    <div className="card flex items-start gap-4">
      <div className="w-11 h-11 rounded-xl flex items-center justify-center flex-shrink-0" style={{ background: color + '22' }}>
        <Icon size={20} style={{ color }} />
      </div>
      <div>
        <p className="text-sm mb-0.5" style={{ color: 'var(--text-secondary)' }}>{label}</p>
        <p className="text-2xl font-bold" style={{ color: 'var(--text-primary)' }}>{value}</p>
        {sub && <p className="text-xs mt-0.5" style={{ color: 'var(--text-secondary)' }}>{sub}</p>}
      </div>
    </div>
  );
}

export default function DashboardPage() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const currentMonth = format(new Date(), 'yyyy-MM');
  const currentMonthLabel = format(new Date(), 'MMMM yyyy');

  const [employees, setEmployees] = useState([]);
  const [payroll, setPayroll] = useState({ data: [], totalPayroll: 0, count: 0 });
  const [loading, setLoading] = useState(true);
  const [genLoading, setGenLoading] = useState(false);

  useEffect(() => {
    setLoading(true);
    Promise.all([
      employeeAPI.getAll(),
      payrollAPI.getByMonth(currentMonth),
    ]).then(([empRes, payrollRes]) => {
      setEmployees(empRes.data.data);
      setPayroll(payrollRes.data);
    }).catch(() => {}).finally(() => setLoading(false));
  }, [currentMonth]);

  const activeCount = employees.filter(e => e.isActive).length;
  const payrollGenerated = payroll.count > 0;

  const handleGeneratePayroll = async () => {
    setGenLoading(true);
    try {
      await payrollAPI.generate(currentMonth);
      const res = await payrollAPI.getByMonth(currentMonth);
      setPayroll(res.data);
      toast.success('Payroll generated successfully!');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to generate payroll');
    } finally {
      setGenLoading(false);
    }
  };

  const fmtCurrency = (n) => `₹${Number(n || 0).toLocaleString('en-IN')}`;

  return (
    <div>
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-8">
        <div>
          <h1 className="text-2xl font-bold" style={{ color: 'var(--text-primary)' }}>
            Good {getGreeting()}, {user?.name?.split(' ')[0]}!
          </h1>
          <p className="text-sm mt-1" style={{ color: 'var(--text-secondary)' }}>
            {currentMonthLabel} payroll overview
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <button onClick={() => navigate('/payroll')} className="btn btn-secondary">
            View Payroll <ArrowRight size={15} />
          </button>
          <button onClick={handleGeneratePayroll} disabled={genLoading || activeCount === 0} className="btn btn-primary">
            {genLoading ? (
              <span className="flex items-center gap-2"><span className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />Generating...</span>
            ) : (
              <><TrendingUp size={16} /> {payrollGenerated ? 'Re-generate Payroll' : 'Generate Payroll'}</>
            )}
          </button>
        </div>
      </div>

      <Skeleton loading={loading} name="dashboard" fallback={<DashboardSkeleton />}>
        <div>
          {/* Stats */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5 mb-8">
            <StatCard icon={Users} label="Active Employees" value={activeCount} color="#6366f1" sub={`${employees.length} total`} />
            <StatCard icon={Wallet} label="Total Payroll" value={fmtCurrency(payroll.totalPayroll)} color="#10b981" sub={currentMonthLabel} />
            <StatCard icon={payrollGenerated ? CheckCircle : AlertCircle} label="Payroll Status" value={payrollGenerated ? 'Generated' : 'Pending'} color={payrollGenerated ? '#10b981' : '#f59e0b'} sub={`${payroll.count} of ${activeCount} employees`} />
            <StatCard icon={Clock} label="Pay Period" value={format(new Date(), 'MMMM')} color="#818cf8" sub={format(new Date(), 'yyyy')} />
          </div>

          {/* Payroll preview table */}
          {payrollGenerated && (
            <div className="card animate-fadeIn">
              <div className="flex items-center justify-between mb-4">
                <h2 className="font-semibold text-lg" style={{ color: 'var(--text-primary)' }}>
                  {currentMonthLabel} Payroll Summary
                </h2>
                <span className="badge badge-green">Generated</span>
              </div>
              <div className="table-wrapper">
                <table>
                  <thead>
                    <tr>
                      <th>Employee</th>
                      <th>Role</th>
                      <th>Base Salary</th>
                      <th>Overtime</th>
                      <th>Adjustments</th>
                      <th>Net Pay</th>
                    </tr>
                  </thead>
                  <tbody>
                    {payroll.data.map((record) => {
                      const emp = record.employeeId;
                      const netAdj = record.bonuses - record.deductions;
                      return (
                        <tr key={record._id}>
                          <td className="font-medium" style={{ color: 'var(--text-primary)' }}>{emp?.name}</td>
                          <td style={{ color: 'var(--text-secondary)' }}>{emp?.role}</td>
                          <td>{fmtCurrency(record.baseSalary)}</td>
                          <td style={{ color: record.overtimePay > 0 ? '#10b981' : 'var(--text-secondary)' }}>
                            {record.overtimePay > 0 ? `+${fmtCurrency(record.overtimePay)}` : '—'}
                          </td>
                          <td style={{ color: netAdj >= 0 ? '#10b981' : '#ef4444' }}>
                            {netAdj !== 0 ? `${netAdj > 0 ? '+' : ''}${fmtCurrency(netAdj)}` : '—'}
                          </td>
                          <td className="font-semibold" style={{ color: 'var(--accent)' }}>{fmtCurrency(record.finalSalary)}</td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
              <div className="mt-4 pt-4 flex justify-end" style={{ borderTop: '1px solid var(--border)' }}>
                <div className="text-right">
                  <p className="text-sm" style={{ color: 'var(--text-secondary)' }}>Total Payroll</p>
                  <p className="text-2xl font-bold" style={{ color: 'var(--text-primary)' }}>{fmtCurrency(payroll.totalPayroll)}</p>
                </div>
              </div>
            </div>
          )}

          {!payrollGenerated && activeCount === 0 && (
            <div className="card text-center py-12">
              <Users size={40} className="mx-auto mb-3" style={{ color: 'var(--text-secondary)' }} />
              <p className="font-medium mb-1" style={{ color: 'var(--text-primary)' }}>No employees yet</p>
              <p className="text-sm mb-4" style={{ color: 'var(--text-secondary)' }}>Add your first employee to get started</p>
              <button onClick={() => navigate('/employees')} className="btn btn-primary mx-auto">
                Add Employee <ArrowRight size={15} />
              </button>
            </div>
          )}
        </div>
      </Skeleton>
    </div>
  );
}

function getGreeting() {
  const h = new Date().getHours();
  if (h < 12) return 'morning';
  if (h < 17) return 'afternoon';
  return 'evening';
}
