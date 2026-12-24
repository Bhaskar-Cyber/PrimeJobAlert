import React, { useEffect, useState } from 'react';
import {
  AlertCircle,
  ArrowLeft,
  ArrowRight,
  Check,
  CheckCircle2,
  Eye,
  EyeOff,
  GraduationCap,
  Lock,
  LogOut,
  Mail,
  MapPin,
  Phone,
  ShieldCheck,
  Target,
  User,
} from 'lucide-react';
import {
  isBackendConfigured,
  loginWithCredentials,
  registerAccount,
  requestPasswordResetCode,
  resetAccountPassword,
} from '../api/client.js';
import {
  INDIA_STATES,
  JOB_INTEREST_OPTIONS,
  QUALIFICATION_OPTIONS,
  normalizeInterestList,
} from '../data/portalData.js';

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

const EXAM_OPTIONS = [
  { value: 'ssc', label: 'SSC' },
  { value: 'banking', label: 'Banking' },
  { value: 'railways', label: 'Railways' },
  { value: 'state-govt', label: 'State Govt' },
  { value: 'upsc', label: 'UPSC' },
  { value: 'defence', label: 'Defence' },
  { value: 'police', label: 'Police' },
  { value: 'psu', label: 'PSU' },
  { value: 'teaching', label: 'Teaching' },
  { value: 'insurance', label: 'Insurance' },
  { value: 'engineering', label: 'Engineering' },
  { value: 'it-computer', label: 'IT & Computer' },
  { value: 'postal', label: 'Postal' },
  { value: 'medical', label: 'Medical' },
  { value: 'forest', label: 'Forest' },
  { value: 'judiciary', label: 'Judiciary' },
  { value: 'research', label: 'Research' },
  { value: 'agriculture', label: 'Agriculture' },
  { value: 'apprenticeship', label: 'Apprenticeship' },
  { value: 'other-jobs', label: 'Other Jobs' },
];

function getExamLabel(value) {
  return EXAM_OPTIONS.find((opt) => opt.value === value)?.label || value;
}

function getInitials(user) {
  const source = (user?.name || user?.email || 'U').trim();
  const parts = source.split(/\s+/).filter(Boolean);
  if (parts.length >= 2) return `${parts[0][0]}${parts[1][0]}`.toUpperCase();
  return source.slice(0, 2).toUpperCase();
}

function PasswordInput({
  id,
  value,
  onChange,
  placeholder,
  autoComplete,
  hasError,
}) {
  const [visible, setVisible] = useState(false);

  return (
    <div className="relative flex items-center group">
      <Lock
        className={`w-4 h-4 absolute left-3.5 pointer-events-none transition-colors ${
          hasError
            ? 'text-light-error'
            : 'text-slate-400 group-focus-within:text-[#004ac6]'
        }`}
        strokeWidth={2}
        aria-hidden="true"
      />
      <input
        id={id}
        type={visible ? 'text' : 'password'}
        value={value}
        onChange={onChange}
        autoComplete={autoComplete}
        placeholder={placeholder}
        className={`w-full h-11 pl-10 pr-10 rounded-lg bg-white border text-[13.5px] text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 transition-all ${
          hasError
            ? 'border-light-error focus:border-light-error focus:ring-light-error/20'
            : 'border-slate-300 focus:border-[#004ac6] focus:ring-[#004ac6]/20'
        }`}
      />
      <button
        type="button"
        onClick={() => setVisible((prev) => !prev)}
        aria-label={visible ? 'Hide password' : 'Show password'}
        className="absolute right-2 p-1.5 rounded-md text-slate-400 hover:text-[#004ac6] transition-colors cursor-pointer"
      >
        {visible ? (
          <EyeOff className="w-4 h-4" strokeWidth={2} aria-hidden="true" />
        ) : (
          <Eye className="w-4 h-4" strokeWidth={2} aria-hidden="true" />
        )}
      </button>
    </div>
  );
}

function EmailInput({ id, value, onChange, placeholder, autoComplete, hasError }) {
  return (
    <div className="relative flex items-center group">
      <Mail
        className={`w-4 h-4 absolute left-3.5 pointer-events-none transition-colors ${
          hasError
            ? 'text-light-error'
            : 'text-slate-400 group-focus-within:text-[#004ac6]'
        }`}
        strokeWidth={2}
        aria-hidden="true"
      />
      <input
        id={id}
        type="email"
        value={value}
        onChange={onChange}
        autoComplete={autoComplete || 'email'}
        placeholder={placeholder || 'you@example.com'}
        className={`w-full h-11 pl-10 pr-3.5 rounded-lg bg-white border text-[13.5px] text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 transition-all ${
          hasError
            ? 'border-light-error focus:border-light-error focus:ring-light-error/20'
            : 'border-slate-300 focus:border-[#004ac6] focus:ring-[#004ac6]/20'
        }`}
      />
    </div>
  );
}

