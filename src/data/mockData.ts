import { SocietyEvent, MagazineIssue, TeamMember, Notice, GalleryItem, UserProfile, GalleryAlbum, HallOfFameCategory, HallOfFameEntry } from '../types';

export const INITIAL_EVENTS: SocietyEvent[] = [
  {
    id: 'evt-101',
    title: 'Akhil Bharatiya Kavi Sammelan 2026',
    titleHindi: 'अखिल भारतीय कवि सम्मेलन २०२६',
    description: 'Annual grand poetry gathering featuring renowned national poets along with emerging student voices from Delhi University colleges. Celebrate the rhythmic beauty of Rashtriya Kavyadhara.',
    date: '2026-07-15',
    time: '02:00 PM',
    venue: 'Mirza Ghalib Auditorium, Zakir Husain Delhi College',
    registrationDeadline: '2026-07-12',
    posterUrl: 'https://images.unsplash.com/photo-1514525253161-7a46d19cd819?w=800&auto=format&fit=crop&q=80',
    maxParticipants: 250,
    registeredCount: 142,
    status: 'published',
    createdBy: 'admin-1',
    createdAt: '2026-06-01T10:00:00Z',
    updatedAt: '2026-06-15T12:00:00Z'
  },
  {
    id: 'evt-102',
    title: 'Inter-College Devanagari Debate Competition',
    titleHindi: 'अन्तर-महाविद्यालय वाद-विवाद प्रतियोगिता',
    description: 'Inter-College Devanagari Debate Competition on the topic: "Artificial Intelligence and the Future of Hindi Literature". Cash prizes worth ₹15,000.',
    date: '2026-08-05',
    time: '10:30 AM',
    venue: 'Seminar Room 3, Zakir Husain Delhi College',
    registrationDeadline: '2026-08-02',
    posterUrl: 'https://images.unsplash.com/photo-1475721027785-f74eccf877e2?w=800&auto=format&fit=crop&q=80',
    maxParticipants: 80,
    registeredCount: 56,
    status: 'published',
    createdBy: 'admin-1',
    createdAt: '2026-06-10T10:00:00Z',
    updatedAt: '2026-06-18T12:00:00Z'
  },
  {
    id: 'evt-103',
    title: 'Srijan - Creative Story Writing Workshop',
    titleHindi: 'सृजन - रचनात्मक कथा लेखन कार्यशाला',
    description: 'An interactive 2-day workshop on modern Hindi Kahani writing conducted by Sahitya Akademi awardee authors.',
    date: '2026-08-20',
    time: '11:00 AM',
    venue: 'College Library Hall',
    registrationDeadline: '2026-08-18',
    posterUrl: 'https://images.unsplash.com/photo-1455390582262-044cdead277a?w=800&auto=format&fit=crop&q=80',
    maxParticipants: 60,
    registeredCount: 60,
    status: 'published',
    createdBy: 'admin-1',
    createdAt: '2026-06-05T10:00:00Z',
    updatedAt: '2026-06-20T12:00:00Z'
  },
  {
    id: 'evt-104',
    title: 'Premchand Jayanti Vishesh Vyakhyan',
    titleHindi: 'मुंशी प्रेमचंद जयंती विशेष व्याख्यान',
    description: 'Commemorative lecture series reflecting on the timeless social relevance of Godan and Rangbhumi in contemporary India.',
    date: '2026-09-01',
    time: '01:30 PM',
    venue: 'Mirza Ghalib Auditorium',
    registrationDeadline: '2026-08-30',
    posterUrl: 'https://images.unsplash.com/photo-1456513080510-7bf3a84b82f8?w=800&auto=format&fit=crop&q=80',
    maxParticipants: 300,
    registeredCount: 15,
    status: 'draft',
    createdBy: 'admin-1',
    createdAt: '2026-06-22T10:00:00Z',
    updatedAt: '2026-06-22T10:00:00Z'
  }
];

