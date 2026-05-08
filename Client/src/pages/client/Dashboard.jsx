import { useEffect, useState } from 'react';
import { dashboardAPI } from '../../api/services';
import {
  AreaChart, Area, XAxis, YAxis, CartesianGrid,
  Tooltip, ResponsiveContainer, BarChart, Bar,
  PieChart, Pie, Cell
} from 'recharts';
import StatCard from '../../components/common/StatCard';
import { statusBadge } from '../../components/common/Badge';
import { format } from 'date-fns';
import toast from 'react-hot-toast';
import { useAuth } from '../../context/AuthContext';

// Icons
import {
  FiSmile,
  FiCalendar,
  FiTarget,
  FiCheckSquare,
  FiFileText,
  FiTrendingUp,
  FiBarChart2
} from 'react-icons/fi';

const COLORS = ['#3b82f6', '#10b981', '#f59e0b', '#ef4444'];

export default function Dashboard() {
  const { user } = useAuth();
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);

  // ✅ Greeting function
  const getGreeting = () => {
    const hour = new Date().getHours();
    if (hour < 12) return "Good morning";
    if (hour < 17) return "Good afternoon";
    if (hour < 21) return "Good evening";
    return "Good night";
  };

  // ✅ Emoji based on time
  const getGreetingIcon = () => {
    const hour = new Date().getHours();
    if (hour < 12) return ;
    if (hour < 17) return ;
    if (hour < 21) return ;
    return "🌙";
  };

  useEffect(() => {
    dashboardAPI.getClient()
      .then((res) => {
        console.log("FULL DASHBOARD DATA:", res.data.data);
        setData(res.data.data);
      })
      .catch(() => toast.error('Failed to load dashboard'))
      .finally(() => setLoading(false));
  }, []);

  // Loading
  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-spin rounded-full h-10 w-10 border-b-2 border-blue-600" />
      </div>
    );
  }

  // ✅ Revenue Chart (safe)
  const revenueChart = (data?.revenueData || [])
    .map((d) => {
      const month = d?._id?.month || d?.month;
      const year = d?._id?.year || d?.year;

      if (!month || !year) return null;

      return {
        name: format(new Date(year, month - 1), 'MMM yyyy'),
        revenue: d?.total || 0,
      };
    })
    .filter(Boolean);

  // Lead Chart
  const leadChart = (data?.leadStats || [])
    .map((d) => ({
      name: d?._id || 'Unknown',
      count: d?.count || 0
    }));

  // Task Chart
  const taskChart = (data?.taskStats || [])
    .map((t) => ({
      name: t?._id || 'Unknown',
      value: t?.count || 0
    }));

  return (
    <div className="p-6 space-y-6">

      {/* Welcome */}
      <div>
        <h1 className="text-2xl font-bold text-gray-900 flex items-center gap-2">
          {getGreeting()} {getGreetingIcon()}, {user?.name?.split(' ')[0]}
          <FiSmile className="text-blue-500" />
        </h1>
        <p className="text-gray-500 text-sm mt-1">
          Here's what's happening with your business today.
        </p>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard label="Upcoming Events" value={data?.upcomingEvents?.length || 0} icon={<FiCalendar />} color="blue" />
        <StatCard label="Total Leads" value={data?.stats?.totalLeads || 0} icon={<FiTarget />} color="purple" />
        <StatCard label="Pending Tasks" value={data?.stats?.pendingTasks || 0} icon={<FiCheckSquare />} color="yellow" />
        <StatCard label="Pending Invoices" value={data?.stats?.pendingInvoices || 0} icon={<FiFileText />} color="red" />
      </div>

      {/* Charts */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">

        {/* Revenue */}
        <div className="card">
          <h2 className="flex items-center gap-2 text-base font-semibold text-gray-900 mb-4">
            <FiTrendingUp className="text-blue-500" />
            Revenue (Last 6 Months)
          </h2>

          {revenueChart.length > 0 ? (
            <ResponsiveContainer width="100%" height={220}>
              <AreaChart data={revenueChart}>
                <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
                <XAxis dataKey="name" />
                <YAxis />
                <Tooltip formatter={(v) => [`₹${v}`, 'Revenue']} />
                <Area type="monotone" dataKey="revenue" stroke="#3b82f6" fill="#dbeafe" />
              </AreaChart>
            </ResponsiveContainer>
          ) : (
            <p className="text-gray-400 text-sm text-center py-12">No revenue data yet</p>
          )}
        </div>

        {/* Leads */}
        <div className="card">
          <h2 className="flex items-center gap-2 text-base font-semibold text-gray-900 mb-4">
            <FiBarChart2 className="text-indigo-500" />
            Lead Pipeline
          </h2>

          {leadChart.length > 0 ? (
            <ResponsiveContainer width="100%" height={220}>
              <BarChart data={leadChart}>
                <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
                <XAxis dataKey="name" />
                <YAxis />
                <Tooltip />
                <Bar dataKey="count" fill="#6366f1" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          ) : (
            <p className="text-gray-400 text-sm text-center py-12">No lead data yet</p>
          )}
        </div>
      </div>

      {/* Task Chart */}
      <div className="card">
        <h2 className="flex items-center gap-2 text-base font-semibold text-gray-900 mb-4">
          <FiCheckSquare className="text-green-500" />
          Task Status Overview
        </h2>

        {taskChart.length > 0 ? (
          <ResponsiveContainer width="100%" height={250}>
            <PieChart>
              <Pie data={taskChart} dataKey="value" nameKey="name" outerRadius={90} label>
                {taskChart.map((_, i) => (
                  <Cell key={i} fill={COLORS[i % COLORS.length]} />
                ))}
              </Pie>
              <Tooltip />
            </PieChart>
          </ResponsiveContainer>
        ) : (
          <p className="text-gray-400 text-sm text-center py-12">No task data yet</p>
        )}
      </div>

      {/* Upcoming Events */}
      <div className="card">
        <h2 className="flex items-center gap-2 text-base font-semibold text-gray-900 mb-4">
          <FiCalendar className="text-blue-500" />
          Upcoming Events
        </h2>

        {data?.upcomingEvents?.length === 0 ? (
          <p className="text-gray-400 text-sm text-center py-8">No upcoming events</p>
        ) : (
          <div className="space-y-3">
            {data?.upcomingEvents?.map((event) => (
              <div key={event._id} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                <div>
                  <p className="font-medium text-gray-900 text-sm">{event.name}</p>
                  <p className="text-xs text-gray-500">
                    {event.clientId?.name || 'No Client'} · {event.location}
                  </p>
                </div>

                <div className="text-right">
                  <p className="text-xs font-medium text-blue-600">
                    {format(new Date(event.startDate), 'MMM dd, yyyy')}
                  </p>
                  {statusBadge(event.status)}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

    </div>
  );
}