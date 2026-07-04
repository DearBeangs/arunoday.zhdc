import React, { createContext, useContext, useEffect, useState } from 'react';

export type Language = 'hi' | 'en';

export interface TranslationsType {
  // Navbar & Common
  home: string;
  events: string;
  magazines: string;
  gallery: string;
  team: string;
  notices: string;
  my_passes: string;
  scanner: string;
  admin: string;
  login: string;
  logout: string;
  search_placeholder: string;
  toggle_theme: string;
  toggle_language: string;
  university: string;
  society: string;
  subtitle: string;
  loading: string;
  error_occurred: string;
  retry: string;

  // Home View
  welcome_title: string;
  welcome_subtitle: string;
  latest_notices: string;
  featured_events: string;
  view_all_events: string;
  view_all_notices: string;
  join_society: string;
  join_society_desc: string;
  register_now: string;
  registered: string;
  view_pass: string;
  student_login_first: string;

  // Events View
  all_events: string;
  past_events: string;
  upcoming_events: string;
  no_events: string;
  event_details: string;
  date: string;
  venue: string;
  time: string;
  coordinator: string;
  seats_left: string;
  unlimited_seats: string;
  register_success: string;
  download_pass: string;

  // Magazines View
  society_magazines: string;
  magazines_desc: string;
  read_online: string;
  download_pdf: string;
  published_year: string;
  editor_in_chief: string;
  no_magazines: string;

  // Gallery View
  memorable_moments: string;
  gallery_desc: string;
  all_photos: string;
  events_photos: string;
  seminars_photos: string;
  utsav_photos: string;

  // Team View
  our_team: string;
  team_desc: string;
  patrons: string;
  student_coordinators: string;
  editorial_board: string;

  // Notices View
  notice_board: string;
  notices_desc: string;
  posted_on: string;
  important: string;

  // My Passes View
  my_registrations: string;
  passes_desc: string;
  no_passes: string;
  go_to_events: string;
  pass_id: string;
  verified_status: string;
  pending: string;
  verified: string;

  // Scanner View
  qr_scanner: string;
  scanner_desc: string;
  scan_qr: string;
  verify_manually: string;
  enter_pass_code: string;
  verify: string;
  scan_success: string;
  scan_failed: string;

  // Admin View
  admin_panel: string;
  create_event: string;
  create_notice: string;
  registered_students: string;
  event_title: string;
  description: string;
  seats: string;
  add: string;
  delete: string;
}

