import { useEffect, useState } from 'react';
import { invoiceAPI, clientAPI, eventAPI } from '../../api/services';
import Modal from '../../components/common/Modal';
import PageHeader from '../../components/common/PageHeader';
import Table from '../../components/common/Table';
import { statusBadge } from '../../components/common/Badge';
import toast from 'react-hot-toast';
import { format } from 'date-fns';

const STATUSES = ['Pending', 'Paid', 'Overdue', 'Cancelled'];
const emptyItem = { description: '', quantity: 1, unitPrice: 0, amount: 0 };
const emptyForm = { clientId: '', eventId: '', items: [{ ...emptyItem }], taxRate: 0, discount: 0, dueDate: '', notes: '', status: 'Pending' };

export default function Invoices() {
  const [invoices, setInvoices] = useState([]);
  const [clients, setClients] = useState([]);
  const [events, setEvents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [modal, setModal] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [form, setForm] = useState(emptyForm);
  const [saving, setSaving] = useState(false);
  const [statusFilter, setStatusFilter] = useState('');

  const fetch = async () => {
    setLoading(true);
    try { const res = await invoiceAPI.getAll({ status: statusFilter }); setInvoices(res.data.data); }
    catch { toast.error('Failed to load invoices'); }
    finally { setLoading(false); }
  };

  useEffect(() => { fetch(); }, [statusFilter]);
  useEffect(() => {
    clientAPI.getAll({ limit: 100 }).then((r) => setClients(r.data.data)).catch(() => {});
    eventAPI.getAll({ limit: 100 }).then((r) => setEvents(r.data.data)).catch(() => {});
  }, []);

  const calcTotals = (items, taxRate, discount) => {
    const subtotal = items.reduce((s, i) => s + (i.amount || 0), 0);
    const taxAmount = (subtotal * taxRate) / 100;
    const amount = subtotal + taxAmount - (discount || 0);
    return { subtotal, taxAmount, amount };
  };

  const updateItem = (idx, field, val) => {
    const items = [...form.items];
    items[idx] = { ...items[idx], [field]: val };
    if (field === 'quantity' || field === 'unitPrice') {
      items[idx].amount = items[idx].quantity * items[idx].unitPrice;
    }
    setForm({ ...form, items });
  };

  const handleSubmit = async (e) => {
    e.preventDefault(); setSaving(true);
    try {
      const totals = calcTotals(form.items, form.taxRate, form.discount);
      const payload = { ...form, ...totals };
      if (editingId) { await invoiceAPI.update(editingId, payload); toast.success('Invoice updated'); }
      else { await invoiceAPI.create(payload); toast.success('Invoice created'); }
      setModal(false); fetch();
    } catch (err) { toast.error(err.response?.data?.message || 'Error'); }
    finally { setSaving(false); }
  };

  const handleDownload = async (id, num) => {
    try {
      const res = await invoiceAPI.downloadPDF(id);
      const url = URL.createObjectURL(new Blob([res.data]));
      const a = document.createElement('a'); a.href = url; a.download = `invoice-${num}.pdf`; a.click();
      URL.revokeObjectURL(url);
    } catch { toast.error('PDF download failed'); }
  };

  const handleStatusChange = async (id, status) => {
    await invoiceAPI.update(id, { status });
    toast.success(`Marked as ${status}`);
    fetch();
  };

  const columns = [
    { key: 'invoiceNumber', label: 'Invoice #', render: (r) => <span className="font-mono text-sm font-medium">{r.invoiceNumber}</span> },
    { key: 'clientId', label: 'Client', render: (r) => r.clientId?.name || '—' },
    { key: 'amount', label: 'Amount', render: (r) => <span className="font-semibold">${Number(r.amount).toLocaleString()}</span> },
    { key: 'status', label: 'Status', render: (r) => statusBadge(r.status) },
    { key: 'dueDate', label: 'Due Date', render: (r) => format(new Date(r.dueDate), 'MMM dd, yyyy') },
    {
      key: 'actions', label: '', render: (r) => (
        <div className="flex gap-2 flex-wrap">
          <button onClick={() => handleDownload(r._id, r.invoiceNumber)} className="text-xs text-blue-600 hover:underline">PDF</button>
          {r.status === 'Pending' && <button onClick={() => handleStatusChange(r._id, 'Paid')} className="text-xs text-green-600 hover:underline">Mark Paid</button>}
          <button onClick={() => { setForm({ clientId: r.clientId?._id || '', eventId: r.eventId?._id || '', items: r.items, taxRate: r.taxRate, discount: r.discount, dueDate: r.dueDate?.split('T')[0], notes: r.notes || '', status: r.status }); setEditingId(r._id); setModal(true); }} className="text-xs text-gray-600 hover:underline">Edit</button>
        </div>
      ),
    },
  ];

  return (
    <div className="p-6">
      <PageHeader title="Invoices" subtitle={`${invoices.length} invoices`} action={<button onClick={() => { setForm(emptyForm); setEditingId(null); setModal(true); }} className="btn-primary">+ New Invoice</button>} />
      <div className="mb-4">
        <select className="input max-w-xs" value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)}>
          <option value="">All Statuses</option>
          {STATUSES.map((s) => <option key={s}>{s}</option>)}
        </select>
      </div>
      <div className="card p-0 overflow-hidden">
        <Table columns={columns} data={invoices} loading={loading} emptyMessage="No invoices yet" />
      </div>
      <Modal isOpen={modal} onClose={() => setModal(false)} title={editingId ? 'Edit Invoice' : 'Create Invoice'} size="xl">
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <div><label className="label">Client *</label><select required className="input" value={form.clientId} onChange={(e) => setForm({ ...form, clientId: e.target.value })}><option value="">Select client</option>{clients.map((c) => <option key={c._id} value={c._id}>{c.name}</option>)}</select></div>
            <div><label className="label">Event</label><select className="input" value={form.eventId} onChange={(e) => setForm({ ...form, eventId: e.target.value })}><option value="">No event</option>{events.map((ev) => <option key={ev._id} value={ev._id}>{ev.name}</option>)}</select></div>
            <div><label className="label">Due Date *</label><input required type="date" className="input" value={form.dueDate} onChange={(e) => setForm({ ...form, dueDate: e.target.value })} /></div>
            <div><label className="label">Status</label><select className="input" value={form.status} onChange={(e) => setForm({ ...form, status: e.target.value })}>{STATUSES.map((s) => <option key={s}>{s}</option>)}</select></div>
          </div>

          {/* Line items */}
          <div>
            <label className="label">Line Items</label>
            <div className="space-y-2">
              {form.items.map((item, idx) => (
                <div key={idx} className="grid grid-cols-12 gap-2 items-center">
                  <input className="input col-span-5" placeholder="Description" value={item.description} onChange={(e) => updateItem(idx, 'description', e.target.value)} required />
                  <input type="number" className="input col-span-2" placeholder="Qty" value={item.quantity} min="1" onChange={(e) => updateItem(idx, 'quantity', Number(e.target.value))} />
                  <input type="number" className="input col-span-2" placeholder="Price" value={item.unitPrice} onChange={(e) => updateItem(idx, 'unitPrice', Number(e.target.value))} />
                  <div className="col-span-2 text-sm font-medium text-gray-700">${(item.amount || 0).toFixed(2)}</div>
                  <button type="button" onClick={() => setForm({ ...form, items: form.items.filter((_, i) => i !== idx) })} className="col-span-1 text-red-400 hover:text-red-600 text-lg">×</button>
                </div>
              ))}
              <button type="button" onClick={() => setForm({ ...form, items: [...form.items, { ...emptyItem }] })} className="text-sm text-blue-600 hover:underline">+ Add item</button>
            </div>
          </div>

          <div className="grid grid-cols-3 gap-4">
            <div><label className="label">Tax (%)</label><input type="number" className="input" value={form.taxRate} onChange={(e) => setForm({ ...form, taxRate: Number(e.target.value) })} /></div>
            <div><label className="label">Discount ($)</label><input type="number" className="input" value={form.discount} onChange={(e) => setForm({ ...form, discount: Number(e.target.value) })} /></div>
            <div className="flex items-end pb-1">
              <div className="text-right w-full">
                <p className="text-xs text-gray-500">Total</p>
                <p className="text-xl font-bold text-gray-900">${calcTotals(form.items, form.taxRate, form.discount).amount.toFixed(2)}</p>
              </div>
            </div>
          </div>

          <div><label className="label">Notes</label><textarea className="input" rows={2} value={form.notes} onChange={(e) => setForm({ ...form, notes: e.target.value })} /></div>

          <div className="flex justify-end gap-3">
            <button type="button" onClick={() => setModal(false)} className="btn-secondary">Cancel</button>
            <button type="submit" disabled={saving} className="btn-primary">{saving ? 'Saving...' : editingId ? 'Update' : 'Create'}</button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
