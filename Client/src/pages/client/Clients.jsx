import { useEffect, useState } from 'react';
import { clientAPI } from '../../api/services';
import Modal from '../../components/common/Modal';
import PageHeader from '../../components/common/PageHeader';
import Table from '../../components/common/Table';
import toast from 'react-hot-toast';

const empty = { name: '', email: '', phone: '', address: '', city: '', country: '', notes: '' };

export default function Clients() {
  const [clients, setClients] = useState([]);
  const [loading, setLoading] = useState(true);
  const [modal, setModal] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [form, setForm] = useState(empty);
  const [saving, setSaving] = useState(false);
  const [search, setSearch] = useState('');

  const fetch = async () => {
    setLoading(true);
    try { const res = await clientAPI.getAll({ search }); setClients(res.data.data); }
    catch { toast.error('Failed to load clients'); }
    finally { setLoading(false); }
  };

  useEffect(() => { fetch(); }, [search]);

  const openEdit = (c) => { setForm({ name: c.name, email: c.email || '', phone: c.phone || '', address: c.address || '', city: c.city || '', country: c.country || '', notes: c.notes || '' }); setEditingId(c._id); setModal(true); };

  const handleDelete = async (id) => { if (!confirm('Delete client?')) return; await clientAPI.delete(id); toast.success('Deleted'); fetch(); };

  const handleSubmit = async (e) => {
    e.preventDefault(); setSaving(true);
    try {
      if (editingId) { await clientAPI.update(editingId, form); toast.success('Updated'); }
      else { await clientAPI.create(form); toast.success('Client added'); }
      setModal(false); fetch();
    } catch (err) { toast.error(err.response?.data?.message || 'Error'); }
    finally { setSaving(false); }
  };

  const set = (k) => (e) => setForm({ ...form, [k]: e.target.value });

  const columns = [
    { key: 'name', label: 'Name', render: (r) => <div><p className="font-medium">{r.name}</p><p className="text-xs text-gray-400">{r.email}</p></div> },
    { key: 'phone', label: 'Phone' },
    { key: 'city', label: 'City' },
    { key: 'country', label: 'Country' },
    { key: 'totalEvents', label: 'Events', render: (r) => r.totalEvents || 0 },
    { key: 'actions', label: '', render: (r) => <div className="flex gap-2"><button onClick={() => openEdit(r)} className="text-xs text-blue-600 hover:underline">Edit</button><button onClick={() => handleDelete(r._id)} className="text-xs text-red-600 hover:underline">Delete</button></div> },
  ];

  return (
    <div className="p-6">
      <PageHeader title="Clients" subtitle={`${clients.length} clients`} action={<button onClick={() => { setForm(empty); setEditingId(null); setModal(true); }} className="btn-primary">+ Add Client</button>} />
      <div className="mb-4"><input className="input max-w-xs" placeholder="Search clients..." value={search} onChange={(e) => setSearch(e.target.value)} /></div>
      <div className="card p-0 overflow-hidden">
        <Table columns={columns} data={clients} loading={loading} emptyMessage="No clients yet" />
      </div>
      <Modal isOpen={modal} onClose={() => setModal(false)} title={editingId ? 'Edit Client' : 'Add Client'}>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <div className="col-span-2"><label className="label">Name *</label><input required className="input" value={form.name} onChange={set('name')} /></div>
            <div><label className="label">Email</label><input type="email" className="input" value={form.email} onChange={set('email')} /></div>
            <div><label className="label">Phone</label><input className="input" value={form.phone} onChange={set('phone')} /></div>
            <div><label className="label">City</label><input className="input" value={form.city} onChange={set('city')} /></div>
            <div><label className="label">Country</label><input className="input" value={form.country} onChange={set('country')} /></div>
            <div className="col-span-2"><label className="label">Notes</label><textarea className="input" rows={2} value={form.notes} onChange={set('notes')} /></div>
          </div>
          <div className="flex justify-end gap-3">
            <button type="button" onClick={() => setModal(false)} className="btn-secondary">Cancel</button>
            <button type="submit" disabled={saving} className="btn-primary">{saving ? 'Saving...' : editingId ? 'Update' : 'Add'}</button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
