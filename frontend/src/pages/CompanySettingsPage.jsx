import { useState, useEffect } from 'react';
import { companySettingsAPI } from '../services/api';
import toast from 'react-hot-toast';
import { Settings, Save, Info } from 'lucide-react';
import { Skeleton, SettingsSkeleton } from '../components/Skeletons';

function SectionTitle({ title, subtitle }) {
  return (
    <div className="mb-4">
      <h2 className="text-base font-semibold" style={{ color: 'var(--text-primary)' }}>{title}</h2>
      {subtitle && <p className="text-xs mt-0.5" style={{ color: 'var(--text-secondary)' }}>{subtitle}</p>}
    </div>
  );
}

function FormField({ label, hint, children }) {
  return (
    <div className="form-group">
      <label className="form-label">{label}</label>
      {children}
      {hint && <p className="text-xs mt-1" style={{ color: 'var(--text-secondary)' }}>{hint}</p>}
    </div>
  );
}

export default function CompanySettingsPage() {
  const [form, setForm] = useState({
    salaryDay: 1,
    workingDaysPerMonth: 26,
    workingHoursPerDay: 8,
    taxPercentage: 0,
    pfPercentage: 0,
    professionalTax: 0,
    otherDeductions: [],
  });
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [newDeduct, setNewDeduct] = useState({ label: '', amount: '' });

  useEffect(() => {
    companySettingsAPI.get()
      .then(r => {
        const s = r.data.data;
        setForm({
          salaryDay:           s.salaryDay           ?? 1,
          workingDaysPerMonth: s.workingDaysPerMonth  ?? 26,
          workingHoursPerDay:  s.workingHoursPerDay   ?? 8,
          taxPercentage:       s.taxPercentage        ?? 0,
          pfPercentage:        s.pfPercentage         ?? 0,
          professionalTax:     s.professionalTax      ?? 0,
          otherDeductions:     s.otherDeductions      ?? [],
        });
      })
      .catch(() => toast.error('Failed to load settings'))
      .finally(() => setLoading(false));
  }, []);

  const set = (field) => (e) => setForm(p => ({ ...p, [field]: Number(e.target.value) }));

  const handleSave = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      await companySettingsAPI.update(form);
      toast.success('Settings saved successfully');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to save settings');
    } finally {
      setSaving(false);
    }
  };

  const addDeduction = () => {
    if (!newDeduct.label.trim() || !newDeduct.amount) {
      toast.error('Label and amount are required');
      return;
    }
    setForm(p => ({
      ...p,
      otherDeductions: [...p.otherDeductions, { label: newDeduct.label.trim(), amount: Number(newDeduct.amount) }],
    }));
    setNewDeduct({ label: '', amount: '' });
  };

  const removeDeduction = (idx) => {
    setForm(p => ({ ...p, otherDeductions: p.otherDeductions.filter((_, i) => i !== idx) }));
  };

  // Salary cycle preview
  const previewCycle = () => {
    const day = form.salaryDay;
    if (day <= 1) return 'e.g. 1st Jun → 30th Jun (calendar month)';
    return `e.g. ${day}${ord(day)} Jun → ${day - 1}${ord(day - 1)} Jul`;
  };
  const ord = (n) => {
    const s = ['th','st','nd','rd']; const v = n % 100;
    return s[(v-20)%10] || s[v] || s[0];
  };


  return (
    <div>
      <div className="flex items-center gap-3 mb-6">
        <div className="w-10 h-10 rounded-xl flex items-center justify-center" style={{ background: 'var(--accent-light)' }}>
          <Settings size={20} style={{ color: 'var(--accent)' }} />
        </div>
        <div>
          <h1 className="text-2xl font-bold" style={{ color: 'var(--text-primary)' }}>Company Settings</h1>
          <p className="text-sm" style={{ color: 'var(--text-secondary)' }}>Configure payroll rules, salary cycle, and deductions</p>
        </div>
      </div>

      <Skeleton loading={loading} name="settings" fallback={<SettingsSkeleton />}>
      <form onSubmit={handleSave} className="space-y-6 max-w-2xl">

        {/* Salary Cycle */}
        <div className="card">
          <SectionTitle title="Salary Cycle" subtitle="Defines the payroll period and when employees can view their payslip" />
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <FormField
              label="Salary Day"
              hint={`Payroll will be released on this day each month. ${previewCycle()}`}
            >
              <input
                className="form-input"
                type="number" min="1" max="31"
                value={form.salaryDay}
                onChange={set('salaryDay')}
              />
            </FormField>
            <div className="p-3 rounded-lg flex items-start gap-2 col-span-1 self-end mb-1"
              style={{ background: 'var(--bg-elevated)', border: '1px solid var(--border)' }}>
              <Info size={15} className="mt-0.5 flex-shrink-0" style={{ color: 'var(--text-secondary)' }} />
              <p className="text-xs" style={{ color: 'var(--text-secondary)' }}>
                Employees will see their payslip only on or after this date each month.
              </p>
            </div>
          </div>
        </div>

        {/* Working Hours */}
        <div className="card">
          <SectionTitle title="Working Days & Hours" subtitle="Used for per-day salary calculation and overtime rates" />
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <FormField label="Working Days / Month" hint="Standard: 26 (Mon–Sat). Used as the salary divisor.">
              <input className="form-input" type="number" min="1" max="31" value={form.workingDaysPerMonth} onChange={set('workingDaysPerMonth')} />
            </FormField>
            <FormField label="Working Hours / Day" hint="Used to auto-calculate overtime hourly rate.">
              <input className="form-input" type="number" min="1" max="24" value={form.workingHoursPerDay} onChange={set('workingHoursPerDay')} />
            </FormField>
          </div>
        </div>

        {/* Statutory Deductions */}
        <div className="card">
          <SectionTitle title="Statutory Deductions" subtitle="Applied as a percentage of base salary during payroll generation" />
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <FormField label="Income Tax %" hint="Leave 0 to skip.">
              <div className="relative">
                <input className="form-input" type="number" min="0" max="100" step="0.01" value={form.taxPercentage} onChange={set('taxPercentage')} />
                <span className="absolute right-3 top-1/2 -translate-y-1/2 text-sm font-bold" style={{ color: 'var(--text-secondary)' }}>%</span>
              </div>
            </FormField>
            <FormField label="Provident Fund (PF) %" hint="Leave 0 to skip.">
              <div className="relative">
                <input className="form-input" type="number" min="0" max="100" step="0.01" value={form.pfPercentage} onChange={set('pfPercentage')} />
                <span className="absolute right-3 top-1/2 -translate-y-1/2 text-sm font-bold" style={{ color: 'var(--text-secondary)' }}>%</span>
              </div>
            </FormField>
            <FormField label="Professional Tax (₹)" hint="Fixed amount deducted per month.">
              <input className="form-input" type="number" min="0" step="1" value={form.professionalTax} onChange={set('professionalTax')} />
            </FormField>
          </div>
        </div>

        {/* Other Deductions */}
        <div className="card">
          <SectionTitle title="Other Deductions" subtitle="Custom fixed monthly deductions (e.g. ESI, canteen, transport)" />
          {form.otherDeductions.length > 0 && (
            <div className="space-y-2 mb-4">
              {form.otherDeductions.map((od, i) => (
                <div key={i} className="flex items-center justify-between p-3 rounded-lg" style={{ background: 'var(--bg-elevated)', border: '1px solid var(--border)' }}>
                  <span className="text-sm" style={{ color: 'var(--text-primary)' }}>{od.label}</span>
                  <div className="flex items-center gap-3">
                    <span className="font-semibold text-sm" style={{ color: '#ef4444' }}>₹{Number(od.amount).toLocaleString('en-IN')}</span>
                    <button type="button" onClick={() => removeDeduction(i)} className="text-xs text-red-400 hover:text-red-300 transition-colors">Remove</button>
                  </div>
                </div>
              ))}
            </div>
          )}
          <div className="flex flex-wrap gap-2">
            <input
              className="form-input flex-1 min-w-0"
              placeholder="Label (e.g. ESI)"
              value={newDeduct.label}
              onChange={e => setNewDeduct(p => ({ ...p, label: e.target.value }))}
            />
            <input
              className="form-input w-32"
              type="number" min="0" placeholder="Amount (₹)"
              value={newDeduct.amount}
              onChange={e => setNewDeduct(p => ({ ...p, amount: e.target.value }))}
            />
            <button type="button" onClick={addDeduction} className="btn btn-secondary whitespace-nowrap">+ Add</button>
          </div>
        </div>

        <button type="submit" disabled={saving} className="btn btn-primary">
          <Save size={16} /> {saving ? 'Saving...' : 'Save Settings'}
        </button>
      </form>
      </Skeleton>
    </div>
  );
}
