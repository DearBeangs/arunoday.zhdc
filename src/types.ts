export type UserRole = 'superadmin' | 'admin' | 'faculty' | 'coordinator' | 'student' | 'visitor';

export interface UserProfile {
  uid: string;
  fullName: string;
  course: string;
  year: string;
  rollNumber: string;
  mobileNumber: string;
  email: string;
  department: string;
  photoURL: string;
  role: UserRole;
  createdAt: string;
  updatedAt: string;
  localPassword?: string;
  bio?: string;
  tagline?: string;
  nickname?: string;
  isPublicProfile?: boolean;
  allowAuditLogs?: boolean;
  emailNotifications?: boolean;
  smsNotifications?: boolean;
  pushNotifications?: boolean;
  connectedGoogle?: boolean;
  connectedGithub?: boolean;
  isLocked?: boolean;
  deactivated?: boolean;
  departments?: string[]; // Faculty Coordinator can be assigned to one or more departments
  
  // Production Auth and Academic fields
  university?: string;
  college?: string;
  semester?: string;
  emailVerified?: boolean;
  profileComplete?: boolean;
  deviceTracking?: {
    id: string;
    device: string;
    location: string;
    lastActive: string;
    isCurrent: boolean;
    type: 'desktop' | 'mobile';
  }[];
  loginHistory?: {
    timestamp: string;
    status: 'Success' | 'Failed';
    ipAddress: string;
    browserDevice: string;
    authType: 'email_password' | 'google' | 'demo';
  }[];
}

export type EventStatus = 'draft' | 'submitted' | 'approved' | 'published' | 'closed' | 'Upcoming' | 'Registration Open' | 'Registration Closed' | 'Ongoing' | 'Completed' | 'Cancelled' | 'archived' | 'rejected';

export interface SocietyEvent {
  id: string;
  title: string;
  titleHindi?: string;
  description: string;
  date: string;
  time: string;
  venue: string;
  registrationDeadline: string; // Keep for compatibility
  posterUrl: string;
  maxParticipants: number;
  registeredCount: number;
  status: EventStatus;
  createdBy: string;
  createdAt: string;
  updatedAt: string;
  category?: string;
  registrationStartDate?: string;
  registrationEndDate?: string;
  registrationFee?: string;
  organizerDetails?: string;
  contactDetails?: string;
  instructions?: string;
  approvalMode?: 'auto' | 'manual';
  participationType?: 'individual' | 'group' | 'both';
  minGroupSize?: number;
  maxGroupSize?: number;
  
  // Enterprise RBAC and SIT specific fields
  facultyCoordinatorId?: string; // Assigned faculty coordinator ID
  facultyCoordinatorName?: string; // Assigned faculty coordinator name
  eventCoordinatorIds?: string[]; // Assigned student coordinators IDs
  eventCoordinatorNames?: string[]; // Assigned student coordinators names
  department?: string; // Department (IT, CS, Electronics, Mechanical, Civil, Hindi)
  academicYear?: string; // e.g. 2025-26
  session?: string; // e.g. 2025-26
  reviewStatus?: 'pending' | 'approved' | 'rejected' | 'changes_requested';
  reviewComment?: string;
  comments?: {
    id: string;
    userId: string;
    userName: string;
    comment: string;
    timestamp: string;
  }[];

  // Configurable Eligibility Criteria
  eligibleUniversities?: string[];
  eligibleColleges?: string[];
  eligibleDepartments?: string[];
  eligibleCourses?: string[];
  eligibleYears?: string[];
  eligibleSemesters?: string[];
}

export type RegistrationStatus = 'registered' | 'present' | 'cancelled' | 'pending' | 'approved' | 'rejected' | 'draft';

export interface GroupMember {
  fullName: string;
  rollNumber: string;
  studentId?: string;
  email: string;
  phone: string;
  department: string;
  semester: string;
  status?: 'Pending' | 'Accepted' | 'Completed';
  inviteToken?: string;
  inviteExpiresAt?: string;
}

export interface EventRegistration {
  id: string; // Pass ID
  userId: string;
  studentName: string;
  rollNumber: string;
  course: string;
  year: string;
  eventId: string;
  eventTitle: string;
  registrationNumber: string;
  qrToken: string;
  status: RegistrationStatus;
  scannedAt?: string;
  scannedBy?: string;
  createdAt: string;
  email?: string;
  phone?: string;
  registrationType?: 'individual' | 'group';
  groupName?: string;
  groupMembers?: GroupMember[];
}

export interface MagazineIssue {
  id: string;
  title: string;
  titleHindi: string;
  issueNumber: string;
  publicationDate: string;
  coverImage: string;
  fileUrl: string;
  format: 'pdf' | 'epub';
  status: 'draft' | 'published';
  downloadCount: number;
  createdAt: string;
}

