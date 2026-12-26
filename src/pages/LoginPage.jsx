import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { BookOpen, Eye, EyeOff } from 'lucide-react';
import { useApp } from '../context/AppContext.jsx';
import { Card } from '../components/ui/Card.jsx';
import { Button } from '../components/ui/Button.jsx';
import { Input } from '../components/ui/Input.jsx';

export function LoginPage() {
  const { university, loginMock, addToast } = useApp();
  const navigate = useNavigate();
  const [email, setEmail] = useState('student@lpu.in');
  const [password, setPassword] = useState('••••••••');
  const [showPassword, setShowPassword] = useState(false);

  const handleSubmit = (e) => {
    e.preventDefault();
    loginMock(email);
    navigate('/dashboard');
  };

  return (
    <div className="container-page flex min-h-[calc(100vh-14rem)] items-center justify-center py-14">
      <div className="w-full max-w-md">
        <div className="mb-6 text-center">
          <Link to="/" className="inline-flex items-center gap-2 text-ink">
            <span className="flex h-9 w-9 items-center justify-center rounded-lg border border-accent-border bg-accent-soft text-accent">
              <BookOpen className="h-4 w-4" />
            </span>
          </Link>
          <h1 className="mt-4 text-2xl font-semibold tracking-tight text-ink">
            Sign in to NotesExchange
          </h1>
          <p className="mt-1.5 text-sm text-ink-secondary">
            Access your {university.shortName} saved notes, requests, and semester dashboard.
          </p>
        </div>

        <Card className="p-6 sm:p-7">
          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label htmlFor="login-email" className="mb-1.5 block text-xs font-medium text-ink">
                {university.shortName} Email
              </label>
              <Input
                id="login-email"
                type="email"
                required
                placeholder={`you@${university.domain}`}
                value={email}
                onChange={(e) => setEmail(e.target.value)}
              />
            </div>

            <div>
              <div className="mb-1.5 flex items-center justify-between">
                <label htmlFor="login-password" className="text-xs font-medium text-ink">
                  Password
                </label>
                <button
                  type="button"
                  onClick={() =>
                    addToast('Password reset flow is disabled in frontend demo mode.', 'info')
                  }
                  className="text-xs font-medium text-accent hover:text-accent-hover"
                >
                  Forgot password?
                </button>
              </div>
              <div className="relative">
                <Input
                  id="login-password"
                  type={showPassword ? 'text' : 'password'}
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="pr-10"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((s) => !s)}
                  aria-label={showPassword ? 'Hide password' : 'Show password'}
                  className="absolute right-2.5 top-1/2 -translate-y-1/2 text-ink-muted hover:text-ink"
                >
                  {showPassword ? (
                    <EyeOff className="h-4 w-4" />
                  ) : (
                    <Eye className="h-4 w-4" />
                  )}
                </button>
              </div>
            </div>

            <label className="flex items-center gap-2 text-xs text-ink-secondary">
              <input
                type="checkbox"
                defaultChecked
                className="h-3.5 w-3.5 rounded border-line-strong text-accent focus:ring-accent"
              />
              Keep me signed in on this device
            </label>

            <Button type="submit" variant="primary" size="lg" className="w-full">
              Sign in
            </Button>
          </form>

          <p className="mt-4 rounded-lg border border-line bg-subtle px-3 py-2 text-[11px] leading-relaxed text-ink-muted">
            Demo mode: authentication is simulated locally on the frontend with no backend connection.
          </p>

          <p className="mt-5 text-center text-xs text-ink-secondary">
            New to NotesExchange?{' '}
            <Link to="/register" className="font-medium text-accent hover:text-accent-hover">
              Create an account
            </Link>
          </p>
        </Card>
      </div>
    </div>
  );
}
