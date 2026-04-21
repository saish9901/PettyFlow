import { useState, useEffect } from 'react';
import { employeeAPI } from '../services/api';
import toast from 'react-hot-toast';
import { Plus, Pencil, Trash2, ToggleLeft, ToggleRight, X, Building2, IndianRupee } from 'lucide-react';
import { format } from 'date-fns';
import Portal from '../components/Portal';
import { Skeleton, EmployeesSkeleton } from '../components/Skeletons';

const EMPTY_FORM = {
  name: '', role: '', salary: '', salaryType: 'monthly',
  joiningDate: '', bankDetails: { accountNumber: '', bankName: '', ifscCode: '' }
};

function EmployeeModal({ employee, onClose, onSaved }) {
  const [form, setForm] = useState(employee
    ? { ...employee, joiningDate: format(new Date(employee.joiningDate), 'yyyy-MM-dd'), bankDetails: employee.bankDetails || {} }
    : { ...EMPTY_FORM });
  const [loading, setLoading] = useState(false);

  const set = (field) => (e) => setForm(p => ({ ...p, [field]: e.target.value }));
  const setBank = (field) => (e) => setForm(p => ({ ...p, bankDetails: { ...p.bankDetails, [field]: e.target.value } }));

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      if (employee) {
        await employeeAPI.update(employee._id, form);
        toast.success('Employee updated');
      } else {
        await employeeAPI.create(form);
        toast.success('Employee added');
      }
      onSaved();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Error saving employee');
    } finally {
      setLoading(false);
    }
  };

  return (
    <Portal>
      <div className="modal-overlay" onClick={onClose}>
        <div className="modal" onClick={e => e.stopPropagation()}>
          <div className="flex items-center justify-between mb-5">
            <h2 className="modal-title">{employee ? 'Edit Employee' : 'Add New Employee'}</h2>
            <button onClick={onClose} className="btn btn-sm btn-secondary p-1.5"><X size={16} /></button>
          </div>
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="form-group">
                <label className="form-label">Full Name *</label>
                <input className="form-input" value={form.name} onChange={set('name')} placeholder="John Doe" required />
              </div>
              <div className="form-group">
                <label className="form-label">Role / Position *</label>
                <input className="form-input" value={form.role} onChange={set('role')} placeholder="Developer" required />
              </div>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="form-group">
                <label className="form-label">Salary (₹) *</label>
                <input className="form-input" type="number" min="0" value={form.salary} onChange={set('salary')} placeholder="30000" required />
              </div>
              <div className="form-group">
                <label className="form-label">Salary Type</label>
                <select className="form-input form-select" value={form.salaryType} onChange={set('salaryType')}>
                  <option value="monthly">Monthly</option>
                  <option value="daily">Daily Wage</option>
                </select>
              </div>
            </div>
            <div className="form-group">
              <label className="form-label">Joining Date *</label>
              <input className="form-input" type="date" value={form.joiningDate} onChange={set('joiningDate')} required />
            </div>

            <p className="text-xs font-semibold uppercase tracking-wider mt-2" style={{ color: 'var(--text-secondary)' }}>Bank Details (Optional)</p>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="form-group">
                <label className="form-label">Account Number</label>
                <input className="form-input" value={form.bankDetails.accountNumber || ''} onChange={setBank('accountNumber')} placeholder="123456789012" />
              </div>
              <div className="form-group">
                <label className="form-label">Bank Name</label>
                <input className="form-input" value={form.bankDetails.bankName || ''} onChange={setBank('bankName')} placeholder="SBI" />
              </div>
            </div>
            <div className="form-group">
              <label className="form-label">IFSC Code</label>
              <input className="form-input" value={form.bankDetails.ifscCode || ''} onChange={setBank('ifscCode')} placeholder="SBIN0001234" />
            </div>

            <div className="flex gap-3 pt-2">
              <button type="button" onClick={onClose} className="btn btn-secondary flex-1">Cancel</button>
              <button type="submit" disabled={loading} className="btn btn-primary flex-1">
                {loading ? 'Saving...' : employee ? 'Update' : 'Add Employee'}
              </button>
            </div>
          </form>
        </div>
      </div>
    </Portal>
  );
}

