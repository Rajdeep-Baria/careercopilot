import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { GoogleLogin } from '@react-oauth/google';
import { AuthLayout } from '../layouts/AuthLayout';
import { useAuth } from '../context/AuthContext';
import { Button } from '../components/ui/Button';
import { Eye, EyeOff } from 'lucide-react';

export function SignIn() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');

  const { login, googleLogin } = useAuth();
  const navigate = useNavigate();

  const googleClientId = import.meta.env.VITE_GOOGLE_CLIENT_ID || '';
  const isPlaceholderId = !googleClientId || googleClientId.includes('your_google_client_id');

  const handleGoogleSuccess = async (credentialResponse) => {
    if (!credentialResponse?.credential) {
      setErrorMsg('No Google credential returned');
      return;
    }
    setLoading(true);
    setErrorMsg('');
    try {
      await googleLogin(credentialResponse.credential);
      navigate('/dashboard');
    } catch (err) {
      setErrorMsg(err.message || 'Google sign-in failed');
    } finally {
      setLoading(false);
    }
  };

  const handleGoogleError = () => {
    setErrorMsg('Google sign-in was cancelled or encountered an error');
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setErrorMsg('');

    if (!email || !password) {
      setErrorMsg('Please enter both email and password');
      return;
    }

    setLoading(true);
    try {
      const res = await login(email, password);
      if (res?.requireOtp) {
        navigate(`/verify-email?email=${encodeURIComponent(email.toLowerCase())}`, {
          state: { email: email.toLowerCase() }
        });
      } else {
        navigate('/dashboard');
      }
    } catch (err) {
      setErrorMsg(err.message || 'Failed to sign in');
    } finally {
      setLoading(false);
    }
  };

  return (
    <AuthLayout>
      {/* Card Header */}
      <div className="flex flex-col space-y-1.5 mb-8">
        <h2 className="font-headline-md text-headline-md text-text-primary font-bold tracking-tight">
          Welcome back
        </h2>
        <p className="font-body-base text-body-base text-text-secondary">
          Sign in to continue your job search.
        </p>
      </div>

      {/* Error Alert */}
      {errorMsg && (
        <div className="mb-6 p-3 rounded-xl bg-red-50 border border-red-200 text-red-700 text-sm flex items-center space-x-2">
          <span className="font-bold text-base leading-none">!</span>
          <span>{errorMsg}</span>
        </div>
      )}

      {/* Google Social Sign-In */}
      <div className="relative w-full overflow-hidden rounded-full group">
        <button
          type="button"
          disabled={loading}
          onClick={() => {
            if (isPlaceholderId) {
              setErrorMsg('Google Client ID is not configured. Please add your Google Client ID to client/.env and server/.env to enable Google Sign-In.');
            }
          }}
          className="w-full h-11 px-4 rounded-full bg-surface-light group-hover:bg-surface-container-low border border-border-subtle flex items-center justify-center space-x-3 shadow-sm active:scale-[0.99] transition-all cursor-pointer"
        >
          <svg className="w-5 h-5 flex-shrink-0" viewBox="0 0 24 24">
            <path d="M23.745 12.27c0-.7-.06-1.4-.19-2.07H12v4.51h6.6c-.29 1.52-1.14 2.82-2.4 3.68v3.05h3.88c2.27-2.09 3.66-5.17 3.66-9.17z" fill="#4285F4" />
            <path d="M12 24c3.24 0 5.95-1.08 7.93-2.91l-3.88-3.05c-1.08.72-2.45 1.16-4.05 1.16-3.12 0-5.77-2.1-6.72-4.93H1.25v3.15C3.26 21.36 7.33 24 12 24z" fill="#34A853" />
            <path d="M5.28 14.27c-.25-.72-.38-1.49-.38-2.27s.13-1.55.38-2.27V6.58H1.25C.45 8.18 0 9.99 0 12s.45 3.82 1.25 5.42l4.03-3.15z" fill="#FBBC05" />
            <path d="M12 4.75c1.77 0 3.35.61 4.6 1.8l3.42-3.42C17.95 1.19 15.24 0 12 0 7.33 0 3.26 2.64 1.25 6.58l4.03 3.15c.95-2.83 3.6-4.98 6.72-4.98z" fill="#EA4335" />
          </svg>
          <span className="font-body-medium text-body-medium text-text-primary font-semibold">
            Continue with Google
          </span>
        </button>

        {/* Real Google OAuth Trigger Overlay (active when valid client ID configured) */}
        {!isPlaceholderId && (
          <div className="absolute inset-0 opacity-[0.001] overflow-hidden flex items-center justify-center cursor-pointer scale-150">
            <GoogleLogin
              onSuccess={handleGoogleSuccess}
              onError={handleGoogleError}
              useOneTap={false}
              width="400"
            />
          </div>
        )}
      </div>

      {/* Divider */}
      <div className="relative my-6 flex items-center">
        <div className="flex-1 h-px bg-border-subtle" />
        <span className="mx-3 font-caption text-caption text-text-tertiary uppercase tracking-wider">
          or continue with email
        </span>
        <div className="flex-1 h-px bg-border-subtle" />
      </div>

      {/* Credentials Form */}
      <form onSubmit={handleSubmit} className="flex flex-col space-y-4">
        <div>
          <label className="block font-body-medium text-body-medium text-text-primary mb-1.5 font-medium">
            Email address
          </label>
          <input
            type="email"
            required
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="you@example.com"
            className="w-full h-11 px-4 rounded-xl bg-surface-container-low border border-border-subtle text-text-primary placeholder:text-text-tertiary focus:outline-none focus:ring-2 focus:ring-surface-dark focus:bg-surface-light transition-all text-body-base"
          />
        </div>

        <div>
          <div className="flex items-center justify-between mb-1.5">
            <label className="block font-body-medium text-body-medium text-text-primary font-medium">
              Password
            </label>
            <Link to="/forgot-password" className="font-caption text-caption text-text-secondary hover:text-text-primary">
              Forgot password?
            </Link>
          </div>
          <div className="relative">
            <input
              type={showPassword ? 'text' : 'password'}
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Enter your password"
              className="w-full h-11 px-4 pr-11 rounded-xl bg-surface-container-low border border-border-subtle text-text-primary placeholder:text-text-tertiary focus:outline-none focus:ring-2 focus:ring-surface-dark focus:bg-surface-light transition-all text-body-base"
            />
            <button
              type="button"
              onClick={() => setShowPassword(!showPassword)}
              className="absolute right-3 top-1/2 -translate-y-1/2 text-text-tertiary hover:text-text-secondary p-1 rounded transition-colors"
              aria-label={showPassword ? 'Hide password' : 'Show password'}
            >
              {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
            </button>
          </div>
        </div>

        <div className="pt-2">
          <Button type="submit" variant="primary" size="lg" fullWidth loading={loading}>
            Sign In
          </Button>
        </div>
      </form>

      {/* Bottom Switch */}
      <div className="mt-8 text-center">
        <p className="font-body-base text-body-base text-text-secondary">
          Don't have an account?{' '}
          <Link to="/register" className="font-semibold text-text-primary hover:underline">
            Sign up for free
          </Link>
        </p>
      </div>
    </AuthLayout>
  );
}
