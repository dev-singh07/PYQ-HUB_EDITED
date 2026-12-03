// src/pages/Signup.jsx
import { useState } from 'react';
import { Link, Navigate, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.jsx';
import { getErrorMessage } from '../api/client.js';
import Button from '../components/ui/Button.jsx';
import Input from '../components/ui/Input.jsx';
import GoogleProfileStep, { BRANCHES, SEMESTERS } from '../components/GoogleProfileStep.jsx';

const Signup = () => {
  const { signup, googlePopup, googleLogin, user, loading: bootstrapping } = useAuth();
  const navigate = useNavigate();

  const [form, setForm]           = useState({ name: '', email: '', password: '', branch: 'CSE', semester: 1 });
  const [error, setError]         = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [googleBusy, setGoogleBusy] = useState(false);
  const [pendingGoogle, setPendingGoogle] = useState(null);

  if (!bootstrapping && user) return <Navigate to="/" replace />;

  const set = (key) => (e) => setForm((f) => ({ ...f, [key]: e.target.value }));

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSubmitting(true);
    try {
      await signup({ ...form, semester: Number(form.semester) });
      navigate('/', { replace: true });
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setSubmitting(false);
    }
  };

  const handleGoogle = async () => {
    setError('');
    setGoogleBusy(true);
    try {
      const { idToken, googleUser } = await googlePopup();
      const data = await googleLogin(idToken);
      if (data?.code === 'PROFILE_INCOMPLETE') {
        setPendingGoogle({ idToken, googleUser });
      } else if (data?.success) {
        navigate('/', { replace: true });
      }
    } catch (err) {
      if (err?.code !== 'auth/popup-closed-by-user' && err?.code !== 'auth/cancelled-popup-request') {
        setError(getErrorMessage(err));
      }
    } finally {
      setGoogleBusy(false);
    }
  };

  const handleGoogleProfileComplete = async ({ branch, semester }) => {
    const data = await googleLogin(pendingGoogle.idToken, { branch, semester });
    if (data?.success) {
      navigate('/', { replace: true });
    } else {
      throw new Error(data?.message || 'Failed to complete profile');
    }
  };

  return (
    <>
      {pendingGoogle && (
        <GoogleProfileStep
          googleUser={pendingGoogle.googleUser}
          onComplete={handleGoogleProfileComplete}
          onCancel={() => setPendingGoogle(null)}
        />
      )}

      <div className="mx-auto max-w-4xl pt-4 sm:pt-6">
        <div className="grid overflow-hidden rounded-3xl border border-[#E7E4DC] bg-[#FFFDF8] shadow-xl md:grid-cols-12">
          {/* Left dark branding panel */}
          <div className="relative hidden flex-col justify-between bg-[#09090B] p-8 text-white md:col-span-5 md:flex">
            <div className="pointer-events-none absolute -bottom-16 -right-16 h-56 w-56 rounded-full bg-[#FACC15]/15 blur-3xl" />
            <div className="relative">
              <div className="inline-flex items-center gap-2.5">
                <span className="grid h-10 w-10 place-items-center rounded-xl bg-[#FACC15] text-lg font-black text-[#09090B]">
                  P
                </span>
                <span className="text-lg font-extrabold tracking-tight">PYQHub</span>
              </div>
              <p className="mt-3 text-xs font-semibold uppercase tracking-wider text-[#FACC15]">
                Learn · Prepare · Excel
              </p>
            </div>

            <div className="relative space-y-4">
              <blockquote className="text-lg font-bold leading-snug text-zinc-100">
                “Join thousands of students preparing smarter.”
              </blockquote>
              <p className="text-xs leading-relaxed text-zinc-400">
                Save papers to your personal library, upload study material, and get instant access to your semester curriculum.
              </p>
            </div>
          </div>

          {/* Right form panel */}
          <div className="p-6 sm:p-8 md:col-span-7">
            <div className="mb-6 flex items-center justify-between">
              <div>
                <h1 className="text-2xl font-extrabold tracking-tight text-[#111113]">Create your account</h1>
                <p className="mt-1 text-sm text-stone-500">Join your college's resource hub</p>
              </div>
              <div className="grid h-10 w-10 place-items-center rounded-xl bg-[#09090B] text-base font-black text-[#FACC15] md:hidden">
                P
              </div>
            </div>

            {/* Google button */}
            <button
              type="button"
              onClick={handleGoogle}
              disabled={googleBusy || submitting}
              className="flex min-h-[44px] w-full items-center justify-center gap-3 rounded-xl border border-[#E7E4DC] bg-white py-2.5 text-sm font-semibold text-[#111113] transition hover:border-[#18181B] hover:bg-[#F5F3EE] disabled:opacity-60"
            >
              {googleBusy ? (
                <svg className="h-4 w-4 animate-spin text-stone-400" viewBox="0 0 24 24" fill="none">
                  <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                  <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v8H4z" />
                </svg>
              ) : (
                <svg className="h-5 w-5" viewBox="0 0 24 24">
                  <path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"/>
                  <path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"/>
                  <path fill="#FBBC05" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l3.66-2.84z"/>
                  <path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"/>
                </svg>
              )}
              Continue with Google
            </button>

            {/* Divider */}
            <div className="my-5 flex items-center gap-3">
              <div className="h-px flex-1 bg-[#E7E4DC]" />
              <span className="text-xs font-medium text-stone-400">or sign up with email</span>
              <div className="h-px flex-1 bg-[#E7E4DC]" />
            </div>

            {/* Form */}
            <form onSubmit={handleSubmit} className="space-y-4">
              <Input
                label="Full name"
                placeholder="Aarav Sharma"
                value={form.name}
                onChange={set('name')}
                required
                minLength={2}
              />
              <Input
                label="College email"
                type="email"
                autoComplete="email"
                placeholder="you@college.edu"
                value={form.email}
                onChange={set('email')}
                required
              />
              <Input
                label="Password"
                type="password"
                autoComplete="new-password"
                placeholder="At least 6 characters"
                value={form.password}
                onChange={set('password')}
                required
                minLength={6}
              />

              <div className="grid grid-cols-2 gap-3">
                <Input label="Branch" as="select" value={form.branch} onChange={set('branch')}>
                  {BRANCHES.map((b) => <option key={b} value={b}>{b}</option>)}
                </Input>
                <Input label="Semester" as="select" value={form.semester} onChange={set('semester')}>
                  {SEMESTERS.map((s) => <option key={s} value={s}>Semester {s}</option>)}
                </Input>
              </div>

              {error && (
                <div className="rounded-xl border border-red-200 bg-red-50 px-3.5 py-2.5 text-sm font-medium text-red-700">
                  {error}
                </div>
              )}

              <Button type="submit" fullWidth size="lg" loading={submitting} disabled={googleBusy}>
                Create account →
              </Button>
            </form>

            <p className="mt-5 text-center text-sm text-stone-500">
              Already have an account?{' '}
              <Link to="/login" className="font-bold text-[#111113] underline decoration-[#FACC15] decoration-2 underline-offset-4 hover:text-[#09090B]">
                Log in
              </Link>
            </p>
          </div>
        </div>
      </div>
    </>
  );
};

export default Signup;
