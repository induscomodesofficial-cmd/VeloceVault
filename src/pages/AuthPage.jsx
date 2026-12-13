import React, { useEffect } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { AuthPanel } from '../components/AuthModal';
import { useAuth } from '../hooks/useAuth';

export function AuthPage() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const redirectTarget = location.state?.from || '/garage';

  useEffect(() => {
    if (user) {
      navigate(redirectTarget, { replace: true });
    }
  }, [user, navigate, redirectTarget]);

  return (
    <div className="flex min-h-[75vh] items-center justify-center px-4 py-12">
      <AuthPanel onSuccess={() => navigate(redirectTarget, { replace: true })} />
    </div>
  );
}
