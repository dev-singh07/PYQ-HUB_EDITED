// src/pages/ForgotPassword.jsx
import { useState } from 'react';
import { Link } from 'react-router-dom';
import { forgotPasswordRequest } from '../api/auth.js';
import { getErrorMessage } from '../api/client.js';
import Button from '../components/ui/Button.jsx';
import Input from '../components/ui/Input.jsx';

const ForgotPassword = () => {
  const [email,      setEmail]      = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [submitted,  setSubmitted]  = useState(false);
  const [error,      setError]      = useState('');
  const [devUrl,     setDevUrl]     = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSubmitting(true);
    try {
      const data = await forgotPasswordRequest(email);
      setSubmitted(true);
      if (data.devResetUrl) setDevUrl(data.devResetUrl);
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setSubmitting(false);
    }
  };

  if (submitted) {
    return (
      <div className="mx-auto max-w-sm pt-8 text-center">
        <div className="card p-6 sm:p-8">
          <div className="mx-auto mb-4 grid h-12 w-12 place-items-center rounded-2xl bg-[#FEF9C3] text-2xl">
            ✉️
          </div>
          <h1 className="text-xl font-extrabold text-[#111113]">Check your email</h1>
          <p className="mt-2 text-sm text-stone-500">
            If an account exists for <strong className="text-[#18181B]">{email}</strong>, we've sent a password reset link.
          </p>
          {devUrl && (
            <div className="mt-4 rounded-xl border border-amber-200 bg-amber-50 p-3 text-left">
              <p className="mb-1 text-xs font-semibold text-amber-800">Dev mode — reset link:</p>
              <a href={devUrl} className="break-all text-xs text-[#18181B] underline">{devUrl}</a>
            </div>
          )}
          <Link to="/login" className="mt-5 inline-block text-sm font-bold text-[#111113] underline decoration-[#FACC15] decoration-2 underline-offset-4">
            Back to login
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-sm pt-8">
      <div className="mb-6 text-center">
        <div className="mx-auto mb-3 grid h-12 w-12 place-items-center rounded-2xl bg-[#09090B] text-lg font-bold text-[#FACC15]">
          🔑
        </div>
        <h1 className="text-2xl font-extrabold text-[#111113]">Forgot password</h1>
        <p className="mt-1 text-sm text-stone-500">Enter your email to receive a reset link.</p>
      </div>

      <div className="card space-y-4 p-5 sm:p-6">
        <form onSubmit={handleSubmit} className="space-y-4">
          <Input
            label="Email"
            type="email"
            autoComplete="email"
            placeholder="you@college.edu"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
          />
          {error && (
            <div className="rounded-xl border border-red-200 bg-red-50 px-3.5 py-2.5 text-sm text-red-700">{error}</div>
          )}
          <Button type="submit" fullWidth size="lg" loading={submitting}>
            Send reset link
          </Button>
        </form>
      </div>

      <p className="mt-4 text-center text-sm text-stone-500">
        Remember it?{' '}
        <Link to="/login" className="font-bold text-[#111113] hover:underline">Log in</Link>
      </p>
    </div>
  );
};

export default ForgotPassword;
