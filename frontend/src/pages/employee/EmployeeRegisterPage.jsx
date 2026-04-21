import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useEmployeeAuth } from '../../context/EmployeeAuthContext';
import { employeeAuthAPI } from '../../services/api';
import toast from 'react-hot-toast';
import { Zap, Mail, Lock, User, Calendar, Hash } from 'lucide-react';

function Field({ label, icon: Icon, ...props }) {
  return (
    <div className="form-group">
      <label className="form-label">{label}</label>
      <div className="relative">
        <Icon size={15} className="absolute left-3 top-1/2 -translate-y-1/2" style={{ color: 'var(--text-secondary)' }} />
        <input className="form-input form-input-icon" {...props} />
      </div>
    </div>
  );
}

export default function EmployeeRegisterPage() {
  const [form, setForm] = useState({
    name: '', email: '', password: '', joiningDate: '', inviteCode: '',
    bankDetails: { accountNumber: '', bankName: '', ifscCode: '' },
  });
  const [loading, setLoading] = useState(false);
  const { empLogin } = useEmployeeAuth();
  const navigate = useNavigate();

  const set = (field) => (e) => setForm(p => ({ ...p, [field]: e.target.value }));

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (form.password.length < 6) { toast.error('Password must be at least 6 characters'); return; }
    if (!form.inviteCode.trim()) { toast.error('Invite code is required'); return; }
    setLoading(true);
    try {
      const res = await employeeAuthAPI.register(form);
      empLogin(res.data.data);
      toast.success(`Welcome to ${res.data.data.businessName}!`);
      navigate('/employee/dashboard');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Registration failed');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center p-4" style={{ background: 'var(--bg-primary)' }}>
      <div className="w-full max-w-md animate-fadeIn">
        <div className="text-center mb-8">
          <div className="inline-flex items-center justify-center w-16 h-16 rounded-2xl mb-4" style={{ background: 'var(--accent)' }}>
            <Zap size={28} className="text-white" />
          </div>
          <h1 className="text-3xl font-bold" style={{ color: 'var(--text-primary)' }}>Join Your Business</h1>
          <p className="mt-1 text-sm" style={{ color: 'var(--text-secondary)' }}>Register using your employer's invite code</p>
        </div>

        <div className="card">
          <h2 className="text-xl font-semibold mb-6" style={{ color: 'var(--text-primary)' }}>Create Employee Account</h2>

          {/* Invite code callout */}
          <div className="mb-5 p-3 rounded-lg flex items-start gap-3" style={{ background: 'var(--bg-elevated)', border: '1px solid var(--border)' }}>
            <Hash size={16} className="mt-0.5 flex-shrink-0" style={{ color: 'var(--text-secondary)' }} />
            <p className="text-xs" style={{ color: 'var(--text-secondary)' }}>
              Ask your employer for their <strong style={{ color: 'var(--text-primary)' }}>Invite Code</strong>. It links your account to the right business automatically.
            </p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-4">
            <Field label="Full Name" icon={User} type="text" placeholder="John Doe" value={form.name} onChange={set('name')} required />
            <Field label="Email address" icon={Mail} type="email" placeholder="you@example.com" value={form.email} onChange={set('email')} required />
            <Field label="Password" icon={Lock} type="password" placeholder="Min. 6 characters" value={form.password} onChange={set('password')} required />
            <Field label="Date of Joining" icon={Calendar} type="date" value={form.joiningDate} onChange={set('joiningDate')} required />

            <div className="form-group">
              <label className="form-label">Employer Invite Code *</label>
              <div className="relative">
                <Hash size={15} className="absolute left-3 top-1/2 -translate-y-1/2" style={{ color: 'var(--text-secondary)' }} />
                <input
                  className="form-input form-input-icon font-mono tracking-widest uppercase"
                  placeholder="e.g. A1B2C3"
                  value={form.inviteCode}
                  onChange={e => setForm(p => ({ ...p, inviteCode: e.target.value.toUpperCase() }))}
                  maxLength={6}
                  required
                />
              </div>
            </div>

            <p className="text-xs font-semibold uppercase tracking-wider pt-1" style={{ color: 'var(--text-secondary)' }}>
              Bank Details (Optional)
            </p>
            <div className="grid grid-cols-2 gap-3">
              <div className="form-group">
                <label className="form-label">Account No.</label>
                <input className="form-input" placeholder="123456789" value={form.bankDetails.accountNumber}
                  onChange={e => setForm(p => ({ ...p, bankDetails: { ...p.bankDetails, accountNumber: e.target.value } }))} />
              </div>
              <div className="form-group">
                <label className="form-label">Bank Name</label>
                <input className="form-input" placeholder="SBI" value={form.bankDetails.bankName}
                  onChange={e => setForm(p => ({ ...p, bankDetails: { ...p.bankDetails, bankName: e.target.value } }))} />
              </div>
            </div>
            <div className="form-group">
              <label className="form-label">IFSC Code</label>
              <input className="form-input" placeholder="SBIN0001234" value={form.bankDetails.ifscCode}
                onChange={e => setForm(p => ({ ...p, bankDetails: { ...p.bankDetails, ifscCode: e.target.value } }))} />
            </div>

            <button type="submit" disabled={loading} className="btn btn-primary w-full mt-2">
              {loading ? 'Creating account...' : 'Create Account'}
            </button>
          </form>
          <p className="mt-5 text-center text-sm" style={{ color: 'var(--text-secondary)' }}>
            Already have an account?{' '}
            <Link to="/employee/login" className="font-medium hover:underline" style={{ color: 'var(--accent)' }}>Sign in</Link>
          </p>
        </div>
      </div>
    </div>
  );
}
