import { useEffect, useState } from 'react';
import { taskAPI, eventAPI, userAPI } from '../../api/services';
import Modal from '../../components/common/Modal';
import PageHeader from '../../components/common/PageHeader';
import Table from '../../components/common/Table';
import { statusBadge } from '../../components/common/Badge';
import toast from 'react-hot-toast';
import { format } from 'date-fns';

const STATUSES = ['Pending', 'In Progress', 'Completed'];
const PRIORITIES = ['Low', 'Medium', 'High'];
const empty = { title: '', description: '', assignedTo: '', eventId: '', status: 'Pending', priority: 'Medium', deadline: '' };

export default function Tasks() {
  const [tasks, setTasks] = useState([]);
  const [events, setEvents] = useState([]);
  const [team, setTeam] = useState([]);
  const [loading, setLoading] = useState(true);
  const [modal, setModal] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [form, setForm] = useState(empty);
  const [saving, setSaving] = useState(false);
  const [statusFilter, setStatusFilter] = useState('');
  const [priorityFilter, setPriorityFilter] = useState('');

  const fetchTasks = async () => {
    setLoading(true);
    try {
      const res = await taskAPI.getAll({ status: statusFilter, priority: priorityFilter, limit: 100 });
      setTasks(res.data.data);
    } catch { toast.error('Failed to load tasks'); }
    finally { setLoading(false); }
  };

  useEffect(() => { fetchTasks(); }, [statusFilter, priorityFilter]);
  useEffect(() => {
    eventAPI.getAll({ limit: 100 }).then((r) => setEvents(r.data.data)).catch(() => {});
    userAPI.getAll({ limit: 100 }).then((r) => setTeam(r.data.data)).catch(() => {});
  }, []);

  const openEdit = (task) => {
    setForm({ title: task.title, description: task.description || '', assignedTo: task.assignedTo?._id || '', eventId: task.eventId?._id || '', status: task.status, priority: task.priority, deadline: task.deadline?.split('T')[0] || '' });
    setEditingId(task._id);
    setModal(true);
  };

  const handleDelete = async (id) => {
    if (!confirm('Delete this task?')) return;
    await taskAPI.delete(id);
    toast.success('Task deleted');
    fetchTasks();
  };

  const handleSubmit = async (e) => {
    e.preventDefault(); setSaving(true);
    try {
      if (editingId) { await taskAPI.update(editingId, form); toast.success('Task updated'); }
      else { await taskAPI.create(form); toast.success('Task created'); }
      setModal(false); fetchTasks();
    } catch (err) { toast.error(err.response?.data?.message || 'Error'); }
    finally { setSaving(false); }
  };

  const quickStatus = async (id, status) => {
    await taskAPI.update(id, { status });
    toast.success(`Marked as ${status}`);
    fetchTasks();
  };

  const set = (k) => (e) => setForm({ ...form, [k]: e.target.value });

  const columns = [
    {
      key: 'title', label: 'Task', render: (r) => (
        <div>
          <p className={`font-medium ${r.status === 'Completed' ? 'line-through text-gray-400' : 'text-gray-900'}`}>{r.title}</p>
          <p className="text-xs text-gray-400">{r.eventId?.name}</p>
        </div>
      ),
    },
    { key: 'assignedTo', label: 'Assigned To', render: (r) => r.assignedTo?.name || '—' },
    { key: 'priority', label: 'Priority', render: (r) => statusBadge(r.priority) },
    { key: 'status', label: 'Status', render: (r) => statusBadge(r.status) },
    { key: 'deadline', label: 'Deadline', render: (r) => r.deadline ? format(new Date(r.deadline), 'MMM dd, yyyy') : '—' },
    {
      key: 'actions', label: '', render: (r) => (
        <div className="flex gap-2">
          {r.status !== 'Completed' && <button onClick={() => quickStatus(r._id, 'Completed')} className="text-xs text-green-600 hover:underline">✓ Done</button>}
          {r.status === 'Pending' && <button onClick={() => quickStatus(r._id, 'In Progress')} className="text-xs text-blue-600 hover:underline">Start</button>}
          <button onClick={() => openEdit(r)} className="text-xs text-gray-600 hover:underline">Edit</button>
          <button onClick={() => handleDelete(r._id)} className="text-xs text-red-600 hover:underline">Delete</button>
        </div>
      ),
    },
  ];

  const counts = { total: tasks.length, pending: tasks.filter((t) => t.status === 'Pending').length, inProgress: tasks.filter((t) => t.status === 'In Progress').length, completed: tasks.filter((t) => t.status === 'Completed').length };

  return (
    <div className="p-6">
      <PageHeader title="Tasks" subtitle={`${counts.pending} pending · ${counts.inProgress} in progress · ${counts.completed} completed`}
        action={<button onClick={() => { setForm(empty); setEditingId(null); setModal(true); }} className="btn-primary">+ New Task</button>}
      />

      {/* Progress bar */}
      <div className="card mb-4">
        <div className="flex justify-between text-xs text-gray-500 mb-1">
          <span>Task completion</span>
          <span>{counts.total > 0 ? Math.round((counts.completed / counts.total) * 100) : 0}%</span>
        </div>
        <div className="w-full bg-gray-200 rounded-full h-2">
          <div className="bg-green-500 h-2 rounded-full transition-all" style={{ width: counts.total > 0 ? `${(counts.completed / counts.total) * 100}%` : '0%' }} />
        </div>
      </div>

      <div className="flex gap-3 mb-4">
        <select className="input max-w-xs" value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)}>
          <option value="">All Statuses</option>
          {STATUSES.map((s) => <option key={s}>{s}</option>)}
        </select>
        <select className="input max-w-xs" value={priorityFilter} onChange={(e) => setPriorityFilter(e.target.value)}>
          <option value="">All Priorities</option>
          {PRIORITIES.map((p) => <option key={p}>{p}</option>)}
        </select>
      </div>

      <div className="card p-0 overflow-hidden">
        <Table columns={columns} data={tasks} loading={loading} emptyMessage="No tasks yet" />
      </div>

      <Modal isOpen={modal} onClose={() => setModal(false)} title={editingId ? 'Edit Task' : 'New Task'}>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="label">Title *</label>
            <input required className="input" value={form.title} onChange={set('title')} placeholder="Setup sound system" />
          </div>
          <div>
            <label className="label">Description</label>
            <textarea className="input" rows={2} value={form.description} onChange={set('description')} />
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="label">Assign To</label>
              <select className="input" value={form.assignedTo} onChange={set('assignedTo')}>
                <option value="">Unassigned</option>
                {team.map((u) => <option key={u._id} value={u._id}>{u.name}</option>)}
              </select>
            </div>
            <div>
              <label className="label">Event</label>
              <select className="input" value={form.eventId} onChange={set('eventId')}>
                <option value="">No event</option>
                {events.map((ev) => <option key={ev._id} value={ev._id}>{ev.name}</option>)}
              </select>
            </div>
            <div>
              <label className="label">Priority</label>
              <select className="input" value={form.priority} onChange={set('priority')}>
                {PRIORITIES.map((p) => <option key={p}>{p}</option>)}
              </select>
            </div>
            <div>
              <label className="label">Status</label>
              <select className="input" value={form.status} onChange={set('status')}>
                {STATUSES.map((s) => <option key={s}>{s}</option>)}
              </select>
            </div>
            <div className="col-span-2">
              <label className="label">Deadline</label>
              <input type="date" className="input" value={form.deadline} onChange={set('deadline')} />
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
