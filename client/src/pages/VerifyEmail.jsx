import React, { useState, useEffect, useRef } from 'react';
import { Link, useNavigate, useLocation, useSearchParams } from 'react-router-dom';
import { Mail, ArrowLeft, RefreshCw, CheckCircle2, AlertCircle } from 'lucide-react';
import { AuthLayout } from '../layouts/AuthLayout';
import { useAuth } from '../context/AuthContext';
import { Button } from '../components/ui/Button';

export function VerifyEmail() {
  const [searchParams] = useSearchParams();
  const location = useLocation();
  const navigate = useNavigate();
  const { verifyOtp, resendOtp } = useAuth();

  const queryEmail = searchParams.get('email') || '';
  const stateEmail = location.state?.email || '';
  const initialEmail = (stateEmail || queryEmail).trim().toLowerCase();

  const [email, setEmail] = useState(initialEmail);
  const [isEditingEmail, setIsEditingEmail] = useState(!initialEmail);
  const [otp, setOtp] = useState(['', '', '', '', '', '']);
  const [loading, setLoading] = useState(false);
  const [resending, setResending] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const [successMsg, setSuccessMsg] = useState('');
  const [cooldown, setCooldown] = useState(60);

  const inputRefs = useRef([]);

  // Focus first input on mount
  useEffect(() => {
    if (!isEditingEmail && inputRefs.current[0]) {
      inputRefs.current[0].focus();
    }
  }, [isEditingEmail]);

  // Resend countdown timer
  useEffect(() => {
    if (cooldown <= 0) return;
    const interval = setInterval(() => {
      setCooldown((prev) => (prev > 0 ? prev - 1 : 0));
    }, 1000);
    return () => clearInterval(interval);
  }, [cooldown]);

  const handleOtpChange = (index, value) => {
    // Only accept numeric input
    const cleaned = value.replace(/\D/g, '');
    if (!cleaned) {
      const newOtp = [...otp];
      newOtp[index] = '';
      setOtp(newOtp);
      return;
    }

    // If user typed/pasted a single digit
    const digit = cleaned.slice(-1);
    const newOtp = [...otp];
    newOtp[index] = digit;
    setOtp(newOtp);
    setErrorMsg('');

    // Auto-advance to next input
    if (index < 5) {
      inputRefs.current[index + 1]?.focus();
    }
  };

  const handleKeyDown = (index, e) => {
    if (e.key === 'Backspace') {
      if (!otp[index] && index > 0) {
        // Move to previous input and clear it
        inputRefs.current[index - 1]?.focus();
        const newOtp = [...otp];
        newOtp[index - 1] = '';
        setOtp(newOtp);
      }
    } else if (e.key === 'ArrowLeft' && index > 0) {
      inputRefs.current[index - 1]?.focus();
    } else if (e.key === 'ArrowRight' && index < 5) {
      inputRefs.current[index + 1]?.focus();
    }
  };

  const handlePaste = (e) => {
    e.preventDefault();
    const pasteData = e.clipboardData.getData('text').trim();
    const digits = pasteData.replace(/\D/g, '').slice(0, 6);

    if (digits.length > 0) {
      const newOtp = [...otp];
      for (let i = 0; i < 6; i++) {
        newOtp[i] = digits[i] || '';
      }
      setOtp(newOtp);
      setErrorMsg('');

      // Focus the appropriate input box
      const targetIndex = Math.min(digits.length, 5);
      inputRefs.current[targetIndex]?.focus();
    }
  };

  const handleSubmit = async (e) => {
    if (e) e.preventDefault();
    setErrorMsg('');
    setSuccessMsg('');

    const targetEmail = email.trim().toLowerCase();
    if (!targetEmail) {
      setErrorMsg('Please specify an email address.');
      return;
    }

    const otpCode = otp.join('');
    if (otpCode.length !== 6) {
      setErrorMsg('Please enter the full 6-digit verification code.');
      return;
    }

    setLoading(true);
    try {
      await verifyOtp(targetEmail, otpCode);
      // Directly navigate to dashboard after successful verification
      navigate('/dashboard');
    } catch (err) {
      setErrorMsg(err.message || 'Invalid or expired verification code.');
    } finally {
      setLoading(false);
    }
  };

  const handleResend = async () => {
    const targetEmail = email.trim().toLowerCase();
    if (!targetEmail) {
      setErrorMsg('Please enter your email to resend the code.');
      return;
    }
    if (cooldown > 0) return;

    setErrorMsg('');
    setSuccessMsg('');
    setResending(true);
    try {
      await resendOtp(targetEmail);
      setSuccessMsg('A fresh verification code has been dispatched to your email.');
      setCooldown(60);
      setOtp(['', '', '', '', '', '']);
      inputRefs.current[0]?.focus();
    } catch (err) {
      setErrorMsg(err.message || 'Failed to resend verification code. Please try again.');
    } finally {
      setResending(false);
    }
  };

  const isComplete = otp.every((digit) => digit.length === 1);

  return (
    <AuthLayout>
      <div className="flex flex-col space-y-6">
        {/* Header with Icon */}
        <div className="flex flex-col items-center text-center space-y-3">
          <div className="w-14 h-14 rounded-2xl bg-surface-container-low border border-border-subtle flex items-center justify-center text-text-primary shadow-sm">
            <Mail className="w-7 h-7 stroke-[1.75]" />
          </div>
          <div>
            <h2 className="font-headline-md text-headline-md text-text-primary font-bold tracking-tight">
              Verify your email
            </h2>
            <p className="font-body-base text-body-base text-text-secondary mt-1 max-w-sm">
              We sent a 6-digit security code to{' '}
              <span className="font-semibold text-text-primary">
                {email || 'your email'}
              </span>
            </p>
          </div>
        </div>

        {/* Change email toggle if needed */}
        {isEditingEmail ? (
          <div className="p-3 bg-surface-container-low border border-border-subtle rounded-xl space-y-2">
            <label className="text-xs font-semibold text-text-secondary uppercase tracking-wider">
              Verification Email
            </label>
            <div className="flex gap-2">
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="name@example.com"
                className="flex-1 h-10 px-3 rounded-lg bg-surface-light border border-border-subtle text-text-primary text-sm focus:outline-none focus:ring-2 focus:ring-surface-dark"
              />
              <Button
                size="sm"
                variant="secondary"
                onClick={() => setIsEditingEmail(false)}
                disabled={!email.trim()}
              >
                Save
              </Button>
            </div>
          </div>
        ) : (
          <div className="flex items-center justify-center">
            <button
              type="button"
              onClick={() => setIsEditingEmail(true)}
              className="text-xs text-text-tertiary hover:text-text-primary underline transition-colors"
            >
              Wrong email address? Change it
            </button>
          </div>
        )}

        {/* Status Alerts */}
        {errorMsg && (
          <div className="p-3.5 rounded-xl bg-red-50 border border-red-200 text-red-700 text-sm flex items-start space-x-2.5">
            <AlertCircle className="w-5 h-5 flex-shrink-0 mt-0.5" />
            <span className="font-medium">{errorMsg}</span>
          </div>
        )}

        {successMsg && (
          <div className="p-3.5 rounded-xl bg-green-50 border border-green-200 text-green-700 text-sm flex items-start space-x-2.5">
            <CheckCircle2 className="w-5 h-5 flex-shrink-0 mt-0.5 text-success-green" />
            <span className="font-medium">{successMsg}</span>
          </div>
        )}

        {/* 6-Digit OTP Input Boxes */}
        <form onSubmit={handleSubmit} className="space-y-6">
          <div className="flex justify-between items-center gap-2 sm:gap-3" onPaste={handlePaste}>
            {otp.map((digit, index) => (
              <input
                key={index}
                ref={(el) => (inputRefs.current[index] = el)}
                type="text"
                inputMode="numeric"
                pattern="[0-9]*"
                maxLength={1}
                value={digit}
                onChange={(e) => handleOtpChange(index, e.target.value)}
                onKeyDown={(e) => handleKeyDown(index, e)}
                aria-label={`Digit ${index + 1}`}
                className="w-11 sm:w-12 h-14 sm:h-16 text-center text-2xl font-bold text-text-primary bg-surface-container-low border border-border-subtle rounded-xl focus:bg-surface-light focus:outline-none focus:ring-2 focus:ring-surface-dark focus:border-transparent transition-all shadow-sm"
              />
            ))}
          </div>

          {/* Submit Action */}
          <Button
            type="submit"
            variant="primary"
            size="lg"
            fullWidth
            loading={loading}
            disabled={!isComplete || loading}
          >
            Verify & Continue
          </Button>
        </form>

        {/* Resend OTP Section */}
        <div className="flex flex-col items-center space-y-2 pt-2 text-center text-sm">
          <div className="text-text-secondary flex items-center gap-1.5">
            <span>Didn't receive the code?</span>
            {cooldown > 0 ? (
              <span className="font-semibold text-text-primary">
                Resend in {cooldown}s
              </span>
            ) : (
              <button
                type="button"
                onClick={handleResend}
                disabled={resending}
                className="font-semibold text-surface-dark hover:underline flex items-center gap-1"
              >
                {resending ? (
                  <RefreshCw className="w-3.5 h-3.5 animate-spin" />
                ) : null}
                Resend Code
              </button>
            )}
          </div>

          <p className="text-xs text-text-tertiary max-w-xs">
            Tip: In local development, check your backend server console if an external SMTP provider is not configured.
          </p>
        </div>

        {/* Back to Login */}
        <div className="pt-2 border-t border-border-subtle flex justify-center">
          <Link
            to="/login"
            className="inline-flex items-center gap-2 text-sm text-text-secondary hover:text-text-primary font-medium transition-colors"
          >
            <ArrowLeft className="w-4 h-4" />
            Back to Sign In
          </Link>
        </div>
      </div>
    </AuthLayout>
  );
}
export default VerifyEmail;