export const INITIAL_MAGAZINES: MagazineIssue[] = [
  {
    id: 'mag-01',
    title: 'Rashmi Patrika - Varshik Ank 2025',
    titleHindi: 'रश्मि पत्रिका - वार्षिक अंक २०२५',
    issueNumber: 'Vol. XXIV Issue 1',
    publicationDate: 'March 2025',
    coverImage: 'https://images.unsplash.com/photo-1544716278-ca5e3f4abd8c?w=600&auto=format&fit=crop&q=80',
    fileUrl: 'https://www.w3.org/WAI/ER/tests/xhtml/testfiles/resources/pdf/dummy.pdf',
    format: 'pdf',
    status: 'published',
    downloadCount: 480,
    createdAt: '2025-03-15T00:00:00Z'
  },
  {
    id: 'mag-02',
    title: 'Rashmi Patrika - Sahitya Vishesh 2024',
    titleHindi: 'रश्मि पत्रिका - अमृत महोत्सव विशेष',
    issueNumber: 'Vol. XXIII Issue 2',
    publicationDate: 'September 2024',
    coverImage: 'https://images.unsplash.com/photo-1512820790803-83ca734da794?w=600&auto=format&fit=crop&q=80',
    fileUrl: 'https://www.w3.org/WAI/ER/tests/xhtml/testfiles/resources/pdf/dummy.pdf',
    format: 'pdf',
    status: 'published',
    downloadCount: 720,
    createdAt: '2024-09-10T00:00:00Z'
  },
  {
    id: 'mag-03',
    title: 'Rashmi Patrika - Yuva Lekhan Ank',
    titleHindi: 'रश्मि पत्रिका - युवा कविता संकलन',
    issueNumber: 'Vol. XXV Issue 1 (Upcoming)',
    publicationDate: 'August 2026',
    coverImage: 'https://images.unsplash.com/photo-1497633762265-9d179a990aa6?w=600&auto=format&fit=crop&q=80',
    fileUrl: 'https://www.w3.org/WAI/ER/tests/xhtml/testfiles/resources/pdf/dummy.pdf',
    format: 'epub',
    status: 'draft',
    downloadCount: 0,
    createdAt: '2026-06-20T00:00:00Z'
  }
];

export const INITIAL_TEAM: TeamMember[] = [
  {
    id: 'team-1',
    name: 'Dr. Ravi Kant',
    nameHindi: 'डॉ. रवि कान्त',
    position: 'Faculty Convenor',
    positionHindi: 'संयोजक एवं प्राध्यापक',
    department: 'Department of Hindi',
    photoUrl: 'https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?w=400&auto=format&fit=crop&q=80',
    bio: 'Associate Professor of Hindi Literature with over 22 years of academic excellence at Zakir Husain Delhi College. Renowned critic and poet.',
    order: 1,
    roleCategory: 'faculty'
  },
  {
    id: 'team-2',
    name: 'Dr. Anju Sharma',
    nameHindi: 'डॉ. अंजू शर्मा',
    position: 'Co-Convenor',
    positionHindi: 'सह-संयोजक',
    department: 'Department of Hindi',
    photoUrl: 'https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?w=400&auto=format&fit=crop&q=80',
    bio: 'Specializes in Bhakti Kaal and Modern Feminist Literature. Mentors the Rashmi Patrika editorial board.',
    order: 2,
    roleCategory: 'faculty'
  },
  {
    id: 'team-3',
    name: 'Arun Kumar Tiwari',
    nameHindi: 'अरुण कुमार तिवारी',
    position: 'President',
    positionHindi: 'अध्यक्ष',
    department: 'B.A. (Hons.) Hindi 3rd Year',
    photoUrl: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=400&auto=format&fit=crop&q=80',
    bio: 'Passionate orator and theatrical artist. Spearheading society expansion and inter-university collaborations.',
    order: 3,
    roleCategory: 'executive'
  },
  {
    id: 'team-4',
    name: 'Pooja Kashyap',
    nameHindi: 'पूजा कश्यप',
    position: 'Vice President',
    positionHindi: 'उपाध्यक्ष',
    department: 'B.A. Programme 3rd Year',
    photoUrl: 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=400&auto=format&fit=crop&q=80',
    bio: 'National level debate champion and youth writer.',
    order: 4,
    roleCategory: 'executive'
  },
  {
    id: 'team-5',
    name: 'Shashank Mishra',
    nameHindi: 'शशांक मिश्रा',
    position: 'Secretary',
    positionHindi: 'महासचिव',
    department: 'B.A. (Hons.) Hindi 2nd Year',
    photoUrl: 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=400&auto=format&fit=crop&q=80',
    bio: 'Managing society operations, event passes workflow, and digital outreach.',
    order: 5,
    roleCategory: 'executive'
  },
  {
    id: 'team-6',
    name: 'Divya Chauhan',
    nameHindi: 'दिव्या चौहान',
    position: 'Chief Editor - Rashmi',
    positionHindi: 'मुख्य संपादक - रश्मि',
    department: 'B.A. (Hons.) Hindi 3rd Year',
    photoUrl: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=400&auto=format&fit=crop&q=80',
    bio: 'Curating student poetry and prose submissions for the annual literary magazine.',
    order: 6,
    roleCategory: 'executive'
  }
];

