import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { authAPI } from '../services/api';
import toast from 'react-hot-toast';
import { Zap, Mail, Lock, User, Building2 } from 'lucide-react';

// Defined OUTSIDE the component so React doesn't remount it on every render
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

export default function RegisterPage() {
  const [form, setForm] = useState({ name: '', email: '', password: '', businessName: '' });
  const [loading, setLoading] = useState(false);
  const { login } = useAuth();
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (form.password.length < 6) { toast.error('Password must be at least 6 characters'); return; }
    setLoading(true);
    try {
      const res = await authAPI.register(form);
      login(res.data.data);
      toast.success('Account created!');
      navigate('/dashboard');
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
          <h1 className="text-3xl font-bold" style={{ color: 'var(--text-primary)' }}>PettyFlow</h1>
          <p className="mt-1 text-sm" style={{ color: 'var(--text-secondary)' }}>Get started in minutes</p>
        </div>

        <div className="card">
          <h2 className="text-xl font-semibold mb-6" style={{ color: 'var(--text-primary)' }}>Create your account</h2>
          <form onSubmit={handleSubmit} className="space-y-4">
            <Field label="Your Name" icon={User} type="text" placeholder="John Doe" value={form.name}
              onChange={e => setForm(p => ({ ...p, name: e.target.value }))} required />
            <Field label="Business Name" icon={Building2} type="text" placeholder="Acme Enterprises" value={form.businessName}
              onChange={e => setForm(p => ({ ...p, businessName: e.target.value }))} required />
            <Field label="Email address" icon={Mail} type="email" placeholder="john@acme.com" value={form.email}
              onChange={e => setForm(p => ({ ...p, email: e.target.value }))} required />
            <Field label="Password" icon={Lock} type="password" placeholder="Min. 6 characters" value={form.password}
              onChange={e => setForm(p => ({ ...p, password: e.target.value }))} required />
            <button type="submit" disabled={loading} className="btn btn-primary w-full mt-2">
              {loading ? 'Creating account...' : 'Create Account'}
            </button>
          </form>
          <p className="mt-5 text-center text-sm" style={{ color: 'var(--text-secondary)' }}>
            Already have an account?{' '}
            <Link to="/login" className="font-medium hover:underline" style={{ color: 'var(--accent)' }}>Sign in</Link>
          </p>
        </div>
      </div>
    </div>
  );
}
