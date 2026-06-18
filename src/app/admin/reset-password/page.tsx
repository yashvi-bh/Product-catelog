'use client';

import { useState, Suspense } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import axios from 'axios';
import { showToast } from '@/lib/toast';

function ResetPasswordForm() {
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const router = useRouter();
  const searchParams = useSearchParams();
  const token = searchParams.get('token');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!token) {
      showToast.error('Invalid or missing reset token');
      return;
    }

    if (password.length < 8) {
      showToast.error('Password must be at least 8 characters long');
      return;
    }

    if (password !== confirmPassword) {
      showToast.error('Passwords do not match');
      return;
    }

    try {
      setIsLoading(true);
      await axios.post('/api/auth/reset-password', { token, newPassword: password });
      showToast.success('Password successfully reset! You can now log in.');
      router.push('/admin/login');
    } catch (error: any) {
      showToast.error(error.response?.data?.error || 'Failed to reset password');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-5">
      <div>
        <label className="block text-xs font-bold uppercase tracking-wider text-darkbrown/80 mb-2 font-sans">
          New Password
        </label>
        <input
          type="password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          placeholder="••••••••"
          required
          className="w-full px-4 py-2.5 bg-cream/30 border border-beige rounded-xl text-sm text-darkbrown placeholder-darkbrown/40 focus:outline-none focus:border-rosegold focus:ring-1 focus:ring-rosegold transition-all duration-300"
        />
      </div>

      <div>
        <label className="block text-xs font-bold uppercase tracking-wider text-darkbrown/80 mb-2 font-sans">
          Confirm Password
        </label>
        <input
          type="password"
          value={confirmPassword}
          onChange={(e) => setConfirmPassword(e.target.value)}
          placeholder="••••••••"
          required
          className="w-full px-4 py-2.5 bg-cream/30 border border-beige rounded-xl text-sm text-darkbrown placeholder-darkbrown/40 focus:outline-none focus:border-rosegold focus:ring-1 focus:ring-rosegold transition-all duration-300"
        />
      </div>

      <button
        type="submit"
        disabled={isLoading || !token}
        className="w-full py-3 bg-gradient-to-r from-rosegold to-rosegold/80 hover:from-rosegold/90 hover:to-rosegold text-white rounded-xl text-xs font-bold uppercase tracking-wider shadow-sm transition-all duration-300 disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer"
      >
        {isLoading ? 'Resetting...' : 'Reset Password'}
      </button>

      {!token && (
        <p className="mt-4 text-xs text-red-500 text-center font-medium">
          Missing reset token. Please use the link sent to your email.
        </p>
      )}
    </form>
  );
}

export default function ResetPassword() {
  return (
    <div className="min-h-screen flex items-center justify-center bg-cream px-4 py-12 relative overflow-hidden">
      {/* Decorative ambient gold blurs */}
      <div className="absolute top-1/4 left-1/4 w-96 h-96 bg-rosegold/10 rounded-full blur-[120px] pointer-events-none"></div>
      <div className="absolute bottom-1/4 right-1/4 w-96 h-96 bg-beige/30 rounded-full blur-[120px] pointer-events-none"></div>

      <div className="bg-white/70 backdrop-blur-md border border-beige p-8 rounded-2xl w-full max-w-md shadow-sm relative z-10">
        <div className="text-center mb-8">
          <h1 className="text-3xl font-medium tracking-wide text-darkbrown font-serif mb-1.5">
            AuraCatalog
          </h1>
          <p className="text-xs text-rosegold tracking-widest uppercase font-mono font-bold">
            Create New Password
          </p>
        </div>

        <Suspense fallback={<div className="text-center py-4 text-sm text-darkbrown/60">Loading...</div>}>
          <ResetPasswordForm />
        </Suspense>
      </div>
    </div>
  );
}
