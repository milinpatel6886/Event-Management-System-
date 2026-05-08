import { useEffect, useState } from 'react';
import { dashboardAPI } from '../../api/services';
import {
  AreaChart, Area, XAxis, YAxis,
  CartesianGrid, Tooltip, ResponsiveContainer,
  BarChart, Bar
} from 'recharts';
import StatCard from '../../components/common/StatCard';
import PageHeader from '../../components/common/PageHeader';
import toast from 'react-hot-toast';

// ✅ Icons
import {
  FiBriefcase,
  FiCreditCard,
  FiDollarSign,
  FiUsers,
  FiTrendingUp,
  FiBarChart2
} from 'react-icons/fi';

export default function AdminDashboard() {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    dashboardAPI.getAdmin()
      .then((res) => {
        console.log("FULL API DATA:", res.data.data); // 🔍 DEBUG
        setData(res.data.data);
      })
      .catch(() => toast.error('Failed to load admin dashboard'))
      .finally(() => setLoading(false));
  }, []);

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-spin rounded-full h-10 w-10 border-b-2 border-indigo-600" />
      </div>
    );
  }

  // ✅ SUPER SAFE DATA HANDLING (works for all formats)
  const growthChart = (data?.monthlyGrowth || [])
    .map((d) => {
      const month = d?._id?.month || d?.month;
      const year = d?._id?.year || d?.year;

      return {
        name: month && year ? `${month}/${year}` : 'N/A',
        companies: d?.count || 0,
      };
    })
    .filter((d) => d.name !== 'N/A'); // remove invalid

  return (
    <div className="p-6 space-y-6">

      <PageHeader
        title="Platform Overview"
        subtitle="EventPro Super Admin Dashboard"
      />

      {/* KPI Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard
          label="Total Companies"
          value={data?.totalCompanies || 0}
          icon={<FiBriefcase />}
          color="blue"
        />

        <StatCard
          label="Active Subscriptions"
          value={data?.activeSubscriptions || 0}
          icon={<FiCreditCard />}
          color="green"
        />

        <StatCard
          label="Monthly Revenue"
          value={`₹${(data?.monthlyRevenue || 0).toLocaleString()}`}
          icon={<FiDollarSign />}
          color="yellow"
        />

        <StatCard
          label="Total Users"
          value={data?.totalUsers || 0}
          icon={<FiUsers />}
          color="purple"
        />
      </div>

      {/* Charts */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">

        {/* Area Chart */}
        <div className="card">
          <h2 className="flex items-center gap-2 text-base font-semibold text-gray-900 mb-4">
            <FiTrendingUp className="text-indigo-500" />
            Company Growth Trend
          </h2>

          {growthChart.length > 0 ? (
            <ResponsiveContainer width="100%" height={240}>
              <AreaChart data={growthChart}>
                <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
                <XAxis dataKey="name" />
                <YAxis allowDecimals={false} />
                <Tooltip />
                <Area
                  type="monotone"
                  dataKey="companies"
                  stroke="#6366f1"
                  fill="#e0e7ff"
                  strokeWidth={2}
                />
              </AreaChart>
            </ResponsiveContainer>
          ) : (
            <p className="text-gray-400 text-sm text-center py-12">
              No data available (Check backend or add records)
            </p>
          )}
        </div>

        {/* Bar Chart */}
        <div className="card">
          <h2 className="flex items-center gap-2 text-base font-semibold text-gray-900 mb-4">
            <FiBarChart2 className="text-blue-500" />
            Monthly Company Registrations
          </h2>

          {growthChart.length > 0 ? (
            <ResponsiveContainer width="100%" height={240}>
              <BarChart data={growthChart}>
                <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
                <XAxis dataKey="name" />
                <YAxis allowDecimals={false} />
                <Tooltip />
                <Bar
                  dataKey="companies"
                  fill="#3b82f6"
                  radius={[4, 4, 0, 0]}
                />
              </BarChart>
            </ResponsiveContainer>
          ) : (
            <p className="text-gray-400 text-sm text-center py-12">
              No data available (Check backend or add records)
            </p>
          )}
        </div>

      </div>
    </div>
  );
}