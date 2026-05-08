import { useEffect, useState } from 'react';
import { planAPI } from '../../api/services';
import Modal from '../../components/common/Modal';
import PageHeader from '../../components/common/PageHeader';
import toast from 'react-hot-toast';

const empty = { name: '', description: '', price: '', maxEvents: 5, maxUsers: 3, storageLimit: 1024, features: '', isPopular: false };

export default function Plans() {
  const [plans, setPlans] = useState([]);
  const [loading, setLoading] = useState(true);
  const [modal, setModal] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [form, setForm] = useState(empty);
  const [saving, setSaving] = useState(false);

  const fetch = async () => {
    setLoading(true);
    try { const res = await planAPI.getAll(); setPlans(res.data.data); }
    catch { toast.error('Failed to load plans'); }
    finally { setLoading(false); }
  };

  useEffect(() => { fetch(); }, []);

  const openEdit = (plan) => {
    setForm({ name: plan.name, description: plan.description || '', price: plan.price, maxEvents: plan.maxEvents, maxUsers: plan.maxUsers, storageLimit: plan.storageLimit, features: plan.features?.join('\n') || '', isPopular: plan.isPopular });
    setEditingId(plan._id);
    setModal(true);
  };

  const handleSubmit = async (e) => {
    e.preventDefault(); setSaving(true);
    try {
      const payload = { ...form, price: Number(form.price), maxEvents: Number(form.maxEvents), maxUsers: Number(form.maxUsers), features: form.features.split('\n').filter(Boolean) };
      if (editingId) { await planAPI.update(editingId, payload); toast.success('Plan updated'); }
      else { await planAPI.create(payload); toast.success('Plan created'); }
      setModal(false); fetch();
    } catch (err) { toast.error(err.response?.data?.message || 'Error'); }
    finally { setSaving(false); }
  };

  const set = (k) => (e) => setForm({ ...form, [k]: e.target.type === 'checkbox' ? e.target.checked : e.target.value });

  return (
    <div className="p-6">
      <PageHeader title="Plans Management" subtitle="Manage subscription plans" action={<button onClick={() => { setForm(empty); setEditingId(null); setModal(true); }} className="btn-primary">+ New Plan</button>} />

      {loading ? (
        <div className="flex justify-center py-16"><div className="animate-spin rounded-full h-8 w-8 border-b-2 border-indigo-600" /></div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {plans.map((plan) => (
            <div key={plan._id} className={`card relative ${plan.isPopular ? 'ring-2 ring-indigo-500' : ''}`}>
              {plan.isPopular && <span className="absolute -top-3 left-1/2 -translate-x-1/2 text-xs bg-indigo-600 text-white px-3 py-0.5 rounded-full">Popular</span>}
              <div className="flex justify-between items-start mb-3">
                <div>
                  <h3 className="font-bold text-gray-900 text-lg">{plan.name}</h3>
                  <p className="text-gray-500 text-sm">{plan.description}</p>
                </div>
                <button onClick={() => openEdit(plan)} className="text-xs text-indigo-600 hover:underline">Edit</button>
              </div>
              <p className="text-3xl font-bold text-gray-900">${plan.price}<span className="text-sm font-normal text-gray-500">/mo</span></p>
              <div className="mt-3 space-y-1 text-sm text-gray-600">
                <p>Events: <strong>{plan.maxEvents === -1 ? 'Unlimited' : plan.maxEvents}</strong></p>
                <p>Users: <strong>{plan.maxUsers === -1 ? 'Unlimited' : plan.maxUsers}</strong></p>
                <p>Storage: <strong>{plan.storageLimit === -1 ? 'Unlimited' : `${plan.storageLimit} MB`}</strong></p>
              </div>
              <ul className="mt-3 space-y-1">
                {plan.features?.map((f, i) => (
                  <li key={i} className="text-xs text-gray-600 flex items-center gap-1.5"><span className="text-green-500">✓</span>{f}</li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      )}

      <Modal isOpen={modal} onClose={() => setModal(false)} title={editingId ? 'Edit Plan' : 'Create Plan'}>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div><label className="label">Plan Name *</label><input required className="input" value={form.name} onChange={set('name')} placeholder="Pro" /></div>
          <div><label className="label">Description</label><input className="input" value={form.description} onChange={set('description')} /></div>
          <div className="grid grid-cols-2 gap-4">
            <div><label className="label">Price ($/mo) *</label><input required type="number" className="input" value={form.price} onChange={set('price')} /></div>
            <div><label className="label">Max Events (-1 = unlimited)</label><input type="number" className="input" value={form.maxEvents} onChange={set('maxEvents')} /></div>
            <div><label className="label">Max Users (-1 = unlimited)</label><input type="number" className="input" value={form.maxUsers} onChange={set('maxUsers')} /></div>
            <div><label className="label">Storage (MB, -1 = unlimited)</label><input type="number" className="input" value={form.storageLimit} onChange={set('storageLimit')} /></div>
          </div>
          <div>
            <label className="label">Features (one per line)</label>
            <textarea className="input" rows={4} value={form.features} onChange={set('features')} placeholder="Event Management&#10;Lead CRM&#10;PDF Invoices" />
          </div>
          <div className="flex items-center gap-2">
            <input type="checkbox" id="popular" checked={form.isPopular} onChange={set('isPopular')} className="rounded" />
            <label htmlFor="popular" className="text-sm text-gray-700">Mark as most popular</label>
          </div>
          <div className="flex justify-end gap-3">
            <button type="button" onClick={() => setModal(false)} className="btn-secondary">Cancel</button>
            <button type="submit" disabled={saving} className="btn-primary">{saving ? 'Saving...' : editingId ? 'Update' : 'Create'}</button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
