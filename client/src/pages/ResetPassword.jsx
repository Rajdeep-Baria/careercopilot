import React, { useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { AuthLayout } from '../layouts/AuthLayout';
import { authService } from '../services/authService';
import { Button } from '../components/ui/Button';

export function ResetPassword() {
  const [searchParams] = useSearchParams();
  const token = searchParams.get('token') || '';
  const [password, setPassword] = useState('');
  const [done, setDone] = useState(false);
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      await authService.resetPassword(token, password);
      setDone(true);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  return (
    <AuthLayout>
      <div className="flex flex-col space-y-1.5 mb-8">
        <h2 className="font-headline-md text-headline-md text-text-primary font-bold">
          Set new password
        </h2>
        <p className="font-body-base text-body-base text-text-secondary">
          Enter a new secure password for your CareerCopilot account.
        </p>
      </div>

      {done ? (
        <div className="p-4 rounded-2xl bg-success-pill-bg text-success-green space-y-3 text-center">
          <p className="font-bold">Password Reset Complete!</p>
          <Link to="/login" className="inline-block pt-2 font-semibold text-text-primary underline">
            Proceed to Sign In
          </Link>
        </div>
      ) : (
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block font-body-medium text-body-medium text-text-primary mb-1.5 font-medium">
              New Password
            </label>
            <input
              type="password"
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="••••••••"
              className="w-full h-11 px-4 rounded-2xl bg-surface-container-low border border-border-subtle text-text-primary"
            />
          </div>
          <Button type="submit" variant="primary" size="lg" fullWidth loading={loading}>
            Update Password
          </Button>
        </form>
      )}
    </AuthLayout>
  );
}
