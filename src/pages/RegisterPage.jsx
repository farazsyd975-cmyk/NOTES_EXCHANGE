import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { BookOpen } from 'lucide-react';
import { SEMESTERS } from '../data/mockData.js';
import { useApp } from '../context/AppContext.jsx';
import { Card } from '../components/ui/Card.jsx';
import { Button } from '../components/ui/Button.jsx';
import { Input, Select } from '../components/ui/Input.jsx';

export function RegisterPage() {
  const { university, courses, registerMock } = useApp();
  const navigate = useNavigate();

  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [course, setCourse] = useState(courses[0]?.id || 'CSE');
  const [semester, setSemester] = useState('4');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [error, setError] = useState('');

  const handleSubmit = (e) => {
    e.preventDefault();
    if (password.length < 6) {
      setError('Password must be at least 6 characters.');
      return;
    }
    if (password !== confirmPassword) {
      setError('Passwords do not match.');
      return;
    }
    setError('');
    registerMock({ name, email, course, semester });
    navigate('/dashboard');
  };

  return (
    <div className="container-page flex min-h-[calc(100vh-14rem)] items-center justify-center py-12">
      <div className="w-full max-w-md">
        <div className="mb-6 text-center">
          <Link to="/" className="inline-flex items-center gap-2 text-ink">
            <span className="flex h-9 w-9 items-center justify-center rounded-lg border border-accent-border bg-accent-soft text-accent">
              <BookOpen className="h-4 w-4" />
            </span>
          </Link>
          <h1 className="mt-4 text-2xl font-semibold tracking-tight text-ink">
            Create your student account
          </h1>
          <p className="mt-1.5 text-sm text-ink-secondary">
            Join fellow {university.shortName} students sharing notes across Semesters 1–8.
          </p>
        </div>

        <Card className="p-6 sm:p-7">
          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label htmlFor="reg-name" className="mb-1.5 block text-xs font-medium text-ink">
                Full Name
              </label>
              <Input
                id="reg-name"
                required
                placeholder="e.g., Aarav Kulkarni"
                value={name}
                onChange={(e) => setName(e.target.value)}
              />
            </div>

            <div>
              <label htmlFor="reg-email" className="mb-1.5 block text-xs font-medium text-ink">
                {university.shortName} Email
              </label>
              <Input
                id="reg-email"
                type="email"
                required
                placeholder={`you@${university.domain}`}
                value={email}
                onChange={(e) => setEmail(e.target.value)}
              />
            </div>

            <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
              <div className="sm:col-span-2">
                <label htmlFor="reg-course" className="mb-1.5 block text-xs font-medium text-ink">
                  Course
                </label>
                <Select
                  id="reg-course"
                  className="w-full"
                  value={course}
                  onChange={(e) => setCourse(e.target.value)}
                >
                  {courses.map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.fullName}
                    </option>
                  ))}
                </Select>
              </div>
              <div>
                <label htmlFor="reg-sem" className="mb-1.5 block text-xs font-medium text-ink">
                  Semester
                </label>
                <Select
                  id="reg-sem"
                  className="w-full"
                  value={semester}
                  onChange={(e) => setSemester(e.target.value)}
                >
                  {SEMESTERS.map((s) => (
                    <option key={s.id} value={String(s.number)}>
                      {s.shortLabel}
                    </option>
                  ))}
                </Select>
              </div>
            </div>

            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <div>
                <label htmlFor="reg-pass" className="mb-1.5 block text-xs font-medium text-ink">
                  Password
                </label>
                <Input
                  id="reg-pass"
                  type="password"
                  required
                  placeholder="Min. 6 chars"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                />
              </div>
              <div>
                <label htmlFor="reg-confirm" className="mb-1.5 block text-xs font-medium text-ink">
                  Confirm Password
                </label>
                <Input
                  id="reg-confirm"
                  type="password"
                  required
                  placeholder="Re-enter password"
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                />
              </div>
            </div>

            {error && (
              <p className="rounded-lg border border-status-danger-border bg-status-danger-bg px-3 py-2 text-xs text-status-danger">
                {error}
              </p>
            )}

            <Button type="submit" variant="primary" size="lg" className="w-full">
              Create Account
            </Button>
          </form>

          <p className="mt-4 rounded-lg border border-line bg-subtle px-3 py-2 text-[11px] leading-relaxed text-ink-muted">
            Demo mode: registration updates local frontend state only.
          </p>

          <p className="mt-5 text-center text-xs text-ink-secondary">
            Already have an account?{' '}
            <Link to="/login" className="font-medium text-accent hover:text-accent-hover">
              Sign in
            </Link>
          </p>
        </Card>
      </div>
    </div>
  );
}
