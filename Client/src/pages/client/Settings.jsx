import { useState } from 'react';
import { subscriptionAPI, planAPI } from '../../api/services';
import { useEffect } from 'react';
import { useAuth } from '../../context/AuthContext';
import PageHeader from '../../components/common/PageHeader';
import toast from 'react-hot-toast';

export default function Settings() {
  const { user } = useAuth();
  const [subscription, setSubscription] = useState(null);
  const [plans, setPlans] = useState([]);
  const [loading, setLoading] = useState(true);
  const [upgrading, setUpgrading] = useState(false);

  useEffect(() => {
    Promise.all([
      subscriptionAPI.getCurrent(),
      planAPI.getAll(),
    ]).then(([sub, pl]) => {
      setSubscription(sub.data.data);
      setPlans(pl.data.data);
    }).catch(() => {}).finally(() => setLoading(false));
  }, []);

  const handleUpgrade = async (planId) => {
    setUpgrading(true);
    try {
      const res = await subscriptionAPI.checkout({ planId });
      if (res.data.data?.url) {
        window.location.href = res.data.data.url;
      } else {
        setSubscription(res.data.data);
        toast.success('Plan upgraded!');
      }
    } catch (err) {
      toast.error(err.response?.data?.message || 'Upgrade failed');
    } finally { setUpgrading(false); }
  };

  return (
    <div className="p-6 space-y-6">
      <PageHeader title="Settings" subtitle="Manage your account and subscription" />

      {/* Profile */}
      <div className="card">
        <h2 className="text-base font-semibold text-gray-900 mb-4">Account Info</h2>
        <div className="flex items-center gap-4 mb-4">
          <div className="w-14 h-14 bg-blue-100 text-blue-600 rounded-full flex items-center justify-center text-xl font-bold">
            {user?.name?.charAt(0).toUpperCase()}
          </div>
          <div>
            <p className="font-semibold text-gray-900">{user?.name}</p>
            <p className="text-sm text-gray-500">{user?.email}</p>
            <span className="text-xs bg-blue-100 text-blue-700 px-2 py-0.5 rounded-full">{user?.role?.replace('_', ' ')}</span>
          </div>
        </div>
        <div className="grid grid-cols-2 gap-4 text-sm">
          <div><p className="text-gray-500">Company</p><p className="font-medium">{user?.company?.name || '—'}</p></div>
          <div><p className="text-gray-500">Role</p><p className="font-medium">{user?.role?.replace(/_/g, ' ')}</p></div>
        </div>
      </div>

      {/* Current Subscription */}
      <div className="card">
        <h2 className="text-base font-semibold text-gray-900 mb-4">Current Subscription</h2>
        {loading ? (
          <div className="animate-pulse h-16 bg-gray-100 rounded-lg" />
        ) : subscription ? (
          <div className="flex items-center justify-between p-4 bg-blue-50 rounded-lg border border-blue-200">
            <div>
              <p className="font-semibold text-blue-900">{subscription.planId?.name} Plan</p>
              <p className="text-sm text-blue-700">${subscription.planId?.price}/month</p>
              <p className="text-xs text-blue-600 mt-1">
                Status: <span className="font-medium capitalize">{subscription.status}</span>
                {subscription.endDate && ` · Renews ${new Date(subscription.endDate).toLocaleDateString()}`}
              </p>
            </div>
            <div className="text-right text-sm text-blue-700">
              <p>Events: {subscription.planId?.maxEvents === -1 ? '∞' : subscription.planId?.maxEvents}</p>
              <p>Users: {subscription.planId?.maxUsers === -1 ? '∞' : subscription.planId?.maxUsers}</p>
            </div>
          </div>
        ) : (
          <p className="text-gray-400 text-sm">No active subscription</p>
        )}
      </div>

      {/* Upgrade Plans */}
      <div className="card">
        <h2 className="text-base font-semibold text-gray-900 mb-4">Available Plans</h2>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          {plans.map((plan) => {
            const isCurrent = subscription?.planId?._id === plan._id || subscription?.planId?.name === plan.name;
            return (
              <div key={plan._id} className={`border rounded-xl p-4 relative ${isCurrent ? 'border-blue-500 bg-blue-50' : 'border-gray-200'}`}>
                {plan.isPopular && (
                  <span className="absolute -top-2.5 left-1/2 -translate-x-1/2 text-xs bg-blue-600 text-white px-3 py-0.5 rounded-full">Most Popular</span>
                )}
                <p className="font-bold text-gray-900">{plan.name}</p>
                <p className="text-2xl font-bold text-gray-900 mt-1">${plan.price}<span className="text-sm font-normal text-gray-500">/mo</span></p>
                <ul className="mt-3 space-y-1">
                  {plan.features?.map((f, i) => (
                    <li key={i} className="text-xs text-gray-600 flex items-center gap-1.5">
                      <span className="text-green-500">✓</span> {f}
                    </li>
                  ))}
                </ul>
                <button
                  onClick={() => !isCurrent && handleUpgrade(plan._id)}
                  disabled={isCurrent || upgrading}
                  className={`mt-4 w-full py-2 rounded-lg text-sm font-medium transition-colors ${
                    isCurrent ? 'bg-blue-600 text-white cursor-default' : 'bg-gray-900 hover:bg-gray-700 text-white'
                  }`}
                >
                  {isCurrent ? 'Current Plan' : upgrading ? 'Processing...' : 'Upgrade'}
                </button>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
