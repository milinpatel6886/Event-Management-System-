import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { Toaster } from 'react-hot-toast';
import { AuthProvider, useAuth } from './context/AuthContext';
import { SocketProvider } from './context/SocketContext';

// Auth
import Login    from './pages/auth/Login';
import Register from './pages/auth/Register';

// Client layout + pages
import ClientLayout from './components/layout/ClientLayout';
import Dashboard    from './pages/client/Dashboard';
import Events       from './pages/client/Events';
import Leads        from './pages/client/Leads';
import Tasks        from './pages/client/Tasks';
import Clients      from './pages/client/Clients';
import Vendors      from './pages/client/Vendors';
import Invoices     from './pages/client/Invoices';
import Team         from './pages/client/Team';
import Reports      from './pages/client/Reports';
import Settings     from './pages/client/Settings';

// Admin layout + pages
import AdminLayout    from './components/layout/AdminLayout';
import AdminDashboard from './pages/admin/AdminDashboard';
import Companies      from './pages/admin/Companies';
import Plans          from './pages/admin/Plans';

/* ─── Route guards ──────────────────────────────────────────── */
const RequireAuth = ({ children }) => {
  const { isLoggedIn } = useAuth();
  return isLoggedIn ? children : <Navigate to="/login" replace />;
};

const RequireAdmin = ({ children }) => {
  const { isLoggedIn, isAdmin } = useAuth();
  if (!isLoggedIn) return <Navigate to="/login" replace />;
  if (!isAdmin)    return <Navigate to="/dashboard" replace />;
  return children;
};

const RequireClient = ({ children }) => {
  const { isLoggedIn, isAdmin } = useAuth();
  if (!isLoggedIn) return <Navigate to="/login" replace />;
  if (isAdmin)     return <Navigate to="/admin" replace />;
  return children;
};

/* ─── App routes ────────────────────────────────────────────── */
const AppRoutes = () => {
  const { isLoggedIn, isAdmin } = useAuth();

  return (
    <Routes>
      {/* Public */}
      <Route path="/login"
        element={!isLoggedIn
          ? <Login />
          : <Navigate to={isAdmin ? '/admin' : '/dashboard'} replace />}
      />
      <Route path="/register"
        element={!isLoggedIn ? <Register /> : <Navigate to="/dashboard" replace />}
      />

      {/* Client Panel */}
      <Route path="/" element={<RequireClient><ClientLayout /></RequireClient>}>
        <Route index element={<Navigate to="/dashboard" replace />} />
        <Route path="dashboard" element={<Dashboard />} />
        <Route path="events"    element={<Events />} />
        <Route path="leads"     element={<Leads />} />
        <Route path="tasks"     element={<Tasks />} />
        <Route path="clients"   element={<Clients />} />
        <Route path="vendors"   element={<Vendors />} />
        <Route path="invoices"  element={<Invoices />} />
        <Route path="team"      element={<Team />} />
        <Route path="reports"   element={<Reports />} />
        <Route path="settings"  element={<Settings />} />
      </Route>

      {/* Admin Panel */}
      <Route path="/admin" element={<RequireAdmin><AdminLayout /></RequireAdmin>}>
        <Route index          element={<AdminDashboard />} />
        <Route path="companies" element={<Companies />} />
        <Route path="plans"     element={<Plans />} />
      </Route>

      {/* Fallback */}
      <Route path="*" element={
        <Navigate to={isLoggedIn ? (isAdmin ? '/admin' : '/dashboard') : '/login'} replace />
      } />
    </Routes>
  );
};

export default function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <SocketProvider>
          <AppRoutes />
          <Toaster
            position="top-right"
            toastOptions={{
              duration: 3500,
              style: { fontSize: '14px' },
              success: { iconTheme: { primary: '#10b981', secondary: '#fff' } },
              error:   { iconTheme: { primary: '#ef4444', secondary: '#fff' } },
            }}
          />
        </SocketProvider>
      </AuthProvider>
    </BrowserRouter>
  );
}
