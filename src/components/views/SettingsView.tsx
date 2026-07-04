import React, { useState, useRef } from 'react';
import { 
  Settings, User, GraduationCap, Eye, Globe, Shield, 
  Lock, Bell, Share2, Laptop, Smartphone, Key, Upload,
  CheckCircle, AlertTriangle, RefreshCw, X, ShieldAlert,
  ArrowRight, Mail, Phone, Calendar, Trash2
} from 'lucide-react';
import { UserProfile, EventRegistration } from '../../types';
import { useLanguage } from '../../lib/LanguageProvider';
import { useTheme } from '../../lib/ThemeProvider';
import { useToast } from '../../lib/ToastProvider';

export interface SettingsViewProps {
  currentUser: UserProfile;
  passes: EventRegistration[];
  onUpdateProfile: (updatedData: Partial<UserProfile>) => Promise<void>;
  onDeleteAccount: () => Promise<void>;
}

type SettingsSection = 
  | 'general' 
  | 'account' 
  | 'security' 
  | 'privacy' 
  | 'notifications' 
  | 'sessions';

export const SettingsView: React.FC<SettingsViewProps> = ({
  currentUser,
  passes,
  onUpdateProfile,
  onDeleteAccount
}) => {
  const { language, toggleLanguage } = useLanguage();
  const { theme, toggleTheme } = useTheme();
  const toast = useToast();
  const fileInputRef = useRef<HTMLInputElement>(null);

  // Active Section State
  const [activeSection, setActiveSection] = useState<SettingsSection>('general');

  // General Form States
  const [fullName, setFullName] = useState(currentUser.fullName);
  const [nickname, setNickname] = useState(currentUser.nickname || '');
  const [tagline, setTagline] = useState(currentUser.tagline || '');
  const [bio, setBio] = useState(currentUser.bio || '');
  const [photoURL, setPhotoURL] = useState(currentUser.photoURL);

  // Account Form States
  const [course, setCourse] = useState(currentUser.course);
  const [year, setYear] = useState(currentUser.year);
  const [rollNumber, setRollNumber] = useState(currentUser.rollNumber);
  const [department, setDepartment] = useState(currentUser.department);
  const [mobileNumber, setMobileNumber] = useState(currentUser.mobileNumber);

  // Security Form States
  const [localPassword, setLocalPassword] = useState(currentUser.localPassword || '');
  const [isChangingPass, setIsChangingPass] = useState(false);
  const [passwordError, setPasswordError] = useState('');
  const [passwordSuccess, setPasswordSuccess] = useState('');

  // Privacy States
  const [isPublicProfile, setIsPublicProfile] = useState(currentUser.isPublicProfile ?? true);
  const [allowAuditLogs, setAllowAuditLogs] = useState(currentUser.allowAuditLogs ?? true);

  // Notifications States
  const [emailNotifications, setEmailNotifications] = useState(currentUser.emailNotifications ?? true);
  const [smsNotifications, setSmsNotifications] = useState(currentUser.smsNotifications ?? true);
  const [pushNotifications, setPushNotifications] = useState(currentUser.pushNotifications ?? false);

  // Connected Accounts States
  const [connectedGoogle, setConnectedGoogle] = useState(currentUser.connectedGoogle ?? currentUser.uid.length > 20);
  const [connectedGithub, setConnectedGithub] = useState(currentUser.connectedGithub ?? false);

  // Sessions States
  const [sessions, setSessions] = useState([
    { id: 'sess-1', device: 'Chrome on Windows 11', location: 'New Delhi, India', lastActive: 'Active now', isCurrent: true, type: 'desktop' },
    { id: 'sess-2', device: 'Safari on iPhone 15', location: 'Delhi NCR, India', lastActive: '2 hours ago', isCurrent: false, type: 'mobile' },
    { id: 'sess-3', device: 'Firefox on macOS Sonoma', location: 'Noida, India', lastActive: '3 days ago', isCurrent: false, type: 'desktop' }
  ]);

  // General Feedback Toasts
  const [saveStatus, setSaveStatus] = useState<'idle' | 'saving' | 'saved' | 'error'>('idle');
  const [errorMessage, setErrorMessage] = useState('');

  // Delete Account Confirmation States
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [deleteConfirmationText, setDeleteConfirmationText] = useState('');

  // Handlers
  const handleSaveGeneral = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaveStatus('saving');
    try {
      await onUpdateProfile({
        fullName,
        nickname,
        tagline,
        bio,
        photoURL
      });
      setSaveStatus('saved');
      setTimeout(() => setSaveStatus('idle'), 3000);
    } catch (err) {
      setSaveStatus('error');
      setErrorMessage(language === 'hi' ? 'सामान्य सेटिंग्स सुरक्षित करने में विफल।' : 'Failed to save general settings.');
    }
  };

  const handleSaveAccount = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaveStatus('saving');
    try {
      await onUpdateProfile({
        course,
        year,
        rollNumber,
        department,
        mobileNumber
      });
      setSaveStatus('saved');
      setTimeout(() => setSaveStatus('idle'), 3000);
    } catch (err) {
      setSaveStatus('error');
      setErrorMessage(language === 'hi' ? 'शैक्षणिक सेटिंग्स सुरक्षित करने में विफल।' : 'Failed to save academic settings.');
    }
  };

  const handleSaveSecurity = async (e: React.FormEvent) => {
    e.preventDefault();
    setPasswordError('');
    setPasswordSuccess('');

    if (localPassword.trim().length < 4) {
      setPasswordError(language === 'hi' ? 'पासवर्ड/पिन कम से कम 4 अंकों का होना चाहिए।' : 'PIN must be at least 4 digits long.');
      return;
    }

    try {
      await onUpdateProfile({ localPassword });
      setPasswordSuccess(language === 'hi' ? 'सुरक्षा पिन सफलतापूर्वक अपडेट किया गया!' : 'Security PIN updated successfully!');
      setIsChangingPass(false);
      setTimeout(() => setPasswordSuccess(''), 4000);
    } catch (err) {
      setPasswordError(language === 'hi' ? 'अपडेट करने में विफल।' : 'Failed to update passkey.');
    }
  };

  const handleTogglePrivacy = async (key: 'isPublicProfile' | 'allowAuditLogs', val: boolean) => {
    if (key === 'isPublicProfile') {
      setIsPublicProfile(val);
    } else {
      setAllowAuditLogs(val);
    }
    try {
      await onUpdateProfile({ [key]: val });
    } catch (err) {
      console.error(err);
    }
  };

  const handleToggleNotifications = async (key: 'emailNotifications' | 'smsNotifications' | 'pushNotifications', val: boolean) => {
    if (key === 'emailNotifications') {
      setEmailNotifications(val);
    } else if (key === 'smsNotifications') {
      setSmsNotifications(val);
    } else {
      setPushNotifications(val);
    }
    try {
      await onUpdateProfile({ [key]: val });
    } catch (err) {
      console.error(err);
    }
  };

  const handleToggleConnection = async (key: 'connectedGoogle' | 'connectedGithub', val: boolean) => {
    if (key === 'connectedGoogle') {
      setConnectedGoogle(val);
    } else {
      setConnectedGithub(val);
    }
    try {
      await onUpdateProfile({ [key]: val });
    } catch (err) {
      console.error(err);
    }
  };

  const handleRevokeSession = (sessionId: string) => {
    setSessions(prev => prev.filter(s => s.id !== sessionId));
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (file.size > 2 * 1024 * 1024) {
      toast.error(language === 'hi' ? 'फ़ाइल का आकार 2MB से कम होना चाहिए।' : 'File size should be less than 2MB.');
      return;
    }

    const reader = new FileReader();
    reader.onloadend = async () => {
      const base64String = reader.result as string;
      setPhotoURL(base64String);
      try {
        await onUpdateProfile({ photoURL: base64String });
        setSaveStatus('saved');
        setTimeout(() => setSaveStatus('idle'), 3000);
      } catch (err) {
        console.error('Error saving uploaded image:', err);
      }
    };
    reader.readAsDataURL(file);
  };

  const handleDeleteAccountConfirm = async () => {
    if (deleteConfirmationText !== 'DELETE') {
      toast.warning(language === 'hi' ? 'कृपया पुष्टि करने के लिए "DELETE" टाइप करें।' : 'Please type "DELETE" to confirm.');
      return;
    }
    try {
      await onDeleteAccount();
    } catch (err) {
      console.error(err);
    }
  };

  // Nav labels translation map
  const getSectionLabel = (sec: SettingsSection) => {
    const maps: Record<SettingsSection, { en: string; hi: string }> = {
      general: { en: 'General', hi: 'सामान्य सेटिंग्स' },
      account: { en: 'Account', hi: 'खाता विवरण' },
      security: { en: 'Security', hi: 'सुरक्षा और पिन' },
      privacy: { en: 'Privacy', hi: 'गोपनीयता' },
      notifications: { en: 'Notifications', hi: 'सूचनाएं' },
      sessions: { en: 'Sessions', hi: 'सक्रिय सत्र' }
    };
    return language === 'hi' ? maps[sec].hi : maps[sec].en;
  };

  // Menu items array with icons
  const sidebarItems: { id: SettingsSection; icon: React.ReactNode }[] = [
    { id: 'general', icon: <Settings className="w-4 h-4" /> },
    { id: 'account', icon: <User className="w-4 h-4" /> },
    { id: 'security', icon: <Shield className="w-4 h-4" /> },
    { id: 'privacy', icon: <Lock className="w-4 h-4" /> },
    { id: 'notifications', icon: <Bell className="w-4 h-4" /> },
    { id: 'sessions', icon: <Laptop className="w-4 h-4" /> }
  ];

  return (
    <div className="max-w-6xl mx-auto py-4 px-2 sm:px-6 space-y-8 animate-fade-in text-slate-800 dark:text-slate-100">
      
      {/* Top Breadcrumb Header */}
      <div className="border-b border-slate-200 dark:border-slate-800 pb-4 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <div className="flex items-center gap-2 text-xs font-bold text-slate-400 dark:text-slate-500 uppercase tracking-widest">
            <span>{currentUser.fullName}</span>
            <ArrowRight className="w-3.5 h-3.5 text-slate-300 dark:text-slate-700" />
            <span className="text-orange-600 dark:text-orange-400">{language === 'hi' ? 'सेटिंग्स' : 'Settings'}</span>
          </div>
          <h1 className="text-2xl font-black mt-1 tracking-tight flex items-center gap-2">
            <Settings className="w-6 h-6 text-orange-600 dark:text-orange-400 animate-spin-slow" />
            <span>{language === 'hi' ? 'मंच सेटिंग्स' : 'Platform Settings'}</span>
          </h1>
        </div>
        
        {/* Status Indicators */}
        {saveStatus === 'saving' && (
          <div className="flex items-center gap-2 bg-slate-100 dark:bg-slate-800 px-3 py-1.5 rounded-xl border border-slate-200 dark:border-slate-700 text-xs font-semibold">
            <RefreshCw className="w-3.5 h-3.5 animate-spin text-orange-500" />
            <span>{language === 'hi' ? 'सुरक्षित किया जा रहा है...' : 'Saving changes...'}</span>
          </div>
        )}
        {saveStatus === 'saved' && (
          <div className="flex items-center gap-2 bg-emerald-500/10 border border-emerald-500/20 px-3 py-1.5 rounded-xl text-emerald-600 dark:text-emerald-400 text-xs font-extrabold animate-pulse">
            <CheckCircle className="w-3.5 h-3.5" />
            <span>{language === 'hi' ? 'सफलतापूर्वक सुरक्षित!' : 'Saved successfully!'}</span>
          </div>
        )}
      </div>

      {/* Main Grid: GitHub style Sidebar + Content */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-8 items-start">
        
        {/* Sidebar Navigation */}
        <div className="md:col-span-1 space-y-2">
          
          {/* Mobile Selector Dropdown */}
          <div className="block md:hidden">
            <label className="block text-xs font-black text-slate-400 dark:text-slate-500 uppercase tracking-wider mb-2">
              {language === 'hi' ? 'सेटिंग अनुभाग चुनें:' : 'SELECT SECTION:'}
            </label>
            <select
              value={activeSection}
              onChange={(e) => setActiveSection(e.target.value as SettingsSection)}
              className="w-full px-4 py-3 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl text-xs font-bold text-slate-700 dark:text-slate-200 focus:outline-none focus:ring-2 focus:ring-orange-500/40"
            >
              {sidebarItems.map((item) => (
                <option key={item.id} value={item.id}>
                  {getSectionLabel(item.id)}
                </option>
              ))}
            </select>
          </div>

          {/* Desktop Sidebar Buttons */}
          <div className="hidden md:flex flex-col space-y-1 bg-white dark:bg-slate-900 border border-slate-150 dark:border-slate-800 p-2.5 rounded-3xl shadow-xs">
            <span className="px-3 py-2 text-[10px] font-black text-slate-400 dark:text-slate-500 uppercase tracking-widest block border-b border-slate-100 dark:border-slate-800/80 mb-2">
              {language === 'hi' ? 'व्यक्तिगत सेटिंग्स' : 'USER SETTINGS'}
            </span>
            {sidebarItems.map((item) => {
              const isActive = activeSection === item.id;
              return (
                <button
                  key={item.id}
                  onClick={() => setActiveSection(item.id)}
                  className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-xs font-bold transition-all text-left cursor-pointer ${
                    isActive 
                      ? 'bg-orange-500/10 text-orange-600 dark:bg-orange-500/20 dark:text-orange-400 font-black scale-102 border-l-4 border-orange-500 pl-2.5' 
                      : 'text-slate-600 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800/60'
                  }`}
                >
                  <span className={`${isActive ? 'text-orange-600 dark:text-orange-400' : 'text-slate-400 dark:text-slate-500'}`}>
                    {item.icon}
                  </span>
                  <span>{getSectionLabel(item.id)}</span>
                </button>
              );
            })}
          </div>

          {/* Mini Info Card */}
          <div className="hidden md:block bg-slate-50 dark:bg-slate-800/35 p-5 rounded-3xl border border-slate-100 dark:border-slate-800/50 text-center">
            <img
              src={currentUser.photoURL}
              alt={currentUser.fullName}
              className="w-12 h-12 rounded-full object-cover mx-auto ring-2 ring-orange-500/20"
              referrerPolicy="no-referrer"
            />
            <h4 className="text-xs font-extrabold text-slate-800 dark:text-slate-200 mt-2.5">
              {currentUser.fullName}
            </h4>
            <p className="text-[10px] text-slate-400 mt-0.5 font-mono">
              {currentUser.email}
            </p>
          </div>
        </div>

        {/* Content Box */}
        <div className="md:col-span-3 bg-white dark:bg-slate-900 border border-slate-150 dark:border-slate-800 rounded-3xl p-6 sm:p-8 shadow-sm min-h-[500px]">
          
          {/* General Section */}
          {activeSection === 'general' && (
            <div className="space-y-6">
              <div>
                <h2 className="text-xl font-black text-slate-800 dark:text-slate-100">
                  {language === 'hi' ? 'सामान्य सेटिंग्स (General)' : 'General settings'}
                </h2>
                <p className="text-xs text-slate-400 dark:text-slate-500 mt-1">
                  {language === 'hi' ? 'अपनी बुनियादी प्रोफ़ाइल जानकारी और सार्वजनिक पहचान प्रबंधित करें।' : 'Manage your basic profile information, nickname, and digital presence.'}
                </p>
              </div>

              {/* Profile Avatar Upload */}
              <div className="flex items-center gap-6 p-4 bg-slate-50 dark:bg-slate-800/30 rounded-2xl border border-slate-100/60 dark:border-slate-800">
                <div className="relative w-16 h-16 shrink-0">
                  <img
                    src={photoURL}
                    alt={fullName}
                    className="w-16 h-16 rounded-full object-cover border border-slate-200 dark:border-slate-700 ring-2 ring-orange-500/10"
                    referrerPolicy="no-referrer"
                  />
                  <button
                    type="button"
                    onClick={() => fileInputRef.current?.click()}
                    className="absolute -bottom-1 -right-1 p-1.5 bg-orange-600 hover:bg-orange-700 text-white rounded-full shadow-md border border-white dark:border-slate-900 cursor-pointer"
                  >
                    <Upload className="w-3 h-3" />
                  </button>
                  <input
                    type="file"
                    ref={fileInputRef}
                    onChange={handleFileChange}
                    accept="image/*"
                    className="hidden"
                  />
                </div>
                <div>
                  <h3 className="text-xs font-extrabold">{language === 'hi' ? 'प्रोफ़ाइल फोटो' : 'Profile Photo'}</h3>
                  <p className="text-[10px] text-slate-400 mt-0.5">
                    {language === 'hi' ? 'नया फोटो अपलोड करने के लिए कैमरे पर क्लिक करें (2MB सीमा)' : 'Click camera button to upload custom PNG/JPG (Max 2MB)'}
                  </p>
                </div>
              </div>

              <form onSubmit={handleSaveGeneral} className="space-y-5">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                  <div>
                    <label className="block text-xs font-bold text-slate-500 dark:text-slate-400 mb-1.5">
                      {language === 'hi' ? 'सार्वजनिक नाम' : 'Public Name'}
                    </label>
                    <input
                      type="text"
                      value={fullName}
                      onChange={(e) => setFullName(e.target.value)}
                      className="w-full px-4 py-2.5 bg-slate-50/50 dark:bg-slate-800/50 border border-slate-200/80 dark:border-slate-700/80 rounded-xl text-xs font-semibold focus:outline-none focus:border-orange-500"
                      required
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-slate-500 dark:text-slate-400 mb-1.5">
                      {language === 'hi' ? 'उपनाम (Nick Name)' : 'Nick Name / Handle'}
                    </label>
                    <input
                      type="text"
                      placeholder="@kavi_delhi"
                      value={nickname}
                      onChange={(e) => setNickname(e.target.value)}
                      className="w-full px-4 py-2.5 bg-slate-50/50 dark:bg-slate-800/50 border border-slate-200/80 dark:border-slate-700/80 rounded-xl text-xs font-semibold focus:outline-none focus:border-orange-500"
                    />
                  </div>

                  <div className="sm:col-span-2">
                    <label className="block text-xs font-bold text-slate-500 dark:text-slate-400 mb-1.5">
                      {language === 'hi' ? 'शीर्षक / टैगलाइन' : 'Profile Tagline'}
                    </label>
                    <input
                      type="text"
                      placeholder={language === 'hi' ? 'हिंदी साहित्य अनुरागी' : 'Hindi Literature Enthusiast'}
                      value={tagline}
                      onChange={(e) => setTagline(e.target.value)}
                      className="w-full px-4 py-2.5 bg-slate-50/50 dark:bg-slate-800/50 border border-slate-200/80 dark:border-slate-700/80 rounded-xl text-xs font-semibold focus:outline-none focus:border-orange-500"
                    />
                  </div>

                  <div className="sm:col-span-2">
                    <label className="block text-xs font-bold text-slate-500 dark:text-slate-400 mb-1.5">
                      {language === 'hi' ? 'बायो / परिचय' : 'Bio / Short description'}
                    </label>
                    <textarea
                      rows={3}
                      placeholder={language === 'hi' ? 'अपने साहित्यिक रुचियों के बारे में बताएं...' : 'Tell us about your interests in poetry, essays, and Hindi literature...'}
                      value={bio}
                      onChange={(e) => setBio(e.target.value)}
                      className="w-full px-4 py-2.5 bg-slate-50/50 dark:bg-slate-800/50 border border-slate-200/80 dark:border-slate-700/80 rounded-xl text-xs font-semibold focus:outline-none focus:border-orange-500 resize-none"
                    />
                  </div>
                </div>

                <div className="flex justify-end pt-3">
                  <button
                    type="submit"
                    className="px-5 py-2.5 bg-orange-600 hover:bg-orange-700 text-white rounded-xl text-xs font-bold transition-all shadow-md shadow-orange-600/10 cursor-pointer"
                  >
                    {language === 'hi' ? 'सामान्य जानकारी सुरक्षित करें' : 'Update Profile'}
                  </button>
                </div>
              </form>
            </div>
          )}

          {/* Account Section */}
          {activeSection === 'account' && (
            <div className="space-y-6">
              <div>
                <h2 className="text-xl font-black text-slate-800 dark:text-slate-100">
                  {language === 'hi' ? 'शैक्षणिक और खाता विवरण (Account)' : 'Academic & College details'}
                </h2>
                <p className="text-xs text-slate-400 dark:text-slate-500 mt-1">
                  {language === 'hi' ? 'ज़कीर हुसैन दिल्ली कॉलेज की सदस्यता और शैक्षणिक जानकारी अपडेट करें।' : 'Review and update your Zakir Husain Delhi College academic credentials and enrollment records.'}
                </p>
              </div>

              <form onSubmit={handleSaveAccount} className="space-y-5">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                  <div>
                    <label className="block text-xs font-bold text-slate-500 dark:text-slate-400 mb-1.5">
                      {language === 'hi' ? 'कॉलेज रोल नंबर (College Roll Number)' : 'College Roll Number'}
                    </label>
                    <input
                      type="text"
                      value={rollNumber}
                      onChange={(e) => setRollNumber(e.target.value)}
                      className="w-full px-4 py-2.5 bg-slate-50/50 dark:bg-slate-800/50 border border-slate-200/80 dark:border-slate-700/80 rounded-xl text-xs font-semibold focus:outline-none focus:border-orange-500"
                      required
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-slate-500 dark:text-slate-400 mb-1.5">
                      {language === 'hi' ? 'कोर्स / पाठ्यक्रम (Course)' : 'Course / Curriculum'}
                    </label>
                    <input
                      type="text"
                      value={course}
                      onChange={(e) => setCourse(e.target.value)}
                      className="w-full px-4 py-2.5 bg-slate-50/50 dark:bg-slate-800/50 border border-slate-200/80 dark:border-slate-700/80 rounded-xl text-xs font-semibold focus:outline-none focus:border-orange-500"
                      required
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-slate-500 dark:text-slate-400 mb-1.5">
                      {language === 'hi' ? 'शैक्षणिक वर्ष (Year)' : 'Academic Year'}
                    </label>
                    <select
                      value={year}
                      onChange={(e) => setYear(e.target.value)}
                      className="w-full px-4 py-2.5 bg-slate-50/50 dark:bg-slate-800/50 border border-slate-200/80 dark:border-slate-700/80 rounded-xl text-xs font-semibold focus:outline-none focus:border-orange-500"
                    >
                      <option value="1st Year">{language === 'hi' ? 'प्रथम वर्ष (1st Year)' : '1st Year'}</option>
                      <option value="2nd Year">{language === 'hi' ? 'द्वितीय वर्ष (2nd Year)' : '2nd Year'}</option>
                      <option value="3rd Year">{language === 'hi' ? 'तृतीय वर्ष (3rd Year)' : '3rd Year'}</option>
                      <option value="Faculty / Editorial Council">{language === 'hi' ? 'संकाय मंडल (Faculty)' : 'Faculty'}</option>
                    </select>
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-slate-500 dark:text-slate-400 mb-1.5">
                      {language === 'hi' ? 'विभाग (Department)' : 'Department'}
                    </label>
                    <input
                      type="text"
                      value={department}
                      onChange={(e) => setDepartment(e.target.value)}
                      className="w-full px-4 py-2.5 bg-slate-50/50 dark:bg-slate-800/50 border border-slate-200/80 dark:border-slate-700/80 rounded-xl text-xs font-semibold focus:outline-none focus:border-orange-500"
                      required
                    />
                  </div>

                  <div className="sm:col-span-2">
                    <label className="block text-xs font-bold text-slate-500 dark:text-slate-400 mb-1.5">
                      {language === 'hi' ? 'मोबाइल नंबर (Mobile Number)' : 'Mobile Number'}
                    </label>
                    <input
                      type="tel"
                      value={mobileNumber}
                      onChange={(e) => setMobileNumber(e.target.value)}
                      className="w-full px-4 py-2.5 bg-slate-50/50 dark:bg-slate-800/50 border border-slate-200/80 dark:border-slate-700/80 rounded-xl text-xs font-semibold focus:outline-none focus:border-orange-500"
                      required
                    />
                  </div>
                </div>

                <div className="flex justify-end pt-3">
                  <button
                    type="submit"
                    className="px-5 py-2.5 bg-orange-600 hover:bg-orange-700 text-white rounded-xl text-xs font-bold transition-all shadow-md shadow-orange-600/10 cursor-pointer"
                  >
                    {language === 'hi' ? 'शैक्षणिक विवरण अपडेट करें' : 'Save Account Settings'}
                  </button>
                </div>
              </form>
            </div>
          )}

          {/* Security Section */}
          {activeSection === 'security' && (
            <div className="space-y-6">
              <div>
                <h2 className="text-xl font-black text-slate-800 dark:text-slate-100">
                  {language === 'hi' ? 'सुरक्षा और स्थानीय पिन (Security)' : 'Security & PIN settings'}
                </h2>
                <p className="text-xs text-slate-400 dark:text-slate-500 mt-1">
                  {language === 'hi' ? 'स्थानीय डिवाइस पर प्रवेश पत्र के स्व-सत्यापन और लॉगिन सुरक्षा के लिए सुरक्षा पिन।' : 'Set up a local passkey/PIN to protect your ticket validations on this device.'}
                </p>
              </div>

              <form onSubmit={handleSaveSecurity} className="space-y-5">
                <div className="bg-slate-50 dark:bg-slate-800/40 p-5 rounded-2xl border border-slate-100 dark:border-slate-800/80">
                  <div className="flex items-start gap-3">
                    <Lock className="w-5 h-5 text-orange-500 shrink-0 mt-0.5" />
                    <div>
                      <h3 className="text-xs font-extrabold">{language === 'hi' ? '4-अंकों का इन-ऐप पासकोड' : '4-Digit In-App Passcode'}</h3>
                      <p className="text-[10px] text-slate-400 mt-0.5">
                        {language === 'hi' ? 'यह समन्वयक पैनल और पंजीकरण टिकटों की सुरक्षा की पुष्टि करता है।' : 'Used to lock and unlock sensitive passes or coordinator actions locally.'}
                      </p>
                    </div>
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-500 dark:text-slate-400 mb-1.5">
                    {language === 'hi' ? 'नया सुरक्षा पिन / पासवर्ड' : 'New Security PIN / Passkey'}
                  </label>
                  <input
                    type="password"
                    maxLength={16}
                    value={localPassword}
                    onChange={(e) => setLocalPassword(e.target.value)}
                    className="w-full px-4 py-2.5 bg-slate-50/50 dark:bg-slate-800/50 border border-slate-200/80 dark:border-slate-700/80 rounded-xl text-xs font-mono font-bold focus:outline-none focus:border-orange-500"
                    placeholder="••••"
                    required
                  />
                </div>

                {passwordError && (
                  <p className="text-xs text-red-600 font-bold">{passwordError}</p>
                )}

                {passwordSuccess && (
                  <p className="text-xs text-emerald-600 font-bold">{passwordSuccess}</p>
                )}

                <div className="flex justify-end">
                  <button
                    type="submit"
                    className="px-5 py-2.5 bg-orange-600 hover:bg-orange-700 text-white rounded-xl text-xs font-bold transition-all shadow-md shadow-orange-600/10 cursor-pointer"
                  >
                    {language === 'hi' ? 'सुरक्षा पिन सुरक्षित करें' : 'Update Security PIN'}
                  </button>
                </div>
              </form>
            </div>
          )}

          {/* Privacy Section */}
          {activeSection === 'privacy' && (
            <div className="space-y-6">
              <div>
                <h2 className="text-xl font-black text-slate-800 dark:text-slate-100">
                  {language === 'hi' ? 'गोपनीयता सेटिंग्स (Privacy)' : 'Privacy & Data control'}
                </h2>
                <p className="text-xs text-slate-400 dark:text-slate-500 mt-1">
                  {language === 'hi' ? 'नियंत्रित करें कि आपकी साहित्यिक गतिविधियों और व्यक्तिगत विवरणों को कौन देख सकता है।' : 'Control who can view your literary achievements and how your digital data is logged.'}
                </p>
              </div>

              <div className="space-y-4">
                
                {/* Public profile toggle */}
                <div className="flex items-center justify-between p-4 bg-slate-50 dark:bg-slate-800/35 rounded-2xl border border-slate-100 dark:border-slate-850">
                  <div>
                    <h3 className="text-xs font-extrabold">{language === 'hi' ? 'सार्वजनिक सदस्य प्रोफ़ाइल' : 'Public Member Profile'}</h3>
                    <p className="text-[10px] text-slate-400 mt-0.5">{language === 'hi' ? 'क्या अन्य छात्र कॉलेज की गतिविधियों में आपका नाम देख सकते हैं।' : 'Allow other registered members to search your profile and see your achievements.'}</p>
                  </div>
                  <button
                    onClick={() => handleTogglePrivacy('isPublicProfile', !isPublicProfile)}
                    className={`w-11 h-6 rounded-full transition-colors relative cursor-pointer ${isPublicProfile ? 'bg-orange-600' : 'bg-slate-300 dark:bg-slate-700'}`}
                  >
                    <span className={`absolute top-1 left-1 bg-white w-4 h-4 rounded-full transition-transform ${isPublicProfile ? 'translate-x-5' : ''}`} />
                  </button>
                </div>

                {/* Audit Logs toggle */}
                <div className="flex items-center justify-between p-4 bg-slate-50 dark:bg-slate-800/35 rounded-2xl border border-slate-100 dark:border-slate-850">
                  <div>
                    <h3 className="text-xs font-extrabold">{language === 'hi' ? 'सुरक्षा ऑडिट लॉगिंग' : 'Security Audit Logging'}</h3>
                    <p className="text-[10px] text-slate-400 mt-0.5">{language === 'hi' ? 'उपकरण सत्रों और पास जनरेशन के लिए ऑडिट लॉग सहेजें।' : 'Track ticket scans, device check-ins, and profile updates in security logs.'}</p>
                  </div>
                  <button
                    onClick={() => handleTogglePrivacy('allowAuditLogs', !allowAuditLogs)}
                    className={`w-11 h-6 rounded-full transition-colors relative cursor-pointer ${allowAuditLogs ? 'bg-orange-600' : 'bg-slate-300 dark:bg-slate-700'}`}
                  >
                    <span className={`absolute top-1 left-1 bg-white w-4 h-4 rounded-full transition-transform ${allowAuditLogs ? 'translate-x-5' : ''}`} />
                  </button>
                </div>

                {/* Personal Data download */}
                <div className="p-4 bg-amber-500/5 rounded-2xl border border-amber-500/10 flex items-center justify-between">
                  <div>
                    <h3 className="text-xs font-extrabold text-amber-700 dark:text-amber-400">{language === 'hi' ? 'मेरा व्यक्तिगत डेटा डाउनलोड करें' : 'Download My Personal Data'}</h3>
                    <p className="text-[10px] text-slate-400 mt-0.5">{language === 'hi' ? 'सभा से जुड़े अपने सभी पास और विवरणों की JSON फ़ाइल।' : 'Download a machine-readable JSON bundle containing your registered events and credentials.'}</p>
                  </div>
                  <button
                    onClick={() => {
                      const dataStr = "data:text/json;charset=utf-8," + encodeURIComponent(JSON.stringify(currentUser, null, 2));
                      const downloadAnchor = document.createElement('a');
                      downloadAnchor.setAttribute("href", dataStr);
                      downloadAnchor.setAttribute("download", `arunoday_profile_${currentUser.rollNumber}.json`);
                      document.body.appendChild(downloadAnchor);
                      downloadAnchor.click();
                      downloadAnchor.remove();
                    }}
                    className="px-3 py-1.5 bg-amber-600 hover:bg-amber-700 text-white rounded-lg text-[10px] font-bold cursor-pointer"
                  >
                    Export JSON
                  </button>
                </div>

              </div>
            </div>
          )}

          {/* Notifications Section */}
          {activeSection === 'notifications' && (
            <div className="space-y-6">
              <div>
                <h2 className="text-xl font-black text-slate-800 dark:text-slate-100">
                  {language === 'hi' ? 'सूचना प्राथमिकताएं (Notifications)' : 'Notification Preferences'}
                </h2>
                <p className="text-xs text-slate-400 dark:text-slate-500 mt-1">
                  {language === 'hi' ? 'चुनें कि आपको नए साहित्यिक उत्सवों और पत्रिकाओं की जानकारी कैसे प्राप्त होगी।' : 'Configure how and when you receive literary event updates, entry tickets, and journal publications.'}
                </p>
              </div>

              <div className="space-y-4">
                
                {/* Email Alert Toggle */}
                <div className="flex items-center justify-between p-4 bg-slate-50 dark:bg-slate-800/35 rounded-2xl border border-slate-100 dark:border-slate-850">
                  <div>
                    <h3 className="text-xs font-extrabold">{language === 'hi' ? 'ईमेल सूचनाएं' : 'Email Notifications'}</h3>
                    <p className="text-[10px] text-slate-400 mt-0.5">{language === 'hi' ? 'नया नोटिस या कार्यक्रम जारी होने पर ईमेल द्वारा सूचित करें।' : 'Receive news of upcoming panel sessions and magazine launches at your email.'}</p>
                  </div>
                  <button
                    onClick={() => handleToggleNotifications('emailNotifications', !emailNotifications)}
                    className={`w-11 h-6 rounded-full transition-colors relative cursor-pointer ${emailNotifications ? 'bg-orange-600' : 'bg-slate-300 dark:bg-slate-700'}`}
                  >
                    <span className={`absolute top-1 left-1 bg-white w-4 h-4 rounded-full transition-transform ${emailNotifications ? 'translate-x-5' : ''}`} />
                  </button>
                </div>

                {/* SMS alert Toggle */}
                <div className="flex items-center justify-between p-4 bg-slate-50 dark:bg-slate-800/35 rounded-2xl border border-slate-100 dark:border-slate-850">
                  <div>
                    <h3 className="text-xs font-extrabold">{language === 'hi' ? 'एसएमएस अलर्ट' : 'SMS Alerts'}</h3>
                    <p className="text-[10px] text-slate-400 mt-0.5">{language === 'hi' ? 'रजिस्टर किए गए पास की संख्या मोबाइल पर एसएमएस द्वारा भेजें।' : 'Send your barcode entry pass registration number as instant SMS alert.'}</p>
                  </div>
                  <button
                    onClick={() => handleToggleNotifications('smsNotifications', !smsNotifications)}
                    className={`w-11 h-6 rounded-full transition-colors relative cursor-pointer ${smsNotifications ? 'bg-orange-600' : 'bg-slate-300 dark:bg-slate-700'}`}
                  >
                    <span className={`absolute top-1 left-1 bg-white w-4 h-4 rounded-full transition-transform ${smsNotifications ? 'translate-x-5' : ''}`} />
                  </button>
                </div>

                {/* Push notification Toggle */}
                <div className="flex items-center justify-between p-4 bg-slate-50 dark:bg-slate-800/35 rounded-2xl border border-slate-100 dark:border-slate-850">
                  <div>
                    <h3 className="text-xs font-extrabold">{language === 'hi' ? 'ब्राउज़र पुश सूचनाएं' : 'Browser Push Notifications'}</h3>
                    <p className="text-[10px] text-slate-400 mt-0.5">{language === 'hi' ? 'कार्यक्रम के समय ब्राउज़र में तत्काल सूचनाएं भेजें।' : 'Allow instant real-time browser alerts when registration deadlines are approaching.'}</p>
                  </div>
                  <button
                    onClick={() => handleToggleNotifications('pushNotifications', !pushNotifications)}
                    className={`w-11 h-6 rounded-full transition-colors relative cursor-pointer ${pushNotifications ? 'bg-orange-600' : 'bg-slate-300 dark:bg-slate-700'}`}
                  >
                    <span className={`absolute top-1 left-1 bg-white w-4 h-4 rounded-full transition-transform ${pushNotifications ? 'translate-x-5' : ''}`} />
                  </button>
                </div>

              </div>
            </div>
          )}



          {/* Sessions Section */}
          {activeSection === 'sessions' && (
            <div className="space-y-6">
              <div>
                <h2 className="text-xl font-black text-slate-800 dark:text-slate-100">
                  {language === 'hi' ? 'सक्रिय सत्र (Sessions)' : 'Active browser sessions'}
                </h2>
                <p className="text-xs text-slate-400 dark:text-slate-500 mt-1">
                  {language === 'hi' ? 'आपके अरुणोदय खाते में वर्तमान में सक्रिय ब्राउज़र और उपकरण सत्र।' : 'Review and revoke web sessions logged into this student portal.'}
                </p>
              </div>

              <div className="space-y-4">
                {sessions.map((sess) => (
                  <div key={sess.id} className="flex items-center justify-between p-4 bg-slate-50 dark:bg-slate-800/40 rounded-2xl border border-slate-150 dark:border-slate-800/80">
                    <div className="flex items-center gap-3">
                      <div className="p-2.5 bg-white dark:bg-slate-850 rounded-xl border border-slate-100 dark:border-slate-700">
                        {sess.type === 'desktop' ? <Laptop className="w-5 h-5 text-slate-500" /> : <Smartphone className="w-5 h-5 text-slate-500" />}
                      </div>
                      <div>
                        <div className="flex items-center gap-1.5 flex-wrap">
                          <span className="text-xs font-extrabold text-slate-800 dark:text-slate-100">{sess.device}</span>
                          {sess.isCurrent && (
                            <span className="text-[8px] bg-orange-500/10 text-orange-600 dark:bg-orange-500/20 px-1.5 py-0.2 rounded font-extrabold uppercase tracking-wide">
                              {language === 'hi' ? 'यह उपकरण' : 'THIS DEVICE'}
                            </span>
                          )}
                        </div>
                        <span className="text-[10px] text-slate-400 block mt-0.5">
                          {sess.location} • {sess.lastActive}
                        </span>
                      </div>
                    </div>

                    {!sess.isCurrent && (
                      <button
                        onClick={() => handleRevokeSession(sess.id)}
                        className="text-[10px] font-bold text-red-600 hover:text-red-700 dark:text-red-400 dark:hover:text-red-300 border border-red-200 dark:border-red-900/40 px-2.5 py-1.5 rounded-xl hover:bg-red-50 dark:hover:bg-red-950/20 cursor-pointer transition-all"
                      >
                        {language === 'hi' ? 'सत्र समाप्त करें' : 'Revoke Session'}
                      </button>
                    )}
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* High Risk Account Purging options in Account section */}
          {activeSection === 'account' && (
            <div className="mt-8 pt-6 border-t border-red-500/10 bg-red-500/5 dark:bg-red-950/10 border border-red-500/15 rounded-3xl p-6">
              <h2 className="text-lg font-black text-red-600 dark:text-red-400 mb-2 flex items-center gap-2">
                <Trash2 className="w-5 h-5" />
                <span>{language === 'hi' ? 'खाता स्थायी रूप से हटाएं' : 'Permanently Delete Account'}</span>
              </h2>
              <p className="text-xs text-red-900/70 dark:text-red-300/60 leading-relaxed mb-4">
                {language === 'hi' 
                  ? 'सावधान: यह क्रिया अपरिवर्तनीय है। आपके द्वारा सहेजे गए सभी डिजिटल पास, उपस्थिति डेटा, व्यक्तिगत विवरण और सभा पंजीकरण रिकॉर्ड्स स्थायी रूप से नष्ट हो जाएंगे।' 
                  : 'Warning: This action is permanent and irreversible. All your entry passes, check-in histories, and council registration profiles will be completely purged.'}
              </p>

              {!showDeleteModal ? (
                <button
                  type="button"
                  onClick={() => setShowDeleteModal(true)}
                  className="flex items-center gap-1.5 px-5 py-2.5 bg-red-600 hover:bg-red-700 text-white rounded-xl text-xs font-bold transition-all shadow-md shadow-red-600/10 cursor-pointer"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                  <span>{language === 'hi' ? 'हां, मेरा खाता हटाएं' : 'Yes, Delete My Account'}</span>
                </button>
              ) : (
                <div className="p-4 bg-white dark:bg-slate-900 rounded-2xl border border-red-200 dark:border-red-900/30 space-y-4">
                  <div className="flex items-start gap-3">
                    <AlertTriangle className="w-5 h-5 text-red-600 shrink-0 mt-0.5" />
                    <div>
                      <h3 className="text-xs font-extrabold text-red-700 dark:text-red-400">
                        {language === 'hi' ? 'सुरक्षा सत्यापन आवश्यक है' : 'Security Verification Required'}
                      </h3>
                      <p className="text-[11px] text-slate-500 mt-0.5">
                        {language === 'hi' 
                          ? 'पुष्टि करने के लिए कृपया नीचे दिए गए इनपुट में बड़े अक्षरों में "DELETE" टाइप करें।' 
                          : 'To confirm permanent account termination, please type the word "DELETE" below.'}
                      </p>
                    </div>
                  </div>

                  <input
                    type="text"
                    placeholder="DELETE"
                    value={deleteConfirmationText}
                    onChange={(e) => setDeleteConfirmationText(e.target.value)}
                    className="w-full px-4 py-2 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-xs font-mono font-bold uppercase tracking-wider text-center focus:outline-none focus:border-red-500"
                  />

                  <div className="flex gap-2">
                    <button
                      type="button"
                      onClick={() => {
                        setShowDeleteModal(false);
                        setDeleteConfirmationText('');
                      }}
                      className="px-4 py-2 bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-300 rounded-xl text-xs font-bold cursor-pointer"
                    >
                      {language === 'hi' ? 'वापस जाएं' : 'Keep Account'}
                    </button>
                    <button
                      type="button"
                      onClick={handleDeleteAccountConfirm}
                      disabled={deleteConfirmationText !== 'DELETE'}
                      className="px-4 py-2 bg-red-600 hover:bg-red-700 text-white rounded-xl text-xs font-bold transition-all disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer"
                    >
                      {language === 'hi' ? 'सत्यापित करें और हटाएं' : 'Confirm & Delete'}
                    </button>
                  </div>
                </div>
              )}
            </div>
          )}

        </div>

      </div>

    </div>
  );
};
