import React, { useState, useRef } from 'react';
import { 
  User, Mail, Phone, GraduationCap, Award, Trash2, Key, 
  Clock, Laptop, Smartphone, CheckCircle2, Upload, Calendar, 
  UserX, AlertTriangle, ShieldCheck, Bookmark, Settings, Save, Edit2
} from 'lucide-react';
import { UserProfile, EventRegistration } from '../../types';
import { useLanguage } from '../../lib/LanguageProvider';
import { useToast } from '../../lib/ToastProvider';

export interface ProfileViewProps {
  currentUser: UserProfile;
  passes: EventRegistration[];
  onUpdateProfile: (updatedData: Partial<UserProfile>) => Promise<void>;
  onDeleteAccount: () => Promise<void>;
}

// Curated avatars for users to pick from
const PRESET_AVATARS = [
  { id: '1', name: 'Kabir/Sufi Pen', url: 'https://images.unsplash.com/photo-1456513080510-7bf3a84b82f8?w=150&auto=format&fit=crop&q=80' },
  { id: '2', name: 'Saraswati Wisdom', url: 'https://images.unsplash.com/photo-1544947950-fa07a98d237f?w=150&auto=format&fit=crop&q=80' },
  { id: '3', name: 'Youth Leader Male', url: 'https://images.unsplash.com/photo-1539571696357-5a69c17a67c6?w=150&auto=format&fit=crop&q=80' },
  { id: '4', name: 'Youth Leader Female', url: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150&auto=format&fit=crop&q=80' },
  { id: '5', name: 'Editorial Scholar', url: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=150&auto=format&fit=crop&q=80' }
];

export const ProfileView: React.FC<ProfileViewProps> = ({
  currentUser,
  passes,
  onUpdateProfile,
  onDeleteAccount
}) => {
  const { language } = useLanguage();
  const toast = useToast();
  const fileInputRef = useRef<HTMLInputElement>(null);

  // Edit Mode state
  const [isEditing, setIsEditing] = useState(false);
  
  // Fields state
  const [fullName, setFullName] = useState(currentUser.fullName);
  const [course, setCourse] = useState(currentUser.course);
  const [year, setYear] = useState(currentUser.year);
  const [rollNumber, setRollNumber] = useState(currentUser.rollNumber);
  const [mobileNumber, setMobileNumber] = useState(currentUser.mobileNumber);
  const [department, setDepartment] = useState(currentUser.department);
  const [photoURL, setPhotoURL] = useState(currentUser.photoURL);

  // Password / Pin state
  const [localPassword, setLocalPassword] = useState(currentUser.localPassword || '');
  const [isChangingPassword, setIsChangingPassword] = useState(false);
  const [passwordError, setPasswordError] = useState('');
  const [passwordSuccess, setPasswordSuccess] = useState('');

  // Delete modal state
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [deleteConfirmationText, setDeleteConfirmationText] = useState('');

  // Save general status
  const [saveStatus, setSaveStatus] = useState<'idle' | 'saving' | 'saved'>('idle');

  // Device revocation list mock
  const [devices, setDevices] = useState([
    { id: 'dev-1', device: 'Chrome on Windows 11', location: 'New Delhi, India', lastActive: 'Active now', isCurrent: true, type: 'desktop' },
    { id: 'dev-2', device: 'Safari on iPhone 15', location: 'Delhi NCR, India', lastActive: '2 hours ago', isCurrent: false, type: 'mobile' }
  ]);

  // Handle preset avatar selection
  const handleSelectPreset = async (url: string) => {
    setPhotoURL(url);
    try {
      await onUpdateProfile({ photoURL: url });
      setSaveStatus('saved');
      setTimeout(() => setSaveStatus('idle'), 3000);
    } catch (e) {
      console.error(e);
    }
  };

  // Handle picture upload (Base64 data URL)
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

  // Save profile info
  const handleSaveDetails = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaveStatus('saving');
    try {
      await onUpdateProfile({
        fullName,
        course,
        year,
        rollNumber,
        mobileNumber,
        department
      });
      setSaveStatus('saved');
      setIsEditing(false);
      setTimeout(() => setSaveStatus('idle'), 3000);
    } catch (err) {
      setSaveStatus('idle');
      console.error(err);
    }
  };

  // Change Local Password/Pin
  const handleSavePassword = async (e: React.FormEvent) => {
    e.preventDefault();
    setPasswordError('');
    setPasswordSuccess('');

    if (localPassword.trim().length < 4) {
      setPasswordError(language === 'hi' ? 'पासवर्ड/पिन कम से कम 4 अंकों का होना चाहिए।' : 'Passkey/PIN must be at least 4 characters long.');
      return;
    }

    try {
      await onUpdateProfile({ localPassword });
      setPasswordSuccess(language === 'hi' ? 'पासवर्ड/पिन सफलतापूर्वक अपडेट किया गया!' : 'Passkey/PIN updated successfully!');
      setIsChangingPassword(false);
      setTimeout(() => setPasswordSuccess(''), 4000);
    } catch (err) {
      setPasswordError(language === 'hi' ? 'अपडेट करने में विफल।' : 'Failed to update passkey.');
    }
  };

  // Revoke device
  const handleRevokeDevice = (deviceId: string) => {
    setDevices(prev => prev.filter(d => d.id !== deviceId));
  };

  // Confirm Account Deletion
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

  // Dynamic Timeline generation from registrations & profile info
  const timelineEvents = [
    {
      id: 'signup',
      title: language === 'hi' ? 'अरुणोदय मंच पर स्वागत' : 'Joined Arunoday Platform',
      date: currentUser.createdAt ? new Date(currentUser.createdAt).toLocaleDateString(language === 'hi' ? 'hi-IN' : 'en-US', { day: 'numeric', month: 'long', year: 'numeric' }) : 'Joined recently',
      description: language === 'hi' ? 'हिन्दी साहित्य सभा के डिजिटल परिवार के रूप में आपका खाता स्थापित हुआ।' : 'Your digital account with Zakir Husain Delhi College Hindi Literary Society was created.',
      icon: <CheckCircle2 className="w-5 h-5 text-emerald-500" />,
      color: 'emerald'
    },
    ...passes.map(pass => ({
      id: pass.id,
      title: language === 'hi' ? `${pass.eventTitle} हेतु पंजीकरण` : `Registered for ${pass.eventTitle}`,
      date: new Date(pass.createdAt).toLocaleDateString(language === 'hi' ? 'hi-IN' : 'en-US', { day: 'numeric', month: 'long', year: 'numeric' }),
      description: language === 'hi' 
        ? `पंजीकरण संख्या ${pass.registrationNumber} के साथ प्रवेश पत्र प्राप्त हुआ। स्टेटस: ${pass.status === 'present' ? 'उपस्थिति दर्ज' : 'पंजीकृत'}`
        : `Generated entry pass with registration code ${pass.registrationNumber}. Status: ${pass.status === 'present' ? 'Attended' : 'Registered'}`,
      icon: <Bookmark className="w-5 h-5 text-orange-500" />,
      color: 'orange'
    }))
  ].sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());

  const isGoogleUser = currentUser.uid.length > 20; // Standard Google uids are long strings

  return (
    <div className="max-w-5xl mx-auto space-y-8 animate-fade-in">
      
      {/* Top Banner Cover */}
      <div className="relative h-44 rounded-3xl overflow-hidden bg-gradient-to-r from-amber-700 via-orange-800 to-amber-900 shadow-xl flex items-end p-6">
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_top_right,rgba(255,165,0,0.15),transparent)] pointer-events-none" />
        <div className="flex flex-col md:flex-row md:items-center justify-between w-full gap-4 z-10">
          <div>
            <span className="text-[10px] uppercase tracking-widest text-amber-200 font-extrabold bg-amber-500/20 px-2 py-0.5 rounded-md border border-amber-500/30">
              {language === 'hi' ? 'छात्र प्रोफ़ाइल कार्ड' : 'STUDENT MEMBERSHIP CARD'}
            </span>
            <h1 className="text-3xl font-black text-white mt-1">
              {currentUser.fullName}
            </h1>
            <p className="text-xs text-orange-100 mt-0.5 flex items-center gap-1">
              <GraduationCap className="w-4 h-4 text-amber-300" />
              {currentUser.course} • {currentUser.year}
            </p>
          </div>

          <div className="flex items-center gap-2">
            {!isEditing ? (
              <button
                onClick={() => setIsEditing(true)}
                className="flex items-center gap-1 px-4 py-2 bg-white/10 hover:bg-white/20 text-white rounded-xl text-xs font-bold transition-all border border-white/20 cursor-pointer"
              >
                <Edit2 className="w-3.5 h-3.5 text-amber-300" />
                <span>{language === 'hi' ? 'प्रोफ़ाइल संपादित करें' : 'Edit Profile'}</span>
              </button>
            ) : (
              <button
                onClick={() => setIsEditing(false)}
                className="flex items-center gap-1 px-4 py-2 bg-red-600/30 hover:bg-red-600/50 text-white rounded-xl text-xs font-bold transition-all border border-red-500/20 cursor-pointer"
              >
                <span>{language === 'hi' ? 'रद्द करें' : 'Cancel'}</span>
              </button>
            )}
            <span className="text-xs font-black bg-amber-500 text-white px-3 py-1.5 rounded-xl border border-amber-600 shadow-sm uppercase tracking-wider">
              {currentUser.role === 'admin' 
                ? (language === 'hi' ? 'एडमिन' : 'Admin') 
                : currentUser.role === 'coordinator' 
                ? (language === 'hi' ? 'समन्वयक' : 'Coordinator') 
                : (language === 'hi' ? 'छात्र' : 'Student')}
            </span>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        
        {/* Left Column: Avatar Controls & Preset Library */}
        <div className="lg:col-span-1 space-y-8">
          
          {/* Avatar Profile & Upload */}
          <div className="bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-800 rounded-3xl p-6 shadow-sm text-center relative overflow-hidden">
            <h2 className="text-sm font-extrabold text-slate-800 dark:text-slate-100 text-left mb-4 flex items-center gap-2 border-b border-slate-50 dark:border-slate-800 pb-2">
              <User className="w-4 h-4 text-orange-500" />
              <span>{language === 'hi' ? 'प्रोफ़ाइल चित्र' : 'Profile Picture'}</span>
            </h2>

            <div className="relative w-28 h-28 mx-auto group">
              <img
                src={photoURL}
                alt={currentUser.fullName}
                referrerPolicy="no-referrer"
                className="w-28 h-28 rounded-full object-cover ring-4 ring-orange-500/20 dark:ring-orange-500/40 border border-slate-100 dark:border-slate-800"
              />
              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                className="absolute bottom-0 right-0 p-2 bg-orange-600 hover:bg-orange-700 text-white rounded-full shadow-lg transition-all border border-white dark:border-slate-900 cursor-pointer"
                title={language === 'hi' ? 'नया फोटो अपलोड करें' : 'Upload new photo'}
              >
                <Upload className="w-3.5 h-3.5" />
              </button>
              <input
                type="file"
                ref={fileInputRef}
                onChange={handleFileChange}
                accept="image/*"
                className="hidden"
              />
            </div>

            <p className="text-[10px] text-slate-400 dark:text-slate-500 mt-3 font-mono">
              Base64 Format. Size &lt; 2MB.
            </p>

            {/* Presets Grid */}
            <div className="mt-6 pt-5 border-t border-slate-100 dark:border-slate-800">
              <span className="text-[10px] uppercase font-black text-slate-400 dark:text-slate-500 block mb-3 text-left">
                {language === 'hi' ? 'साहित्यिक प्रविष्टि अवतार चुनें:' : 'CHOOSE FROM LITERARY AVATARS:'}
              </span>
              <div className="grid grid-cols-5 gap-2">
                {PRESET_AVATARS.map((av) => (
                  <button
                    key={av.id}
                    onClick={() => handleSelectPreset(av.url)}
                    className={`w-10 h-10 rounded-full overflow-hidden border transition-all hover:scale-105 hover:border-orange-500 cursor-pointer ${
                      photoURL === av.url ? 'ring-2 ring-orange-500 border-transparent scale-110' : 'border-slate-200 dark:border-slate-700'
                    }`}
                    title={av.name}
                  >
                    <img src={av.url} alt={av.name} className="w-full h-full object-cover" />
                  </button>
                ))}
              </div>
            </div>

            {saveStatus === 'saved' && (
              <div className="mt-4 p-2 bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 text-xs rounded-xl font-bold flex items-center justify-center gap-1 animate-pulse">
                <CheckCircle2 className="w-4 h-4" />
                <span>{language === 'hi' ? 'अवतार अपडेट कर दिया गया है' : 'Avatar updated successfully'}</span>
              </div>
            )}
          </div>

          {/* Quick Stats Panel */}
          <div className="bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-800 rounded-3xl p-6 shadow-sm">
            <h2 className="text-sm font-extrabold text-slate-800 dark:text-slate-100 mb-4 flex items-center gap-2 border-b border-slate-50 dark:border-slate-800 pb-2">
              <Award className="w-4 h-4 text-orange-500" />
              <span>{language === 'hi' ? 'सभा सहभागिता' : 'Society Activity'}</span>
            </h2>
            <div className="grid grid-cols-2 gap-4">
              <div className="p-4 bg-slate-50 dark:bg-slate-800/50 rounded-2xl text-center border border-slate-100/50 dark:border-slate-800">
                <span className="text-2xl font-black text-orange-600 dark:text-orange-400">{passes.length}</span>
                <span className="text-[10px] text-slate-500 dark:text-slate-400 block mt-1">
                  {language === 'hi' ? 'साहित्य उत्सव पास' : 'Event passes'}
                </span>
              </div>
              <div className="p-4 bg-slate-50 dark:bg-slate-800/50 rounded-2xl text-center border border-slate-100/50 dark:border-slate-800">
                <span className="text-2xl font-black text-amber-600 dark:text-amber-400">
                  {passes.filter(p => p.status === 'present').length}
                </span>
                <span className="text-[10px] text-slate-500 dark:text-slate-400 block mt-1">
                  {language === 'hi' ? 'दर्ज उपस्थिति' : 'Checked-in events'}
                </span>
              </div>
            </div>
          </div>

        </div>

        {/* Right Column: Details Forms, Password, Devices & Deletion */}
        <div className="lg:col-span-2 space-y-8">
          
          {/* Main Details Form */}
          <div className="bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-800 rounded-3xl p-6 shadow-sm">
            <h2 className="text-lg font-black text-slate-800 dark:text-slate-100 mb-6 flex items-center gap-2 border-b border-slate-50 dark:border-slate-800 pb-3">
              <Settings className="w-5 h-5 text-orange-500" />
              <span>{language === 'hi' ? 'व्यक्तिगत और शैक्षणिक विवरण' : 'Personal & Academic Details'}</span>
            </h2>

            <form onSubmit={handleSaveDetails} className="space-y-6">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                
                {/* Full name */}
                <div>
                  <label className="block text-xs font-bold text-slate-500 dark:text-slate-400 mb-1.5">
                    {language === 'hi' ? 'पूर्ण नाम (Full Name)' : 'Full Name'}
                  </label>
                  <div className="relative">
                    <User className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                    <input
                      type="text"
                      disabled={!isEditing}
                      value={fullName}
                      onChange={(e) => setFullName(e.target.value)}
                      className="w-full pl-10 pr-4 py-2.5 bg-slate-50/50 dark:bg-slate-800/50 border border-slate-200/80 dark:border-slate-700/80 rounded-xl text-xs font-semibold focus:outline-none focus:border-orange-500 disabled:opacity-65"
                      required
                    />
                  </div>
                </div>

                {/* Roll Number */}
                <div>
                  <label className="block text-xs font-bold text-slate-500 dark:text-slate-400 mb-1.5">
                    {language === 'hi' ? 'कॉलेज रोल नंबर (College Roll Number)' : 'College Roll Number'}
                  </label>
                  <div className="relative">
                    <Award className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                    <input
                      type="text"
                      disabled={!isEditing}
                      value={rollNumber}
                      onChange={(e) => setRollNumber(e.target.value)}
                      className="w-full pl-10 pr-4 py-2.5 bg-slate-50/50 dark:bg-slate-800/50 border border-slate-200/80 dark:border-slate-700/80 rounded-xl text-xs font-semibold focus:outline-none focus:border-orange-500 disabled:opacity-65"
                      required
                    />
                  </div>
                </div>

                {/* Course */}
                <div>
                  <label className="block text-xs font-bold text-slate-500 dark:text-slate-400 mb-1.5">
                    {language === 'hi' ? 'पाठ्यक्रम / कोर्स (Course)' : 'Course'}
                  </label>
                  <div className="relative">
                    <GraduationCap className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                    <input
                      type="text"
                      disabled={!isEditing}
                      value={course}
                      onChange={(e) => setCourse(e.target.value)}
                      className="w-full pl-10 pr-4 py-2.5 bg-slate-50/50 dark:bg-slate-800/50 border border-slate-200/80 dark:border-slate-700/80 rounded-xl text-xs font-semibold focus:outline-none focus:border-orange-500 disabled:opacity-65"
                      required
                    />
                  </div>
                </div>

                {/* Year */}
                <div>
                  <label className="block text-xs font-bold text-slate-500 dark:text-slate-400 mb-1.5">
                    {language === 'hi' ? 'वर्ष (Year)' : 'Year'}
                  </label>
                  <div className="relative">
                    <Calendar className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                    <select
                      disabled={!isEditing}
                      value={year}
                      onChange={(e) => setYear(e.target.value)}
                      className="w-full pl-10 pr-4 py-2.5 bg-slate-50/50 dark:bg-slate-800/50 border border-slate-200/80 dark:border-slate-700/80 rounded-xl text-xs font-semibold focus:outline-none focus:border-orange-500 disabled:opacity-65 appearance-none"
                    >
                      <option value="1st Year">{language === 'hi' ? 'प्रथम वर्ष (1st Year)' : '1st Year'}</option>
                      <option value="2nd Year">{language === 'hi' ? 'द्वितीय वर्ष (2nd Year)' : '2nd Year'}</option>
                      <option value="3rd Year">{language === 'hi' ? 'तृतीय वर्ष (3rd Year)' : '3rd Year'}</option>
                      <option value="Faculty / Editorial Council">{language === 'hi' ? 'संकाय मंडल (Faculty)' : 'Faculty'}</option>
                    </select>
                  </div>
                </div>

                {/* Department */}
                <div>
                  <label className="block text-xs font-bold text-slate-500 dark:text-slate-400 mb-1.5">
                    {language === 'hi' ? 'विभाग (Department)' : 'Department'}
                  </label>
                  <div className="relative">
                    <Bookmark className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                    <input
                      type="text"
                      disabled={!isEditing}
                      value={department}
                      onChange={(e) => setDepartment(e.target.value)}
                      className="w-full pl-10 pr-4 py-2.5 bg-slate-50/50 dark:bg-slate-800/50 border border-slate-200/80 dark:border-slate-700/80 rounded-xl text-xs font-semibold focus:outline-none focus:border-orange-500 disabled:opacity-65"
                      required
                    />
                  </div>
                </div>

                {/* Email (Always Read-Only for Auth safety) */}
                <div>
                  <label className="block text-xs font-bold text-slate-500 dark:text-slate-400 mb-1.5">
                    {language === 'hi' ? 'ईमेल पता (Email - अपरिवर्तनीय)' : 'Email (Read-only)'}
                  </label>
                  <div className="relative">
                    <Mail className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                    <input
                      type="email"
                      disabled
                      value={currentUser.email}
                      className="w-full pl-10 pr-4 py-2.5 bg-slate-100/70 dark:bg-slate-800/75 border border-slate-200/50 dark:border-slate-700/50 rounded-xl text-xs font-semibold text-slate-500 cursor-not-allowed focus:outline-none"
                    />
                  </div>
                </div>

                {/* Mobile Number */}
                <div className="md:col-span-2">
                  <label className="block text-xs font-bold text-slate-500 dark:text-slate-400 mb-1.5">
                    {language === 'hi' ? 'मोबाइल नंबर (Mobile Number)' : 'Mobile Number'}
                  </label>
                  <div className="relative">
                    <Phone className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                    <input
                      type="tel"
                      disabled={!isEditing}
                      value={mobileNumber}
                      onChange={(e) => setMobileNumber(e.target.value)}
                      className="w-full pl-10 pr-4 py-2.5 bg-slate-50/50 dark:bg-slate-800/50 border border-slate-200/80 dark:border-slate-700/80 rounded-xl text-xs font-semibold focus:outline-none focus:border-orange-500 disabled:opacity-65"
                      placeholder="+91 99999-88888"
                      required
                    />
                  </div>
                </div>

              </div>

              {isEditing && (
                <div className="flex justify-end gap-3 pt-4 border-t border-slate-100 dark:border-slate-800">
                  <button
                    type="button"
                    onClick={() => {
                      setFullName(currentUser.fullName);
                      setCourse(currentUser.course);
                      setYear(currentUser.year);
                      setRollNumber(currentUser.rollNumber);
                      setMobileNumber(currentUser.mobileNumber);
                      setDepartment(currentUser.department);
                      setIsEditing(false);
                    }}
                    className="px-4 py-2 border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-300 rounded-xl text-xs font-bold hover:bg-slate-50 dark:hover:bg-slate-800 transition-all cursor-pointer"
                  >
                    {language === 'hi' ? 'निरस्त करें' : 'Reset'}
                  </button>
                  <button
                    type="submit"
                    className="flex items-center gap-1.5 px-5 py-2 bg-orange-600 hover:bg-orange-700 text-white rounded-xl text-xs font-bold transition-all shadow-md shadow-orange-600/10 cursor-pointer"
                  >
                    <Save className="w-3.5 h-3.5" />
                    <span>{language === 'hi' ? 'विवरण सुरक्षित करें' : 'Save Changes'}</span>
                  </button>
                </div>
              )}
            </form>

            {saveStatus === 'saved' && !isEditing && (
              <div className="mt-4 p-3 bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 text-xs rounded-xl font-bold flex items-center gap-1.5 animate-pulse">
                <CheckCircle2 className="w-4 h-4" />
                <span>{language === 'hi' ? 'व्यक्तिगत विवरण सफलतापूर्वक सुरक्षित कर दिए गए हैं।' : 'Personal information updated successfully.'}</span>
              </div>
            )}
          </div>

          {/* Change In-App Security PIN / Password */}
          <div className="bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-800 rounded-3xl p-6 shadow-sm">
            <h2 className="text-lg font-black text-slate-800 dark:text-slate-100 mb-2 flex items-center gap-2 border-b border-slate-50 dark:border-slate-800 pb-3">
              <Key className="w-5 h-5 text-orange-500" />
              <span>{language === 'hi' ? 'स्थानीय सुरक्षा पासवर्ड / पिन' : 'Local Safety Passkey / PIN'}</span>
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400 mb-4 leading-relaxed">
              {isGoogleUser 
                ? (language === 'hi' 
                  ? 'चूंकि आप Google लॉगिन के साथ जुड़े हुए हैं, आपकी सुरक्षा सीधे Google द्वारा प्रबंधित की जाती है। हालांकि, आप स्थानीय सुरक्षा के लिए एक इन-ऐप पासवर्ड/पिन सेट कर सकते हैं।' 
                  : 'Since you are authenticated using Google, your account security is managed by Google. You may still set an in-app passkey below for local device and pass operations verification.')
                : (language === 'hi'
                  ? 'स्थानीय छात्र / समन्वयक डेमो सत्रों के लिए सुरक्षा क्रेडेंशियल।'
                  : 'Security credentials used for protecting student demo/local coordination sessions.')}
            </p>

            {isChangingPassword ? (
              <form onSubmit={handleSavePassword} className="space-y-4">
                <div>
                  <label className="block text-xs font-bold text-slate-500 dark:text-slate-400 mb-1.5">
                    {language === 'hi' ? 'नया 4-अंकों का सुरक्षा पिन / पासवर्ड' : 'New 4-Digit In-App Security Passkey'}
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

                <div className="flex gap-2">
                  <button
                    type="button"
                    onClick={() => setIsChangingPassword(false)}
                    className="px-4 py-2 border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-300 rounded-xl text-xs font-bold hover:bg-slate-50 dark:hover:bg-slate-800 cursor-pointer"
                  >
                    {language === 'hi' ? 'रद्द करें' : 'Cancel'}
                  </button>
                  <button
                    type="submit"
                    className="px-4 py-2 bg-orange-600 hover:bg-orange-700 text-white rounded-xl text-xs font-bold cursor-pointer"
                  >
                    {language === 'hi' ? 'पिन बदलें' : 'Save PIN'}
                  </button>
                </div>
              </form>
            ) : (
              <div className="flex items-center justify-between">
                <div>
                  <span className="text-xs font-extrabold text-slate-700 dark:text-slate-200">
                    {language === 'hi' ? 'सुरक्षा पासकी स्टेटस' : 'In-App Verification Key'}
                  </span>
                  <span className="text-[10px] text-slate-400 block mt-0.5">
                    {localPassword ? (language === 'hi' ? 'सक्रिय (••••)' : 'Configured (••••)') : (language === 'hi' ? 'सक्रिय नहीं है' : 'Not configured')}
                  </span>
                </div>
                <button
                  type="button"
                  onClick={() => setIsChangingPassword(true)}
                  className="px-4 py-2 bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200 rounded-xl text-xs font-bold transition-all border border-slate-200/40 dark:border-slate-700/40 cursor-pointer"
                >
                  {localPassword ? (language === 'hi' ? 'पिन बदलें' : 'Update Passkey') : (language === 'hi' ? 'पिन सेट करें' : 'Setup Passkey')}
                </button>
              </div>
            )}

            {passwordSuccess && (
              <div className="mt-4 p-3 bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 text-xs rounded-xl font-bold flex items-center gap-1 animate-pulse">
                <CheckCircle2 className="w-4 h-4" />
                <span>{passwordSuccess}</span>
              </div>
            )}
          </div>

          {/* Activity Timeline */}
          <div className="bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-800 rounded-3xl p-6 shadow-sm">
            <h2 className="text-lg font-black text-slate-800 dark:text-slate-100 mb-6 flex items-center gap-2 border-b border-slate-50 dark:border-slate-800 pb-3">
              <Clock className="w-5 h-5 text-orange-500" />
              <span>{language === 'hi' ? 'साहित्यिक गतिविधि समयरेखा' : 'Literary Activity Timeline'}</span>
            </h2>

            <div className="space-y-6 relative before:absolute before:left-4 before:top-2 before:bottom-2 before:w-0.5 before:bg-slate-100 dark:before:bg-slate-800">
              {timelineEvents.map((item, idx) => (
                <div key={idx} className="flex gap-4 relative">
                  <div className="z-10 flex items-center justify-center w-8.5 h-8.5 rounded-full bg-slate-50 dark:bg-slate-800 border border-slate-100 dark:border-slate-700 text-slate-600 shrink-0">
                    {item.icon}
                  </div>
                  <div className="space-y-1">
                    <span className="text-[10px] text-slate-400 dark:text-slate-500 block font-bold uppercase tracking-wider">
                      {item.date}
                    </span>
                    <h3 className="text-xs font-bold text-slate-800 dark:text-slate-100">
                      {item.title}
                    </h3>
                    <p className="text-[11px] text-slate-500 dark:text-slate-400 leading-relaxed">
                      {item.description}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

      </div>

    </div>
  );
};
