import React, { useEffect, useState } from 'react';
import { Eye, EyeOff, ArrowRight, Lock, Mail, CheckCircle2, User, ShieldCheck } from 'lucide-react';
import { GENERATED_IMAGES } from '../../data/mockData';
import { SafeImage } from '../ui/SafeImage';
import { Modal } from '../ui/Modal';

interface LoginViewProps {
  onLogin: (email: string) => void;
}

const API_ADMIN_AUTH = 'https://parlour-backend-a2c7.onrender.com/api/admin/auth';

export const LoginView: React.FC<LoginViewProps> = ({ onLogin }) => {
  const [checkingSetup, setCheckingSetup] = useState(true);
  const [hasAdmin, setHasAdmin] = useState(true);

  // Shared / Login states
  const [ownerName, setOwnerName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [rememberMe, setRememberMe] = useState(true);
  const [error, setError] = useState('');
  const [infoBanner, setInfoBanner] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Forgot / Update Password states
  const [forgotOpen, setForgotOpen] = useState(false);
  const [resetEmail, setResetEmail] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmNewPassword, setConfirmNewPassword] = useState('');
  const [showNewPassword, setShowNewPassword] = useState(false);
  const [resetDone, setResetDone] = useState(false);
  const [resetError, setResetError] = useState('');
  const [isResetting, setIsResetting] = useState(false);

  useEffect(() => {
    let isMounted = true;
    async function checkAuthStatus() {
      try {
        const res = await fetch(`${API_ADMIN_AUTH}/status`);
        if (res.ok) {
          const data = await res.json();
          if (isMounted) {
            setHasAdmin(Boolean(data.hasAdmin));
          }
        }
      } catch (err) {
        console.warn('Could not verify admin setup status:', err);
      } finally {
        if (isMounted) setCheckingSetup(false);
      }
    }
    checkAuthStatus();
    return () => {
      isMounted = false;
    };
  }, []);

  // 1st-Time Account Creation Handler
  const handleCreateAccount = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setInfoBanner('');

    if (!ownerName.trim()) {
      setError('Please enter the studio owner or admin name.');
      return;
    }
    if (!email.trim() || !email.includes('@')) {
      setError('Please enter a valid admin email address.');
      return;
    }
    if (password.length < 6) {
      setError('Password must be at least 6 characters.');
      return;
    }
    if (password !== confirmPassword) {
      setError('Passwords do not match.');
      return;
    }

    setIsSubmitting(true);
    try {
      const res = await fetch(`${API_ADMIN_AUTH}/setup`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: ownerName.trim(),
          email: email.trim(),
          password,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.message || 'Could not create admin account.');
        return;
      }

      setHasAdmin(true);
      setPassword('');
      setConfirmPassword('');
      setInfoBanner('Admin account created and saved. Sign in with your new credentials.');
    } catch {
      setError('Unable to connect to the backend server. Ensure node server.js is running.');
    } finally {
      setIsSubmitting(false);
    }
  };

  // Existing Admin Login Handler
  const handleLoginSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setInfoBanner('');

    if (!email.trim() || !email.includes('@')) {
      setError('Please enter a valid admin email address.');
      return;
    }
    if (!password.trim()) {
      setError('Please enter your password.');
      return;
    }

    setIsSubmitting(true);
    try {
      const res = await fetch(`${API_ADMIN_AUTH}/login`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          email: email.trim(),
          password,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.message || 'Invalid email or password.');
        return;
      }

      if (rememberMe) {
        localStorage.setItem('aurora_admin_email', data.email);
      } else {
        localStorage.removeItem('aurora_admin_email');
      }

      onLogin(data.email);
    } catch {
      setError('Unable to connect to the backend server. Ensure node server.js is running.');
    } finally {
      setIsSubmitting(false);
    }
  };

  // Forgot Password -> Direct Password Update Handler
  const handleResetSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setResetError('');

    if (!resetEmail.trim() || !resetEmail.includes('@')) {
      setResetError('Enter your registered admin email address.');
      return;
    }
    if (newPassword.length < 6) {
      setResetError('New password must be at least 6 characters.');
      return;
    }
    if (newPassword !== confirmNewPassword) {
      setResetError('New passwords do not match.');
      return;
    }

    setIsResetting(true);
    try {
      const res = await fetch(`${API_ADMIN_AUTH}/reset-password`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          email: resetEmail.trim(),
          newPassword,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setResetError(data.message || 'Failed to update password.');
        return;
      }

      setEmail(resetEmail.trim());
      setPassword('');
      setResetDone(true);
    } catch {
      setResetError('Unable to connect to the backend server.');
    } finally {
      setIsResetting(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#FAF7F4] grid grid-cols-1 lg:grid-cols-12">
      {/* Editorial Salon Showcase Column */}
      <div className="relative hidden lg:block lg:col-span-6 xl:col-span-7 overflow-hidden bg-[#2B1D17]">
        <SafeImage
          src={GENERATED_IMAGES.hero}
          alt="Atelier Velour interior styling sanctuary"
          className="w-full h-full object-cover"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-[#2B1D17]/85 via-[#2B1D17]/30 to-[#2B1D17]/15" />
        <div className="absolute inset-x-0 bottom-0 p-12 text-[#FAF7F4] max-w-2xl">
          <p className="text-xs tracking-wide text-[#EBD5D5] mb-3">
            Aurora Atelier · Studio Operations
          </p>
          <h1 className="text-4xl xl:text-5xl font-semibold font-editorial leading-tight text-balance">
            Curate every service, seasonal offer, and guest appointment from one calm workspace.
          </h1>
          <p className="text-sm text-[#EFE7DF]/85 mt-4 leading-relaxed max-w-lg">
            Designed exclusively for the studio director to manage customer-facing catalog details,
            three-seat slot capacity, and studio financials.
          </p>
        </div>
      </div>

      {/* Admin Sign-In / First-Time Setup Column */}
      <div className="lg:col-span-6 xl:col-span-5 flex items-center justify-center p-6 sm:p-10 lg:p-14">
        <div className="w-full max-w-md space-y-8">
          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <span className="text-2xl font-semibold font-editorial text-[#2B1D17]">
                Aurora Atelier
              </span>
              <span className="text-xs text-[#78655B]">Admin Console</span>
            </div>
            <h2 className="text-3xl font-semibold font-editorial text-[#2B1D17] pt-3">
              {checkingSetup
                ? 'Checking Console...'
                : hasAdmin
                ? 'Owner Sign In'
                : 'Create Admin Account'}
            </h2>
            <p className="text-sm text-[#6B5B53]">
              {checkingSetup
                ? 'Verifying studio owner credentials...'
                : hasAdmin
                ? 'Sign in with your registered administrator email and password.'
                : 'First-time setup: create your permanent owner email and password to secure the studio console.'}
            </p>
          </div>

          {checkingSetup ? (
            <div className="bg-white border border-[#E5DCD2] rounded-xl p-8 text-center text-sm text-[#6B5B53]">
              Connecting to studio database...
            </div>
          ) : !hasAdmin ? (
            /* FIRST-TIME ADMIN ACCOUNT SETUP FORM */
            <form
              onSubmit={handleCreateAccount}
              className="bg-white border border-[#E5DCD2] rounded-xl p-6 sm:p-7 space-y-5"
            >
              <div className="flex items-center gap-2 px-3 py-2 rounded-lg bg-[#FAF7F4] border border-[#E5DCD2] text-xs text-[#5A473E]">
                <ShieldCheck className="w-4 h-4 text-[#9B6364] shrink-0" />
                <span>One-time owner registration. Only these credentials will have access.</span>
              </div>

              {error && (
                <div
                  role="alert"
                  className="px-3.5 py-2.5 rounded-lg bg-[#FCF0F1] border border-[#EBCBD0] text-xs font-medium text-[#9E3B42]"
                >
                  {error}
                </div>
              )}

              <div className="space-y-1.5">
                <label htmlFor="setup-name" className="block text-xs font-medium text-[#5A473E]">
                  Owner / Admin Name *
                </label>
                <div className="relative">
                  <User className="w-4 h-4 text-[#8B766B] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                  <input
                    id="setup-name"
                    type="text"
                    value={ownerName}
                    onChange={(e) => setOwnerName(e.target.value)}
                    placeholder="e.g., Meera Krishnan"
                    className="w-full pl-10 pr-3.5 py-2.5 text-sm bg-[#FAF7F4] border border-[#DED3C8] rounded-lg text-[#2B1D17] placeholder:text-[#9D8B81] focus:outline-none focus:border-[#9B6364] focus:bg-white transition-colors"
                  />
                </div>
              </div>

              <div className="space-y-1.5">
                <label htmlFor="setup-email" className="block text-xs font-medium text-[#5A473E]">
                  Admin Email *
                </label>
                <div className="relative">
                  <Mail className="w-4 h-4 text-[#8B766B] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                  <input
                    id="setup-email"
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="owner@auroraatelier.in"
                    autoComplete="email"
                    className="w-full pl-10 pr-3.5 py-2.5 text-sm bg-[#FAF7F4] border border-[#DED3C8] rounded-lg text-[#2B1D17] placeholder:text-[#9D8B81] focus:outline-none focus:border-[#9B6364] focus:bg-white transition-colors"
                  />
                </div>
              </div>

              <div className="space-y-1.5">
                <label htmlFor="setup-password" className="block text-xs font-medium text-[#5A473E]">
                  Create Password *
                </label>
                <div className="relative">
                  <Lock className="w-4 h-4 text-[#8B766B] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                  <input
                    id="setup-password"
                    type={showPassword ? 'text' : 'password'}
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="Minimum 6 characters"
                    autoComplete="new-password"
                    className="w-full pl-10 pr-10 py-2.5 text-sm bg-[#FAF7F4] border border-[#DED3C8] rounded-lg text-[#2B1D17] placeholder:text-[#9D8B81] focus:outline-none focus:border-[#9B6364] focus:bg-white transition-colors"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword((prev) => !prev)}
                    aria-label={showPassword ? 'Hide password' : 'Show password'}
                    className="absolute right-3 top-1/2 -translate-y-1/2 p-1 text-[#78655B] hover:text-[#2B1D17] transition-colors"
                  >
                    {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
              </div>

              <div className="space-y-1.5">
                <label
                  htmlFor="setup-confirm-password"
                  className="block text-xs font-medium text-[#5A473E]"
                >
                  Confirm Password *
                </label>
                <div className="relative">
                  <Lock className="w-4 h-4 text-[#8B766B] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                  <input
                    id="setup-confirm-password"
                    type={showPassword ? 'text' : 'password'}
                    value={confirmPassword}
                    onChange={(e) => setConfirmPassword(e.target.value)}
                    placeholder="Re-enter your password"
                    autoComplete="new-password"
                    className="w-full pl-10 pr-3.5 py-2.5 text-sm bg-[#FAF7F4] border border-[#DED3C8] rounded-lg text-[#2B1D17] placeholder:text-[#9D8B81] focus:outline-none focus:border-[#9B6364] focus:bg-white transition-colors"
                  />
                </div>
              </div>

              <button
                type="submit"
                disabled={isSubmitting}
                className="w-full flex items-center justify-center gap-2 px-4 py-2.5 text-sm font-medium text-white bg-[#3D2720] rounded-lg hover:bg-[#2B1D17] disabled:opacity-60 transition-colors"
              >
                <span>{isSubmitting ? 'Saving Account...' : 'Create Admin Account'}</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </form>
          ) : (
            /* REGISTERED ADMIN SIGN-IN FORM */
            <form
              onSubmit={handleLoginSubmit}
              className="bg-white border border-[#E5DCD2] rounded-xl p-6 sm:p-7 space-y-5"
            >
              {infoBanner && (
                <div className="px-3.5 py-2.5 rounded-lg bg-[#EFF7F2] border border-[#CBE3D4] text-xs font-medium text-[#216142]">
                  {infoBanner}
                </div>
              )}

              {error && (
                <div
                  role="alert"
                  className="px-3.5 py-2.5 rounded-lg bg-[#FCF0F1] border border-[#EBCBD0] text-xs font-medium text-[#9E3B42]"
                >
                  {error}
                </div>
              )}

              <div className="space-y-1.5">
                <label htmlFor="admin-email" className="block text-xs font-medium text-[#5A473E]">
                  Admin Email
                </label>
                <div className="relative">
                  <Mail className="w-4 h-4 text-[#8B766B] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                  <input
                    id="admin-email"
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="Enter your registered admin email"
                    autoComplete="email"
                    className="w-full pl-10 pr-3.5 py-2.5 text-sm bg-[#FAF7F4] border border-[#DED3C8] rounded-lg text-[#2B1D17] placeholder:text-[#9D8B81] focus:outline-none focus:border-[#9B6364] focus:bg-white transition-colors"
                  />
                </div>
              </div>

              <div className="space-y-1.5">
                <div className="flex items-center justify-between">
                  <label
                    htmlFor="admin-password"
                    className="block text-xs font-medium text-[#5A473E]"
                  >
                    Password
                  </label>
                  <button
                    type="button"
                    onClick={() => {
                      setResetEmail(email);
                      setNewPassword('');
                      setConfirmNewPassword('');
                      setResetDone(false);
                      setResetError('');
                      setForgotOpen(true);
                    }}
                    className="text-xs font-medium text-[#9B6364] hover:text-[#2B1D17] transition-colors"
                  >
                    Forgot password?
                  </button>
                </div>
                <div className="relative">
                  <Lock className="w-4 h-4 text-[#8B766B] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                  <input
                    id="admin-password"
                    type={showPassword ? 'text' : 'password'}
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="Enter your password"
                    autoComplete="current-password"
                    className="w-full pl-10 pr-10 py-2.5 text-sm bg-[#FAF7F4] border border-[#DED3C8] rounded-lg text-[#2B1D17] placeholder:text-[#9D8B81] focus:outline-none focus:border-[#9B6364] focus:bg-white transition-colors"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword((prev) => !prev)}
                    aria-label={showPassword ? 'Hide password' : 'Show password'}
                    className="absolute right-3 top-1/2 -translate-y-1/2 p-1 text-[#78655B] hover:text-[#2B1D17] transition-colors"
                  >
                    {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
              </div>

              <div className="flex items-center justify-between pt-0.5">
                <label className="inline-flex items-center gap-2 text-xs text-[#5A473E] cursor-pointer">
                  <input
                    type="checkbox"
                    checked={rememberMe}
                    onChange={(e) => setRememberMe(e.target.checked)}
                    className="rounded border-[#C9B9AA] text-[#3D2720] focus:ring-[#B57C7D]"
                  />
                  <span>Keep session active on this device</span>
                </label>
              </div>

              <button
                type="submit"
                disabled={isSubmitting}
                className="w-full flex items-center justify-center gap-2 px-4 py-2.5 text-sm font-medium text-white bg-[#3D2720] rounded-lg hover:bg-[#2B1D17] disabled:opacity-60 transition-colors"
              >
                <span>{isSubmitting ? 'Signing in...' : 'Sign In to Dashboard'}</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </form>
          )}

          <p className="text-xs text-[#8B766B] text-center">
            Private Owner Portal · Changes sync to the customer website catalog
          </p>
        </div>
      </div>

      {/* Forgot Password -> Update Password Modal */}
      <Modal
        open={forgotOpen}
        onClose={() => setForgotOpen(false)}
        title="Update Admin Password"
        subtitle="Verify your registered owner email to set a new sign-in password."
        maxWidthClass="max-w-md"
      >
        {resetDone ? (
          <div className="space-y-4 text-center py-3">
            <div className="w-11 h-11 rounded-xl bg-[#EFF7F2] text-[#216142] flex items-center justify-center mx-auto">
              <CheckCircle2 className="w-5 h-5" />
            </div>
            <div className="space-y-1">
              <h4 className="text-base font-semibold text-[#2B1D17]">Password Updated</h4>
              <p className="text-xs text-[#6B5B53] leading-relaxed">
                Your admin password for{' '}
                <span className="font-medium text-[#2B1D17]">{resetEmail}</span> has been updated.
                Use your new password to sign in.
              </p>
            </div>
            <button
              type="button"
              onClick={() => {
                setForgotOpen(false);
                setInfoBanner('Password updated. Sign in with your new password.');
              }}
              className="px-4 py-2 text-sm font-medium text-white bg-[#3D2720] rounded-lg hover:bg-[#2B1D17] transition-colors"
            >
              Return to Sign In
            </button>
          </div>
        ) : (
          <form onSubmit={handleResetSubmit} className="space-y-4">
            {resetError && (
              <p className="text-xs text-[#9E3B42] bg-[#FCF0F1] border border-[#EBCBD0] rounded-lg px-3 py-2">
                {resetError}
              </p>
            )}

            <div className="space-y-1.5">
              <label htmlFor="reset-email" className="block text-xs font-medium text-[#5A473E]">
                Registered Owner Email *
              </label>
              <input
                id="reset-email"
                type="email"
                value={resetEmail}
                onChange={(e) => setResetEmail(e.target.value)}
                placeholder="Enter your registered admin email"
                className="w-full px-3.5 py-2.5 text-sm bg-[#FAF7F4] border border-[#DED3C8] rounded-lg text-[#2B1D17] focus:outline-none focus:border-[#9B6364] focus:bg-white"
              />
            </div>

            <div className="space-y-1.5">
              <label htmlFor="new-password" className="block text-xs font-medium text-[#5A473E]">
                New Password *
              </label>
              <div className="relative">
                <input
                  id="new-password"
                  type={showNewPassword ? 'text' : 'password'}
                  value={newPassword}
                  onChange={(e) => setNewPassword(e.target.value)}
                  placeholder="Minimum 6 characters"
                  className="w-full px-3.5 pr-10 py-2.5 text-sm bg-[#FAF7F4] border border-[#DED3C8] rounded-lg text-[#2B1D17] focus:outline-none focus:border-[#9B6364] focus:bg-white"
                />
                <button
                  type="button"
                  onClick={() => setShowNewPassword((prev) => !prev)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 p-1 text-[#78655B] hover:text-[#2B1D17]"
                >
                  {showNewPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
            </div>

            <div className="space-y-1.5">
              <label
                htmlFor="confirm-new-password"
                className="block text-xs font-medium text-[#5A473E]"
              >
                Confirm New Password *
              </label>
              <input
                id="confirm-new-password"
                type={showNewPassword ? 'text' : 'password'}
                value={confirmNewPassword}
                onChange={(e) => setConfirmNewPassword(e.target.value)}
                placeholder="Re-enter new password"
                className="w-full px-3.5 py-2.5 text-sm bg-[#FAF7F4] border border-[#DED3C8] rounded-lg text-[#2B1D17] focus:outline-none focus:border-[#9B6364] focus:bg-white"
              />
            </div>

            <div className="flex items-center justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setForgotOpen(false)}
                className="px-4 py-2 text-sm font-medium text-[#5A473E] bg-white border border-[#DED3C8] rounded-lg hover:bg-[#F5EFE9]"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={isResetting}
                className="px-4 py-2 text-sm font-medium text-white bg-[#3D2720] rounded-lg hover:bg-[#2B1D17] disabled:opacity-60"
              >
                {isResetting ? 'Updating...' : 'Update Password'}
              </button>
            </div>
          </form>
        )}
      </Modal>
    </div>
  );
};