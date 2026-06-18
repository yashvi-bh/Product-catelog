'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/hooks/useAuth';
import { showToast } from '@/lib/toast';
import { validators } from '@/lib/validators';
import { GoogleOAuthProvider, GoogleLogin } from '@react-oauth/google';
import axios from 'axios';

export default function AdminLogin() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [errors, setErrors] = useState<{ email?: string; password?: string }>({});
  const [touched, setTouched] = useState<Set<string>>(new Set());
  const [isLoading, setIsLoading] = useState(false);

  const router = useRouter();
  const { login } = useAuth();

  const validateForm = (): boolean => {
    const newErrors: { email?: string; password?: string } = {};

    const emailVal = validators.email(email);
    if (!emailVal.isValid) newErrors.email = emailVal.error;

    const passVal = validators.password(password);
    if (!passVal.isValid) newErrors.password = passVal.error;

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleFieldChange = (name: 'email' | 'password', value: string) => {
    if (name === 'email') {
      setEmail(value);
      const emailVal = validators.email(value);
      setErrors((prev) => ({ ...prev, email: emailVal.isValid ? undefined : emailVal.error }));
    } else {
      setPassword(value);
      const passVal = validators.password(value);
      setErrors((prev) => ({ ...prev, password: passVal.isValid ? undefined : passVal.error }));
    }

    setTouched((prev) => {
      const copy = new Set(prev);
      copy.add(name);
      return copy;
    });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setTouched(new Set(['email', 'password']));

    let loadId: string | undefined;

    try {
      if (!validateForm()) {
        showToast.error('Please fix the validation errors');
        return;
      }

      setIsLoading(true);
      loadId = showToast.loading('Verifying secure connection...');

      await login(email, password);

      showToast.dismiss(loadId);
      showToast.success('Authentication successful! Welcome to the panel.');
      setTimeout(() => {
        router.push('/admin');
      }, 800);
    } catch (err: any) {
      if (loadId) showToast.dismiss(loadId);
      console.error('Login submit error:', err);
      showToast.error(err.message || 'Authentication failed. Please verify credentials.');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-cream px-4 py-12 relative overflow-hidden">
      {/* Decorative ambient gold blurs */}
      <div className="absolute top-1/4 left-1/4 w-96 h-96 bg-rosegold/10 rounded-full blur-[120px] pointer-events-none"></div>
      <div className="absolute bottom-1/4 right-1/4 w-96 h-96 bg-beige/30 rounded-full blur-[120px] pointer-events-none"></div>

      <div className="bg-white/70 backdrop-blur-md border border-beige p-8 rounded-2xl w-full max-w-md shadow-sm">
        <div className="text-center mb-8">
          <h1 className="text-3xl font-medium tracking-wide text-darkbrown font-serif mb-1.5">
            AuraCatalog
          </h1>
          <p className="text-xs text-rosegold tracking-widest uppercase font-mono font-bold">
            Administrative Login
          </p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-5">
          <div>
            <label className="block text-xs font-bold uppercase tracking-wider text-darkbrown/80 mb-2 font-sans">
              Email Address
            </label>
            <input
              type="email"
              value={email}
              onChange={(e) => handleFieldChange('email', e.target.value)}
              placeholder="e.g. admin@example.com"
              className={`w-full px-4 py-2.5 bg-cream/30 border rounded-xl text-sm text-darkbrown placeholder-darkbrown/40 focus:outline-none focus:border-rosegold focus:ring-1 focus:ring-rosegold transition-all duration-300 ${
                errors.email && touched.has('email') ? 'border-red-400' : 'border-beige'
              }`}
            />
            {errors.email && touched.has('email') && (
              <p className="mt-1.5 text-xs text-red-500 font-medium">❌ {errors.email}</p>
            )}
          </div>

          <div>
            <label className="block text-xs font-bold uppercase tracking-wider text-darkbrown/80 mb-2 font-sans">
              Security Password
            </label>
            <input
              type="password"
              value={password}
              onChange={(e) => handleFieldChange('password', e.target.value)}
              placeholder="••••••••"
              className={`w-full px-4 py-2.5 bg-cream/30 border rounded-xl text-sm text-darkbrown placeholder-darkbrown/40 focus:outline-none focus:border-rosegold focus:ring-1 focus:ring-rosegold transition-all duration-300 ${
                errors.password && touched.has('password') ? 'border-red-400' : 'border-beige'
              }`}
            />
            {errors.password && touched.has('password') && (
              <p className="mt-1.5 text-xs text-red-500 font-medium">❌ {errors.password}</p>
            )}
          </div>

            <div className="flex items-center justify-between mt-2 mb-4">
              <div className="text-xs text-darkbrown/80 flex items-center gap-2">
                <input type="checkbox" id="remember" className="rounded border-beige text-rosegold focus:ring-rosegold" />
                <label htmlFor="remember">Remember me</label>
              </div>
              <button
                type="button"
                onClick={() => router.push('/admin/forgot-password')}
                className="text-xs text-rosegold hover:text-rosegold/80 font-semibold"
              >
                Forgot Password?
              </button>
            </div>

            <button
              type="submit"
              disabled={isLoading}
              className="w-full py-3 bg-gradient-to-r from-rosegold to-rosegold/80 hover:from-rosegold/90 hover:to-rosegold text-white rounded-xl text-xs font-bold uppercase tracking-wider shadow-sm transition-all duration-300 disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer mt-2"
            >
              {isLoading ? 'Verifying Credentials...' : 'Sign In'}
            </button>
          </form>

          <div className="mt-6 flex items-center justify-center space-x-4">
            <div className="h-px bg-beige flex-1"></div>
            <span className="text-xs text-darkbrown/50 font-medium uppercase">Or continue with</span>
            <div className="h-px bg-beige flex-1"></div>
          </div>

          <div className="mt-6 flex justify-center">
            <GoogleOAuthProvider clientId={process.env.NEXT_PUBLIC_GOOGLE_CLIENT_ID || '1234567890-abcdef.apps.googleusercontent.com'}>
              <GoogleLogin
                onSuccess={async (credentialResponse) => {
                  try {
                    setIsLoading(true);
                    const loadId = showToast.loading('Verifying Google credentials...');
                    const res = await axios.post('/api/auth/google', { credential: credentialResponse.credential });
                    
                    showToast.dismiss(loadId);
                    showToast.success('Google Authentication successful!');
                    setTimeout(() => router.push('/admin'), 800);
                  } catch (err: any) {
                    showToast.error(err.response?.data?.error || 'Google Login Failed');
                    setIsLoading(false);
                  }
                }}
                onError={() => {
                  showToast.error('Google Login Failed');
                }}
                useOneTap
              />
            </GoogleOAuthProvider>
          </div>

        <div className="mt-8 pt-6 border-t border-beige text-center">
          <p className="text-[10px] text-darkbrown/50 uppercase tracking-widest font-mono font-bold">
            Demo Credentials
          </p>
          <div className="mt-2.5 text-xs text-darkbrown/75 bg-cream/50 border border-beige/60 p-3 rounded-xl inline-block font-mono">
            <div>Email: admin@example.com</div>
            <div className="mt-0.5">Password: ChangeMe123!</div>
          </div>
        </div>
      </div>
    </div>
  );
}
