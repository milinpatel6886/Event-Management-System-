import { useEffect, useState } from 'react';
import { userAPI } from '../../api/services';
import Modal from '../../components/common/Modal';
import PageHeader from '../../components/common/PageHeader';
import Table from '../../components/common/Table';
import { statusBadge } from '../../components/common/Badge';
import toast from 'react-hot-toast';
import { useAuth } from '../../context/AuthContext';

const ROLES = ['EVENT_MANAGER', 'SALES_MANAGER', 'ACCOUNTANT', 'STAFF'];
const empty = { name: '', email: '', password: '', role: 'STAFF' };

export default function Team() {
  const { isOwner } = useAuth();
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [modal, setModal] = useState(false);
  const [form, setForm] = useState(empty);
  const [saving, setSaving] = useState(false);

  const fetch = async () => {
    setLoading(true);
    try { const res = await userAPI.getAll(); setUsers(res.data.data); }
    catch { toast.error('Failed to load team'); }
    finally { setLoading(false); }
  };

  useEffect(() => { fetch(); }, []);

  const handleSubmit = async (e) => {
    e.preventDefault(); setSaving(true);
    try { await userAPI.invite(form); toast.success('Team member invited'); setModal(false); setForm(empty); fetch(); }
    catch (err) { toast.error(err.response?.data?.message || 'Error'); }
    finally { setSaving(false); }
  };

  const handleToggle = async (id, name, active) => {
    await userAPI.toggle(id);
    toast.success(`${name} ${active ? 'deactivated' : 'activated'}`);
    fetch();
  };

  const set = (k) => (e) => setForm({ ...form, [k]: e.target.value });

  const columns = [
    {
      key: 'name', label: 'Member', render: (r) => (
        <div className="flex items-center gap-3">
          <div className="w-8 h-8 bg-blue-100 text-blue-600 rounded-full flex items-center justify-center text-sm font-bold flex-shrink-0">
            {r.name.charAt(0).toUpperCase()}
          </div>
          <div><p className="font-medium text-gray-900">{r.name}</p><p className="text-xs text-gray-400">{r.email}</p></div>
        </div>
      )
    },
    { key: 'role', label: 'Role', render: (r) => <span className="badge-blue">{r.role.replace('_', ' ')}</span> },
    { key: 'isActive', label: 'Status', render: (r) => r.isActive ? <span className="badge-green">Active</span> : <span className="badge-red">Inactive</span> },
    { key: 'lastLogin', label: 'Last Login', render: (r) => r.lastLogin ? new Date(r.lastLogin).toLocaleDateString() : 'Never' },
    {
      key: 'actions', label: '', render: (r) => isOwner && (
        <button onClick={() => handleToggle(r._id, r.name, r.isActive)} className={`text-xs hover:underline ${r.isActive ? 'text-red-600' : 'text-green-600'}`}>
          {r.isActive ? 'Deactivate' : 'Activate'}
        </button>
      )
    },
  ];

  return (
    <div className="p-6">
      <PageHeader title="Team" subtitle={`${users.length} members`}
        action={isOwner && <button onClick={() => setModal(true)} className="btn-primary">+ Invite Member</button>} />
      <div className="card p-0 overflow-hidden">
        <Table columns={columns} data={users} loading={loading} emptyMessage="No team members" />
      </div>
      <Modal isOpen={modal} onClose={() => setModal(false)} title="Invite Team Member">
        <form onSubmit={handleSubmit} className="space-y-4">
          <div><label className="label">Name *</label><input required className="input" value={form.name} onChange={set('name')} /></div>
          <div><label className="label">Email *</label><input required type="email" className="input" value={form.email} onChange={set('email')} /></div>
          <div><label className="label">Password *</label><input required type="password" className="input" value={form.password} onChange={set('password')} placeholder="Min 6 chars" /></div>
          <div><label className="label">Role</label>
            <select className="input" value={form.role} onChange={set('role')}>
              {ROLES.map((r) => <option key={r} value={r}>{r.replace('_', ' ')}</option>)}
            </select>
          </div>
          <div className="flex justify-end gap-3">
            <button type="button" onClick={() => setModal(false)} className="btn-secondary">Cancel</button>
            <button type="submit" disabled={saving} className="btn-primary">{saving ? 'Inviting...' : 'Invite'}</button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
