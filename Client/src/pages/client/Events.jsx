import { useEffect, useState } from 'react';
import { eventAPI, clientAPI, userAPI } from '../../api/services';
import Table from '../../components/common/Table';
import Modal from '../../components/common/Modal';
import PageHeader from '../../components/common/PageHeader';
import { statusBadge } from '../../components/common/Badge';
import toast from 'react-hot-toast';
import { format } from 'date-fns';

const EVENT_TYPES = ['Wedding', 'Corporate', 'Birthday', 'Conference', 'Concert', 'Exhibition', 'Social', 'Other'];
const STATUSES = ['Planning', 'In Progress', 'Completed', 'Cancelled'];

const empty = { name: '', eventType: '', location: '', venue: '', startDate: '', endDate: '', budget: '', clientId: '', status: 'Planning', description: '', expectedGuests: '' };

export default function Events() {
  const [events, setEvents] = useState([]);
  const [clients, setClients] = useState([]);
  const [loading, setLoading] = useState(true);
  const [modal, setModal] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [form, setForm] = useState(empty);
  const [saving, setSaving] = useState(false);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [meta, setMeta] = useState({});

  const fetchEvents = async () => {
    setLoading(true);
    try {
      const res = await eventAPI.getAll({ search, status: statusFilter });
      setEvents(res.data.data);
      setMeta(res.data.meta || {});
    } catch { toast.error('Failed to load events'); }
    finally { setLoading(false); }
  };

  useEffect(() => { fetchEvents(); }, [search, statusFilter]);
  useEffect(() => { clientAPI.getAll({ limit: 100 }).then((r) => setClients(r.data.data)).catch(() => {}); }, []);

  const openCreate = () => { setForm(empty); setEditingId(null); setModal(true); };
  const openEdit = (ev) => {
    setForm({
      name: ev.name, eventType: ev.eventType, location: ev.location || '', venue: ev.venue || '',
      startDate: ev.startDate?.split('T')[0], endDate: ev.endDate?.split('T')[0],
      budget: ev.budget, clientId: ev.clientId?._id || '', status: ev.status,
      description: ev.description || '', expectedGuests: ev.expectedGuests || '',
    });
    setEditingId(ev._id);
    setModal(true);
  };

  const handleDelete = async (id) => {
    if (!confirm('Delete this event?')) return;
    await eventAPI.delete(id);
    toast.success('Event deleted');
    fetchEvents();
  };

  const handleSubmit = async (e) => {
    e.preventDefault(); setSaving(true);
    try {
      if (editingId) { await eventAPI.update(editingId, form); toast.success('Event updated'); }
      else { await eventAPI.create(form); toast.success('Event created'); }
      setModal(false);
      fetchEvents();
    } catch (err) { toast.error(err.response?.data?.message || 'Error saving'); }
    finally { setSaving(false); }
  };

  const set = (k) => (e) => setForm({ ...form, [k]: e.target.value });

  const columns = [
    { key: 'name', label: 'Event', render: (r) => <div><p className="font-medium text-gray-900">{r.name}</p><p className="text-xs text-gray-400">{r.eventType}</p></div> },
    { key: 'clientId', label: 'Client', render: (r) => r.clientId?.name || '—' },
    { key: 'startDate', label: 'Date', render: (r) => format(new Date(r.startDate), 'MMM dd, yyyy') },
    { key: 'location', label: 'Location' },
    { key: 'budget', label: 'Budget', render: (r) => r.budget ? `$${Number(r.budget).toLocaleString()}` : '—' },
    { key: 'status', label: 'Status', render: (r) => statusBadge(r.status) },
    {
      key: 'actions', label: '', render: (r) => (
        <div className="flex gap-2">
          <button onClick={() => openEdit(r)} className="text-xs text-blue-600 hover:underline">Edit</button>
          <button onClick={() => handleDelete(r._id)} className="text-xs text-red-600 hover:underline">Delete</button>
        </div>
      ),
    },
  ];

  return (
    <div className="p-6">
      <PageHeader
        title="Events"
        subtitle={`${meta.total || 0} total events`}
        action={<button onClick={openCreate} className="btn-primary">+ New Event</button>}
      />

      {/* Filters */}
      <div className="flex flex-col sm:flex-row gap-3 mb-4">
        <input className="input max-w-xs" placeholder="Search events..." value={search} onChange={(e) => setSearch(e.target.value)} />
        <select className="input max-w-xs" value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)}>
          <option value="">All Statuses</option>
          {STATUSES.map((s) => <option key={s}>{s}</option>)}
        </select>
      </div>

      <div className="card p-0 overflow-hidden">
        <Table columns={columns} data={events} loading={loading} emptyMessage="No events yet. Create your first event!" />
      </div>

      {/* Modal */}
      <Modal isOpen={modal} onClose={() => setModal(false)} title={editingId ? 'Edit Event' : 'Create Event'} size="lg">
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="sm:col-span-2">
              <label className="label">Event Name *</label>
              <input required className="input" value={form.name} onChange={set('name')} placeholder="Annual Tech Conference" />
            </div>
            <div>
              <label className="label">Event Type *</label>
              <select required className="input" value={form.eventType} onChange={set('eventType')}>
                <option value="">Select type</option>
                {EVENT_TYPES.map((t) => <option key={t}>{t}</option>)}
              </select>
            </div>
            <div>
              <label className="label">Status</label>
              <select className="input" value={form.status} onChange={set('status')}>
                {STATUSES.map((s) => <option key={s}>{s}</option>)}
              </select>
            </div>
            <div>
              <label className="label">Start Date *</label>
              <input required type="date" className="input" value={form.startDate} onChange={set('startDate')} />
            </div>
            <div>
              <label className="label">End Date *</label>
              <input required type="date" className="input" value={form.endDate} onChange={set('endDate')} />
            </div>
            <div>
              <label className="label">Location</label>
              <input className="input" value={form.location} onChange={set('location')} placeholder="City, Country" />
            </div>
            <div>
              <label className="label">Venue</label>
              <input className="input" value={form.venue} onChange={set('venue')} placeholder="Hotel Grandeur" />
            </div>
            <div>
              <label className="label">Budget ($)</label>
              <input type="number" className="input" value={form.budget} onChange={set('budget')} placeholder="5000" />
            </div>
            <div>
              <label className="label">Expected Guests</label>
              <input type="number" className="input" value={form.expectedGuests} onChange={set('expectedGuests')} placeholder="200" />
            </div>
            <div className="sm:col-span-2">
              <label className="label">Client</label>
              <select className="input" value={form.clientId} onChange={set('clientId')}>
                <option value="">No client</option>
                {clients.map((c) => <option key={c._id} value={c._id}>{c.name}</option>)}
              </select>
            </div>
            <div className="sm:col-span-2">
              <label className="label">Description</label>
              <textarea className="input" rows={3} value={form.description} onChange={set('description')} placeholder="Event details..." />
            </div>
          </div>
          <div className="flex justify-end gap-3 pt-2">
            <button type="button" onClick={() => setModal(false)} className="btn-secondary">Cancel</button>
            <button type="submit" disabled={saving} className="btn-primary">{saving ? 'Saving...' : editingId ? 'Update' : 'Create'}</button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