export interface GalleryItem {
  id: string;
  title: string;
  category: string; // Event Name or Theme
  url: string;
  type: 'photo' | 'video';
  date: string;
}

export interface TeamMember {
  id: string;
  name: string;
  nameHindi?: string;
  position: string;
  positionHindi?: string;
  department: string;
  photoUrl: string;
  bio: string;
  order: number;
  roleCategory: 'faculty' | 'executive';
  session?: string;
  committee?: string;
  email?: string;
  phone?: string;
  linkedinUrl?: string;
  instagramUrl?: string;
  status?: 'Active' | 'Inactive';
  createdAt?: string;
  updatedAt?: string;
}

export interface Notice {
  id: string;
  title: string;
  content: string;
  category: 'announcement' | 'result' | 'notice' | 'RECRUITMENTS';
  isPinned: boolean;
  createdAt: string;
  priority?: 'low' | 'medium' | 'high';
  expiryDate?: string;
  attachmentUrl?: string;
  attachmentName?: string;
  isFeatured?: boolean;
  status?: 'draft' | 'published';
  visibility?: 'public' | 'internal';
  updatedAt?: string;
}

export interface AuditLog {
  id: string;
  action: string;
  details: string;
  userId: string;
  userEmail: string;
  timestamp: string;
}

export interface SimulatedEmail {
  id: string;
  subject: string;
  toEmail: string;
  studentName: string;
  eventName: string;
  eventDate: string;
  eventTime: string;
  venue: string;
  status: string;
  registrationId: string;
  qrToken?: string;
  organizerDetails?: string;
  sentAt: string;
  type: 'received' | 'confirmed' | 'approved';
}

export interface GalleryPhoto {
  id: string;
  url: string;
  caption?: string;
  order: number;
}

export interface GalleryAlbum {
  id: string;
  title: string;
  description?: string;
  eventName?: string;
  coverImage: string;
  date: string;
  category: string;
  status: 'draft' | 'published';
  isFeatured: boolean;
  photos: GalleryPhoto[];
  createdAt: string;
  updatedAt: string;
}

export interface AcademicSession {
  id: string;
  name: string; // e.g., "2025-26", "2026-27"
  isActive: boolean;
  isArchived: boolean;
  createdAt: string;
}

export type CertificateType = 'participation' | 'winner' | 'runner_up' | 'volunteer' | 'coordinator' | 'faculty_appreciation';

export interface Certificate {
  id: string; // Unique ID (e.g. ARU-2025-001)
  participantName: string;
  email: string;
  eventId: string;
  eventName: string;
  session: string;
  type: CertificateType;
  issueDate: string;
  qrCodeData: string; // Verification text or URL
  valid: boolean;
  createdAt: string;
}

export interface Feedback {
  id: string;
  eventId: string;
  eventName: string;
  session: string;
  userId?: string;
  isAnonymous: boolean;
  rating: number; // Star Rating (1-5)
  emojiRating?: string;
  contentQuality: number;
  eventManagement: number;
  venueRating: number;
  coordination: number;
  suggestions?: string;
  comments?: string;
  createdAt: string;
}

export interface EventReport {
  id: string;
  eventId: string;
  eventName: string;
  session: string;
  date: string;
  venue: string;
  objectives: string;
  summary: string;
  totalRegistrations: number;
  totalAttendance: number;
  winnerDetails: string;
  photos: string[];
  budget: string;
  achievements: string;
  challenges: string;
  suggestions: string;
  facultyRemarks?: string;
  adminApproval: 'Draft' | 'Submitted' | 'Approved' | 'Archived';
  submittedBy: string;
  submittedAt: string;
  approvedBy?: string;
  approvedAt?: string;
}

export interface RepoDocument {
  id: string;
  title: string;
  description: string;
  category: 'Rules' | 'Guidelines' | 'Registration Forms' | 'Permission Letters' | 'Event Brochures' | 'Schedules' | 'Circulars' | 'Meeting Minutes';
  session: string;
  fileUrl: string;
  fileName: string;
  fileType: 'pdf' | 'doc' | 'docx' | 'ppt' | 'pptx' | 'xlsx' | 'zip';
  uploadDate: string;
  visibility: 'public' | 'internal';
  version: string;
  uploadedBy: string;
}

export interface HallOfFameEntry {
  id: string;
  photoUrl: string;
  fullName: string;
  awardTitle: string; // Dynamic or from custom categories
  categoryId: string; // The category ID or name
  session: string; // e.g., "2025-26"
  department: string;
  yearSemester?: string; // e.g., "3rd Year / 5th Semester"
  awardDescription: string;
  achievementSummary: string;
  associatedEventId?: string;
  associatedEventName?: string;
  certificateId?: string;
  galleryPhotos?: string[]; // Multiple photos supporting lightbox, zoom, etc.
  isFeatured: boolean;
  isPublished: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface HallOfFameCategory {
  id: string;
  name: string;
  createdAt: string;
}



