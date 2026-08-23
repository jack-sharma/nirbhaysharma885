import React, { useState } from 'react';
import { registerUser, loginUser, resetUserPassword, calculateAgeFromDOB } from '../utils/storageManager';
import { syncUserProfileToCloud } from '../utils/cloudSync';
import { UserProfile } from '../types';

interface AuthModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSuccess: (user: UserProfile) => void;
}

type AuthViewMode = 'signup' | 'login' | 'forgot_password';

export const AuthModal: React.FC<AuthModalProps> = ({ isOpen, onClose, onSuccess }) => {
  const [mode, setMode] = useState<AuthViewMode>('signup');
  const [firstName, setFirstName] = useState('');
  const [lastName, setLastName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [gender, setGender] = useState<'male' | 'female' | 'other'>('male');
  const [dateOfBirth, setDateOfBirth] = useState('2000-01-01');
  const [conversationTone, setConversationTone] = useState<'friendly_normal' | 'general_knowledge' | 'mature_flirty' | 'study_academic'>('friendly_normal');
  const [showPassword, setShowPassword] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const [successMsg, setSuccessMsg] = useState('');

  if (!isOpen) return null;

  const currentAge = calculateAgeFromDOB(dateOfBirth);

  const resetForm = () => {
    setErrorMsg('');
    setSuccessMsg('');
    setPassword('');
    setConfirmPassword('');
  };

  const handleSwitchMode = (newMode: AuthViewMode) => {
    resetForm();
    setMode(newMode);
  };

  const handleSignUp = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg('');
    setSuccessMsg('');

    if (!firstName.trim()) {
      setErrorMsg('Please enter your first name.');
      return;
    }
    if (!email.trim()) {
      setErrorMsg('Please enter a valid email address.');
      return;
    }
    if (!password || password.length < 4) {
      setErrorMsg('Password must be at least 4 characters long.');
      return;
    }
    if (password !== confirmPassword) {
      setErrorMsg('Passwords do not match. Please verify.');
      return;
    }

    const res = registerUser({
      firstName,
      lastName,
      email,
      password,
      gender,
      dateOfBirth,
      conversationTone: (currentAge !== undefined && currentAge < 18 && conversationTone === 'mature_flirty') 
        ? 'friendly_normal' 
        : conversationTone
    });

    if (res.success && res.user) {
      // Async sync to Firebase Firestore
      syncUserProfileToCloud(res.user).catch(err => console.warn('Firestore user sync:', err));
      setSuccessMsg('Account created & synced with Cloud! Starting call...');
      setTimeout(() => {
        onSuccess(res.user!);
        onClose();
      }, 700);
    } else {
      setErrorMsg(res.message);
    }
  };

  const handleLogin = (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg('');
    setSuccessMsg('');

    if (!email.trim()) {
      setErrorMsg('Please enter your email.');
      return;
    }
    if (!password) {
      setErrorMsg('Please enter your password.');
      return;
    }

    const res = loginUser(email, password);
    if (res.success && res.user) {
      syncUserProfileToCloud(res.user).catch(err => console.warn('Firestore user sync:', err));
      setSuccessMsg(res.message);
      setTimeout(() => {
        onSuccess(res.user!);
        onClose();
      }, 600);
    } else {
      setErrorMsg(res.message);
    }
  };

  const handleResetPassword = (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg('');
    setSuccessMsg('');

    if (!email.trim()) {
      setErrorMsg('Please enter your registered email.');
      return;
    }
    if (!password || password.length < 4) {
      setErrorMsg('New password must be at least 4 characters long.');
      return;
    }
    if (password !== confirmPassword) {
      setErrorMsg('Passwords do not match.');
      return;
    }

    const res = resetUserPassword(email, password);
    if (res.success) {
      setSuccessMsg(res.message);
      setTimeout(() => {
        setMode('login');
        resetForm();
      }, 1500);
    } else {
      setErrorMsg(res.message);
    }
  };

  return (
    <div 
      className="fixed inset-0 bg-pink-950/60 backdrop-blur-md flex items-center justify-center z-50 p-4 animate-fade-in"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div 
        className="bg-white/95 dark:bg-slate-900/95 border border-pink-200 dark:border-pink-900/40 rounded-[2rem] w-full max-w-md shadow-2xl overflow-hidden animate-scale-up flex flex-col text-slate-800 dark:text-slate-100"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Top Header */}
        <div className="bg-gradient-to-r from-pink-500 via-rose-500 to-indigo-500 p-5 text-white flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="w-10 h-10 rounded-2xl bg-white/20 backdrop-blur-sm flex items-center justify-center shadow-inner">
              <span className="material-symbols-outlined text-2xl">
                {mode === 'signup' ? 'person_add' : mode === 'login' ? 'login' : 'lock_reset'}
              </span>
            </div>
            <div>
              <h3 className="font-extrabold text-lg tracking-wide">
                {mode === 'signup' ? 'Create Account' : mode === 'login' ? 'Welcome Back' : 'Reset Password'}
              </h3>
              <p className="text-[11px] text-pink-100 font-medium">
                {mode === 'signup' 
                  ? 'Please create account to call Sara' 
                  : mode === 'login' 
                  ? 'Log in to continue talking with Sara' 
                  : 'Enter your email to set a new password'}
              </p>
            </div>
          </div>
          <button 
            onClick={onClose}
            className="w-8 h-8 rounded-full bg-white/20 hover:bg-white/30 flex items-center justify-center text-white transition-all cursor-pointer"
            title="Close"
          >
            <span className="material-symbols-outlined text-sm">close</span>
          </button>
        </div>

        {/* Feedback Messages */}
        <div className="px-6 pt-4">
          {errorMsg && (
            <div className="p-3 mb-2 rounded-xl bg-red-50 dark:bg-red-950/50 border border-red-200 dark:border-red-900/50 text-red-600 dark:text-red-300 text-xs font-bold flex items-center gap-2 animate-bounce">
              <span className="material-symbols-outlined text-sm">error</span>
              <span>{errorMsg}</span>
            </div>
          )}
          {successMsg && (
            <div className="p-3 mb-2 rounded-xl bg-emerald-50 dark:bg-emerald-950/50 border border-emerald-200 dark:border-emerald-900/50 text-emerald-700 dark:text-emerald-300 text-xs font-bold flex items-center gap-2">
              <span className="material-symbols-outlined text-sm">check_circle</span>
              <span>{successMsg}</span>
            </div>
          )}
        </div>

        {/* 1. SIGN UP FORM */}
        {mode === 'signup' && (
          <form onSubmit={handleSignUp} className="p-6 pt-2 space-y-3.5">
            <div className="grid grid-cols-2 gap-2.5">
              <div>
                <label className="block text-[11px] font-bold uppercase tracking-wider text-pink-600 dark:text-pink-400 mb-1">
                  First Name *
                </label>
                <input
                  type="text"
                  required
                  value={firstName}
                  onChange={(e) => setFirstName(e.target.value)}
                  placeholder="e.g. Rahul"
                  className="w-full px-3.5 py-2.5 bg-pink-50/40 dark:bg-slate-800 border border-pink-200 dark:border-slate-700 rounded-xl text-xs sm:text-sm font-semibold text-slate-800 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-pink-500"
                />
              </div>
              <div>
                <label className="block text-[11px] font-bold uppercase tracking-wider text-pink-600 dark:text-pink-400 mb-1">
                  Last Name
                </label>
                <input
                  type="text"
                  value={lastName}
                  onChange={(e) => setLastName(e.target.value)}
                  placeholder="e.g. Sharma"
                  className="w-full px-3.5 py-2.5 bg-pink-50/40 dark:bg-slate-800 border border-pink-200 dark:border-slate-700 rounded-xl text-xs sm:text-sm font-semibold text-slate-800 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-pink-500"
                />
              </div>
            </div>

            <div>
              <label className="block text-[11px] font-bold uppercase tracking-wider text-pink-600 dark:text-pink-400 mb-1">
                Email Address *
              </label>
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="name@example.com"
                className="w-full px-3.5 py-2.5 bg-pink-50/40 dark:bg-slate-800 border border-pink-200 dark:border-slate-700 rounded-xl text-xs sm:text-sm font-semibold text-slate-800 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-pink-500"
              />
            </div>

            {/* Date of Birth & Age Calculation */}
            <div className="bg-pink-50/50 dark:bg-slate-800/60 p-3 rounded-2xl border border-pink-100 dark:border-slate-750 space-y-2">
              <div className="flex items-center justify-between">
                <label className="block text-[11px] font-bold uppercase tracking-wider text-pink-600 dark:text-pink-400">
                  Date of Birth / जन्म तिथि *
                </label>
                {currentAge !== undefined && (
                  <span className={`text-[10px] font-extrabold px-2 py-0.5 rounded-full ${
                    currentAge >= 18 
                      ? 'bg-emerald-100 text-emerald-700 dark:bg-emerald-950 dark:text-emerald-300' 
                      : 'bg-indigo-100 text-indigo-700 dark:bg-indigo-950 dark:text-indigo-300'
                  }`}>
                    🎂 Age: {currentAge} yrs {currentAge >= 18 ? '(18+ Adult)' : '(<18)'}
                  </span>
                )}
              </div>
              <input
                type="date"
                required
                value={dateOfBirth}
                onChange={(e) => setDateOfBirth(e.target.value)}
                max={new Date().toISOString().split('T')[0]}
                className="w-full px-3.5 py-2.5 bg-white dark:bg-slate-800 border border-pink-200 dark:border-slate-700 rounded-xl text-xs sm:text-sm font-semibold text-slate-800 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-pink-500"
              />
            </div>

            {/* Gender Selection */}
            <div>
              <label className="block text-[11px] font-bold uppercase tracking-wider text-pink-600 dark:text-pink-400 mb-1.5">
                Gender / लिंग *
              </label>
              <div className="grid grid-cols-2 gap-2">
                <button
                  type="button"
                  onClick={() => setGender('male')}
                  className={`p-2.5 rounded-xl border flex items-center justify-center gap-2 font-bold text-xs transition-all cursor-pointer ${
                    gender === 'male'
                      ? 'bg-blue-50 border-blue-500 text-blue-700 dark:bg-blue-950/70 dark:text-blue-300 ring-2 ring-blue-400/30'
                      : 'bg-pink-50/30 dark:bg-slate-800 border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-400'
                  }`}
                >
                  <span>👨 Male (पुरुष)</span>
                  {gender === 'male' && <span className="material-symbols-outlined text-xs text-blue-600">check</span>}
                </button>

                <button
                  type="button"
                  onClick={() => setGender('female')}
                  className={`p-2.5 rounded-xl border flex items-center justify-center gap-2 font-bold text-xs transition-all cursor-pointer ${
                    gender === 'female'
                      ? 'bg-pink-50 border-pink-500 text-pink-700 dark:bg-pink-950/70 dark:text-pink-300 ring-2 ring-pink-400/30'
                      : 'bg-pink-50/30 dark:bg-slate-800 border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-400'
                  }`}
                >
                  <span>👩 Female (महिला)</span>
                  {gender === 'female' && <span className="material-symbols-outlined text-xs text-pink-600">check</span>}
                </button>
              </div>
            </div>

            {/* Conversation Style & Tone */}
            <div>
              <label className="block text-[11px] font-bold uppercase tracking-wider text-pink-600 dark:text-pink-400 mb-1.5">
                Talking Mode / बात करने का अंदाज़
              </label>
              <div className="grid grid-cols-2 gap-2">
                <button
                  type="button"
                  onClick={() => setConversationTone('friendly_normal')}
                  className={`p-2 rounded-xl border text-left text-xs transition-all cursor-pointer ${
                    conversationTone === 'friendly_normal'
                      ? 'bg-pink-50 border-pink-500 text-pink-800 dark:bg-pink-950/70 dark:text-pink-300 ring-2 ring-pink-400/20'
                      : 'bg-pink-50/20 dark:bg-slate-800 border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-400'
                  }`}
                >
                  <p className="font-extrabold text-[11px]">🌸 Friendly Normal</p>
                  <p className="text-[9px] text-slate-500 dark:text-slate-400 leading-tight">Sweet & caring</p>
                </button>

                <button
                  type="button"
                  onClick={() => setConversationTone('general_knowledge')}
                  className={`p-2 rounded-xl border text-left text-xs transition-all cursor-pointer ${
                    conversationTone === 'general_knowledge'
                      ? 'bg-indigo-50 border-indigo-500 text-indigo-800 dark:bg-indigo-950/70 dark:text-indigo-300 ring-2 ring-indigo-400/20'
                      : 'bg-pink-50/20 dark:bg-slate-800 border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-400'
                  }`}
                >
                  <p className="font-extrabold text-[11px]">🧠 General Knowledge</p>
                  <p className="text-[9px] text-slate-500 dark:text-slate-400 leading-tight">Facts & Science</p>
                </button>

                {currentAge !== undefined && currentAge >= 18 && (
                  <button
                    type="button"
                    onClick={() => setConversationTone('mature_flirty')}
                    className={`p-2 rounded-xl border text-left text-xs transition-all cursor-pointer col-span-2 ${
                      conversationTone === 'mature_flirty'
                        ? 'bg-rose-50 border-rose-500 text-rose-800 dark:bg-rose-950/70 dark:text-rose-300 ring-2 ring-rose-400/20'
                        : 'bg-pink-50/20 dark:bg-slate-800 border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-400'
                    }`}
                  >
                    <p className="font-extrabold text-[11px] flex items-center justify-between">
                      <span>🌹 Mature & Romantic (18+)</span>
                      <span className="text-[9px] bg-rose-200 text-rose-800 px-1.5 py-0.2 rounded-full font-bold">18+ Unlocked</span>
                    </p>
                    <p className="text-[9px] text-slate-500 dark:text-slate-400 leading-tight">Adult normal & romantic conversation</p>
                  </button>
                )}
              </div>
            </div>

            <div>
              <div className="flex items-center justify-between mb-1">
                <label className="block text-[11px] font-bold uppercase tracking-wider text-pink-600 dark:text-pink-400">
                  Password *
                </label>
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="text-[10px] text-pink-500 font-bold hover:underline cursor-pointer"
                >
                  {showPassword ? 'Hide' : 'Show'}
                </button>
              </div>
              <input
                type={showPassword ? 'text' : 'password'}
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Create password"
                className="w-full px-3.5 py-2.5 bg-pink-50/40 dark:bg-slate-800 border border-pink-200 dark:border-slate-700 rounded-xl text-xs sm:text-sm font-semibold text-slate-800 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-pink-500"
              />
            </div>

            <div>
              <label className="block text-[11px] font-bold uppercase tracking-wider text-pink-600 dark:text-pink-400 mb-1">
                Confirm Password *
              </label>
              <input
                type={showPassword ? 'text' : 'password'}
                required
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                placeholder="Re-enter password"
                className="w-full px-3.5 py-2.5 bg-pink-50/40 dark:bg-slate-800 border border-pink-200 dark:border-slate-700 rounded-xl text-xs sm:text-sm font-semibold text-slate-800 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-pink-500"
              />
            </div>

            <button
              id="create-account-submit-btn"
              type="submit"
              className="w-full py-3 mt-2 bg-gradient-to-r from-pink-600 via-rose-500 to-indigo-600 text-white font-extrabold text-sm rounded-xl shadow-md hover:opacity-95 active:scale-95 transition-all cursor-pointer flex items-center justify-center gap-2"
            >
              <span>Create Account & Continue</span>
              <span className="material-symbols-outlined text-sm">arrow_forward</span>
            </button>

            <div className="pt-2 text-center border-t border-pink-100 dark:border-slate-800">
              <p className="text-xs text-slate-600 dark:text-slate-400 font-medium">
                Already have an account?{' '}
                <button
                  type="button"
                  onClick={() => handleSwitchMode('login')}
                  className="text-pink-600 dark:text-pink-400 font-bold hover:underline cursor-pointer ml-1"
                >
                  Log In
                </button>
              </p>
            </div>
          </form>
        )}

        {/* 2. LOGIN FORM */}
        {mode === 'login' && (
          <form onSubmit={handleLogin} className="p-6 pt-2 space-y-3.5">
            <div>
              <label className="block text-[11px] font-bold uppercase tracking-wider text-pink-600 dark:text-pink-400 mb-1">
                Email Address *
              </label>
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="name@example.com"
                className="w-full px-3.5 py-2.5 bg-pink-50/40 dark:bg-slate-800 border border-pink-200 dark:border-slate-700 rounded-xl text-xs sm:text-sm font-semibold text-slate-800 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-pink-500"
              />
            </div>

            <div>
              <div className="flex items-center justify-between mb-1">
                <label className="block text-[11px] font-bold uppercase tracking-wider text-pink-600 dark:text-pink-400">
                  Password *
                </label>
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="text-[10px] text-pink-500 font-bold hover:underline cursor-pointer"
                >
                  {showPassword ? 'Hide' : 'Show'}
                </button>
              </div>
              <input
                type={showPassword ? 'text' : 'password'}
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Enter password"
                className="w-full px-3.5 py-2.5 bg-pink-50/40 dark:bg-slate-800 border border-pink-200 dark:border-slate-700 rounded-xl text-xs sm:text-sm font-semibold text-slate-800 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-pink-500"
              />
            </div>

            <div className="flex justify-end">
              <button
                type="button"
                onClick={() => handleSwitchMode('forgot_password')}
                className="text-xs text-pink-600 dark:text-pink-400 font-bold hover:underline cursor-pointer"
              >
                Forgot Password?
              </button>
            </div>

            <button
              id="login-account-submit-btn"
              type="submit"
              className="w-full py-3 mt-1 bg-gradient-to-r from-pink-600 via-rose-500 to-indigo-600 text-white font-extrabold text-sm rounded-xl shadow-md hover:opacity-95 active:scale-95 transition-all cursor-pointer flex items-center justify-center gap-2"
            >
              <span>Log In & Call Sara</span>
              <span className="material-symbols-outlined text-sm">login</span>
            </button>

            <div className="pt-2 text-center border-t border-pink-100 dark:border-slate-800">
              <p className="text-xs text-slate-600 dark:text-slate-400 font-medium">
                Don't have an account?{' '}
                <button
                  type="button"
                  onClick={() => handleSwitchMode('signup')}
                  className="text-pink-600 dark:text-pink-400 font-bold hover:underline cursor-pointer ml-1"
                >
                  Create Account
                </button>
              </p>
            </div>
          </form>
        )}

        {/* 3. FORGOT PASSWORD FORM */}
        {mode === 'forgot_password' && (
          <form onSubmit={handleResetPassword} className="p-6 pt-2 space-y-3.5">
            <div>
              <label className="block text-[11px] font-bold uppercase tracking-wider text-pink-600 dark:text-pink-400 mb-1">
                Registered Email *
              </label>
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="name@example.com"
                className="w-full px-3.5 py-2.5 bg-pink-50/40 dark:bg-slate-800 border border-pink-200 dark:border-slate-700 rounded-xl text-xs sm:text-sm font-semibold text-slate-800 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-pink-500"
              />
            </div>

            <div>
              <label className="block text-[11px] font-bold uppercase tracking-wider text-pink-600 dark:text-pink-400 mb-1">
                New Password *
              </label>
              <input
                type="password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Enter new password"
                className="w-full px-3.5 py-2.5 bg-pink-50/40 dark:bg-slate-800 border border-pink-200 dark:border-slate-700 rounded-xl text-xs sm:text-sm font-semibold text-slate-800 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-pink-500"
              />
            </div>

            <div>
              <label className="block text-[11px] font-bold uppercase tracking-wider text-pink-600 dark:text-pink-400 mb-1">
                Confirm New Password *
              </label>
              <input
                type="password"
                required
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                placeholder="Re-enter new password"
                className="w-full px-3.5 py-2.5 bg-pink-50/40 dark:bg-slate-800 border border-pink-200 dark:border-slate-700 rounded-xl text-xs sm:text-sm font-semibold text-slate-800 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-pink-500"
              />
            </div>

            <button
              type="submit"
              className="w-full py-3 mt-1 bg-gradient-to-r from-pink-600 via-rose-500 to-indigo-600 text-white font-extrabold text-sm rounded-xl shadow-md hover:opacity-95 active:scale-95 transition-all cursor-pointer flex items-center justify-center gap-2"
            >
              <span>Reset Password</span>
              <span className="material-symbols-outlined text-sm">lock_reset</span>
            </button>

            <div className="pt-2 text-center border-t border-pink-100 dark:border-slate-800">
              <button
                type="button"
                onClick={() => handleSwitchMode('login')}
                className="text-xs text-pink-600 dark:text-pink-400 font-bold hover:underline cursor-pointer"
              >
                ← Back to Login
              </button>
            </div>
          </form>
        )}

      </div>
    </div>
  );
};
