import { useState, type FormEvent } from 'react';
import { Link, Navigate, useLocation, useNavigate } from 'react-router-dom';
import { getApiErrorMessage } from '../api/client';
import { PageLayout } from '../components/layout/PageLayout';
import { Button } from '../components/ui/Button';
import { Input } from '../components/ui/Input';
import { useAuth } from '../hooks/useAuth';

interface LoginLocationState {
  from?: {
    pathname?: string;
  };
  registered?: boolean;
  email?: string;
}

export default function Login() {
  const navigate = useNavigate();
  const location = useLocation();
  const state = location.state as LoginLocationState | null;
  const { login, user } = useAuth();

  const [form, setForm] = useState({
    email: state?.email ?? '',
    password: '',
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  if (user) {
    return <Navigate to={user.role === 'owner' ? '/owner/hotels' : '/hotels'} replace />;
  }

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setLoading(true);
    setError('');

    try {
      const authUser = await login(form.email, form.password);
      const rolePath = authUser.role === 'owner' ? '/owner/hotels' : '/hotels';
      const fromPath = state?.from?.pathname;
      const nextPath =
        fromPath && fromPath !== '/login' && fromPath !== '/signup' ? fromPath : rolePath;

      navigate(nextPath, { replace: true });
    } catch (submitError) {
      setError(getApiErrorMessage(submitError, 'Unable to sign in right now.'));
    } finally {
      setLoading(false);
    }
  };

  return (
    <PageLayout className="flex items-center min-h-[calc(100vh-5rem)]">
      <div className="grid w-full grid-cols-1 gap-8 lg:grid-cols-2">
        <aside className="self-center py-4">
          <p className="mb-2 text-gold-300 text-[0.65rem] font-semibold tracking-[0.25em] uppercase">Welcome back</p>
          <h1 className="font-serif text-sand-50 font-medium leading-tight text-2xl md:text-3xl max-w-[14ch]">Sign in to your account</h1>
          <p className="mt-3 max-w-lg text-base text-sand-300 leading-relaxed">
            Access hotel listings, manage reservations, and review your booking history.
          </p>
        </aside>

        <section className="bg-noir-900 border border-white/[0.05] rounded-[1.25rem] p-6 md:p-8">
          <div className="max-w-[420px]">
            <div className="mb-5">
              <p className="mb-2 text-gold-300 text-[0.65rem] font-semibold tracking-[0.25em] uppercase">Sign in</p>
              <h2 className="font-serif text-2xl text-sand-50 font-medium">Welcome back</h2>
            </div>

            {state?.registered ? (
              <div className="mb-5 text-sm py-2.5 px-4 rounded-[10px] border border-emerald-500/[0.15] bg-emerald-500/[0.05] text-emerald-300">
                Your account is ready. Sign in to continue.
              </div>
            ) : null}

            {error ? <div className="mb-5 text-sm py-2.5 px-4 rounded-[10px] border border-red-500/[0.15] bg-red-500/[0.05] text-red-300">{error}</div> : null}

            <form className="grid gap-4" onSubmit={handleSubmit}>
              <Input
                label="Email"
                name="email"
                type="email"
                autoComplete="email"
                required
                value={form.email}
                onChange={(event) => setForm((current) => ({ ...current, email: event.target.value }))}
              />
              <Input
                label="Password"
                name="password"
                type="password"
                autoComplete="current-password"
                required
                value={form.password}
                onChange={(event) =>
                  setForm((current) => ({ ...current, password: event.target.value }))
                }
              />

              <Button type="submit" loading={loading}>
                Sign In
              </Button>
            </form>

            <p className="mt-5 text-sm text-sand-300">
              New here?{' '}
              <Link className="text-gold-200 hover:text-gold-100 transition-colors duration-200" to="/signup">
                Create an account
              </Link>
            </p>
          </div>
        </section>
      </div>
    </PageLayout>
  );
}
