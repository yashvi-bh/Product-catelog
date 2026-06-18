'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import axios from 'axios';
import { showToast } from '@/lib/toast';

export default function ForgotPassword() {
  const [email, setEmail] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [isSuccess, setIsSuccess] = useState(false);
  const router = useRouter();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email) {
      showToast.error('Please enter your email address');
      return;
    }

    try {
      setIsLoading(true);
      await axios.post('/api/auth/forgot-password', { email });
      setIsSuccess(true);
      showToast.success('Password reset link sent to your email');
    } catch (error: any) {
      showToast.error(error.response?.data?.error || 'Failed to send reset link');
    } finally {
      setIsLoading(false);
    }
  };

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
            Password Recovery
          </p>
        </div>

        {isSuccess ? (
          <div className="text-center">
            <div className="mb-6 inline-flex items-center justify-center w-16 h-16 rounded-full bg-green-100 text-green-500">
              <svg className="w-8 h-8" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M5 13l4 4L19 7" />
              </svg>
            </div>
            <h2 className="text-lg font-bold text-darkbrown mb-2 font-serif">Check your email</h2>
            <p className="text-sm text-darkbrown/70 mb-6">
              We've sent a password reset link to <span className="font-semibold">{email}</span>. The link will expire in 1 hour.
            </p>
            <button
              onClick={() => router.push('/admin/login')}
              className="text-rosegold hover:text-rosegold/80 font-bold text-xs uppercase tracking-wider transition-colors"
            >
              Return to Login
            </button>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="space-y-5">
            <p className="text-sm text-darkbrown/70 text-center mb-6">
              Enter the email address associated with your account and we'll send you a link to reset your password.
            </p>
            
            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-darkbrown/80 mb-2 font-sans">
                Email Address
              </label>
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="e.g. admin@example.com"
                required
                className="w-full px-4 py-2.5 bg-cream/30 border border-beige rounded-xl text-sm text-darkbrown placeholder-darkbrown/40 focus:outline-none focus:border-rosegold focus:ring-1 focus:ring-rosegold transition-all duration-300"
              />
            </div>

            <button
              type="submit"
              disabled={isLoading}
              className="w-full py-3 bg-gradient-to-r from-rosegold to-rosegold/80 hover:from-rosegold/90 hover:to-rosegold text-white rounded-xl text-xs font-bold uppercase tracking-wider shadow-sm transition-all duration-300 disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer"
            >
              {isLoading ? 'Sending Link...' : 'Send Reset Link'}
            </button>

            <div className="text-center mt-6">
              <button
                type="button"
                onClick={() => router.push('/admin/login')}
                className="text-darkbrown/60 hover:text-darkbrown font-bold text-xs uppercase tracking-wider transition-colors"
              >
                Back to Login
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
}