export const INITIAL_NOTICES: Notice[] = [
  {
    id: 'not-1',
    title: 'अखिल भारतीय कवि सम्मेलन २०२६ - ऑडिशन की सूचना',
    content: 'All college students interested in reciting their original poems at the upcoming Kavi Sammelan are requested to report to Room 14 on 2nd July at 11:30 AM.',
    category: 'announcement',
    isPinned: true,
    createdAt: '2026-06-24T10:00:00Z'
  },
  {
    id: 'not-2',
    title: 'रश्मि पत्रिका २०२६ के लिए लेख आमंत्रण',
    content: 'Submissions for Rashmi Vol XXV are now open! Send your original Hindi Kahani, Kavita, or Nibandh to arunodaysabha@zdc.du.ac.in before 30th July.',
    category: 'notice',
    isPinned: true,
    createdAt: '2026-06-20T10:00:00Z'
  },
  {
    id: 'not-3',
    title: 'अंतर-सदन निबंध लेखन परिणाम घोषित',
    content: 'Congratulations to Ankit Verma (1st Prize) and Meenakshi Sundaram (2nd Prize) in the Premchand Smriti Nibandh Pratiyogita.',
    category: 'result',
    isPinned: false,
    createdAt: '2026-06-15T10:00:00Z'
  }
];

export const INITIAL_GALLERY: GalleryItem[] = [
  {
    id: 'gal-1',
    title: 'दीप प्रज्वलन - साहित्य उत्सव २०२५',
    category: 'Sahitya Utsav 2025',
    url: 'https://images.unsplash.com/photo-1511578314322-379afb476865?w=800&auto=format&fit=crop&q=80',
    type: 'photo',
    date: '2025-11-12'
  },
  {
    id: 'gal-2',
    title: 'कवि सम्मेलन में छात्र प्रस्तुति',
    category: 'Kavi Sammelan',
    url: 'https://images.unsplash.com/photo-1475721027785-f74eccf877e2?w=800&auto=format&fit=crop&q=80',
    type: 'photo',
    date: '2025-11-12'
  },
  {
    id: 'gal-3',
    title: 'रश्मि पत्रिका विमोचन समारोह',
    category: 'Rashmi Release',
    url: 'https://images.unsplash.com/photo-1456513080510-7bf3a84b82f8?w=800&auto=format&fit=crop&q=80',
    type: 'photo',
    date: '2025-03-20'
  },
  {
    id: 'gal-4',
    title: 'महाविद्यालय सभागार में अतिथियों का सम्मान',
    category: 'Sahitya Utsav 2025',
    url: 'https://images.unsplash.com/photo-1540575467063-178a50c2df87?w=800&auto=format&fit=crop&q=80',
    type: 'photo',
    date: '2025-11-12'
  },
  {
    id: 'gal-5',
    title: 'नुक्कड़ नाटक - प्रेमचंद की कहानियाँ',
    category: 'Theatrical Arts',
    url: 'https://images.unsplash.com/photo-1460723237483-7a6dc9d0b212?w=800&auto=format&fit=crop&q=80',
    type: 'photo',
    date: '2025-09-05'
  },
  {
    id: 'gal-6',
    title: 'प्राध्यापक गण एवं कार्यकारिणी समिति',
    category: 'Team Council',
    url: 'https://images.unsplash.com/photo-1522071820081-009f0129c71c?w=800&auto=format&fit=crop&q=80',
    type: 'photo',
    date: '2025-10-01'
  }
];

export const DEMO_COORDINATOR: UserProfile = {
  uid: 'coord-999',
  fullName: 'Rohan Sharma (Coordinator)',
  course: 'B.A. (Hons.) Hindi',
  year: '3rd Year',
  rollNumber: 'ZH-4521',
  mobileNumber: '+91 9811223344',
  email: 'rohan.coord@zdc.du.ac.in',
  department: 'Department of Hindi',
  photoURL: 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=400&auto=format&fit=crop&q=80',
  role: 'coordinator',
  createdAt: '2026-01-01T00:00:00Z',
  updatedAt: '2026-06-01T00:00:00Z'
};

