import React, { useState, useRef, useEffect } from 'react';
import { Sun, Moon, LogIn, LogOut, QrCode, LayoutDashboard, Calendar, BookOpen, Users, User, Settings, Bell, Ticket, Menu, X, Search, ShieldAlert, Shield, ShieldCheck, Languages, Image as ImageIcon, Trophy } from 'lucide-react';
import { useTheme } from '../lib/ThemeProvider';
import { useLanguage } from '../lib/LanguageProvider';
import { NavTab } from '../viewmodels/useAppViewModel';
import { UserProfile } from '../types';
import { Button } from './ui/Button';
import { Badge } from './ui/Badge';
import { Modal } from './ui/Modal';
import { AuthModal } from './AuthModal';

export interface NavbarProps {
  activeTab: NavTab;
  setActiveTab: (tab: NavTab) => void;
  currentUser: UserProfile | null;
  onLoginGoogle: () => Promise<void>;
  onLoginEmail: (email: string, password: string) => Promise<void>;
  onSignUpEmail: (profileData: Partial<UserProfile>, password: string) => Promise<void>;
  onForgotPassword: (email: string) => Promise<void>;
  onLogout: () => void;
  searchQuery: string;
  setSearchQuery: (val: string) => void;
  authError?: string | null;
}

export const Navbar: React.FC<NavbarProps> = ({
  activeTab,
  setActiveTab,
  currentUser,
  onLoginGoogle,
  onLoginEmail,
  onSignUpEmail,
  onForgotPassword,
  onLogout,
  searchQuery,
  setSearchQuery,
  authError
}) => {
  const { theme, toggleTheme } = useTheme();
  const { language, toggleLanguage, t } = useLanguage();
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [isLoginModalOpen, setIsLoginModalOpen] = useState(false);
  const [isLoggingIn, setIsLoggingIn] = useState(false);
  const [isProfileDropdownOpen, setIsProfileDropdownOpen] = useState(false);
  const [isLogoutConfirmOpen, setIsLogoutConfirmOpen] = useState(false);

  const dropdownRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleOpenLogin = () => setIsLoginModalOpen(true);
    window.addEventListener('open-login-modal', handleOpenLogin);
    return () => window.removeEventListener('open-login-modal', handleOpenLogin);
  }, []);

  useEffect(() => {
    if (!isProfileDropdownOpen) return;

    const handleClickOutside = (event: MouseEvent | TouchEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setIsProfileDropdownOpen(false);
      }
    };

    const handleEscapeKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setIsProfileDropdownOpen(false);
      }
    };

    document.addEventListener('mousedown', handleClickOutside, true);
    document.addEventListener('touchstart', handleClickOutside, true);
    document.addEventListener('keydown', handleEscapeKey, true);

    return () => {
      document.removeEventListener('mousedown', handleClickOutside, true);
      document.removeEventListener('touchstart', handleClickOutside, true);
      document.removeEventListener('keydown', handleEscapeKey, true);
    };
  }, [isProfileDropdownOpen]);



  const navItems: { id: NavTab; label: string; icon: React.ReactNode }[] = [
    { id: 'home', label: t('home'), icon: <LayoutDashboard className="w-4 h-4" /> },
    { id: 'events', label: t('events'), icon: <Calendar className="w-4 h-4" /> },
    { id: 'magazines', label: t('magazines'), icon: <BookOpen className="w-4 h-4" /> },
    { id: 'gallery', label: t('gallery'), icon: <ImageIcon className="w-4 h-4" /> },
    { id: 'team', label: t('team'), icon: <Users className="w-4 h-4" /> },
    { id: 'notices', label: t('notices'), icon: <Bell className="w-4 h-4" /> },
    { id: 'hall_of_fame', label: language === 'hi' ? 'हॉल ऑफ फेम' : 'Hall of Fame', icon: <Trophy className="w-4 h-4" /> },
    { id: 'verify_certificate', label: language === 'hi' ? 'सत्यापन' : 'Verify Cert', icon: <ShieldCheck className="w-4 h-4" /> },
  ];

  const handleTabClick = (tab: NavTab) => {
    setActiveTab(tab);
    setIsMobileMenuOpen(false);
  };

  return (
    <>
      <header id="app-header" className="sticky top-0 z-40 w-full bg-white/90 dark:bg-slate-900/90 backdrop-blur-md border-b border-orange-500/20 shadow-xs">
        <div id="navbar-container" className="max-w-[1480px] w-full mx-auto px-4 sm:px-6 lg:px-8 h-20 flex items-center justify-between gap-4">
          
          {/* Brand Logo */}
          <div 
            id="navbar-brand"
            onClick={() => handleTabClick('home')}
            className="flex items-center gap-3 cursor-pointer group shrink-0"
          >
            <div className="w-11 h-11 rounded-2xl bg-gradient-to-tr from-amber-600 via-orange-600 to-red-600 text-white flex items-center justify-center font-black text-2xl shadow-md shadow-orange-500/25 group-hover:rotate-6 transition-transform">
              अ
            </div>
            <div>
              <div className="flex items-center gap-1.5">
                <span className="text-xl font-black tracking-tight bg-gradient-to-r from-orange-600 via-red-600 to-amber-700 bg-clip-text text-transparent">
                  ARUNODAY
                </span>
                <span className="text-sm font-bold text-slate-700 dark:text-slate-300 hidden min-[420px]:inline-block ml-1">
                  (अरुणोदय)
                </span>
              </div>
              <p className="text-[10px] font-semibold text-slate-500 dark:text-slate-400 tracking-wider">
                {t('university').toUpperCase()}
              </p>
            </div>
          </div>

          {/* Global Search Bar */}
          <div id="global-search-container" className="hidden md:flex relative max-w-xs w-full">
            <Search className="absolute left-3 top-2.5 w-4 h-4 text-slate-400" />
            <input
              id="global-search-input"
              type="text"
              placeholder={t('search_placeholder')}
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full bg-slate-100 dark:bg-slate-800/80 text-slate-900 dark:text-white pl-9 pr-4 py-2 rounded-xl text-xs font-medium placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-orange-500/50 border border-transparent focus:border-orange-500/50 transition-all"
            />
          </div>

          {/* Desktop Nav Items */}
          <nav id="desktop-navigation" className="hidden lg:flex items-center gap-1">
            {navItems.map((item) => (
              <button
                key={item.id}
                id={`nav-item-${item.id}`}
                onClick={() => handleTabClick(item.id)}
                className={`flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-bold transition-all cursor-pointer ${
                  activeTab === item.id
                    ? 'bg-orange-500/10 text-orange-600 dark:bg-orange-500/20 dark:text-orange-400 border border-orange-500/30 shadow-xs'
                    : 'text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800'
                }`}
              >
                {item.icon}
                <span>{item.label}</span>
              </button>
            ))}
          </nav>

          {/* User Controls & Actions */}
          <div id="user-controls-container" className="flex items-center gap-2.5">
            
            {/* Profile Menu / Avatar or Login Trigger */}
            {currentUser ? (
              <div className="relative" ref={dropdownRef}>
                {/* Profile Trigger Button */}
                <button
                  id="profile-dropdown-trigger"
                  onClick={() => setIsProfileDropdownOpen(!isProfileDropdownOpen)}
                  onKeyDown={(e) => {
                    if (e.key === 'Escape') setIsProfileDropdownOpen(false);
                  }}
                  className="flex items-center gap-2 p-1.5 rounded-2xl hover:bg-slate-100 dark:hover:bg-slate-800 transition-all cursor-pointer border border-transparent hover:border-slate-200 dark:hover:border-slate-700"
                  aria-expanded={isProfileDropdownOpen}
                  aria-haspopup="true"
                >
                  <img
                    src={currentUser.photoURL}
                    alt={currentUser.fullName}
                    className="w-9 h-9 sm:w-10 sm:h-10 rounded-xl object-cover border-2 border-orange-500/60 shadow-xs shrink-0"
                  />
                  {/* Name visible on sm and above desktop */}
                  <span className="hidden sm:inline-block text-xs font-bold text-slate-700 dark:text-slate-300 max-w-[100px] truncate">
                    {currentUser.fullName.split(' ')[0]}
                  </span>
                </button>

                {/* Modern Dropdown Menu */}
                {isProfileDropdownOpen && (
                  <div 
                    id="profile-dropdown-menu"
                    className="fixed sm:absolute left-1/2 sm:left-auto sm:right-0 -translate-x-1/2 sm:translate-x-0 top-[84px] sm:top-auto sm:mt-3 w-[calc(100vw-32px)] sm:w-80 max-w-[360px] sm:max-w-none max-h-[calc(100vh-100px)] sm:max-h-[85vh] overflow-y-auto bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl shadow-2xl z-50 p-4 transition-all animate-fadeInCentered sm:animate-fadeIn"
                    role="menu"
                    aria-label="User profile menu"
                  >
                    {/* 👤 User Information */}
                    <div className="flex items-center gap-3 p-3 bg-slate-50 dark:bg-slate-800/40 rounded-2xl border border-slate-100 dark:border-slate-800/50">
                      <img
                        src={currentUser.photoURL}
                        alt={currentUser.fullName}
                        className="w-11 h-11 rounded-xl object-cover border-2 border-orange-500/60 shrink-0"
                      />
                      <div className="flex flex-col min-w-0">
                        <span className="text-sm font-black text-slate-900 dark:text-white leading-tight truncate">
                          {currentUser.fullName}
                        </span>
                        <span className="text-[10px] text-slate-400 dark:text-slate-500 truncate mt-0.5">
                          {currentUser.email}
                        </span>
                        <div className="mt-1">
                          <Badge variant={
                            currentUser.role === 'superadmin' ? 'danger' :
                            currentUser.role === 'admin' ? 'danger' :
                            currentUser.role === 'faculty' ? 'warning' :
                            currentUser.role === 'coordinator' ? 'success' : 'saffron'
                          }>
                            {currentUser.role === 'superadmin' ? 'SUPER ADMIN' : currentUser.role.toUpperCase()}
                          </Badge>
                        </div>
                      </div>
                    </div>

                    {/* Separator */}
                    <div className="border-t border-slate-100 dark:border-slate-800 my-3" />

                    {/* Passes, Scanner, Admin options */}
                    <div className="space-y-1">
                      <button
                        onClick={() => {
                          handleTabClick('profile');
                          setIsProfileDropdownOpen(false);
                        }}
                        className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-xs font-bold transition-all cursor-pointer text-left ${
                          activeTab === 'profile'
                            ? 'bg-orange-500/10 text-orange-600 dark:bg-orange-500/20 dark:text-orange-400 font-extrabold'
                            : 'text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800'
                        }`}
                      >
                        <User className="w-4 h-4 text-orange-500" />
                        <span>{language === 'hi' ? 'मेरा प्रोफ़ाइल' : 'My Profile'}</span>
                      </button>

                      <button
                        onClick={() => {
                          handleTabClick('settings');
                          setIsProfileDropdownOpen(false);
                        }}
                        className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-xs font-bold transition-all cursor-pointer text-left ${
                          activeTab === 'settings'
                            ? 'bg-orange-500/10 text-orange-600 dark:bg-orange-500/20 dark:text-orange-400 font-extrabold'
                            : 'text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800'
                        }`}
                      >
                        <Settings className="w-4 h-4 text-orange-500" />
                        <span>{language === 'hi' ? 'सेटिंग्स' : 'Settings'}</span>
                      </button>

                      <button
                        onClick={() => {
                          handleTabClick('my_passes');
                          setIsProfileDropdownOpen(false);
                        }}
                        className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-xs font-bold transition-all cursor-pointer text-left ${
                          activeTab === 'my_passes'
                            ? 'bg-orange-500/10 text-orange-600 dark:bg-orange-500/20 dark:text-orange-400 font-extrabold'
                            : 'text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800'
                        }`}
                      >
                        <Ticket className="w-4 h-4 text-orange-500" />
                        <span>{t('my_passes')}</span>
                      </button>

                      {(currentUser.role === 'coordinator' || currentUser.role === 'admin' || currentUser.role === 'superadmin' || currentUser.role === 'faculty') && (
                        <button
                          onClick={() => {
                            handleTabClick('scanner');
                            setIsProfileDropdownOpen(false);
                          }}
                          className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-xs font-bold transition-all cursor-pointer text-left ${
                            activeTab === 'scanner'
                              ? 'bg-emerald-500/10 text-emerald-600 dark:bg-emerald-500/20 dark:text-emerald-400 font-extrabold'
                              : 'text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800'
                          }`}
                        >
                          <QrCode className="w-4 h-4 text-emerald-500" />
                          <span>{t('scanner')}</span>
                        </button>
                      )}

                      {(currentUser.role === 'coordinator' || currentUser.role === 'faculty' || currentUser.role === 'admin' || currentUser.role === 'superadmin') && (
                        <button
                          onClick={() => {
                            handleTabClick('admin');
                            setIsProfileDropdownOpen(false);
                          }}
                          className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-xs font-bold transition-all cursor-pointer text-left ${
                            activeTab === 'admin'
                              ? 'bg-red-500/10 text-red-600 dark:bg-red-500/20 dark:text-red-400 font-extrabold'
                              : 'text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800'
                          }`}
                        >
                          <ShieldAlert className="w-4 h-4 text-red-500" />
                          <span>
                            {currentUser.role === 'superadmin' ? 'Super Admin Portal' :
                             currentUser.role === 'admin' ? 'Admin Portal' :
                             currentUser.role === 'faculty' ? 'Faculty Portal' : 'Coordinator Portal'}
                          </span>
                        </button>
                      )}
                    </div>

                    {/* Separator */}
                    <div className="border-t border-slate-100 dark:border-slate-800 my-3" />

                    {/* 🌐 Language Switcher inside dropdown */}
                    <div className="space-y-1.5 px-1">
                      <div className="text-[10px] font-bold text-slate-400 uppercase tracking-wider flex items-center gap-1.5">
                        <Languages className="w-3.5 h-3.5 text-orange-500" />
                        <span>{language === 'hi' ? 'भाषा बदलें (Language)' : 'Select Language'}</span>
                      </div>
                      <div className="grid grid-cols-2 gap-1 bg-slate-100/80 dark:bg-slate-800/80 p-1 rounded-xl">
                        <button
                          onClick={() => {
                            if (language !== 'en') toggleLanguage();
                            setIsProfileDropdownOpen(false);
                          }}
                          className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all cursor-pointer ${
                            language === 'en'
                              ? 'bg-white dark:bg-slate-700 text-orange-600 dark:text-orange-400 shadow-xs font-extrabold'
                              : 'text-slate-500 dark:text-slate-400 hover:text-slate-700 dark:hover:text-slate-200'
                          }`}
                        >
                          English
                        </button>
                        <button
                          onClick={() => {
                            if (language !== 'hi') toggleLanguage();
                            setIsProfileDropdownOpen(false);
                          }}
                          className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all cursor-pointer ${
                            language === 'hi'
                              ? 'bg-white dark:bg-slate-700 text-orange-600 dark:text-orange-400 shadow-xs font-extrabold'
                              : 'text-slate-500 dark:text-slate-400 hover:text-slate-700 dark:hover:text-slate-200'
                          }`}
                        >
                          हिन्दी
                        </button>
                      </div>
                    </div>

                    {/* 🌙 Theme Switcher inside dropdown */}
                    <div className="space-y-1.5 px-1 mt-3">
                      <div className="text-[10px] font-bold text-slate-400 uppercase tracking-wider flex items-center gap-1.5">
                        {theme === 'light' ? <Moon className="w-3.5 h-3.5 text-indigo-500" /> : <Sun className="w-3.5 h-3.5 text-amber-500 animate-spin" style={{ animationDuration: '6s' }} />}
                        <span>{language === 'hi' ? 'विषय-वस्तु (Theme)' : 'App Theme'}</span>
                      </div>
                      <div className="grid grid-cols-2 gap-1 bg-slate-100/80 dark:bg-slate-800/80 p-1 rounded-xl">
                        <button
                          onClick={() => {
                            if (theme !== 'light') toggleTheme();
                            setIsProfileDropdownOpen(false);
                          }}
                          className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all cursor-pointer flex items-center justify-center gap-1 ${
                            theme === 'light'
                              ? 'bg-white dark:bg-slate-700 text-orange-600 shadow-xs font-extrabold'
                              : 'text-slate-500 hover:text-slate-700'
                          }`}
                        >
                          <Sun className="w-3.5 h-3.5 text-amber-500" />
                          <span>{language === 'hi' ? 'लाइट' : 'Light'}</span>
                        </button>
                        <button
                          onClick={() => {
                            if (theme !== 'dark') toggleTheme();
                            setIsProfileDropdownOpen(false);
                          }}
                          className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all cursor-pointer flex items-center justify-center gap-1 ${
                            theme === 'dark'
                              ? 'bg-white dark:bg-slate-700 text-amber-400 shadow-xs font-extrabold'
                              : 'text-slate-500 dark:text-slate-400 hover:text-slate-700'
                          }`}
                        >
                          <Moon className="w-3.5 h-3.5 text-slate-400" />
                          <span>{language === 'hi' ? 'डार्क' : 'Dark'}</span>
                        </button>
                      </div>
                    </div>

                    {/* Separator */}
                    <div className="border-t border-slate-100 dark:border-slate-800 my-3" />

                    {/* Logout Button */}
                    <button
                      onClick={() => {
                        setIsLogoutConfirmOpen(true);
                      }}
                      className="w-full flex items-center gap-2.5 px-3 py-2.5 rounded-xl text-xs font-bold text-red-600 dark:text-red-400 hover:bg-red-50 dark:hover:bg-red-950/30 transition-all cursor-pointer text-left"
                    >
                      <LogOut className="w-4 h-4 text-red-500" />
                      <span>{language === 'hi' ? 'लॉगआउट (Logout)' : 'Logout'}</span>
                    </button>
                  </div>
                )}
              </div>
            ) : (
              <div className="flex items-center gap-2">
                {/* Fallback avatar placeholder that also opens Login Modal on mobile / click */}
                <button
                  id="profile-login-avatar"
                  onClick={() => setIsLoginModalOpen(true)}
                  className="sm:hidden flex items-center justify-center w-9 h-9 rounded-full bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 cursor-pointer text-slate-500 hover:text-orange-500"
                  aria-label="Login placeholder"
                >
                  <LogIn className="w-4.5 h-4.5" />
                </button>
                <div className="hidden sm:block">
                  <Button 
                    id="login-signup-trigger-button"
                    variant="saffron" 
                    size="sm" 
                    onClick={() => setIsLoginModalOpen(true)}
                    leftIcon={<LogIn className="w-4 h-4" />}
                  >
                    {language === 'hi' ? 'लॉगिन / साइन-अप' : 'Login / Sign-up'}
                  </Button>
                </div>
              </div>
            )}

            {/* Mobile Menu Hamburger */}
            <button
              id="mobile-menu-toggle-button"
              onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
              className="lg:hidden p-2.5 rounded-xl text-slate-700 dark:text-slate-200 bg-slate-100 dark:bg-slate-800 cursor-pointer"
            >
              {isMobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
          </div>
        </div>

        {/* Mobile Navigation Drawer */}
        {isMobileMenuOpen && (
          <div id="mobile-navigation-drawer" className="lg:hidden bg-white dark:bg-slate-900 border-b border-slate-200 dark:border-slate-800 px-4 pt-2 pb-6 space-y-2 animate-fadeIn">
            {/* Search Bar in Mobile Drawer */}
            <div className="p-2">
              <input
                id="mobile-search-input"
                type="text"
                placeholder={t('search_placeholder')}
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full bg-slate-100 dark:bg-slate-800 text-slate-900 dark:text-white px-3 py-2.5 rounded-xl text-xs border border-slate-200 dark:border-slate-700"
              />
            </div>
            
            {/* Main Navigation Links only */}
            <div className="grid grid-cols-2 gap-2 pt-1">
              {navItems.map((item) => (
                <button
                  key={item.id}
                  onClick={() => handleTabClick(item.id)}
                  className={`flex items-center gap-2.5 p-3 rounded-xl text-xs font-bold transition-all text-left cursor-pointer ${
                    activeTab === item.id
                      ? 'bg-orange-500 text-white shadow-md'
                      : 'bg-slate-50 dark:bg-slate-800/60 text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800'
                  }`}
                >
                  {item.icon}
                  <span className="truncate">{item.label}</span>
                </button>
              ))}
            </div>
          </div>
        )}
      </header>

      {/* Login Options Modal */}
      <AuthModal
        isOpen={isLoginModalOpen}
        onClose={() => setIsLoginModalOpen(false)}
        onLoginGoogle={onLoginGoogle}
        onLoginEmail={onLoginEmail}
        onSignUpEmail={onSignUpEmail}
        onForgotPassword={onForgotPassword}
        authError={authError}
        language={language}
      />

      {/* Logout Confirmation Modal */}
      <Modal
        isOpen={isLogoutConfirmOpen}
        onClose={() => setIsLogoutConfirmOpen(false)}
        title={language === 'hi' ? 'लॉगआउट की पुष्टि' : 'Confirm Logout'}
      >
        <div className="space-y-4 text-center p-2">
          <div className="w-14 h-14 bg-red-100 dark:bg-red-950/40 rounded-full flex items-center justify-center mx-auto text-red-600 dark:text-red-400">
            <LogOut className="w-7 h-7" />
          </div>
          <div className="space-y-2">
            <h3 className="text-lg font-black text-slate-900 dark:text-white">
              {language === 'hi' ? 'क्या आप लॉगआउट करना चाहते हैं?' : 'Are you sure you want to logout?'}
            </h3>
            <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed">
              {language === 'hi' 
                ? 'लॉगआउट करने के बाद आपको डिजिटल पास देखने या उपस्थिति दर्ज करने के लिए फिर से लॉगिन करना होगा।' 
                : 'Once logged out, you will need to sign in again to access your passes or coordinate attendance.'}
            </p>
          </div>
          <div className="flex gap-3 pt-3">
            <Button
              variant="outline"
              className="flex-1 font-bold py-3.5 cursor-pointer"
              onClick={() => setIsLogoutConfirmOpen(false)}
            >
              {language === 'hi' ? 'रद्द करें' : 'Cancel'}
            </Button>
            <Button
              variant="danger"
              className="flex-1 font-bold py-3.5 bg-red-600 hover:bg-red-700 text-white cursor-pointer"
              onClick={() => {
                setIsLogoutConfirmOpen(false);
                setIsProfileDropdownOpen(false);
                onLogout();
              }}
            >
              {language === 'hi' ? 'लॉगआउट करें' : 'Logout'}
            </Button>
          </div>
        </div>
      </Modal>
    </>
  );
};
