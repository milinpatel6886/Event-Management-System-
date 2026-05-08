import { useEffect, useState } from 'react';
import { leadAPI } from '../../api/services';
import Modal from '../../components/common/Modal';
import PageHeader from '../../components/common/PageHeader';
import Table from '../../components/common/Table';
import { statusBadge } from '../../components/common/Badge';
import toast from 'react-hot-toast';
import { format } from 'date-fns';

const STATUSES = ['New', 'Contacted', 'Proposal Sent', 'Won', 'Lost'];
const SOURCES = ['Website', 'Referral', 'Social Media', 'Cold Call', 'Email', 'Other'];
const empty = { name: '', email: '', phone: '', source: 'Website', status: 'New', eventType: '', budget: '', notes: '' };

export default function Leads() {
  const [leads, setLeads] = useState([]);
  const [loading, setLoading] = useState(true);
  const [modal, setModal] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [form, setForm] = useState(empty);
  const [saving, setSaving] = useState(false);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [meta, setMeta] = useState({});
  const [view, setView] = useState('table');

  const fetchLeads = async () => {
    setLoading(true);
    try {
      const res = await leadAPI.getAll({ search, status: statusFilter, limit: 100 });
      setLeads(res.data.data);
      setMeta(res.data.meta || {});
    } catch { toast.error('Failed to load leads'); }
    finally { setLoading(false); }
  };

  useEffect(() => { fetchLeads(); }, [search, statusFilter]);

  const openEdit = (lead) => {
    setForm({ name: lead.name, email: lead.email || '', phone: lead.phone || '', source: lead.source, status: lead.status, eventType: lead.eventType || '', budget: lead.budget || '', notes: lead.notes || '' });
    setEditingId(lead._id);
    setModal(true);
  };

  const handleDelete = async (id) => {
    if (!confirm('Delete this lead?')) return;
    await leadAPI.delete(id);
    toast.success('Lead deleted');
    fetchLeads();
  };

  const handleConvert = async (id) => {
    if (!confirm('Convert this lead to a client?')) return;
    try {
      await leadAPI.convert(id);
      toast.success('Lead converted to client!');
      fetchLeads();
    } catch (err) { toast.error(err.response?.data?.message || 'Conversion failed'); }
  };

  const handleSubmit = async (e) => {
    e.preventDefault(); setSaving(true);
    try {
      if (editingId) { await leadAPI.update(editingId, form); toast.success('Lead updated'); }
      else { await leadAPI.create(form); toast.success('Lead created'); }
      setModal(false); fetchLeads();
    } catch (err) { toast.error(err.response?.data?.message || 'Error'); }
    finally { setSaving(false); }
  };

  const set = (k) => (e) => setForm({ ...form, [k]: e.target.value });

  const columns = [
    { key: 'name', label: 'Name', render: (r) => <div><p className="font-medium">{r.name}</p><p className="text-xs text-gray-400">{r.email}</p></div> },
    { key: 'phone', label: 'Phone' },
    { key: 'source', label: 'Source' },
    { key: 'status', label: 'Status', render: (r) => statusBadge(r.status) },
    { key: 'budget', label: 'Budget', render: (r) => r.budget ? `$${Number(r.budget).toLocaleString()}` : '—' },
    { key: 'createdAt', label: 'Added', render: (r) => format(new Date(r.createdAt), 'MMM dd') },
    {
      key: 'actions', label: '', render: (r) => (
        <div className="flex gap-2 flex-wrap">
          <button onClick={() => openEdit(r)} className="text-xs text-blue-600 hover:underline">Edit</button>
          {!r.convertedToClient && r.status === 'Won' && (
            <button onClick={() => handleConvert(r._id)} className="text-xs text-green-600 hover:underline">→ Client</button>
          )}
          <button onClick={() => handleDelete(r._id)} className="text-xs text-red-600 hover:underline">Delete</button>
        </div>
      ),
    },
  ];

  // Kanban view
  const KanbanColumn = ({ status }) => {
    const cols = leads.filter((l) => l.status === status);
    const colors = { New: 'border-blue-400', Contacted: 'border-yellow-400', 'Proposal Sent': 'border-purple-400', Won: 'border-green-400', Lost: 'border-red-400' };
    return (
      <div className="flex-1 min-w-48">
        <div className={`flex items-center justify-between mb-3 pb-2 border-b-2 ${colors[status]}`}>
          <span className="text-sm font-semibold text-gray-700">{status}</span>
          <span className="text-xs bg-gray-100 text-gray-600 px-2 py-0.5 rounded-full">{cols.length}</span>
        </div>
        <div className="space-y-2">
          {cols.map((l) => (
            <div key={l._id} className="bg-white border border-gray-200 rounded-lg p-3 shadow-sm hover:shadow-md transition-shadow cursor-pointer" onClick={() => openEdit(l)}>
              <p className="font-medium text-sm text-gray-900">{l.name}</p>
              <p className="text-xs text-gray-400 mt-0.5">{l.email}</p>
              {l.budget && <p className="text-xs text-green-600 mt-1">${Number(l.budget).toLocaleString()}</p>}
              <p className="text-xs text-gray-400">{l.source}</p>
            </div>
          ))}
        </div>
      </div>
    );
  };

  return (
    <div className="p-6">
      <PageHeader
        title="Leads (CRM)"
        subtitle={`${meta.total || leads.length} total leads`}
        action={
          <div className="flex gap-2">
            <button onClick={() => setView(view === 'table' ? 'kanban' : 'table')} className="btn-secondary text-sm">
              {view === 'table' ? '📋 Kanban' : '📊 Table'}
            </button>
            <button onClick={() => { setForm(empty); setEditingId(null); setModal(true); }} className="btn-primary">+ New Lead</button>
          </div>
        }
      />

      <div className="flex gap-3 mb-4">
        <input className="input max-w-xs" placeholder="Search leads..." value={search} onChange={(e) => setSearch(e.target.value)} />
        <select className="input max-w-xs" value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)}>
          <option value="">All Statuses</option>
          {STATUSES.map((s) => <option key={s}>{s}</option>)}
        </select>
      </div>

      {view === 'table' ? (
        <div className="card p-0 overflow-hidden">
          <Table columns={columns} data={leads} loading={loading} emptyMessage="No leads yet" />
        </div>
      ) : (
        <div className="flex gap-4 overflow-x-auto pb-4">
          {STATUSES.map((s) => <KanbanColumn key={s} status={s} />)}
        </div>
      )}

      <Modal isOpen={modal} onClose={() => setModal(false)} title={editingId ? 'Edit Lead' : 'New Lead'}>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <div className="col-span-2">
              <label className="label">Name *</label>
              <input required className="input" value={form.name} onChange={set('name')} placeholder="John Smith" />
            </div>
            <div>
              <label className="label">Email</label>
              <input type="email" className="input" value={form.email} onChange={set('email')} />
            </div>
            <div>
              <label className="label">Phone</label>
              <input className="input" value={form.phone} onChange={set('phone')} />
            </div>
            <div>
              <label className="label">Source</label>
              <select className="input" value={form.source} onChange={set('source')}>
                {SOURCES.map((s) => <option key={s}>{s}</option>)}
              </select>
            </div>
            <div>
              <label className="label">Status</label>
              <select className="input" value={form.status} onChange={set('status')}>
                {STATUSES.map((s) => <option key={s}>{s}</option>)}
              </select>
            </div>
            <div>
              <label className="label">Event Type</label>
              <input className="input" value={form.eventType} onChange={set('eventType')} placeholder="Wedding" />
            </div>
            <div>
              <label className="label">Budget ($)</label>
              <input type="number" className="input" value={form.budget} onChange={set('budget')} />
            </div>
            <div className="col-span-2">
              <label className="label">Notes</label>
              <textarea className="input" rows={3} value={form.notes} onChange={set('notes')} />
            </div>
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
