import { useEffect, useState } from 'react';
import type { ChangeEvent, FormEvent } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Eye, EyeOff, Info } from 'lucide-react';
import AuthShell from '../components/AuthShell';
import { Alert, Button, Field, Input } from '../components/ui';
import { ApiError } from '../lib/api';
import { useAuth } from '../lib/auth';

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

export default function Register() {
  const { register, isAuthenticated } = useAuth();
  const navigate = useNavigate();

  const [form, setForm] = useState({
    first_name: '',
    last_name: '',
    email: '',
    passport_number: '',
    phone_number: '',
    password: '',
    confirm_password: '',
  });
  const [showPassword, setShowPassword] = useState(false);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [formError, setFormError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (isAuthenticated) navigate('/dashboard', { replace: true });
  }, [isAuthenticated, navigate]);

  const update = (key: keyof typeof form) => (event: ChangeEvent<HTMLInputElement>) => {
    setForm((prev) => ({ ...prev, [key]: event.target.value }));
  };

  const validate = () => {
    const next: Record<string, string> = {};
    if (!form.first_name.trim()) next.first_name = 'First name is required.';
    if (!form.last_name.trim()) next.last_name = 'Last name is required.';
    if (!form.email.trim()) next.email = 'Email is required.';
    else if (!EMAIL_RE.test(form.email.trim())) next.email = 'Enter a valid email address.';
    if (!form.passport_number.trim()) next.passport_number = 'Passport number is required.';
    if (form.phone_number.trim() && form.phone_number.replace(/[^0-9]/g, '').length < 7) {
      next.phone_number = 'Enter a valid phone number (at least 7 digits).';
    }
    if (!form.password) next.password = 'Password is required.';
    else if (form.password.length < 8) next.password = 'Use at least 8 characters.';
    if (!form.confirm_password) next.confirm_password = 'Please repeat the password.';
    else if (form.confirm_password !== form.password) next.confirm_password = 'Passwords do not match.';
    setErrors(next);
    return Object.keys(next).length === 0;
  };

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setFormError(null);
    if (!validate()) return;
    setSubmitting(true);
    try {
      await register({
        first_name: form.first_name.trim(),
        last_name: form.last_name.trim(),
        email: form.email.trim().toLowerCase(),
        passport_number: form.passport_number.trim(),
        phone_number: form.phone_number.trim() ? form.phone_number.trim() : null,
        password: form.password,
      });
      navigate('/dashboard', { replace: true });
    } catch (err) {
      if (err instanceof ApiError) {
        setErrors(err.fields);
        setFormError(err.message || 'Registration failed.');
      } else {
        setFormError('Unexpected error. Please try again.');
      }
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <AuthShell
      title="Create your traveler account"
      subtitle="One account for every departure you book, plus the receipts and statuses that go with them."
      footer={
        <p>
          Already registered?{' '}
          <Link to="/login" className="font-semibold text-brand-700 underline underline-offset-2">
            Sign in
          </Link>
        </p>
      }
    >
      <div className="mb-6 flex gap-3 rounded-xl border border-brand-200 bg-brand-50 px-4 py-3 text-[13px] leading-relaxed text-brand-900">
        <Info className="mt-0.5 size-4 shrink-0 text-brand-600" aria-hidden="true" />
        <p>
          <span className="font-semibold">Activating a legacy profile?</span> Accounts imported before passwords
          existed have no password on file. Enter the same email and passport number already stored in the
          database and choose a new password to activate the account. No email verification step is involved.
        </p>
      </div>

      <form onSubmit={handleSubmit} noValidate className="space-y-4">
        {formError && (
          <Alert tone="error" title="Registration could not be completed">
            {formError}
          </Alert>
        )}

        <div className="grid gap-4 sm:grid-cols-2">
          <Field label="First name" htmlFor="first_name" error={errors.first_name} required>
            <Input
              id="first_name"
              name="first_name"
              autoComplete="given-name"
              value={form.first_name}
              onChange={update('first_name')}
              aria-invalid={Boolean(errors.first_name)}
              required
            />
          </Field>
          <Field label="Last name" htmlFor="last_name" error={errors.last_name} required>
            <Input
              id="last_name"
              name="last_name"
              autoComplete="family-name"
              value={form.last_name}
              onChange={update('last_name')}
              aria-invalid={Boolean(errors.last_name)}
              required
            />
          </Field>
        </div>

        <Field label="Email" htmlFor="email" error={errors.email} required>
          <Input
            id="email"
            name="email"
            type="email"
            autoComplete="email"
            placeholder="you@example.com"
            value={form.email}
            onChange={update('email')}
            aria-invalid={Boolean(errors.email)}
            required
          />
        </Field>

        <div className="grid gap-4 sm:grid-cols-2">
          <Field
            label="Passport number"
            htmlFor="passport_number"
            error={errors.passport_number}
            hint="As printed on your passport."
            required
          >
            <Input
              id="passport_number"
              name="passport_number"
              value={form.passport_number}
              onChange={update('passport_number')}
              aria-invalid={Boolean(errors.passport_number)}
              required
            />
          </Field>
          <Field label="Phone number" htmlFor="phone_number" error={errors.phone_number} hint="Optional.">
            <Input
              id="phone_number"
              name="phone_number"
              type="tel"
              autoComplete="tel"
              placeholder="+1 555 0134"
              value={form.phone_number}
              onChange={update('phone_number')}
              aria-invalid={Boolean(errors.phone_number)}
            />
          </Field>
        </div>

        <Field label="Password" htmlFor="password" error={errors.password} required>
          <div className="relative">
            <Input
              id="password"
              name="password"
              type={showPassword ? 'text' : 'password'}
              autoComplete="new-password"
              placeholder="At least 8 characters"
              className="pr-11"
              value={form.password}
              onChange={update('password')}
              aria-invalid={Boolean(errors.password)}
              required
            />
            <button
              type="button"
              onClick={() => setShowPassword((value) => !value)}
              aria-label={showPassword ? 'Hide password' : 'Show password'}
              className="absolute right-1 top-1 grid size-9 place-items-center rounded-lg text-ink/45 transition-colors hover:bg-ink/5 hover:text-ink focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-500"
            >
              {showPassword ? <EyeOff className="size-4" aria-hidden="true" /> : <Eye className="size-4" aria-hidden="true" />}
            </button>
          </div>
        </Field>

        <Field label="Confirm password" htmlFor="confirm_password" error={errors.confirm_password} required>
          <Input
            id="confirm_password"
            name="confirm_password"
            type={showPassword ? 'text' : 'password'}
            autoComplete="new-password"
            value={form.confirm_password}
            onChange={update('confirm_password')}
            aria-invalid={Boolean(errors.confirm_password)}
            required
          />
        </Field>

        <Button type="submit" fullWidth size="lg" loading={submitting}>
          {submitting ? 'Creating account…' : 'Create account'}
        </Button>
      </form>
    </AuthShell>
  );
}