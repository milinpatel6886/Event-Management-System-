import { Outlet, NavLink, useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import toast from 'react-hot-toast';

// ✅ Icons
import {
  FiBarChart2,
  FiBriefcase,
  FiCreditCard,
  FiLogOut
} from 'react-icons/fi';

const nav = [
  { to: '/admin', label: 'Dashboard', icon: <FiBarChart2 />, end: true },
  { to: '/admin/companies', label: 'Companies', icon: <FiBriefcase /> },
  { to: '/admin/plans', label: 'Plans', icon: <FiCreditCard /> },
];

export default function AdminLayout() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    toast.success('Logged out');
    navigate('/login');
  };

  return (
    <div className="flex h-screen overflow-hidden bg-gray-50">
      
      {/* Sidebar */}
      <div className="flex flex-col h-full bg-indigo-900 text-white w-64 flex-shrink-0">
        
        {/* Logo */}
        <div className="flex items-center gap-3 px-6 py-5 border-b border-indigo-700">
          <div className="w-8 h-8 bg-yellow-400 rounded-lg flex items-center justify-center text-indigo-900 font-bold text-sm">
            SA
          </div>
          <div>
            <div className="font-semibold text-sm">EventPro Admin</div>
            <div className="text-xs text-indigo-300">Super Admin Panel</div>
          </div>
        </div>

        {/* Navigation */}
        <nav className="flex-1 px-3 py-4 space-y-1">
          {nav.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              end={item.end}
              className={({ isActive }) =>
                `flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm transition-colors ${
                  isActive
                    ? 'bg-indigo-600 text-white'
                    : 'text-indigo-200 hover:bg-indigo-800 hover:text-white'
                }`
              }
            >
              <span className="text-lg">{item.icon}</span>
              {item.label}
            </NavLink>
          ))}
        </nav>

        {/* User Footer */}
        <div className="px-3 py-4 border-t border-indigo-700">
          <div className="flex items-center gap-3 px-3 py-2 mb-2">
            <div className="w-8 h-8 bg-yellow-400 rounded-full flex items-center justify-center text-indigo-900 text-xs font-bold">
              {user?.name?.charAt(0).toUpperCase()}
            </div>
            <div>
              <div className="text-sm font-medium">{user?.name}</div>
              <div className="text-xs text-indigo-300">Super Admin</div>
            </div>
          </div>

          <button
            onClick={handleLogout}
            className="w-full flex items-center gap-3 px-3 py-2 rounded-lg text-sm text-indigo-200 hover:bg-indigo-800 hover:text-white transition-colors"
          >
            <FiLogOut className="text-lg" />
            Logout
          </button>
        </div>
      </div>

      {/* Main Content */}
      <main className="flex-1 overflow-y-auto">
        <Outlet />
      </main>
    </div>
  );
}