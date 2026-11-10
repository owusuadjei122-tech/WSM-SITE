import React, { useEffect, useState } from 'react';
import { Navigate, Outlet, useLocation } from 'react-router-dom';
import { hasAuthenticatedSession, isCurrentUserAdmin, isSupabaseConfigured } from '../lib/supabase';

const AdminRoute: React.FC = () => {
  const location = useLocation();
  const [checking, setChecking] = useState(true);
  const [isAdmin, setIsAdmin] = useState(false);
  const [isAuthenticated, setIsAuthenticated] = useState(false);

  useEffect(() => {
    let mounted = true;

    const check = async () => {
      if (!isSupabaseConfigured) {
        if (mounted) {
          setIsAdmin(false);
          setChecking(false);
        }
        return;
      }

      const authenticated = await hasAuthenticatedSession();
      const admin = await isCurrentUserAdmin();
      if (mounted) {
        setIsAuthenticated(authenticated);
        setIsAdmin(admin);
        setChecking(false);
      }
    };

    check();
    return () => {
      mounted = false;
    };
  }, [location.pathname]);

  if (checking) {
    return <div className="max-w-7xl mx-auto px-6 py-20 text-sm text-gray-500">Checking admin access...</div>;
  }

  if (!isSupabaseConfigured) {
    return <Navigate to="/login" replace />;
  }

  if (!isAuthenticated) {
    return <Navigate to="/login" replace state={{ from: location }} />;
  }

  if (!isAdmin) {
    return <Navigate to="/" replace state={{ denied: true }} />;
  }

  return <Outlet />;
};

export default AdminRoute;
