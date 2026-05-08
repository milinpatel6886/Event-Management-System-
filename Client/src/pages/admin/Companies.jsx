import { useEffect, useState } from 'react';
import { adminAPI } from '../../api/services';
import Table from '../../components/common/Table';
import PageHeader from '../../components/common/PageHeader';
import { statusBadge } from '../../components/common/Badge';
import toast from 'react-hot-toast';
import { format } from 'date-fns';

export default function Companies() {
  const [companies, setCompanies] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [meta, setMeta] = useState({});

  const fetch = async () => {
    setLoading(true);
    try {
      const res = await adminAPI.getCompanies({ search, status: statusFilter });
      setCompanies(res.data.data);
      setMeta(res.data.meta || {});
    } catch { toast.error('Failed to load companies'); }
    finally { setLoading(false); }
  };

  useEffect(() => { fetch(); }, [search, statusFilter]);

  const handleStatusChange = async (id, status, name) => {
    if (!confirm(`${status === 'active' ? 'Activate' : 'Suspend'} ${name}?`)) return;
    await adminAPI.updateCompanyStatus(id, status);
    toast.success(`Company ${status}`);
    fetch();
  };

  const columns = [
    {
      key: 'name', label: 'Company', render: (r) => (
        <div>
          <p className="font-medium text-gray-900">{r.name}</p>
          <p className="text-xs text-gray-400">{r.email}</p>
        </div>
      )
    },
    { key: 'planId', label: 'Plan', render: (r) => r.planId ? <span className="badge-blue">{r.planId.name}</span> : '—' },
    { key: 'status', label: 'Status', render: (r) => statusBadge(r.status) },
    { key: 'createdAt', label: 'Registered', render: (r) => format(new Date(r.createdAt), 'MMM dd, yyyy') },
    {
      key: 'actions', label: 'Actions', render: (r) => (
        <div className="flex gap-2">
          {r.status !== 'active' && (
            <button onClick={() => handleStatusChange(r._id, 'active', r.name)} className="text-xs text-green-600 hover:underline font-medium">Activate</button>
          )}
          {r.status === 'active' && (
            <button onClick={() => handleStatusChange(r._id, 'suspended', r.name)} className="text-xs text-red-600 hover:underline font-medium">Suspend</button>
          )}
        </div>
      )
    },
  ];

  return (
    <div className="p-6">
      <PageHeader title="Companies" subtitle={`${meta.total || companies.length} registered companies`} />
      <div className="flex gap-3 mb-4">
        <input className="input max-w-xs" placeholder="Search companies..." value={search} onChange={(e) => setSearch(e.target.value)} />
        <select className="input max-w-xs" value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)}>
          <option value="">All Statuses</option>
          <option value="active">Active</option>
          <option value="suspended">Suspended</option>
          <option value="pending">Pending</option>
        </select>
      </div>
      <div className="card p-0 overflow-hidden">
        <Table columns={columns} data={companies} loading={loading} emptyMessage="No companies found" />
      </div>
    </div>
  );
}
