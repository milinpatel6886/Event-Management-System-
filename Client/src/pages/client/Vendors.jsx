import { useEffect, useState } from 'react';
import { vendorAPI } from '../../api/services';
import Modal from '../../components/common/Modal';
import PageHeader from '../../components/common/PageHeader';
import Table from '../../components/common/Table';
import { statusBadge } from '../../components/common/Badge';
import toast from 'react-hot-toast';

const CATEGORIES = ['Decorator', 'Caterer', 'Photographer', 'DJ', 'Sound Provider', 'Venue', 'Transport', 'Security', 'Other'];
const PRICE_RANGES = ['Budget', 'Standard', 'Premium'];
const empty = { name: '', category: 'Decorator', email: '', phone: '', address: '', website: '', priceRange: 'Standard', notes: '' };

export default function Vendors() {
  const [vendors, setVendors] = useState([]);
  const [loading, setLoading] = useState(true);
  const [modal, setModal] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [form, setForm] = useState(empty);
  const [saving, setSaving] = useState(false);
  const [catFilter, setCatFilter] = useState('');

  const fetch = async () => {
    setLoading(true);
    try { const res = await vendorAPI.getAll({ category: catFilter }); setVendors(res.data.data); }
    catch { toast.error('Failed to load vendors'); }
    finally { setLoading(false); }
  };

  useEffect(() => { fetch(); }, [catFilter]);

  const openEdit = (v) => { setForm({ name: v.name, category: v.category, email: v.email || '', phone: v.phone || '', address: v.address || '', website: v.website || '', priceRange: v.priceRange || 'Standard', notes: v.notes || '' }); setEditingId(v._id); setModal(true); };
  const handleDelete = async (id) => { if (!confirm('Delete vendor?')) return; await vendorAPI.delete(id); toast.success('Deleted'); fetch(); };
  const handleSubmit = async (e) => {
    e.preventDefault(); setSaving(true);
    try {
      if (editingId) { await vendorAPI.update(editingId, form); toast.success('Updated'); }
      else { await vendorAPI.create(form); toast.success('Vendor added'); }
      setModal(false); fetch();
    } catch (err) { toast.error(err.response?.data?.message || 'Error'); }
    finally { setSaving(false); }
  };
  const set = (k) => (e) => setForm({ ...form, [k]: e.target.value });

  const columns = [
    { key: 'name', label: 'Vendor', render: (r) => <div><p className="font-medium">{r.name}</p><p className="text-xs text-gray-400">{r.email}</p></div> },
    { key: 'category', label: 'Category', render: (r) => <span className="badge-blue">{r.category}</span> },
    { key: 'phone', label: 'Phone' },
    { key: 'priceRange', label: 'Price Range', render: (r) => statusBadge(r.priceRange) },
    { key: 'actions', label: '', render: (r) => <div className="flex gap-2"><button onClick={() => openEdit(r)} className="text-xs text-blue-600 hover:underline">Edit</button><button onClick={() => handleDelete(r._id)} className="text-xs text-red-600 hover:underline">Delete</button></div> },
  ];

  return (
    <div className="p-6">
      <PageHeader title="Vendors" subtitle={`${vendors.length} vendors`} action={<button onClick={() => { setForm(empty); setEditingId(null); setModal(true); }} className="btn-primary">+ Add Vendor</button>} />
      <div className="mb-4">
        <select className="input max-w-xs" value={catFilter} onChange={(e) => setCatFilter(e.target.value)}>
          <option value="">All Categories</option>
          {CATEGORIES.map((c) => <option key={c}>{c}</option>)}
        </select>
      </div>
      <div className="card p-0 overflow-hidden">
        <Table columns={columns} data={vendors} loading={loading} emptyMessage="No vendors yet" />
      </div>
      <Modal isOpen={modal} onClose={() => setModal(false)} title={editingId ? 'Edit Vendor' : 'Add Vendor'}>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <div className="col-span-2"><label className="label">Name *</label><input required className="input" value={form.name} onChange={set('name')} /></div>
            <div><label className="label">Category *</label><select required className="input" value={form.category} onChange={set('category')}>{CATEGORIES.map((c) => <option key={c}>{c}</option>)}</select></div>
            <div><label className="label">Price Range</label><select className="input" value={form.priceRange} onChange={set('priceRange')}>{PRICE_RANGES.map((p) => <option key={p}>{p}</option>)}</select></div>
            <div><label className="label">Email</label><input type="email" className="input" value={form.email} onChange={set('email')} /></div>
            <div><label className="label">Phone</label><input className="input" value={form.phone} onChange={set('phone')} /></div>
            <div className="col-span-2"><label className="label">Website</label><input className="input" value={form.website} onChange={set('website')} /></div>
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
