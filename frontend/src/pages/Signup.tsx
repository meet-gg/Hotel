import { useState, type FormEvent } from 'react';
import { Link, Navigate, useNavigate } from 'react-router-dom';
import { PageLayout } from '../components/layout/PageLayout';
import { Button } from '../components/ui/Button';
import { Input } from '../components/ui/Input';
import { useAuth } from '../hooks/useAuth';

export default function Signup() {
  const navigate = useNavigate();
  const { signup, user } = useAuth();

  const [form, setForm] = useState({
    name: '',
    email: '',
    password: '',
    role: 'customer' as 'customer' | 'owner',
    phone: '',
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
      await signup({
        name: form.name.trim(),
        email: form.email.trim(),
        password: form.password,
        role: form.role,
        phone: form.phone.trim() || undefined,
      });

      navigate('/login', {
        replace: true,
        state: { registered: true, email: form.email.trim() },
      });
    } catch (submitError) {
      setError(submitError instanceof Error ? submitError.message : 'Unable to create account.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <PageLayout className="flex items-center min-h-[calc(100vh-5rem)]">
      <div className="grid w-full grid-cols-1 gap-8 lg:grid-cols-2">
        <aside className="self-center py-4">
          <p className="mb-2 text-gold-300 text-[0.65rem] font-semibold tracking-[0.25em] uppercase">Get started</p>
          <h1 className="font-serif text-sand-50 font-medium leading-tight text-2xl md:text-3xl max-w-[14ch]">Create your account</h1>
          <p className="mt-3 max-w-lg text-base text-sand-300 leading-relaxed">
            Sign up as a guest to book hotels, or as an owner to list and manage your properties.
          </p>
        </aside>

        <section className="bg-noir-900 border border-white/[0.05] rounded-[1.25rem] p-6 md:p-8">
          <div className="max-w-[420px]">
            <div className="mb-5">
              <p className="mb-2 text-gold-300 text-[0.65rem] font-semibold tracking-[0.25em] uppercase">Create account</p>
              <h2 className="font-serif text-2xl text-sand-50 font-medium">Join Veloura</h2>
            </div>

            {error ? <div className="mb-5 text-sm py-2.5 px-4 rounded-[10px] border border-red-500/[0.15] bg-red-500/[0.05] text-red-300">{error}</div> : null}

            <form className="grid gap-4" onSubmit={handleSubmit}>
              <Input
                label="Full name"
                name="name"
                required
                value={form.name}
                onChange={(event) => setForm((current) => ({ ...current, name: event.target.value }))}
              />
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
                autoComplete="new-password"
                required
                minLength={6}
                value={form.password}
                onChange={(event) =>
                  setForm((current) => ({ ...current, password: event.target.value }))
                }
              />
              <Input
                label="Phone (optional)"
                name="phone"
                type="tel"
                value={form.phone}
                onChange={(event) => setForm((current) => ({ ...current, phone: event.target.value }))}
              />

              <label className="grid gap-1.5" htmlFor="role">
                <span className="text-sm text-sand-200 font-medium">Role</span>
                <select
                  id="role"
                  className="w-full text-sand-50 transition duration-200 py-2.5 px-4 rounded-[10px] border border-white/[0.08] bg-white/[0.03] text-[0.9rem] focus:outline-none focus:border-gold-300/40 focus:bg-white/[0.05] focus:ring-[3px] focus:ring-gold-400/[0.08]"
                  value={form.role}
                  onChange={(event) =>
                    setForm((current) => ({
                      ...current,
                      role: event.target.value as 'customer' | 'owner',
                    }))
                  }
                >
                  <option className="bg-noir-900 text-sand-50" value="customer">Customer</option>
                  <option className="bg-noir-900 text-sand-50" value="owner">Owner</option>
                </select>
              </label>

              <Button type="submit" loading={loading}>
                Create Account
              </Button>
            </form>

            <p className="mt-5 text-sm text-sand-300">
              Already registered?{' '}
              <Link className="text-gold-200 hover:text-gold-100 transition-colors duration-200" to="/login">
                Sign in
              </Link>
            </p>
          </div>
        </section>
      </div>
    </PageLayout>
  );
}