export const translations: Record<Language, TranslationsType> = {
  hi: {
    home: 'मुखपृष्ठ',
    events: 'कार्यक्रम',
    magazines: 'पत्रिकाएँ',
    gallery: 'गैलरी',
    team: 'कार्यकारिणी',
    notices: 'सूचनाएँ',
    my_passes: 'प्रवेश पत्र',
    scanner: 'QR स्कैनर',
    admin: 'प्रशासन',
    login: 'लॉगिन',
    logout: 'लॉगआउट',
    search_placeholder: 'खोजें (कार्यक्रम, पत्रिकाएँ)...',
    toggle_theme: 'थीम बदलें',
    toggle_language: 'भाषा बदलें',
    university: 'ज़ाकिर हुसैन दिल्ली कॉलेज',
    society: 'हिन्दी साहित्य सभा',
    subtitle: 'ज़ाकिर हुसैन दिल्ली कॉलेज',
    loading: 'लोड हो रहा है...',
    error_occurred: 'त्रुटि हुई',
    retry: 'पुनः प्रयास करें',

    welcome_title: 'अरुणोदय डिजिटल मंच',
    welcome_subtitle: 'ज़ाकिर हुसैन दिल्ली कॉलेज की हिन्दी साहित्य सभा का आधिकारिक डिजिटल गृह। यहाँ हमारी साहित्यिक यात्रा, पत्रिकाओं और कार्यक्रमों से जुड़ें।',
    latest_notices: 'नवीनतम सूचनाएँ',
    featured_events: 'मुख्य कार्यक्रम',
    view_all_events: 'सभी कार्यक्रम देखें',
    view_all_notices: 'सभी सूचनाएँ देखें',
    join_society: 'सभा से जुड़ें',
    join_society_desc: 'यदि आप साहित्य, कविता, कहानी या लेखन में रुचि रखते हैं, तो हिन्दी साहित्य सभा के सदस्य बनें।',
    register_now: 'पंजीकरण करें',
    registered: 'पंजीकृत',
    view_pass: 'पास देखें',
    student_login_first: 'पंजीकरण के लिए कृपया लॉगिन करें',

    all_events: 'सभी कार्यक्रम',
    past_events: 'विगत कार्यक्रम',
    upcoming_events: 'आगामी कार्यक्रम',
    no_events: 'कोई कार्यक्रम नहीं मिला',
    event_details: 'विवरण',
    date: 'तिथि',
    venue: 'स्थान',
    time: 'समय',
    coordinator: 'समन्वयक',
    seats_left: 'सीटें शेष',
    unlimited_seats: 'असीमित सीटें',
    register_success: 'पंजीकरण सफल रहा!',
    download_pass: 'प्रवेश पत्र डाउनलोड करें',

    society_magazines: 'हमारी पत्रिकाएँ',
    magazines_desc: 'हिन्दी साहित्य सभा द्वारा प्रकाशित वार्षिक पत्रिका "अरुणोदय" और अन्य अंक यहाँ पढ़ें व डाउनलोड करें।',
    read_online: 'ऑनलाइन पढ़ें',
    download_pdf: 'PDF डाउनलोड करें',
    published_year: 'प्रकाशन वर्ष',
    editor_in_chief: 'मुख्य संपादक',
    no_magazines: 'कोई पत्रिका नहीं मिली',

    memorable_moments: 'साहित्यिक यात्रा के मुख्य अंश',
    gallery_desc: 'हिन्दी साहित्य सभा के वार्षिक उत्सव, गोष्ठियों और कवि सम्मेलनों की कुछ झलकियाँ।',
    all_photos: 'सभी चित्र',
    events_photos: 'कार्यक्रम',
    seminars_photos: 'संगोष्ठी',
    utsav_photos: 'उत्सव',

    our_team: 'हमारी कार्यकारिणी',
    team_desc: 'हिन्दी साहित्य सभा को सुचारू रूप से संचालित करने वाली समर्पित टीम।',
    patrons: 'संरक्षक एवं शिक्षक',
    student_coordinators: 'छात्र समन्वयक',
    editorial_board: 'संपादक मंडल',

    notice_board: 'सूचना पट्ट',
    notices_desc: 'सभा से जुड़ी आवश्यक घोषणाएँ, प्रतियोगिताएँ और प्रशासनिक सूचनाएँ।',
    posted_on: 'दिनांक',
    important: 'महत्वपूर्ण',

    my_registrations: 'मेरे प्रवेश पत्र',
    passes_desc: 'आपके द्वारा पंजीकृत कार्यक्रमों के डिजिटल पास और QR कोड। प्रवेश के समय इसे दिखाएं।',
    no_passes: 'आपने अभी तक किसी कार्यक्रम में पंजीकरण नहीं किया है।',
    go_to_events: 'कार्यक्रम देखें',
    pass_id: 'पास आईडी',
    verified_status: 'सत्यापित स्थिति',
    pending: 'लंबित',
    verified: 'सत्यापित',

    qr_scanner: 'डिजital पास सत्यापन',
    scanner_desc: 'समन्वयकों के लिए छात्रों के डिजिटल पास के QR कोड को सत्यापित करने की प्रणाली।',
    scan_qr: 'QR कोड स्कैन करें',
    verify_manually: 'मैन्युअल सत्यापन',
    enter_pass_code: 'पास कोड दर्ज करें',
    verify: 'सत्यापित करें',
    scan_success: 'पास सफलतापूर्वक सत्यापित हुआ!',
    scan_failed: 'अवैध पास या पहले से सत्यापित!',

    admin_panel: 'प्रशासनिक नियंत्रण कक्ष',
    create_event: 'नया कार्यक्रम बनाएँ',
    create_notice: 'नई सूचना जारी करें',
    registered_students: 'पंजीकृत छात्र',
    event_title: 'कार्यक्रम का नाम',
    description: 'विवरण',
    seats: 'कुल सीटें',
    add: 'जोड़ें',
    delete: 'हटाएं'
  },
  en: {
    home: 'Home',
    events: 'Events',
    magazines: 'Magazines',
    gallery: 'Gallery',
    team: 'Our Team',
    notices: 'Notices',
    my_passes: 'My Passes',
    scanner: 'QR Scanner',
    admin: 'Admin Panel',
    login: 'Login',
    logout: 'Logout',
    search_placeholder: 'Search events, magazines...',
    toggle_theme: 'Toggle Theme',
    toggle_language: 'Toggle Language',
    university: 'Zakir Husain Delhi College',
    society: 'Hindi Literary Society',
    subtitle: 'Zakir Husain Delhi College',
    loading: 'Loading...',
    error_occurred: 'Error Occurred',
    retry: 'Retry',

    welcome_title: 'Arunoday Digital Platform',
    welcome_subtitle: 'The official digital home of the Hindi Literary Society of Zakir Husain Delhi College. Connect with our literary journey, magazines, and events.',
    latest_notices: 'Latest Notices',
    featured_events: 'Featured Events',
    view_all_events: 'View All Events',
    view_all_notices: 'View All Notices',
    join_society: 'Join the Society',
    join_society_desc: 'If you have an interest in literature, poetry, story writing, or editorial work, become a member of the Hindi Literary Society.',
    register_now: 'Register Now',
    registered: 'Registered',
    view_pass: 'View Pass',
    student_login_first: 'Please login to register',

    all_events: 'All Events',
    past_events: 'Past Events',
    upcoming_events: 'Upcoming Events',
    no_events: 'No events found',
    event_details: 'Details',
    date: 'Date',
    venue: 'Venue',
    time: 'Time',
    coordinator: 'Coordinator',
    seats_left: 'Seats Left',
    unlimited_seats: 'Unlimited Seats',
    register_success: 'Registration Successful!',
    download_pass: 'Download Entry Pass',

    society_magazines: 'Our Magazines',
    magazines_desc: 'Read and download "Arunoday" - the annual literary magazine and other special editions published by the Hindi Literary Society.',
    read_online: 'Read Online',
    download_pdf: 'Download PDF',
    published_year: 'Published Year',
    editor_in_chief: 'Editor-in-Chief',
    no_magazines: 'No magazines found',

    memorable_moments: 'Highlights of our Literary Journey',
    gallery_desc: "Some memorable glimpses of the Hindi Literary Society's annual festival, seminars, and poetic meets (Kavi Sammelan).",
    all_photos: 'All Photos',
    events_photos: 'Events',
    seminars_photos: 'Seminars',
    utsav_photos: 'Festivals',

    our_team: 'Our Executive Committee',
    team_desc: 'The dedicated team steering the activities of the Hindi Literary Society.',
    patrons: 'Patrons & Faculty Advisors',
    student_coordinators: 'Student Coordinators',
    editorial_board: 'Editorial Board',

    notice_board: 'Notice Board',
    notices_desc: 'Important announcements, competitions, and official notifications from the society.',
    posted_on: 'Posted On',
    important: 'Important',

    my_registrations: 'My Entry Passes',
    passes_desc: 'Digital entry passes and QR codes for events you registered for. Please present this at the venue entrance.',
    no_passes: 'You have not registered for any events yet.',
    go_to_events: 'Browse Events',
    pass_id: 'Pass ID',
    verified_status: 'Verification Status',
    pending: 'Pending',
    verified: 'Verified',

    qr_scanner: 'Digital Pass Verification',
    scanner_desc: 'System for coordinators to scan and verify student entry passes using QR codes.',
    scan_qr: 'Scan QR Code',
    verify_manually: 'Manual Verification',
    enter_pass_code: 'Enter Pass Code',
    verify: 'Verify',
    scan_success: 'Pass verified successfully!',
    scan_failed: 'Invalid pass or already verified!',

    admin_panel: 'Administrative Control Panel',
    create_event: 'Create New Event',
    create_notice: 'Publish New Notice',
    registered_students: 'Registered Students',
    event_title: 'Event Title',
    description: 'Description',
    seats: 'Total Seats',
    add: 'Add',
    delete: 'Delete'
  }
};

