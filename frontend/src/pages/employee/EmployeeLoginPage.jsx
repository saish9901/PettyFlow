import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useEmployeeAuth } from '../../context/EmployeeAuthContext';
import { employeeAuthAPI } from '../../services/api';
import toast from 'react-hot-toast';
import { Zap, Mail, Lock } from 'lucide-react';

export default function EmployeeLoginPage() {
  const [form, setForm] = useState({ email: '', password: '' });
  const [loading, setLoading] = useState(false);
  const [showPass, setShowPass] = useState(false);
  const { empLogin } = useEmployeeAuth();
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      const res = await employeeAuthAPI.login(form);
      empLogin(res.data.data);
      toast.success(`Welcome back, ${res.data.data.name}!`);
      navigate('/employee/dashboard');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Login failed');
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
          <h1 className="text-3xl font-bold" style={{ color: 'var(--text-primary)' }}>Employee Portal</h1>
          <p className="mt-1 text-sm" style={{ color: 'var(--text-secondary)' }}>Sign in to view your payslips & attendance</p>
        </div>

        <div className="card">
          <h2 className="text-xl font-semibold mb-6" style={{ color: 'var(--text-primary)' }}>Sign in</h2>
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="form-group">
              <label className="form-label">Email address</label>
              <div className="relative">
                <Mail size={15} className="absolute left-3 top-1/2 -translate-y-1/2" style={{ color: 'var(--text-secondary)' }} />
                <input
                  className="form-input form-input-icon"
                  type="email" placeholder="you@company.com"
                  value={form.email}
                  onChange={e => setForm(p => ({ ...p, email: e.target.value }))}
                  required
                />
              </div>
            </div>
            <div className="form-group">
              <label className="form-label">Password</label>
              <div className="relative">
                <Lock size={15} className="absolute left-3 top-1/2 -translate-y-1/2" style={{ color: 'var(--text-secondary)' }} />
                <input
                  className="form-input form-input-icon"
                  style={{ paddingRight: '2.5rem' }}
                  type={showPass ? 'text' : 'password'}
                  placeholder="Your password"
                  value={form.password}
                  onChange={e => setForm(p => ({ ...p, password: e.target.value }))}
                  required
                />
                <button type="button" onClick={() => setShowPass(v => !v)} className="absolute right-3 top-1/2 -translate-y-1/2" style={{ color: 'var(--text-secondary)' }}>
                  {showPass ? '🙈' : '👁️'}
                </button>
              </div>
            </div>
            <button type="submit" disabled={loading} className="btn btn-primary w-full mt-2">
              {loading ? 'Signing in...' : 'Sign In'}
            </button>
          </form>
          <p className="mt-5 text-center text-sm" style={{ color: 'var(--text-secondary)' }}>
            New employee?{' '}
            <Link to="/employee/register" className="font-medium hover:underline" style={{ color: 'var(--accent)' }}>
              Register here
            </Link>
          </p>
          <p className="mt-2 text-center text-sm" style={{ color: 'var(--text-secondary)' }}>
            Are you an admin?{' '}
            <Link to="/login" className="font-medium hover:underline" style={{ color: 'var(--text-secondary)' }}>
              Admin login
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
}