export const INITIAL_GALLERY_ALBUMS: GalleryAlbum[] = [
  {
    id: 'album-1',
    title: 'साहित्य उत्सव २०२५ (Sahitya Utsav 2025)',
    description: 'मुख्य समारोह के दीप प्रज्वलन, उदघाटन एवं सांस्कृतिक गतिविधियों की स्वर्णिम झलकियाँ।',
    eventName: 'Sahitya Utsav 2025',
    coverImage: 'https://images.unsplash.com/photo-1511578314322-379afb476865?w=800&auto=format&fit=crop&q=80',
    date: '2025-11-12',
    category: 'Sahitya Utsav',
    status: 'published',
    isFeatured: true,
    photos: [
      {
        id: 'p1-1',
        url: 'https://images.unsplash.com/photo-1511578314322-379afb476865?w=800&auto=format&fit=crop&q=80',
        caption: 'उद्घाटन समारोह दीप प्रज्वलन',
        order: 1
      },
      {
        id: 'p1-2',
        url: 'https://images.unsplash.com/photo-1475721027785-f74eccf877e2?w=800&auto=format&fit=crop&q=80',
        caption: 'मुख्य अतिथि का सम्मान',
        order: 2
      },
      {
        id: 'p1-3',
        url: 'https://images.unsplash.com/photo-1501281668745-f7f57925c3b4?w=800&auto=format&fit=crop&q=80',
        caption: 'श्रोतागण एवं गणमान्य अतिथि',
        order: 3
      },
      {
        id: 'p1-4',
        url: 'https://images.unsplash.com/photo-1540575467063-178a50c2df87?w=800&auto=format&fit=crop&q=80',
        caption: 'महाविद्यालय सभागार में छात्र-छात्राएँ',
        order: 4
      }
    ],
    createdAt: '2025-11-12T10:00:00Z',
    updatedAt: '2025-11-12T12:00:00Z'
  },
  {
    id: 'album-2',
    title: 'वार्षिक कवि सम्मेलन २०२५ (Kavi Sammelan)',
    description: 'देश के प्रसिद्ध कवियों एवं नवोदित छात्र कवियों का काव्य पाठ एवं सुंदर व्याख्यान।',
    eventName: 'Akhil Bharatiya Kavi Sammelan 2025',
    coverImage: 'https://images.unsplash.com/photo-1475721027785-f74eccf877e2?w=800&auto=format&fit=crop&q=80',
    date: '2025-10-05',
    category: 'Kavi Sammelan',
    status: 'published',
    isFeatured: true,
    photos: [
      {
        id: 'p2-1',
        url: 'https://images.unsplash.com/photo-1475721027785-f74eccf877e2?w=800&auto=format&fit=crop&q=80',
        caption: 'छात्र कवि की प्रस्तुति',
        order: 1
      },
      {
        id: 'p2-2',
        url: 'https://images.unsplash.com/photo-1456513080510-7bf3a84b82f8?w=800&auto=format&fit=crop&q=80',
        caption: 'काव्य पाठ का आनंद लेते विद्यार्थी',
        order: 2
      },
      {
        id: 'p2-3',
        url: 'https://images.unsplash.com/photo-1460723237483-7a6dc9d0b212?w=800&auto=format&fit=crop&q=80',
        caption: 'कवि सम्मेलन का मंच',
        order: 3
      }
    ],
    createdAt: '2025-10-05T14:00:00Z',
    updatedAt: '2025-10-05T18:00:00Z'
  },
  {
    id: 'album-3',
    title: 'रश्मि पत्रिका विमोचन समारोह (Rashmi Patrika Release)',
    description: 'ज़किर हुसैन दिल्ली कॉलेज की वार्षिक हिंदी साहित्यिक पत्रिका रश्मि के नवीनतम अंक का विमोचन।',
    eventName: 'Rashmi Patrika Launch',
    coverImage: 'https://images.unsplash.com/photo-1456513080510-7bf3a84b82f8?w=800&auto=format&fit=crop&q=80',
    date: '2026-04-10',
    category: 'Rashmi Release',
    status: 'published',
    isFeatured: false,
    photos: [
      {
        id: 'p3-1',
        url: 'https://images.unsplash.com/photo-1456513080510-7bf3a84b82f8?w=800&auto=format&fit=crop&q=80',
        caption: 'पत्रिका विमोचन का क्षण',
        order: 1
      },
      {
        id: 'p3-2',
        url: 'https://images.unsplash.com/photo-1544716278-ca5e3f4abd8c?w=800&auto=format&fit=crop&q=80',
        caption: 'संपादकीय मंडल के सम्मानित सदस्य',
        order: 2
      }
    ],
    createdAt: '2026-04-10T11:00:00Z',
    updatedAt: '2026-04-10T12:30:00Z'
  }
];

