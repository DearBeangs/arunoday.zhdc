import React, { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { X, Mail, Lock, User, Phone, GraduationCap, School, BookOpen, Calendar, Check, AlertCircle, Eye, EyeOff, Search, Info } from 'lucide-react';
import { UserProfile } from '../types';
import { Button } from './ui/Button';
import { DELHI_UNIVERSITY_COLLEGES, DEPARTMENTS, COURSES, ACADEMIC_YEARS, SEMESTERS_MAP } from '../data/authData';

export interface AuthModalProps {
  isOpen: boolean;
  onClose: () => void;
  onLoginGoogle: () => Promise<void>;
  onLoginEmail: (email: string, password: string) => Promise<void>;
  onSignUpEmail: (profileData: Partial<UserProfile>, password: string) => Promise<void>;
  onForgotPassword: (email: string) => Promise<void>;
  authError?: string | null;
  language: 'hi' | 'en';
}

export const AuthModal: React.FC<AuthModalProps> = ({
  isOpen,
  onClose,
  onLoginGoogle,
  onLoginEmail,
  onSignUpEmail,
  onForgotPassword,
  authError,
  language
}) => {
  const [mode, setMode] = useState<'login' | 'signup' | 'forgot'>('login');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [localError, setLocalError] = useState<string | null>(null);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);

  // Common field states
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);

  // Sign up field states
  const [fullName, setFullName] = useState('');
  const [mobileNumber, setMobileNumber] = useState('');
  const [collegeSearch, setCollegeSearch] = useState('');
  const [selectedCollege, setSelectedCollege] = useState('');
  const [isCollegeDropdownOpen, setIsCollegeDropdownOpen] = useState(false);
  
  const [deptSearch, setDeptSearch] = useState('');
  const [selectedDept, setSelectedDept] = useState('');
  const [isDeptDropdownOpen, setIsDeptDropdownOpen] = useState(false);

  const [course, setCourse] = useState('');
  const [selectedYear, setSelectedYear] = useState('1st Year');
  const [selectedSemester, setSelectedSemester] = useState('Semester 1');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [rememberMe, setRememberMe] = useState(false);
  const [termsAccepted, setTermsAccepted] = useState(false);

  // Search filter refs and lists
  const collegeRef = useRef<HTMLDivElement>(null);
  const deptRef = useRef<HTMLDivElement>(null);

  // Reset errors when mode changes
  useEffect(() => {
    setLocalError(null);
    setSuccessMsg(null);
  }, [mode]);

  // Click outside for searchable dropdowns
  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (collegeRef.current && !collegeRef.current.contains(e.target as Node)) {
        setIsCollegeDropdownOpen(false);
      }
      if (deptRef.current && !deptRef.current.contains(e.target as Node)) {
        setIsDeptDropdownOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  // Update semester list when year changes
  useEffect(() => {
    if (SEMESTERS_MAP[selectedYear]) {
      setSelectedSemester(SEMESTERS_MAP[selectedYear][0]);
    }
  }, [selectedYear]);

  if (!isOpen) return null;

  // Filter lists
  const filteredColleges = DELHI_UNIVERSITY_COLLEGES.filter(c =>
    c.toLowerCase().includes(collegeSearch.toLowerCase())
  );

  const filteredDepts = DEPARTMENTS.filter(d =>
    d.toLowerCase().includes(deptSearch.toLowerCase())
  );

  const handleGoogleSignIn = async () => {
    setIsSubmitting(true);
    setLocalError(null);
    try {
      await onLoginGoogle();
      onClose();
    } catch (err: any) {
      console.error(err);
      setLocalError(err.message || 'Google Sign-In failed.');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleLoginSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email || !password) {
      setLocalError(language === 'hi' ? 'कृपया सभी फ़ील्ड भरें।' : 'Please fill in all fields.');
      return;
    }
    setIsSubmitting(true);
    setLocalError(null);
    try {
      await onLoginEmail(email, password);
      onClose();
    } catch (err: any) {
      console.error(err);
      if (err?.code === 'auth/operation-not-allowed' || err?.message?.includes('operation-not-allowed')) {
        setLocalError(language === 'hi' 
          ? 'ईमेल/पासवर्ड लॉगिन विकल्प आपके फायरबेस प्रोजेक्ट में बंद है। कृपया फायरबेस कंसोल -> Authentication -> Sign-in method में जाकर "Email/Password" को चालू करें।' 
          : 'Email/Password sign-in is disabled in your Firebase project. Please enable "Email/Password" under Build > Authentication > Sign-in method in your Firebase Console.');
      } else {
        setLocalError(err.message || String(err));
      }
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleSignUpSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLocalError(null);

    if (!fullName || !email || !mobileNumber || !selectedCollege || !selectedDept || !course || !password) {
      setLocalError(language === 'hi' ? 'कृपया सभी अनिवार्य फ़ील्ड भरें।' : 'Please fill in all required fields.');
      return;
    }

    if (password !== confirmPassword) {
      setLocalError(language === 'hi' ? 'पासवर्ड मेल नहीं खाते।' : 'Passwords do not match.');
      return;
    }

    if (password.length < 6) {
      setLocalError(language === 'hi' ? 'पासवर्ड कम से कम 6 अक्षरों का होना चाहिए।' : 'Password must be at least 6 characters.');
      return;
    }

    if (!termsAccepted) {
      setLocalError(language === 'hi' ? 'कृपया नियम और शर्तें स्वीकार करें।' : 'Please accept the Terms & Conditions.');
      return;
    }

    setIsSubmitting(true);
    try {
      const profileData: Partial<UserProfile> = {
        fullName,
        email,
        mobileNumber,
        university: 'Delhi University',
        college: selectedCollege,
        department: selectedDept,
        course,
        year: selectedYear,
        semester: selectedSemester,
        photoURL: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150&auto=format&fit=crop&q=80',
        rollNumber: `ZH-${Math.floor(1000 + Math.random() * 9000)}`
      };
      await onSignUpEmail(profileData, password);
      onClose();
    } catch (err: any) {
      console.error(err);
      if (err?.code === 'auth/operation-not-allowed' || err?.message?.includes('operation-not-allowed')) {
        setLocalError(language === 'hi' 
          ? 'ईमेल/पासवर्ड पंजीकरण विकल्प आपके फायरबेस प्रोजेक्ट में बंद है। कृपया फायरबेस कंसोल -> Authentication -> Sign-in method में जाकर "Email/Password" को चालू करें।' 
          : 'Email/Password registration is disabled in your Firebase project. Please enable "Email/Password" under Build > Authentication > Sign-in method in your Firebase Console.');
      } else {
        setLocalError(err.message || String(err));
      }
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleForgotSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email) {
      setLocalError(language === 'hi' ? 'कृपया ईमेल पता दर्ज करें।' : 'Please enter your email address.');
      return;
    }
    setIsSubmitting(true);
    setLocalError(null);
    setSuccessMsg(null);
    try {
      await onForgotPassword(email);
      setSuccessMsg(language === 'hi' 
        ? 'पासवर्ड रीसेट लिंक आपके ईमेल पर भेज दिया गया है।' 
        : 'Password reset link has been sent to your email.');
    } catch (err: any) {
      console.error(err);
      if (err?.code === 'auth/operation-not-allowed' || err?.message?.includes('operation-not-allowed')) {
        setLocalError(language === 'hi' 
          ? 'ईमेल सेवा विकल्प आपके फायरबेस प्रोजेक्ट में बंद है। कृपया फायरबेस कंसोल -> Authentication -> Sign-in method में जाकर "Email/Password" को चालू करें।' 
          : 'Email/Password auth services are disabled. Please enable "Email/Password" under Build > Authentication > Sign-in method in your Firebase Console.');
      } else {
        setLocalError(err.message || String(err));
      }
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div id="auth-modal-overlay" className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/60 backdrop-blur-xs overflow-y-auto">
      <motion.div
        initial={{ opacity: 0, scale: 0.95, y: 15 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        exit={{ opacity: 0, scale: 0.95, y: 15 }}
        id="auth-modal-content"
        className="relative w-full max-w-lg bg-white dark:bg-slate-900 rounded-3xl shadow-2xl border border-orange-500/10 overflow-hidden my-8"
      >
        
        {/* Banner header decoration */}
        <div className="h-2 bg-gradient-to-r from-amber-500 via-orange-600 to-red-600 w-full" />

        <div className="p-6 sm:p-8 max-h-[85vh] overflow-y-auto">
          {/* Close button */}
          <button
            onClick={onClose}
            className="absolute top-5 right-5 p-2 rounded-full hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>

          {/* Title Area */}
          <div className="text-center mb-6">
            <div className="inline-flex w-12 h-12 rounded-2xl bg-gradient-to-tr from-amber-600 via-orange-600 to-red-600 text-white items-center justify-center font-black text-2xl shadow-md shadow-orange-500/25 mb-3">
              अ
            </div>
            <h2 className="text-2xl font-black text-slate-900 dark:text-white tracking-tight">
              {mode === 'login' 
                ? (language === 'hi' ? 'अरुणोदय मंच में प्रवेश करें' : 'Login to Arunoday')
                : mode === 'signup'
                ? (language === 'hi' ? 'नया छात्र खाता बनाएं' : 'Create Student Account')
                : (language === 'hi' ? 'पासवर्ड रीसेट करें' : 'Reset Password')
              }
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-1 font-semibold">
              ARUNODAY (Hindi Sahitya Sabha) • Delhi University
            </p>
          </div>

          {/* Combined error and feedback alerts */}
          {(authError || localError) && (
            <div className="mb-4 p-3.5 bg-rose-50 dark:bg-rose-950/20 border border-rose-200 dark:border-rose-900/40 rounded-2xl flex items-start gap-2.5 text-xs text-rose-800 dark:text-rose-300 animate-fade-in">
              <AlertCircle className="w-4 h-4 text-rose-600 shrink-0 mt-0.5" />
              <div>
                <p className="font-extrabold">{language === 'hi' ? 'लॉगिन त्रुटि' : 'Auth Message'}</p>
                <p className="leading-relaxed mt-0.5">{localError || authError}</p>
              </div>
            </div>
          )}

          {successMsg && (
            <div className="mb-4 p-3.5 bg-emerald-50 dark:bg-emerald-950/20 border border-emerald-200 dark:border-emerald-900/40 rounded-2xl flex items-start gap-2.5 text-xs text-emerald-800 dark:text-emerald-300 animate-fade-in">
              <Check className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
              <p className="leading-relaxed font-bold">{successMsg}</p>
            </div>
          )}

          {/* Social Google option - Available for both Login & Signup for ease */}
          {(mode === 'login' || mode === 'signup') && (
            <div className="space-y-4">
              <button
                type="button"
                disabled={isSubmitting}
                onClick={handleGoogleSignIn}
                className="w-full flex items-center justify-center gap-3 bg-white dark:bg-slate-800 border-2 border-slate-200 dark:border-slate-700 hover:border-orange-500 dark:hover:border-orange-500 text-slate-800 dark:text-white font-bold py-3 px-4 rounded-2xl shadow-xs transition-all cursor-pointer hover:shadow-md disabled:opacity-50"
              >
                <svg className="w-5 h-5 shrink-0" viewBox="0 0 24 24">
                  <path fill="#EA4335" d="M12 5c1.6 0 3 .6 4.1 1.6l3.1-3.1C17.3 1.7 14.8 1 12 1 7.5 1 3.7 3.6 1.9 7.3l3.7 2.9C6.5 7.3 9 5 12 5z"/>
                  <path fill="#4285F4" d="M23.5 12.3c0-.8-.1-1.6-.2-2.3H12v4.5h6.5c-.3 1.5-1.1 2.8-2.4 3.7l3.7 2.9c2.2-2 3.7-5 3.7-8.8z"/>
                  <path fill="#FBBC05" d="M5.6 14.8c-.2-.8-.4-1.6-.4-2.8s.2-2 .4-2.8L1.9 6.3C.7 8.7 0 10.3 0 12s.7 3.3 1.9 5.7l3.7-2.9z"/>
                  <path fill="#34A853" d="M12 23c3.2 0 6-1.1 8-3l-3.7-2.9c-1.1.7-2.5 1.2-4.3 1.2-3 0-5.5-2.3-6.4-5.2L1.9 16C3.7 19.7 7.5 23 12 23z"/>
                </svg>
                <span>{language === 'hi' ? 'Google खाते से जारी रखें' : 'Continue with Google'}</span>
              </button>

              <div className="relative flex py-1 items-center">
                <div className="flex-grow border-t border-slate-200 dark:border-slate-700"></div>
                <span className="flex-shrink mx-4 text-slate-400 dark:text-slate-500 font-bold text-[10px] uppercase tracking-wider">
                  {language === 'hi' ? 'अथवा ईमेल से प्रवेश' : 'or continue with email'}
                </span>
                <div className="flex-grow border-t border-slate-200 dark:border-slate-700"></div>
              </div>
            </div>
          )}

          {/* FORM RENDERING BASED ON MODE */}
          <AnimatePresence mode="wait">
            {mode === 'login' && (
              <motion.form
                key="login-form"
                initial={{ opacity: 0, x: -10 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: 10 }}
                onSubmit={handleLoginSubmit}
                className="space-y-4"
              >
                <div>
                  <label className="block text-xs font-bold text-slate-500 dark:text-slate-400 mb-1.5">
                    {language === 'hi' ? 'ईमेल पता (Email Address)' : 'Email Address'}
                  </label>
                  <div className="relative">
                    <Mail className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4.5 h-4.5 text-slate-400" />
                    <input
                      type="email"
                      required
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="student@college.du.ac.in"
                      className="w-full pl-11 pr-4 py-3 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-2xl text-xs font-semibold focus:outline-none focus:border-orange-500 text-slate-900 dark:text-white"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-500 dark:text-slate-400 mb-1.5">
                    {language === 'hi' ? 'पासवर्ड (Password)' : 'Password'}
                  </label>
                  <div className="relative">
                    <Lock className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4.5 h-4.5 text-slate-400" />
                    <input
                      type={showPassword ? 'text' : 'password'}
                      required
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      placeholder="••••••••"
                      className="w-full pl-11 pr-11 py-3 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-2xl text-xs font-semibold focus:outline-none focus:border-orange-500 text-slate-900 dark:text-white"
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword(!showPassword)}
                      className="absolute right-3.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 p-1 rounded-md"
                    >
                      {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                    </button>
                  </div>
                </div>

                <div className="flex items-center justify-between text-xs font-bold">
                  <label className="flex items-center gap-2 text-slate-600 dark:text-slate-300 select-none">
                    <input
                      type="checkbox"
                      checked={rememberMe}
                      onChange={(e) => setRememberMe(e.target.checked)}
                      className="rounded border-slate-300 dark:border-slate-700 text-orange-600 focus:ring-orange-500 w-4 h-4"
                    />
                    <span>{language === 'hi' ? 'मुझे याद रखें' : 'Remember Me'}</span>
                  </label>
                  <button
                    type="button"
                    onClick={() => setMode('forgot')}
                    className="text-orange-600 hover:text-orange-700 dark:text-orange-400 hover:underline"
                  >
                    {language === 'hi' ? 'पासवर्ड भूल गए?' : 'Forgot Password?'}
                  </button>
                </div>

                <Button
                  type="submit"
                  disabled={isSubmitting}
                  variant="saffron"
                  className="w-full py-3.5 mt-2 rounded-2xl shadow-md font-bold transition-all text-sm"
                >
                  {isSubmitting ? (
                    <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin mx-auto" />
                  ) : (
                    language === 'hi' ? 'लॉगिन करें' : 'Login'
                  )}
                </Button>

                <p className="text-center text-xs font-semibold text-slate-500 mt-4">
                  {language === 'hi' ? 'नया खाता बनाना चाहते हैं?' : "Don't have an account?"}{' '}
                  <button
                    type="button"
                    onClick={() => setMode('signup')}
                    className="text-orange-600 dark:text-orange-400 font-extrabold hover:underline"
                  >
                    {language === 'hi' ? 'छात्र पंजीकरण' : 'Create New Account'}
                  </button>
                </p>
              </motion.form>
            )}

            {mode === 'signup' && (
              <motion.form
                key="signup-form"
                initial={{ opacity: 0, x: -10 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: 10 }}
                onSubmit={handleSignUpSubmit}
                className="space-y-4 pt-1"
              >
                {/* Full Name */}
                <div>
                  <label className="block text-xs font-bold text-slate-500 dark:text-slate-400 mb-1">
                    {language === 'hi' ? 'पूर्ण नाम (Full Name) *' : 'Full Name *'}
                  </label>
                  <div className="relative">
                    <User className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                    <input
                      type="text"
                      required
                      value={fullName}
                      onChange={(e) => setFullName(e.target.value)}
                      placeholder={language === 'hi' ? 'जैसे: राहुल कुमार' : 'e.g. Rahul Kumar'}
                      className="w-full pl-9 pr-4 py-2 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-xs font-semibold focus:outline-none focus:border-orange-500 text-slate-900 dark:text-white"
                    />
                  </div>
                </div>

                {/* Email Address */}
                <div>
                  <label className="block text-xs font-bold text-slate-500 dark:text-slate-400 mb-1">
                    {language === 'hi' ? 'ईमेल पता (Email Address) *' : 'Email Address *'}
                  </label>
                  <div className="relative">
                    <Mail className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                    <input
                      type="email"
                      required
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="rahul.student@college.du.ac.in"
                      className="w-full pl-9 pr-4 py-2 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-xs font-semibold focus:outline-none focus:border-orange-500 text-slate-900 dark:text-white"
                    />
                  </div>
                </div>

                {/* Mobile Number */}
                <div>
                  <label className="block text-xs font-bold text-slate-500 dark:text-slate-400 mb-1">
                    {language === 'hi' ? 'मोबाइल नंबर (Mobile Number) *' : 'Mobile Number *'}
                  </label>
                  <div className="relative">
                    <Phone className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                    <input
                      type="tel"
                      required
                      value={mobileNumber}
                      onChange={(e) => setMobileNumber(e.target.value)}
                      placeholder="+91 99999-88888"
                      className="w-full pl-9 pr-4 py-2 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-xs font-semibold focus:outline-none focus:border-orange-500 text-slate-900 dark:text-white"
                    />
                  </div>
                </div>

                {/* University - Fixed to Delhi University */}
                <div>
                  <label className="block text-xs font-bold text-slate-500 dark:text-slate-400 mb-1">
                    {language === 'hi' ? 'विश्वविद्यालय (University)' : 'University'}
                  </label>
                  <div className="relative">
                    <GraduationCap className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                    <input
                      type="text"
                      disabled
                      value="Delhi University"
                      className="w-full pl-9 pr-4 py-2 bg-slate-100 dark:bg-slate-800/80 border border-slate-200 dark:border-slate-750 rounded-xl text-xs font-semibold text-slate-500 cursor-not-allowed focus:outline-none"
                    />
                  </div>
                </div>

                {/* Searchable College Dropdown */}
                <div ref={collegeRef} className="relative">
                  <label className="block text-xs font-bold text-slate-500 dark:text-slate-400 mb-1">
                    {language === 'hi' ? 'कॉलेज (College) *' : 'College *'}
                  </label>
                  <div className="relative">
                    <School className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                    <input
                      type="text"
                      placeholder={language === 'hi' ? 'कॉलेज खोजने के लिए टाइप करें...' : 'Type to search college...'}
                      value={selectedCollege ? selectedCollege : collegeSearch}
                      onChange={(e) => {
                        setSelectedCollege('');
                        setCollegeSearch(e.target.value);
                        setIsCollegeDropdownOpen(true);
                      }}
                      onFocus={() => setIsCollegeDropdownOpen(true)}
                      className="w-full pl-9 pr-4 py-2 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-xs font-semibold focus:outline-none focus:border-orange-500 text-slate-900 dark:text-white"
                      required
                    />
                  </div>
                  {isCollegeDropdownOpen && (
                    <div className="absolute z-50 w-full mt-1 bg-white dark:bg-slate-850 border border-slate-200 dark:border-slate-700 rounded-xl max-h-48 overflow-y-auto shadow-lg text-xs">
                      {filteredColleges.length > 0 ? (
                        filteredColleges.map((col, index) => (
                          <div
                            key={index}
                            onClick={() => {
                              setSelectedCollege(col);
                              setCollegeSearch(col);
                              setIsCollegeDropdownOpen(false);
                            }}
                            className="px-4 py-2 hover:bg-orange-500 hover:text-white dark:hover:bg-orange-600 text-slate-700 dark:text-slate-200 cursor-pointer font-semibold"
                          >
                            {col}
                          </div>
                        ))
                      ) : (
                        <div className="px-4 py-2 text-slate-400 italic">
                          {language === 'hi' ? 'कोई कॉलेज नहीं मिला' : 'No college found'}
                        </div>
                      )}
                    </div>
                  )}
                </div>

                {/* Searchable Department Dropdown */}
                <div ref={deptRef} className="relative">
                  <label className="block text-xs font-bold text-slate-500 dark:text-slate-400 mb-1">
                    {language === 'hi' ? 'विभाग (Department) *' : 'Department *'}
                  </label>
                  <div className="relative">
                    <BookOpen className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                    <input
                      type="text"
                      placeholder={language === 'hi' ? 'विभाग खोजने के लिए टाइप करें...' : 'Type to search department...'}
                      value={selectedDept ? selectedDept : deptSearch}
                      onChange={(e) => {
                        setSelectedDept('');
                        setDeptSearch(e.target.value);
                        setIsDeptDropdownOpen(true);
                      }}
                      onFocus={() => setIsDeptDropdownOpen(true)}
                      className="w-full pl-9 pr-4 py-2 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-xs font-semibold focus:outline-none focus:border-orange-500 text-slate-900 dark:text-white"
                      required
                    />
                  </div>
                  {isDeptDropdownOpen && (
                    <div className="absolute z-50 w-full mt-1 bg-white dark:bg-slate-850 border border-slate-200 dark:border-slate-700 rounded-xl max-h-48 overflow-y-auto shadow-lg text-xs">
                      {filteredDepts.length > 0 ? (
                        filteredDepts.map((dept, index) => (
                          <div
                            key={index}
                            onClick={() => {
                              setSelectedDept(dept);
                              setDeptSearch(dept);
                              setIsDeptDropdownOpen(false);
                            }}
                            className="px-4 py-2 hover:bg-orange-500 hover:text-white dark:hover:bg-orange-600 text-slate-700 dark:text-slate-200 cursor-pointer font-semibold"
                          >
                            {dept}
                          </div>
                        ))
                      ) : (
                        <div className="px-4 py-2 text-slate-400 italic">
                          {language === 'hi' ? 'कोई विभाग नहीं मिला' : 'No department found'}
                        </div>
                      )}
                    </div>
                  )}
                </div>

                {/* Course (Dropdown / Input suggestion) */}
                <div>
                  <label className="block text-xs font-bold text-slate-500 dark:text-slate-400 mb-1">
                    {language === 'hi' ? 'पाठ्यक्रम / कोर्स (Course) *' : 'Course *'}
                  </label>
                  <div className="relative">
                    <BookOpen className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                    <select
                      value={course}
                      onChange={(e) => setCourse(e.target.value)}
                      className="w-full pl-9 pr-4 py-2 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-xs font-semibold focus:outline-none focus:border-orange-500 text-slate-900 dark:text-white appearance-none"
                      required
                    >
                      <option value="">{language === 'hi' ? '-- कोर्स चुनें --' : '-- Select Course --'}</option>
                      {COURSES.map((crs, idx) => (
                        <option key={idx} value={crs}>{crs}</option>
                      ))}
                    </select>
                  </div>
                </div>

                {/* Year & Semester Grid */}
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-bold text-slate-500 dark:text-slate-400 mb-1">
                      {language === 'hi' ? 'वर्तमान वर्ष (Current Year)' : 'Current Year'}
                    </label>
                    <div className="relative">
                      <Calendar className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400 animate-none" />
                      <select
                        value={selectedYear}
                        onChange={(e) => setSelectedYear(e.target.value)}
                        className="w-full pl-9 pr-4 py-2 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-xs font-semibold focus:outline-none focus:border-orange-500 text-slate-900 dark:text-white appearance-none"
                      >
                        {ACADEMIC_YEARS.map((yr, idx) => (
                          <option key={idx} value={yr}>{yr}</option>
                        ))}
                      </select>
                    </div>
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-slate-500 dark:text-slate-400 mb-1">
                      {language === 'hi' ? 'सेमेस्टर (Semester)' : 'Semester'}
                    </label>
                    <div className="relative">
                      <Calendar className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400 animate-none" />
                      <select
                        value={selectedSemester}
                        onChange={(e) => setSelectedSemester(e.target.value)}
                        className="w-full pl-9 pr-4 py-2 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-xs font-semibold focus:outline-none focus:border-orange-500 text-slate-900 dark:text-white appearance-none"
                      >
                        {SEMESTERS_MAP[selectedYear]?.map((sem, idx) => (
                          <option key={idx} value={sem}>{sem}</option>
                        ))}
                      </select>
                    </div>
                  </div>
                </div>

                {/* Password Grid */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-bold text-slate-500 dark:text-slate-400 mb-1">
                      {language === 'hi' ? 'पासवर्ड (Password) *' : 'Password *'}
                    </label>
                    <div className="relative">
                      <Lock className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                      <input
                        type={showPassword ? 'text' : 'password'}
                        required
                        value={password}
                        onChange={(e) => setPassword(e.target.value)}
                        placeholder="••••••••"
                        className="w-full pl-9 pr-4 py-2 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-xs font-semibold focus:outline-none focus:border-orange-500 text-slate-900 dark:text-white"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-slate-500 dark:text-slate-400 mb-1">
                      {language === 'hi' ? 'पासवर्ड की पुष्टि (Confirm) *' : 'Confirm Password *'}
                    </label>
                    <div className="relative">
                      <Lock className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                      <input
                        type={showPassword ? 'text' : 'password'}
                        required
                        value={confirmPassword}
                        onChange={(e) => setConfirmPassword(e.target.value)}
                        placeholder="••••••••"
                        className="w-full pl-9 pr-4 py-2 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-xs font-semibold focus:outline-none focus:border-orange-500 text-slate-900 dark:text-white"
                      />
                    </div>
                  </div>
                </div>

                {/* Show password checkbox */}
                <div className="flex justify-end text-xs font-bold">
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="text-slate-500 hover:text-slate-700 dark:text-slate-450 flex items-center gap-1"
                  >
                    {showPassword ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
                    <span>{showPassword ? (language === 'hi' ? 'पासवर्ड छुपाएं' : 'Hide password') : (language === 'hi' ? 'पासवर्ड दिखाएं' : 'Show password')}</span>
                  </button>
                </div>

                {/* Terms and Conditions */}
                <label className="flex items-start gap-2.5 text-xs font-bold text-slate-600 dark:text-slate-350 select-none">
                  <input
                    type="checkbox"
                    checked={termsAccepted}
                    onChange={(e) => setTermsAccepted(e.target.checked)}
                    className="rounded border-slate-300 dark:border-slate-700 text-orange-600 focus:ring-orange-500 w-4.5 h-4.5 shrink-0 mt-0.5"
                    required
                  />
                  <span className="leading-relaxed">
                    {language === 'hi' 
                      ? 'मैं प्रमाणित करता हूँ कि मैं दिल्ली विश्वविद्यालय का छात्र हूँ और सभा के नियमों और शर्तों से सहमत हूँ।' 
                      : 'I certify that I am a student of Delhi University and I agree to the Society\'s Terms & Conditions.'}
                  </span>
                </label>

                <Button
                  type="submit"
                  disabled={isSubmitting}
                  variant="saffron"
                  className="w-full py-3 mt-3 rounded-2xl shadow-md font-bold transition-all text-sm"
                >
                  {isSubmitting ? (
                    <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin mx-auto" />
                  ) : (
                    language === 'hi' ? 'खाता बनाएं' : 'Create Account'
                  )}
                </Button>

                <p className="text-center text-xs font-semibold text-slate-500 mt-3">
                  {language === 'hi' ? 'पहले से ही खाता है?' : 'Already have an account?'}{' '}
                  <button
                    type="button"
                    onClick={() => setMode('login')}
                    className="text-orange-600 dark:text-orange-400 font-extrabold hover:underline"
                  >
                    {language === 'hi' ? 'लॉगिन करें' : 'Login Here'}
                  </button>
                </p>
              </motion.form>
            )}

            {mode === 'forgot' && (
              <motion.form
                key="forgot-form"
                initial={{ opacity: 0, x: -10 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: 10 }}
                onSubmit={handleForgotSubmit}
                className="space-y-4"
              >
                <div className="p-3.5 bg-amber-50 dark:bg-amber-950/15 rounded-2xl border border-amber-200 dark:border-amber-900/40 text-xs text-amber-800 dark:text-amber-300 flex gap-2.5 font-bold">
                  <Info className="w-4 h-4 text-amber-600 shrink-0 mt-0.5" />
                  <p className="leading-relaxed">
                    {language === 'hi'
                      ? 'अपना ईमेल पता दर्ज करें, हम आपके खाते को पुनर्प्राप्त करने के लिए एक पासवर्ड रीसेट लिंक भेजेंगे।'
                      : 'Enter your registered email address and we will send you a secure link to reset your password.'}
                  </p>
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-500 dark:text-slate-400 mb-1.5">
                    {language === 'hi' ? 'ईमेल पता (Email Address)' : 'Email Address'}
                  </label>
                  <div className="relative">
                    <Mail className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4.5 h-4.5 text-slate-400" />
                    <input
                      type="email"
                      required
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="rahul@college.du.ac.in"
                      className="w-full pl-11 pr-4 py-3 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-2xl text-xs font-semibold focus:outline-none focus:border-orange-500 text-slate-900 dark:text-white"
                    />
                  </div>
                </div>

                <Button
                  type="submit"
                  disabled={isSubmitting}
                  variant="saffron"
                  className="w-full py-3.5 mt-2 rounded-2xl shadow-md font-bold transition-all text-sm"
                >
                  {isSubmitting ? (
                    <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin mx-auto" />
                  ) : (
                    language === 'hi' ? 'रीसेट लिंक भेजें' : 'Send Reset Link'
                  )}
                </Button>

                <div className="text-center text-xs font-extrabold mt-4">
                  <button
                    type="button"
                    onClick={() => setMode('login')}
                    className="text-orange-600 dark:text-orange-400 hover:underline"
                  >
                    {language === 'hi' ? 'लॉगिन पर वापस जाएं' : 'Back to Login'}
                  </button>
                </div>
              </motion.form>
            )}
          </AnimatePresence>

        </div>
      </motion.div>
    </div>
  );
};
