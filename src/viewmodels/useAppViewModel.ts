import { useState, useEffect, useCallback } from 'react';
import { SocietyEvent, MagazineIssue, TeamMember, Notice, EventRegistration, UserProfile, RegistrationStatus, SimulatedEmail, GalleryAlbum, AcademicSession, Certificate, Feedback, EventReport, RepoDocument, CertificateType, HallOfFameCategory, HallOfFameEntry } from '../types';
import { repository } from '../lib/repository';
import { auth, signInWithGoogle, logoutUser, db, createAuditLog, cleanObject, uploadAnyBase64InObject } from '../lib/firebase';
import { signInWithEmailAndPassword, createUserWithEmailAndPassword, sendPasswordResetEmail } from 'firebase/auth';
import { doc, getDoc, setDoc, deleteDoc } from 'firebase/firestore';
import { DEMO_COORDINATOR } from '../data/mockData';
import { useToast } from '../lib/ToastProvider';

export type NavTab = 'home' | 'events' | 'magazines' | 'gallery' | 'team' | 'notices' | 'my_passes' | 'scanner' | 'admin' | 'profile' | 'settings' | 'verify_certificate' | 'hall_of_fame';


// Helper to convert any text into a URL slug
export function slugify(text: string): string {
  return text
    .toString()
    .toLowerCase()
    .trim()
    .replace(/\s+/g, '-')           // Replace spaces with -
    .replace(/[^\w\-]+/g, '')       // Remove all non-word chars
    .replace(/\-\-+/g, '-');        // Replace multiple - with single -
}

// Dynamically updates SEO Meta Tags in the browser
export function updateSEO(title: string, description: string, image?: string, url?: string) {
  if (typeof document === 'undefined') return;
  
  // Page Title
  document.title = title;

  // Helper to set or create meta tag
  const setMetaTag = (name: string, content: string, isProperty = false) => {
    const selector = isProperty ? `meta[property="${name}"]` : `meta[name="${name}"]`;
    let element = document.querySelector(selector);
    if (!element) {
      element = document.createElement('meta');
      if (isProperty) {
        element.setAttribute('property', name);
      } else {
        element.setAttribute('name', name);
      }
      document.head.appendChild(element);
    }
    element.setAttribute('content', content);
  };

  // Standard Meta Tags
  setMetaTag('description', description);

  // Open Graph / Facebook
  setMetaTag('og:title', title, true);
  setMetaTag('og:description', description, true);
  if (image) setMetaTag('og:image', image, true);
  if (url) setMetaTag('og:url', url, true);
  setMetaTag('og:type', 'website', true);

  // Twitter
  setMetaTag('twitter:card', 'summary_large_image');
  setMetaTag('twitter:title', title);
  setMetaTag('twitter:description', description);
  if (image) setMetaTag('twitter:image', image);
}

// Maps path to tab and eventual event parameters
export const getTabFromPath = (path: string): { tab: NavTab; eventParam?: string; hofParam?: string } => {
  const cleanPath = path.replace(/^\/index.html/, '').replace(/\/$/, '');
  
  if (cleanPath === '' || cleanPath === '/') {
    return { tab: 'home' };
  }
  
  if (cleanPath.startsWith('/events')) {
    const parts = cleanPath.split('/');
    if (parts.length > 2 && parts[2]) {
      return { tab: 'events', eventParam: parts[2] };
    }
    return { tab: 'events' };
  }

  if (cleanPath.startsWith('/hall-of-fame')) {
    const parts = cleanPath.split('/');
    if (parts.length > 2 && parts[2]) {
      return { tab: 'hall_of_fame', hofParam: parts[2] };
    }
    return { tab: 'hall_of_fame' };
  }
  
  if (cleanPath === '/magazines') return { tab: 'magazines' };
  if (cleanPath === '/gallery') return { tab: 'gallery' };
  if (cleanPath === '/team') return { tab: 'team' };
  if (cleanPath === '/notices') return { tab: 'notices' };
  if (cleanPath === '/my-passes') return { tab: 'my_passes' };
  if (cleanPath === '/profile') return { tab: 'profile' };
  if (cleanPath === '/settings') return { tab: 'settings' };
  if (cleanPath === '/scanner') return { tab: 'scanner' };
  if (cleanPath === '/admin') return { tab: 'admin' };
  if (cleanPath === '/verify-certificate' || cleanPath.startsWith('/verify-certificate')) return { tab: 'verify_certificate' };
  
  return { tab: 'home' };
};

// Maps tab and event params to standard path
export const getPathFromTab = (tab: NavTab, eventParam?: string, hofParam?: string): string => {
  if (tab === 'home') return '/';
  if (tab === 'events') {
    return eventParam ? `/events/${eventParam}` : '/events';
  }
  if (tab === 'hall_of_fame') {
    return hofParam ? `/hall-of-fame/${hofParam}` : '/hall-of-fame';
  }
  if (tab === 'magazines') return '/magazines';
  if (tab === 'gallery') return '/gallery';
  if (tab === 'team') return '/team';
  if (tab === 'notices') return '/notices';
  if (tab === 'my_passes') return '/my-passes';
  if (tab === 'profile') return '/profile';
  if (tab === 'settings') return '/settings';
  if (tab === 'scanner') return '/scanner';
  if (tab === 'admin') return '/admin';
  if (tab === 'verify_certificate') return '/verify-certificate';
  return '/';
};

