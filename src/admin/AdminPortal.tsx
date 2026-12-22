import { Suspense, lazy } from 'react';
import { AuthProvider, useAuth } from '../context/AuthContext';
import { LoadingSpinner } from '../components/Loading';

const AdminLogin = lazy(() => import('./AdminLogin').then((m) => ({ default: m.AdminLogin })));
const Dashboard = lazy(() => import('./Dashboard').then((m) => ({ default: m.Dashboard })));

function AdminGate() {
  const { user, isAdmin, authReady } = useAuth();
  if (!authReady) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-canvas">
        <LoadingSpinner label="Verifying session..." />
      </div>
    );
  }
  return (
    <Suspense
      fallback={
        <div className="flex min-h-screen items-center justify-center bg-canvas">
          <LoadingSpinner label="Loading dashboard..." />
        </div>
      }
    >
      {!user || !isAdmin ? <AdminLogin /> : <Dashboard />}
    </Suspense>
  );
}

export default function AdminPortal() {
  return (
    <AuthProvider>
      <AdminGate />
    </AuthProvider>
  );
}