export const INITIAL_HOF_CATEGORIES: HallOfFameCategory[] = [
  { id: 'cat-pres', name: 'Outstanding President (उत्कृष्ट अध्यक्ष)', createdAt: '2026-01-01T00:00:00Z' },
  { id: 'cat-sec', name: 'Outstanding Secretary (उत्कृष्ट सचिव)', createdAt: '2026-01-01T00:00:00Z' },
  { id: 'cat-tres', name: 'Outstanding Treasurer (उत्कृष्ट कोषाध्यक्ष)', createdAt: '2026-01-01T00:00:00Z' },
  { id: 'cat-coord', name: 'Outstanding Event Coordinator (उत्कृष्ट कार्यक्रम समन्वयक)', createdAt: '2026-01-01T00:00:00Z' },
  { id: 'cat-vol', name: 'Outstanding Volunteer (उत्कृष्ट स्वयंसेवक)', createdAt: '2026-01-01T00:00:00Z' },
  { id: 'cat-team', name: 'Best Organizing Team (सर्वश्रेष्ठ आयोजन दल)', createdAt: '2026-01-01T00:00:00Z' },
  { id: 'cat-perf', name: 'Best Literary Performer (सर्वश्रेष्ठ साहित्यिक कलाकार)', createdAt: '2026-01-01T00:00:00Z' },
  { id: 'cat-poet', name: 'Best Poet (सर्वश्रेष्ठ कवि)', createdAt: '2026-01-01T00:00:00Z' },
  { id: 'cat-debater', name: 'Best Debater (सर्वश्रेष्ठ वक्ता/वाद-विवादक)', createdAt: '2026-01-01T00:00:00Z' },
  { id: 'cat-drama', name: 'Best Drama Performer (सर्वश्रेष्ठ नाट्य कलाकार)', createdAt: '2026-01-01T00:00:00Z' },
  { id: 'cat-anchor', name: 'Best Anchor (सर्वश्रेष्ठ मंच संचालक)', createdAt: '2026-01-01T00:00:00Z' },
  { id: 'cat-editorial', name: 'Best Editorial Team (Rashmi) (सर्वश्रेष्ठ संपादकीय टीम - रश्मि)', createdAt: '2026-01-01T00:00:00Z' },
  { id: 'cat-creative', name: 'Best Creative Team (सर्वश्रेष्ठ रचनात्मक दल)', createdAt: '2026-01-01T00:00:00Z' },
  { id: 'cat-technical', name: 'Best Technical Team (सर्वश्रेष्ठ तकनीकी दल)', createdAt: '2026-01-01T00:00:00Z' },
  { id: 'cat-lifetime', name: 'Lifetime Contribution Award (लाइफटाइम कंट्रीब्यूशन अवार्ड)', createdAt: '2026-01-01T00:00:00Z' },
  { id: 'cat-special', name: 'Special Recognition Award (विशेष मान्यता पुरस्कार)', createdAt: '2026-01-01T00:00:00Z' },
  { id: 'cat-faculty', name: 'Faculty Excellence Award (उत्कृष्ट शिक्षक पुरस्कार)', createdAt: '2026-01-01T00:00:00Z' }
];