export default function EmployeesPage() {
  const [employees, setEmployees] = useState([]);
  const [loading, setLoading] = useState(true);
  const [modal, setModal] = useState(null); // null | 'add' | employee object

  const fetchEmployees = async () => {
    try {
      const res = await employeeAPI.getAll();
      setEmployees(res.data.data);
    } catch {
      toast.error('Failed to load employees');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { fetchEmployees(); }, []);

  const handleDelete = async (id) => {
    if (!window.confirm('Remove this employee?')) return;
    try {
      await employeeAPI.delete(id);
      toast.success('Employee removed');
      fetchEmployees();
    } catch {
      toast.error('Failed to delete employee');
    }
  };

  const handleToggle = async (emp) => {
    try {
      await employeeAPI.update(emp._id, { isActive: !emp.isActive });
      toast.success(`Employee ${emp.isActive ? 'deactivated' : 'activated'}`);
      fetchEmployees();
    } catch {
      toast.error('Update failed');
    }
  };

  return (
    <div>
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-8">
        <div>
          <h1 className="text-2xl font-bold" style={{ color: 'var(--text-primary)' }}>Employees</h1>
          <p className="text-sm mt-1" style={{ color: 'var(--text-secondary)' }}>{employees.length} employees · {employees.filter(e=>e.isActive).length} active</p>
        </div>
        <button className="btn btn-primary self-start sm:self-auto" onClick={() => setModal('add')}>
          <Plus size={16} /> Add Employee
        </button>
      </div>

      <Skeleton loading={loading} name="employees" fallback={<EmployeesSkeleton />}>
        {employees.length === 0 ? (
          <div className="card text-center py-16">
            <Building2 size={40} className="mx-auto mb-3" style={{ color: 'var(--text-secondary)' }} />
            <p className="font-medium mb-1" style={{ color: 'var(--text-primary)' }}>No employees yet</p>
            <p className="text-sm mb-4" style={{ color: 'var(--text-secondary)' }}>Add your first team member</p>
            <button onClick={() => setModal('add')} className="btn btn-primary mx-auto"><Plus size={15} /> Add Employee</button>
          </div>
        ) : (
        <div className="card p-0">
          <div className="table-wrapper">
            <table>
              <thead>
                <tr>
                  <th>Name</th>
                  <th>Role</th>
                  <th>Salary</th>
                  <th>Type</th>
                  <th>Joined</th>
                  <th>Status</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {employees.map(emp => (
                  <tr key={emp._id}>
                    <td>
                      <div className="flex items-center gap-3">
                        <div className="w-8 h-8 rounded-full flex items-center justify-center text-xs font-bold text-white flex-shrink-0"
                          style={{ background: 'var(--accent)' }}>
                          {emp.name.charAt(0).toUpperCase()}
                        </div>
                        <span className="font-medium" style={{ color: 'var(--text-primary)' }}>{emp.name}</span>
                      </div>
                    </td>
                    <td style={{ color: 'var(--text-secondary)' }}>{emp.role}</td>
                    <td className="font-medium" style={{ color: 'var(--text-primary)' }}>
                      <span className="flex items-center gap-1"><IndianRupee size={13} />{Number(emp.salary).toLocaleString('en-IN')}</span>
                    </td>
                    <td><span className={`badge ${emp.salaryType === 'monthly' ? 'badge-blue' : 'badge-yellow'}`}>{emp.salaryType}</span></td>
                    <td style={{ color: 'var(--text-secondary)' }}>{format(new Date(emp.joiningDate), 'dd MMM yyyy')}</td>
                    <td>
                      <span className={`badge ${emp.isActive ? 'badge-green' : 'badge-gray'}`}>
                        {emp.isActive ? 'Active' : 'Inactive'}
                      </span>
                    </td>
                    <td>
                      <div className="flex items-center gap-2">
                        <button className="btn btn-sm btn-secondary p-1.5" onClick={() => setModal(emp)} title="Edit">
                          <Pencil size={13} />
                        </button>
                        <button className="btn btn-sm btn-secondary p-1.5" onClick={() => handleToggle(emp)} title={emp.isActive ? 'Deactivate' : 'Activate'}>
                          {emp.isActive ? <ToggleRight size={13} style={{ color: '#10b981' }} /> : <ToggleLeft size={13} />}
                        </button>
                        <button className="btn btn-sm btn-danger p-1.5" onClick={() => handleDelete(emp._id)} title="Delete">
                          <Trash2 size={13} />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          </div>
        )}
      </Skeleton>

      {modal && (
        <EmployeeModal
          employee={modal === 'add' ? null : modal}
          onClose={() => setModal(null)}
          onSaved={() => { setModal(null); fetchEmployees(); }}
        />
      )}
    </div>
  );
}
