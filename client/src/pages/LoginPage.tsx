import { useState, type FormEvent } from 'react';
import { Link, useNavigate } from 'react-router';
import { useAuth } from '../hooks/state.ts';
import { ApiError } from '../api/client.ts';
import { Button } from '../components/ui/Button.tsx';
import { FormField } from '../components/ui/FormField.tsx';
import { useToast } from '../components/ui/Toast.tsx';

export function LoginPage() {
  const auth = useAuth();
  const navigate = useNavigate();
  const toast = useToast();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [remember, setRemember] = useState(true);
  const [errors, setErrors] = useState<{ email?: string; password?: string; form?: string }>({});

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    const next: typeof errors = {};
    if (!email.trim()) next.email = 'Email is required';
    if (!password) next.password = 'Password is required';
    setErrors(next);
    if (Object.keys(next).length > 0) return;

    try {
      await auth.login(email.trim(), password);
      toast.push('Welcome back');
      navigate('/account');
    } catch (err) {
      if (err instanceof ApiError && err.status === 401) {
        setErrors({ form: 'Invalid email or password.' });
      } else {
        setErrors({ form: err instanceof Error ? err.message : 'Unable to sign in.' });
      }
    }
  }

  return (
    <div className="auth-shell">
      <div className="auth-card">
        <h1 className="auth-title">Sign in</h1>
        <p style={{ color: 'var(--muted)', marginTop: 0 }}>
          New here?{' '}
          <Link to="/register" style={{ textDecoration: 'underline' }}>
            Create an account
          </Link>
        </p>

        <form onSubmit={handleSubmit} noValidate>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
            <FormField
              label="Email"
              id="login-email"
              type="email"
              autoComplete="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              error={errors.email}
            />
            <FormField
              label="Password"
              id="login-password"
              type="password"
              autoComplete="current-password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              error={errors.password}
            />
            <label style={{ display: 'flex', gap: '0.5rem', alignItems: 'center', fontSize: '0.9rem', color: 'var(--muted)' }}>
              <input
                type="checkbox"
                checked={remember}
                onChange={(e) => setRemember(e.target.checked)}
              />
              Remember me
            </label>
            {errors.form ? (
              <p className="form-error" role="alert">{errors.form}</p>
            ) : null}
            <Button type="submit" block disabled={auth.loading}>
              {auth.loading ? 'Signing in…' : 'Sign in'}
            </Button>
          </div>
        </form>
      </div>
    </div>
  );
}