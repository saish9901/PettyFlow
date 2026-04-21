import { useState, useEffect } from 'react';
import { employeeAPI, adjustmentAPI, overtimeAPI } from '../services/api';
import toast from 'react-hot-toast';
import { Plus, Trash2, X, Clock } from 'lucide-react';
import { format } from 'date-fns';
import Portal from '../components/Portal';

const BONUS_PRESETS = ['Festival Bonus', 'Performance Bonus', 'Joining Bonus', 'Other'];
const DEDUCTION_PRESETS = ['Late Fine', 'Advance Recovery', 'Loss of Pay', 'Other'];

function AdjustmentModal({ employees, month, onClose, onSaved }) {
  const [form, setForm] = useState({ employeeId: '', type: 'bonus', label: '', amount: '', note: '' });
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      await adjustmentAPI.create({ ...form, month, amount: Number(form.amount) });
      toast.success('Adjustment added');
      onSaved();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to add adjustment');
    } finally {
      setLoading(false);
    }
  };

  const presets = form.type === 'bonus' ? BONUS_PRESETS : DEDUCTION_PRESETS;

  return (
    <Portal>
      <div className="modal-overlay" onClick={onClose}>
        <div className="modal" onClick={e => e.stopPropagation()}>
          <div className="flex items-center justify-between mb-5">
            <h2 className="modal-title">Add Adjustment</h2>
            <button onClick={onClose} className="btn btn-sm btn-secondary p-1.5"><X size={16} /></button>
          </div>
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="form-group">
              <label className="form-label">Employee *</label>
              <select className="form-input form-select" value={form.employeeId} onChange={e => setForm(p => ({ ...p, employeeId: e.target.value }))} required>
                <option value="">Select employee</option>
                {employees.map(e => <option key={e._id} value={e._id}>{e.name} – {e.role}</option>)}
              </select>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="form-group">
                <label className="form-label">Type *</label>
                <select className="form-input form-select" value={form.type} onChange={e => setForm(p => ({ ...p, type: e.target.value, label: '' }))}>
                  <option value="bonus">Bonus</option>
                  <option value="deduction">Deduction</option>
                </select>
              </div>
              <div className="form-group">
                <label className="form-label">Amount (₹) *</label>
                <input className="form-input" type="number" min="0" placeholder="500" value={form.amount} onChange={e => setForm(p => ({ ...p, amount: e.target.value }))} required />
              </div>
            </div>
            <div className="form-group">
              <label className="form-label">Label *</label>
              <input className="form-input" placeholder="e.g. Festival Bonus" value={form.label} onChange={e => setForm(p => ({ ...p, label: e.target.value }))} required />
              <div className="flex flex-wrap gap-1.5 mt-2">
                {presets.map(p => (
                  <button type="button" key={p} onClick={() => setForm(f => ({ ...f, label: p }))}
                    className="text-xs px-2 py-1 rounded border transition-all"
                    style={{ borderColor: form.label === p ? 'var(--accent)' : 'var(--border)', background: form.label === p ? 'var(--accent-light)' : 'var(--bg-elevated)', color: form.label === p ? 'var(--accent)' : 'var(--text-secondary)' }}>
                    {p}
                  </button>
                ))}
              </div>
            </div>
            <div className="form-group">
              <label className="form-label">Note (optional)</label>
              <input className="form-input" placeholder="Additional details" value={form.note} onChange={e => setForm(p => ({ ...p, note: e.target.value }))} />
            </div>
            <div className="flex gap-3 pt-2">
              <button type="button" onClick={onClose} className="btn btn-secondary flex-1">Cancel</button>
              <button type="submit" disabled={loading} className="btn btn-primary flex-1">
                {loading ? 'Adding...' : 'Add Adjustment'}
              </button>
            </div>
          </form>
        </div>
      </div>
    </Portal>
  );
}

function OvertimeModal({ employees, month, onClose, onSaved }) {
  const [form, setForm] = useState({ employeeId: '', hours: '', ratePerHour: '', note: '' });
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      await overtimeAPI.save({
        employeeId: form.employeeId, month,
        hours: Number(form.hours),
        ratePerHour: form.ratePerHour ? Number(form.ratePerHour) : null,
        note: form.note,
      });
      toast.success('Overtime saved');
      onSaved();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to save overtime');
    } finally {
      setLoading(false);
    }
  };

  return (
    <Portal>
      <div className="modal-overlay" onClick={onClose}>
        <div className="modal" onClick={e => e.stopPropagation()}>
          <div className="flex items-center justify-between mb-5">
            <h2 className="modal-title">Add Overtime</h2>
            <button onClick={onClose} className="btn btn-sm btn-secondary p-1.5"><X size={16} /></button>
          </div>
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="form-group">
              <label className="form-label">Employee *</label>
              <select className="form-input form-select" value={form.employeeId} onChange={e => setForm(p => ({ ...p, employeeId: e.target.value }))} required>
                <option value="">Select employee</option>
                {employees.map(e => <option key={e._id} value={e._id}>{e.name} – {e.role}</option>)}
              </select>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="form-group">
                <label className="form-label">Extra Hours *</label>
                <input className="form-input" type="number" min="0" step="0.5" placeholder="e.g. 12" value={form.hours} onChange={e => setForm(p => ({ ...p, hours: e.target.value }))} required />
              </div>
              <div className="form-group">
                <label className="form-label">Rate/Hour (₹)</label>
                <input className="form-input" type="number" min="0" placeholder="Auto-calculated" value={form.ratePerHour} onChange={e => setForm(p => ({ ...p, ratePerHour: e.target.value }))} />
                <p className="text-xs mt-1" style={{ color: 'var(--text-secondary)' }}>Leave blank to auto-calculate from salary</p>
              </div>
            </div>
            <div className="form-group">
              <label className="form-label">Note (optional)</label>
              <input className="form-input" placeholder="Reason for overtime" value={form.note} onChange={e => setForm(p => ({ ...p, note: e.target.value }))} />
            </div>
            <div className="flex gap-3 pt-2">
              <button type="button" onClick={onClose} className="btn btn-secondary flex-1">Cancel</button>
              <button type="submit" disabled={loading} className="btn btn-primary flex-1">
                {loading ? 'Saving...' : 'Save Overtime'}
              </button>
            </div>
          </form>
        </div>
      </div>
    </Portal>
  );
}