interface LanguageContextType {
  language: Language;
  toggleLanguage: () => void;
  setLanguage: (lang: Language) => void;
  t: (key: keyof TranslationsType) => string;
}

const LanguageContext = createContext<LanguageContextType | undefined>(undefined);

export const LanguageProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [language, setLanguageState] = useState<Language>(() => {
    if (typeof window !== 'undefined') {
      const savedLang = localStorage.getItem('arunoday_language') as Language;
      if (savedLang === 'hi' || savedLang === 'en') return savedLang;
    }
    return 'hi'; // Default to Hindi
  });

  useEffect(() => {
    localStorage.setItem('arunoday_language', language);
  }, [language]);

  const toggleLanguage = () => {
    setLanguageState((prev) => (prev === 'hi' ? 'en' : 'hi'));
  };

  const setLanguage = (lang: Language) => {
    setLanguageState(lang);
  };

  const t = (key: keyof TranslationsType): string => {
    return translations[language][key] || translations['hi'][key] || String(key);
  };

  return (
    <LanguageContext.Provider value={{ language, toggleLanguage, setLanguage, t }}>
      {children}
    </LanguageContext.Provider>
  );
};

export const useLanguage = (): LanguageContextType => {
  const context = useContext(LanguageContext);
  if (!context) {
    throw new Error('useLanguage must be used within a LanguageProvider');
  }
  return context;
};
