import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { AuthLayout } from '../layouts/AuthLayout';
import { authService } from '../services/authService';
import { Button } from '../components/ui/Button';

export function ForgotPassword() {
  const [email, setEmail] = useState('');
  const [submitted, setSubmitted] = useState(false);
  const [loading, setLoading] = useState(false);
  const [resetToken, setResetToken] = useState(null);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      const res = await authService.forgotPassword(email);
      if (res?.resetToken) {
        setResetToken(res.resetToken);
      }
      setSubmitted(true);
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
          Reset password
        </h2>
        <p className="font-body-base text-body-base text-text-secondary">
          Enter your email and we'll send you instructions to reset your password.
        </p>
      </div>

      {submitted ? (
        <div className="p-4 rounded-2xl bg-success-pill-bg text-success-green space-y-3 text-center">
          <p className="font-bold">Instructions Sent!</p>
          <p className="text-caption text-text-secondary">
            If an account exists for {email}, password reset instructions have been dispatched.
          </p>
          {resetToken && (
            <div className="p-3 bg-surface-light rounded-xl border border-border-subtle text-xs text-text-primary text-left space-y-1">
              <span className="font-bold block text-text-secondary uppercase text-[10px]">Dev Quick-Reset:</span>
              <Link to={`/reset-password?token=${resetToken}`} className="text-secondary font-semibold underline break-all">
                Click here to set new password →
              </Link>
            </div>
          )}
          <Link to="/login" className="inline-block pt-2 font-semibold text-text-primary underline">
            Back to Sign In
          </Link>
        </div>
      ) : (
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block font-body-medium text-body-medium text-text-primary mb-1.5 font-medium">
              Email address
            </label>
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="alex.chen@example.com"
              className="w-full h-11 px-4 rounded-2xl bg-surface-container-low border border-border-subtle text-text-primary"
            />
          </div>
          <Button type="submit" variant="primary" size="lg" fullWidth loading={loading}>
            Send Reset Instructions
          </Button>
          <div className="text-center pt-2">
            <Link to="/login" className="font-caption text-caption text-text-secondary hover:text-text-primary">
              Back to Sign In
            </Link>
          </div>
        </form>
      )}
    </AuthLayout>
  );
}