export default function AdjustmentsPage() {
  const [employees, setEmployees] = useState([]);
  const [adjustments, setAdjustments] = useState([]);
  const [overtime, setOvertime] = useState([]);
  const [modal, setModal] = useState(null); // 'adj' | 'ot' | null
  const [monthDate, setMonthDate] = useState(new Date());

  const month = format(monthDate, 'yyyy-MM');
  const monthLabel = format(monthDate, 'MMMM yyyy');

  const fetchData = async () => {
    const [empRes, adjRes, otRes] = await Promise.all([
      employeeAPI.getAll(),
      adjustmentAPI.getByMonth(month),
      overtimeAPI.getByMonth(month),
    ]);
    setEmployees(empRes.data.data.filter(e => e.isActive));
    setAdjustments(adjRes.data.data);
    setOvertime(otRes.data.data);
  };

  useEffect(() => { fetchData(); }, [month]);

  const handleDeleteAdj = async (id) => {
    if (!window.confirm('Delete this adjustment?')) return;
    try {
      await adjustmentAPI.delete(id);
      toast.success('Removed');
      fetchData();
    } catch { toast.error('Delete failed'); }
  };

  const fmt = (n) => `₹${Number(n).toLocaleString('en-IN')}`;

  return (
    <div>
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-6">
        <div>
          <h1 className="text-2xl font-bold" style={{ color: 'var(--text-primary)' }}>Adjustments & Overtime</h1>
          <p className="text-sm mt-1" style={{ color: 'var(--text-secondary)' }}>Bonuses, deductions, and overtime for {monthLabel}</p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <input type="month" className="form-input"
            value={month}
            onChange={e => setMonthDate(new Date(e.target.value + '-01'))} />
          <button className="btn btn-secondary" onClick={() => setModal('ot')}><Clock size={15} /> Overtime</button>
          <button className="btn btn-primary" onClick={() => setModal('adj')}><Plus size={15} /> Add Adjustment</button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Bonuses & Deductions */}
        <div className="card">
          <h2 className="font-semibold mb-4" style={{ color: 'var(--text-primary)' }}>Bonuses & Deductions</h2>
          {adjustments.length === 0 ? (
            <p className="text-sm text-center py-8" style={{ color: 'var(--text-secondary)' }}>No adjustments for {monthLabel}</p>
          ) : (
            <div className="space-y-2">
              {adjustments.map(adj => (
                <div key={adj._id} className="flex items-center justify-between p-3 rounded-lg" style={{ background: 'var(--bg-elevated)', border: '1px solid var(--border)' }}>
                  <div className="flex items-center gap-3">
                    <span className={`badge ${adj.type === 'bonus' ? 'badge-green' : 'badge-red'}`}>{adj.type}</span>
                    <div>
                      <p className="text-sm font-medium" style={{ color: 'var(--text-primary)' }}>{adj.label}</p>
                      <p className="text-xs" style={{ color: 'var(--text-secondary)' }}>{adj.employeeId?.name}</p>
                    </div>
                  </div>
                  <div className="flex items-center gap-3">
                    <span className="font-semibold text-sm" style={{ color: adj.type === 'bonus' ? '#10b981' : '#ef4444' }}>
                      {adj.type === 'bonus' ? '+' : '-'}{fmt(adj.amount)}
                    </span>
                    <button className="btn btn-sm btn-danger p-1" onClick={() => handleDeleteAdj(adj._id)}><Trash2 size={12} /></button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Overtime */}
        <div className="card">
          <h2 className="font-semibold mb-4" style={{ color: 'var(--text-primary)' }}>Overtime Hours</h2>
          {overtime.length === 0 ? (
            <p className="text-sm text-center py-8" style={{ color: 'var(--text-secondary)' }}>No overtime recorded for {monthLabel}</p>
          ) : (
            <div className="space-y-2">
              {overtime.map(ot => (
                <div key={ot._id} className="flex items-center justify-between p-3 rounded-lg" style={{ background: 'var(--bg-elevated)', border: '1px solid var(--border)' }}>
                  <div>
                    <p className="text-sm font-medium" style={{ color: 'var(--text-primary)' }}>{ot.employeeId?.name}</p>
                    <p className="text-xs" style={{ color: 'var(--text-secondary)' }}>{ot.employeeId?.role} · {ot.note || 'Overtime'}</p>
                  </div>
                  <div className="text-right">
                    <p className="font-semibold text-sm" style={{ color: '#f59e0b' }}>{ot.hours}h</p>
                    <p className="text-xs" style={{ color: 'var(--text-secondary)' }}>
                      {ot.ratePerHour ? `@ ${fmt(ot.ratePerHour)}/hr` : 'Auto rate'}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {modal === 'adj' && (
        <AdjustmentModal employees={employees} month={month} onClose={() => setModal(null)} onSaved={() => { setModal(null); fetchData(); }} />
      )}
      {modal === 'ot' && (
        <OvertimeModal employees={employees} month={month} onClose={() => setModal(null)} onSaved={() => { setModal(null); fetchData(); }} />
      )}
    </div>
  );
}