function OptionalMobileInput({ id, value, onChange, hasError }) {
  const handleChange = (e) => {
    const digitsOnly = e.target.value.replace(/\D/g, '').slice(0, 10);
    onChange(digitsOnly);
  };

  return (
    <div
      className={`flex items-center rounded-lg border bg-white overflow-hidden focus-within:ring-2 transition-all ${
        hasError
          ? 'border-light-error focus-within:border-light-error focus-within:ring-light-error/20'
          : 'border-slate-300 focus-within:border-[#004ac6] focus-within:ring-[#004ac6]/20'
      }`}
    >
      <span className="inline-flex items-center gap-1 h-11 px-3 bg-slate-50 border-r border-slate-200 font-label text-xs font-semibold text-slate-600 tabular-nums shrink-0">
        <Phone className="w-3.5 h-3.5 text-[#004ac6]" strokeWidth={2.2} aria-hidden="true" />
        <span>+91</span>
      </span>
      <input
        id={id}
        type="tel"
        inputMode="numeric"
        maxLength={10}
        value={value}
        onChange={handleChange}
        autoComplete="tel-national"
        placeholder="10-digit number"
        className="flex-1 h-11 px-3 bg-transparent text-[13.5px] text-slate-900 placeholder:text-slate-400 focus:outline-none tabular-nums"
      />
    </div>
  );
}

