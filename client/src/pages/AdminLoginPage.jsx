import React, { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ArrowLeft, LockKeyhole, ShieldCheck } from 'lucide-react';
import { GoldFloralDivider, LotusLogo } from '../components/Ornaments.jsx';
import { useAdmin } from '../context/AdminContext.jsx';

export function AdminLoginPage() {
  const { admin, login } = useAdmin();
  const navigate = useNavigate();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (admin) {
      navigate('/admin', { replace: true });
    }
  }, [admin, navigate]);

  async function handleSubmit(e) {
    e.preventDefault();
    setError('');
    setSubmitting(true);
    try {
      await login(email, password);
      navigate('/admin', { replace: true });
    } catch (err) {
      setError(err.message || 'Invalid credentials.');
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="heritage-floral-bg flex min-h-screen flex-col items-center justify-center bg-[#FFF8EF] px-4 py-12">
      <div className="w-full max-w-md rounded-2xl border border-[#E7D8C7] bg-[#FFFDF8] p-7 shadow-boutique sm:p-9">
        <div className="text-center">
          <LotusLogo variant="header" className="mx-auto h-12 w-12" />
          <p className="mt-3 text-[11px] font-medium uppercase tracking-[0.26em] text-[#A66A27]">
            Aarna Silks Boutique
          </p>
          <h1 className="mt-1 font-serif text-3xl font-semibold text-[#26180F]">
            Admin Portal
          </h1>
          <p className="mt-1.5 text-xs text-[#6E5644]">
            Sign in to manage sarees, categories, stock, and verified prepaid orders
          </p>
          <GoldFloralDivider className="mt-3" />
        </div>

        {error && (
          <div className="mt-5 rounded-lg border border-[#72001F]/30 bg-[#72001F]/10 px-4 py-3 text-xs font-medium text-[#72001F]">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="mt-6 space-y-4">
          <div>
            <label className="mb-1.5 block text-xs font-medium uppercase tracking-wider text-[#6E5644]">
              Admin Email
            </label>
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="admin@aarnasilks.com"
              className="w-full rounded-lg border border-[#E7D8C7] bg-[#FFF8EF] px-4 py-2.5 text-sm text-[#26180F] focus:border-[#A66A27] focus:outline-none"
            />
          </div>

          <div>
            <label className="mb-1.5 block text-xs font-medium uppercase tracking-wider text-[#6E5644]">
              Password
            </label>
            <input
              type="password"
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="••••••••••••"
              className="w-full rounded-lg border border-[#E7D8C7] bg-[#FFF8EF] px-4 py-2.5 text-sm text-[#26180F] focus:border-[#A66A27] focus:outline-none"
            />
          </div>

          <button
            type="submit"
            disabled={submitting}
            className="inline-flex w-full items-center justify-center gap-2 rounded-lg bg-[#72001F] px-6 py-3.5 text-xs font-semibold uppercase tracking-[0.18em] text-[#FFF8EF] transition-colors hover:bg-[#570017] disabled:opacity-60"
          >
            <LockKeyhole className="h-4 w-4 text-[#E9D3B0]" />
            <span>{submitting ? 'Authenticating...' : 'Sign In to Dashboard'}</span>
          </button>
        </form>

        <div className="mt-6 flex items-center justify-between border-t border-[#E7D8C7] pt-5 text-xs text-[#6E5644]">
          <Link
            to="/"
            className="inline-flex items-center gap-1.5 font-medium text-[#72001F] hover:underline"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            <span>Return to Boutique</span>
          </Link>
          <span className="inline-flex items-center gap-1 text-[#A66A27]">
            <ShieldCheck className="h-3.5 w-3.5" />
            <span>HttpOnly Session</span>
          </span>
        </div>
      </div>
    </div>
  );
}