export const INITIAL_HOF_ENTRIES: HallOfFameEntry[] = [
  {
    id: 'hof-001',
    photoUrl: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=400&auto=format&fit=crop&q=80',
    fullName: 'Arun Kumar Tiwari',
    awardTitle: 'Outstanding President (उत्कृष्ट अध्यक्ष)',
    categoryId: 'cat-pres',
    session: '2025-26',
    department: 'Department of Hindi',
    yearSemester: '3rd Year / 6th Semester',
    awardDescription: 'Awarded for extraordinary leadership, visionary management, and tireless dedication in driving the society to new heights.',
    achievementSummary: 'Under his presidency, ARUNODAY expanded its operations to multiple inter-college domains and hosted the legendary Akhil Bharatiya Kavi Sammelan 2026 with over 250+ active participants. He also formalized the student feedback cycles and established the online system.',
    associatedEventId: 'evt-101',
    associatedEventName: 'Akhil Bharatiya Kavi Sammelan 2026',
    certificateId: 'CERT-HOF-001',
    galleryPhotos: [
      'https://images.unsplash.com/photo-1514525253161-7a46d19cd819?w=800&auto=format&fit=crop&q=80',
      'https://images.unsplash.com/photo-1475721027785-f74eccf877e2?w=800&auto=format&fit=crop&q=80'
    ],
    isFeatured: true,
    isPublished: true,
    createdAt: '2026-05-15T10:00:00Z',
    updatedAt: '2026-05-15T10:00:00Z'
  },
  {
    id: 'hof-002',
    photoUrl: 'https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?w=400&auto=format&fit=crop&q=80',
    fullName: 'Dr. Ravi Kant',
    awardTitle: 'Lifetime Contribution Award (लाइफटाइम कंट्रीब्यूशन अवार्ड)',
    categoryId: 'cat-lifetime',
    session: '2025-26',
    department: 'Department of Hindi',
    yearSemester: 'Associate Professor',
    awardDescription: 'Recognized for more than 22 years of continuous mentorship, academic guidance, and unwavering support to ARUNODAY.',
    achievementSummary: 'Dr. Ravi Kant has mentored over 20 batches of student writers, debaters, and poets. He has been the guiding force behind the Rashmi Patrika since its revival and has successfully established Hindi literature as a prominent extracurricular domain in Delhi University.',
    certificateId: 'CERT-HOF-002',
    isFeatured: true,
    isPublished: true,
    createdAt: '2026-05-15T10:00:00Z',
    updatedAt: '2026-05-15T10:00:00Z'
  },
  {
    id: 'hof-003',
    photoUrl: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=400&auto=format&fit=crop&q=80',
    fullName: 'Kavita Sahu',
    awardTitle: 'Outstanding Secretary (उत्कृष्ट सचिव)',
    categoryId: 'cat-sec',
    session: '2025-26',
    department: 'Department of Political Science',
    yearSemester: '3rd Year / 6th Semester',
    awardDescription: 'Awarded for impeccable coordination, administrative excellence, and managing communications between various college committees.',
    achievementSummary: 'Kavita streamlined event registrations, managed volunteer rosters for 4 college-wide events, and successfully organized the Devanagari Debate Competition 2026. Her documentation and reporting set a benchmark for future cohorts.',
    associatedEventId: 'evt-102',
    associatedEventName: 'Inter-College Devanagari Debate Competition',
    galleryPhotos: [
      'https://images.unsplash.com/photo-1475721027785-f74eccf877e2?w=800&auto=format&fit=crop&q=80'
    ],
    isFeatured: true,
    isPublished: true,
    createdAt: '2026-05-15T10:00:00Z',
    updatedAt: '2026-05-15T10:00:00Z'
  },
  {
    id: 'hof-004',
    photoUrl: 'https://images.unsplash.com/photo-1539571696357-5a69c17a67c6?w=400&auto=format&fit=crop&q=80',
    fullName: 'Abhinav Shukla',
    awardTitle: 'Best Poet (सर्वश्रेष्ठ कवि)',
    categoryId: 'cat-poet',
    session: '2025-26',
    department: 'Department of Physics',
    yearSemester: '2nd Year / 4th Semester',
    awardDescription: 'Awarded for outstanding literary performances in national and inter-university poetry contests representing ARUNODAY.',
    achievementSummary: 'Abhinav Shukla won first prize at Hindu College, Hansraj College, and Ramjas College kavi sammelans in 2025. His performance at Akhil Bharatiya Kavi Sammelan 2026 received high acclaim from established poets of the country.',
    associatedEventId: 'evt-101',
    associatedEventName: 'Akhil Bharatiya Kavi Sammelan 2026',
    isFeatured: true,
    isPublished: true,
    createdAt: '2026-05-15T10:00:00Z',
    updatedAt: '2026-05-15T10:00:00Z'
  }
];