export default function AuthPage({
  mode,
  currentUser,
  initialAlertProfile = null,
  onModeChange,
  onAuthSuccess,
  onLogout,
  onGoHome,
  onGoDashboard,
  initialFeedback,
  onClearInitialFeedback,
}) {
  const [loginEmail, setLoginEmail] = useState('');
  const [loginPassword, setLoginPassword] = useState('');
  const [rememberMe, setRememberMe] = useState(true);

  const [regName, setRegName] = useState('');
  const [regEmail, setRegEmail] = useState('');
  const [regPassword, setRegPassword] = useState('');
  const [regMobile, setRegMobile] = useState('');
  const [regMobileOptIn, setRegMobileOptIn] = useState(true);
  const [regQualification, setRegQualification] = useState(
    initialAlertProfile?.qualification || 'any'
  );
  const [regLocation, setRegLocation] = useState(
    initialAlertProfile?.location || 'all'
  );
  const [regInterests, setRegInterests] = useState(() =>
    normalizeInterestList(initialAlertProfile?.jobInterests)
  );
  const [showAllRegInterests, setShowAllRegInterests] = useState(false);

  const [resetEmail, setResetEmail] = useState('');
  const [resetCode, setResetCode] = useState('');
  const [sendingCode, setSendingCode] = useState(false);
  const [devCodeHint, setDevCodeHint] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');

  const [submitting, setSubmitting] = useState(false);
  const [errorField, setErrorField] = useState('');
  const [feedback, setFeedback] = useState(initialFeedback || null);
  const backendActive = isBackendConfigured();

  useEffect(() => {
    if (initialFeedback) {
      setFeedback(initialFeedback);
    }
  }, [initialFeedback]);

  useEffect(() => {
    if (initialAlertProfile) {
      setRegQualification(initialAlertProfile.qualification || 'any');
      setRegLocation(initialAlertProfile.location || 'all');
      setRegInterests(normalizeInterestList(initialAlertProfile.jobInterests));
    }
  }, [initialAlertProfile]);

  useEffect(() => {
    if (mode === 'forgot-password' && currentUser?.email) {
      setResetEmail(currentUser.email);
    }
  }, [mode, currentUser?.email]);

  const toggleRegInterest = (id) => {
    setRegInterests((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  const clearErrors = () => {
    setErrorField('');
    setFeedback(null);
    onClearInitialFeedback?.();
  };

  const switchMode = (nextMode) => {
    clearErrors();
    onModeChange(nextMode);
  };

  const handleLoginSubmit = async (e) => {
    e.preventDefault();
    const email = loginEmail.trim().toLowerCase();
    clearErrors();

    if (!email || !EMAIL_PATTERN.test(email)) {
      setErrorField('login-email');
      setFeedback({ type: 'error', text: 'Enter a valid email address.' });
      return;
    }
    if (!loginPassword) {
      setErrorField('login-password');
      setFeedback({ type: 'error', text: 'Enter your password.' });
      return;
    }

    setSubmitting(true);
    try {
      const result = await loginWithCredentials(email, loginPassword, rememberMe);
      if (!result.ok) {
        setFeedback({ type: 'error', text: result.message || 'Invalid email or password.' });
        return;
      }
      setLoginPassword('');
      onAuthSuccess(result.user, 'Signed in successfully.');
    } catch {
      setFeedback({ type: 'error', text: 'Unable to sign in right now. Please try again.' });
    } finally {
      setSubmitting(false);
    }
  };

  const handleRegisterSubmit = async (e) => {
    e.preventDefault();
    const name = regName.trim();
    const email = regEmail.trim().toLowerCase();
    const mobile = regMobile.trim();
    clearErrors();

    if (name.length < 2) {
      setErrorField('reg-name');
      setFeedback({ type: 'error', text: 'Enter your full name.' });
      return;
    }
    if (!EMAIL_PATTERN.test(email)) {
      setErrorField('reg-email');
      setFeedback({ type: 'error', text: 'Enter a valid email address.' });
      return;
    }
    if (regPassword.length < 6) {
      setErrorField('reg-password');
      setFeedback({ type: 'error', text: 'Password must be at least 6 characters.' });
      return;
    }
    if (mobile && mobile.length !== 10) {
      setErrorField('reg-mobile');
      setFeedback({ type: 'error', text: 'Mobile number must be 10 digits or left blank.' });
      return;
    }

    setSubmitting(true);
    try {
      const result = await registerAccount({
        name,
        email,
        password: regPassword,
        mobile,
        mobileAlertsOptIn: Boolean(mobile) && regMobileOptIn,
        examInterest: regInterests[0] || '',
        qualification: regQualification,
        location: regLocation,
        jobInterests: regInterests,
        rememberMe: true,
      });
      if (!result.ok) {
        setFeedback({ type: 'error', text: result.message || 'Could not create account.' });
        return;
      }
      setRegPassword('');
      onAuthSuccess(
        result.user,
        result.message || `Welcome, ${name}! Your account has been created.`
      );
    } catch {
      setFeedback({ type: 'error', text: 'Unable to create account right now. Please try again.' });
    } finally {
      setSubmitting(false);
    }
  };

  const handleSendResetCode = async () => {
    const email = resetEmail.trim().toLowerCase();
    clearErrors();
    setDevCodeHint('');
    if (!EMAIL_PATTERN.test(email)) {
      setErrorField('reset-email');
      setFeedback({ type: 'error', text: 'Enter your registered email address first.' });
      return;
    }
    setSendingCode(true);
    try {
      const result = await requestPasswordResetCode(email);
      if (!result.ok) {
        setFeedback({ type: 'error', text: result.message || 'Could not send verification code.' });
        return;
      }
      if (result.devResetCode) {
        setDevCodeHint(result.devResetCode);
      }
      setFeedback({
        type: 'success',
        text: result.message || 'Verification code generated.',
      });
    } catch {
      setFeedback({ type: 'error', text: 'Unable to request verification code right now.' });
    } finally {
      setSendingCode(false);
    }
  };

  const handleResetSubmit = async (e) => {
    e.preventDefault();
    const email = resetEmail.trim().toLowerCase();
    clearErrors();

    if (!EMAIL_PATTERN.test(email)) {
      setErrorField('reset-email');
      setFeedback({ type: 'error', text: 'Enter your registered email address.' });
      return;
    }
    if (backendActive && !resetCode.trim()) {
      setErrorField('reset-code');
      setFeedback({ type: 'error', text: 'Enter the 6-digit verification code sent to your email.' });
      return;
    }
    if (newPassword.length < 6) {
      setErrorField('new-password');
      setFeedback({ type: 'error', text: 'New password must be at least 6 characters.' });
      return;
    }
    if (newPassword !== confirmPassword) {
      setErrorField('confirm-password');
      setFeedback({ type: 'error', text: 'Passwords do not match.' });
      return;
    }

    setSubmitting(true);
    try {
      const result = await resetAccountPassword({
        email,
        newPassword,
        resetCode: resetCode.trim(),
      });
      if (!result.ok) {
        setFeedback({ type: 'error', text: result.message || 'Could not update password.' });
        return;
      }
      setLoginEmail(email);
      setResetCode('');
      setDevCodeHint('');
      setNewPassword('');
      setConfirmPassword('');
      setFeedback({
        type: 'success',
        text: result.message || 'Password updated. You can now sign in.',
      });
    } catch {
      setFeedback({ type: 'error', text: 'Unable to update password right now. Please try again.' });
    } finally {
      setSubmitting(false);
    }
  };

  // Logged-in account view with Dashboard & Logout actions
  if (currentUser && mode !== 'forgot-password') {
    return (
      <main
        id="account"
        className="relative overflow-hidden flex-1 w-full px-4 py-9 sm:py-12 flex items-center justify-center bg-gradient-to-br from-[#f8faff] via-[#faf8ff] to-[#eef3ff]"
      >
        <div
          aria-hidden="true"
          className="orb-float pointer-events-none absolute -top-20 -left-16 w-72 h-72 rounded-full bg-blue-400/20 blur-3xl"
        />
        <div
          aria-hidden="true"
          className="orb-float-delayed pointer-events-none absolute -bottom-24 -right-12 w-80 h-80 rounded-full bg-indigo-400/20 blur-3xl"
        />

        <div className="card-motion relative z-10 w-full max-w-[420px] rounded-2xl bg-white/95 backdrop-blur-md border border-slate-200/90 shadow-[0_18px_48px_-16px_rgba(15,23,42,0.16),0_2px_10px_rgba(15,23,42,0.04)] p-6 sm:p-8 flex flex-col gap-5">
          <div className="flex flex-col items-center text-center gap-2.5">
            <span className="w-14 h-14 rounded-2xl bg-gradient-to-br from-[#003da5] to-[#2563eb] text-white font-headline text-lg font-bold flex items-center justify-center shadow-[0_8px_20px_-6px_rgba(0,74,198,0.48)]">
              {getInitials(currentUser)}
            </span>
            <div>
              <h1 className="font-headline text-[21px] leading-[27px] font-bold tracking-tight text-slate-900">
                {currentUser.name || 'Candidate'}
              </h1>
              <p className="font-body text-xs text-slate-500 mt-0.5">{currentUser.email}</p>
            </div>
          </div>

          {(currentUser.mobile || currentUser.examInterest) && (
            <dl className="grid grid-cols-1 gap-2.5 p-3.5 rounded-xl bg-slate-50 border border-slate-200/80 text-xs">
              {currentUser.mobile && (
                <div className="flex items-center justify-between gap-2">
                  <dt className="text-slate-500 font-body">Mobile</dt>
                  <dd className="text-slate-900 font-label font-semibold tabular-nums">
                    +91 {currentUser.mobile}
                  </dd>
                </div>
              )}
              {currentUser.examInterest && (
                <div className="flex items-center justify-between gap-2">
                  <dt className="text-slate-500 font-body">Exam Interest</dt>
                  <dd className="text-slate-900 font-label font-semibold">
                    {getExamLabel(currentUser.examInterest)}
                  </dd>
                </div>
              )}
            </dl>
          )}

          <div className="flex flex-col gap-2.5">
            <button
              type="button"
              onClick={onGoDashboard || onGoHome}
              className="btn-shine group/btn w-full h-11 rounded-lg bg-gradient-to-r from-[#003da5] to-[#2563eb] text-white font-label text-[13.5px] font-semibold inline-flex items-center justify-center gap-2 shadow-[0_3px_10px_rgba(0,74,198,0.28)] hover:shadow-[0_6px_18px_rgba(37,99,235,0.38)] active:scale-[0.985] transition-all cursor-pointer"
            >
              <span>Go to Dashboard</span>
              <ArrowRight
                className="w-4 h-4 transition-transform duration-200 group-hover/btn:translate-x-1"
                aria-hidden="true"
              />
            </button>

            <button
              type="button"
              onClick={onLogout}
              className="w-full h-11 rounded-lg bg-white border border-slate-300 text-slate-700 hover:border-light-error hover:text-light-error hover:bg-red-50/60 font-label text-[13.5px] font-semibold inline-flex items-center justify-center gap-2 active:scale-[0.985] transition-all cursor-pointer"
            >
              <LogOut className="w-4 h-4" strokeWidth={2.2} aria-hidden="true" />
              <span>Logout</span>
            </button>
          </div>
        </div>
      </main>
    );
  }

  const title =
    mode === 'register'
      ? 'Create account'
      : mode === 'forgot-password'
      ? 'Reset password'
      : 'Sign in';

  return (
    <main
      id={mode}
      className="relative overflow-hidden flex-1 w-full px-4 py-9 sm:py-12 flex items-center justify-center bg-gradient-to-br from-[#f8faff] via-[#faf8ff] to-[#eef3ff]"
    >
      {/* Subtle animated ambient glows */}
      <div
        aria-hidden="true"
        className="orb-float pointer-events-none absolute -top-20 -left-16 w-72 h-72 rounded-full bg-blue-400/20 blur-3xl"
      />
      <div
        aria-hidden="true"
        className="orb-float-delayed pointer-events-none absolute -bottom-24 -right-12 w-80 h-80 rounded-full bg-indigo-400/20 blur-3xl"
      />

      <div className="card-motion relative z-10 w-full max-w-[420px] rounded-2xl bg-white/95 backdrop-blur-md border border-slate-200/90 shadow-[0_18px_48px_-16px_rgba(15,23,42,0.16),0_2px_10px_rgba(15,23,42,0.04)] p-6 sm:p-8 flex flex-col gap-5">
        {/* Compact Brand Header */}
        <div className="flex flex-col items-center text-center gap-2">
          <span className="w-11 h-11 rounded-xl bg-gradient-to-br from-[#003da5] to-[#2563eb] text-white flex items-center justify-center shadow-[0_6px_18px_-4px_rgba(0,74,198,0.48)] transition-transform duration-300 hover:scale-105">
            {mode === 'forgot-password' ? (
              <ShieldCheck className="w-5 h-5" strokeWidth={2.2} aria-hidden="true" />
            ) : (
              <GraduationCap className="w-5 h-5" strokeWidth={2.2} aria-hidden="true" />
            )}
          </span>
          <h1
            key={`title-${mode}`}
            className="auth-panel-motion font-headline text-[22px] leading-[28px] font-bold tracking-tight text-slate-900"
          >
            {title}
          </h1>
        </div>

        {/* Animated Sliding Segmented Login / Register Tabs */}
        {mode !== 'forgot-password' ? (
          <div
            role="tablist"
            aria-label="Authentication Mode"
            className="relative grid grid-cols-2 p-1 rounded-xl bg-slate-100 border border-slate-200/80"
          >
            <span
              aria-hidden="true"
              className={`absolute top-1 bottom-1 left-1 w-[calc(50%-4px)] rounded-lg bg-white shadow-[0_2px_6px_rgba(15,23,42,0.1)] transition-transform duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] ${
                mode === 'register' ? 'translate-x-full' : 'translate-x-0'
              }`}
            />
            <button
              type="button"
              role="tab"
              aria-selected={mode === 'login'}
              onClick={() => switchMode('login')}
              className={`relative z-10 h-9 rounded-lg font-label text-[13px] font-semibold transition-colors duration-200 cursor-pointer ${
                mode === 'login' ? 'text-[#004ac6]' : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              Login
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={mode === 'register'}
              onClick={() => switchMode('register')}
              className={`relative z-10 h-9 rounded-lg font-label text-[13px] font-semibold transition-colors duration-200 cursor-pointer ${
                mode === 'register' ? 'text-[#004ac6]' : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              Register
            </button>
          </div>
        ) : (
          <button
            type="button"
            onClick={() => (currentUser && onGoDashboard ? onGoDashboard() : switchMode('login'))}
            className="self-start inline-flex items-center gap-1.5 font-label text-xs font-semibold text-[#004ac6] hover:underline cursor-pointer -mb-1"
          >
            <ArrowLeft className="w-3.5 h-3.5" aria-hidden="true" />
            <span>{currentUser ? 'Back to Dashboard' : 'Back to Login'}</span>
          </button>
        )}

        {/* Inline Status / Error Banner */}
        {feedback && (
          <div
            role={feedback.type === 'error' ? 'alert' : 'status'}
            className={`auth-panel-motion rounded-lg px-3.5 py-2.5 flex items-center gap-2 text-xs font-medium ${
              feedback.type === 'error'
                ? 'bg-light-error-container text-light-on-error-container border border-light-error/25'
                : 'bg-success-container text-on-success-container border border-success/25'
            }`}
          >
            {feedback.type === 'error' ? (
              <AlertCircle className="w-4 h-4 shrink-0" aria-hidden="true" />
            ) : (
              <CheckCircle2 className="w-4 h-4 shrink-0" aria-hidden="true" />
            )}
            <span>{feedback.text}</span>
          </div>
        )}

        {/* LOGIN FORM — Email & Password */}
        {mode === 'login' && (
          <form
            key="form-login"
            noValidate
            onSubmit={handleLoginSubmit}
            className="auth-panel-motion flex flex-col gap-4"
          >
            <div className="flex flex-col gap-1.5">
              <label
                htmlFor="login-email"
                className="font-label text-xs font-semibold text-slate-700"
              >
                Email
              </label>
              <EmailInput
                id="login-email"
                value={loginEmail}
                hasError={errorField === 'login-email'}
                onChange={(e) => {
                  setLoginEmail(e.target.value);
                  if (errorField === 'login-email') setErrorField('');
                }}
                autoComplete="email"
              />
            </div>

            <div className="flex flex-col gap-1.5">
              <div className="flex items-center justify-between">
                <label
                  htmlFor="login-password"
                  className="font-label text-xs font-semibold text-slate-700"
                >
                  Password
                </label>
                <button
                  type="button"
                  onClick={() => {
                    setResetEmail(loginEmail);
                    switchMode('forgot-password');
                  }}
                  className="font-label text-xs font-semibold text-[#004ac6] hover:underline cursor-pointer"
                >
                  Forgot password?
                </button>
              </div>
              <PasswordInput
                id="login-password"
                value={loginPassword}
                hasError={errorField === 'login-password'}
                onChange={(e) => {
                  setLoginPassword(e.target.value);
                  if (errorField === 'login-password') setErrorField('');
                }}
                placeholder="Enter password"
                autoComplete="current-password"
              />
            </div>

            <label className="inline-flex items-center gap-2 cursor-pointer select-none">
              <input
                type="checkbox"
                checked={rememberMe}
                onChange={(e) => setRememberMe(e.target.checked)}
                className="w-4 h-4 rounded border-slate-300 text-[#004ac6] focus:ring-[#004ac6]"
              />
              <span className="font-body text-xs text-slate-600">Remember me</span>
            </label>

            <button
              type="submit"
              disabled={submitting}
              className="btn-shine group/btn w-full h-11 rounded-lg bg-gradient-to-r from-[#003da5] to-[#2563eb] text-white font-label text-[13.5px] font-semibold inline-flex items-center justify-center gap-2 shadow-[0_3px_10px_rgba(0,74,198,0.28)] hover:shadow-[0_6px_18px_rgba(37,99,235,0.38)] active:scale-[0.985] disabled:opacity-60 transition-all cursor-pointer"
            >
              <span>{submitting ? 'Signing in...' : 'Sign In'}</span>
              <ArrowRight
                className="w-4 h-4 transition-transform duration-200 group-hover/btn:translate-x-1"
                aria-hidden="true"
              />
            </button>

            <p className="text-center font-body text-xs text-slate-500 pt-3 border-t border-slate-100">
              New here?{' '}
              <button
                type="button"
                onClick={() => switchMode('register')}
                className="font-label text-xs font-semibold text-[#004ac6] hover:underline cursor-pointer"
              >
                Register
              </button>
            </p>
          </form>
        )}

        {/* REGISTER FORM — Full Name, Email, Password + Optional Mobile & Exam Interest */}
        {mode === 'register' && (
          <form
            key="form-register"
            noValidate
            onSubmit={handleRegisterSubmit}
            className="auth-panel-motion flex flex-col gap-3.5"
          >
            <div className="flex flex-col gap-1.5">
              <label
                htmlFor="reg-name"
                className="font-label text-xs font-semibold text-slate-700"
              >
                Full Name
              </label>
              <div className="relative flex items-center group">
                <User
                  className={`w-4 h-4 absolute left-3.5 pointer-events-none transition-colors ${
                    errorField === 'reg-name'
                      ? 'text-light-error'
                      : 'text-slate-400 group-focus-within:text-[#004ac6]'
                  }`}
                  strokeWidth={2}
                  aria-hidden="true"
                />
                <input
                  id="reg-name"
                  type="text"
                  value={regName}
                  onChange={(e) => {
                    setRegName(e.target.value);
                    if (errorField === 'reg-name') setErrorField('');
                  }}
                  autoComplete="name"
                  placeholder="Enter full name"
                  className={`w-full h-11 pl-10 pr-3.5 rounded-lg bg-white border text-[13.5px] text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 transition-all ${
                    errorField === 'reg-name'
                      ? 'border-light-error focus:border-light-error focus:ring-light-error/20'
                      : 'border-slate-300 focus:border-[#004ac6] focus:ring-[#004ac6]/20'
                  }`}
                />
              </div>
            </div>

            <div className="flex flex-col gap-1.5">
              <label
                htmlFor="reg-email"
                className="font-label text-xs font-semibold text-slate-700"
              >
                Email
              </label>
              <EmailInput
                id="reg-email"
                value={regEmail}
                hasError={errorField === 'reg-email'}
                onChange={(e) => {
                  setRegEmail(e.target.value);
                  if (errorField === 'reg-email') setErrorField('');
                }}
                autoComplete="email"
              />
            </div>

            <div className="flex flex-col gap-1.5">
              <label
                htmlFor="reg-password"
                className="font-label text-xs font-semibold text-slate-700"
              >
                Password
              </label>
              <PasswordInput
                id="reg-password"
                value={regPassword}
                hasError={errorField === 'reg-password'}
                onChange={(e) => {
                  setRegPassword(e.target.value);
                  if (errorField === 'reg-password') setErrorField('');
                }}
                placeholder="Min. 6 characters"
                autoComplete="new-password"
              />
            </div>

            <div className="flex flex-col gap-1.5">
              <label
                htmlFor="reg-mobile"
                className="font-label text-xs font-semibold text-slate-700"
              >
                Mobile Number{' '}
                <span className="text-slate-400 font-normal">(optional)</span>
              </label>
              <OptionalMobileInput
                id="reg-mobile"
                value={regMobile}
                hasError={errorField === 'reg-mobile'}
                onChange={(value) => {
                  setRegMobile(value);
                  if (errorField === 'reg-mobile') setErrorField('');
                }}
              />
              {regMobile.length > 0 && (
                <label className="inline-flex items-start gap-2 pt-0.5 cursor-pointer select-none">
                  <input
                    type="checkbox"
                    checked={regMobileOptIn}
                    onChange={(e) => setRegMobileOptIn(e.target.checked)}
                    className="mt-0.5 w-3.5 h-3.5 rounded border-slate-300 text-[#004ac6] focus:ring-[#004ac6]"
                  />
                  <span className="font-body text-[11.5px] leading-[16px] text-slate-600">
                    Send matching job alert messages to my mobile number when new job cards are posted.
                  </span>
                </label>
              )}
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div className="flex flex-col gap-1.5">
                <label
                  htmlFor="reg-qualification"
                  className="inline-flex items-center gap-1 font-label text-xs font-semibold text-slate-700"
                >
                  <GraduationCap className="w-3.5 h-3.5 text-[#004ac6]" aria-hidden="true" />
                  <span>Qualification</span>
                </label>
                <select
                  id="reg-qualification"
                  value={regQualification}
                  onChange={(e) => setRegQualification(e.target.value)}
                  className="w-full h-11 px-2.5 rounded-lg bg-white border border-slate-300 text-[13px] text-slate-900 focus:outline-none focus:border-[#004ac6] focus:ring-2 focus:ring-[#004ac6]/20 transition-all"
                >
                  {QUALIFICATION_OPTIONS.map((opt) => (
                    <option key={opt.id} value={opt.id}>
                      {opt.label}
                    </option>
                  ))}
                </select>
              </div>

              <div className="flex flex-col gap-1.5">
                <label
                  htmlFor="reg-location"
                  className="inline-flex items-center gap-1 font-label text-xs font-semibold text-slate-700"
                >
                  <MapPin className="w-3.5 h-3.5 text-[#004ac6]" aria-hidden="true" />
                  <span>Location</span>
                </label>
                <select
                  id="reg-location"
                  value={regLocation}
                  onChange={(e) => setRegLocation(e.target.value)}
                  className="w-full h-11 px-2.5 rounded-lg bg-white border border-slate-300 text-[13px] text-slate-900 focus:outline-none focus:border-[#004ac6] focus:ring-2 focus:ring-[#004ac6]/20 transition-all"
                >
                  {INDIA_STATES.map((st) => (
                    <option key={st.id} value={st.id}>
                      {st.id === 'all' ? 'All India' : st.label}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <fieldset className="flex flex-col gap-1.5">
              <div className="flex items-center justify-between gap-2">
                <legend className="inline-flex items-center gap-1 font-label text-xs font-semibold text-slate-700">
                  <Target className="w-3.5 h-3.5 text-[#004ac6]" aria-hidden="true" />
                  <span>Job Interests</span>{' '}
                  <span className="text-slate-400 font-normal">(optional)</span>
                </legend>
                {regInterests.length > 0 && (
                  <span className="font-body text-[11px] text-[#004ac6] font-semibold">
                    {regInterests.length} selected
                  </span>
                )}
              </div>
              <div className="flex flex-wrap gap-1.5">
                {(showAllRegInterests
                  ? JOB_INTEREST_OPTIONS
                  : JOB_INTEREST_OPTIONS.filter(
                      (opt, idx) => idx < 8 || regInterests.includes(opt.id)
                    )
                ).map((opt) => {
                  const selected = regInterests.includes(opt.id);
                  return (
                    <button
                      key={opt.id}
                      type="button"
                      aria-pressed={selected}
                      onClick={() => toggleRegInterest(opt.id)}
                      className={`inline-flex items-center gap-1 h-7.5 px-2.5 rounded-md border font-label text-[11.5px] font-semibold transition-colors cursor-pointer ${
                        selected
                          ? 'bg-[#004ac6] border-[#004ac6] text-white'
                          : 'bg-slate-50 border-slate-200 text-slate-700 hover:border-[#004ac6]/50 hover:text-[#004ac6]'
                      }`}
                    >
                      {selected && <Check className="w-3 h-3 shrink-0" strokeWidth={2.5} aria-hidden="true" />}
                      <span>{opt.label}</span>
                    </button>
                  );
                })}
                <button
                  type="button"
                  onClick={() => setShowAllRegInterests((prev) => !prev)}
                  className="h-7.5 px-2.5 rounded-md border border-dashed border-slate-300 text-slate-600 hover:border-[#004ac6] hover:text-[#004ac6] font-label text-[11.5px] font-semibold cursor-pointer"
                >
                  {showAllRegInterests ? 'Fewer' : '+ More'}
                </button>
              </div>
            </fieldset>

            <button
              type="submit"
              disabled={submitting}
              className="btn-shine group/btn w-full h-11 mt-1 rounded-lg bg-gradient-to-r from-[#003da5] to-[#2563eb] text-white font-label text-[13.5px] font-semibold inline-flex items-center justify-center gap-2 shadow-[0_3px_10px_rgba(0,74,198,0.28)] hover:shadow-[0_6px_18px_rgba(37,99,235,0.38)] active:scale-[0.985] disabled:opacity-60 transition-all cursor-pointer"
            >
              <span>{submitting ? 'Creating account...' : 'Create Free Account'}</span>
              <ArrowRight
                className="w-4 h-4 transition-transform duration-200 group-hover/btn:translate-x-1"
                aria-hidden="true"
              />
            </button>

            <p className="text-center font-body text-xs text-slate-500 pt-3 border-t border-slate-100">
              Already registered?{' '}
              <button
                type="button"
                onClick={() => switchMode('login')}
                className="font-label text-xs font-semibold text-[#004ac6] hover:underline cursor-pointer"
              >
                Login
              </button>
            </p>
          </form>
        )}

        {/* FORGOT PASSWORD FORM — Email */}
        {mode === 'forgot-password' && (
          <form
            key="form-reset"
            noValidate
            onSubmit={handleResetSubmit}
            className="auth-panel-motion flex flex-col gap-4"
          >
            <div className="flex flex-col gap-1.5">
              <label
                htmlFor="reset-email"
                className="font-label text-xs font-semibold text-slate-700"
              >
                Registered Email
              </label>
              <div className="flex items-stretch gap-2">
                <div className="flex-1 min-w-0">
                  <EmailInput
                    id="reset-email"
                    value={resetEmail}
                    hasError={errorField === 'reset-email'}
                    onChange={(e) => {
                      setResetEmail(e.target.value);
                      if (errorField === 'reset-email') setErrorField('');
                    }}
                    autoComplete="email"
                  />
                </div>
                {backendActive && (
                  <button
                    type="button"
                    disabled={sendingCode}
                    onClick={handleSendResetCode}
                    className="h-11 px-3.5 rounded-lg bg-blue-50 border border-blue-200 text-[#004ac6] hover:bg-blue-100 font-label text-xs font-bold whitespace-nowrap shrink-0 disabled:opacity-60 transition-colors cursor-pointer"
                  >
                    {sendingCode ? 'Sending...' : 'Send Code'}
                  </button>
                )}
              </div>
            </div>

            {backendActive && (
              <div className="flex flex-col gap-1.5">
                <label
                  htmlFor="reset-code"
                  className="font-label text-xs font-semibold text-slate-700"
                >
                  Verification Code (6 digits)
                </label>
                <div className="relative flex items-center group">
                  <ShieldCheck
                    className={`w-4 h-4 absolute left-3.5 pointer-events-none transition-colors ${
                      errorField === 'reset-code'
                        ? 'text-light-error'
                        : 'text-slate-400 group-focus-within:text-[#004ac6]'
                    }`}
                    strokeWidth={2}
                    aria-hidden="true"
                  />
                  <input
                    id="reset-code"
                    type="text"
                    inputMode="numeric"
                    maxLength={6}
                    value={resetCode}
                    onChange={(e) => {
                      setResetCode(e.target.value.replace(/\D/g, '').slice(0, 6));
                      if (errorField === 'reset-code') setErrorField('');
                    }}
                    placeholder="Enter 6-digit code"
                    className={`w-full h-11 pl-10 pr-3.5 rounded-lg bg-white border text-[13.5px] font-mono tracking-widest text-slate-900 placeholder:text-slate-400 placeholder:font-body placeholder:tracking-normal focus:outline-none focus:ring-2 transition-all ${
                      errorField === 'reset-code'
                        ? 'border-light-error focus:border-light-error focus:ring-light-error/20'
                        : 'border-slate-300 focus:border-[#004ac6] focus:ring-[#004ac6]/20'
                    }`}
                  />
                </div>
                {devCodeHint && (
                  <p className="rounded-md bg-amber-50 border border-amber-200 px-2.5 py-1.5 font-body text-[11.5px] text-amber-900">
                    Dev mode code: <span className="font-mono font-bold">{devCodeHint}</span>
                  </p>
                )}
              </div>
            )}

            <div className="flex flex-col gap-1.5">
              <label
                htmlFor="new-password"
                className="font-label text-xs font-semibold text-slate-700"
              >
                New Password
              </label>
              <PasswordInput
                id="new-password"
                value={newPassword}
                hasError={errorField === 'new-password'}
                onChange={(e) => {
                  setNewPassword(e.target.value);
                  if (errorField === 'new-password') setErrorField('');
                }}
                placeholder="Min. 6 characters"
                autoComplete="new-password"
              />
            </div>

            <div className="flex flex-col gap-1.5">
              <label
                htmlFor="confirm-password"
                className="font-label text-xs font-semibold text-slate-700"
              >
                Confirm Password
              </label>
              <PasswordInput
                id="confirm-password"
                value={confirmPassword}
                hasError={errorField === 'confirm-password'}
                onChange={(e) => {
                  setConfirmPassword(e.target.value);
                  if (errorField === 'confirm-password') setErrorField('');
                }}
                placeholder="Re-enter password"
                autoComplete="new-password"
              />
            </div>

            <button
              type="submit"
              disabled={submitting}
              className="btn-shine group/btn w-full h-11 rounded-lg bg-gradient-to-r from-[#003da5] to-[#2563eb] text-white font-label text-[13.5px] font-semibold inline-flex items-center justify-center gap-2 shadow-[0_3px_10px_rgba(0,74,198,0.28)] hover:shadow-[0_6px_18px_rgba(37,99,235,0.38)] active:scale-[0.985] disabled:opacity-60 transition-all cursor-pointer"
            >
              <span>{submitting ? 'Updating...' : 'Update Password'}</span>
              <ArrowRight
                className="w-4 h-4 transition-transform duration-200 group-hover/btn:translate-x-1"
                aria-hidden="true"
              />
            </button>

            <button
              type="button"
              onClick={() => (currentUser && onGoDashboard ? onGoDashboard() : switchMode('login'))}
              className="text-center font-label text-xs font-semibold text-[#004ac6] hover:underline cursor-pointer pt-1"
            >
              {currentUser ? 'Return to Dashboard' : 'Go to Sign in'}
            </button>
          </form>
        )}
      </div>
    </main>
  );
}