export function useAppViewModel() {
  const toast = useToast();
  
  // Navigation
  const [activeTab, setActiveTab] = useState<NavTab>(() => {
    if (typeof window !== 'undefined') {
      const { tab } = getTabFromPath(window.location.pathname);
      return tab;
    }
    return 'home';
  });
  const [focusedEventParam, setFocusedEventParam] = useState<string | null>(() => {
    if (typeof window !== 'undefined') {
      const { eventParam } = getTabFromPath(window.location.pathname);
      return eventParam || null;
    }
    return null;
  });
  const [focusedHofParam, setFocusedHofParam] = useState<string | null>(() => {
    if (typeof window !== 'undefined') {
      const { hofParam } = getTabFromPath(window.location.pathname);
      return hofParam || null;
    }
    return null;
  });

  // Synchronize on browser history popstate (Back/Forward)
  useEffect(() => {
    const handleLocationChange = () => {
      const { tab, eventParam, hofParam } = getTabFromPath(window.location.pathname);
      setActiveTab(tab);
      setFocusedEventParam(eventParam || null);
      setFocusedHofParam(hofParam || null);
    };

    window.addEventListener('popstate', handleLocationChange);
    return () => window.removeEventListener('popstate', handleLocationChange);
  }, []);

  // Synchronize URL pathname on state changes
  useEffect(() => {
    const path = getPathFromTab(activeTab, focusedEventParam || undefined, focusedHofParam || undefined);
    if (window.location.pathname !== path) {
      window.history.pushState({ tab: activeTab, eventParam: focusedEventParam, hofParam: focusedHofParam }, '', path);
    }
  }, [activeTab, focusedEventParam, focusedHofParam]);

  const handleSetActiveTab = useCallback((tab: NavTab) => {
    setActiveTab(tab);
    setFocusedEventParam(null); // Clear selected event when switching tabs
    setFocusedHofParam(null); // Clear selected HOF entry when switching tabs
  }, []);

  // Auth State
  const [currentUser, setCurrentUser] = useState<UserProfile | null>(null);
  const [isAuthLoading, setIsAuthLoading] = useState<boolean>(true);
  const [authError, setAuthError] = useState<string | null>(null);

  // Core Data States
  const [events, setEvents] = useState<SocietyEvent[]>([]);
  const [magazines, setMagazines] = useState<MagazineIssue[]>([]);
  const [team, setTeam] = useState<TeamMember[]>([]);
  const [notices, setNotices] = useState<Notice[]>([]);
  const [myPasses, setMyPasses] = useState<EventRegistration[]>([]);
  const [allRegistrations, setAllRegistrations] = useState<EventRegistration[]>([]);
  const [galleryAlbums, setGalleryAlbums] = useState<GalleryAlbum[]>([]);
  const [simulatedEmails, setSimulatedEmails] = useState<SimulatedEmail[]>(() => {
    const cached = localStorage.getItem('arunoday_simulated_emails');
    return cached ? JSON.parse(cached) : [];
  });
  const [unreadEmails, setUnreadEmails] = useState<number>(0);
  
  // Advanced Modules States
  const [academicSessions, setAcademicSessions] = useState<AcademicSession[]>([]);
  const [activeSession, setActiveSession] = useState<AcademicSession | null>(null);
  const [certificates, setCertificates] = useState<Certificate[]>([]);
  const [repoDocuments, setRepoDocuments] = useState<RepoDocument[]>([]);
  const [feedbacks, setFeedbacks] = useState<Feedback[]>([]);
  const [eventReports, setEventReports] = useState<EventReport[]>([]);
  const [hofEntries, setHofEntries] = useState<HallOfFameEntry[]>([]);
  const [hofCategories, setHofCategories] = useState<HallOfFameCategory[]>([]);

  // Loading & Error States
  const [isLoadingData, setIsLoadingData] = useState<boolean>(true);
  const [dataError, setDataError] = useState<string | null>(null);

  // Search Query
  const [globalSearchQuery, setGlobalSearchQuery] = useState<string>('');

  // Scanner State
  const [scanResult, setScanResult] = useState<{ success?: boolean; message?: string; pass?: EventRegistration } | null>(null);
  const [isScanning, setIsScanning] = useState<boolean>(false);

  // Load Initial Data
  const loadPlatformData = useCallback(async () => {
    setIsLoadingData(true);
    setDataError(null);
    try {
      const isManagementUser = currentUser?.role === 'admin' || currentUser?.role === 'coordinator' || currentUser?.role === 'superadmin' || currentUser?.role === 'faculty';
      const [evtList, magList, teamList, notList, albumList, sessList, certList, docList, feedList, repList, hofEntriesList, hofCategoriesList] = await Promise.all([
        repository.getEvents(),
        repository.getMagazines(),
        repository.getTeamMembers(),
        repository.getNotices(isManagementUser),
        repository.getGalleryAlbums(),
        repository.getAcademicSessions(),
        repository.getCertificates(),
        repository.getRepoDocuments(),
        repository.getFeedbacks(),
        repository.getEventReports(),
        repository.getHallOfFameEntries(),
        repository.getHallOfFameCategories()
      ]);
      setEvents(evtList);
      setMagazines(magList);
      setTeam(teamList);
      setNotices(notList);
      setGalleryAlbums(albumList);
      setAcademicSessions(sessList);
      const active = sessList.find(s => s.isActive);
      setActiveSession(active || sessList[0] || null);
      setCertificates(certList);
      setRepoDocuments(docList);
      setFeedbacks(feedList);
      setEventReports(repList);
      setHofEntries(hofEntriesList);
      setHofCategories(hofCategoriesList);

      if (currentUser) {
        // Check if locked or deactivated
        if (currentUser.isLocked || currentUser.deactivated) {
          toast.error(currentUser.isLocked ? 'आपका खाता लॉक कर दिया गया है (Your account is locked).' : 'आपका खाता निष्क्रिय कर दिया गया है (Your account is deactivated).');
          handleLogout();
          return;
        }

        const passes = await repository.getRegistrationsByUser(currentUser.uid);
        setMyPasses(passes);

        if (isManagementUser) {
          const allRegs = await repository.getAllRegistrations();
          setAllRegistrations(allRegs);
        }
      }
    } catch (err) {
      console.error('Error loading platform data:', err);
      setDataError('डेटा लोड करने में त्रुटि हुई। कृपया पुनः प्रयास करें (Error loading platform records).');
    } finally {
      setIsLoadingData(false);
    }
  }, [currentUser]);

  // Auth Listener
  useEffect(() => {
    const unsub = auth.onAuthStateChanged(async (firebaseUser) => {
      setIsAuthLoading(true);
      if (firebaseUser) {
        try {
          // Fetch from Firestore users collection
          const userDocRef = doc(db, 'users', firebaseUser.uid);
          const userSnapshot = await getDoc(userDocRef);
          
          if (userSnapshot.exists()) {
            const data = userSnapshot.data() as UserProfile;
            if (data.isLocked || data.deactivated) {
              await logoutUser();
              setCurrentUser(null);
              toast.error(data.isLocked ? 'आपका खाता लॉक कर दिया गया है (Your account is locked).' : 'आपका खाता निष्क्रिय कर दिया गया है (Your account is deactivated).');
            } else {
              setCurrentUser(data);
            }
          } else {
            // Create user profile if missing
            const role = firebaseUser.email === 'mdw090874@gmail.com' ? 'superadmin' : 'student';
            const prof: UserProfile = {
              uid: firebaseUser.uid,
              fullName: firebaseUser.displayName || 'Hindi Sahitya Student',
              course: 'B.A. (Hons.) Hindi',
              year: '2nd Year',
              rollNumber: `ZH-${Math.floor(1000 + Math.random() * 9000)}`,
              mobileNumber: '+91 9876543210',
              email: firebaseUser.email || '',
              department: 'Department of Hindi',
              photoURL: firebaseUser.photoURL || 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=400&auto=format&fit=crop&q=80',
              role,
              createdAt: new Date().toISOString(),
              updatedAt: new Date().toISOString(),
            };
            await setDoc(userDocRef, prof);
            setCurrentUser(prof);
          }
        } catch (err) {
          console.error("Failed to load user profile from Firestore:", err);
          // Fallback to transient profile if DB read fails (e.g. offline)
          const role = firebaseUser.email === 'mdw090874@gmail.com' ? 'superadmin' : 'student';
          const prof: UserProfile = {
            uid: firebaseUser.uid,
            fullName: firebaseUser.displayName || 'Hindi Sahitya Student',
            course: 'B.A. (Hons.) Hindi',
            year: '2nd Year',
            rollNumber: `ZH-${Math.floor(1000 + Math.random() * 9000)}`,
            mobileNumber: '+91 9876543210',
            email: firebaseUser.email || '',
            department: 'Department of Hindi',
            photoURL: firebaseUser.photoURL || 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=400&auto=format&fit=crop&q=80',
            role,
            createdAt: new Date().toISOString(),
            updatedAt: new Date().toISOString(),
          };
          setCurrentUser(prof);
        }
      } else {
        setCurrentUser(null);
      }
      setIsAuthLoading(false);
    });
    return () => unsub();
  }, []);

  useEffect(() => {
    loadPlatformData();
  }, [loadPlatformData]);

  // Auth Actions
  const handleLoginGoogle = async () => {
    setAuthError(null);
    try {
      const prof = await signInWithGoogle();
      setCurrentUser(prof);
    } catch (e: any) {
      console.warn('Google sign-in popup blocked or failed in iframe:', e);
      const isPopupClosed = e?.code === 'auth/popup-closed-by-user' || e?.message?.includes('popup-closed-by-user');
      const isPopupBlocked = e?.code === 'auth/popup-blocked' || e?.message?.includes('popup-blocked');
      const isUnauthorizedDomain = e?.code === 'auth/unauthorized-domain' || e?.message?.includes('unauthorized-domain');
      
      if (isPopupClosed) {
        setAuthError('Google लॉगिन पॉपअप बंद कर दिया गया था। कृपया फिर से प्रयास करें। (Google sign-in popup was closed by user.)');
      } else if (isPopupBlocked) {
        setAuthError('ब्राउज़र ने Google लॉगिन पॉपअप को अवरुद्ध कर दिया है। कृपया पॉपअप की अनुमति दें। (Browser blocked the sign-in popup.)');
      } else if (isUnauthorizedDomain) {
        setAuthError(`अनधिकृत डोमेन (Unauthorized Domain): कृपया अपने फायरबेस कंसोल (Authentication -> Settings -> Authorized Domains) में इस डोमेन को जोड़ें: "${window.location.hostname}"`);
      } else {
        setAuthError('Google लॉगिन विफल रहा: ' + (e?.message || e));
      }
      throw e;
    }
  };

  const handleLoginEmail = async (email: string, password: string) => {
    setAuthError(null);
    try {
      const userCredential = await signInWithEmailAndPassword(auth, email, password);
      const user = userCredential.user;
      
      const userDocRef = doc(db, 'users', user.uid);
      const userSnapshot = await getDoc(userDocRef);
      if (userSnapshot.exists()) {
        const data = userSnapshot.data() as UserProfile;
        if (data.isLocked || data.deactivated) {
          await logoutUser();
          setCurrentUser(null);
          toast.error(data.isLocked ? 'आपका खाता लॉक कर दिया गया है (Your account is locked).' : 'आपका खाता निष्क्रिय कर दिया गया है (Your account is deactivated).');
        } else {
          setCurrentUser(data);
          await repository.addAuditLogDirect('USER_LOGIN', 'User logged in via Email/Password', data.uid, data.email);
        }
      } else {
        const role = user.email === 'mdw090874@gmail.com' ? 'superadmin' : 'student';
        const prof: UserProfile = {
          uid: user.uid,
          fullName: user.displayName || 'Delhi University Student',
          course: 'B.A. (Hons.) Hindi',
          year: '1st Year',
          semester: 'Semester 1',
          rollNumber: `DU-${Math.floor(10000 + Math.random() * 90000)}`,
          mobileNumber: '+91 9999999999',
          email: user.email || '',
          university: 'Delhi University',
          college: 'Zakir Husain Delhi College',
          department: 'Department of Hindi',
          photoURL: user.photoURL || 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=400&auto=format&fit=crop&q=80',
          role,
          createdAt: new Date().toISOString(),
          updatedAt: new Date().toISOString(),
        };
        await setDoc(userDocRef, cleanObject(prof));
        setCurrentUser(prof);
        await repository.addAuditLogDirect('USER_LOGIN', 'Created default profile after Email sign in', prof.uid, prof.email);
      }
    } catch (e: any) {
      console.error('Email login error:', e);
      let msg = 'लॉगिन विफल: ' + (e?.message || e);
      if (e?.code === 'auth/wrong-password' || e?.code === 'auth/user-not-found' || e?.code === 'auth/invalid-credential') {
        msg = 'अवैध ईमेल या पासवर्ड। कृपया सुनिश्चित करें कि आप पहले पंजीकरण (Register) कर चुके हैं। (Wrong email or password. Please make sure you have registered first.)';
      } else if (e?.code === 'auth/operation-not-allowed') {
        msg = 'ईमेल/पासवर्ड लॉगिन विकल्प आपके फायरबेस प्रोजेक्ट में बंद है। कृपया फायरबेस कंसोल -> Authentication -> Sign-in method में जाकर "Email/Password" को चालू करें। (Email/Password sign-in is disabled. Please enable it under Build > Authentication > Sign-in method in your Firebase Console.)';
      }
      setAuthError(msg);
      throw e;
    }
  };

  const handleSignUpEmail = async (profileData: Partial<UserProfile>, password: string) => {
    setAuthError(null);
    try {
      if (!profileData.email) throw new Error('Email is required');
      const userCredential = await createUserWithEmailAndPassword(auth, profileData.email, password);
      const user = userCredential.user;
      
      const userDocRef = doc(db, 'users', user.uid);
      const prof: UserProfile = {
        uid: user.uid,
        fullName: profileData.fullName || 'DU Student',
        course: profileData.course || 'B.A. (Hons.) Hindi',
        year: profileData.year || '1st Year',
        semester: profileData.semester || 'Semester 1',
        rollNumber: profileData.rollNumber || `DU-${Math.floor(10000 + Math.random() * 90000)}`,
        mobileNumber: profileData.mobileNumber || '+91 9999999999',
        email: profileData.email,
        university: profileData.university || 'Delhi University',
        college: profileData.college || 'Zakir Husain Delhi College',
        department: profileData.department || 'Department of Hindi',
        photoURL: profileData.photoURL || 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=400&auto=format&fit=crop&q=80',
        role: profileData.email === 'mdw090874@gmail.com' ? 'superadmin' : 'student',
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
      };
      
      await setDoc(userDocRef, cleanObject(prof));
      setCurrentUser(prof);
      await repository.addAuditLogDirect('USER_SIGNUP', 'User registered and logged in via Email/Password', prof.uid, prof.email);
    } catch (e: any) {
      console.error('Email signup error:', e);
      let msg = 'पंजीकरण विफल: ' + (e?.message || e);
      if (e?.code === 'auth/email-already-in-use') {
        msg = 'यह ईमेल पहले से ही उपयोग में है (This email is already in use).';
      } else if (e?.code === 'auth/weak-password') {
        msg = 'पासवर्ड कमजोर है (Password is too weak).';
      } else if (e?.code === 'auth/operation-not-allowed') {
        msg = 'ईमेल/पासवर्ड पंजीकरण विकल्प आपके फायरबेस प्रोजेक्ट में बंद है। कृपया फायरबेस कंसोल -> Authentication -> Sign-in method में जाकर "Email/Password" को चालू करें। (Email/Password registration is disabled. Please enable it under Build > Authentication > Sign-in method in your Firebase Console.)';
      }
      setAuthError(msg);
      throw e;
    }
  };

  const handleForgotPassword = async (email: string) => {
    setAuthError(null);
    try {
      await sendPasswordResetEmail(auth, email);
    } catch (e: any) {
      console.error('Password reset error:', e);
      setAuthError('पासवर्ड रीसेट विफल: ' + (e?.message || e));
      throw e;
    }
  };

  const handleLogout = async () => {
    if (currentUser) {
      await repository.addAuditLogDirect('USER_LOGOUT', 'User logged out', currentUser.uid, currentUser.email);
    }
    await logoutUser();
    setCurrentUser(null);
    setActiveTab('home');
  };

  // Email Notification Handlers
  const addSimulatedEmail = (email: SimulatedEmail) => {
    setSimulatedEmails(prev => {
      const updated = [email, ...prev];
      localStorage.setItem('arunoday_simulated_emails', JSON.stringify(updated));
      return updated;
    });
    setUnreadEmails(prev => prev + 1);
  };

  const clearSimulatedEmails = () => {
    setSimulatedEmails([]);
    setUnreadEmails(0);
    localStorage.removeItem('arunoday_simulated_emails');
  };

  const markEmailsAsRead = () => {
    setUnreadEmails(0);
  };

  const updateRegistrationStatus = async (passId: string, status: RegistrationStatus) => {
    try {
      await repository.updateRegistrationStatus(passId, status);
      
      // Load updated lists
      if (currentUser) {
        if (currentUser.role === 'admin' || currentUser.role === 'coordinator') {
          const allRegs = await repository.getAllRegistrations();
          setAllRegistrations(allRegs);
        }
        const passes = await repository.getRegistrationsByUser(currentUser.uid);
        setMyPasses(passes);
      }

      // If approved, send a confirmation email!
      if (status === 'registered' || status === 'approved') {
        const allRegs = await repository.getAllRegistrations();
        const pass = allRegs.find(p => p.id === passId);
        if (pass) {
          const event = events.find(e => e.id === pass.eventId);
          if (event) {
            const emailObj: SimulatedEmail = {
              id: `email-${Date.now()}`,
              subject: `Registration Confirmed – ${event.title}`,
              toEmail: pass.email || 'student@college.edu',
              studentName: pass.studentName,
              eventName: event.title,
              eventDate: event.date,
              eventTime: event.time,
              venue: event.venue,
              status: 'Approved & Confirmed',
              registrationId: pass.registrationNumber,
              qrToken: pass.qrToken,
              organizerDetails: event.organizerDetails || 'Arunoday Hindi Sahitya Sabha',
              sentAt: new Date().toISOString(),
              type: 'approved'
            };
            addSimulatedEmail(emailObj);
            toast.success(`पंजीकरण स्वीकृत! ईमेल पुष्टिकरण भेजा गया (Registration approved, email sent).`);
          }
        }
      } else if (status === 'rejected') {
        toast.info(`पंजीकरण अस्वीकार किया गया (Registration rejected).`);
      }
    } catch (err) {
      console.error('Failed to update registration status:', err);
      toast.error('स्थिति अपडेट करने में विफलता (Failed to update status).');
    }
  };

  // Event Registration Action
  const registerStudentForEvent = async (event: SocietyEvent) => {
    if (!currentUser) return;

    // Frontend validation to prevent duplicate registrations (Check ID, Email, Phone)
    const alreadyRegistered = myPasses.some(p => p.eventId === event.id && p.userId === currentUser.uid && p.status !== 'cancelled');
    const dupByEmailOrPhone = myPasses.some(p => 
      p.eventId === event.id && 
      p.status !== 'cancelled' && 
      ((p.email && currentUser.email && p.email.toLowerCase() === currentUser.email.toLowerCase()) || 
       (p.phone && currentUser.mobileNumber && p.phone === currentUser.mobileNumber))
    );

    if (alreadyRegistered || dupByEmailOrPhone) {
      toast.warning('You are already registered for this event.');
      return;
    }

    const isManual = event.approvalMode === 'manual';
    const initialStatus: RegistrationStatus = isManual ? 'pending' : 'registered';

    // Format pass ID uniquely using (User ID + Event ID)
    const passId = `${currentUser.uid}_${event.id}`;
    const token = `ZH-QR-${event.id}-${currentUser.uid.substring(0, 5).toUpperCase()}`;
    
    const newPass: EventRegistration = {
      id: passId,
      userId: currentUser.uid,
      studentName: currentUser.fullName,
      rollNumber: currentUser.rollNumber,
      course: currentUser.course,
      year: currentUser.year,
      eventId: event.id,
      eventTitle: event.title,
      registrationNumber: `ARUNODAY-${Math.floor(100000 + Math.random() * 900000)}`,
      qrToken: token,
      status: initialStatus,
      createdAt: new Date().toISOString(),
      email: currentUser.email,
      phone: currentUser.mobileNumber
    };

    try {
      await repository.registerForEvent(newPass);
      
      // Trigger Email Notification
      const subject = isManual 
        ? `Registration Received – ${event.title}` 
        : `Registration Confirmed – ${event.title}`;
        
      const emailObj: SimulatedEmail = {
        id: `email-${Date.now()}`,
        subject,
        toEmail: currentUser.email,
        studentName: currentUser.fullName,
        eventName: event.title,
        eventDate: event.date,
        eventTime: event.time,
        venue: event.venue,
        status: isManual ? 'Pending Admin Approval' : 'Approved & Confirmed',
        registrationId: newPass.registrationNumber,
        qrToken: isManual ? undefined : newPass.qrToken,
        organizerDetails: event.organizerDetails || 'Arunoday Hindi Sahitya Sabha',
        sentAt: new Date().toISOString(),
        type: isManual ? 'received' : 'confirmed'
      };
      
      addSimulatedEmail(emailObj);

      if (isManual) {
        toast.success('पंजीकरण अनुरोध प्राप्त हुआ! अनुमोदन लंबित है (Request Received, Approval Pending).');
      } else {
        toast.success('✅ Registration Successful! QR Pass generated.');
      }
      
      // Refresh passes & events list immediately to reflect correct count and button states
      const updatedPasses = await repository.getRegistrationsByUser(currentUser.uid);
      setMyPasses(updatedPasses);
      
      const updatedEvents = await repository.getEvents();
      setEvents(updatedEvents);
      
      if (currentUser.role === 'admin' || currentUser.role === 'coordinator') {
        const allRegs = await repository.getAllRegistrations();
        setAllRegistrations(allRegs);
      }
      
      setActiveTab('my_passes');
    } catch (err: any) {
      console.error(err);
      const errMsg = err.message || String(err);

      if (errMsg === 'ALREADY_REGISTERED') {
        toast.warning('आप पहले से पंजीकृत हैं (Already registered for this event).');
      } else if (errMsg.startsWith('DUPLICATE_EMAIL:')) {
        toast.error(`त्रुटि: ईमेल पहले से पंजीकृत है: ${errMsg.split(':')[1]}`);
      } else if (errMsg.startsWith('DUPLICATE_PHONE:')) {
        toast.error(`त्रुटि: मोबाइल नंबर पहले से पंजीकृत है: ${errMsg.split(':')[1]}`);
      } else if (errMsg.startsWith('DUPLICATE_ROLL:')) {
        toast.error(`त्रुटि: रोल नंबर पहले से पंजीकृत है: ${errMsg.split(':')[1]}`);
      } else if (errMsg.includes('permission-denied') || err.code === 'permission-denied') {
        toast.error('पंजीकरण विफल: डेटाबेस अनुमति अस्वीकृत (Database Permission Denied).');
      } else if (errMsg.includes('quota-exceeded')) {
        toast.error('पंजीकरण विफल: डेटाबेस कोटा सीमा पार हो गई है (Database Quota Exceeded).');
      } else {
        toast.error(`पंजीकरण में तकनीकी त्रुटि हुई: ${errMsg}`);
      }
    }
  };

  // Scanner Action
  const verifyStudentToken = async (tokenInput: string) => {
    if (!tokenInput.trim() || !currentUser) return;
    setIsScanning(true);
    setScanResult(null);
    try {
      // Simulate slight network delay for dramatic scan feedback
      await new Promise(r => setTimeout(r, 600));
      const res = await repository.verifyQrToken(tokenInput.trim(), currentUser.fullName, false);
      setScanResult(res);
    } catch {
      setScanResult({ success: false, message: 'स्कैन सत्यापन में तकनीकी त्रुटि (Technical verification error).' });
    } finally {
      setIsScanning(false);
    }
  };

  const checkInStudent = async (tokenInput: string) => {
    if (!tokenInput.trim() || !currentUser) return;
    setIsScanning(true);
    setScanResult(null);
    try {
      await new Promise(r => setTimeout(r, 600));
      const res = await repository.verifyQrToken(tokenInput.trim(), currentUser.fullName, true);
      setScanResult(res);
      if (res.success) {
        toast.success('उपस्थिति सफलतापूर्वक दर्ज की गई (Attendance Recorded Successfully!)');
      } else {
        toast.error(res.message);
      }
      await loadPlatformData(); // Refresh list of registrations
    } catch {
      setScanResult({ success: false, message: 'उपस्थिति दर्ज करने में तकनीकी त्रुटि (Check-in technical error).' });
    } finally {
      setIsScanning(false);
    }
  };

  // Magazine Download
  const handleDownloadMagazine = async (magazine: MagazineIssue) => {
    await repository.incrementMagazineDownload(magazine.id);
    setMagazines(prev => prev.map(m => m.id === magazine.id ? { ...m, downloadCount: m.downloadCount + 1 } : m));
    window.open(magazine.fileUrl, '_blank');
  };

  // Admin Actions
  const createNewEvent = async (newEvt: SocietyEvent) => {
    await repository.saveEvent(newEvt);
    setEvents(await repository.getEvents());
  };

  const updateEvent = async (updatedEvt: SocietyEvent) => {
    await repository.saveEvent(updatedEvt);
    setEvents(await repository.getEvents());
  };

  const deleteEventById = async (evtId: string) => {
    try {
      await repository.deleteEvent(evtId);
      setEvents(await repository.getEvents());
      toast.success('Event Deleted Successfully');
    } catch (err) {
      console.error('Failed to delete event:', err);
      toast.error('Failed to Delete Event');
    }
  };

  const createNewNotice = async (newNot: Notice) => {
    try {
      await repository.saveNotice(newNot);
      const isAdminUser = currentUser?.role === 'admin' || currentUser?.role === 'coordinator';
      setNotices(await repository.getNotices(isAdminUser));
    } catch (err) {
      console.error('Failed to create notice:', err);
    }
  };

  const updateNotice = async (updatedNot: Notice) => {
    try {
      await repository.saveNotice(updatedNot);
      const isAdminUser = currentUser?.role === 'admin' || currentUser?.role === 'coordinator';
      setNotices(await repository.getNotices(isAdminUser));
    } catch (err) {
      console.error('Failed to update notice:', err);
    }
  };

  const deleteNoticeById = async (noticeId: string) => {
    try {
      await repository.deleteNotice(noticeId);
      const isAdminUser = currentUser?.role === 'admin' || currentUser?.role === 'coordinator';
      setNotices(await repository.getNotices(isAdminUser));
    } catch (err) {
      console.error('Failed to delete notice:', err);
    }
  };

  const saveTeamMember = async (member: TeamMember) => {
    await repository.saveTeamMember(member);
    setTeam(await repository.getTeamMembers());
  };

  const deleteTeamMemberById = async (memberId: string) => {
    await repository.deleteTeamMember(memberId);
    setTeam(await repository.getTeamMembers());
  };

  const saveTeamMembersOrder = async (updatedTeam: TeamMember[]) => {
    await Promise.all(updatedTeam.map(m => repository.saveTeamMember(m)));
    setTeam(await repository.getTeamMembers());
  };

  // Profile Actions
  const updateUserProfile = async (updatedData: Partial<UserProfile>) => {
    if (!currentUser) return;
    let newProfile: UserProfile = {
      ...currentUser,
      ...updatedData,
      updatedAt: new Date().toISOString()
    };

    if (newProfile.photoURL && newProfile.photoURL.startsWith('data:')) {
      try {
        const uploadedProfile = await uploadAnyBase64InObject(newProfile, 'users');
        newProfile = uploadedProfile;
      } catch (err) {
        console.error('Failed to upload user profile photo to Firebase Storage:', err);
      }
    }

    setCurrentUser(newProfile);

    // If it's a firebase user
    if (auth.currentUser && currentUser.uid === auth.currentUser.uid) {
      try {
        const userDocRef = doc(db, 'users', currentUser.uid);
        await setDoc(userDocRef, cleanObject(newProfile), { merge: true });
        await createAuditLog('PROFILE_UPDATE', `Updated profile details: ${currentUser.email}`);
      } catch (err) {
        console.warn('Failed to save profile updates in Firestore:', err);
      }
    } else {
      localStorage.setItem('arunoday_demo_user', JSON.stringify(newProfile));
    }
  };

  const deleteCurrentUserAccount = async () => {
    if (!currentUser) return;

    if (auth.currentUser && currentUser.uid === auth.currentUser.uid) {
      try {
        const userDocRef = doc(db, 'users', currentUser.uid);
        await deleteDoc(userDocRef);
        await createAuditLog('PROFILE_DELETE', `Deleted account: ${currentUser.email}`);
        await auth.currentUser.delete();
      } catch (err) {
        console.warn('Failed to completely delete auth account:', err);
      }
    }

    localStorage.removeItem('arunoday_demo_user');
    setCurrentUser(null);
    setActiveTab('home');
  };

  // Dynamic SEO Updates Side Effect
  useEffect(() => {
    if (activeTab === 'events' && focusedEventParam && events.length > 0) {
      const match = events.find(e => e.id === focusedEventParam || slugify(e.title) === focusedEventParam);
      if (match) {
        const title = `${match.title} | अरुणोदय (ARUNODAY)`;
        const desc = match.description.substring(0, 160);
        updateSEO(title, desc, match.posterUrl, window.location.href);
      } else {
        updateSEO('कार्यक्रम नहीं मिला (Event Not Found) | अरुणोदय', 'अरुणोदय हिंदी साहित्य सभा, जाकिर हुसैन दिल्ली कॉलेज', undefined, window.location.href);
      }
    } else {
      updateSEO(
        'अरुणोदय (ARUNODAY) | Zakir Husain Delhi College Hindi Literary Society',
        'जाकिर हुसैन दिल्ली कॉलेज की आधिकारिक अरुणोदय हिंदी साहित्य सभा का डिजिटल पोर्टल।',
        undefined,
        window.location.href
      );
    }
  }, [activeTab, focusedEventParam, events]);

  // Gallery Album Handlers
  const createNewGalleryAlbum = async (album: GalleryAlbum) => {
    try {
      await repository.saveGalleryAlbum(album);
      setGalleryAlbums(prev => [album, ...prev]);
      await createAuditLog('GALLERY_CREATE', `Created album: ${album.title}`);
    } catch (err) {
      console.error("Error creating album:", err);
      throw err;
    }
  };

  const updateGalleryAlbum = async (album: GalleryAlbum) => {
    try {
      await repository.saveGalleryAlbum(album);
      setGalleryAlbums(prev => prev.map(a => a.id === album.id ? album : a));
      await createAuditLog('GALLERY_UPDATE', `Updated album: ${album.title}`);
    } catch (err) {
      console.error("Error updating album:", err);
      throw err;
    }
  };

  const deleteGalleryAlbumById = async (albumId: string) => {
    try {
      const album = galleryAlbums.find(a => a.id === albumId);
      await repository.deleteGalleryAlbum(albumId);
      setGalleryAlbums(prev => prev.filter(a => a.id !== albumId));
      if (album) {
        await createAuditLog('GALLERY_DELETE', `Deleted album: ${album.title}`);
      }
    } catch (err) {
      console.error("Error deleting album:", err);
      throw err;
    }
  };

  // Enterprise RBAC States
  const [allUsers, setAllUsers] = useState<UserProfile[]>([]);
  const [auditLogs, setAuditLogs] = useState<any[]>([]);

  const loadAllUsers = useCallback(async () => {
    if (!currentUser || (currentUser.role !== 'admin' && currentUser.role !== 'superadmin')) return;
    try {
      const u = await repository.getAllUsers();
      setAllUsers(u);
    } catch (err) {
      console.error(err);
    }
  }, [currentUser]);

  const loadAuditLogs = useCallback(async () => {
    if (!currentUser || currentUser.role !== 'superadmin') return;
    try {
      const logs = await repository.getAuditLogs();
      setAuditLogs(logs);
    } catch (err) {
      console.error(err);
    }
  }, [currentUser]);

  const adminUpdateUserProfile = async (userId: string, updates: Partial<UserProfile>) => {
    try {
      await repository.adminUpdateUserProfile(userId, updates);
      await repository.addAuditLogDirect('USER_UPDATE', `Admin updated profile for user ${userId}: ${JSON.stringify(updates)}`, currentUser?.uid || 'unknown', currentUser?.email || 'unknown');
      toast.success('उपयोगकर्ता प्रोफ़ाइल सफलतापूर्वक अपडेट की गई (User profile updated successfully).');
      loadAllUsers();
    } catch (err) {
      console.error(err);
      toast.error('अपडेट करने में विफल (Failed to update user).');
    }
  };

  // Academic Sessions Management
  const createNewSession = async (sessionName: string) => {
    const newSession: AcademicSession = {
      id: `sess-${Date.now()}`,
      name: sessionName,
      isActive: false,
      isArchived: false,
      createdAt: new Date().toISOString()
    };
    await repository.saveAcademicSession(newSession);
    setAcademicSessions(prev => [...prev, newSession]);
    await repository.addAuditLogDirect('SESSION_CREATE', `Created academic session: ${sessionName}`, currentUser?.uid || 'unknown', currentUser?.email || 'unknown');
    toast.success('नया शैक्षणिक सत्र सफलतापूर्वक बनाया गया (Academic session created successfully).');
  };

  const updateSession = async (updated: AcademicSession) => {
    let updatedList = academicSessions.map(s => {
      if (updated.isActive && s.id !== updated.id) {
        return { ...s, isActive: false };
      }
      return s.id === updated.id ? updated : s;
    });

    if (updated.isActive) {
      for (const s of updatedList) {
        await repository.saveAcademicSession(s);
      }
      setActiveSession(updated);
    } else {
      await repository.saveAcademicSession(updated);
    }

    setAcademicSessions(updatedList);
    await repository.addAuditLogDirect('SESSION_UPDATE', `Updated academic session: ${updated.name}`, currentUser?.uid || 'unknown', currentUser?.email || 'unknown');
    toast.success('शैक्षणिक सत्र सफलतापूर्वक अपडेट किया गया (Academic session updated successfully).');
  };

  const deleteSessionById = async (id: string) => {
    await repository.deleteAcademicSession(id);
    setAcademicSessions(prev => prev.filter(s => s.id !== id));
    await repository.addAuditLogDirect('SESSION_DELETE', `Deleted academic session ID: ${id}`, currentUser?.uid || 'unknown', currentUser?.email || 'unknown');
    toast.success('शैक्षणिक सत्र सफलतापूर्वक हटा दिया गया (Academic session deleted).');
  };

  // Certificates Generation
  const generateCertificatesForEvent = async (eventId: string, type: CertificateType, list: { name: string, email: string }[]) => {
    const event = events.find(e => e.id === eventId);
    if (!event) return;
    const sess = event.session || activeSession?.name || '2025–26';
    const newCerts: Certificate[] = list.map((item, idx) => {
      const certId = `ARU-${sess.replace(/–/g, '-')}-${eventId.substring(0, 4).toUpperCase()}-${Math.floor(100000 + Math.random() * 900000)}`;
      return {
        id: certId,
        participantName: item.name,
        email: item.email,
        eventId: event.id,
        eventName: event.title,
        session: sess,
        type: type,
        issueDate: new Date().toISOString().split('T')[0],
        qrCodeData: `https://ais-dev-eykrgan3ubblqegeco67qz-959943803209.asia-east1.run.app/verify-certificate?id=${certId}`,
        valid: true,
        createdAt: new Date().toISOString()
      };
    });

    for (const cert of newCerts) {
      await repository.saveCertificate(cert);
    }
    setCertificates(prev => [...prev, ...newCerts]);
    await repository.addAuditLogDirect('CERT_GENERATE', `Generated ${newCerts.length} certificates of type ${type} for event: ${event.title}`, currentUser?.uid || 'unknown', currentUser?.email || 'unknown');
    toast.success(`${newCerts.length} प्रमाण पत्र सफलतापूर्वक उत्पन्न किए गए (Certificates generated successfully).`);
  };

  const revokeCertificateById = async (id: string) => {
    const cert = certificates.find(c => c.id === id);
    if (cert) {
      const updated = { ...cert, valid: false };
      await repository.saveCertificate(updated);
      setCertificates(prev => prev.map(c => c.id === id ? updated : c));
      await repository.addAuditLogDirect('CERT_REVOKE', `Revoked certificate: ${id}`, currentUser?.uid || 'unknown', currentUser?.email || 'unknown');
      toast.success('प्रमाण पत्र सफलतापूर्वक निरस्त किया गया (Certificate revoked).');
    }
  };

  // Repository Documents
  const createRepoDocument = async (docData: Omit<RepoDocument, 'id' | 'uploadDate' | 'uploadedBy'>) => {
    const newDoc: RepoDocument = {
      ...docData,
      id: `doc-${Date.now()}`,
      uploadDate: new Date().toISOString(),
      uploadedBy: currentUser?.fullName || currentUser?.email || 'Admin'
    };
    await repository.saveRepoDocument(newDoc);
    setRepoDocuments(prev => [newDoc, ...prev]);
    await repository.addAuditLogDirect('DOC_UPLOAD', `Uploaded repository document: ${newDoc.title}`, currentUser?.uid || 'unknown', currentUser?.email || 'unknown');
    toast.success('दस्तावेज़ सफलतापूर्वक अपलोड किया गया (Document uploaded successfully).');
  };

  const deleteRepoDocumentById = async (id: string) => {
    await repository.deleteRepoDocument(id);
    setRepoDocuments(prev => prev.filter(d => d.id !== id));
    await repository.addAuditLogDirect('DOC_DELETE', `Deleted document ID: ${id}`, currentUser?.uid || 'unknown', currentUser?.email || 'unknown');
    toast.success('दस्तावेज़ सफलतापूर्वक हटा दिया गया (Document deleted).');
  };

  // Feedback
  const submitEventFeedback = async (feedbackData: Omit<Feedback, 'id' | 'createdAt'>) => {
    const newFeed: Feedback = {
      ...feedbackData,
      id: `feed-${Date.now()}`,
      createdAt: new Date().toISOString()
    };
    await repository.saveFeedback(newFeed);
    setFeedbacks(prev => [...prev, newFeed]);
    toast.success('आपकी प्रतिक्रिया सबमिट करने के लिए धन्यवाद (Feedback submitted successfully)!');
  };

  // Event Reports
  const submitEventReport = async (reportData: Omit<EventReport, 'id' | 'submittedBy' | 'submittedAt'>) => {
    const newReport: EventReport = {
      ...reportData,
      id: `rep-${Date.now()}`,
      submittedBy: currentUser?.fullName || currentUser?.email || 'Coordinator',
      submittedAt: new Date().toISOString()
    };
    await repository.saveEventReport(newReport);
    setEventReports(prev => {
      const idx = prev.findIndex(r => r.eventId === reportData.eventId);
      if (idx >= 0) {
        const copy = [...prev];
        copy[idx] = newReport;
        return copy;
      }
      return [...prev, newReport];
    });
    await repository.addAuditLogDirect('REPORT_SUBMIT', `Submitted event report for: ${reportData.eventName}`, currentUser?.uid || 'unknown', currentUser?.email || 'unknown');
    toast.success('कार्यक्रम रिपोर्ट सफलतापूर्वक सबमिट की गई (Event report submitted).');
  };

  const updateEventReportStatus = async (reportId: string, status: 'Draft' | 'Submitted' | 'Approved' | 'Archived', remarks?: string) => {
    const report = eventReports.find(r => r.id === reportId);
    if (report) {
      const updated: EventReport = {
        ...report,
        adminApproval: status,
        facultyRemarks: remarks !== undefined ? remarks : report.facultyRemarks,
        approvedBy: currentUser?.fullName || currentUser?.email || 'Admin',
        approvedAt: new Date().toISOString()
      };
      await repository.saveEventReport(updated);
      setEventReports(prev => prev.map(r => r.id === reportId ? updated : r));
      await repository.addAuditLogDirect('REPORT_APPROVE', `Updated report ${reportId} status to ${status}`, currentUser?.uid || 'unknown', currentUser?.email || 'unknown');
      toast.success(`रिपोर्ट स्थिति अद्यतन की गई: ${status} (Report status updated to ${status}).`);
    }
  };

  // Hall of Fame Entries CRUD
  const saveHofEntry = async (entry: HallOfFameEntry) => {
    await repository.saveHallOfFameEntry(entry);
    setHofEntries(prev => {
      const idx = prev.findIndex(x => x.id === entry.id);
      if (idx >= 0) {
        const next = [...prev];
        next[idx] = entry;
        return next;
      }
      return [entry, ...prev];
    });
    await repository.addAuditLogDirect('HOF_ENTRY_SAVE', `Saved Hall of Fame entry for: ${entry.fullName}`, currentUser?.uid || 'unknown', currentUser?.email || 'unknown');
    toast.success('हॉल ऑफ फेम प्रविष्टि सफलतापूर्वक सहेजी गई (Hall of Fame entry saved successfully).');
  };

  const deleteHofEntryById = async (id: string) => {
    await repository.deleteHallOfFameEntry(id);
    setHofEntries(prev => prev.filter(x => x.id !== id));
    await repository.addAuditLogDirect('HOF_ENTRY_DELETE', `Deleted Hall of Fame entry with ID: ${id}`, currentUser?.uid || 'unknown', currentUser?.email || 'unknown');
    toast.success('हॉल ऑफ फेम प्रविष्टि सफलतापूर्वक हटा दी गई (Hall of Fame entry deleted successfully).');
  };

  // Hall of Fame Categories CRUD
  const saveHofCategory = async (category: HallOfFameCategory) => {
    await repository.saveHallOfFameCategory(category);
    setHofCategories(prev => {
      const idx = prev.findIndex(x => x.id === category.id);
      if (idx >= 0) {
        const next = [...prev];
        next[idx] = category;
        return next;
      }
      return [...prev, category];
    });
    await repository.addAuditLogDirect('HOF_CATEGORY_SAVE', `Saved custom award category: ${category.name}`, currentUser?.uid || 'unknown', currentUser?.email || 'unknown');
    toast.success('हॉल ऑफ फेम श्रेणी सफलतापूर्वक सहेजी गई (Hall of Fame category saved successfully).');
  };

  const deleteHofCategoryById = async (id: string) => {
    await repository.deleteHallOfFameCategory(id);
    setHofCategories(prev => prev.filter(x => x.id !== id));
    await repository.addAuditLogDirect('HOF_CATEGORY_DELETE', `Deleted Hall of Fame category: ${id}`, currentUser?.uid || 'unknown', currentUser?.email || 'unknown');
    toast.success('हॉल ऑफ फेम श्रेणी सफलतापूर्वक हटा दी गई (Hall of Fame category deleted successfully).');
  };

  return {
    activeTab,
    setActiveTab: handleSetActiveTab,
    focusedEventParam,
    setFocusedEventParam,
    focusedHofParam,
    setFocusedHofParam,
    currentUser,
    isAuthLoading,
    authError,
    events,
    magazines,
    team,
    notices,
    myPasses,
    isLoadingData,
    dataError,
    loadPlatformData,
    globalSearchQuery,
    setGlobalSearchQuery,
    handleLoginGoogle,
    handleLoginEmail,
    handleSignUpEmail,
    handleForgotPassword,
    handleLogout,
    registerStudentForEvent,
    verifyStudentToken,
    checkInStudent,
    scanResult,
    setScanResult,
    isScanning,
    handleDownloadMagazine,
    createNewEvent,
    updateEvent,
    deleteEventById,
    createNewNotice,
    updateNotice,
    deleteNoticeById,
    saveTeamMember,
    deleteTeamMemberById,
    saveTeamMembersOrder,
    updateUserProfile,
    deleteCurrentUserAccount,
    allRegistrations,
    updateRegistrationStatus,
    galleryAlbums,
    createNewGalleryAlbum,
    updateGalleryAlbum,
    deleteGalleryAlbumById,
    simulatedEmails,
    unreadEmails,
    addSimulatedEmail,
    allUsers,
    auditLogs,
    loadAllUsers,
    loadAuditLogs,
    adminUpdateUserProfile,
    academicSessions,
    activeSession,
    certificates,
    repoDocuments,
    feedbacks,
    eventReports,
    createNewSession,
    updateSession,
    deleteSessionById,
    generateCertificatesForEvent,
    revokeCertificateById,
    createRepoDocument,
    deleteRepoDocumentById,
    submitEventFeedback,
    submitEventReport,
    updateEventReportStatus,
    hofEntries,
    hofCategories,
    saveHofEntry,
    deleteHofEntryById,
    saveHofCategory,
    deleteHofCategoryById
  };
}

