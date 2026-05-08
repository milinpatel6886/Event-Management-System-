import { useEffect, useState } from 'react';
import { eventAPI, leadAPI, invoiceAPI, taskAPI } from '../../api/services';
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid,
  Tooltip, ResponsiveContainer, PieChart, Pie, Cell, Legend
} from 'recharts';
import PageHeader from '../../components/common/PageHeader';
import StatCard from '../../components/common/StatCard';
import toast from 'react-hot-toast';

// ✅ Icons
import {
  FiDollarSign,
  FiClock,
  FiTarget,
  FiCheckCircle,
  FiBarChart2,
  FiPieChart,
  FiTrendingUp,
  FiLayers
} from 'react-icons/fi';

const COLORS = ['#3b82f6', '#10b981', '#f59e0b', '#ef4444', '#8b5cf6'];

export default function Reports() {
  const [data, setData] = useState({ events: [], leads: [], invoices: [], tasks: [] });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([
      eventAPI.getAll({ limit: 100 }),
      leadAPI.getAll({ limit: 100 }),
      invoiceAPI.getAll({ limit: 100 }),
      taskAPI.getAll({ limit: 100 }),
    ])
      .then(([ev, ld, inv, tk]) => {
        setData({
          events: ev.data.data,
          leads: ld.data.data,
          invoices: inv.data.data,
          tasks: tk.data.data
        });
      })
      .catch(() => toast.error('Failed to load reports'))
      .finally(() => setLoading(false));
  }, []);

  if (loading)
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-spin rounded-full h-10 w-10 border-b-2 border-blue-600" />
      </div>
    );

  const { events, leads, invoices, tasks } = data;

  const totalRevenue = invoices.filter((i) => i.status === 'Paid').reduce((s, i) => s + i.amount, 0);
  const pendingRevenue = invoices.filter((i) => i.status === 'Pending').reduce((s, i) => s + i.amount, 0);
  const wonLeads = leads.filter((l) => l.status === 'Won').length;
  const conversionRate = leads.length > 0 ? Math.round((wonLeads / leads.length) * 100) : 0;
  const completedTasks = tasks.filter((t) => t.status === 'Completed').length;
  const taskCompletion = tasks.length > 0 ? Math.round((completedTasks / tasks.length) * 100) : 0;

  const eventTypeData = events.reduce((acc, ev) => {
    const found = acc.find((a) => a.name === ev.eventType);
    if (found) found.value++;
    else acc.push({ name: ev.eventType, value: 1 });
    return acc;
  }, []);

  const leadStatusData = leads.reduce((acc, l) => {
    const found = acc.find((a) => a.name === l.status);
    if (found) found.value++;
    else acc.push({ name: l.status, value: 1 });
    return acc;
  }, []);

  const invoiceStatusData = [
    { name: 'Paid', value: invoices.filter((i) => i.status === 'Paid').length },
    { name: 'Pending', value: invoices.filter((i) => i.status === 'Pending').length },
    { name: 'Overdue', value: invoices.filter((i) => i.status === 'Overdue').length },
  ].filter((d) => d.value > 0);

  const monthlyEvents = events.reduce((acc, ev) => {
    const month = new Date(ev.startDate).toLocaleString('default', { month: 'short' });
    const found = acc.find((a) => a.month === month);
    if (found) found.count++;
    else acc.push({ month, count: 1 });
    return acc;
  }, []);

  return (
    <div className="p-6 space-y-6">
      
      <PageHeader
        title="Reports & Analytics"
        subtitle="Overview of your business performance"
      />

      {/* KPI Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard
          label="Total Revenue"
          value={`₹${totalRevenue.toLocaleString()}`}
          icon={<FiDollarSign />}
          color="green"
        />
        <StatCard
          label="Pending Revenue"
          value={`₹${pendingRevenue.toLocaleString()}`}
          icon={<FiClock />}
          color="yellow"
        />
        <StatCard
          label="Lead Conversion"
          value={`${conversionRate}%`}
          icon={<FiTarget />}
          color="blue"
          sub={`${wonLeads} of ${leads.length} won`}
        />
        <StatCard
          label="Task Completion"
          value={`${taskCompletion}%`}
          icon={<FiCheckCircle />}
          color="purple"
          sub={`${completedTasks} of ${tasks.length} done`}
        />
      </div>

      {/* Charts row 1 */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        
        <div className="card">
          <h2 className="flex items-center gap-2 text-base font-semibold text-gray-900 mb-4">
            <FiTrendingUp className="text-blue-500" />
            Events by Month
          </h2>

          {monthlyEvents.length > 0 ? (
            <ResponsiveContainer width="100%" height={220}>
              <BarChart data={monthlyEvents}>
                <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
                <XAxis dataKey="month" tick={{ fontSize: 12 }} />
                <YAxis tick={{ fontSize: 12 }} allowDecimals={false} />
                <Tooltip />
                <Bar dataKey="count" fill="#3b82f6" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          ) : (
            <p className="text-gray-400 text-sm text-center py-12">No event data yet</p>
          )}
        </div>

        <div className="card">
          <h2 className="flex items-center gap-2 text-base font-semibold text-gray-900 mb-4">
            <FiPieChart className="text-indigo-500" />
            Lead Pipeline Status
          </h2>

          {leadStatusData.length > 0 ? (
            <ResponsiveContainer width="100%" height={220}>
              <PieChart>
                <Pie
                  data={leadStatusData}
                  cx="50%"
                  cy="50%"
                  outerRadius={80}
                  dataKey="value"
                  label={({ name, percent }) => `${name} ${Math.round(percent * 100)}%`}
                  labelLine={false}
                >
                  {leadStatusData.map((_, i) => (
                    <Cell key={i} fill={COLORS[i % COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip />
              </PieChart>
            </ResponsiveContainer>
          ) : (
            <p className="text-gray-400 text-sm text-center py-12">No lead data yet</p>
          )}
        </div>
      </div>

      {/* Charts row 2 */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        
        <div className="card">
          <h2 className="flex items-center gap-2 text-base font-semibold text-gray-900 mb-4">
            <FiLayers className="text-purple-500" />
            Event Types
          </h2>

          {eventTypeData.length > 0 ? (
            <ResponsiveContainer width="100%" height={220}>
              <BarChart data={eventTypeData} layout="vertical">
                <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
                <XAxis type="number" tick={{ fontSize: 12 }} allowDecimals={false} />
                <YAxis type="category" dataKey="name" tick={{ fontSize: 11 }} width={90} />
                <Tooltip />
                <Bar dataKey="value" fill="#8b5cf6" radius={[0, 4, 4, 0]} />
              </BarChart>
            </ResponsiveContainer>
          ) : (
            <p className="text-gray-400 text-sm text-center py-12">No event data yet</p>
          )}
        </div>

        <div className="card">
          <h2 className="flex items-center gap-2 text-base font-semibold text-gray-900 mb-4">
            <FiBarChart2 className="text-green-500" />
            Invoice Status
          </h2>

          {invoiceStatusData.length > 0 ? (
            <ResponsiveContainer width="100%" height={220}>
              <PieChart>
                <Pie data={invoiceStatusData} cx="50%" cy="50%" outerRadius={80} dataKey="value">
                  <Cell fill="#10b981" />
                  <Cell fill="#f59e0b" />
                  <Cell fill="#ef4444" />
                </Pie>
                <Legend />
                <Tooltip />
              </PieChart>
            </ResponsiveContainer>
          ) : (
            <p className="text-gray-400 text-sm text-center py-12">No invoice data yet</p>
          )}
        </div>
      </div>

      {/* Summary */}
      <div className="card">
        <h2 className="text-base font-semibold text-gray-900 mb-4">Quick Summary</h2>

        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
          {[
            { label: 'Total Events', value: events.length },
            { label: 'Completed Events', value: events.filter((e) => e.status === 'Completed').length },
            { label: 'Total Leads', value: leads.length },
            { label: 'Total Invoices', value: invoices.length },
          ].map((item) => (
            <div key={item.label} className="text-center p-4 bg-gray-50 rounded-lg">
              <p className="text-2xl font-bold text-gray-900">{item.value}</p>
              <p className="text-xs text-gray-500 mt-1">{item.label}</p>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}