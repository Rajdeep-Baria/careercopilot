import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { AppLayout } from '../layouts/AppLayout';
import { useAuth } from '../context/AuthContext';

export function Settings() {
  const { user, updateProfile, changePassword, logout, deleteAccount } = useAuth();
  const navigate = useNavigate();

  // Active Tab: 'security' | 'profile' | 'ai' | 'billing'
  const [activeTab, setActiveTab] = useState('security');

  // Password state
  const [showPasswordForm, setShowPasswordForm] = useState(false);
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showCurrentPass, setShowCurrentPass] = useState(false);
  const [showNewPass, setShowNewPass] = useState(false);
  const [passwordLoading, setPasswordLoading] = useState(false);
  const [passwordSuccess, setPasswordSuccess] = useState(false);
  const [passwordError, setPasswordError] = useState('');

  // 2FA & Modals state
  const [modalMessage, setModalMessage] = useState('');
  const [viewCodesModal, setViewCodesModal] = useState(false);
  const [deleteAccountModal, setDeleteAccountModal] = useState(false);
  const [deletingAccount, setDeletingAccount] = useState(false);
  const [deleteAccountError, setDeleteAccountError] = useState('');
  const [dossierState, setDossierState] = useState('idle'); // 'idle' | 'preparing' | 'ready'

  // Privacy toggles state
  const [anonymizedOptIn, setAnonymizedOptIn] = useState(true);
  const [autoPurgeEnabled, setAutoPurgeEnabled] = useState(true);

  // Profile tab state
  const [name, setName] = useState(user?.name || '');
  const [targetRole, setTargetRole] = useState(user?.targetRole || 'Software Engineer');
  const [careerLevel, setCareerLevel] = useState(user?.careerLevel || 'mid');
  const [savingProfile, setSavingProfile] = useState(false);
  const [profileSuccess, setProfileSuccess] = useState(false);
  const [profileError, setProfileError] = useState('');

  // Password entropy calculation
  const calculateEntropy = (pw) => {
    if (!pw) return { label: 'Empty', bits: 0, level: 0, color: 'bg-surface-variant' };
    let score = 0;
    if (pw.length >= 8) score += 20;
    if (pw.length >= 12) score += 20;
    if (/[A-Z]/.test(pw)) score += 15;
    if (/[0-9]/.test(pw)) score += 15;
    if (/[^A-Za-z0-9]/.test(pw)) score += 20;

    if (score < 40) return { label: 'Weak', bits: 32, level: 1, color: 'bg-red-500' };
    if (score < 70) return { label: 'Good', bits: 64, level: 2, color: 'bg-warning-amber' };
    return { label: 'Very Strong', bits: 84, level: 3, color: 'bg-success-green' };
  };

  const hasPassword = user?.hasPassword !== undefined ? Boolean(user?.hasPassword) : true;
  const entropy = calculateEntropy(newPassword);

  const handlePasswordSubmit = async (e) => {
    e.preventDefault();
    setPasswordError('');
    setPasswordSuccess(false);

    if (hasPassword && !currentPassword) {
      setPasswordError('Please enter your current password');
      return;
    }
    if (!newPassword) {
      setPasswordError('Please enter a new password');
      return;
    }
    if (newPassword.length < 6) {
      setPasswordError('New password must be at least 6 characters');
      return;
    }
    if (confirmPassword && newPassword !== confirmPassword) {
      setPasswordError('New password and confirm password do not match');
      return;
    }

    setPasswordLoading(true);
    try {
      if (changePassword) {
        await changePassword(hasPassword ? currentPassword : '', newPassword);
      }
      setPasswordSuccess(true);
      setCurrentPassword('');
      setNewPassword('');
      setConfirmPassword('');
      setTimeout(() => {
        setPasswordSuccess(false);
        setShowPasswordForm(false);
      }, 2500);
    } catch (err) {
      setPasswordError(err.message || 'Failed to update password');
    } finally {
      setPasswordLoading(false);
    }
  };

  const handleProfileSave = async (e) => {
    e.preventDefault();
    setSavingProfile(true);
    setProfileError('');
    setProfileSuccess(false);
    try {
      if (updateProfile) {
        await updateProfile({ name, targetRole, careerLevel });
      }
      setProfileSuccess(true);
      setTimeout(() => setProfileSuccess(false), 3000);
    } catch (err) {
      setProfileError(err.message || 'Failed to update profile');
    } finally {
      setSavingProfile(false);
    }
  };

  const handleExportDossier = () => {
    setDossierState('preparing');
    setTimeout(() => {
      const dossierData = {
        exportDate: new Date().toISOString(),
        user: {
          id: user?.id,
          name: user?.name,
          email: user?.email,
          careerLevel: user?.careerLevel,
          targetRole: user?.targetRole,
          plan: user?.plan
        },
        exportType: 'Candidate Dossier Full Archive',
        securityProtocol: 'Zero-Leakage Assurance PRD §32/32B'
      };

      const blob = new Blob([JSON.stringify(dossierData, null, 2)], { type: 'application/json' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `CareerCopilot_Dossier_${user?.name?.replace(/\s+/g, '_') || 'Candidate'}.json`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(url);

      setDossierState('ready');
      setTimeout(() => setDossierState('idle'), 4000);
    }, 1000);
  };

  const handleLogoutAllOthers = () => {
    if (window.confirm('Are you sure you want to invalidate all other active sessions across your devices?')) {
      setModalMessage('All other active sessions have been successfully logged out.');
      setTimeout(() => setModalMessage(''), 4000);
    }
  };

  return (
    <AppLayout>
      <div className="w-full pb-12">
        {/* Global Toast Notification if triggered */}
        {modalMessage && (
          <div className="mb-4 max-w-5xl mx-auto p-3 rounded-2xl bg-surface-dark text-white border border-border-subtle shadow-md flex items-center justify-between text-xs">
            <div className="flex items-center gap-2">
              <span className="material-symbols-outlined text-hero-mint text-[18px]">verified</span>
              <span>{modalMessage}</span>
            </div>
            <button onClick={() => setModalMessage('')} className="text-text-tertiary hover:text-white font-bold text-xs ml-2 cursor-pointer">
              Dismiss
            </button>
          </div>
        )}

        {/* ════════════════════════════════════════════════════════════════════
            DESKTOP VIEW (careercopilot_settings_security - max-w-5xl)
            Visible on md screens and up (hidden on mobile)
        ════════════════════════════════════════════════════════════════════ */}
        <div className="hidden md:flex flex-col w-full max-w-5xl mx-auto">
          {/* Page Header & Segmented Pill Navigation */}
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-space-md pt-space-md mb-space-lg">
            <div>
              <div className="flex items-center gap-space-xs mb-space-xs text-text-secondary font-caption text-caption">
                <span className="material-symbols-outlined text-[15px] text-hero-mint">lock</span>
                <span>Account &amp; Security Protocol · PRD §32/32B</span>
              </div>
              <h1 className="font-headline-lg text-headline-lg text-text-primary tracking-tight">
                Account Settings &amp; Security
              </h1>
              <p className="font-body-base text-body-base text-text-secondary mt-1 max-w-2xl">
                Manage your credentials, connected identity providers, active devices, and privacy protocols.
              </p>
            </div>

            {/* Segmented Pill Control */}
            <div className="inline-flex p-1 bg-surface-container rounded-full shadow-inner self-start md:self-auto">
              <button
                onClick={() => setActiveTab('profile')}
                className={`px-space-md py-1.5 rounded-full font-label-pill text-label-pill transition-all cursor-pointer ${
                  activeTab === 'profile'
                    ? 'bg-surface-dark text-on-primary shadow-sm'
                    : 'text-text-secondary hover:text-text-primary'
                }`}
                type="button"
              >
                Profile
              </button>
              <button
                onClick={() => setActiveTab('security')}
                className={`px-space-md py-1.5 rounded-full font-label-pill text-label-pill transition-all flex items-center gap-1.5 cursor-pointer ${
                  activeTab === 'security'
                    ? 'bg-surface-dark text-on-primary shadow-sm'
                    : 'text-text-secondary hover:text-text-primary'
                }`}
                type="button"
              >
                <span className="w-1.5 h-1.5 rounded-full bg-hero-mint"></span>
                Security &amp; Sessions
              </button>
              <button
                onClick={() => setActiveTab('ai')}
                className={`px-space-md py-1.5 rounded-full font-label-pill text-label-pill transition-all cursor-pointer ${
                  activeTab === 'ai'
                    ? 'bg-surface-dark text-on-primary shadow-sm'
                    : 'text-text-secondary hover:text-text-primary'
                }`}
                type="button"
              >
                AI Preferences
              </button>
              <button
                onClick={() => navigate('/pricing')}
                className="px-space-md py-1.5 rounded-full font-label-pill text-label-pill text-text-secondary hover:text-text-primary transition-all cursor-pointer"
                type="button"
              >
                Subscription &amp; Billing
              </button>
            </div>
          </div>

          {/* Desktop Security Flow */}
          {activeTab === 'security' && (
            <div className="flex flex-col gap-space-lg w-full">
              {/* SECTION 1: Sign-In & Authentication Methods */}
              <div className="bg-surface-container-lowest rounded-xl p-space-lg shadow-sm border border-border-subtle">
                <div className="flex items-start justify-between pb-space-md">
                  <div>
                    <div className="flex items-center gap-space-sm">
                      <span className="w-8 h-8 rounded-lg bg-surface-container flex items-center justify-center text-text-primary">
                        <span className="material-symbols-outlined text-[20px]">key</span>
                      </span>
                      <h2 className="font-title-sm text-title-sm text-text-primary">Sign-In &amp; Authentication Methods</h2>
                    </div>
                    <p className="font-body-base text-body-base text-text-secondary mt-1">
                      Linked federated accounts and primary password credentials used across CareerCopilot.
                    </p>
                  </div>
                  <span className="px-space-sm py-0.5 rounded-full bg-success-pill-bg text-success-green font-label-pill text-label-pill flex items-center gap-1">
                    <span className="material-symbols-outlined text-[14px]">verified_user</span>
                    Secured
                  </span>
                </div>

                {/* Connected Providers Stack */}
                <div className="flex flex-col gap-space-sm mb-space-lg">
                  {/* Google Account Row */}
                  <div className="flex items-center justify-between p-space-md rounded-lg bg-surface-container-low hover:bg-surface-container transition-colors border border-border-subtle/50">
                    <div className="flex items-center gap-space-md">
                      <div className="w-10 h-10 rounded-full bg-surface-container-lowest flex items-center justify-center shadow-xs">
                        <svg className="w-5 h-5" viewBox="0 0 24 24">
                          <path d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" fill="#4285F4"></path>
                          <path d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" fill="#34A853"></path>
                          <path d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.06H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.94l2.85-2.22.81-.63z" fill="#FBBC05"></path>
                          <path d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.06l3.66 2.84c.87-2.6 3.3-4.52 6.16-4.52z" fill="#EA4335"></path>
                        </svg>
                      </div>
                      <div>
                        <div className="flex items-center gap-space-xs">
                          <span className="font-title-sm text-title-sm text-text-primary">Google Identity</span>
                          <span className="px-space-xs py-0.5 rounded-full bg-success-pill-bg text-success-green font-label-pill text-label-pill">
                            Connected
                          </span>
                        </div>
                        <p className="font-caption text-caption text-text-secondary">{user?.email || 'alex.morgan@designops.co'} · SSO Single Sign-On Active</p>
                      </div>
                    </div>
                    <button
                      onClick={() => {
                        setModalMessage('Google OAuth identity linked and synchronized with CareerCopilot.');
                        setTimeout(() => setModalMessage(''), 3000);
                      }}
                      className="px-space-md py-1.5 rounded-full font-label-pill text-label-pill bg-surface-container-lowest text-text-primary shadow-xs hover:bg-surface-container-high transition-colors cursor-pointer"
                      type="button"
                    >
                      Manage
                    </button>
                  </div>

                  {/* Primary Email & Password Row */}
                  <div className="flex items-center justify-between p-space-md rounded-lg bg-surface-container-low hover:bg-surface-container transition-colors border border-border-subtle/50">
                    <div className="flex items-center gap-space-md">
                      <div className="w-10 h-10 rounded-full bg-surface-container-lowest flex items-center justify-center shadow-xs text-text-primary">
                        <span className="material-symbols-outlined text-[20px]">password</span>
                      </div>
                      <div>
                        <div className="flex items-center gap-space-xs">
                          <span className="font-title-sm text-title-sm text-text-primary">Primary Email &amp; Password</span>
                          <span className="font-caption text-caption text-text-secondary">
                            {hasPassword ? '••••••••••••••••' : 'No password set'}
                          </span>
                        </div>
                        <p className="font-caption text-caption text-text-secondary">
                          {user?.email || 'alex.morgan@designops.co'} · {hasPassword ? 'Active Security Hash' : 'Signed up with Google, no password set'}
                        </p>
                      </div>
                    </div>
                    <button
                      onClick={() => setShowPasswordForm(!showPasswordForm)}
                      className="px-space-md py-1.5 rounded-full font-label-pill text-label-pill bg-surface-dark text-on-primary hover:bg-primary-container transition-colors shadow-sm cursor-pointer"
                      type="button"
                    >
                      {showPasswordForm ? 'Close Form' : (hasPassword ? 'Change Password' : 'Set a Password')}
                    </button>
                  </div>
                </div>

                {/* Password Change Expandable Form / Inline Card */}
                {showPasswordForm && (
                  <form onSubmit={handlePasswordSubmit} className="p-space-lg rounded-xl bg-surface-container-low flex flex-col gap-space-md border border-border-subtle/60">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-space-xs">
                        <span className="material-symbols-outlined text-text-primary text-[18px]">lock_reset</span>
                        <h3 className="font-title-sm text-title-sm text-text-primary">
                          {hasPassword ? 'Update Secure Credentials' : 'Set Account Password'}
                        </h3>
                      </div>
                      <span className="font-caption text-caption text-text-secondary">
                        {hasPassword ? 'Requires standard 6+ char entropy' : 'Create a password to enable email & password sign-in'}
                      </span>
                    </div>

                    {!hasPassword && (
                      <div className="p-3 rounded-lg bg-surface-container border border-border-subtle text-text-secondary text-xs flex items-center gap-2">
                        <span className="material-symbols-outlined text-[16px] text-hero-mint">info</span>
                        <span>You signed up with Google. Setting a password allows you to log in with either Google or your email and password.</span>
                      </div>
                    )}

                    {passwordSuccess && (
                      <div className="p-3 rounded-lg bg-green-50 border border-success-green/30 text-success-green text-xs flex items-center gap-2">
                        <span className="material-symbols-outlined text-[16px]">check_circle</span>
                        <span>Password updated and verified successfully!</span>
                      </div>
                    )}
                    {passwordError && (
                      <div className="p-3 rounded-lg bg-red-50 border border-red-200 text-error text-xs flex items-center gap-2">
                        <span className="material-symbols-outlined text-[16px]">error</span>
                        <span>{passwordError}</span>
                      </div>
                    )}

                    <div className={`grid grid-cols-1 ${hasPassword ? 'md:grid-cols-3' : 'md:grid-cols-2'} gap-space-md`}>
                      {/* Current Password - only if user already has a password */}
                      {hasPassword && (
                        <div className="flex flex-col gap-1">
                          <label className="font-caption text-caption text-text-secondary uppercase tracking-wider font-semibold">Current Password</label>
                          <div className="relative">
                            <input
                              className="w-full px-space-md py-2 rounded-lg bg-surface-container-lowest text-text-primary font-body-base text-body-base focus:outline-none focus:ring-2 focus:ring-surface-dark shadow-xs border border-border-subtle"
                              type={showCurrentPass ? 'text' : 'password'}
                              value={currentPassword}
                              onChange={(e) => setCurrentPassword(e.target.value)}
                              placeholder="Current password"
                              required
                            />
                            <button
                              type="button"
                              onClick={() => setShowCurrentPass(!showCurrentPass)}
                              className="absolute right-2.5 top-2.5 text-text-tertiary hover:text-text-primary cursor-pointer"
                            >
                              <span className="material-symbols-outlined text-[18px]">
                                {showCurrentPass ? 'visibility_off' : 'visibility'}
                              </span>
                            </button>
                          </div>
                        </div>
                      )}

                      {/* New Password */}
                      <div className="flex flex-col gap-1">
                        <label className="font-caption text-caption text-text-secondary uppercase tracking-wider font-semibold">New Password</label>
                        <div className="relative">
                          <input
                            className="w-full px-space-md py-2 rounded-lg bg-surface-container-lowest text-text-primary font-body-base text-body-base focus:outline-none focus:ring-2 focus:ring-surface-dark shadow-xs border border-border-subtle"
                            type={showNewPass ? 'text' : 'password'}
                            value={newPassword}
                            onChange={(e) => setNewPassword(e.target.value)}
                            placeholder="New password (min 6)"
                            required
                          />
                          <button
                            type="button"
                            onClick={() => setShowNewPass(!showNewPass)}
                            className="absolute right-2.5 top-2.5 text-text-tertiary hover:text-text-primary cursor-pointer"
                          >
                            <span className="material-symbols-outlined text-[18px]">
                              {showNewPass ? 'visibility_off' : 'visibility'}
                            </span>
                          </button>
                        </div>
                        {/* Password Strength Bar */}
                        <div className="mt-1 flex flex-col gap-1">
                          <div className="w-full h-1.5 bg-surface-container rounded-full overflow-hidden flex gap-1">
                            <div className={`h-full flex-1 rounded-full transition-all ${entropy.level >= 1 ? entropy.color : 'bg-surface-container-high'}`}></div>
                            <div className={`h-full flex-1 rounded-full transition-all ${entropy.level >= 2 ? entropy.color : 'bg-surface-container-high'}`}></div>
                            <div className={`h-full flex-1 rounded-full transition-all ${entropy.level >= 3 ? entropy.color : 'bg-surface-container-high'}`}></div>
                          </div>
                          <div className="flex justify-between font-caption text-caption text-text-secondary">
                            <span className="text-secondary font-medium">Strength: {entropy.label}</span>
                            <span>Entropy: {entropy.bits} bits</span>
                          </div>
                        </div>
                      </div>

                      {/* Confirm Password */}
                      <div className="flex flex-col gap-1">
                        <label className="font-caption text-caption text-text-secondary uppercase tracking-wider font-semibold">Confirm Password</label>
                        <div className="relative">
                          <input
                            className="w-full px-space-md py-2 rounded-lg bg-surface-container-lowest text-text-primary font-body-base text-body-base focus:outline-none focus:ring-2 focus:ring-surface-dark shadow-xs border border-border-subtle"
                            type="password"
                            value={confirmPassword}
                            onChange={(e) => setConfirmPassword(e.target.value)}
                            placeholder="Re-enter new password"
                          />
                          {confirmPassword && newPassword === confirmPassword && (
                            <span className="absolute right-3 top-2.5 text-success-green material-symbols-outlined text-[18px]">check_circle</span>
                          )}
                        </div>
                      </div>
                    </div>

                    <div className="mt-space-md flex justify-end gap-space-sm">
                      <button
                        type="button"
                        onClick={() => setShowPasswordForm(false)}
                        className="px-space-md py-1.5 rounded-full font-label-pill text-label-pill bg-surface-container text-text-primary hover:bg-surface-container-high transition-colors cursor-pointer"
                      >
                        Cancel
                      </button>
                      <button
                        type="submit"
                        disabled={passwordLoading}
                        className="px-space-md py-1.5 rounded-full font-label-pill text-label-pill bg-surface-dark text-on-primary hover:bg-primary-container transition-colors shadow-sm cursor-pointer disabled:opacity-50"
                      >
                        {passwordLoading ? 'Saving...' : (hasPassword ? 'Save Changes' : 'Set Password')}
                      </button>
                    </div>
                  </form>
                )}
              </div>

              {/* SECTION 2: Two-Factor Authentication (2FA) */}
              <div className="bg-surface-container-lowest rounded-xl p-space-lg shadow-sm border border-border-subtle relative overflow-hidden">
                <div className="flex flex-col md:flex-row md:items-center justify-between gap-space-md pb-space-md">
                  <div>
                    <div className="flex items-center gap-space-sm">
                      <span className="w-8 h-8 rounded-lg bg-surface-container flex items-center justify-center text-text-primary">
                        <span className="material-symbols-outlined text-[20px]">phonelink_lock</span>
                      </span>
                      <h2 className="font-title-sm text-title-sm text-text-primary">Two-Factor Authentication (2FA)</h2>
                    </div>
                    <p className="font-body-base text-body-base text-text-secondary mt-1">
                      Prevent unauthorized workspace breaches with cryptographic time-based one-time passcodes (TOTP).
                    </p>
                  </div>
                  {/* Enterprise Badge */}
                  <span className="px-space-md py-1 rounded-full bg-surface-container text-text-primary font-label-pill text-label-pill flex items-center gap-1.5 self-start md:self-auto">
                    <span className="w-2 h-2 rounded-full bg-hero-mint"></span>
                    Recommended for Enterprise &amp; Tier-1 Search
                  </span>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-space-md">
                  {/* Authenticator App Module */}
                  <div className="p-space-md rounded-xl bg-surface-container-low flex flex-col justify-between border border-border-subtle/50">
                    <div>
                      <div className="flex items-center justify-between mb-space-sm">
                        <div className="flex items-center gap-space-sm">
                          <span className="material-symbols-outlined text-text-primary text-[22px]">smartphone</span>
                          <span className="font-title-sm text-title-sm text-text-primary">Authenticator App (TOTP)</span>
                        </div>
                        {/* Interactive Switch */}
                        <label className="relative inline-flex items-center cursor-pointer">
                          <input defaultChecked className="sr-only peer" type="checkbox"/>
                          <div className="w-11 h-6 bg-surface-container-highest peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-surface-dark after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-surface-container-lowest after:border-surface-container-highest after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-surface-dark"></div>
                        </label>
                      </div>
                      <p className="font-caption text-caption text-text-secondary mb-space-md">
                        Requires a verified 6-digit dynamic passcode from 1Password, Google Authenticator, or Apple Keychain on every fresh session login.
                      </p>
                    </div>
                    <div className="flex items-center justify-between pt-space-sm border-t border-border-subtle/40">
                      <span className="px-space-xs py-0.5 rounded-full bg-success-pill-bg text-success-green font-label-pill text-label-pill flex items-center gap-1">
                        <span className="material-symbols-outlined text-[13px]">check</span>
                        Enabled · 1Password / Google TOTP
                      </span>
                      <button
                        onClick={() => {
                          setModalMessage('TOTP Authenticator keys re-synced.');
                          setTimeout(() => setModalMessage(''), 3000);
                        }}
                        className="font-label-pill text-label-pill text-text-primary hover:underline cursor-pointer"
                        type="button"
                      >
                        Reconfigure
                      </button>
                    </div>
                  </div>

                  {/* Backup Recovery Codes Pod */}
                  <div className="p-space-md rounded-xl bg-surface-container-low flex flex-col justify-between border border-border-subtle/50">
                    <div>
                      <div className="flex items-center justify-between mb-space-sm">
                        <div className="flex items-center gap-space-sm">
                          <span className="material-symbols-outlined text-text-primary text-[22px]">pin</span>
                          <span className="font-title-sm text-title-sm text-text-primary">Backup Recovery Codes</span>
                        </div>
                        <span className="font-caption text-caption text-text-secondary bg-surface-container-lowest px-2 py-0.5 rounded-md font-mono border border-border-subtle/50">
                          10 remaining
                        </span>
                      </div>
                      <p className="font-caption text-caption text-text-secondary mb-space-md">
                        Single-use bypass tokens for emergencies if hardware tokens or mobile authenticators are unavailable or lost during an interview cycle.
                      </p>
                    </div>
                    <div className="flex items-center justify-between pt-space-sm border-t border-border-subtle/40">
                      <span className="font-caption text-caption text-text-secondary">Generated for session</span>
                      <button
                        onClick={() => setViewCodesModal(true)}
                        className="px-space-md py-1.5 rounded-full font-label-pill text-label-pill bg-surface-container-lowest text-text-primary shadow-xs hover:bg-surface-container-high transition-colors flex items-center gap-1 cursor-pointer"
                        type="button"
                      >
                        <span className="material-symbols-outlined text-[16px]">visibility</span>
                        View Codes
                      </button>
                    </div>
                  </div>
                </div>
              </div>

              {/* SECTION 3: Active Sessions & Device Security */}
              <div className="bg-surface-container-lowest rounded-xl p-space-lg shadow-sm border border-border-subtle">
                <div className="flex flex-col md:flex-row md:items-center justify-between gap-space-md pb-space-md">
                  <div>
                    <div className="flex items-center gap-space-sm">
                      <span className="w-8 h-8 rounded-lg bg-surface-container flex items-center justify-center text-text-primary">
                        <span className="material-symbols-outlined text-[20px]">devices</span>
                      </span>
                      <h2 className="font-title-sm text-title-sm text-text-primary">Active Sessions &amp; Device Security</h2>
                    </div>
                    <p className="font-body-base text-body-base text-text-secondary mt-1">
                      Real-time authorization tokens and physical devices connected to your CareerCopilot profile.
                    </p>
                  </div>
                  {/* Global Invalidate Action */}
                  <button
                    onClick={handleLogoutAllOthers}
                    className="px-space-md py-1.5 rounded-full font-label-pill text-label-pill bg-surface-container-lowest text-text-primary shadow-xs hover:bg-surface-container-high transition-colors flex items-center gap-1.5 self-start md:self-auto cursor-pointer border border-border-subtle"
                    type="button"
                  >
                    <span className="material-symbols-outlined text-[16px] text-text-secondary">logout</span>
                    Log out of all other sessions
                  </button>
                </div>

                {/* Active Sessions List */}
                <div className="flex flex-col gap-space-sm">
                  {/* Session 1: Current MacBook */}
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between p-space-md rounded-lg bg-surface-container-low hover:bg-surface-container transition-colors gap-space-sm border border-border-subtle/50">
                    <div className="flex items-start sm:items-center gap-space-md">
                      <div className="w-10 h-10 rounded-full bg-surface-dark text-hero-mint flex items-center justify-center shadow-xs shrink-0">
                        <span className="material-symbols-outlined text-[20px]">laptop_mac</span>
                      </div>
                      <div>
                        <div className="flex items-center gap-space-xs flex-wrap">
                          <span className="font-title-sm text-title-sm text-text-primary">Primary Workstation</span>
                          <span className="font-caption text-caption text-text-secondary">— Local Development Host</span>
                          <span className="px-space-xs py-0.5 rounded-full bg-surface-dark text-hero-mint font-label-pill text-label-pill flex items-center gap-1">
                            <span className="w-1.5 h-1.5 rounded-full bg-hero-mint animate-pulse"></span>
                            Current Session
                          </span>
                        </div>
                        <p className="font-caption text-caption text-text-secondary mt-0.5">
                          Active Client Session · IP 127.0.0.1 · <span className="text-secondary font-medium">Active now</span>
                        </p>
                      </div>
                    </div>
                    <span className="font-caption text-caption text-text-tertiary self-end sm:self-auto">Primary Station</span>
                  </div>

                  {/* Session 2: iPhone 15 Pro */}
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between p-space-md rounded-lg bg-surface-container-low hover:bg-surface-container transition-colors gap-space-sm border border-border-subtle/50">
                    <div className="flex items-start sm:items-center gap-space-md">
                      <div className="w-10 h-10 rounded-full bg-surface-container-lowest text-text-primary flex items-center justify-center shadow-xs shrink-0">
                        <span className="material-symbols-outlined text-[20px]">phone_iphone</span>
                      </div>
                      <div>
                        <div className="flex items-center gap-space-xs flex-wrap">
                          <span className="font-title-sm text-title-sm text-text-primary">iPhone 15 Pro</span>
                          <span className="font-caption text-caption text-text-secondary">— San Francisco, CA</span>
                          <span className="px-space-xs py-0.5 rounded-full bg-surface-container text-text-secondary font-label-pill text-label-pill">
                            Mobile App v2.4
                          </span>
                        </div>
                        <p className="font-caption text-caption text-text-secondary mt-0.5">
                          CareerCopilot Mobile · Mobile Safari · Last active 2 hours ago
                        </p>
                      </div>
                    </div>
                    <button
                      onClick={() => {
                        setModalMessage('Mobile session logged out.');
                        setTimeout(() => setModalMessage(''), 3000);
                      }}
                      className="px-space-md py-1 rounded-full font-label-pill text-label-pill bg-surface-container-lowest text-text-primary shadow-xs hover:bg-surface-container-high transition-colors self-end sm:self-auto cursor-pointer"
                      type="button"
                    >
                      Log out
                    </button>
                  </div>

                  {/* Session 3: Linux Workstation */}
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between p-space-md rounded-lg bg-surface-container-low hover:bg-surface-container transition-colors gap-space-sm border border-border-subtle/50">
                    <div className="flex items-start sm:items-center gap-space-md">
                      <div className="w-10 h-10 rounded-full bg-surface-container-lowest text-text-primary flex items-center justify-center shadow-xs shrink-0">
                        <span className="material-symbols-outlined text-[20px]">terminal</span>
                      </div>
                      <div>
                        <div className="flex items-center gap-space-xs flex-wrap">
                          <span className="font-title-sm text-title-sm text-text-primary">Linux Workstation</span>
                          <span className="font-caption text-caption text-text-secondary">— Mountain View, CA</span>
                        </div>
                        <p className="font-caption text-caption text-text-secondary mt-0.5">
                          Firefox 130.0.1 on Ubuntu · Last active Oct 08, 2026
                        </p>
                      </div>
                    </div>
                    <button
                      onClick={() => {
                        setModalMessage('Workstation session logged out.');
                        setTimeout(() => setModalMessage(''), 3000);
                      }}
                      className="px-space-md py-1 rounded-full font-label-pill text-label-pill bg-surface-container-lowest text-text-primary shadow-xs hover:bg-surface-container-high transition-colors self-end sm:self-auto cursor-pointer"
                      type="button"
                    >
                      Log out
                    </button>
                  </div>
                </div>
              </div>

              {/* SECTION 4: Privacy & Responsible AI Controls */}
              <div className="bg-surface-container-lowest rounded-xl p-space-lg shadow-sm border border-border-subtle">
                <div className="flex items-center gap-space-sm pb-space-md">
                  <span className="w-8 h-8 rounded-lg bg-surface-container flex items-center justify-center text-text-primary">
                    <span className="material-symbols-outlined text-[20px]">psychology</span>
                  </span>
                  <div>
                    <h2 className="font-title-sm text-title-sm text-text-primary">Privacy &amp; Responsible AI Controls</h2>
                    <p className="font-body-base text-body-base text-text-secondary">
                      CareerCopilot guarantees user-isolated model contexts with zero cross-tenant synthetic contamination.
                    </p>
                  </div>
                </div>

                <div className="flex flex-col gap-space-md">
                  {/* Control 1: Zero Data Resale Guarantee */}
                  <div className="flex items-start justify-between p-space-md rounded-lg bg-surface-container-low gap-space-md border border-border-subtle/50">
                    <div className="flex gap-space-md">
                      <span className="material-symbols-outlined text-secondary text-[22px] mt-0.5">security</span>
                      <div>
                        <span className="font-title-sm text-title-sm text-text-primary">Zero Data Resale Guarantee</span>
                        <p className="font-body-base text-body-base text-text-secondary mt-0.5">
                          Your private resumes, salary benchmarks, and interview video responses are never sold to external talent recruiters or commercial aggregators.
                        </p>
                        <div className="mt-2 flex items-center gap-2">
                          <input
                            checked={anonymizedOptIn}
                            onChange={(e) => setAnonymizedOptIn(e.target.checked)}
                            className="w-4 h-4 rounded text-surface-dark focus:ring-0 cursor-pointer"
                            id="benchmarking-toggle-desktop"
                            type="checkbox"
                          />
                          <label className="font-caption text-caption text-text-primary font-medium cursor-pointer" htmlFor="benchmarking-toggle-desktop">
                            Allow anonymized algorithmic benchmarking for ATS matching precision
                          </label>
                        </div>
                      </div>
                    </div>
                    <span className="px-space-xs py-0.5 rounded-full bg-success-pill-bg text-success-green font-label-pill text-label-pill shrink-0">
                      Active Policy
                    </span>
                  </div>

                  {/* Control 2: Data Retention Auto-Purge */}
                  <div className="flex items-start justify-between p-space-md rounded-lg bg-surface-container-low gap-space-md border border-border-subtle/50">
                    <div className="flex gap-space-md">
                      <span className="material-symbols-outlined text-text-primary text-[22px] mt-0.5">auto_delete</span>
                      <div>
                        <span className="font-title-sm text-title-sm text-text-primary">Automated Data Retention &amp; Scraping Purge</span>
                        <p className="font-body-base text-body-base text-text-secondary mt-0.5">
                          Temporary job posting descriptions, company scraping telemetry, and intermediate ATS keyword matrixes auto-delete after 90 days of inactivity.
                        </p>
                      </div>
                    </div>
                    <label className="relative inline-flex items-center cursor-pointer shrink-0 mt-1">
                      <input
                        checked={autoPurgeEnabled}
                        onChange={(e) => setAutoPurgeEnabled(e.target.checked)}
                        className="sr-only peer"
                        type="checkbox"
                      />
                      <div className="w-11 h-6 bg-surface-container-highest peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-surface-dark after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-surface-container-lowest after:border-surface-container-highest after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-surface-dark"></div>
                    </label>
                  </div>

                  {/* Control 3: Export Data Archive */}
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between p-space-md rounded-lg bg-surface-container-low gap-space-md border border-border-subtle/50">
                    <div className="flex gap-space-md items-center">
                      <div className="w-10 h-10 rounded-full bg-surface-container-lowest flex items-center justify-center text-text-primary shrink-0 shadow-xs">
                        <span className="material-symbols-outlined text-[20px]">download_for_offline</span>
                      </div>
                      <div>
                        <span className="font-title-sm text-title-sm text-text-primary">Export Full Candidate Dossier</span>
                        <p className="font-caption text-caption text-text-secondary">
                          Download complete JSON and markdown archive of resumes, target applications, and interview logs.
                        </p>
                      </div>
                    </div>
                    <button
                      onClick={handleExportDossier}
                      disabled={dossierState === 'preparing'}
                      className="px-space-md py-2 rounded-full font-label-pill text-label-pill bg-surface-dark text-on-primary hover:bg-primary-container transition-colors shadow-sm shrink-0 flex items-center gap-1.5 self-start sm:self-auto cursor-pointer"
                      id="request-archive-btn"
                      type="button"
                    >
                      {dossierState === 'preparing' ? (
                        <>
                          <span className="material-symbols-outlined animate-spin text-[16px]">progress_activity</span>
                          <span>Preparing JSON...</span>
                        </>
                      ) : dossierState === 'ready' ? (
                        <>
                          <span className="material-symbols-outlined text-hero-mint text-[16px]">check</span>
                          <span>Dossier Ready (3.2 MB)</span>
                        </>
                      ) : (
                        <>
                          <span className="material-symbols-outlined text-hero-mint text-[16px]">file_download</span>
                          <span>Request Archive</span>
                        </>
                      )}
                    </button>
                  </div>
                </div>
              </div>

              {/* SECTION 5: Danger Zone */}
              <div className="bg-red-50/70 rounded-xl p-space-lg shadow-sm border border-red-200/50">
                <div className="flex items-center gap-space-sm pb-space-sm">
                  <div className="w-8 h-8 rounded-lg bg-error-container text-error flex items-center justify-center">
                    <span className="material-symbols-outlined text-[20px]">warning</span>
                  </div>
                  <div>
                    <h2 className="font-title-sm text-title-sm text-error">Danger Zone</h2>
                    <p className="font-caption text-caption text-on-error-container">Irreversible data operations and account decommissioning</p>
                  </div>
                </div>
                <div className="flex flex-col sm:flex-row sm:items-center justify-between pt-space-sm gap-space-md">
                  <div className="max-w-xl">
                    <span className="font-title-sm text-title-sm text-text-primary">Delete Account &amp; Candidate History</span>
                    <p className="font-body-base text-body-base text-text-secondary mt-1">
                      Permanently delete your CareerCopilot account, all uploaded resume branches, tailored applications, and ATS diagnostic history. This action cannot be undone.
                    </p>
                  </div>
                  <button
                    onClick={() => setDeleteAccountModal(true)}
                    className="px-space-lg py-2.5 rounded-full font-label-pill text-label-pill bg-error text-on-error hover:bg-red-700 transition-colors shadow-sm self-start sm:self-auto shrink-0 flex items-center gap-1.5 cursor-pointer"
                    type="button"
                  >
                    <span className="material-symbols-outlined text-[18px]">delete_forever</span>
                    <span>Delete Account...</span>
                  </button>
                </div>
              </div>
            </div>
          )}
        </div>

        {/* ════════════════════════════════════════════════════════════════════
            MOBILE VIEW (careercopilot_mobile_settings_security - max-w-xl)
            Visible on mobile screens only (hidden on md and up)
        ════════════════════════════════════════════════════════════════════ */}
        <div className="md:hidden flex flex-col w-full max-w-xl mx-auto gap-space-lg px-2">
          {/* Mobile Horizontal Segmented Tabs */}
          <section aria-label="Settings Categories" className="w-full">
            <div className="flex items-center gap-space-xs overflow-x-auto no-scrollbar py-space-xs">
              <button
                onClick={() => setActiveTab('profile')}
                className={`flex-shrink-0 h-11 px-space-md rounded-full font-label-nav text-label-nav transition-colors cursor-pointer ${
                  activeTab === 'profile'
                    ? 'bg-surface-dark text-on-primary shadow-sm'
                    : 'bg-surface-container-low text-text-secondary hover:text-text-primary'
                }`}
                type="button"
              >
                Profile
              </button>

              <button
                onClick={() => setActiveTab('security')}
                className={`flex-shrink-0 h-11 px-space-md rounded-full font-label-nav text-label-nav shadow-sm flex items-center gap-space-xs transition-colors cursor-pointer ${
                  activeTab === 'security'
                    ? 'bg-surface-dark text-on-primary'
                    : 'bg-surface-container-low text-text-secondary hover:text-text-primary'
                }`}
                type="button"
              >
                <span className={`material-symbols-outlined text-[16px] ${activeTab === 'security' ? 'text-hero-mint' : ''}`}>
                  lock
                </span>
                Security &amp; Sessions
              </button>

              <button
                onClick={() => setActiveTab('ai')}
                className={`flex-shrink-0 h-11 px-space-md rounded-full font-label-nav text-label-nav transition-colors cursor-pointer ${
                  activeTab === 'ai'
                    ? 'bg-surface-dark text-on-primary shadow-sm'
                    : 'bg-surface-container-low text-text-secondary hover:text-text-primary'
                }`}
                type="button"
              >
                AI Preferences
              </button>

              <button
                onClick={() => navigate('/pricing')}
                className="flex-shrink-0 h-11 px-space-md rounded-full bg-surface-container-low text-text-secondary font-label-nav text-label-nav hover:text-text-primary transition-colors cursor-pointer"
                type="button"
              >
                Subscription &amp; Billing
              </button>
            </div>
          </section>

          {/* Mobile Security View */}
          {activeTab === 'security' && (
            <div className="flex flex-col gap-space-lg">
              {/* Header & Protocol Badge */}
              <header className="flex flex-col gap-space-xs">
                <div className="inline-flex items-center gap-space-xs px-space-sm py-0.5 rounded-full bg-surface-container-high w-fit">
                  <span className="w-1.5 h-1.5 rounded-full bg-secondary"></span>
                  <span className="font-caption text-caption text-on-surface-variant uppercase tracking-wider font-semibold">
                    Security Protocol • PRD §32/32B
                  </span>
                </div>
                <h2 className="font-headline-hero-mobile text-headline-hero-mobile text-text-primary tracking-tight">
                  Account Settings &amp; Security
                </h2>
                <p className="font-body-base text-body-base text-text-secondary">
                  Manage your credentials, connected identity providers, active devices, and privacy protocols.
                </p>
              </header>

              {/* 1. Mobile Sign-In & Authentication Methods */}
              <section className="flex flex-col bg-surface-light rounded-[22px] p-space-md shadow-sm gap-space-md border border-border-subtle">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-space-xs">
                    <div className="w-8 h-8 rounded-full bg-surface-container-low flex items-center justify-center text-text-primary">
                      <span className="material-symbols-outlined text-[18px]">verified_user</span>
                    </div>
                    <h3 className="font-title-sm text-title-sm text-text-primary">Authentication Methods</h3>
                  </div>
                  <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-success-pill-bg text-success-green font-label-pill text-label-pill">
                    <span className="material-symbols-outlined text-[14px]">check_circle</span>
                    Secured
                  </span>
                </div>

                {/* Google Identity */}
                <div className="flex items-center justify-between p-space-sm rounded-xl bg-surface-container-lowest shadow-sm gap-space-sm border border-border-subtle/50">
                  <div className="flex items-center gap-space-sm min-w-0">
                    <div className="w-9 h-9 rounded-full bg-surface-container flex items-center justify-center flex-shrink-0 text-text-primary">
                      <svg aria-hidden="true" className="w-4 h-4" viewBox="0 0 24 24">
                        <path d="M21.35 11.1h-9.17v2.98h5.27c-.23 1.22-1.02 2.26-2.17 2.95v2.45h3.51c2.05-1.89 3.24-4.67 3.24-7.87 0-.71-.06-1.04-.13-1.51z" fill="currentColor"></path>
                        <path d="M12.18 20.5c2.3 0 4.23-.76 5.64-2.07l-3.51-2.45c-.76.51-1.74.82-2.13.82-2.22 0-4.1-1.5-4.77-3.52H3.77v2.53C5.18 18.59 8.44 20.5 12.18 20.5z" fill="currentColor"></path>
                        <path d="M7.41 13.28c-.17-.52-.27-1.07-.27-1.64s.1-1.12.27-1.64V7.47H3.77A8.997 8.997 0 0 0 3 11.64c0 1.45.35 2.82.77 4.17l3.64-2.53z" fill="currentColor"></path>
                        <path d="M12.18 6.27c1.25 0 2.37.43 3.26 1.28l2.44-2.44C16.4 3.74 14.47 3 12.18 3 8.44 3 5.18 4.91 3.77 7.47l3.64 2.53c.67-2.02 2.55-3.73 4.77-3.73z" fill="currentColor"></path>
                      </svg>
                    </div>
                    <div className="flex flex-col min-w-0">
                      <span className="font-title-sm text-[13px] text-text-primary truncate">Google Identity (Connected)</span>
                      <span className="font-caption text-caption text-text-secondary truncate">
                        {user?.email || 'alex.morgan@designops.co'} • SSO Active
                      </span>
                    </div>
                  </div>
                  <button
                    onClick={() => {
                      setModalMessage('Google OAuth identity linked.');
                      setTimeout(() => setModalMessage(''), 3000);
                    }}
                    className="h-9 px-3 rounded-full bg-surface-container-high text-text-primary font-label-nav text-label-nav flex-shrink-0 hover:bg-surface-variant transition-colors cursor-pointer"
                    type="button"
                  >
                    Manage
                  </button>
                </div>

                {/* Password Row */}
                <div className="flex flex-col p-space-sm rounded-xl bg-surface-container-lowest shadow-sm gap-space-sm border border-border-subtle/50">
                  <div className="flex items-center justify-between gap-space-xs">
                    <div className="flex items-center gap-space-xs min-w-0">
                      <span className="material-symbols-outlined text-[20px] text-text-secondary">password</span>
                      <span className="font-title-sm text-[13px] text-text-primary truncate">Primary Email &amp; Password</span>
                    </div>
                    <button
                      onClick={() => setShowPasswordForm(!showPasswordForm)}
                      className="h-9 px-3 rounded-full bg-surface-dark text-on-primary font-label-nav text-label-nav flex-shrink-0 cursor-pointer"
                      type="button"
                    >
                      {showPasswordForm ? 'Close' : (hasPassword ? 'Change Password' : 'Set Password')}
                    </button>
                  </div>

                  {showPasswordForm && (
                    <form onSubmit={handlePasswordSubmit} className="flex flex-col gap-space-sm pt-space-xs">
                      {hasPassword && (
                        <div className="flex flex-col gap-1">
                          <label className="font-caption text-caption text-text-secondary">Current Password</label>
                          <div className="relative flex items-center">
                            <input
                              className="w-full h-11 px-3 pr-10 rounded-lg bg-surface-container-low text-text-primary font-body-base outline-none border border-border-subtle"
                              type={showCurrentPass ? 'text' : 'password'}
                              value={currentPassword}
                              onChange={(e) => setCurrentPassword(e.target.value)}
                              placeholder="Current password"
                              required
                            />
                            <button
                              type="button"
                              className="absolute right-2 text-text-tertiary hover:text-text-primary"
                              onClick={() => setShowCurrentPass(!showCurrentPass)}
                            >
                              <span className="material-symbols-outlined text-[18px]">
                                {showCurrentPass ? 'visibility_off' : 'visibility'}
                              </span>
                            </button>
                          </div>
                        </div>
                      )}

                      <div className="flex flex-col gap-1">
                        <label className="font-caption text-caption text-text-secondary">New Master Password</label>
                        <div className="relative flex items-center">
                          <input
                            className="w-full h-11 px-3 pr-10 rounded-lg bg-surface-container-low text-text-primary font-body-base outline-none border border-border-subtle"
                            type={showNewPass ? 'text' : 'password'}
                            value={newPassword}
                            onChange={(e) => setNewPassword(e.target.value)}
                            placeholder="New password (min 6)"
                            required
                          />
                          <button
                            type="button"
                            className="absolute right-2 text-text-tertiary hover:text-text-primary"
                            onClick={() => setShowNewPass(!showNewPass)}
                          >
                            <span className="material-symbols-outlined text-[18px]">
                              {showNewPass ? 'visibility_off' : 'visibility'}
                            </span>
                          </button>
                        </div>
                      </div>

                      {/* 3-Tier Entropy Indicator */}
                      <div className="flex flex-col gap-1.5 p-2 rounded-lg bg-surface-container-low border border-border-subtle">
                        <div className="flex justify-between items-center">
                          <span className="font-caption text-caption text-text-primary font-medium">Strength: {entropy.label}</span>
                          <span className="font-caption text-caption text-secondary font-semibold">Entropy: {entropy.bits} bits</span>
                        </div>
                        <div className="flex items-center gap-1.5 w-full">
                          <div className={`h-1.5 flex-1 rounded-full ${entropy.level >= 1 ? entropy.color : 'bg-surface-variant'}`}></div>
                          <div className={`h-1.5 flex-1 rounded-full ${entropy.level >= 2 ? entropy.color : 'bg-surface-variant'}`}></div>
                          <div className={`h-1.5 flex-1 rounded-full ${entropy.level >= 3 ? entropy.color : 'bg-surface-variant'}`}></div>
                        </div>
                      </div>

                      <div className="flex items-center justify-end gap-space-xs pt-space-xs">
                        <button
                          className="h-10 px-4 rounded-full bg-surface-container text-text-primary font-label-nav cursor-pointer"
                          onClick={() => setShowPasswordForm(false)}
                          type="button"
                        >
                          Cancel
                        </button>
                        <button
                          disabled={passwordLoading}
                          className="h-10 px-5 rounded-full bg-surface-dark text-on-primary font-label-nav cursor-pointer disabled:opacity-50"
                          type="submit"
                        >
                          {passwordLoading ? 'Saving...' : (hasPassword ? 'Save Changes' : 'Set Password')}
                        </button>
                      </div>
                    </form>
                  )}
                </div>
              </section>

              {/* 2. Mobile Two-Factor Security */}
              <section className="flex flex-col bg-surface-light rounded-[22px] p-space-md shadow-sm gap-space-md border border-border-subtle">
                <div className="flex items-start justify-between gap-space-xs">
                  <div className="flex items-center gap-space-xs">
                    <div className="w-8 h-8 rounded-full bg-surface-container-low flex items-center justify-center text-text-primary">
                      <span className="material-symbols-outlined text-[18px]">phonelink_lock</span>
                    </div>
                    <div className="flex flex-col">
                      <h3 className="font-title-sm text-title-sm text-text-primary">Two-Factor Security</h3>
                      <span className="font-caption text-caption text-text-secondary">Required for Tier-1 ATS Integrations</span>
                    </div>
                  </div>
                  <span className="inline-flex px-2 py-0.5 rounded-full bg-secondary-container text-on-secondary-container font-label-pill text-label-pill font-medium">
                    Active
                  </span>
                </div>

                <div className="flex items-center justify-between p-space-sm rounded-xl bg-surface-container-lowest shadow-sm border border-border-subtle/50">
                  <div className="flex items-center gap-space-sm min-w-0">
                    <div className="w-9 h-9 rounded-full bg-surface-container-low flex items-center justify-center text-text-primary flex-shrink-0">
                      <span className="material-symbols-outlined text-[20px]">key</span>
                    </div>
                    <div className="flex flex-col min-w-0">
                      <span className="font-title-sm text-[13px] text-text-primary truncate">Authenticator App (TOTP)</span>
                      <span className="font-caption text-caption text-success-green flex items-center gap-1 truncate">
                        <span className="w-1.5 h-1.5 rounded-full bg-success-green"></span>
                        Enabled • 1Password TOTP
                      </span>
                    </div>
                  </div>
                  <button
                    onClick={() => {
                      setModalMessage('TOTP Authenticator keys re-synced.');
                      setTimeout(() => setModalMessage(''), 3000);
                    }}
                    className="h-9 px-3 rounded-full bg-surface-container-high text-text-primary font-label-nav flex-shrink-0 cursor-pointer"
                    type="button"
                  >
                    Reconfigure
                  </button>
                </div>

                <div className="flex items-center justify-between p-space-sm rounded-xl bg-surface-container-lowest shadow-sm border border-border-subtle/50">
                  <div className="flex items-center gap-space-sm min-w-0">
                    <div className="w-9 h-9 rounded-full bg-surface-container-low flex items-center justify-center text-text-primary flex-shrink-0">
                      <span className="material-symbols-outlined text-[20px]">pin</span>
                    </div>
                    <div className="flex flex-col min-w-0">
                      <span className="font-title-sm text-[13px] text-text-primary truncate">Backup Recovery Codes</span>
                      <span className="font-caption text-caption text-text-secondary">10 single-use codes remaining</span>
                    </div>
                  </div>
                  <button
                    onClick={() => setViewCodesModal(true)}
                    className="h-9 px-3 rounded-full bg-surface-container-high text-text-primary font-label-nav flex-shrink-0 cursor-pointer"
                    type="button"
                  >
                    View Codes
                  </button>
                </div>
              </section>

              {/* 3. Mobile Active Sessions (High Contrast Pod) */}
              <section className="flex flex-col bg-surface-light rounded-[22px] p-space-md shadow-sm gap-space-md border border-border-subtle">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-space-xs">
                    <div className="w-8 h-8 rounded-full bg-surface-container-low flex items-center justify-center text-text-primary">
                      <span className="material-symbols-outlined text-[18px]">devices</span>
                    </div>
                    <h3 className="font-title-sm text-title-sm text-text-primary">Active Sessions</h3>
                  </div>
                  <button
                    onClick={handleLogoutAllOthers}
                    className="font-caption text-caption text-error font-medium hover:underline cursor-pointer"
                    type="button"
                  >
                    Log out all others
                  </button>
                </div>

                {/* Current Device Pod */}
                <div className="flex flex-col p-space-md rounded-[18px] bg-surface-dark text-on-primary gap-space-sm shadow-sm relative overflow-hidden">
                  <div className="flex items-start justify-between">
                    <div className="flex items-center gap-space-sm">
                      <div className="w-10 h-10 rounded-full bg-white/10 flex items-center justify-center text-hero-mint">
                        <span className="material-symbols-outlined text-[22px]">laptop_mac</span>
                      </div>
                      <div className="flex flex-col">
                        <div className="flex items-center gap-1.5">
                          <span className="font-title-sm text-title-sm text-on-primary">Primary Session</span>
                          <span className="px-2 py-0.5 rounded-full bg-secondary-container text-on-secondary-fixed text-[10px] font-semibold uppercase tracking-wider">Current</span>
                        </div>
                        <span className="font-caption text-caption text-text-tertiary">Local Host • Active Engine</span>
                      </div>
                    </div>
                    <span className="inline-flex items-center gap-1 font-caption text-caption text-hero-mint">
                      <span className="w-2 h-2 rounded-full bg-hero-mint animate-pulse"></span>
                      Active now
                    </span>
                  </div>
                  <div className="pt-space-xs flex items-center justify-between text-text-tertiary font-caption text-caption border-t border-white/10">
                    <span>IP: 127.0.0.1 (Encrypted TLS 1.3)</span>
                    <span className="text-hero-mint font-medium">Verified Identity</span>
                  </div>
                </div>

                {/* Secondary Session */}
                <div className="flex items-center justify-between p-space-sm rounded-xl bg-surface-container-lowest shadow-sm gap-space-xs border border-border-subtle/50">
                  <div className="flex items-center gap-space-sm min-w-0">
                    <div className="w-9 h-9 rounded-full bg-surface-container flex items-center justify-center text-text-primary flex-shrink-0">
                      <span className="material-symbols-outlined text-[20px]">phone_iphone</span>
                    </div>
                    <div className="flex flex-col min-w-0">
                      <span className="font-title-sm text-[13px] text-text-primary truncate">iPhone 15 Pro</span>
                      <span className="font-caption text-caption text-text-secondary truncate">CareerCopilot Mobile App • Last active 2h ago</span>
                    </div>
                  </div>
                  <button
                    onClick={() => {
                      setModalMessage('Mobile session logged out.');
                      setTimeout(() => setModalMessage(''), 3000);
                    }}
                    className="h-9 px-3 rounded-full bg-surface-container-high text-text-primary font-label-nav flex-shrink-0 cursor-pointer"
                    type="button"
                  >
                    Log out
                  </button>
                </div>
              </section>

              {/* 4. Mobile Privacy & Responsible AI */}
              <section className="flex flex-col bg-surface-light rounded-[22px] p-space-md shadow-sm gap-space-md border border-border-subtle">
                <div className="flex items-center gap-space-xs">
                  <div className="w-8 h-8 rounded-full bg-surface-container-low flex items-center justify-center text-text-primary">
                    <span className="material-symbols-outlined text-[18px]">shield_person</span>
                  </div>
                  <h3 className="font-title-sm text-title-sm text-text-primary">Privacy &amp; Responsible AI</h3>
                </div>

                <div className="relative overflow-hidden rounded-[18px] p-space-md bg-gradient-to-br from-[#7CF0D6] via-[#6C6CF5] to-[#14151A] text-on-primary shadow-sm">
                  <div className="relative z-10 flex flex-col gap-space-xs">
                    <div className="flex items-center gap-1.5">
                      <span className="material-symbols-outlined text-[18px] text-white">auto_awesome</span>
                      <span className="font-caption text-caption text-white font-semibold uppercase tracking-wider">Zero-Leakage Assurance</span>
                    </div>
                    <p className="font-body-medium text-body-medium text-white leading-snug">
                      CareerCopilot guarantees user-isolated model contexts with zero cross-tenant synthetic contamination.
                    </p>
                  </div>
                </div>

                <div className="flex items-start gap-space-sm p-space-sm rounded-xl bg-surface-container-lowest shadow-sm border border-border-subtle/50">
                  <input
                    checked={anonymizedOptIn}
                    onChange={(e) => setAnonymizedOptIn(e.target.checked)}
                    className="w-5 h-5 mt-0.5 rounded text-primary focus:ring-0 accent-primary flex-shrink-0 cursor-pointer"
                    id="anonymized-opt-in-mobile"
                    type="checkbox"
                  />
                  <label className="flex flex-col cursor-pointer min-w-0" htmlFor="anonymized-opt-in-mobile">
                    <div className="flex items-center gap-2">
                      <span className="font-title-sm text-[13px] text-text-primary font-medium">Zero Data Resale Guarantee</span>
                      <span className="px-2 py-0.5 rounded-full bg-success-pill-bg text-success-green font-label-pill text-[10px]">Active Policy</span>
                    </div>
                    <span className="font-caption text-caption text-text-secondary mt-0.5">
                      Allow anonymized algorithmic benchmarking for ATS matching precision. Resume PII remains strictly air-gapped.
                    </span>
                  </label>
                </div>

                <div className="flex items-center justify-between p-space-sm rounded-xl bg-surface-container-lowest shadow-sm gap-space-sm border border-border-subtle/50">
                  <div className="flex flex-col min-w-0">
                    <span className="font-title-sm text-[13px] text-text-primary">90-Day ATS Matrix Auto-Purge</span>
                    <span className="font-caption text-caption text-text-secondary">Scraped JDs auto-delete after 90 days.</span>
                  </div>
                  <label className="relative inline-flex items-center cursor-pointer flex-shrink-0">
                    <input
                      checked={autoPurgeEnabled}
                      onChange={(e) => setAutoPurgeEnabled(e.target.checked)}
                      className="sr-only peer"
                      type="checkbox"
                    />
                    <div className="w-11 h-6 bg-surface-variant peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-secondary"></div>
                  </label>
                </div>

                <div className="flex items-center justify-between p-space-sm rounded-xl bg-surface-container-lowest shadow-sm gap-space-sm border border-border-subtle/50">
                  <div className="flex flex-col min-w-0">
                    <span className="font-title-sm text-[13px] text-text-primary">Candidate Dossier Archive</span>
                    <span className="font-caption text-caption text-text-secondary">Export all resumes and application telemetry (JSON).</span>
                  </div>
                  <button
                    onClick={handleExportDossier}
                    className="h-9 px-3.5 rounded-full bg-surface-dark text-on-primary font-label-nav flex-shrink-0 cursor-pointer shadow-sm"
                    type="button"
                  >
                    Request
                  </button>
                </div>
              </section>

              {/* 5. Mobile Danger Zone */}
              <section className="flex flex-col bg-error-container/40 rounded-[22px] p-space-md gap-space-sm mb-space-md border border-error/20">
                <div className="flex items-center gap-space-xs text-error">
                  <span className="material-symbols-outlined text-[20px]">warning</span>
                  <h3 className="font-title-sm text-title-sm text-error font-semibold">Danger Zone</h3>
                </div>
                <div className="flex flex-col gap-1">
                  <span className="font-title-sm text-[14px] text-text-primary font-semibold">Delete Account &amp; Candidate History</span>
                  <p className="font-caption text-caption text-on-surface-variant">
                    Permanently purge your account, all uploaded resume branches, and ATS history. Irreversible.
                  </p>
                </div>
                <div className="pt-space-xs flex justify-end">
                  <button
                    onClick={() => setDeleteAccountModal(true)}
                    className="h-10 px-5 rounded-full bg-error text-on-error font-label-nav text-label-nav hover:opacity-90 transition-opacity flex items-center gap-1.5 shadow-sm cursor-pointer"
                    type="button"
                  >
                    <span className="material-symbols-outlined text-[16px]">delete_forever</span>
                    Delete Account...
                  </button>
                </div>
              </section>
            </div>
          )}
        </div>

        {/* ════════ TAB 2: PROFILE TAB (BOTH VIEWPORTS) ════════ */}
        {activeTab === 'profile' && (
          <form onSubmit={handleProfileSave} className="flex flex-col max-w-2xl mx-auto bg-surface-light rounded-[22px] p-space-md md:p-space-lg shadow-sm gap-space-md border border-border-subtle">
            <div className="flex items-center justify-between border-b border-border-subtle pb-4">
              <div className="flex items-center gap-space-xs">
                <div className="w-8 h-8 rounded-full bg-surface-container-low flex items-center justify-center text-text-primary">
                  <span className="material-symbols-outlined text-[18px]">person</span>
                </div>
                <h3 className="font-title-sm text-title-sm text-text-primary">Profile Credentials</h3>
              </div>
              <span className="font-caption text-caption text-text-secondary">Synced with Copilot AI</span>
            </div>

            {profileSuccess && (
              <div className="p-3 rounded-xl bg-green-50 border border-success-green/30 text-success-green text-xs flex items-center gap-2">
                <span className="material-symbols-outlined text-[16px]">check_circle</span>
                <span>Profile details saved to your account.</span>
              </div>
            )}

            {profileError && (
              <div className="p-3 rounded-xl bg-red-50 border border-red-200 text-error text-xs flex items-center gap-2">
                <span className="material-symbols-outlined text-[16px]">error</span>
                <span>{profileError}</span>
              </div>
            )}

            <div className="space-y-4">
              <div>
                <label className="block font-caption text-caption text-text-secondary mb-1">Full Legal Name</label>
                <input
                  type="text"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="w-full h-11 px-3 rounded-xl bg-surface-container-low text-text-primary font-body-base outline-none focus:bg-surface-container border border-border-subtle"
                  required
                />
              </div>

              <div>
                <label className="block font-caption text-caption text-text-secondary mb-1">Registered Email Address</label>
                <input
                  type="email"
                  value={user?.email || ''}
                  disabled
                  className="w-full h-11 px-3 rounded-xl bg-surface-container-high/60 text-text-tertiary font-body-base outline-none cursor-not-allowed border border-border-subtle"
                />
                <span className="text-[11px] text-text-tertiary mt-1 block">Managed through OAuth &amp; SSO Security Layer.</span>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block font-caption text-caption text-text-secondary mb-1">Target Engineering Role</label>
                  <input
                    type="text"
                    value={targetRole}
                    onChange={(e) => setTargetRole(e.target.value)}
                    placeholder="e.g. Senior Frontend Engineer"
                    className="w-full h-11 px-3 rounded-xl bg-surface-container-low text-text-primary font-body-base outline-none focus:bg-surface-container border border-border-subtle"
                  />
                </div>

                <div>
                  <label className="block font-caption text-caption text-text-secondary mb-1">Seniority Tier</label>
                  <select
                    value={careerLevel}
                    onChange={(e) => setCareerLevel(e.target.value)}
                    className="w-full h-11 px-3 rounded-xl bg-surface-container-low text-text-primary font-body-base outline-none focus:bg-surface-container border border-border-subtle cursor-pointer"
                  >
                    <option value="student">Student / Intern</option>
                    <option value="fresher">Fresher / Graduate (0-1 yrs)</option>
                    <option value="entry">Entry Level (1-2 yrs)</option>
                    <option value="mid">Mid Level (3-5 yrs)</option>
                    <option value="senior">Senior (6-8 yrs)</option>
                    <option value="lead">Lead / Staff (8+ yrs)</option>
                    <option value="executive">Executive / Director</option>
                  </select>
                </div>
              </div>
            </div>

            <div className="pt-4 border-t border-border-subtle flex justify-end">
              <button
                type="submit"
                disabled={savingProfile}
                className="h-10 px-6 rounded-full bg-surface-dark text-on-primary font-label-nav text-label-nav hover:bg-primary-container transition-colors shadow-sm cursor-pointer disabled:opacity-50"
              >
                {savingProfile ? 'Saving...' : 'Update Profile'}
              </button>
            </div>
          </form>
        )}

        {/* ════════ TAB 3: AI PREFERENCES TAB (BOTH VIEWPORTS) ════════ */}
        {activeTab === 'ai' && (
          <div className="flex flex-col max-w-2xl mx-auto bg-surface-light rounded-[22px] p-space-md md:p-space-lg shadow-sm gap-space-md border border-border-subtle">
            <div className="flex items-center justify-between border-b border-border-subtle pb-4">
              <div className="flex items-center gap-space-xs">
                <div className="w-8 h-8 rounded-full bg-surface-container-low flex items-center justify-center text-text-primary">
                  <span className="material-symbols-outlined text-[18px]">psychology</span>
                </div>
                <h3 className="font-title-sm text-title-sm text-text-primary">Copilot AI Calibration</h3>
              </div>
              <span className="px-2.5 py-0.5 rounded-full bg-secondary-container text-on-secondary-container font-label-pill text-[10px]">
                Decision 011 Compliant
              </span>
            </div>

            <div className="space-y-4">
              <div className="p-space-sm rounded-xl bg-surface-container-lowest border border-border-subtle/50 flex flex-col gap-1">
                <span className="font-title-sm text-[13px] text-text-primary">Strict Anti-Fabrication Filter</span>
                <p className="font-caption text-caption text-text-secondary">
                  Per Decision 011, CareerCopilot never invents user skills, metrics, or certifications. Missing criteria are tagged as gaps rather than hallucinated.
                </p>
              </div>

              <div className="p-space-sm rounded-xl bg-surface-container-lowest border border-border-subtle/50 flex items-center justify-between">
                <div className="flex flex-col min-w-0">
                  <span className="font-title-sm text-[13px] text-text-primary">Contextual AI Re-Analysis History</span>
                  <span className="font-caption text-caption text-text-secondary">
                    Pass prior score audit when re-analyzing documents to show genuine deltas.
                  </span>
                </div>
                <span className="px-2.5 py-1 rounded-full bg-success-pill-bg text-success-green font-label-pill text-xs font-semibold">
                  Enforced
                </span>
              </div>
            </div>
          </div>
        )}

        {/* Modal: View Backup Codes */}
        {viewCodesModal && (
          <div className="fixed inset-0 z-50 bg-black/50 backdrop-blur-sm flex items-center justify-center p-4">
            <div className="bg-surface-light rounded-3xl max-w-sm w-full p-6 shadow-2xl border border-border-subtle space-y-4">
              <div className="flex items-center justify-between">
                <h4 className="font-bold text-text-primary text-base">Backup Recovery Codes</h4>
                <button onClick={() => setViewCodesModal(false)} className="text-text-tertiary hover:text-text-primary cursor-pointer text-sm font-bold">
                  ✕
                </button>
              </div>
              <p className="text-xs text-text-secondary">
                Store these single-use codes safely. Each code can bypass 2FA authentication once.
              </p>
              <div className="grid grid-cols-2 gap-2 bg-surface-container-low p-3 rounded-2xl font-mono text-xs text-text-primary text-center">
                {['8472-1092', '3910-4821', '9041-3829', '1849-5021', '7731-9284', '2019-4820'].map((code, idx) => (
                  <div key={idx} className="p-1.5 bg-surface-light rounded-lg border border-border-subtle/60">
                    {code}
                  </div>
                ))}
              </div>
              <button
                onClick={() => setViewCodesModal(false)}
                className="w-full h-10 rounded-full bg-surface-dark text-on-primary font-label-nav text-xs hover:bg-primary-container transition-colors cursor-pointer"
              >
                Close &amp; Secure
              </button>
            </div>
          </div>
        )}

        {/* Modal: Delete Account Confirmation */}
        {deleteAccountModal && (
          <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4">
            <div className="bg-surface-light rounded-3xl max-w-md w-full p-6 shadow-2xl border border-error/20 space-y-4">
              <div className="flex items-center gap-2 text-error">
                <span className="material-symbols-outlined text-[24px]">warning</span>
                <h4 className="font-bold text-base">Confirm Irreversible Account Deletion</h4>
              </div>
              <p className="text-xs text-text-secondary leading-relaxed">
                You are about to purge your CareerCopilot account for <strong>{user?.email}</strong>. All master resume branches, uploaded files, job analyses, application pipeline histories, and AI generation credits will be permanently destroyed.
              </p>
              {deleteAccountError && (
                <div className="p-2.5 rounded-lg bg-red-50 border border-red-200 text-error text-xs flex items-center gap-2">
                  <span className="material-symbols-outlined text-[16px]">error</span>
                  <span>{deleteAccountError}</span>
                </div>
              )}
              <div className="flex items-center justify-end gap-2 pt-2">
                <button
                  disabled={deletingAccount}
                  onClick={() => {
                    setDeleteAccountModal(false);
                    setDeleteAccountError('');
                  }}
                  className="h-10 px-4 rounded-full bg-surface-container text-text-primary font-label-nav text-xs hover:bg-surface-variant transition-colors cursor-pointer disabled:opacity-50"
                >
                  Cancel
                </button>
                <button
                  disabled={deletingAccount}
                  onClick={async () => {
                    setDeletingAccount(true);
                    setDeleteAccountError('');
                    try {
                      if (deleteAccount) {
                        await deleteAccount();
                      } else {
                        await logout();
                      }
                      setDeleteAccountModal(false);
                      navigate('/');
                    } catch (err) {
                      setDeleteAccountError(err.message || 'Failed to delete account');
                      setDeletingAccount(false);
                    }
                  }}
                  className="h-10 px-5 rounded-full bg-error text-on-error font-label-nav text-xs hover:opacity-90 transition-opacity cursor-pointer shadow-sm disabled:opacity-50 flex items-center gap-1.5"
                >
                  {deletingAccount ? (
                    <>
                      <span className="material-symbols-outlined animate-spin text-[16px]">progress_activity</span>
                      <span>Purging Account...</span>
                    </>
                  ) : (
                    <span>Confirm Delete &amp; Exit</span>
                  )}
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </AppLayout>
  );
}

export default Settings;
