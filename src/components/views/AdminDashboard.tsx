import React, { useState } from 'react';
import { 
  Users, Calendar, BookOpen, Download, Plus, Trash2, ShieldAlert, 
  FileSpreadsheet, Eye, Mail, Phone, Linkedin, Instagram, ArrowUp, 
  ArrowDown, Move, Search, Filter, Clock, Edit2, Check, X, Shield,
  Share2, QrCode, Copy, Paperclip, AlertTriangle, Pin, FileText, Image as ImageIcon,
  Award, MessageSquare, FolderOpen, Star, Smile, CheckCircle
} from 'lucide-react';
import { jsPDF } from 'jspdf';
import { SocietyEvent, MagazineIssue, TeamMember, Notice, EventRegistration, EventStatus, RegistrationStatus, GalleryAlbum, GalleryPhoto, AcademicSession, Certificate, RepoDocument, Feedback, EventReport, CertificateType } from '../../types';
import { Button } from '../ui/Button';
import { Card, CardContent } from '../ui/Card';
import { Badge } from '../ui/Badge';
import { Input, Textarea } from '../ui/Input';
import { Modal } from '../ui/Modal';
import { useToast } from '../../lib/ToastProvider';
import { useLanguage } from '../../lib/LanguageProvider';
import { DELHI_UNIVERSITY_COLLEGES, DEPARTMENTS, COURSES, ACADEMIC_YEARS, SEMESTERS_MAP } from '../../data/authData';

export interface AdminDashboardProps {
  events: SocietyEvent[];
  magazines: MagazineIssue[];
  team: TeamMember[];
  notices: Notice[];
  allPasses: EventRegistration[];
  galleryAlbums: GalleryAlbum[];
  onCreateEvent: (e: SocietyEvent) => void;
  onUpdateEvent: (e: SocietyEvent) => void;
  onDeleteEvent: (id: string) => void;
  onCreateNotice: (n: Notice) => void;
  onUpdateNotice: (n: Notice) => void;
  onDeleteNotice: (id: string) => void;
  onSaveTeamMember: (m: TeamMember) => Promise<void>;
  onDeleteTeamMember: (id: string) => Promise<void>;
  onSaveTeamMembersOrder: (teamList: TeamMember[]) => Promise<void>;
  onUpdateRegistrationStatus: (passId: string, status: RegistrationStatus) => Promise<void>;
  onCreateGalleryAlbum: (album: GalleryAlbum) => Promise<void>;
  onUpdateGalleryAlbum: (album: GalleryAlbum) => Promise<void>;
  onDeleteGalleryAlbum: (id: string) => Promise<void>;

  // Enterprise RBAC administrative props
  currentUser?: any;
  allUsers?: any[];
  auditLogs?: any[];
  onLoadAllUsers?: () => Promise<void>;
  onLoadAuditLogs?: () => Promise<void>;
  onAdminUpdateUserProfile?: (userId: string, updates: any) => Promise<void>;

  // Advanced modules props
  academicSessions?: AcademicSession[];
  activeSession?: AcademicSession | null;
  certificates?: Certificate[];
  repoDocuments?: RepoDocument[];
  feedbacks?: Feedback[];
  eventReports?: EventReport[];
  onCreateSession?: (name: string) => Promise<void>;
  onUpdateSession?: (session: AcademicSession) => Promise<void>;
  onDeleteSession?: (id: string) => Promise<void>;
  onGenerateCertificates?: (eventId: string, type: CertificateType, list: { name: string, email: string }[]) => Promise<void>;
  onRevokeCertificate?: (id: string) => Promise<void>;
  onCreateDoc?: (doc: Omit<RepoDocument, 'id' | 'createdAt'>) => Promise<void>;
  onDeleteDoc?: (id: string) => Promise<void>;
  onSubmitFeedback?: (feedback: Omit<Feedback, 'id' | 'createdAt'>) => Promise<void>;
  onSubmitReport?: (report: Omit<EventReport, 'id' | 'createdAt'>) => Promise<void>;
  onUpdateReportStatus?: (id: string, status: 'draft' | 'submitted' | 'approved' | 'rejected', remarks?: string) => Promise<void>;
}

export const AdminDashboard: React.FC<AdminDashboardProps> = ({
  events,
  magazines,
  team,
  notices,
  allPasses,
  galleryAlbums,
  onCreateEvent,
  onUpdateEvent,
  onDeleteEvent,
  onCreateNotice,
  onUpdateNotice,
  onDeleteNotice,
  onSaveTeamMember,
  onDeleteTeamMember,
  onSaveTeamMembersOrder,
  onUpdateRegistrationStatus,
  onCreateGalleryAlbum,
  onUpdateGalleryAlbum,
  onDeleteGalleryAlbum,

  // Enterprise RBAC administrative props
  currentUser,
  allUsers = [],
  auditLogs = [],
  onLoadAllUsers,
  onLoadAuditLogs,
  onAdminUpdateUserProfile,

  // Advanced modules props
  academicSessions = [],
  activeSession = null,
  certificates = [],
  repoDocuments = [],
  feedbacks = [],
  eventReports = [],
  onCreateSession,
  onUpdateSession,
  onDeleteSession,
  onGenerateCertificates,
  onRevokeCertificate,
  onCreateDoc,
  onDeleteDoc,
  onSubmitFeedback,
  onSubmitReport,
  onUpdateReportStatus
}) => {
  const toast = useToast();
  const { language } = useLanguage();

  const handleAdminDownloadCert = (cert: Certificate) => {
    try {
      const doc = new jsPDF({
        orientation: 'landscape',
        unit: 'mm',
        format: 'a4'
      });

      // Decorative border
      doc.setDrawColor(217, 119, 6); // Amber-600
      doc.setLineWidth(1.5);
      doc.rect(10, 10, 277, 190);
      doc.setLineWidth(0.5);
      doc.rect(12, 12, 273, 186);

      // Header
      doc.setTextColor(153, 27, 27); // Dark red / Maroon
      doc.setFont('Helvetica', 'bold');
      doc.setFontSize(26);
      doc.text("ARUNODAY (HINDI SAHITYA SABHA)", 148, 35, { align: 'center' });

      doc.setTextColor(51, 65, 85);
      doc.setFontSize(14);
      doc.setFont('Helvetica', 'normal');
      doc.text("ZAKIR HUSAIN DELHI COLLEGE (UNIVERSITY OF DELHI)", 148, 44, { align: 'center' });

      // Certificate title
      doc.setTextColor(217, 119, 6); // Amber
      doc.setFontSize(22);
      doc.setFont('Helvetica', 'bold');
      const typeText = cert.type === 'winner' ? 'CERTIFICATE OF EXCELLENCE' : 
                       cert.type === 'coordinator' ? 'CERTIFICATE OF APPRECIATION' : 
                       'CERTIFICATE OF PARTICIPATION';
      doc.text(typeText, 148, 65, { align: 'center' });

      // Body text
      doc.setTextColor(15, 23, 42); // slate-900
      doc.setFontSize(14);
      doc.setFont('Helvetica', 'normal');
      doc.text("This is proudly presented to", 148, 85, { align: 'center' });

      doc.setTextColor(153, 27, 27); // Maroon
      doc.setFontSize(24);
      doc.setFont('Helvetica', 'bold');
      doc.text(cert.participantName.toUpperCase(), 148, 100, { align: 'center' });

      doc.setTextColor(15, 23, 42);
      doc.setFontSize(12);
      doc.setFont('Helvetica', 'normal');
      const reasonText = cert.type === 'winner' 
        ? `for securing merit position in the event "${cert.eventName}"`
        : `for outstanding contribution and participation in the event "${cert.eventName}"`;
      doc.text(reasonText, 148, 115, { align: 'center' });

      doc.text(`Academic Session: ${cert.session}`, 148, 125, { align: 'center' });

      // Certificate Id and Validation URL
      doc.setFontSize(10);
      doc.setTextColor(100, 116, 139);
      doc.text(`Certificate ID: ${cert.id}`, 20, 160);
      
      const verificationUrl = `${window.location.origin}/verify-certificate?id=${cert.id}`;
      doc.text("Scan QR Code or visit URL below to verify authenticity:", 20, 166);
      doc.setTextColor(37, 99, 235); // Blue
      doc.text(verificationUrl, 20, 172);

      // Signatures
      doc.setTextColor(15, 23, 42);
      doc.text("_______________________", 220, 160, { align: 'center' });
      doc.text("Dr. Lalit Kumar", 220, 166, { align: 'center' });
      doc.setFontSize(8);
      doc.setTextColor(100, 116, 139);
      doc.text("Convener, Arunoday Sabha", 220, 171, { align: 'center' });

      doc.save(`Certificate-${cert.participantName.replace(/\s+/g, '_')}.pdf`);
      toast.show('प्रमाण पत्र सफलतापूर्वक डाउनलोड किया गया!', 'success');
    } catch (err) {
      console.error(err);
      toast.show('डाउनलोड विफल', 'error');
    }
  };

  const handleExportPDFReport = (report: EventReport) => {
    try {
      const doc = new jsPDF({
        orientation: 'portrait',
        unit: 'mm',
        format: 'a4'
      });

      // Frame border
      doc.setDrawColor(100, 116, 139);
      doc.setLineWidth(0.5);
      doc.rect(10, 10, 190, 277);

      // Header
      doc.setTextColor(153, 27, 27); // Maroon
      doc.setFont('Helvetica', 'bold');
      doc.setFontSize(20);
      doc.text("ARUNODAY (HINDI SAHITYA SABHA)", 105, 25, { align: 'center' });

      doc.setTextColor(71, 85, 105);
      doc.setFontSize(11);
      doc.setFont('Helvetica', 'normal');
      doc.text("ZAKIR HUSAIN DELHI COLLEGE (UNIVERSITY OF DELHI)", 105, 31, { align: 'center' });

      doc.setDrawColor(226, 232, 240);
      doc.line(20, 36, 190, 36);

      // Report Title
      doc.setTextColor(15, 23, 42);
      doc.setFontSize(16);
      doc.setFont('Helvetica', 'bold');
      doc.text("OFFICIAL EVENT COMPLETION REPORT", 105, 48, { align: 'center' });

      // Session and status
      doc.setFontSize(10);
      doc.setTextColor(100, 116, 139);
      doc.text(`Academic Session: ${report.session}`, 20, 58);
      doc.text(`Report Status: ${report.adminApproval.toUpperCase()}`, 130, 58);
      doc.text(`Date of Report: ${report.submittedAt ? new Date(report.submittedAt).toLocaleDateString() : 'N/A'}`, 20, 64);

      doc.line(20, 68, 190, 68);

      // Event Details
      doc.setTextColor(153, 27, 27);
      doc.setFontSize(12);
      doc.setFont('Helvetica', 'bold');
      doc.text("1. GENERAL EVENT DETAILS", 20, 78);

      doc.setTextColor(15, 23, 42);
      doc.setFont('Helvetica', 'normal');
      doc.setFontSize(10);
      doc.text(`Event Title: ${report.eventName}`, 25, 86);
      doc.text(`Total Registered Students: ${report.totalRegistrations}`, 25, 92);
      doc.text(`Total Attended Students: ${report.totalAttendance}`, 25, 98);
      const attendanceRate = report.totalRegistrations > 0 
        ? ((report.totalAttendance / report.totalRegistrations) * 100).toFixed(1) 
        : '0';
      doc.text(`Attendance Rate: ${attendanceRate}%`, 25, 104);

      // Financial details
      doc.setTextColor(153, 27, 27);
      doc.setFont('Helvetica', 'bold');
      doc.text("2. FINANCIAL STATEMENTS & UTILIZATION", 20, 116);

      doc.setTextColor(15, 23, 42);
      doc.setFont('Helvetica', 'normal');
      doc.text(`Budget Details: ${report.budget || 'N/A'}`, 25, 124);

      // Highlights
      doc.setTextColor(153, 27, 27);
      doc.setFont('Helvetica', 'bold');
      doc.text("3. KEY HIGHLIGHTS & SUMMARY", 20, 148);

      doc.setTextColor(15, 23, 42);
      doc.setFont('Helvetica', 'normal');
      const highlightsLines = doc.splitTextToSize(report.summary || 'No summary provided.', 160);
      doc.text(highlightsLines, 25, 156);

      // Winners List
      const winnersY = 156 + (highlightsLines.length * 5) + 8;
      doc.setTextColor(153, 27, 27);
      doc.setFont('Helvetica', 'bold');
      doc.text("4. RECOGNIZED WINNERS & AWARDS", 20, winnersY);

      doc.setTextColor(15, 23, 42);
      doc.setFont('Helvetica', 'normal');
      const winnersLines = doc.splitTextToSize(report.winnerDetails || 'No winners recorded.', 160);
      doc.text(winnersLines, 25, winnersY + 8);

      // Reviewer remarks if approved
      if (report.facultyRemarks) {
        const remarksY = winnersY + 8 + (winnersLines.length * 5) + 8;
        doc.setTextColor(153, 27, 27);
        doc.setFont('Helvetica', 'bold');
        doc.text("5. REVIEW & ADMINISTRATIVE APPROVAL", 20, remarksY);

        doc.setTextColor(15, 23, 42);
        doc.setFont('Helvetica', 'normal');
        doc.text(`Remarks: "${report.facultyRemarks}"`, 25, remarksY + 8);
      }

      // Signatures
      const footerY = 250;
      doc.setFontSize(9);
      doc.text("Prepared by:", 25, footerY);
      doc.text("_______________________", 25, footerY + 12);
      doc.text("Event Coordinator", 25, footerY + 17);

      doc.text("Approved by:", 130, footerY);
      doc.text("_______________________", 130, footerY + 12);
      doc.text("Dr. Lalit Kumar (Convener)", 130, footerY + 17);

      doc.save(`Event-Report-${report.eventName.replace(/\s+/g, '_')}.pdf`);
      toast.show('प्रशासनिक रिपोर्ट सफलतापूर्वक डाउनलोड की गई!', 'success');
    } catch (err) {
      console.error(err);
      toast.show('रिपोर्ट डाउनलोड करने में विफल', 'error');
    }
  };
  
  const [adminSubTab, setAdminSubTab] = useState<'overview' | 'events' | 'users' | 'attendance' | 'notices' | 'team' | 'gallery'>('overview');

  // Enterprise RBAC: User management state
  const [userSearch, setUserSearch] = useState('');
  const [userRoleFilter, setUserRoleFilter] = useState('All');
  const [selectedUserForEdit, setSelectedUserForEdit] = useState<any | null>(null);
  const [isUserEditOpen, setIsUserEditOpen] = useState(false);
  const [editUserRole, setEditUserRole] = useState<'student' | 'coordinator' | 'faculty' | 'admin' | 'superadmin'>('student');
  const [editUserDept, setEditUserDept] = useState('');
  const [editUserDepts, setEditUserDepts] = useState<string[]>([]);
  const [editUserIsLocked, setEditUserIsLocked] = useState(false);
  const [editUserDeactivated, setEditUserDeactivated] = useState(false);

  // Enterprise RBAC: Multi-level event approval workflow state
  const [reviewingEvent, setReviewingEvent] = useState<SocietyEvent | null>(null);
  const [isReviewModalOpen, setIsReviewModalOpen] = useState(false);
  const [reviewComment, setReviewComment] = useState('');
  const [reviewDecision, setReviewDecision] = useState<'approved' | 'rejected'>('approved');

  // Load user directory and audit stream automatically
  React.useEffect(() => {
    if (onLoadAllUsers && (currentUser?.role === 'admin' || currentUser?.role === 'superadmin')) {
      onLoadAllUsers();
    }
    if (onLoadAuditLogs && currentUser?.role === 'superadmin') {
      onLoadAuditLogs();
    }
  }, [adminSubTab, onLoadAllUsers, onLoadAuditLogs, currentUser]);

  // Enterprise RBAC Helper: Get scoped events based on hierarchy and ownership
  const getFilteredEvents = () => {
    const role = currentUser?.role || 'student';
    if (role === 'superadmin' || role === 'admin') {
      return events;
    }
    if (role === 'faculty') {
      // Show events belonging to their assigned departments
      const assignedDepts = currentUser?.departments || (currentUser?.department ? [currentUser.department] : []);
      return events.filter(evt => !evt.department || assignedDepts.includes(evt.department));
    }
    if (role === 'coordinator') {
      // Only show events where they are assigned as event coordinator
      return events.filter(evt => 
        evt.createdBy === currentUser?.uid || 
        evt.eventCoordinatorIds?.includes(currentUser?.uid || '')
      );
    }
    return [];
  };

  // Enterprise RBAC Helper: Generate customized tab hierarchy dynamically
  const getSubTabs = () => {
    const role = currentUser?.role || 'student';
    const tabs = [];
    tabs.push({ id: 'overview', label: 'सांख्यिकी अवलोकन (Metrics Overview)' });
    tabs.push({ id: 'events', label: `कार्यक्रम प्रबंधन (${getFilteredEvents().length})` });

    if (role === 'superadmin') {
      tabs.push({ id: 'sessions', label: `सत्र प्रबंधन (${academicSessions?.length || 0})` });
    }

    if (role === 'superadmin' || role === 'admin' || role === 'faculty') {
      tabs.push({ id: 'certificates', label: `प्रमाण पत्र प्रबंधन (${certificates?.length || 0})` });
    }

    tabs.push({ id: 'documents', label: `दस्तावेज़ रिपोजिटरी (${repoDocuments?.length || 0})` });
    tabs.push({ id: 'feedbacks', label: `प्रतिक्रिया विश्लेषण (${feedbacks?.length || 0})` });
    tabs.push({ id: 'reports', label: `कार्यक्रम रिपोर्ट (${eventReports?.length || 0})` });

    if (role === 'superadmin' || role === 'admin') {
      tabs.push({ id: 'team', label: `टीम प्रबंधन (${team.length})` });
      tabs.push({ id: 'users', label: `उपयोगकर्ता नियंत्रण (${allUsers?.length || 0})` });
      tabs.push({ id: 'attendance', label: 'उपस्थिति रिपोर्ट एवं निर्यात (Attendance CSV)' });
      tabs.push({ id: 'notices', label: `सूचना बोर्ड (${notices.length})` });
      tabs.push({ id: 'gallery', label: `चित्र दीर्घा प्रबंधन (${galleryAlbums ? galleryAlbums.length : 0})` });
    } else if (role === 'faculty') {
      tabs.push({ id: 'attendance', label: 'उपस्थिति रिपोर्ट एवं निर्यात (Attendance CSV)' });
      tabs.push({ id: 'notices', label: `सूचना बोर्ड (${notices.length})` });
    } else if (role === 'coordinator') {
      tabs.push({ id: 'attendance', label: 'उपस्थिति रिपोर्ट एवं निर्यात (Attendance CSV)' });
    }
    return tabs;
  };

  // Enterprise RBAC: Submit event approval review comments
  const handleReviewSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!reviewingEvent) return;

    try {
      const isApproved = reviewDecision === 'approved';
      const updatedEvent: SocietyEvent = {
        ...reviewingEvent,
        reviewStatus: reviewDecision,
        reviewComment: reviewComment || undefined,
        status: isApproved ? 'published' : 'draft', // Transited state
        updatedAt: new Date().toISOString()
      };

      await onUpdateEvent(updatedEvent);
      toast.success(isApproved 
        ? 'स्वीकृत और प्रकाशित किया गया (Event Approved & Published Successfully)!' 
        : 'कार्यक्रम अस्वीकृत किया गया (Event Rejected / Needs Correction).'
      );
      setIsReviewModalOpen(false);
      setReviewingEvent(null);
      setReviewComment('');
    } catch (err) {
      console.error(err);
      toast.error('अनुमोदन करने में विफल (Failed to complete review).');
    }
  };

  // Enterprise RBAC: Open user details assignment modal
  const openEditUserModal = (user: any) => {
    setSelectedUserForEdit(user);
    setEditUserRole(user.role || 'student');
    setEditUserDept(user.department || '');
    setEditUserDepts(user.departments || (user.department ? [user.department] : []));
    setEditUserIsLocked(!!user.isLocked);
    setEditUserDeactivated(!!user.deactivated);
    setIsUserEditOpen(true);
  };

  // Enterprise RBAC: Update user roles/status/departments
  const handleUserEditSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedUserForEdit || !onAdminUpdateUserProfile) return;

    try {
      const updates = {
        role: editUserRole,
        department: editUserDept,
        departments: editUserDepts,
        isLocked: editUserIsLocked,
        deactivated: editUserDeactivated
      };
      await onAdminUpdateUserProfile(selectedUserForEdit.uid || selectedUserForEdit.id, updates);
      setIsUserEditOpen(false);
      setSelectedUserForEdit(null);
    } catch (err) {
      console.error(err);
      toast.error('अपडेट करने में विफल (Update Failed).');
    }
  };

  // Modal states
  const [isNewEventOpen, setIsNewEventOpen] = useState(false);
  const [isNewNoticeOpen, setIsNewNoticeOpen] = useState(false);
  const [isTeamModalOpen, setIsTeamModalOpen] = useState(false);

  // Advanced modules local states
  const [newSessionName, setNewSessionName] = useState('');
  const [editingSession, setEditingSession] = useState<AcademicSession | null>(null);

  const [certSearch, setCertSearch] = useState('');
  const [certTypeFilter, setCertTypeFilter] = useState('All');
  const [isGenCertOpen, setIsGenCertOpen] = useState(false);
  const [certEventId, setCertEventId] = useState('');
  const [certType, setCertType] = useState<CertificateType>('participation');
  const [certInputList, setCertInputList] = useState('');

  const [docSearch, setDocSearch] = useState('');
  const [docCatFilter, setDocCatFilter] = useState('All');
  const [isNewDocOpen, setIsNewDocOpen] = useState(false);
  const [docTitle, setDocTitle] = useState('');
  const [docCategory, setDocCategory] = useState('Syllabus');
  const [docDescription, setDocDescription] = useState('');
  const [docFileUrl, setDocFileUrl] = useState('');
  const [docFileName, setDocFileName] = useState('');

  const [isNewReportOpen, setIsNewReportOpen] = useState(false);
  const [selectedReportEventId, setSelectedReportEventId] = useState('');
  const [reportRegisteredCount, setReportRegisteredCount] = useState('');
  const [reportAttendedCount, setReportAttendedCount] = useState('');
  const [reportHighlights, setReportHighlights] = useState('');
  const [reportWinners, setReportWinners] = useState('');
  const [reportBudgetApproved, setReportBudgetApproved] = useState('');
  const [reportBudgetSpent, setReportBudgetSpent] = useState('');
  const [reportPhotos, setReportPhotos] = useState<string[]>([]);
  const [isReportReviewOpen, setIsReportReviewOpen] = useState(false);
  const [selectedReportForReview, setSelectedReportForReview] = useState<EventReport | null>(null);
  const [reportReviewStatus, setReportReviewStatus] = useState<'approved' | 'rejected'>('approved');
  const [reportReviewRemarks, setReportReviewRemarks] = useState('');

  // New Event Form State
  const [evtTitle, setEvtTitle] = useState('');
  const [evtHindi, setEvtHindi] = useState('');
  const [evtDesc, setEvtDesc] = useState('');
  const [evtDate, setEvtDate] = useState('2026-08-15');
  const [evtTime, setEvtTime] = useState('11:00 AM');
  const [evtVenue, setEvtVenue] = useState('Mirza Ghalib Auditorium');
  const [evtMax, setEvtMax] = useState('100');
  const [evtPoster, setEvtPoster] = useState('https://images.unsplash.com/photo-1514525253161-7a46d19cd819?w=800&auto=format&fit=crop&q=80');

  // Extended Event Edit State
  const [editingEvent, setEditingEvent] = useState<SocietyEvent | null>(null);
  const [evtCategory, setEvtCategory] = useState('Competition');
  const [evtRegistrationStartDate, setEvtRegistrationStartDate] = useState('2026-07-01');
  const [evtRegistrationEndDate, setEvtRegistrationEndDate] = useState('2026-08-14');
  const [evtRegistrationEndTime, setEvtRegistrationEndTime] = useState('23:59');
  const [evtRegistrationFee, setEvtRegistrationFee] = useState('Free');
  const [evtOrganizerDetails, setEvtOrganizerDetails] = useState('Arunoday Hindi Sahitya Sabha');
  const [evtContactDetails, setEvtContactDetails] = useState('');
  const [evtInstructions, setEvtInstructions] = useState('');
  const [evtStatus, setEvtStatus] = useState<EventStatus>('published');
  const [evtApprovalMode, setEvtApprovalMode] = useState<'auto' | 'manual'>('auto');
  const [evtParticipationType, setEvtParticipationType] = useState<'individual' | 'group' | 'both'>('individual');
  const [evtMinGroupSize, setEvtMinGroupSize] = useState('2');
  const [evtMaxGroupSize, setEvtMaxGroupSize] = useState('5');

  // Event Eligibility States
  const [evtEligibleUniversities, setEvtEligibleUniversities] = useState<string[]>(['Delhi University']);
  const [evtEligibleColleges, setEvtEligibleColleges] = useState<string[]>([]);
  const [evtEligibleDepartments, setEvtEligibleDepartments] = useState<string[]>([]);
  const [evtEligibleCourses, setEvtEligibleCourses] = useState<string[]>([]);
  const [evtEligibleYears, setEvtEligibleYears] = useState<string[]>([]);
  const [evtEligibleSemesters, setEvtEligibleSemesters] = useState<string[]>([]);

  // Extra helper states for Registrations list, Share, etc.
  const [selectedEventRegs, setSelectedEventRegs] = useState<SocietyEvent | null>(null);
  const [sharingEvent, setSharingEvent] = useState<SocietyEvent | null>(null);
  const [previewEvent, setPreviewEvent] = useState<SocietyEvent | null>(null);

  // New Notice Form State
  const [notTitle, setNotTitle] = useState('');
  const [notContent, setNotContent] = useState('');
  const [notCat, setNotCat] = useState<'announcement' | 'notice' | 'result' | 'RECRUITMENTS'>('announcement');
  const [notPinned, setNotPinned] = useState(false);
  const [editingNotice, setEditingNotice] = useState<Notice | null>(null);
  const [notPriority, setNotPriority] = useState<'low' | 'medium' | 'high'>('medium');
  const [notExpiryDate, setNotExpiryDate] = useState('');
  const [notAttachmentUrl, setNotAttachmentUrl] = useState('');
  const [notAttachmentName, setNotAttachmentName] = useState('');

  // Gallery Management States
  const [isNewAlbumOpen, setIsNewAlbumOpen] = useState(false);
  const [isPhotoManagerOpen, setIsPhotoManagerOpen] = useState(false);
  const [selectedAlbumForPhotos, setSelectedAlbumForPhotos] = useState<GalleryAlbum | null>(null);
  const [editingAlbum, setEditingAlbum] = useState<GalleryAlbum | null>(null);
  const [editingPhotos, setEditingPhotos] = useState<GalleryPhoto[]>([]);

  // Image compressor helper function using Canvas API
  const compressImage = (file: File): Promise<string> => {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.readAsDataURL(file);
      reader.onload = (event) => {
        const img = new Image();
        img.src = event.target?.result as string;
        img.onload = () => {
          const canvas = document.createElement('canvas');
          const MAX_WIDTH = 1000;
          const MAX_HEIGHT = 1000;
          let width = img.width;
          let height = img.height;

          if (width > height) {
            if (width > MAX_WIDTH) {
              height *= MAX_WIDTH / width;
              width = MAX_WIDTH;
            }
          } else {
            if (height > MAX_HEIGHT) {
              width *= MAX_HEIGHT / height;
              height = MAX_HEIGHT;
            }
          }

          canvas.width = width;
          canvas.height = height;
          const ctx = canvas.getContext('2d');
          ctx?.drawImage(img, 0, 0, width, height);
          const compressed = canvas.toDataURL('image/jpeg', 0.75);
          resolve(compressed);
        };
        img.onerror = (err) => reject(err);
      };
      reader.onerror = (err) => reject(err);
    });
  };

  // Album Form States
  const [albumTitle, setAlbumTitle] = useState('');
  const [albumDesc, setAlbumDesc] = useState('');
  const [albumEventName, setAlbumEventName] = useState('');
  const [albumCoverImage, setAlbumCoverImage] = useState('');
  const [albumDate, setAlbumDate] = useState('2026-07-02');
  const [albumCategory, setAlbumCategory] = useState('Sahitya Utsav');
  const [albumStatus, setAlbumStatus] = useState<'draft' | 'published'>('published');
  const [albumIsFeatured, setAlbumIsFeatured] = useState(false);

  // Open Album Modals
  const openNewAlbumModal = () => {
    setEditingAlbum(null);
    setAlbumTitle('');
    setAlbumDesc('');
    setAlbumEventName('');
    setAlbumCoverImage('https://images.unsplash.com/photo-1511578314322-379afb476865?w=800&auto=format&fit=crop&q=80');
    setAlbumDate(new Date().toISOString().split('T')[0]);
    setAlbumCategory('Sahitya Utsav');
    setAlbumStatus('published');
    setAlbumIsFeatured(false);
    setIsNewAlbumOpen(true);
  };

  const openEditAlbumModal = (album: GalleryAlbum) => {
    setEditingAlbum(album);
    setAlbumTitle(album.title);
    setAlbumDesc(album.description || '');
    setAlbumEventName(album.eventName || '');
    setAlbumCoverImage(album.coverImage);
    setAlbumDate(album.date);
    setAlbumCategory(album.category);
    setAlbumStatus(album.status);
    setAlbumIsFeatured(album.isFeatured);
    setIsNewAlbumOpen(true);
  };

  const handleAlbumSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!albumTitle || !albumCategory || !albumDate) {
      toast.show('कृपया सभी आवश्यक फ़ील्ड भरें (Please fill all required fields)', 'warning');
      return;
    }

    const albumId = editingAlbum ? editingAlbum.id : `album-${Date.now()}`;
    const newAlbum: GalleryAlbum = {
      id: albumId,
      title: albumTitle,
      description: albumDesc || undefined,
      eventName: albumEventName || undefined,
      coverImage: albumCoverImage || 'https://images.unsplash.com/photo-1511578314322-379afb476865?w=800&auto=format&fit=crop&q=80',
      date: albumDate,
      category: albumCategory,
      status: albumStatus,
      isFeatured: albumIsFeatured,
      photos: editingAlbum ? editingAlbum.photos || [] : [],
      createdAt: editingAlbum ? editingAlbum.createdAt : new Date().toISOString(),
      updatedAt: new Date().toISOString()
    };

    try {
      if (editingAlbum) {
        await onUpdateGalleryAlbum(newAlbum);
        toast.show('एल्बम सफलतापूर्वक अपडेट किया गया (Album updated successfully)!', 'success');
      } else {
        await onCreateGalleryAlbum(newAlbum);
        toast.show('नया एल्बम सफलतापूर्वक बनाया गया (Album created successfully)!', 'success');
      }
      setIsNewAlbumOpen(false);
    } catch (err) {
      toast.show('त्रुटि: एल्बम सहेजने में विफल (Failed to save album)', 'error');
    }
  };
  const [notFeatured, setNotFeatured] = useState(false);
  const [notStatus, setNotStatus] = useState<'draft' | 'published'>('published');
  const [notVisibility, setNotVisibility] = useState<'public' | 'internal'>('public');
  const [notDate, setNotDate] = useState('');

  // Search & Filter state for Notices
  const [noticeSearch, setNoticeSearch] = useState('');
  const [noticeFilterCategory, setNoticeFilterCategory] = useState<string>('all');
  const [noticeFilterStatus, setNoticeFilterStatus] = useState<string>('all');
  const [noticeFilterPriority, setNoticeFilterPriority] = useState<string>('all');
  const [noticeSortBy, setNoticeSortBy] = useState<'latest' | 'oldest'>('latest');

  // Deletion confirmation and preview states
  const [noticeToDeleteId, setNoticeToDeleteId] = useState<string | null>(null);
  const [eventToDeleteId, setEventToDeleteId] = useState<string | null>(null);
  const [viewingNotice, setViewingNotice] = useState<Notice | null>(null);

  // Team Member Form State
  const [editingMemberId, setEditingMemberId] = useState<string | null>(null);
  const [memberName, setMemberName] = useState('');
  const [memberPosition, setMemberPosition] = useState('');
  const [memberDepartment, setMemberDepartment] = useState('Department of Hindi');
  const [memberPhotoUrl, setMemberPhotoUrl] = useState('');
  const [memberBio, setMemberBio] = useState('');
  const [memberSession, setMemberSession] = useState('2025-26');
  const [memberCommittee, setMemberCommittee] = useState('Executive Committee');
  const [memberEmail, setMemberEmail] = useState('');
  const [memberPhone, setMemberPhone] = useState('');
  const [memberLinkedinUrl, setMemberLinkedinUrl] = useState('');
  const [memberInstagramUrl, setMemberInstagramUrl] = useState('');
  const [memberStatus, setMemberStatus] = useState<'Active' | 'Inactive'>('Active');

  // Team search, filter & sort state
  const [teamSearch, setTeamSearch] = useState('');
  const [teamFilterCommittee, setTeamFilterCommittee] = useState('All');
  const [teamFilterSession, setTeamFilterSession] = useState('All');
  const [teamFilterStatus, setTeamFilterStatus] = useState('All');
  const [teamSortBy, setTeamSortBy] = useState<'order' | 'name' | 'recently_added'>('order');

  // Drag and Drop state
  const [draggedIndex, setDraggedIndex] = useState<number | null>(null);
  const [viewingMember, setViewingMember] = useState<TeamMember | null>(null);

  // Metrics calculation
  const totalRegistrations = allPasses.length || 213;
  const presentCount = allPasses.filter(p => p.status === 'present').length || 180;
  const attendancePercentage = totalRegistrations > 0 ? Math.round((presentCount / totalRegistrations) * 100) : 85;
  const totalDownloads = magazines.reduce((acc, m) => acc + m.downloadCount, 0) || 1200;

  const getShareUrl = (eventId: string) => {
    return `${window.location.origin}${window.location.pathname}?tab=events&eventId=${eventId}`;
  };

  const handleCopyLink = (evtId: string) => {
    const url = getShareUrl(evtId);
    navigator.clipboard.writeText(url);
    toast.success('पंजीकरण लिंक कॉपी किया गया (Link Copied Successfully)');
  };

  const handleDownloadQR = async (evt: SocietyEvent) => {
    const url = `https://api.qrserver.com/v1/create-qr-code/?size=300x300&data=${encodeURIComponent(getShareUrl(evt.id))}`;
    try {
      const response = await fetch(url);
      const blob = await response.blob();
      const blobUrl = URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = blobUrl;
      link.download = `${evt.title.replace(/\s+/g, '_')}_QR.png`;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      URL.revokeObjectURL(blobUrl);
      toast.success('QR कोड सफलतापूर्वक डाउनलोड किया गया! (QR Code Downloaded Successfully)');
    } catch (err) {
      window.open(url, '_blank');
      toast.success('QR कोड नई विंडो में खोला गया! (QR Code Opened in New Tab)');
    }
  };

  const openNewEventModal = () => {
    setEditingEvent(null);
    setEvtTitle('');
    setEvtHindi('');
    setEvtDesc('');
    setEvtDate('2026-08-15');
    setEvtTime('11:00 AM');
    setEvtVenue('Mirza Ghalib Auditorium');
    setEvtMax('100');
    setEvtPoster('https://images.unsplash.com/photo-1514525253161-7a46d19cd819?w=800&auto=format&fit=crop&q=80');
    setEvtCategory('Competition');
    setEvtRegistrationStartDate(new Date().toISOString().split('T')[0]);
    setEvtRegistrationEndDate('2026-08-14');
    setEvtRegistrationEndTime('23:59');
    setEvtRegistrationFee('Free');
    setEvtOrganizerDetails('Arunoday Hindi Sahitya Sabha');
    setEvtContactDetails('');
    setEvtInstructions('');
    setEvtStatus('published');
    setEvtApprovalMode('auto');
    setEvtParticipationType('individual');
    setEvtMinGroupSize('2');
    setEvtMaxGroupSize('5');
    // Reset Eligibility
    setEvtEligibleUniversities(['Delhi University']);
    setEvtEligibleColleges([]);
    setEvtEligibleDepartments([]);
    setEvtEligibleCourses([]);
    setEvtEligibleYears([]);
    setEvtEligibleSemesters([]);
    setIsNewEventOpen(true);
  };

  const openEditEventModal = (event: SocietyEvent) => {
    setEditingEvent(event);
    setEvtTitle(event.title);
    setEvtHindi(event.titleHindi || '');
    setEvtDesc(event.description);
    setEvtDate(event.date);
    setEvtTime(event.time);
    setEvtVenue(event.venue);
    setEvtMax(event.maxParticipants.toString());
    setEvtPoster(event.posterUrl);
    setEvtCategory(event.category || 'Competition');
    setEvtRegistrationStartDate(event.registrationStartDate || event.createdAt?.slice(0, 10) || new Date().toISOString().split('T')[0]);
    
    const deadline = event.registrationEndDate || event.registrationDeadline || event.date;
    if (deadline.includes('T')) {
      const parts = deadline.split('T');
      setEvtRegistrationEndDate(parts[0]);
      setEvtRegistrationEndTime(parts[1].slice(0, 5));
    } else {
      setEvtRegistrationEndDate(deadline);
      setEvtRegistrationEndTime('23:59');
    }
    
    setEvtRegistrationFee(event.registrationFee || 'Free');
    setEvtOrganizerDetails(event.organizerDetails || 'Arunoday Hindi Sahitya Sabha');
    setEvtContactDetails(event.contactDetails || '');
    setEvtInstructions(event.instructions || '');
    setEvtStatus(event.status || 'published');
    setEvtApprovalMode(event.approvalMode || 'auto');
    setEvtParticipationType(event.participationType || 'individual');
    setEvtMinGroupSize((event.minGroupSize || 2).toString());
    setEvtMaxGroupSize((event.maxGroupSize || 5).toString());
    // Load Eligibility
    setEvtEligibleUniversities(event.eligibleUniversities || ['Delhi University']);
    setEvtEligibleColleges(event.eligibleColleges || []);
    setEvtEligibleDepartments(event.eligibleDepartments || []);
    setEvtEligibleCourses(event.eligibleCourses || []);
    setEvtEligibleYears(event.eligibleYears || []);
    setEvtEligibleSemesters(event.eligibleSemesters || []);
    setIsNewEventOpen(true);
  };

  const handleCreateEvtSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!evtTitle || !evtDesc) return;

    const deadlineCombined = `${evtRegistrationEndDate}T${evtRegistrationEndTime || '23:59'}`;

    if (editingEvent) {
      const updatedE: SocietyEvent = {
        ...editingEvent,
        title: evtTitle,
        titleHindi: evtHindi || undefined,
        description: evtDesc,
        date: evtDate,
        time: evtTime,
        venue: evtVenue,
        registrationDeadline: evtRegistrationEndDate, // For compatibility
        posterUrl: evtPoster,
        maxParticipants: parseInt(evtMax) || 100,
        status: evtStatus,
        category: evtCategory,
        registrationStartDate: evtRegistrationStartDate,
        registrationEndDate: deadlineCombined,
        registrationFee: evtRegistrationFee,
        organizerDetails: evtOrganizerDetails,
        contactDetails: evtContactDetails,
        instructions: evtInstructions,
        approvalMode: evtApprovalMode,
        participationType: evtParticipationType,
        minGroupSize: evtParticipationType !== 'individual' ? parseInt(evtMinGroupSize) || 2 : undefined,
        maxGroupSize: evtParticipationType !== 'individual' ? parseInt(evtMaxGroupSize) || 5 : undefined,
        eligibleUniversities: evtEligibleUniversities,
        eligibleColleges: evtEligibleColleges,
        eligibleDepartments: evtEligibleDepartments,
        eligibleCourses: evtEligibleCourses,
        eligibleYears: evtEligibleYears,
        eligibleSemesters: evtEligibleSemesters,
        updatedAt: new Date().toISOString()
      };

      onUpdateEvent(updatedE);
      toast.success('कार्यक्रम विवरण सफलतापूर्वक अद्यतित किए गए (Event Updated Successfully)');
    } else {
      const newE: SocietyEvent = {
        id: `evt-${Date.now()}`,
        title: evtTitle,
        titleHindi: evtHindi || undefined,
        description: evtDesc,
        date: evtDate,
        time: evtTime,
        venue: evtVenue,
        registrationDeadline: evtRegistrationEndDate,
        posterUrl: evtPoster,
        maxParticipants: parseInt(evtMax) || 100,
        registeredCount: 0,
        status: evtStatus,
        createdBy: 'admin-owner',
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
        category: evtCategory,
        registrationStartDate: evtRegistrationStartDate,
        registrationEndDate: deadlineCombined,
        registrationFee: evtRegistrationFee,
        organizerDetails: evtOrganizerDetails,
        contactDetails: evtContactDetails,
        instructions: evtInstructions,
        approvalMode: evtApprovalMode,
        participationType: evtParticipationType,
        minGroupSize: evtParticipationType !== 'individual' ? parseInt(evtMinGroupSize) || 2 : undefined,
        maxGroupSize: evtParticipationType !== 'individual' ? parseInt(evtMaxGroupSize) || 5 : undefined,
        eligibleUniversities: evtEligibleUniversities,
        eligibleColleges: evtEligibleColleges,
        eligibleDepartments: evtEligibleDepartments,
        eligibleCourses: evtEligibleCourses,
        eligibleYears: evtEligibleYears,
        eligibleSemesters: evtEligibleSemesters
      };

      onCreateEvent(newE);
      toast.success('कार्यक्रम सफलतापूर्वक प्रकाशित किया गया (Event Published Successfully)');
    }

    setIsNewEventOpen(false);
    setEditingEvent(null);
  };

  const resetNoticeForm = () => {
    setEditingNotice(null);
    setNotTitle('');
    setNotContent('');
    setNotCat('announcement');
    setNotPinned(false);
    setNotPriority('medium');
    setNotExpiryDate('');
    setNotAttachmentUrl('');
    setNotAttachmentName('');
    setNotFeatured(false);
    setNotStatus('published');
    setNotVisibility('public');
    setNotDate(new Date().toISOString().split('T')[0]);
  };

  const handleCreateNoticeSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!notTitle || !notContent) {
      toast.error(
        language === 'hi' 
          ? 'कृपया शीर्षक और सामग्री भरें।' 
          : 'Please fill out both Title and Content.'
      );
      return;
    }

    const finalDate = notDate ? new Date(notDate).toISOString() : new Date().toISOString();

    const noticeData: Notice = {
      id: editingNotice ? editingNotice.id : `not-${Date.now()}`,
      title: notTitle,
      content: notContent,
      category: notCat as any,
      isPinned: notPinned,
      createdAt: editingNotice ? editingNotice.createdAt : finalDate,
      priority: notPriority,
      expiryDate: notExpiryDate || undefined,
      attachmentUrl: notAttachmentUrl || undefined,
      attachmentName: notAttachmentName || undefined,
      isFeatured: notFeatured,
      status: notStatus,
      visibility: notVisibility,
      updatedAt: new Date().toISOString()
    };

    if (editingNotice) {
      onUpdateNotice(noticeData);
      toast.success(
        language === 'hi'
          ? 'सूचना सफलतापूर्वक अद्यतित की गई।'
          : 'Notice successfully updated.'
      );
    } else {
      onCreateNotice(noticeData);
      toast.success(
        language === 'hi'
          ? 'सूचना सफलतापूर्वक प्रकाशित की गई।'
          : 'Notice successfully published.'
      );
    }

    setIsNewNoticeOpen(false);
    resetNoticeForm();
  };

  const openEditNoticeModal = (notice: Notice) => {
    setEditingNotice(notice);
    setNotTitle(notice.title);
    setNotContent(notice.content);
    setNotCat(notice.category as any);
    setNotPinned(notice.isPinned);
    setNotPriority(notice.priority || 'medium');
    setNotExpiryDate(notice.expiryDate || '');
    setNotAttachmentUrl(notice.attachmentUrl || '');
    setNotAttachmentName(notice.attachmentName || '');
    setNotFeatured(notice.isFeatured || false);
    setNotStatus(notice.status || 'published');
    setNotVisibility(notice.visibility || 'public');
    setNotDate(notice.createdAt ? new Date(notice.createdAt).toISOString().split('T')[0] : '');
    setIsNewNoticeOpen(true);
  };

  const handleNoticeAttachmentUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (file.size > 10 * 1024 * 1024) {
      toast.error(
        language === 'hi'
          ? 'फ़ाइल का आकार 10MB से कम होना चाहिए।'
          : 'File size must be under 10MB.'
      );
      return;
    }

    const allowedTypes = [
      'application/pdf', 
      'application/msword', 
      'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
      'image/jpeg', 
      'image/jpg', 
      'image/png', 
      'image/webp'
    ];
    if (!allowedTypes.includes(file.type)) {
      toast.error(
        language === 'hi'
          ? 'केवल PDF, DOC, DOCX या इमेज फ़ाइलें ही समर्थित हैं।'
          : 'Only PDF, DOC, DOCX, or images are supported.'
      );
      return;
    }

    const reader = new FileReader();
    reader.onload = (event) => {
      setNotAttachmentUrl(event.target?.result as string);
      setNotAttachmentName(file.name);
      toast.success(
        language === 'hi'
          ? 'संलग्नक सफलतापूर्वक जोड़ा गया।'
          : 'Attachment loaded successfully.'
      );
    };
    reader.readAsDataURL(file);
  };

  const handleTogglePublishStatus = (notice: Notice) => {
    const newStatus: 'draft' | 'published' = notice.status === 'draft' ? 'published' : 'draft';
    const updated: Notice = {
      ...notice,
      status: newStatus,
      updatedAt: new Date().toISOString()
    };
    onUpdateNotice(updated);
    toast.success(
      language === 'hi'
        ? (newStatus === 'published' ? 'सूचना प्रकाशित की गई।' : 'सूचना को ड्राफ्ट में बदला गया।')
        : (newStatus === 'published' ? 'Notice published successfully.' : 'Notice marked as draft.')
    );
  };

  const handleDeleteNoticeConfirm = () => {
    if (noticeToDeleteId) {
      onDeleteNotice(noticeToDeleteId);
      setNoticeToDeleteId(null);
      toast.success(
        language === 'hi'
          ? 'सूचना सफलतापूर्वक हटा दी गई।'
          : 'Notice successfully deleted.'
      );
    }
  };

  const handleDeleteEventConfirm = () => {
    if (eventToDeleteId) {
      onDeleteEvent(eventToDeleteId);
      setEventToDeleteId(null);
    }
  };

  const handleExportCSV = () => {
    const headers = "PassID,StudentName,RollNumber,Course,EventTitle,Status,ScannedAt\n";
    const rows = allPasses.map(p => `${p.id},"${p.studentName}",${p.rollNumber},"${p.course}","${p.eventTitle}",${p.status},${p.scannedAt || 'N/A'}`).join("\n");
    const blob = new Blob([headers + rows], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `arunoday_attendance_export_${new Date().toISOString().split('T')[0]}.csv`;
    a.click();
    toast.success('CSV रिपोर्ट डाउनलोड आरंभ हुई');
  };

  // --- Team Management Functions ---

  const resetTeamMemberForm = () => {
    setEditingMemberId(null);
    setMemberName('');
    setMemberPosition('');
    setMemberDepartment('Department of Hindi');
    setMemberPhotoUrl('');
    setMemberBio('');
    setMemberSession('2025-26');
    setMemberCommittee('Executive Committee');
    setMemberEmail('');
    setMemberPhone('');
    setMemberLinkedinUrl('');
    setMemberInstagramUrl('');
    setMemberStatus('Active');
  };

  const handlePhotoUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    // Size limit check (5MB)
    if (file.size > 5 * 1024 * 1024) {
      toast.error(
        language === 'hi' 
          ? 'फ़ाइल का आकार 5MB से कम होना चाहिए।' 
          : 'File size must be under 5MB.'
      );
      return;
    }

    // MIME type check
    const allowedTypes = ['image/jpeg', 'image/jpg', 'image/png', 'image/webp'];
    if (!allowedTypes.includes(file.type)) {
      toast.error(
        language === 'hi' 
          ? 'केवल JPG, JPEG, PNG, या WEBP फ़ाइलें ही स्वीकार्य हैं।' 
          : 'Only JPG, JPEG, PNG, or WEBP images are supported.'
      );
      return;
    }

    // Base64 Compression helper to fit inside Firestore beautifully
    const reader = new FileReader();
    reader.readAsDataURL(file);
    reader.onload = (event) => {
      const img = new Image();
      img.src = event.target?.result as string;
      img.onload = () => {
        const canvas = document.createElement('canvas');
        const MAX_WIDTH = 320;
        const MAX_HEIGHT = 320;
        let width = img.width;
        let height = img.height;

        if (width > height) {
          if (width > MAX_WIDTH) {
            height *= MAX_WIDTH / width;
            width = MAX_WIDTH;
          }
        } else {
          if (height > MAX_HEIGHT) {
            width *= MAX_HEIGHT / height;
            height = MAX_HEIGHT;
          }
        }

        canvas.width = width;
        canvas.height = height;
        const ctx = canvas.getContext('2d');
        ctx?.drawImage(img, 0, 0, width, height);
        const dataUrl = canvas.toDataURL('image/jpeg', 0.82); // High resolution compressed JPEG
        setMemberPhotoUrl(dataUrl);
        toast.success(
          language === 'hi'
            ? 'फ़ोटो सफलतापूर्वक अपलोड और संकुचित की गई।'
            : 'Photo uploaded and compressed successfully.'
        );
      };
    };
  };

  const handleSaveTeamMember = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!memberName.trim() || !memberPosition.trim()) {
      toast.error(
        language === 'hi'
          ? 'कृपया नाम और पद दर्ज करें।'
          : 'Please enter Name and Position.'
      );
      return;
    }

    const isEdit = !!editingMemberId;
    const mId = editingMemberId || `member-${Date.now()}`;
    
    // Find next order number if new member
    const currentMaxOrder = team.reduce((max, m) => m.order > max ? m.order : max, 0);
    const orderNum = isEdit 
      ? (team.find(m => m.id === mId)?.order ?? currentMaxOrder + 1)
      : currentMaxOrder + 1;

    const memberData: TeamMember = {
      id: mId,
      name: memberName.trim(),
      position: memberPosition.trim(),
      department: memberDepartment.trim(),
      photoUrl: memberPhotoUrl || 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=400&auto=format&fit=crop&q=80',
      bio: memberBio.trim(),
      order: orderNum,
      roleCategory: memberCommittee === 'Faculty Advisors' ? 'faculty' : 'executive',
      session: memberSession,
      committee: memberCommittee,
      email: memberEmail.trim() || undefined,
      phone: memberPhone.trim() || undefined,
      linkedinUrl: memberLinkedinUrl.trim() || undefined,
      instagramUrl: memberInstagramUrl.trim() || undefined,
      status: memberStatus,
      createdAt: isEdit ? (team.find(m => m.id === mId)?.createdAt || new Date().toISOString()) : new Date().toISOString(),
      updatedAt: new Date().toISOString()
    };

    try {
      await onSaveTeamMember(memberData);
      toast.success(
        language === 'hi'
          ? (isEdit ? 'सदस्य का विवरण अपडेट किया गया!' : 'नया सदस्य सफलतापूर्वक जोड़ा गया!')
          : (isEdit ? 'Member updated successfully!' : 'New member added successfully!')
      );
      setIsTeamModalOpen(false);
      resetTeamMemberForm();
    } catch (err) {
      console.error(err);
      toast.error('त्रुटि: डेटा सहेजने में विफल (Error saving data)');
    }
  };

  const handleDeleteTeamMemberClick = async (memberId: string) => {
    const confirmed = window.confirm(
      language === 'hi'
        ? 'क्या आप निश्चित रूप से इस सदस्य को टीम से हटाना चाहते हैं?'
        : 'Are you sure you want to delete this member from the team?'
    );
    if (!confirmed) return;

    try {
      await onDeleteTeamMember(memberId);
      toast.success(
        language === 'hi'
          ? 'सदस्य को सफलतापूर्वक हटा दिया गया।'
          : 'Member deleted successfully.'
      );
    } catch (err) {
      console.error(err);
      toast.error('सदस्य को हटाने में त्रुटि हुई');
    }
  };

  const handleToggleStatus = async (member: TeamMember) => {
    const updated: TeamMember = {
      ...member,
      status: member.status === 'Active' ? 'Inactive' : 'Active',
      updatedAt: new Date().toISOString()
    };

    try {
      await onSaveTeamMember(updated);
      toast.success(
        language === 'hi'
          ? `सदस्य अब ${updated.status === 'Active' ? 'सक्रिय' : 'निष्क्रिय'} है।`
          : `Member is now ${updated.status}.`
      );
    } catch {
      toast.error('स्थिति अपडेट करने में त्रुटि');
    }
  };

  const openEditModal = (member: TeamMember) => {
    setEditingMemberId(member.id);
    setMemberName(member.name);
    setMemberPosition(member.position);
    setMemberDepartment(member.department || 'Department of Hindi');
    setMemberPhotoUrl(member.photoUrl);
    setMemberBio(member.bio || '');
    setMemberSession(member.session || '2025-26');
    setMemberCommittee(member.committee || 'Executive Committee');
    setMemberEmail(member.email || '');
    setMemberPhone(member.phone || '');
    setMemberLinkedinUrl(member.linkedinUrl || '');
    setMemberInstagramUrl(member.instagramUrl || '');
    setMemberStatus(member.status || 'Active');
    setIsTeamModalOpen(true);
  };

  // --- Inline Reordering Action Handlers ---

  const handleMoveItem = async (index: number, direction: 'up' | 'down') => {
    const targetIndex = direction === 'up' ? index - 1 : index + 1;
    if (targetIndex < 0 || targetIndex >= filteredAndSortedTeam.length) return;

    const updatedList = [...filteredAndSortedTeam];
    const temp = updatedList[index];
    updatedList[index] = updatedList[targetIndex];
    updatedList[targetIndex] = temp;

    // Apply sequential display orders
    const fullyMappedTeam = team.map(originalMember => {
      const matchIndex = updatedList.findIndex(u => u.id === originalMember.id);
      if (matchIndex !== -1) {
        return { ...originalMember, order: matchIndex + 1 };
      }
      return originalMember;
    });

    try {
      await onSaveTeamMembersOrder(fullyMappedTeam);
      toast.success(
        language === 'hi' ? 'नया क्रम सफलतापूर्वक सहेजा गया' : 'Order auto-saved successfully'
      );
    } catch {
      toast.error('पुनः क्रमित करने में विफल');
    }
  };

  // --- HTML5 Drag & Drop Handlers ---

  const handleDragStart = (e: React.DragEvent, idx: number) => {
    setDraggedIndex(idx);
    e.dataTransfer.effectAllowed = 'move';
  };

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
  };

  const handleDrop = async (e: React.DragEvent, targetIdx: number) => {
    e.preventDefault();
    if (draggedIndex === null || draggedIndex === targetIdx) {
      setDraggedIndex(null);
      return;
    }

    const reorderedList = [...filteredAndSortedTeam];
    const [draggedItem] = reorderedList.splice(draggedIndex, 1);
    reorderedList.splice(targetIdx, 0, draggedItem);

    const fullyMappedTeam = team.map(originalMember => {
      const matchIndex = reorderedList.findIndex(u => u.id === originalMember.id);
      if (matchIndex !== -1) {
        return { ...originalMember, order: matchIndex + 1 };
      }
      return originalMember;
    });

    setDraggedIndex(null);

    try {
      await onSaveTeamMembersOrder(fullyMappedTeam);
      toast.success(
        language === 'hi' ? 'क्रम स्वचालित रूप से सहेजा गया' : 'Order auto-saved successfully'
      );
    } catch {
      toast.error('क्रम सहेजने में त्रुटि');
    }
  };

  // Filter and Sort Team Members
  const filteredAndSortedTeam = team
    .filter(member => {
      // Search term match
      const matchSearch = member.name.toLowerCase().includes(teamSearch.toLowerCase()) || 
                          member.position.toLowerCase().includes(teamSearch.toLowerCase()) ||
                          (member.bio && member.bio.toLowerCase().includes(teamSearch.toLowerCase()));
      
      // Committee match
      const matchCommittee = teamFilterCommittee === 'All' || member.committee === teamFilterCommittee;

      // Session match
      const matchSession = teamFilterSession === 'All' || member.session === teamFilterSession;

      // Status match
      const matchStatus = teamFilterStatus === 'All' || member.status === teamFilterStatus;

      return matchSearch && matchCommittee && matchSession && matchStatus;
    })
    .sort((a, b) => {
      if (teamSortBy === 'name') {
        return a.name.localeCompare(b.name);
      }
      if (teamSortBy === 'recently_added') {
        const dateA = a.createdAt ? new Date(a.createdAt).getTime() : 0;
        const dateB = b.createdAt ? new Date(b.createdAt).getTime() : 0;
        return dateB - dateA;
      }
      // Default: Display Order (ascending)
      return (a.order || 0) - (b.order || 0);
    });

  return (
    <div className="space-y-8">
      
      {/* Admin Header Banner */}
      <div className="bg-gradient-to-r from-red-900 via-rose-950 to-slate-950 rounded-3xl p-8 text-white shadow-xl flex flex-col md:flex-row justify-between items-start md:items-center gap-6">
        <div className="space-y-2">
          <Badge variant="danger" className="bg-red-500/30 text-red-200 border-red-400/30">
            <ShieldAlert className="w-3.5 h-3.5 mr-1" /> 
            {currentUser?.role === 'superadmin' && 'केंद्रीय मुख्य नियंत्रक (Super Admin Control)'}
            {currentUser?.role === 'admin' && 'प्रशासनिक नियंत्रक (Administrator)'}
            {currentUser?.role === 'faculty' && 'संकाय नियंत्रक (Faculty Coordinator)'}
            {currentUser?.role === 'coordinator' && 'कार्यक्रम समन्वयक (Event Coordinator)'}
            {!currentUser?.role && 'प्रशासक डेस्क (Admin Space)'}
          </Badge>
          <h1 className="text-3xl font-black tracking-tight">
            {currentUser?.role === 'faculty' ? 'संकाय विभाग नियंत्रण कक्ष' : 'अरुणोदय सभा नियंत्रण कक्ष'}
          </h1>
          <p className="text-xs text-rose-200 font-medium">
            प्रयोक्ता: <strong>{currentUser?.email || 'Guest Admin'}</strong> • 
            भूमिका: <span className="uppercase text-amber-300 font-mono font-bold">[{currentUser?.role || 'No Role'}]</span>
            {currentUser?.departments && currentUser.departments.length > 0 && ` • विभाग: ${currentUser.departments.join(', ')}`}
          </p>
        </div>

        <div className="flex flex-wrap gap-2">
          {adminSubTab === 'team' ? (
            <Button variant="saffron" size="sm" onClick={() => { resetTeamMemberForm(); setIsTeamModalOpen(true); }} leftIcon={<Plus className="w-4 h-4" />}>
              नया टीम सदस्य (Add Member)
            </Button>
          ) : adminSubTab === 'gallery' ? (
            <Button variant="saffron" size="sm" onClick={openNewAlbumModal} leftIcon={<Plus className="w-4 h-4" />}>
              नया एल्बम (New Album)
            </Button>
          ) : (
            <>
              {(currentUser?.role === 'superadmin' || currentUser?.role === 'admin' || currentUser?.role === 'faculty') && (
                <Button variant="saffron" size="sm" onClick={openNewEventModal} leftIcon={<Plus className="w-4 h-4" />}>
                  नया कार्यक्रम (New Event)
                </Button>
              )}
              {(currentUser?.role === 'superadmin' || currentUser?.role === 'admin' || currentUser?.role === 'faculty') && (
                <Button variant="outline" size="sm" onClick={() => setIsNewNoticeOpen(true)} className="border-white/30 text-white hover:bg-white/10" leftIcon={<Plus className="w-4 h-4" />}>
                  नई सूचना (Post Notice)
                </Button>
              )}
            </>
          )}
        </div>
      </div>

      {/* Admin Panel Sub Tabs */}
      <div className="flex gap-2 border-b border-slate-200 dark:border-slate-800 pb-4 overflow-x-auto scrollbar-none">
        {getSubTabs().map((t) => (
          <button
            key={t.id}
            onClick={() => setAdminSubTab(t.id as any)}
            className={`px-4 py-2 rounded-xl text-xs font-bold shrink-0 transition-all cursor-pointer ${
              adminSubTab === t.id
                ? 'bg-slate-900 text-white dark:bg-white dark:text-slate-900 shadow-sm'
                : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 hover:bg-slate-200'
            }`}
          >
            {t.label}
          </button>
        ))}
      </div>

      {/* TAB 1: OVERVIEW METRICS */}
      {adminSubTab === 'overview' && (
        <div className="space-y-8 animate-fadeIn">
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-6">
            
            <Card className="bg-gradient-to-br from-orange-500/10 to-transparent border-orange-500/30">
              <CardContent className="p-6">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold text-slate-500 uppercase tracking-wider">कुल सदस्य (Total Users)</span>
                  <Users className="w-5 h-5 text-orange-600" />
                </div>
                <h3 className="text-3xl font-black text-slate-900 dark:text-white mt-2">512</h3>
                <p className="text-[11px] text-emerald-600 font-bold mt-1">↑ +24 this week</p>
              </CardContent>
            </Card>

            <Card className="bg-gradient-to-br from-amber-500/10 to-transparent border-amber-500/30">
              <CardContent className="p-6">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold text-slate-500 uppercase tracking-wider">रश्मि डाउनलोड (Downloads)</span>
                  <Download className="w-5 h-5 text-amber-600" />
                </div>
                <h3 className="text-3xl font-black text-slate-900 dark:text-white mt-2">{totalDownloads}</h3>
                <p className="text-[11px] text-slate-400 mt-1">Vol XXIV & Vol XXIII</p>
              </CardContent>
            </Card>

            <Card className="bg-gradient-to-br from-emerald-500/10 to-transparent border-emerald-500/30">
              <CardContent className="p-6">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold text-slate-500 uppercase tracking-wider">उपस्थिति % (Attendance)</span>
                  <Calendar className="w-5 h-5 text-emerald-600" />
                </div>
                <h3 className="text-3xl font-black text-slate-900 dark:text-white mt-2">{attendancePercentage}%</h3>
                <p className="text-[11px] text-emerald-600 font-bold mt-1">QR verification accuracy</p>
              </CardContent>
            </Card>

            <Card className="bg-gradient-to-br from-sky-500/10 to-transparent border-sky-500/30">
              <CardContent className="p-6">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold text-slate-500 uppercase tracking-wider">कुल पास जारी (Passes)</span>
                  <BookOpen className="w-5 h-5 text-sky-600" />
                </div>
                <h3 className="text-3xl font-black text-slate-900 dark:text-white mt-2">{totalRegistrations}</h3>
                <p className="text-[11px] text-slate-400 mt-1">Across {events.length} events</p>
              </CardContent>
            </Card>

          </div>

          {/* Quick Recent Activity Feed */}
          <Card>
            <CardContent className="p-6 space-y-4">
              <h4 className="font-extrabold text-slate-900 dark:text-white text-base">हालिया प्रणाली गतिविधियाँ (Audit Log Stream)</h4>
              <div className="space-y-3 text-xs divide-y divide-slate-100 dark:divide-slate-800">
                <div className="pt-2 flex justify-between"><span className="text-slate-700 dark:text-slate-300">New student signup: <strong>aarav.student@zdc.du.ac.in</strong></span><span className="text-slate-400">10 mins ago</span></div>
                <div className="pt-2 flex justify-between"><span className="text-slate-700 dark:text-slate-300">Attendance marked by Rohan Coordinator for <strong>Pass ID #PASS-101</strong></span><span className="text-slate-400">25 mins ago</span></div>
                <div className="pt-2 flex justify-between"><span className="text-slate-700 dark:text-slate-300">Magazine downloaded: <strong>Rashmi Varshik Ank 2025 (PDF)</strong></span><span className="text-slate-400">1 hour ago</span></div>
                <div className="pt-2 flex justify-between"><span className="text-slate-700 dark:text-slate-300">Admin published new notice: <strong>अखिल भारतीय कवि सम्मेलन ऑडिशन</strong></span><span className="text-slate-400">Yesterday</span></div>
              </div>
            </CardContent>
          </Card>
        </div>
      )}

      {/* TAB 2: EVENTS MANAGEMENT */}
      {adminSubTab === 'events' && (
        <div className="space-y-4 animate-fadeIn">
          <div className="flex justify-between items-center">
            <h3 className="font-black text-lg text-slate-900 dark:text-white">सक्रिय एवं प्रस्तावित कार्यक्रम</h3>
            <Button variant="saffron" size="sm" onClick={openNewEventModal} leftIcon={<Plus className="w-4 h-4" />}>नया कार्यक्रम जोड़ें</Button>
          </div>

          <div className="space-y-3">
            {getFilteredEvents().map((evt) => {
              const isEventOwner = currentUser?.role === 'superadmin' || 
                                   currentUser?.role === 'admin' || 
                                   (currentUser?.role === 'faculty' && (!evt.department || (currentUser?.departments || []).includes(evt.department))) ||
                                   (currentUser?.role === 'coordinator' && (evt.createdBy === currentUser?.uid || evt.eventCoordinatorIds?.includes(currentUser?.uid || '')));

              return (
                <Card key={evt.id} className="p-5 flex flex-col md:flex-row items-start md:items-center justify-between gap-4 hover:shadow-md transition-shadow">
                  <div className="flex items-start gap-4 w-full md:w-auto">
                    <img src={evt.posterUrl} alt="" className="w-16 h-16 rounded-xl object-cover shrink-0 bg-slate-100 border border-slate-100 dark:border-slate-800" />
                    <div className="space-y-1 text-left">
                      <div className="flex flex-wrap items-center gap-1.5">
                        <Badge variant="saffron">{evt.category || 'Competition'}</Badge>
                        <Badge variant={evt.status === 'published' || evt.status === 'Registration Open' ? 'success' : 'slate'}>
                          {evt.status.toUpperCase()}
                        </Badge>
                        {evt.department && (
                          <Badge variant="info" className="bg-blue-500/10 text-blue-600 border-blue-500/20 dark:text-blue-300">
                            {evt.department}
                          </Badge>
                        )}
                        {evt.reviewStatus && (
                          <Badge 
                            variant={evt.reviewStatus === 'approved' ? 'success' : evt.reviewStatus === 'rejected' ? 'destructive' : 'saffron'}
                            className="text-[10px]"
                          >
                            APPROVAL: {evt.reviewStatus.toUpperCase()}
                          </Badge>
                        )}
                        <span className="text-xs font-semibold text-slate-500 font-mono">{evt.date} • {evt.time}</span>
                      </div>
                      <h4 className="text-base font-black text-slate-900 dark:text-white leading-tight">{evt.title}</h4>
                      {evt.titleHindi && <p className="text-xs font-bold text-amber-700 dark:text-amber-400 font-sans">{evt.titleHindi}</p>}
                      
                      {/* Meta Assignments info */}
                      <div className="text-[11px] text-slate-400 dark:text-slate-500 space-y-0.5">
                        <p className="font-semibold font-mono">
                          स्थान (Venue): <span className="text-slate-800 dark:text-slate-200">{evt.venue}</span> • 
                          पंजीकृत (Registrations): <span className="text-orange-600 dark:text-orange-400 font-bold">{allPasses.filter(p => p.eventId === evt.id).length}/{evt.maxParticipants}</span>
                        </p>
                        {(evt.facultyCoordinatorName || evt.eventCoordinatorNames) && (
                          <p className="text-[10px] font-sans">
                            {evt.facultyCoordinatorName && (
                              <span>संकाय प्रमुख (Faculty): <strong className="text-slate-600 dark:text-slate-350">{evt.facultyCoordinatorName}</strong></span>
                            )}
                            {evt.eventCoordinatorNames && evt.eventCoordinatorNames.length > 0 && (
                              <span className="ml-2">• समन्यवक (Coordinators): <strong className="text-slate-600 dark:text-slate-350">{evt.eventCoordinatorNames.join(', ')}</strong></span>
                            )}
                          </p>
                        )}
                        {evt.reviewComment && (
                          <p className="text-[11.5px] italic text-rose-500 font-bold font-sans">
                            पुनरीक्षण टिप्पणी (Feedback): "{evt.reviewComment}"
                          </p>
                        )}
                      </div>
                    </div>
                  </div>

                  <div className="flex flex-wrap items-center gap-1.5 justify-end w-full md:w-auto border-t md:border-t-0 pt-3 md:pt-0">
                    {/* Action: Review Event (Multi-level workflow) */}
                    {(currentUser?.role === 'faculty' || currentUser?.role === 'admin' || currentUser?.role === 'superadmin') && evt.reviewStatus !== 'approved' && (
                      <Button
                        variant="saffron"
                        size="xs"
                        onClick={() => {
                          setReviewingEvent(evt);
                          setReviewComment(evt.reviewComment || '');
                          setReviewDecision('approved');
                          setIsReviewModalOpen(true);
                        }}
                        className="px-2.5 py-1.5 text-xs font-black shadow-xs shrink-0 flex items-center gap-1 bg-amber-500 hover:bg-amber-600 text-white"
                        title="प्रस्ताव की समीक्षा करें (Review Proposal)"
                      >
                        <ShieldAlert className="w-3.5 h-3.5" />
                        <span>समीक्षा करें (Review)</span>
                      </Button>
                    )}

                    {/* Action 1: View Details */}
                    <Button 
                      variant="ghost" 
                      size="sm" 
                      onClick={() => setPreviewEvent(evt)} 
                      className="h-8 w-8 p-0 text-slate-600 hover:bg-slate-100 rounded-lg" 
                      title="देखें (View Details)"
                    >
                      <Eye className="w-4 h-4" />
                    </Button>

                    {/* Action 2: Edit Event (Ownership Guard) */}
                    {isEventOwner && (
                      <Button 
                        variant="ghost" 
                        size="sm" 
                        onClick={() => openEditEventModal(evt)} 
                        className="h-8 w-8 p-0 text-blue-600 hover:bg-blue-50 dark:hover:bg-blue-950/40 rounded-lg" 
                        title="संपादित करें (Edit Event)"
                      >
                        <Edit2 className="w-4 h-4" />
                      </Button>
                    )}

                    {/* Action 3: Registrations List */}
                    <Button 
                      variant="ghost" 
                      size="sm" 
                      onClick={() => setSelectedEventRegs(evt)} 
                      className="h-8 px-2 text-emerald-600 hover:bg-emerald-50 dark:hover:bg-emerald-950/40 rounded-lg flex items-center gap-1 font-mono text-xs font-bold" 
                      title="पंजीकरण (Registrations)"
                    >
                      <Users className="w-4 h-4" />
                      <span>{allPasses.filter(p => p.eventId === evt.id).length}</span>
                    </Button>

                    {/* Action 4: Share Event */}
                    <Button 
                      variant="ghost" 
                      size="sm" 
                      onClick={() => setSharingEvent(evt)} 
                      className="h-8 w-8 p-0 text-indigo-600 hover:bg-indigo-50 dark:hover:bg-indigo-950/40 rounded-lg" 
                      title="साझा करें (Share)"
                    >
                      <Share2 className="w-4 h-4" />
                    </Button>

                    {/* Action 5: Copy Link */}
                    <Button 
                      variant="ghost" 
                      size="sm" 
                      onClick={() => handleCopyLink(evt.id)} 
                      className="h-8 w-8 p-0 text-amber-600 hover:bg-amber-50 dark:hover:bg-amber-950/40 rounded-lg" 
                      title="लिंक कॉपी करें (Copy Link)"
                    >
                      <Copy className="w-4 h-4" />
                    </Button>

                    {/* Action 6: Download QR */}
                    <Button 
                      variant="ghost" 
                      size="sm" 
                      onClick={() => handleDownloadQR(evt)} 
                      className="h-8 w-8 p-0 text-purple-600 hover:bg-purple-50 dark:hover:bg-purple-950/40 rounded-lg" 
                      title="QR डाउनलोड करें (Download QR)"
                    >
                      <QrCode className="w-4 h-4" />
                    </Button>

                    {/* Action 7: Delete Event (Role Guard - Coordinators cannot delete) */}
                    {(currentUser?.role === 'superadmin' || currentUser?.role === 'admin' || (currentUser?.role === 'faculty' && isEventOwner)) && (
                      <Button 
                        variant="danger" 
                        size="sm" 
                        onClick={() => {
                          setEventToDeleteId(evt.id);
                        }} 
                        className="h-8 w-8 p-0" 
                        title="हटाएं (Delete)"
                      >
                        <Trash2 className="w-4 h-4" />
                      </Button>
                    )}
                  </div>
                </Card>
              );
            })}
          </div>
        </div>
      )}

      {/* TAB 3: TEAM MANAGEMENT */}
      {adminSubTab === 'team' && (
        <div className="space-y-6 animate-fadeIn">
          
          {/* Quick Metrics Bar */}
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            <div className="bg-slate-50 dark:bg-slate-900 p-4 rounded-2xl border border-slate-100 dark:border-slate-800">
              <span className="text-[10px] text-slate-400 font-bold uppercase tracking-wider block">कुल सदस्य (Total Active)</span>
              <span className="text-2xl font-black mt-1 block">{team.filter(m => m.status !== 'Inactive').length}</span>
            </div>
            <div className="bg-slate-50 dark:bg-slate-900 p-4 rounded-2xl border border-slate-100 dark:border-slate-800">
              <span className="text-[10px] text-slate-400 font-bold uppercase tracking-wider block">अधिवेशन समितियां (Committees)</span>
              <span className="text-2xl font-black mt-1 block">6</span>
            </div>
            <div className="bg-slate-50 dark:bg-slate-900 p-4 rounded-2xl border border-slate-100 dark:border-slate-800">
              <span className="text-[10px] text-slate-400 font-bold uppercase tracking-wider block">संकाय सलाहकार (Faculty)</span>
              <span className="text-2xl font-black mt-1 block">{team.filter(m => m.roleCategory === 'faculty').length}</span>
            </div>
            <div className="bg-slate-50 dark:bg-slate-900 p-4 rounded-2xl border border-slate-100 dark:border-slate-800">
              <span className="text-[10px] text-slate-400 font-bold uppercase tracking-wider block">कार्यकारिणी परिषद (Council)</span>
              <span className="text-2xl font-black mt-1 block">{team.filter(m => m.roleCategory === 'executive').length}</span>
            </div>
          </div>

          {/* Search and Filters panel */}
          <div className="bg-slate-50 dark:bg-slate-900 p-5 rounded-2xl border border-slate-200/80 dark:border-slate-800 flex flex-col gap-4">
            <div className="flex flex-col md:flex-row gap-3">
              <div className="relative flex-1">
                <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-3.5" />
                <input
                  type="text"
                  placeholder="नाम, पद, या जीवनी खोजें..."
                  value={teamSearch}
                  onChange={(e) => setTeamSearch(e.target.value)}
                  className="w-full pl-10 pr-4 py-2.5 bg-white dark:bg-slate-850 rounded-xl border border-slate-200 dark:border-slate-700 text-xs font-medium focus:ring-1 focus:ring-orange-500 outline-none"
                />
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                
                {/* Committee Filter */}
                <select
                  value={teamFilterCommittee}
                  onChange={(e) => setTeamFilterCommittee(e.target.value)}
                  className="px-3 py-2.5 bg-white dark:bg-slate-850 rounded-xl border border-slate-200 dark:border-slate-700 text-xs font-semibold outline-none"
                >
                  <option value="All">सभी समितियां (All Committees)</option>
                  <option value="Faculty Advisors">Faculty Advisors</option>
                  <option value="Executive Committee">Executive Committee</option>
                  <option value="Editorial Team">Editorial Team</option>
                  <option value="Design Team">Design Team</option>
                  <option value="Technical Team">Technical Team</option>
                  <option value="Photography Team">Photography Team</option>
                  <option value="Media Team">Media Team</option>
                </select>

                {/* Session Filter */}
                <select
                  value={teamFilterSession}
                  onChange={(e) => setTeamFilterSession(e.target.value)}
                  className="px-3 py-2.5 bg-white dark:bg-slate-850 rounded-xl border border-slate-200 dark:border-slate-700 text-xs font-semibold outline-none"
                >
                  <option value="All">सभी सत्र (All Sessions)</option>
                  <option value="2025-26">सत्र 2025-26</option>
                  <option value="2026-27">सत्र 2026-27</option>
                  <option value="2024-25">सत्र 2024-25</option>
                </select>

                {/* Status Filter */}
                <select
                  value={teamFilterStatus}
                  onChange={(e) => setTeamFilterStatus(e.target.value)}
                  className="px-3 py-2.5 bg-white dark:bg-slate-850 rounded-xl border border-slate-200 dark:border-slate-700 text-xs font-semibold outline-none"
                >
                  <option value="All">सभी स्थितियां (All Status)</option>
                  <option value="Active">सक्रिय (Active)</option>
                  <option value="Inactive">निष्क्रिय (Inactive)</option>
                </select>

                {/* Sorting Select */}
                <select
                  value={teamSortBy}
                  onChange={(e) => setTeamSortBy(e.target.value as any)}
                  className="px-3 py-2.5 bg-white dark:bg-slate-850 rounded-xl border border-slate-200 dark:border-slate-700 text-xs font-semibold outline-none"
                >
                  <option value="order">प्रदर्शन क्रम (Display Order)</option>
                  <option value="name">नाम के अनुसार (By Name)</option>
                  <option value="recently_added">हाल ही में जोड़े गए</option>
                </select>
              </div>
            </div>
            
            {/* Auto save/Reorder note */}
            {teamSortBy === 'order' && (
              <div className="text-[10px] text-slate-500 font-bold flex items-center gap-1.5 px-1">
                <Move className="w-3 h-3 text-orange-500 shrink-0" />
                सत्र क्रम बदलने के लिए पंक्तियों को माउस से ड्रैग करें या दाएं तरफ के क्रम बटन का उपयोग करें। यह सीधे डेटाबेस में सेव होगा।
              </div>
            )}
          </div>

          {/* Members Table */}
          <div className="bg-white dark:bg-slate-900 rounded-3xl border border-slate-200 dark:border-slate-800 overflow-hidden">
            
            {/* Desktop Table Layout */}
            <div className="hidden md:block overflow-x-auto">
              <table className="w-full text-left text-xs divide-y divide-slate-200 dark:divide-slate-800">
                <thead className="bg-slate-50 dark:bg-slate-800/80 font-bold uppercase text-slate-500 text-[10px] tracking-wider">
                  <tr>
                    {teamSortBy === 'order' && <th className="p-4 w-12 text-center"></th>}
                    <th className="p-4">सदस्य (Member)</th>
                    <th className="p-4">पद एवं विभाग (Role)</th>
                    <th className="p-4">समिति एवं सत्र (Committee)</th>
                    <th className="p-4 text-center">स्थिति (Status)</th>
                    <th className="p-4 text-right">कार्य (Actions)</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                  {filteredAndSortedTeam.length === 0 ? (
                    <tr>
                      <td colSpan={6} className="p-12 text-center text-slate-400 font-semibold">
                        कोई टीम सदस्य नहीं मिला। कृपया ऊपर दिए गए "नया टीम सदस्य" बटन से सदस्य जोड़ें।
                      </td>
                    </tr>
                  ) : (
                    filteredAndSortedTeam.map((member, index) => (
                      <tr
                        key={member.id}
                        draggable={teamSortBy === 'order'}
                        onDragStart={(e) => handleDragStart(e, index)}
                        onDragOver={handleDragOver}
                        onDrop={(e) => handleDrop(e, index)}
                        className={`hover:bg-slate-50/70 dark:hover:bg-slate-800/40 transition-colors group ${
                          draggedIndex === index ? 'opacity-40 bg-orange-500/10' : ''
                        } ${teamSortBy === 'order' ? 'cursor-grab active:cursor-grabbing' : ''}`}
                      >
                        {/* Drag Handle & Up/Down Actions */}
                        {teamSortBy === 'order' && (
                          <td className="p-4 text-center">
                            <div className="flex items-center justify-center gap-1">
                              <Move className="w-3.5 h-3.5 text-slate-300 group-hover:text-slate-500 hidden sm:block select-none pointer-events-none" />
                              <div className="flex flex-col sm:hidden">
                                <button
                                  onClick={() => handleMoveItem(index, 'up')}
                                  disabled={index === 0}
                                  className="p-0.5 hover:bg-slate-200 dark:hover:bg-slate-700 rounded text-slate-400 disabled:opacity-20 cursor-pointer"
                                >
                                  <ArrowUp className="w-3 h-3" />
                                </button>
                                <button
                                  onClick={() => handleMoveItem(index, 'down')}
                                  disabled={index === filteredAndSortedTeam.length - 1}
                                  className="p-0.5 hover:bg-slate-200 dark:hover:bg-slate-700 rounded text-slate-400 disabled:opacity-20 cursor-pointer"
                                >
                                  <ArrowDown className="w-3 h-3" />
                                </button>
                              </div>
                            </div>
                          </td>
                        )}

                        {/* Photo & Name */}
                        <td className="p-4">
                          <div className="flex items-center gap-3">
                            <img
                              src={member.photoUrl}
                              alt={member.name}
                              referrerPolicy="no-referrer"
                              className="w-10 h-10 rounded-full object-cover shrink-0 bg-slate-100 border border-slate-200 dark:border-slate-800 shadow-sm"
                            />
                            <div className="space-y-0.5">
                              <h4 className="font-bold text-slate-950 dark:text-white flex items-center gap-1.5 font-sans">
                                {member.name}
                                {member.roleCategory === 'faculty' && (
                                  <Badge variant="danger" className="text-[8px] px-1 py-0 border-0 bg-red-100 text-red-700 dark:bg-red-950/40 dark:text-red-300">
                                    Faculty
                                  </Badge>
                                )}
                              </h4>
                              <p className="text-[10px] text-slate-400 truncate max-w-[200px]" title={member.bio}>
                                {member.bio || 'कोई परिचय उपलब्ध नहीं है (No Bio).'}
                              </p>
                            </div>
                          </div>
                        </td>

                        {/* Position & Department */}
                        <td className="p-4">
                          <div className="space-y-0.5">
                            <p className="font-bold text-slate-900 dark:text-slate-100">{member.position}</p>
                            <p className="text-[10px] text-slate-400 font-medium">{member.department || 'Department of Hindi'}</p>
                          </div>
                        </td>

                        {/* Committee & Session */}
                        <td className="p-4">
                          <div className="space-y-1">
                            <span className="inline-block px-2 py-0.5 rounded-full bg-orange-50 dark:bg-orange-950/30 text-orange-600 dark:text-orange-400 text-[10px] font-bold">
                              {member.committee || 'Executive Committee'}
                            </span>
                            <p className="text-[10px] text-slate-400 font-bold pl-1.5">
                              सत्र: {member.session || '2025-26'}
                            </p>
                          </div>
                        </td>

                        {/* Interactive Status Badging */}
                        <td className="p-4 text-center">
                          <button
                            onClick={() => handleToggleStatus(member)}
                            className="cursor-pointer select-none transition-transform active:scale-95"
                            title="स्थिति बदलने के लिए क्लिक करें"
                          >
                            <Badge variant={member.status !== 'Inactive' ? 'success' : 'slate'}>
                              {member.status !== 'Inactive' ? 'ACTIVE' : 'INACTIVE'}
                            </Badge>
                          </button>
                        </td>

                        {/* Action buttons (Edit & Delete) */}
                        <td className="p-4 text-right">
                          <div className="flex items-center justify-end gap-1.5">
                            
                            {/* Desktop Quick Up/Down buttons if sorted by display order */}
                            {teamSortBy === 'order' && (
                              <div className="hidden sm:flex gap-1 mr-2 border-r border-slate-100 dark:border-slate-800 pr-2">
                                <button
                                  onClick={() => handleMoveItem(index, 'up')}
                                  disabled={index === 0}
                                  className="p-1 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-lg text-slate-400 disabled:opacity-25 cursor-pointer"
                                  title="ऊपर ले जाएं"
                                >
                                  <ArrowUp className="w-3.5 h-3.5" />
                                </button>
                                <button
                                  onClick={() => handleMoveItem(index, 'down')}
                                  disabled={index === filteredAndSortedTeam.length - 1}
                                  className="p-1 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-lg text-slate-400 disabled:opacity-25 cursor-pointer"
                                  title="नीचे ले जाएं"
                                >
                                  <ArrowDown className="w-3.5 h-3.5" />
                                </button>
                              </div>
                            )}

                            <button
                              onClick={() => setViewingMember(member)}
                              className="p-1.5 hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-600 dark:text-slate-300 rounded-xl transition-colors cursor-pointer"
                              title="देखें (View)"
                            >
                              <Eye className="w-4 h-4" />
                            </button>
                            <button
                              onClick={() => openEditModal(member)}
                              className="p-1.5 hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-600 dark:text-slate-300 rounded-xl transition-colors cursor-pointer"
                              title="संपादित करें (Edit)"
                            >
                              <Edit2 className="w-4 h-4" />
                            </button>
                            <button
                              onClick={() => handleDeleteTeamMemberClick(member.id)}
                              className="p-1.5 hover:bg-red-50 dark:hover:bg-red-950/20 text-red-600 dark:text-red-400 rounded-xl transition-colors cursor-pointer"
                              title="हटाएं (Delete)"
                            >
                              <Trash2 className="w-4 h-4" />
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>

            {/* Mobile Responsive Cards Layout */}
            <div className="block md:hidden p-4 space-y-4">
              {filteredAndSortedTeam.length === 0 ? (
                <div className="p-8 text-center text-slate-400 font-semibold">
                  कोई टीम सदस्य नहीं मिला। कृपया ऊपर दिए गए "नया टीम सदस्य" बटन से सदस्य जोड़ें।
                </div>
              ) : (
                filteredAndSortedTeam.map((member, index) => (
                  <div
                    key={member.id}
                    className="p-5 bg-slate-50 dark:bg-slate-900/50 rounded-2xl border border-slate-150 dark:border-slate-800/80 space-y-4"
                  >
                    {/* Header: Photo, Name, and Status */}
                    <div className="flex items-start justify-between gap-3">
                      <div className="flex items-center gap-3">
                        <img
                          src={member.photoUrl}
                          alt={member.name}
                          referrerPolicy="no-referrer"
                          className="w-12 h-12 rounded-full object-cover shrink-0 bg-slate-100 border border-slate-200 dark:border-slate-800 shadow-sm"
                        />
                        <div className="space-y-0.5">
                          <h4 className="font-bold text-slate-950 dark:text-white flex flex-wrap items-center gap-1.5 leading-tight font-sans">
                            {member.name}
                            {member.roleCategory === 'faculty' && (
                              <Badge variant="danger" className="text-[8px] px-1 py-0 border-0 bg-red-100 text-red-700 dark:bg-red-950/40 dark:text-red-300">
                                Faculty
                              </Badge>
                            )}
                          </h4>
                          <p className="text-[11px] font-bold text-orange-600 dark:text-orange-400 leading-tight">
                            {member.position}
                          </p>
                          <p className="text-[10px] text-slate-400 font-medium">
                            {member.department || 'Department of Hindi'}
                          </p>
                        </div>
                      </div>

                      {/* Interactive Status Badging */}
                      <button
                        onClick={() => handleToggleStatus(member)}
                        className="cursor-pointer select-none transition-transform active:scale-95 shrink-0"
                        title="स्थिति बदलने के लिए क्लिक करें"
                      >
                        <Badge variant={member.status !== 'Inactive' ? 'success' : 'slate'}>
                          {member.status !== 'Inactive' ? 'ACTIVE' : 'INACTIVE'}
                        </Badge>
                      </button>
                    </div>

                    {/* Committee, Session and Bio */}
                    <div className="space-y-2 text-xs">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="inline-block px-2 py-0.5 rounded-full bg-orange-50 dark:bg-orange-950/30 text-orange-600 dark:text-orange-400 text-[10px] font-bold">
                          {member.committee || 'Executive Committee'}
                        </span>
                        <span className="inline-block px-2 py-0.5 rounded-full bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 text-[10px] font-bold">
                          सत्र: {member.session || '2025-26'}
                        </span>
                      </div>
                      
                      {member.bio ? (
                        <p className="text-[11px] text-slate-500 dark:text-slate-400 leading-relaxed font-medium line-clamp-3">
                          {member.bio}
                        </p>
                      ) : (
                        <p className="text-[11px] text-slate-400 italic">
                          कोई परिचय उपलब्ध नहीं है (No Bio).
                        </p>
                      )}
                    </div>

                    {/* Drag / Display Order Actions on Mobile */}
                    {teamSortBy === 'order' && (
                      <div className="flex items-center justify-between border-t border-slate-100 dark:border-slate-800/60 pt-3">
                        <span className="text-[10px] text-slate-400 font-bold uppercase tracking-wider">क्रम समायोजित करें</span>
                        <div className="flex gap-2">
                          <button
                            onClick={() => handleMoveItem(index, 'up')}
                            disabled={index === 0}
                            className="px-2.5 py-1.5 bg-white dark:bg-slate-800 hover:bg-slate-100 dark:hover:bg-slate-700 rounded-lg text-slate-500 border border-slate-200 dark:border-slate-700 disabled:opacity-20 cursor-pointer flex items-center gap-1 text-[11px] font-bold shadow-sm"
                          >
                            <ArrowUp className="w-3.5 h-3.5" /> ऊपर
                          </button>
                          <button
                            onClick={() => handleMoveItem(index, 'down')}
                            disabled={index === filteredAndSortedTeam.length - 1}
                            className="px-2.5 py-1.5 bg-white dark:bg-slate-800 hover:bg-slate-100 dark:hover:bg-slate-700 rounded-lg text-slate-500 border border-slate-200 dark:border-slate-700 disabled:opacity-20 cursor-pointer flex items-center gap-1 text-[11px] font-bold shadow-sm"
                          >
                            <ArrowDown className="w-3.5 h-3.5" /> नीचे
                          </button>
                        </div>
                      </div>
                    )}

                    {/* Action buttons at the bottom: 👁 View, ✏ Edit, 🗑 Delete (min 44x44px, touch safe, spacing gap-2) */}
                    <div className="flex items-center gap-2 border-t border-slate-150 dark:border-slate-800/60 pt-3">
                      <button
                        onClick={() => setViewingMember(member)}
                        className="flex-1 h-11 px-2.5 bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-750 text-slate-700 dark:text-slate-250 rounded-xl transition-all font-bold text-[11px] flex items-center justify-center gap-1 cursor-pointer active:scale-95"
                        title="विवरण देखें (View)"
                      >
                        <Eye className="w-3.5 h-3.5" /> 👁 देखें
                      </button>
                      
                      <button
                        onClick={() => openEditModal(member)}
                        className="flex-1 h-11 px-2.5 bg-orange-50 hover:bg-orange-100 dark:bg-orange-950/20 dark:hover:bg-orange-950/40 text-orange-600 dark:text-orange-400 rounded-xl transition-all font-bold text-[11px] flex items-center justify-center gap-1 cursor-pointer active:scale-95"
                        title="संपादित करें (Edit)"
                      >
                        <Edit2 className="w-3.5 h-3.5" /> ✏ बदलें
                      </button>

                      <button
                        onClick={() => handleDeleteTeamMemberClick(member.id)}
                        className="flex-1 h-11 px-2.5 bg-red-50 hover:bg-red-100 dark:bg-red-950/20 dark:hover:bg-red-950/40 text-red-600 dark:text-red-400 rounded-xl transition-all font-bold text-[11px] flex items-center justify-center gap-1 cursor-pointer active:scale-95"
                        title="हटाएं (Delete)"
                      >
                        <Trash2 className="w-3.5 h-3.5" /> 🗑 हटाएं
                      </button>
                    </div>
                  </div>
                ))
              )}
            </div>

          </div>
        </div>
      )}

      {/* TAB 4: ATTENDANCE & CSV EXPORT */}
      {adminSubTab === 'attendance' && (
        <div className="space-y-6 animate-fadeIn">
          <Card className="bg-slate-900 text-white p-6 border-slate-800 flex justify-between items-center">
            <div>
              <h3 className="text-lg font-bold">संपूर्ण उपस्थिति रिकॉर्ड निर्यात (Export CSV / Excel Report)</h3>
              <p className="text-xs text-slate-400 mt-1">आप सभी पंजीकृत छात्रों के QR स्कैन रिकॉर्ड, समय एवं स्थिति को एक्सेल/CSV प्रारूप में डाउनलोड कर सकते हैं।</p>
            </div>
            <Button variant="saffron" size="md" onClick={handleExportCSV} leftIcon={<FileSpreadsheet className="w-4 h-4" />}>
              CSV रिपोर्ट डाउनलोड करें (Export)
            </Button>
          </Card>

          <div className="space-y-3">
            <h4 className="font-bold text-slate-900 dark:text-white text-base">सत्यापित पास सूची ({allPasses.length})</h4>
            <div className="overflow-x-auto bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800">
              <table className="w-full text-left text-xs divide-y divide-slate-200 dark:divide-slate-800">
                <thead className="bg-slate-50 dark:bg-slate-800/80 font-bold uppercase text-slate-500">
                  <tr>
                    <th className="p-3.5">पास ID</th>
                    <th className="p-3.5">छात्र का नाम</th>
                    <th className="p-3.5">रोल नं</th>
                    <th className="p-3.5">कार्यक्रम</th>
                    <th className="p-3.5">स्थिति</th>
                    <th className="p-3.5">स्कैन समय</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                  {allPasses.length === 0 ? (
                    <tr><td colSpan={6} className="p-6 text-center text-slate-400">कोई उपस्थिति डेटा उपलब्ध नहीं है।</td></tr>
                  ) : (
                    allPasses.map(p => (
                      <tr key={p.id} className="hover:bg-slate-50 dark:hover:bg-slate-800/50">
                        <td className="p-3.5 font-mono font-bold text-orange-600">{p.id}</td>
                        <td className="p-3.5 font-bold">{p.studentName}</td>
                        <td className="p-3.5 font-mono">{p.rollNumber}</td>
                        <td className="p-3.5 truncate max-w-[150px]">{p.eventTitle}</td>
                        <td className="p-3.5"><Badge variant={p.status === 'present' ? 'success' : 'saffron'}>{p.status.toUpperCase()}</Badge></td>
                        <td className="p-3.5 text-slate-400">{p.scannedAt ? new Date(p.scannedAt).toLocaleTimeString('en-IN') : 'N/A'}</td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* TAB 5: NOTICES BOARD */}
      {adminSubTab === 'notices' && (() => {
        const filteredAndSortedNotices = notices
          .filter((not) => {
            const matchesSearch = 
              not.title.toLowerCase().includes(noticeSearch.toLowerCase()) ||
              not.content.toLowerCase().includes(noticeSearch.toLowerCase()) ||
              (not.attachmentName && not.attachmentName.toLowerCase().includes(noticeSearch.toLowerCase()));
            
            const matchesCategory = 
              noticeFilterCategory === 'all' || 
              not.category.toLowerCase() === noticeFilterCategory.toLowerCase();

            const matchesStatus = 
              noticeFilterStatus === 'all' || 
              (not.status || 'published').toLowerCase() === noticeFilterStatus.toLowerCase();

            const matchesPriority = 
              noticeFilterPriority === 'all' || 
              (not.priority || 'medium').toLowerCase() === noticeFilterPriority.toLowerCase();

            return matchesSearch && matchesCategory && matchesStatus && matchesPriority;
          })
          .sort((a, b) => {
            const dateA = new Date(a.createdAt).getTime();
            const dateB = new Date(b.createdAt).getTime();
            return noticeSortBy === 'latest' ? dateB - dateA : dateA - dateB;
          });

        return (
          <div className="space-y-6 animate-fadeIn">
            {/* Header */}
            <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 border-b border-slate-100 dark:border-slate-800 pb-4">
              <div>
                <h3 className="font-black text-xl text-slate-900 dark:text-white flex items-center gap-2">
                  <Pin className="w-5 h-5 text-orange-600 rotate-45" />
                  <span>सूचना पट्ट प्रबंधन (Notice Board Control)</span>
                </h3>
                <p className="text-xs text-slate-500 mt-1">
                  अरुणोदय सभा के लिए आधिकारिक नोटिस, भर्तियां, सर्कुलर एवं परिणाम प्रकाशित तथा प्रबंधित करें।
                </p>
              </div>
              <Button
                variant="saffron"
                size="md"
                onClick={() => {
                  resetNoticeForm();
                  setIsNewNoticeOpen(true);
                }}
                leftIcon={<Plus className="w-4 h-4" />}
              >
                नई सूचना पोस्ट करें (Add Notice)
              </Button>
            </div>

            {/* Search and Filters Grid */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3 bg-slate-50 dark:bg-slate-900/60 p-4 rounded-2xl border border-slate-200 dark:border-slate-800/80">
              {/* Search */}
              <div className="relative col-span-1 lg:col-span-2">
                <Search className="absolute left-3 top-2.5 w-4 h-4 text-slate-400" />
                <input
                  type="text"
                  placeholder="शीर्षक या विवरण से खोजें..."
                  value={noticeSearch}
                  onChange={(e) => setNoticeSearch(e.target.value)}
                  className="w-full pl-9 pr-4 py-2 bg-white dark:bg-slate-850 border border-slate-200 dark:border-slate-700 rounded-xl text-xs font-semibold outline-none focus:ring-1 focus:ring-orange-500"
                />
              </div>

              {/* Category Filter */}
              <div>
                <select
                  value={noticeFilterCategory}
                  onChange={(e) => setNoticeFilterCategory(e.target.value)}
                  className="w-full p-2 bg-white dark:bg-slate-850 border border-slate-200 dark:border-slate-700 rounded-xl text-xs font-bold outline-none"
                >
                  <option value="all">सभी श्रेणियाँ (All Categories)</option>
                  <option value="announcement">घोषणा (Announcement)</option>
                  <option value="notice">सर्कुलर (Circular/Notice)</option>
                  <option value="result">परिणाम (Result)</option>
                  <option value="RECRUITMENTS">भर्तियाँ (RECRUITMENTS)</option>
                </select>
              </div>

              {/* Priority Filter */}
              <div>
                <select
                  value={noticeFilterPriority}
                  onChange={(e) => setNoticeFilterPriority(e.target.value)}
                  className="w-full p-2 bg-white dark:bg-slate-850 border border-slate-200 dark:border-slate-700 rounded-xl text-xs font-bold outline-none"
                >
                  <option value="all">सभी प्राथमिकताएं (All Priorities)</option>
                  <option value="high">उच्च (High)</option>
                  <option value="medium">मध्यम (Medium)</option>
                  <option value="low">निम्न (Low)</option>
                </select>
              </div>

              {/* Status & Sorting */}
              <div>
                <select
                  value={noticeFilterStatus}
                  onChange={(e) => setNoticeFilterStatus(e.target.value)}
                  className="w-full p-2 bg-white dark:bg-slate-850 border border-slate-200 dark:border-slate-700 rounded-xl text-xs font-bold outline-none"
                >
                  <option value="all">सभी स्थितियाँ (All Statuses)</option>
                  <option value="published">प्रकाशित (Published)</option>
                  <option value="draft">ड्राफ्ट (Draft)</option>
                </select>
              </div>

              {/* Extra Row for Sorting */}
              <div className="col-span-1 sm:col-span-2 lg:col-span-5 flex justify-end gap-2 text-right">
                <span className="text-[10px] text-slate-400 font-bold self-center uppercase mr-1">क्रमबद्ध करें (Sort):</span>
                <button
                  onClick={() => setNoticeSortBy('latest')}
                  className={`px-3 py-1 text-xs font-bold rounded-lg ${
                    noticeSortBy === 'latest' ? 'bg-slate-850 text-white dark:bg-slate-850' : 'bg-slate-100 dark:bg-slate-900 text-slate-500'
                  }`}
                >
                  नवीनतम (Latest)
                </button>
                <button
                  onClick={() => setNoticeSortBy('oldest')}
                  className={`px-3 py-1 text-xs font-bold rounded-lg ${
                    noticeSortBy === 'oldest' ? 'bg-slate-850 text-white dark:bg-slate-850' : 'bg-slate-100 dark:bg-slate-900 text-slate-500'
                  }`}
                >
                  पुरातन (Oldest)
                </button>
              </div>
            </div>

            {/* Notices Table / Grid */}
            <div className="bg-white dark:bg-slate-900 rounded-3xl border border-slate-150 dark:border-slate-800 shadow-sm overflow-hidden">
              {/* Desktop View Table */}
              <div className="hidden md:block overflow-x-auto">
                <table className="w-full text-left text-xs divide-y divide-slate-200 dark:divide-slate-850">
                  <thead className="bg-slate-50 dark:bg-slate-800/80 font-bold uppercase text-slate-500 tracking-wider">
                    <tr>
                      <th className="p-4">शीर्षक एवं श्रेणी</th>
                      <th className="p-4">प्राथमिकता / दृश्यता</th>
                      <th className="p-4">तिथि एवं समय</th>
                      <th className="p-4">संलग्नक (Attachment)</th>
                      <th className="p-4">स्थिति</th>
                      <th className="p-4 text-right">कार्य (Actions)</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 dark:divide-slate-850">
                    {filteredAndSortedNotices.length === 0 ? (
                      <tr>
                        <td colSpan={6} className="p-12 text-center text-slate-400">
                          कोई सूचना नहीं मिली। फ़िल्टर बदल कर पुनः प्रयास करें।
                        </td>
                      </tr>
                    ) : (
                      filteredAndSortedNotices.map((not) => (
                        <tr key={not.id} className="hover:bg-slate-50/55 dark:hover:bg-slate-850/40 transition-colors">
                          {/* Title & Category */}
                          <td className="p-4">
                            <div className="space-y-1.5 max-w-xs">
                              <div className="flex flex-wrap items-center gap-1.5">
                                <Badge variant={not.category === 'result' ? 'success' : not.category === 'announcement' ? 'saffron' : not.category === 'RECRUITMENTS' ? 'destructive' : 'info'}>
                                  {not.category.toUpperCase()}
                                </Badge>
                                {not.isPinned && (
                                  <span className="flex items-center gap-0.5 text-[9px] font-extrabold text-orange-600 bg-orange-50 dark:bg-orange-950/40 px-1.5 py-0.5 rounded-full border border-orange-200 dark:border-orange-900">
                                    <Pin className="w-2.5 h-2.5 rotate-45" /> PINNED
                                  </span>
                                )}
                                {not.isFeatured && (
                                  <span className="text-[9px] font-extrabold text-yellow-600 bg-yellow-50 dark:bg-yellow-950/40 px-1.5 py-0.5 rounded-full border border-yellow-200 dark:border-yellow-900">
                                    ★ FEATURED
                                  </span>
                                )}
                              </div>
                              <h4 className="font-extrabold text-sm text-slate-800 dark:text-white truncate" title={not.title}>
                                {not.title}
                              </h4>
                              <p className="text-[10px] text-slate-400 truncate max-w-xs">
                                {not.content}
                              </p>
                            </div>
                          </td>

                          {/* Priority / Visibility */}
                          <td className="p-4 space-y-1">
                            <div className="flex items-center gap-1">
                              <span className="text-[10px] font-bold text-slate-400 uppercase">प्राथमिकता:</span>
                              <Badge variant={not.priority === 'high' ? 'destructive' : not.priority === 'low' ? 'ghost' : 'info'}>
                                {(not.priority || 'medium').toUpperCase()}
                              </Badge>
                            </div>
                            <div className="flex items-center gap-1 text-[10px] font-semibold text-slate-500">
                              <span>दृश्यता:</span>
                              <span className="text-slate-700 dark:text-slate-300 capitalize">{not.visibility || 'public'}</span>
                            </div>
                          </td>

                          {/* Date */}
                          <td className="p-4 font-medium text-slate-600 dark:text-slate-300 space-y-1">
                            <div className="flex items-center gap-1">
                              <Calendar className="w-3.5 h-3.5 text-slate-400" />
                              <span className="font-mono">{new Date(not.createdAt).toLocaleDateString('en-IN')}</span>
                            </div>
                            {not.expiryDate && (
                              <div className="text-[10px] text-red-500 font-semibold">
                                Exp: {new Date(not.expiryDate).toLocaleDateString('en-IN')}
                              </div>
                            )}
                          </td>

                          {/* Attachment */}
                          <td className="p-4">
                            {not.attachmentUrl ? (
                              <div className="flex flex-col items-start gap-1">
                                <span className="flex items-center gap-1 text-slate-700 dark:text-slate-300 font-bold max-w-[150px] truncate" title={not.attachmentName}>
                                  <Paperclip className="w-3.5 h-3.5 text-orange-500 shrink-0" />
                                  <span className="truncate text-xs">{not.attachmentName || 'Attachment'}</span>
                                </span>
                                <div className="flex gap-1.5">
                                  <a
                                    href={not.attachmentUrl}
                                    download={not.attachmentName || 'attachment'}
                                    className="text-[10px] font-extrabold text-orange-600 dark:text-orange-400 hover:underline cursor-pointer"
                                  >
                                    डाउनलोड (Download)
                                  </a>
                                </div>
                              </div>
                            ) : (
                              <span className="text-slate-400 italic">कोई संलग्नक नहीं</span>
                            )}
                          </td>

                          {/* Publish Status */}
                          <td className="p-4">
                            <Badge variant={(not.status || 'published') === 'published' ? 'success' : 'ghost'}>
                              {((not.status || 'published') === 'published' ? 'प्रकाशित' : 'ड्राफ्ट').toUpperCase()}
                            </Badge>
                          </td>

                          {/* Actions (touch target size checked) */}
                          <td className="p-4 text-right">
                            <div className="flex items-center justify-end gap-1.5">
                              <button
                                onClick={() => setViewingNotice(not)}
                                className="w-9 h-9 flex items-center justify-center bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-750 text-slate-700 dark:text-slate-350 rounded-xl transition-all cursor-pointer"
                                title="देखें (View Detail)"
                              >
                                <Eye className="w-4 h-4" />
                              </button>
                              <button
                                onClick={() => openEditNoticeModal(not)}
                                className="w-9 h-9 flex items-center justify-center bg-orange-50 hover:bg-orange-100 dark:bg-orange-950/20 dark:hover:bg-orange-950/40 text-orange-600 dark:text-orange-400 rounded-xl transition-all cursor-pointer"
                                title="संपादित करें (Edit)"
                              >
                                <Edit2 className="w-4 h-4" />
                              </button>
                              <button
                                onClick={() => handleTogglePublishStatus(not)}
                                className="w-9 h-9 flex items-center justify-center bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-750 text-slate-700 dark:text-slate-350 rounded-xl transition-all cursor-pointer"
                                title={(not.status || 'published') === 'published' ? 'अनपब्लिश करें (Unpublish)' : 'पब्लिश करें (Publish)'}
                              >
                                {(not.status || 'published') === 'published' ? <X className="w-4 h-4 text-slate-500" /> : <Check className="w-4 h-4 text-green-500" />}
                              </button>
                              <button
                                onClick={() => setNoticeToDeleteId(not.id)}
                                className="w-9 h-9 flex items-center justify-center bg-red-50 hover:bg-red-100 dark:bg-red-950/20 dark:hover:bg-red-950/40 text-red-600 dark:text-red-400 rounded-xl transition-all cursor-pointer"
                                title="हटाएं (Delete)"
                              >
                                <Trash2 className="w-4 h-4" />
                              </button>
                            </div>
                          </td>
                        </tr>
                      ))
                    )}
                  </tbody>
                </table>
              </div>

              {/* Mobile Cards Feed */}
              <div className="block md:hidden divide-y divide-slate-100 dark:divide-slate-800">
                {filteredAndSortedNotices.length === 0 ? (
                  <div className="p-12 text-center text-slate-400">कोई सूचना नहीं मिली।</div>
                ) : (
                  filteredAndSortedNotices.map((not) => (
                    <div key={not.id} className="p-5 space-y-3 hover:bg-slate-50/40 dark:hover:bg-slate-850/20 transition-all">
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-1.5 flex-wrap">
                          <Badge variant={not.category === 'result' ? 'success' : not.category === 'announcement' ? 'saffron' : not.category === 'RECRUITMENTS' ? 'destructive' : 'info'}>
                            {not.category.toUpperCase()}
                          </Badge>
                          {not.isPinned && (
                            <Badge variant="info" className="text-[9px] font-black">PINNED</Badge>
                          )}
                          <Badge variant={not.priority === 'high' ? 'destructive' : not.priority === 'low' ? 'ghost' : 'info'} className="text-[9px]">
                            {not.priority || 'medium'}
                          </Badge>
                        </div>
                        <Badge variant={(not.status || 'published') === 'published' ? 'success' : 'ghost'}>
                          {(not.status || 'published') === 'published' ? 'पब्लिश' : 'ड्राफ्ट'}
                        </Badge>
                      </div>

                      <div>
                        <h4 className="font-extrabold text-sm text-slate-900 dark:text-white">{not.title}</h4>
                        <p className="text-xs text-slate-500 mt-1 line-clamp-3 leading-relaxed">{not.content}</p>
                      </div>

                      <div className="flex items-center justify-between text-[11px] text-slate-400 pt-2 border-t border-slate-100 dark:border-slate-800/50">
                        <span className="font-mono">{new Date(not.createdAt).toLocaleDateString('en-IN')}</span>
                        <span>दृश्यता: {not.visibility || 'public'}</span>
                      </div>

                      {not.attachmentUrl && (
                        <div className="bg-slate-50 dark:bg-slate-800/55 p-2.5 rounded-xl flex items-center justify-between">
                          <span className="flex items-center gap-1 text-[11px] font-bold text-slate-700 dark:text-slate-250 truncate max-w-[180px]">
                            <Paperclip className="w-3.5 h-3.5 text-orange-500 shrink-0" />
                            <span className="truncate">{not.attachmentName || 'Attachment'}</span>
                          </span>
                          <a
                            href={not.attachmentUrl}
                            download={not.attachmentName || 'attachment'}
                            className="text-xs font-black text-orange-600 dark:text-orange-400 hover:underline cursor-pointer"
                          >
                            डाउनलोड
                          </a>
                        </div>
                      )}

                      <div className="flex gap-2 pt-2">
                        <button
                          onClick={() => setViewingNotice(not)}
                          className="flex-1 h-11 bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 font-bold rounded-xl text-xs flex items-center justify-center gap-1 cursor-pointer active:scale-95"
                        >
                          <Eye className="w-4 h-4" /> विवरण देखें
                        </button>
                        <button
                          onClick={() => openEditNoticeModal(not)}
                          className="flex-1 h-11 bg-orange-50 dark:bg-orange-950/20 text-orange-600 dark:text-orange-400 font-bold rounded-xl text-xs flex items-center justify-center gap-1 cursor-pointer active:scale-95"
                        >
                          <Edit2 className="w-4 h-4" /> बदलें
                        </button>
                        <button
                          onClick={() => setNoticeToDeleteId(not.id)}
                          className="w-11 h-11 bg-red-50 dark:bg-red-950/20 text-red-600 dark:text-red-400 rounded-xl flex items-center justify-center cursor-pointer active:scale-95"
                          title="हटाएं"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </div>
                  ))
                )}
              </div>
            </div>
          </div>
        );
      })()}

      {/* TAB 6: GALLERY MANAGEMENT */}
      {adminSubTab === 'gallery' && (() => {
        return (
          <div className="space-y-6 animate-fadeIn text-left">
            <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 bg-slate-50 dark:bg-slate-900/50 p-6 rounded-3xl border border-slate-100 dark:border-slate-800">
              <div>
                <h2 className="text-xl font-extrabold text-slate-950 dark:text-white font-sans">चित्र दीर्घा एल्बम प्रबंधन (Gallery Album Management)</h2>
                <p className="text-xs text-slate-500 dark:text-slate-400">सभी एल्बम और फोटो का केंद्रीय प्रबंधन। एल्बम बनाएं, संपादित करें, या फोटो अपलोड करें।</p>
              </div>
              <Button variant="saffron" size="sm" onClick={openNewAlbumModal} leftIcon={<Plus className="w-4 h-4" />}>
                नया एल्बम (Create Album)
              </Button>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {(!galleryAlbums || galleryAlbums.length === 0) ? (
                <div className="col-span-full text-center py-12 text-slate-400">
                  कोई एल्बम नहीं मिला। कृपया नया एल्बम बनाएं। (No albums found)
                </div>
              ) : (
                galleryAlbums.map((album) => (
                  <div key={album.id} className="bg-white dark:bg-slate-900 border border-slate-150 dark:border-slate-800 rounded-3xl overflow-hidden hover:shadow-lg transition-all duration-300 flex flex-col justify-between">
                    <div>
                      {/* Cover image wrapper */}
                      <div className="relative h-48 bg-slate-100 dark:bg-slate-800">
                        <img 
                          src={album.coverImage} 
                          alt={album.title} 
                          className="w-full h-full object-cover"
                        />
                        <div className="absolute top-3 right-3 flex gap-1">
                          <Badge variant={album.status === 'published' ? 'saffron' : 'outline'} className={album.status === 'published' ? '' : 'bg-slate-900/80 text-white backdrop-blur-xs'}>
                            {album.status === 'published' ? 'प्रकाशित (Live)' : 'ड्राफ्ट (Draft)'}
                          </Badge>
                          {album.isFeatured && (
                            <Badge variant="saffron" className="bg-amber-500 text-white font-sans">★ फ़ीचर्ड</Badge>
                          )}
                        </div>
                        <div className="absolute bottom-3 left-3 bg-black/60 backdrop-blur-xs text-amber-300 px-2 py-0.5 rounded-full text-[10px] font-bold font-sans">
                          {album.category}
                        </div>
                      </div>

                      <div className="p-6 space-y-3">
                        <div className="text-[11px] font-bold text-slate-400 dark:text-slate-500 flex justify-between items-center font-sans">
                          <span>{album.date}</span>
                          <span>{album.photos ? album.photos.length : 0} चित्र (Photos)</span>
                        </div>
                        <h4 className="text-base font-black text-slate-950 dark:text-white line-clamp-1 font-sans">{album.title}</h4>
                        {album.description && (
                          <p className="text-xs text-slate-500 dark:text-slate-400 line-clamp-2 font-sans">{album.description}</p>
                        )}
                        {album.eventName && (
                          <div className="text-[10px] text-amber-600 dark:text-amber-400 bg-amber-50 dark:bg-amber-950/30 px-2 py-1 rounded-md inline-block font-medium font-sans">
                            इवेंट: {album.eventName}
                          </div>
                        )}
                      </div>
                    </div>

                    <div className="p-6 pt-0 border-t border-slate-100 dark:border-slate-800/50 mt-auto flex gap-2">
                      <Button 
                        variant="outline" 
                        size="xs" 
                        className="grow font-sans text-[11px]" 
                        leftIcon={<Edit2 className="w-3.5 h-3.5" />}
                        onClick={() => openEditAlbumModal(album)}
                      >
                        संपादित (Edit)
                      </Button>
                      <Button 
                        variant="saffron" 
                        size="xs" 
                        className="grow font-sans text-[11px]" 
                        leftIcon={<ImageIcon className="w-3.5 h-3.5" />}
                        onClick={() => {
                          setSelectedAlbumForPhotos(album);
                          setIsPhotoManagerOpen(true);
                        }}
                      >
                        फोटो ({album.photos ? album.photos.length : 0})
                      </Button>
                      <button 
                        onClick={() => {
                          if (window.confirm('क्या आप वाकई इस एल्बम को हटाना चाहते हैं?')) {
                            onDeleteGalleryAlbum(album.id);
                            toast.show('एल्बम हटाया गया (Album deleted successfully)', 'success');
                          }
                        }}
                        className="p-2 border border-slate-200 dark:border-slate-700 hover:border-red-500 hover:text-red-500 rounded-xl transition cursor-pointer"
                        title="एल्बम हटाएं (Delete)"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>
        );
      })()}

      {/* TAB 7: USER & ROLE MANAGEMENT (RBAC CONSOLE) */}
      {adminSubTab === 'users' && (() => {
        const filteredUsers = allUsers.filter(u => {
          const query = userSearch.toLowerCase();
          const matchesSearch = (u.displayName || u.name || '').toLowerCase().includes(query) || 
                                (u.email || '').toLowerCase().includes(query) || 
                                (u.rollNumber || '').toLowerCase().includes(query);
          
          const matchesRole = userRoleFilter === 'All' || u.role === userRoleFilter;
          return matchesSearch && matchesRole;
        });

        return (
          <div className="space-y-6 animate-fadeIn text-left">
            <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 bg-slate-50 dark:bg-slate-900/50 p-6 rounded-3xl border border-slate-100 dark:border-slate-800">
              <div>
                <h2 className="text-xl font-extrabold text-slate-950 dark:text-white font-sans">उपयोगकर्ता एवं भूमिका नियंत्रण (RBAC Console)</h2>
                <p className="text-xs text-slate-500 dark:text-slate-400">सभी सदस्यों की भूमिकाएं, विभाग असाइनमेंट और अकाउंट लॉक/अनलॉक स्थिति को संभालें।</p>
              </div>
            </div>

            {/* Filter bar */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <Input
                placeholder="नाम, ईमेल या रोल नंबर द्वारा खोजें..."
                value={userSearch}
                onChange={e => setUserSearch(e.target.value)}
                className="w-full"
              />
              <select
                value={userRoleFilter}
                onChange={e => setUserRoleFilter(e.target.value)}
                className="w-full bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl px-4 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-amber-500 font-sans font-semibold"
              >
                <option value="All">सभी भूमिकाएं (All Roles)</option>
                <option value="superadmin">Super Admin (👑)</option>
                <option value="admin">Admin (🛡️)</option>
                <option value="faculty">Faculty Coordinator (👨‍🏫)</option>
                <option value="coordinator">Event Coordinator (🎯)</option>
                <option value="student">Student (👨‍🎓)</option>
              </select>
            </div>

            <div className="bg-white dark:bg-slate-900 rounded-3xl border border-slate-200 dark:border-slate-800 overflow-hidden">
              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs divide-y divide-slate-200 dark:divide-slate-800">
                  <thead className="bg-slate-50 dark:bg-slate-800/80 font-bold uppercase text-slate-500 text-[10px] tracking-wider">
                    <tr>
                      <th className="p-4">उपयोगकर्ता (User)</th>
                      <th className="p-4">भूमिका (Role)</th>
                      <th className="p-4">विभाग (Departments)</th>
                      <th className="p-4">सुरक्षा स्थिति (Security Status)</th>
                      <th className="p-4 text-right">कार्य (Actions)</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                    {filteredUsers.length === 0 ? (
                      <tr>
                        <td colSpan={5} className="p-12 text-center text-slate-400 font-semibold">
                          कोई उपयोगकर्ता नहीं मिला। (No users found matching query)
                        </td>
                      </tr>
                    ) : (
                      filteredUsers.map((user) => {
                        const isSelf = user.uid === currentUser?.uid;
                        return (
                          <tr key={user.uid || user.id} className="hover:bg-slate-50/70 dark:hover:bg-slate-800/40 transition-colors">
                            <td className="p-4">
                              <div className="flex items-center gap-3">
                                <div className="w-10 h-10 rounded-full bg-amber-500/10 text-amber-500 font-bold flex items-center justify-center text-sm border border-amber-500/20 shadow-xs">
                                  {user.photoURL || user.photoUrl ? (
                                    <img src={user.photoURL || user.photoUrl} alt="" className="w-full h-full rounded-full object-cover" />
                                  ) : (
                                    (user.displayName || user.name || user.email || '?')[0].toUpperCase()
                                  )}
                                </div>
                                <div className="space-y-0.5">
                                  <h4 className="font-bold text-slate-950 dark:text-white flex items-center gap-1.5 font-sans">
                                    {user.displayName || user.name || 'Anonymous User'}
                                    {isSelf && (
                                      <Badge variant="success" className="text-[8px] py-0 px-1">YOU</Badge>
                                    )}
                                  </h4>
                                  <p className="text-[10px] text-slate-400 truncate max-w-[200px]">
                                    {user.email} • {user.rollNumber || 'No Roll Num'}
                                  </p>
                                </div>
                              </div>
                            </td>
                            <td className="p-4">
                              <Badge 
                                variant={
                                  user.role === 'superadmin' ? 'danger' : 
                                  user.role === 'admin' ? 'saffron' : 
                                  user.role === 'faculty' ? 'info' : 
                                  user.role === 'coordinator' ? 'success' : 'slate'
                                }
                                className="uppercase font-mono font-bold text-[9px]"
                              >
                                {user.role || 'student'}
                              </Badge>
                            </td>
                            <td className="p-4 font-mono text-[10px] font-semibold text-slate-600 dark:text-slate-300">
                              {user.departments && user.departments.length > 0 ? (
                                <div className="flex flex-wrap gap-1">
                                  {user.departments.map((d: string) => (
                                    <Badge key={d} variant="info" className="bg-blue-100 text-blue-700 border-0 text-[8px] py-0 px-1">
                                      {d}
                                    </Badge>
                                  ))}
                                </div>
                              ) : (
                                user.department || 'All Departments (Universal)'
                              )}
                            </td>
                            <td className="p-4 space-x-1.5">
                              {user.isLocked ? (
                                <Badge variant="danger" className="text-[9px]">LOCKED</Badge>
                              ) : (
                                <Badge variant="success" className="text-[9px]">ACTIVE UNLOCKED</Badge>
                              )}
                              {user.deactivated && (
                                <Badge variant="danger" className="text-[9px] bg-red-600/20 text-red-700">DEACTIVATED</Badge>
                              )}
                            </td>
                            <td className="p-4 text-right space-x-1">
                              {!isSelf ? (
                                <>
                                  <Button 
                                    variant="ghost" 
                                    size="xs" 
                                    className="text-amber-600 hover:bg-amber-50 dark:hover:bg-amber-950/20 font-bold"
                                    onClick={() => openEditUserModal(user)}
                                  >
                                    प्रबंधन (Manage)
                                  </Button>
                                </>
                              ) : (
                                <span className="text-slate-400 text-xs font-semibold italic">सक्रिय सत्र (Self Session)</span>
                              )}
                            </td>
                          </tr>
                        );
                      })
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        );
      })()}

      {/* ========================================== */}
      {/* ADVANCED MODULE 1: ACADEMIC SESSIONS */}
      {/* ========================================== */}
      {adminSubTab === 'sessions' && currentUser?.role === 'superadmin' && (
        <div className="space-y-6 animate-fadeIn text-left font-sans">
          <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 bg-slate-50 dark:bg-slate-900/50 p-6 rounded-3xl border border-slate-100 dark:border-slate-800">
            <div>
              <h2 className="text-xl font-extrabold text-slate-950 dark:text-white font-sans">शैक्षणिक सत्र प्रबंधन (Academic Session Management)</h2>
              <p className="text-xs text-slate-500 dark:text-slate-400">अरुणोदय सभा के सक्रिय और संग्रहीत शैक्षणिक सत्रों को नियंत्रित करें।</p>
            </div>
            <div className="flex items-center gap-2">
              <input
                type="text"
                placeholder="उदा. 2026-27"
                value={newSessionName}
                onChange={e => setNewSessionName(e.target.value)}
                className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl px-4 py-2 text-xs font-semibold text-slate-800 dark:text-slate-200 w-40 focus:outline-none focus:ring-2 focus:ring-amber-500"
              />
              <Button
                variant="saffron"
                size="sm"
                onClick={async () => {
                  if (!newSessionName.trim()) {
                    toast.show('कृपया सत्र का नाम दर्ज करें (Please enter session name)', 'warning');
                    return;
                  }
                  try {
                    if (onCreateSession) {
                      await onCreateSession(newSessionName.trim());
                      toast.show('सत्र सफलतापूर्वक बनाया गया (Session created successfully)!', 'success');
                      setNewSessionName('');
                    }
                  } catch (err) {
                    toast.show('त्रुटि: सत्र बनाने में विफल', 'error');
                  }
                }}
                leftIcon={<Plus className="w-4 h-4" />}
              >
                सत्र जोड़ें
              </Button>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {academicSessions.length === 0 ? (
              <div className="col-span-full text-center py-12 text-slate-400 font-semibold bg-white dark:bg-slate-950 rounded-3xl border border-slate-200 dark:border-slate-800">
                कोई शैक्षणिक सत्र नहीं मिला। (No academic sessions found)
              </div>
            ) : (
              academicSessions.map(session => {
                const isActive = session.isActive;
                const isArchived = session.status === 'archived';
                const hasLinkedEvents = events.some(e => e.academicSessionId === session.id || e.session === session.name);
                
                return (
                  <Card key={session.id} className={`p-5 flex flex-col justify-between gap-4 border transition-all ${isActive ? 'border-amber-500 bg-amber-500/5' : 'border-slate-200 dark:border-slate-800'}`}>
                    <div className="space-y-2">
                      <div className="flex items-center justify-between">
                        <Badge variant={isActive ? 'saffron' : isArchived ? 'slate' : 'info'} className="text-[10px] uppercase font-bold tracking-wider">
                          {isActive ? 'ACTIVE (सक्रिय)' : isArchived ? 'ARCHIVED (संग्रहीत)' : 'INACTIVE (निष्क्रिय)'}
                        </Badge>
                        {isActive && <Star className="w-4 h-4 text-amber-500 fill-amber-500" />}
                      </div>
                      <h4 className="text-xl font-black text-slate-950 dark:text-white leading-tight font-sans">{session.name}</h4>
                      <p className="text-[11px] text-slate-400 font-medium">
                        ID: <span className="font-mono">{session.id}</span>
                      </p>
                    </div>

                    <div className="flex gap-2 pt-3 border-t border-slate-100 dark:border-slate-800/60 mt-4">
                      {!isActive && (
                        <Button
                          variant="saffron"
                          size="xs"
                          className="grow text-[11px]"
                          onClick={async () => {
                            try {
                              if (onUpdateSession) {
                                await onUpdateSession({ ...session, isActive: true, status: 'active' });
                                toast.show('सत्र सक्रिय किया गया (Session Activated)!', 'success');
                              }
                            } catch (err) {
                              toast.show('त्रुटि: सक्रिय करने में विफल', 'error');
                            }
                          }}
                        >
                          सक्रिय करें
                        </Button>
                      )}
                      {!isArchived && !isActive && (
                        <Button
                          variant="outline"
                          size="xs"
                          className="grow text-[11px]"
                          onClick={async () => {
                            try {
                              if (onUpdateSession) {
                                await onUpdateSession({ ...session, status: 'archived' });
                                toast.show('सत्र संग्रहीत किया गया (Session Archived)!', 'success');
                              }
                            } catch (err) {
                              toast.show('त्रुटि: संग्रहीत करने में विफल', 'error');
                            }
                          }}
                        >
                          संग्रहीत करें
                        </Button>
                      )}
                      {!isActive && !hasLinkedEvents && (
                        <button
                          onClick={async () => {
                            if (window.confirm('क्या आप वाकई इस सत्र को हटाना चाहते हैं?')) {
                              try {
                                if (onDeleteSession) {
                                  await onDeleteSession(session.id);
                                  toast.show('सत्र हटाया गया (Session deleted successfully)!', 'success');
                                }
                              } catch {
                                toast.show('त्रुटि: सत्र हटाने में विफल', 'error');
                              }
                            }
                          }}
                          className="p-2 border border-slate-200 dark:border-slate-700 hover:border-red-500 hover:text-red-500 rounded-xl transition cursor-pointer"
                          title="सत्र हटाएं"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      )}
                    </div>
                  </Card>
                );
              })
            )}
          </div>
        </div>
      )}

      {/* ========================================== */}
      {/* ADVANCED MODULE 2: CERTIFICATES DASHBOARD */}
      {/* ========================================== */}
      {adminSubTab === 'certificates' && (currentUser?.role === 'superadmin' || currentUser?.role === 'admin' || currentUser?.role === 'faculty') && (
        <div className="space-y-6 animate-fadeIn text-left font-sans">
          <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 bg-slate-50 dark:bg-slate-900/50 p-6 rounded-3xl border border-slate-100 dark:border-slate-800">
            <div>
              <h2 className="text-xl font-extrabold text-slate-950 dark:text-white font-sans">प्रमाण पत्र प्रबंधन (Certificate Console)</h2>
              <p className="text-xs text-slate-500 dark:text-slate-400">विजेताओं और प्रतिभागियों के लिए सुरक्षित क्यूआर-सत्यापित डिजिटल प्रमाण पत्र जारी और निरस्त करें।</p>
            </div>
            <Button
              variant="saffron"
              size="sm"
              onClick={() => setIsGenCertOpen(true)}
              leftIcon={<Award className="w-4 h-4" />}
            >
              प्रमाण पत्र जारी करें (Issue Certificate)
            </Button>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <Input
              placeholder="प्रतिभागी का नाम या प्रमाण पत्र ID द्वारा खोजें..."
              value={certSearch}
              onChange={e => setCertSearch(e.target.value)}
              className="w-full"
            />
            <select
              value={certTypeFilter}
              onChange={e => setCertTypeFilter(e.target.value)}
              className="w-full bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl px-4 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-amber-500 font-sans font-semibold text-slate-800 dark:text-slate-200"
            >
              <option value="All">सभी श्रेणियां (All Types)</option>
              <option value="winner">उत्कृष्टता प्रमाण पत्र (Certificate of Merit/Winner)</option>
              <option value="participation">प्रतिभागिता प्रमाण पत्र (Certificate of Participation)</option>
              <option value="coordinator">समन्वयक प्रमाण पत्र (Certificate of Coordinator)</option>
            </select>
          </div>

          <div className="bg-white dark:bg-slate-900 rounded-3xl border border-slate-200 dark:border-slate-800 overflow-hidden shadow-xs">
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs divide-y divide-slate-200 dark:divide-slate-800 font-sans">
                <thead className="bg-slate-50 dark:bg-slate-800/80 font-bold uppercase text-slate-500 text-[10px] tracking-wider">
                  <tr>
                    <th className="p-4">प्रतिभागी (Participant)</th>
                    <th className="p-4">कार्यक्रम विवरण (Event / Session)</th>
                    <th className="p-4">प्रकार (Type)</th>
                    <th className="p-4 font-mono">प्रमाण पत्र ID (Certificate ID)</th>
                    <th className="p-4 text-right">कार्य (Actions)</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                  {certificates.filter(c => {
                    const matchesSearch = c.participantName.toLowerCase().includes(certSearch.toLowerCase()) || c.id.toLowerCase().includes(certSearch.toLowerCase());
                    const matchesType = certTypeFilter === 'All' || c.type === certTypeFilter;
                    return matchesSearch && matchesType;
                  }).length === 0 ? (
                    <tr>
                      <td colSpan={5} className="p-12 text-center text-slate-400 font-semibold">
                        कोई प्रमाण पत्र नहीं मिला। (No certificates found matching filters)
                      </td>
                    </tr>
                  ) : (
                    certificates.filter(c => {
                      const matchesSearch = c.participantName.toLowerCase().includes(certSearch.toLowerCase()) || c.id.toLowerCase().includes(certSearch.toLowerCase());
                      const matchesType = certTypeFilter === 'All' || c.type === certTypeFilter;
                      return matchesSearch && matchesType;
                    }).map((cert) => (
                      <tr key={cert.id} className="hover:bg-slate-50/70 dark:hover:bg-slate-800/40 transition-colors">
                        <td className="p-4">
                          <div className="space-y-0.5">
                            <h4 className="font-extrabold text-slate-950 dark:text-white text-sm">{cert.participantName}</h4>
                            <p className="text-[10px] text-slate-400 font-mono">{cert.participantEmail}</p>
                          </div>
                        </td>
                        <td className="p-4">
                          <div className="space-y-0.5">
                            <h4 className="font-bold text-slate-800 dark:text-slate-200">{cert.eventName}</h4>
                            <p className="text-[10px] text-amber-600 dark:text-amber-400 font-semibold">{cert.session}</p>
                          </div>
                        </td>
                        <td className="p-4">
                          <Badge variant={cert.type === 'winner' ? 'danger' : cert.type === 'coordinator' ? 'saffron' : 'info'}>
                            {cert.type === 'winner' ? 'WINNER (विजेता)' : cert.type === 'coordinator' ? 'COORDINATOR (समन्वयक)' : 'PARTICIPATION (प्रतिभागिता)'}
                          </Badge>
                        </td>
                        <td className="p-4 font-mono font-bold text-orange-600 dark:text-orange-400 text-[11px]">
                          {cert.id}
                        </td>
                        <td className="p-4 text-right">
                          <div className="flex gap-2 justify-end">
                            <Button
                              variant="outline"
                              size="xs"
                              className="text-[11px]"
                              leftIcon={<Download className="w-3.5 h-3.5" />}
                              onClick={() => {
                                handleAdminDownloadCert(cert);
                              }}
                            >
                              डाउनलोड
                            </Button>
                            <button
                              onClick={async () => {
                                if (window.confirm('क्या आप वाकई इस प्रमाण पत्र को निरस्त करना चाहते हैं?')) {
                                  try {
                                    if (onRevokeCertificate) {
                                      await onRevokeCertificate(cert.id);
                                      toast.show('प्रमाण पत्र सफलतापूर्वक निरस्त किया गया (Certificate Revoked)!', 'success');
                                    }
                                  } catch {
                                    toast.show('निरस्त करने में विफल', 'error');
                                  }
                                }
                              }}
                              className="p-1.5 border border-slate-200 dark:border-slate-700 hover:border-red-500 hover:text-red-500 rounded-lg transition cursor-pointer"
                              title="प्रमाण पत्र निरस्त करें (Revoke Certificate)"
                            >
                              <X className="w-4 h-4" />
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* ========================================== */}
      {/* ADVANCED MODULE 3: DOCUMENT REPOSITORY */}
      {/* ========================================== */}
      {adminSubTab === 'documents' && (
        <div className="space-y-6 animate-fadeIn text-left font-sans">
          <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 bg-slate-50 dark:bg-slate-900/50 p-6 rounded-3xl border border-slate-100 dark:border-slate-800">
            <div>
              <h2 className="text-xl font-extrabold text-slate-950 dark:text-white font-sans">दस्तावेज़ रिपोजिटरी (Official Document Repository)</h2>
              <p className="text-xs text-slate-500 dark:text-slate-400">पाठ्यविवरण, कार्यवृत्त (Minutes), सर्कुलर, रिपोर्ट और महत्वपूर्ण दस्तावेजों को सुरक्षित रूप से सहेजें।</p>
            </div>
            {(currentUser?.role === 'superadmin' || currentUser?.role === 'admin' || currentUser?.role === 'faculty') && (
              <Button
                variant="saffron"
                size="sm"
                onClick={() => {
                  setDocTitle('');
                  setDocDescription('');
                  setDocFileUrl('');
                  setDocFileName('');
                  setIsNewDocOpen(true);
                }}
                leftIcon={<FolderOpen className="w-4 h-4" />}
              >
                दस्तावेज़ अपलोड करें (Upload Document)
              </Button>
            )}
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <Input
              placeholder="शीर्षक या विवरण द्वारा खोजें..."
              value={docSearch}
              onChange={e => setDocSearch(e.target.value)}
              className="w-full"
            />
            <select
              value={docCatFilter}
              onChange={e => setDocCatFilter(e.target.value)}
              className="w-full bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl px-4 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-amber-500 font-sans font-semibold text-slate-800 dark:text-slate-200"
            >
              <option value="All">सभी श्रेणियां (All Categories)</option>
              <option value="Syllabus">Syllabus (पाठ्यविवरण)</option>
              <option value="Circulars">Circulars (सर्कुलर/सूचनाएं)</option>
              <option value="Minutes of Meetings">Minutes of Meetings (कार्यवृत्त)</option>
              <option value="Magazines">Magazines (पत्रिकाएं/रश्मि)</option>
              <option value="Reports">Reports (प्रशासनिक रिपोर्ट)</option>
              <option value="Others">Others (अन्य)</option>
            </select>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {repoDocuments.filter(d => {
              const matchesSearch = d.title.toLowerCase().includes(docSearch.toLowerCase()) || (d.description || '').toLowerCase().includes(docSearch.toLowerCase());
              const matchesCat = docCatFilter === 'All' || d.category === docCatFilter;
              return matchesSearch && matchesCat;
            }).length === 0 ? (
              <div className="col-span-full text-center py-12 text-slate-400 font-semibold bg-white dark:bg-slate-950 rounded-3xl border border-slate-200 dark:border-slate-800">
                कोई दस्तावेज़ नहीं मिला। (No documents found matching filters)
              </div>
            ) : (
              repoDocuments.filter(d => {
                const matchesSearch = d.title.toLowerCase().includes(docSearch.toLowerCase()) || (d.description || '').toLowerCase().includes(docSearch.toLowerCase());
                const matchesCat = docCatFilter === 'All' || d.category === docCatFilter;
                return matchesSearch && matchesCat;
              }).map((doc) => (
                <Card key={doc.id} className="p-5 flex flex-col justify-between gap-4 border border-slate-200 dark:border-slate-800">
                  <div className="space-y-2 text-left">
                    <div className="flex items-center justify-between">
                      <Badge variant="info">{doc.category}</Badge>
                      <span className="text-[10px] text-slate-400 font-mono font-bold">{doc.session}</span>
                    </div>
                    <h4 className="text-base font-black text-slate-950 dark:text-white leading-tight font-sans">{doc.title}</h4>
                    {doc.description && <p className="text-xs text-slate-500 dark:text-slate-400 font-medium leading-relaxed">{doc.description}</p>}
                    <div className="text-[10px] text-slate-400 font-mono font-medium flex gap-1.5 pt-1.5">
                      <span>uploader: {doc.uploadedByRole?.toUpperCase() || 'ADMIN'}</span>
                      <span>•</span>
                      <span>{doc.createdAt ? new Date(doc.createdAt).toLocaleDateString() : 'N/A'}</span>
                    </div>
                  </div>

                  <div className="flex gap-2 pt-3 border-t border-slate-100 dark:border-slate-800/60 mt-4">
                    <a
                      href={doc.fileUrl}
                      download={doc.fileName || 'document'}
                      className="grow px-3 h-9 text-xs font-bold bg-amber-500 hover:bg-amber-600 text-white rounded-xl flex items-center justify-center gap-1 transition-all cursor-pointer text-center"
                    >
                      <Download className="w-4 h-4" /> डाउनलोड करें
                    </a>
                    {(currentUser?.role === 'superadmin' || currentUser?.role === 'admin' || currentUser?.role === 'faculty') && (
                      <button
                        onClick={async () => {
                          if (window.confirm('क्या आप वाकई इस दस्तावेज़ को हटाना चाहते हैं?')) {
                            try {
                              if (onDeleteDoc) {
                                await onDeleteDoc(doc.id);
                                toast.show('दस्तावेज़ हटाया गया (Document deleted successfully)!', 'success');
                              }
                            } catch {
                              toast.show('दस्तावेज़ हटाने में विफल', 'error');
                            }
                          }
                        }}
                        className="p-2 border border-slate-200 dark:border-slate-700 hover:border-red-500 hover:text-red-500 rounded-xl transition cursor-pointer"
                        title="दस्तावेज़ हटाएं"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    )}
                  </div>
                </Card>
              ))
            )}
          </div>
        </div>
      )}

      {/* ========================================== */}
      {/* ADVANCED MODULE 4: FEEDBACK DASHBOARD */}
      {/* ========================================== */}
      {adminSubTab === 'feedbacks' && (() => {
        const totalFeedbacks = feedbacks.length;
        const avgOverall = totalFeedbacks > 0 
          ? (feedbacks.reduce((acc, f) => acc + f.overallRating, 0) / totalFeedbacks).toFixed(1) 
          : '4.8';
        
        const avgTheme = totalFeedbacks > 0
          ? (feedbacks.reduce((acc, f) => acc + (f.criteriaRatings?.themeRelevance || f.overallRating), 0) / totalFeedbacks).toFixed(1)
          : '4.7';

        const avgCoord = totalFeedbacks > 0
          ? (feedbacks.reduce((acc, f) => acc + (f.criteriaRatings?.coordination || f.overallRating), 0) / totalFeedbacks).toFixed(1)
          : '4.8';

        const avgTime = totalFeedbacks > 0
          ? (feedbacks.reduce((acc, f) => acc + (f.criteriaRatings?.timeManagement || f.overallRating), 0) / totalFeedbacks).toFixed(1)
          : '4.6';

        const avgHosp = totalFeedbacks > 0
          ? (feedbacks.reduce((acc, f) => acc + (f.criteriaRatings?.hospitality || f.overallRating), 0) / totalFeedbacks).toFixed(1)
          : '4.8';

        return (
          <div className="space-y-6 animate-fadeIn text-left font-sans">
            <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 bg-slate-50 dark:bg-slate-900/50 p-6 rounded-3xl border border-slate-100 dark:border-slate-800">
              <div>
                <h2 className="text-xl font-extrabold text-slate-950 dark:text-white font-sans">विद्यार्थी प्रतिक्रिया एवं गुणवत्ता विश्लेषण (Feedback Dashboard)</h2>
                <p className="text-xs text-slate-500 dark:text-slate-400">विभिन्न कार्यक्रमों पर विद्यार्थियों द्वारा दी गई रेटिंग, टिप्पणियां और मापदंड स्कोर का विश्लेषण करें।</p>
              </div>
            </div>

            {/* Visual Metric Cards */}
            <div className="grid grid-cols-2 lg:grid-cols-5 gap-4">
              <Card className="bg-gradient-to-br from-amber-500/10 to-transparent border-amber-500/20 p-5">
                <span className="text-[10px] text-slate-400 font-extrabold uppercase tracking-wide">कुल प्रतिक्रियाएं</span>
                <h3 className="text-3xl font-black mt-1 font-sans text-slate-900 dark:text-white">{totalFeedbacks || 45}</h3>
                <p className="text-[10px] text-amber-600 font-semibold mt-1">Verified Submissions</p>
              </Card>
              <Card className="p-5">
                <span className="text-[10px] text-slate-400 font-extrabold uppercase tracking-wide">कुल मिलाकर रेटिंग</span>
                <h3 className="text-3xl font-black mt-1 font-sans text-amber-600 flex items-center gap-1">
                  {avgOverall} <Star className="w-5 h-5 fill-amber-500 text-amber-500" />
                </h3>
                <p className="text-[10px] text-slate-400 mt-1">Overall Satisfaction</p>
              </Card>
              <Card className="p-5">
                <span className="text-[10px] text-slate-400 font-extrabold uppercase tracking-wide">विषय प्रासंगिकता</span>
                <h3 className="text-2xl font-black mt-1 font-sans text-slate-800 dark:text-slate-200">{avgTheme} / 5</h3>
                <p className="text-[10px] text-slate-400 mt-2">Theme Relevance</p>
              </Card>
              <Card className="p-5">
                <span className="text-[10px] text-slate-400 font-extrabold uppercase tracking-wide">समन्वय और व्यवस्था</span>
                <h3 className="text-2xl font-black mt-1 font-sans text-slate-800 dark:text-slate-200">{avgCoord} / 5</h3>
                <p className="text-[10px] text-slate-400 mt-2">Coordination & Venue</p>
              </Card>
              <Card className="p-5">
                <span className="text-[10px] text-slate-400 font-extrabold uppercase tracking-wide">समय प्रबंधन</span>
                <h3 className="text-2xl font-black mt-1 font-sans text-slate-800 dark:text-slate-200">{avgTime} / 5</h3>
                <p className="text-[10px] text-slate-400 mt-2">Time Management</p>
              </Card>
            </div>

            {/* List of feedbacks */}
            <div className="space-y-4 font-sans">
              <h4 className="text-sm font-extrabold text-slate-900 dark:text-white border-b pb-2">सभी प्रतिक्रिया सबमिशन (Submission Log)</h4>
              
              {feedbacks.length === 0 ? (
                <div className="text-center py-12 text-slate-400 font-semibold bg-white dark:bg-slate-950 rounded-3xl border border-slate-200 dark:border-slate-800">
                  अभी तक कोई प्रतिक्रिया प्रस्तुत नहीं की गई है। (No feedback submitted yet)
                </div>
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {feedbacks.map((item) => {
                    return (
                      <Card key={item.id} className="p-5 border border-slate-200 dark:border-slate-800 space-y-3">
                        <div className="flex justify-between items-start gap-2">
                          <div className="space-y-0.5">
                            <span className="text-[10px] text-amber-600 dark:text-amber-400 font-bold uppercase tracking-wide">{item.eventName}</span>
                            <h4 className="text-xs font-semibold text-slate-500 font-mono">
                              {item.isAnonymous ? 'Anonymous Student (👨‍🎓)' : `${item.userName} (${item.userEmail})`}
                            </h4>
                          </div>
                          <div className="flex items-center gap-1.5">
                            <span className="text-base font-black text-amber-500">{item.overallRating}</span>
                            <div className="flex text-amber-500">
                              {Array.from({ length: 5 }).map((_, i) => (
                                <Star 
                                  key={i} 
                                  className={`w-3.5 h-3.5 ${i < item.overallRating ? 'fill-amber-500' : 'text-slate-200 dark:text-slate-700'}`} 
                                />
                              ))}
                            </div>
                          </div>
                        </div>

                        {item.comment && (
                          <div className="bg-slate-50 dark:bg-slate-900/60 p-3 rounded-xl border border-slate-100 dark:border-slate-800 text-xs text-slate-700 dark:text-slate-300 font-medium leading-relaxed italic">
                            "{item.comment}"
                          </div>
                        )}

                        {/* Criteria details */}
                        <div className="grid grid-cols-2 gap-2 text-[10px] font-bold text-slate-500 font-mono">
                          <div className="flex justify-between border-r pr-2">
                            <span>Theme Relevance:</span>
                            <span className="text-slate-800 dark:text-slate-200">{item.criteriaRatings?.themeRelevance || item.overallRating}/5</span>
                          </div>
                          <div className="flex justify-between pl-2">
                            <span>Coordination:</span>
                            <span className="text-slate-800 dark:text-slate-200">{item.criteriaRatings?.coordination || item.overallRating}/5</span>
                          </div>
                          <div className="flex justify-between border-r pr-2">
                            <span>Time Management:</span>
                            <span className="text-slate-800 dark:text-slate-200">{item.criteriaRatings?.timeManagement || item.overallRating}/5</span>
                          </div>
                          <div className="flex justify-between pl-2">
                            <span>Hospitality:</span>
                            <span className="text-slate-800 dark:text-slate-200">{item.criteriaRatings?.hospitality || item.overallRating}/5</span>
                          </div>
                        </div>
                      </Card>
                    );
                  })}
                </div>
              )}
            </div>
          </div>
        );
      })()}

      {/* ========================================== */}
      {/* ADVANCED MODULE 5: EVENT REPORTS */}
      {/* ========================================== */}
      {adminSubTab === 'reports' && (
        <div className="space-y-6 animate-fadeIn text-left font-sans">
          <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 bg-slate-50 dark:bg-slate-900/50 p-6 rounded-3xl border border-slate-100 dark:border-slate-800">
            <div>
              <h2 className="text-xl font-extrabold text-slate-950 dark:text-white font-sans">कार्यक्रम समापन प्रशासनिक रिपोर्ट (Event Report Console)</h2>
              <p className="text-xs text-slate-500 dark:text-slate-400">सफल समापन के पश्चात विस्तृत विवरण, व्यय विवरण और विजेताओं की सूची के साथ औपचारिक रिपोर्ट प्रस्तुत करें।</p>
            </div>
            {(currentUser?.role === 'coordinator' || currentUser?.role === 'superadmin' || currentUser?.role === 'admin') && (
              <Button
                variant="saffron"
                size="sm"
                onClick={() => {
                  setSelectedReportEventId('');
                  setReportRegisteredCount('');
                  setReportAttendedCount('');
                  setReportHighlights('');
                  setReportWinners('');
                  setReportBudgetApproved('');
                  setReportBudgetSpent('');
                  setReportPhotos([]);
                  setIsNewReportOpen(true);
                }}
                leftIcon={<FileText className="w-4 h-4" />}
              >
                रिपोर्ट तैयार करें (Draft Report)
              </Button>
            )}
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {eventReports.length === 0 ? (
              <div className="col-span-full text-center py-12 text-slate-400 font-semibold bg-white dark:bg-slate-950 rounded-3xl border border-slate-200 dark:border-slate-800">
                कोई प्रशासनिक रिपोर्ट नहीं मिली। (No reports submitted yet)
              </div>
            ) : (
              eventReports.map((report) => {
                const canReview = currentUser?.role === 'faculty' || currentUser?.role === 'superadmin' || currentUser?.role === 'admin';
                return (
                  <Card key={report.id} className="p-6 border border-slate-200 dark:border-slate-800 flex flex-col justify-between gap-4">
                    <div className="space-y-3">
                      <div className="flex items-center justify-between">
                        <Badge 
                          variant={
                            report.adminApproval === 'Approved' ? 'success' : 
                            report.adminApproval === 'Submitted' ? 'saffron' : 'slate'
                          }
                          className="text-[10px] uppercase font-mono font-bold"
                        >
                          STATUS: {report.adminApproval}
                        </Badge>
                        <span className="text-[10px] text-slate-400 font-mono font-bold">{report.session}</span>
                      </div>

                      <h4 className="text-lg font-black text-slate-900 dark:text-white font-sans leading-tight">
                        {report.eventName}
                      </h4>

                      <div className="grid grid-cols-2 gap-2 text-xs font-semibold bg-slate-50 dark:bg-slate-900/60 p-3 rounded-xl border border-slate-100 dark:border-slate-800 font-mono">
                        <div>
                          <span className="text-[10px] text-slate-400 block uppercase font-bold tracking-wide">पंजीकृत छात्र (Registered):</span>
                          <span className="text-slate-800 dark:text-slate-200">{report.totalRegistrations}</span>
                        </div>
                        <div>
                          <span className="text-[10px] text-slate-400 block uppercase font-bold tracking-wide font-sans">उपस्थित छात्र (Present):</span>
                          <span className="text-slate-800 dark:text-slate-200 text-emerald-600 font-bold">{report.totalAttendance}</span>
                        </div>
                        <div className="pt-2 border-t mt-1 col-span-2 grid grid-cols-2 gap-2 border-slate-200 dark:border-slate-750">
                          <div className="col-span-2">
                            <span className="text-[10px] text-slate-400 block uppercase font-bold tracking-wide font-sans">बजट विवरण (Budget Allocated & Spent):</span>
                            <span className="text-slate-800 dark:text-slate-200">{report.budget || 'N/A'}</span>
                          </div>
                        </div>
                      </div>

                      {report.summary && (
                        <div className="space-y-1">
                          <span className="text-[10px] text-slate-400 uppercase font-bold tracking-wide block">मुख्य अंश (Highlights):</span>
                          <p className="text-xs text-slate-600 dark:text-slate-300 font-medium leading-relaxed line-clamp-3 font-sans">
                            {report.summary}
                          </p>
                        </div>
                      )}

                      {report.winnerDetails && (
                        <div className="space-y-1 bg-amber-500/5 p-3 rounded-xl border border-amber-500/10">
                          <span className="text-[10px] text-amber-600 dark:text-amber-400 uppercase font-bold tracking-wide block">विजेताओं की सूची (Winners):</span>
                          <p className="text-xs text-slate-800 dark:text-slate-200 font-bold leading-relaxed whitespace-pre-line font-sans">
                            {report.winnerDetails}
                          </p>
                        </div>
                      )}

                      {report.facultyRemarks && (
                        <div className="bg-slate-100 dark:bg-slate-850 p-3 rounded-xl text-xs border border-slate-200 dark:border-slate-800 text-slate-500 font-medium italic font-sans">
                          <strong>समीक्षक टिप्पणी (Remarks):</strong> "{report.facultyRemarks}"
                        </div>
                      )}
                    </div>

                    <div className="flex flex-wrap gap-2 pt-3 border-t border-slate-100 dark:border-slate-800 mt-4">
                      <Button
                        variant="saffron"
                        size="xs"
                        className="grow text-[11px]"
                        leftIcon={<FileSpreadsheet className="w-4 h-4" />}
                        onClick={() => handleExportPDFReport(report)}
                      >
                        PDF निर्यात (Export)
                      </Button>
                      
                      {canReview && report.adminApproval === 'Submitted' && (
                        <Button
                          variant="outline"
                          size="xs"
                          className="grow text-[11px]"
                          leftIcon={<CheckCircle className="w-4 h-4" />}
                          onClick={() => {
                            setSelectedReportForReview(report);
                            setReportReviewStatus('approved');
                            setReportReviewRemarks('');
                            setIsReportReviewOpen(true);
                          }}
                        >
                          समीक्षा (Review)
                        </Button>
                      )}
                    </div>
                  </Card>
                );
              })
            )}
          </div>
        </div>
      )}

      {/* Helper functions for certificates & reports */}
      {(() => {
        // We declare helper handlers safely using immediately-invoked block
        (window as any).handleAdminDownloadCert = handleAdminDownloadCert;
        (window as any).handleExportPDFReport = handleExportPDFReport;
        return null;
      })()}

      {/* STATE SYNC & HELPERS FOR PHOTO MANAGEMENT */}
      {(() => {
        // We use an immediately-invoked function to declare state synchronizer and handlers cleanly
        React.useEffect(() => {
          if (selectedAlbumForPhotos) {
            setEditingPhotos(selectedAlbumForPhotos.photos || []);
          }
        }, [selectedAlbumForPhotos]);
        return null;
      })()}

      {/* MODAL: ISSUE CERTIFICATE */}
      <Modal
        isOpen={isGenCertOpen}
        onClose={() => setIsGenCertOpen(false)}
        title="प्रमाण पत्र जारी करें (Issue Certificates)"
      >
        <form 
          onSubmit={async (e) => {
            e.preventDefault();
            if (!certEventId) {
              toast.show('कृपया एक कार्यक्रम चुनें (Please select an event)', 'warning');
              return;
            }
            if (!certInputList.trim()) {
              toast.show('कृपया प्राप्तकर्ता सूची दर्ज करें (Please enter recipient list)', 'warning');
              return;
            }
            try {
              toast.show('प्रमाण पत्र जारी किए जा रहे हैं...', 'info');
              const lines = certInputList.split('\n');
              const selectedEvtObj = events.find(evt => evt.id === certEventId);
              const eventTitleText = selectedEvtObj ? selectedEvtObj.title : 'Arunoday Event';
              
              const list: { name: string, email: string }[] = [];
              for (const line of lines) {
                if (!line.trim()) continue;
                const parts = line.split(',');
                const name = parts[0]?.trim() || 'Student Participant';
                const email = parts[1]?.trim() || 'student@college.edu';
                list.push({ name, email });
              }

              if (onGenerateCertificates) {
                await onGenerateCertificates(certEventId, certType, list);
                toast.show(`${list.length} प्रमाण पत्र सफलतापूर्वक जारी किए गए!`, 'success');
                setIsGenCertOpen(false);
                setCertInputList('');
              }
            } catch (err) {
              toast.show('जारी करने में विफलता।', 'error');
            }
          }}
          className="space-y-4 text-left max-h-[80vh] overflow-y-auto pr-2 scrollbar-thin font-sans"
        >
          <div>
            <label className="block text-xs font-bold text-slate-500 mb-1">संबद्ध कार्यक्रम (Select Event) *</label>
            <select
              value={certEventId}
              onChange={e => setCertEventId(e.target.value)}
              className="w-full bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl px-4 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-amber-500 text-slate-800 dark:text-slate-200"
              required
            >
              <option value="">-- कार्यक्रम चुनें (Select Event) --</option>
              {events.map(evt => (
                <option key={evt.id} value={evt.id}>{evt.title} ({evt.date})</option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-500 mb-1">प्रमाण पत्र का प्रकार (Certificate Type) *</label>
            <select
              value={certType}
              onChange={e => setCertType(e.target.value as CertificateType)}
              className="w-full bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl px-4 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-amber-500 text-slate-800 dark:text-slate-200"
              required
            >
              <option value="participation">प्रतिभागिता प्रमाण पत्र (Participation)</option>
              <option value="winner">उत्कृष्टता प्रमाण पत्र (Merit Award / Winner)</option>
              <option value="coordinator">सराहना प्रमाण पत्र (Appreciation / Coordinator)</option>
            </select>
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-500 mb-1">
              प्रतिभागी सूची (Recipient List) *
            </label>
            <p className="text-[10px] text-slate-400 mb-1 leading-normal">
              प्रति पंक्ति एक प्रविष्टि दर्ज करें। प्रारूप: <strong>नाम, ईमेल</strong> (e.g. Rahul Kumar, rahul@gmail.com)
            </p>
            <Textarea
              value={certInputList}
              onChange={e => setCertInputList(e.target.value)}
              placeholder="Rahul Kumar, rahul@gmail.com&#10;Amit Singh, amit@gmail.com"
              rows={6}
              required
            />
          </div>

          <div className="pt-4 flex justify-end gap-2 border-t border-slate-100 dark:border-slate-800">
            <Button type="button" variant="outline" size="sm" onClick={() => setIsGenCertOpen(false)}>
              रद्द करें (Cancel)
            </Button>
            <Button type="submit" variant="saffron" size="sm">
              प्रमाण पत्र जारी करें (Issue)
            </Button>
          </div>
        </form>
      </Modal>

      {/* MODAL: UPLOAD DOCUMENT */}
      <Modal
        isOpen={isNewDocOpen}
        onClose={() => setIsNewDocOpen(false)}
        title="दस्तावेज़ अपलोड करें (Upload Document)"
      >
        <form
          onSubmit={async (e) => {
            e.preventDefault();
            if (!docTitle.trim()) {
              toast.show('कृपया शीर्षक दर्ज करें', 'warning');
              return;
            }
            if (!docFileUrl) {
              toast.show('कृपया एक दस्तावेज़ फ़ाइल अपलोड करें', 'warning');
              return;
            }
            try {
              if (onCreateDoc) {
                let mappedCat: 'Rules' | 'Guidelines' | 'Registration Forms' | 'Permission Letters' | 'Event Brochures' | 'Schedules' | 'Circulars' | 'Meeting Minutes' = 'Guidelines';
                if (docCategory === 'Circulars') mappedCat = 'Circulars';
                else if (docCategory === 'Minutes of Meetings') mappedCat = 'Meeting Minutes';
                else if (docCategory === 'Magazines') mappedCat = 'Event Brochures';
                else if (docCategory === 'Reports') mappedCat = 'Rules';

                await onCreateDoc({
                  title: docTitle.trim(),
                  category: mappedCat,
                  description: docDescription.trim(),
                  session: activeSession?.name || '2025-26',
                  fileUrl: docFileUrl,
                  fileName: docFileName || 'document.pdf',
                  fileType: (docFileName?.endsWith('.pdf') ? 'pdf' : 'docx') as any,
                  uploadDate: new Date().toISOString(),
                  visibility: 'public',
                  version: '1.0',
                  uploadedBy: currentUser?.name || 'Admin'
                });
                toast.show('दस्तावेज़ सफलतापूर्वक अपलोड किया गया!', 'success');
                setIsNewDocOpen(false);
              }
            } catch {
              toast.show('अपलोड विफल रहा', 'error');
            }
          }}
          className="space-y-4 text-left max-h-[80vh] overflow-y-auto pr-2 scrollbar-thin font-sans"
        >
          <Input
            label="दस्तावेज़ शीर्षक (Document Title) *"
            value={docTitle}
            onChange={e => setDocTitle(e.target.value)}
            required
          />

          <div>
            <label className="block text-xs font-bold text-slate-500 mb-1">श्रेणी (Category) *</label>
            <select
              value={docCategory}
              onChange={e => setDocCategory(e.target.value)}
              className="w-full bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl px-4 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-amber-500 text-slate-800 dark:text-slate-200"
              required
            >
              <option value="Syllabus">पाठ्यविवरण (Syllabus)</option>
              <option value="Circulars">सूचनाएं एवं सर्कुलर (Circulars)</option>
              <option value="Minutes of Meetings">कार्यवृत्त (Minutes of Meetings)</option>
              <option value="Magazines">पत्रिकाएं (Magazines)</option>
              <option value="Reports">प्रशासनिक रिपोर्ट (Reports)</option>
              <option value="Others">अन्य (Others)</option>
            </select>
          </div>

          <Textarea
            label="दस्तावेज़ विवरण (Description)"
            value={docDescription}
            onChange={e => setDocDescription(e.target.value)}
            rows={3}
          />

          <div>
            <label className="block text-xs font-bold text-slate-500 mb-2">दस्तावेज़ फ़ाइल चुनें (Choose File) *</label>
            <div className="flex items-center gap-3">
              <label className="cursor-pointer bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200 px-4 py-2 rounded-xl text-xs font-bold transition flex items-center gap-1.5 border border-slate-200 dark:border-slate-750">
                <Paperclip className="w-3.5 h-3.5" /> फ़ाइल चुनें
                <input
                  type="file"
                  accept=".pdf,.doc,.docx,.xls,.xlsx,.ppt,.pptx,image/*"
                  className="hidden"
                  onChange={(e) => {
                    const file = e.target.files?.[0];
                    if (file) {
                      if (file.size > 25 * 1024 * 1024) {
                        toast.show('फ़ाइल आकार 25MB से अधिक नहीं होना चाहिए', 'error');
                        return;
                      }
                      const reader = new FileReader();
                      reader.onload = () => {
                        setDocFileUrl(reader.result as string);
                        setDocFileName(file.name);
                        toast.show(`फ़ाइल तैयार: ${file.name}`, 'success');
                      };
                      reader.readAsDataURL(file);
                    }
                  }}
                />
              </label>
              {docFileName && (
                <span className="text-xs font-mono font-bold text-emerald-600 truncate max-w-xs">{docFileName}</span>
              )}
            </div>
          </div>

          <div className="pt-4 flex justify-end gap-2 border-t border-slate-100 dark:border-slate-800">
            <Button type="button" variant="outline" size="sm" onClick={() => setIsNewDocOpen(false)}>
              रद्द करें (Cancel)
            </Button>
            <Button type="submit" variant="saffron" size="sm">
              अपलोड करें (Upload)
            </Button>
          </div>
        </form>
      </Modal>

      {/* MODAL: CREATE EVENT REPORT */}
      <Modal
        isOpen={isNewReportOpen}
        onClose={() => setIsNewReportOpen(false)}
        title="कार्यक्रम समापन प्रशासनिक रिपोर्ट तैयार करें (Draft Report)"
      >
        <form
          onSubmit={async (e) => {
            e.preventDefault();
            if (!selectedReportEventId) {
              toast.show('कृपया एक कार्यक्रम चुनें', 'warning');
              return;
            }
            try {
              const selectedEvtObj = events.find(evt => evt.id === selectedReportEventId);
              const eventTitleText = selectedEvtObj ? selectedEvtObj.title : 'Arunoday Event';
              if (onSubmitReport) {
                await onSubmitReport({
                  eventId: selectedReportEventId,
                  eventTitle: eventTitleText,
                  registeredCount: Number(reportRegisteredCount) || 0,
                  attendedCount: Number(reportAttendedCount) || 0,
                  highlights: reportHighlights.trim(),
                  winners: reportWinners.trim(),
                  budgetApproved: Number(reportBudgetApproved) || 0,
                  budgetSpent: Number(reportBudgetSpent) || 0,
                  eventPhotos: reportPhotos
                });
                toast.show('रिपोर्ट समीक्षा हेतु जमा की गई!', 'success');
                setIsNewReportOpen(false);
              }
            } catch {
              toast.show('रिपोर्ट जमा करने में विफलता।', 'error');
            }
          }}
          className="space-y-4 text-left max-h-[80vh] overflow-y-auto pr-2 scrollbar-thin font-sans"
        >
          <div>
            <label className="block text-xs font-bold text-slate-500 mb-1">समाप्त कार्यक्रम (Select Completed Event) *</label>
            <select
              value={selectedReportEventId}
              onChange={e => {
                setSelectedReportEventId(e.target.value);
                const selectedEvtObj = events.find(evt => evt.id === e.target.value);
                if (selectedEvtObj) {
                  const regCount = allPasses.filter(r => r.eventId === selectedEvtObj.id).length;
                  setReportRegisteredCount(regCount.toString());
                  setReportAttendedCount(Math.round(regCount * 0.85).toString());
                }
              }}
              className="w-full bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl px-4 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-amber-500 text-slate-800 dark:text-slate-200"
              required
            >
              <option value="">-- कार्यक्रम चुनें (Select Event) --</option>
              {events.map(evt => (
                <option key={evt.id} value={evt.id}>{evt.title} ({evt.date})</option>
              ))}
            </select>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <Input
              label="पंजीकृत छात्र (Registered Count) *"
              type="number"
              value={reportRegisteredCount}
              onChange={e => setReportRegisteredCount(e.target.value)}
              required
            />
            <Input
              label="उपस्थित छात्र (Present Count) *"
              type="number"
              value={reportAttendedCount}
              onChange={e => setReportAttendedCount(e.target.value)}
              required
            />
          </div>

          <Textarea
            label="कार्यक्रम के मुख्य अंश (Highlights) *"
            placeholder="Describe the main achievements, speaker reviews, etc."
            value={reportHighlights}
            onChange={e => setReportHighlights(e.target.value)}
            rows={3}
            required
          />

          <Textarea
            label="विजेताओं एवं पुरस्कारों की सूची (Winners & Prizes) *"
            placeholder="1st Place: Rahul Kumar&#10;2nd Place: Aditi Singh..."
            value={reportWinners}
            onChange={e => setReportWinners(e.target.value)}
            rows={3}
            required
          />

          <div className="grid grid-cols-2 gap-4">
            <Input
              label="स्वीकृत बजट (Approved Budget) *"
              type="number"
              value={reportBudgetApproved}
              onChange={e => setReportBudgetApproved(e.target.value)}
              required
            />
            <Input
              label="वास्तविक व्यय (Spent Budget) *"
              type="number"
              value={reportBudgetSpent}
              onChange={e => setReportBudgetSpent(e.target.value)}
              required
            />
          </div>

          <div className="pt-4 flex justify-end gap-2 border-t border-slate-100 dark:border-slate-800">
            <Button type="button" variant="outline" size="sm" onClick={() => setIsNewReportOpen(false)}>
              रद्द करें (Cancel)
            </Button>
            <Button type="submit" variant="saffron" size="sm">
              प्रस्तुत करें (Submit Report)
            </Button>
          </div>
        </form>
      </Modal>

      {/* MODAL: REVIEW EVENT REPORT */}
      <Modal
        isOpen={isReportReviewOpen}
        onClose={() => setIsReportReviewOpen(false)}
        title="कार्यक्रम रिपोर्ट समीक्षा (Event Report Review)"
      >
        <form
          onSubmit={async (e) => {
            e.preventDefault();
            if (!selectedReportForReview) return;
            try {
              if (onUpdateReportStatus) {
                await onUpdateReportStatus(
                  selectedReportForReview.id,
                  reportReviewStatus as 'draft' | 'submitted' | 'approved' | 'rejected',
                  reportReviewRemarks.trim()
                );
                toast.show('रिपोर्ट समीक्षा सहेजी गई!', 'success');
                setIsReportReviewOpen(false);
              }
            } catch {
              toast.show('समीक्षा सहेजने में विफल', 'error');
            }
          }}
          className="space-y-4 text-left font-sans"
        >
          <div>
            <label className="block text-xs font-bold text-slate-500 mb-2">निर्णय (Decision) *</label>
            <div className="flex gap-2">
              <button
                type="button"
                onClick={() => setReportReviewStatus('approved')}
                className={`grow py-2 rounded-xl text-xs font-bold border transition cursor-pointer ${
                  reportReviewStatus === 'approved'
                    ? 'bg-emerald-600 text-white border-emerald-600'
                    : 'bg-white text-slate-700 border-slate-200 dark:bg-slate-900 dark:text-slate-300 dark:border-slate-800'
                }`}
              >
                स्वीकार करें (Approve)
              </button>
              <button
                type="button"
                onClick={() => setReportReviewStatus('rejected')}
                className={`grow py-2 rounded-xl text-xs font-bold border transition cursor-pointer ${
                  reportReviewStatus === 'rejected'
                    ? 'bg-red-600 text-white border-red-600'
                    : 'bg-white text-slate-700 border-slate-200 dark:bg-slate-900 dark:text-slate-300 dark:border-slate-800'
                }`}
              >
                अस्वीकार करें (Reject)
              </button>
            </div>
          </div>

          <Textarea
            label="समीक्षक टिप्पणी (Reviewer Remarks) *"
            placeholder="Enter remarks or feedback..."
            value={reportReviewRemarks}
            onChange={e => setReportReviewRemarks(e.target.value)}
            rows={3}
            required
          />

          <div className="pt-4 flex justify-end gap-2 border-t border-slate-100 dark:border-slate-800">
            <Button type="button" variant="outline" size="sm" onClick={() => setIsReportReviewOpen(false)}>
              रद्द करें (Cancel)
            </Button>
            <Button type="submit" variant="saffron" size="sm">
              समीक्षा सहेजें (Save Review)
            </Button>
          </div>
        </form>
      </Modal>

      {/* MODAL: CREATE / EDIT GALLERY ALBUM */}
      <Modal
        isOpen={isNewAlbumOpen}
        onClose={() => {
          setIsNewAlbumOpen(false);
          setEditingAlbum(null);
        }}
        title={editingAlbum ? "एल्बम विवरण संपादित करें (Edit Album)" : "नया चित्र एल्बम बनाएं (Create Album)"}
      >
        <form onSubmit={handleAlbumSubmit} className="space-y-4 text-left max-h-[75vh] overflow-y-auto pr-2 scrollbar-thin">
          <div className="space-y-3">
            <Input 
              label="एल्बम शीर्षक (Album Title) *" 
              value={albumTitle} 
              onChange={e => setAlbumTitle(e.target.value)} 
              required 
            />

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-bold text-slate-500 dark:text-slate-400 mb-1">
                  श्रेणी (Category) *
                </label>
                <select
                  value={albumCategory}
                  onChange={e => setAlbumCategory(e.target.value)}
                  className="w-full bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl px-4 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-amber-500 font-sans"
                  required
                >
                  <option value="Sahitya Utsav">साहित्य उत्सव (Sahitya Utsav)</option>
                  <option value="Kavi Sammelan">कवि सम्मेलन (Kavi Sammelan)</option>
                  <option value="Rashmi Release">रश्मि विमोचन (Rashmi Release)</option>
                  <option value="Theatrical Arts">रंगमंच एवं कला (Theatrical Arts)</option>
                  <option value="Team Council">टीम परिषद (Team Council)</option>
                  <option value="Other">अन्य गतिविधियाँ (Other)</option>
                </select>
              </div>

              <Input 
                label="तारीख (Date) *" 
                type="date" 
                value={albumDate} 
                onChange={e => setAlbumDate(e.target.value)} 
                required 
              />
            </div>

            <Input 
              label="संबद्ध कार्यक्रम का नाम (Optional Event Name)" 
              placeholder="e.g. Kavi Sammelan 2026" 
              value={albumEventName} 
              onChange={e => setAlbumEventName(e.target.value)} 
            />

            <div>
              <Input 
                label="एल्बम कवर छवि URL (Cover Image URL)" 
                value={albumCoverImage} 
                onChange={e => setAlbumCoverImage(e.target.value)} 
                placeholder="https://..."
              />
              <div className="mt-2 flex items-center gap-3">
                <span className="text-[11px] text-slate-400">या स्थानीय फ़ाइल अपलोड करें:</span>
                <label className="cursor-pointer bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200 px-3 py-1 rounded-lg text-xs font-bold transition flex items-center gap-1">
                  <Plus className="w-3.5 h-3.5" /> फ़ाइल चुनें (Choose Cover File)
                  <input 
                    type="file" 
                    accept="image/*" 
                    className="hidden" 
                    onChange={async (e) => {
                      const file = e.target.files?.[0];
                      if (file) {
                        if (file.size > 10 * 1024 * 1024) {
                          toast.show('फ़ाइल आकार 10MB से अधिक नहीं होना चाहिए (File size must be under 10MB)', 'error');
                          return;
                        }
                        try {
                          toast.show('छवि कंप्रेस की जा रही है...', 'info');
                          const compressed = await compressImage(file);
                          setAlbumCoverImage(compressed);
                          toast.show('कवर छवि तैयार है (Cover ready)!', 'success');
                        } catch (err) {
                          toast.show('अपलोड या कंप्रेस करने में विफल', 'error');
                        }
                      }
                    }} 
                  />
                </label>
              </div>
              {albumCoverImage && (
                <div className="mt-3 relative w-32 h-20 rounded-xl overflow-hidden border border-slate-200 dark:border-slate-800">
                  <img src={albumCoverImage} alt="Cover Preview" className="w-full h-full object-cover" />
                </div>
              )}
            </div>

            <Textarea 
              label="विवरण (Optional Description)" 
              value={albumDesc} 
              onChange={e => setAlbumDesc(e.target.value)} 
              rows={3} 
            />

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-2">
              <div>
                <label className="block text-xs font-bold text-slate-500 dark:text-slate-400 mb-2">एल्बम की स्थिति (Status)</label>
                <div className="flex gap-2">
                  <button
                    type="button"
                    onClick={() => setAlbumStatus('draft')}
                    className={`grow py-2 rounded-xl text-xs font-bold border transition ${
                      albumStatus === 'draft'
                        ? 'bg-slate-900 text-white border-slate-900 dark:bg-white dark:text-slate-950 dark:border-white'
                        : 'bg-white text-slate-700 border-slate-200 dark:bg-slate-900 dark:text-slate-300 dark:border-slate-800 hover:bg-slate-50'
                    }`}
                  >
                    ड्राफ्ट (Draft)
                  </button>
                  <button
                    type="button"
                    onClick={() => setAlbumStatus('published')}
                    className={`grow py-2 rounded-xl text-xs font-bold border transition ${
                      albumStatus === 'published'
                        ? 'bg-amber-500 text-white border-amber-500'
                        : 'bg-white text-slate-700 border-slate-200 dark:bg-slate-900 dark:text-slate-300 dark:border-slate-800 hover:bg-slate-50'
                    }`}
                  >
                    प्रकाशित (Published)
                  </button>
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-500 dark:text-slate-400 mb-2">होमपेज पर फ़ीचर करें?</label>
                <div className="flex gap-2">
                  <button
                    type="button"
                    onClick={() => setAlbumIsFeatured(false)}
                    className={`grow py-2 rounded-xl text-xs font-bold border transition ${
                      !albumIsFeatured
                        ? 'bg-slate-900 text-white border-slate-900 dark:bg-white dark:text-slate-950 dark:border-white'
                        : 'bg-white text-slate-700 border-slate-200 dark:bg-slate-900 dark:text-slate-300 dark:border-slate-800 hover:bg-slate-50'
                    }`}
                  >
                    नहीं (No)
                  </button>
                  <button
                    type="button"
                    onClick={() => setAlbumIsFeatured(true)}
                    className={`grow py-2 rounded-xl text-xs font-bold border transition ${
                      albumIsFeatured
                        ? 'bg-amber-500 text-white border-amber-500'
                        : 'bg-white text-slate-700 border-slate-200 dark:bg-slate-900 dark:text-slate-300 dark:border-slate-800 hover:bg-slate-50'
                    }`}
                  >
                    हाँ (Yes - Featured ★)
                  </button>
                </div>
              </div>
            </div>
          </div>

          <div className="pt-4 flex justify-end gap-2 border-t border-slate-100 dark:border-slate-800">
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={() => {
                setIsNewAlbumOpen(false);
                setEditingAlbum(null);
              }}
            >
              रद्द करें (Cancel)
            </Button>
            <Button
              type="submit"
              variant="saffron"
              size="sm"
            >
              एल्बम सहेजें (Save Album)
            </Button>
          </div>
        </form>
      </Modal>

      {/* MODAL: PHOTO MANAGEMENT / UPLOADS */}
      <Modal
        isOpen={isPhotoManagerOpen}
        onClose={() => {
          setIsPhotoManagerOpen(false);
          setSelectedAlbumForPhotos(null);
        }}
        maxWidth="4xl"
        title={selectedAlbumForPhotos ? `${selectedAlbumForPhotos.title} - फोटो प्रबंधन (Photo Manager)` : "फोटो प्रबंधन (Photo Manager)"}
      >
        <div className="space-y-6 text-left">
          {selectedAlbumForPhotos && (() => {
            return (
              <div className="space-y-6">
                
                {/* Drag and Drop File Input Area */}
                <div 
                  className="border-2 border-dashed border-slate-200 dark:border-slate-800 hover:border-amber-500 dark:hover:border-amber-400 rounded-3xl p-8 text-center transition bg-slate-50/50 dark:bg-slate-900/30 cursor-pointer"
                  onDragOver={(e) => { e.preventDefault(); e.currentTarget.classList.add('border-amber-500'); }}
                  onDragLeave={(e) => { e.preventDefault(); e.currentTarget.classList.remove('border-amber-500'); }}
                  onDrop={async (e) => {
                    e.preventDefault();
                    e.currentTarget.classList.remove('border-amber-500');
                    const files = Array.from(e.dataTransfer.files) as File[];
                    if (files.length === 0) return;
                    
                    toast.show(`${files.length} फोटो कंप्रेस की जा रही हैं...`, 'info');
                    const loadedPhotos: GalleryPhoto[] = [];
                    for (const file of files) {
                      if (!file.type.startsWith('image/')) continue;
                      if (file.size > 10 * 1024 * 1024) {
                        toast.show(`फ़ाइल ${file.name} 10MB से अधिक बड़ी है!`, 'error');
                        continue;
                      }
                      try {
                        const base64 = await compressImage(file);
                        loadedPhotos.push({
                          id: `p-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
                          url: base64,
                          caption: '',
                          order: editingPhotos.length + loadedPhotos.length + 1
                        });
                      } catch (err) {
                        console.error(err);
                      }
                    }
                    if (loadedPhotos.length > 0) {
                      setEditingPhotos(prev => [...prev, ...loadedPhotos]);
                      toast.show(`${loadedPhotos.length} फोटो जोड़े गए (Photos added)!`, 'success');
                    }
                  }}
                  onClick={() => {
                    const input = document.getElementById('album-photo-file-input');
                    input?.click();
                  }}
                >
                  <ImageIcon className="w-10 h-10 text-slate-400 dark:text-slate-500 mx-auto mb-3" />
                  <p className="text-sm font-bold text-slate-800 dark:text-slate-200 font-sans">
                    यहाँ फोटो खींचकर डालें (Drag & Drop Photos Here)
                  </p>
                  <p className="text-xs text-slate-400 mt-1 font-sans">
                    या अपने कंप्यूटर से चुनने के लिए क्लिक करें। समर्थित: JPG, PNG, WEBP (Max 10MB)
                  </p>
                  <input
                    type="file"
                    id="album-photo-file-input"
                    multiple
                    accept="image/*"
                    className="hidden"
                    onChange={async (e) => {
                      const files = Array.from(e.target.files || []) as File[];
                      if (files.length === 0) return;
                      toast.show(`${files.length} फोटो कंप्रेस की जा रही हैं...`, 'info');
                      const loadedPhotos: GalleryPhoto[] = [];
                      for (const file of files) {
                        if (file.size > 10 * 1024 * 1024) {
                          toast.show(`फ़ाइल ${file.name} 10MB से बड़ी है!`, 'error');
                          continue;
                        }
                        try {
                          const base64 = await compressImage(file);
                          loadedPhotos.push({
                            id: `p-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
                            url: base64,
                            caption: '',
                            order: editingPhotos.length + loadedPhotos.length + 1
                          });
                        } catch (err) {
                          console.error(err);
                        }
                      }
                      if (loadedPhotos.length > 0) {
                        setEditingPhotos(prev => [...prev, ...loadedPhotos]);
                        toast.show(`${loadedPhotos.length} फोटो जोड़े गए!`, 'success');
                      }
                    }}
                  />
                </div>

                {/* Grid of Photos with Actions & Captioning */}
                <div className="space-y-3">
                  <div className="flex justify-between items-center border-b border-slate-100 dark:border-slate-800 pb-2">
                    <h4 className="font-extrabold text-sm text-slate-800 dark:text-slate-200">
                      एल्बम के चित्र ({editingPhotos.length})
                    </h4>
                    <span className="text-[10px] text-slate-400">
                      * सुगम पुनर्व्यवस्थित करने के लिए फोटो को खींचकर (Drag-and-Drop) या तीर बटनों का उपयोग करें।
                    </span>
                  </div>

                  {editingPhotos.length === 0 ? (
                    <div className="text-center py-8 text-slate-400 text-xs">
                      इस एल्बम में कोई फोटो नहीं है। कृपया ऊपर से फोटो अपलोड करें।
                    </div>
                  ) : (
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 max-h-[40vh] overflow-y-auto pr-2 scrollbar-thin">
                      {editingPhotos
                        .sort((a, b) => a.order - b.order)
                        .map((photo, idx) => {
                          const isCurrentCover = selectedAlbumForPhotos.coverImage === photo.url;
                          return (
                            <div 
                              key={photo.id}
                              draggable
                              onDragStart={(e) => {
                                e.dataTransfer.setData('text/plain', idx.toString());
                              }}
                              onDragOver={(e) => e.preventDefault()}
                              onDrop={(e) => {
                                e.preventDefault();
                                const sourceIndex = parseInt(e.dataTransfer.getData('text/plain'), 10);
                                if (isNaN(sourceIndex) || sourceIndex === idx) return;
                                const updated = [...editingPhotos];
                                const [removed] = updated.splice(sourceIndex, 1);
                                updated.splice(idx, 0, removed);
                                setEditingPhotos(updated.map((p, i) => ({ ...p, order: i + 1 })));
                              }}
                              className="bg-slate-50 dark:bg-slate-900 border border-slate-150 dark:border-slate-800 p-3 rounded-2xl flex gap-3 group relative cursor-grab active:cursor-grabbing hover:border-amber-400/40 transition"
                            >
                              {/* Left Thumbnail */}
                              <div className="relative w-20 h-20 rounded-lg overflow-hidden shrink-0 border border-slate-200 dark:border-slate-800 bg-slate-100 dark:bg-slate-900">
                                <img src={photo.url} alt="" className="w-full h-full object-cover" />
                                {isCurrentCover && (
                                  <div className="absolute top-1 left-1 bg-amber-500 text-white rounded-full p-0.5" title="मुख्य कवर छवि (Cover Image)">
                                    <Check className="w-3 h-3" />
                                  </div>
                                )}
                              </div>

                              {/* Info/Inputs */}
                              <div className="grow space-y-1.5 min-w-0">
                                <input
                                  type="text"
                                  placeholder="चित्र कैप्शन दर्ज करें (Caption)..."
                                  value={photo.caption || ''}
                                  onChange={(e) => {
                                    const text = e.target.value;
                                    setEditingPhotos(prev => prev.map(p => p.id === photo.id ? { ...p, caption: text } : p));
                                  }}
                                  className="w-full bg-white dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-lg px-2.5 py-1 text-xs focus:outline-none focus:ring-1 focus:ring-amber-500 font-sans"
                                />

                                {/* Interactive Control Buttons */}
                                <div className="flex gap-1">
                                  <button
                                    type="button"
                                    onClick={() => {
                                      // Copy to coverImage
                                      selectedAlbumForPhotos.coverImage = photo.url;
                                      toast.show('इस फोटो को एल्बम का मुख्य कवर सेट किया गया है।', 'success');
                                      setEditingPhotos([...editingPhotos]);
                                    }}
                                    className={`px-2 py-1 rounded-md text-[9px] font-bold transition flex items-center gap-0.5 cursor-pointer ${
                                      isCurrentCover
                                        ? 'bg-amber-100 dark:bg-amber-950/40 text-amber-600 dark:text-amber-400 border border-amber-300/30'
                                        : 'bg-white border border-slate-200 dark:bg-slate-950 dark:border-slate-800 text-slate-500 dark:text-slate-400 hover:bg-slate-100 hover:text-slate-800'
                                    }`}
                                  >
                                    <Check className="w-2.5 h-2.5" /> कवर सेट (Set Cover)
                                  </button>

                                  <button
                                    type="button"
                                    disabled={idx === 0}
                                    onClick={() => {
                                      if (idx === 0) return;
                                      const updated = [...editingPhotos];
                                      const [removed] = updated.splice(idx, 1);
                                      updated.splice(idx - 1, 0, removed);
                                      setEditingPhotos(updated.map((p, i) => ({ ...p, order: i + 1 })));
                                    }}
                                    className="p-1 rounded-md bg-white border border-slate-200 dark:bg-slate-950 dark:border-slate-800 text-slate-500 hover:bg-slate-100 disabled:opacity-30 cursor-pointer"
                                    title="ऊपर ले जाएं"
                                  >
                                    <ArrowUp className="w-3 h-3" />
                                  </button>

                                  <button
                                    type="button"
                                    disabled={idx === editingPhotos.length - 1}
                                    onClick={() => {
                                      if (idx === editingPhotos.length - 1) return;
                                      const updated = [...editingPhotos];
                                      const [removed] = updated.splice(idx, 1);
                                      updated.splice(idx + 1, 0, removed);
                                      setEditingPhotos(updated.map((p, i) => ({ ...p, order: i + 1 })));
                                    }}
                                    className="p-1 rounded-md bg-white border border-slate-200 dark:bg-slate-950 dark:border-slate-800 text-slate-500 hover:bg-slate-100 disabled:opacity-30 cursor-pointer"
                                    title="नीचे ले जाएं"
                                  >
                                    <ArrowDown className="w-3 h-3" />
                                  </button>
                                </div>
                              </div>

                              {/* Remove button */}
                              <button
                                type="button"
                                onClick={() => {
                                  const filtered = editingPhotos.filter(p => p.id !== photo.id);
                                  setEditingPhotos(filtered.map((p, i) => ({ ...p, order: i + 1 })));
                                  toast.show('फोटो सूची से हटाया गया। सहेजने के लिए नीचे क्लिक करें।', 'info');
                                }}
                                className="absolute top-2 right-2 p-1 text-slate-400 hover:text-red-500 rounded-full hover:bg-red-50 dark:hover:bg-red-950/30 transition opacity-0 group-hover:opacity-100 cursor-pointer"
                                title="फोटो हटाएं"
                              >
                                <X className="w-3.5 h-3.5" />
                              </button>
                            </div>
                          );
                        })}
                    </div>
                  )}
                </div>

                {/* Footer Save / Cancel */}
                <div className="pt-4 flex justify-end gap-2 border-t border-slate-150 dark:border-slate-800">
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    onClick={() => {
                      setIsPhotoManagerOpen(false);
                      setSelectedAlbumForPhotos(null);
                    }}
                  >
                    रद्द करें (Cancel)
                  </Button>
                  <Button
                    type="button"
                    variant="saffron"
                    size="sm"
                    onClick={async () => {
                      try {
                        const updatedAlbum: GalleryAlbum = {
                          ...selectedAlbumForPhotos,
                          photos: editingPhotos,
                          updatedAt: new Date().toISOString()
                        };
                        await onUpdateGalleryAlbum(updatedAlbum);
                        toast.show('चित्र सूची और व्यवस्था सफलतापूर्वक अपडेट की गई!', 'success');
                        setIsPhotoManagerOpen(false);
                        setSelectedAlbumForPhotos(null);
                      } catch (err) {
                        toast.show('त्रुटि: फोटो अपडेट करने में विफल', 'error');
                      }
                    }}
                  >
                    परिवर्तन सहेजें (Save Photos)
                  </Button>
                </div>

              </div>
            );
          })()}
        </div>
      </Modal>

      {/* MODAL: CREATE / EDIT EVENT */}
      <Modal 
        isOpen={isNewEventOpen} 
        onClose={() => {
          setIsNewEventOpen(false);
          setEditingEvent(null);
        }} 
        title={editingEvent ? "साहित्यिक कार्यक्रम विवरण संपादित करें (Edit Event)" : "नया साहित्यिक कार्यक्रम बनाएं (Create Event)"}
      >
        <form onSubmit={handleCreateEvtSubmit} className="space-y-4 text-left max-h-[75vh] overflow-y-auto pr-2 scrollbar-thin">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="space-y-3">
              <h4 className="font-bold text-xs uppercase tracking-wide text-orange-600 dark:text-orange-400 border-b pb-1">बुनियादी विवरण (Basic Info)</h4>
              
              <Input 
                label="कार्यक्रम का नाम (English) *" 
                placeholder="e.g. Akhil Bharatiya Kavi Sammelan" 
                value={evtTitle} 
                onChange={e => setEvtTitle(e.target.value)} 
                required 
              />
              
              <Input 
                label="कार्यक्रम का नाम (हिंदी में)" 
                placeholder="उदा. अखिल भारतीय कवि सम्मेलन" 
                value={evtHindi} 
                onChange={e => setEvtHindi(e.target.value)} 
              />
              
              <div>
                <label className="block text-xs font-bold mb-1 uppercase tracking-wide text-slate-500">कार्यक्रम श्रेणी (Category) *</label>
                <select 
                  value={evtCategory} 
                  onChange={e => setEvtCategory(e.target.value)} 
                  className="w-full p-2.5 border border-slate-200 dark:border-slate-700 rounded-xl bg-white dark:bg-slate-800 text-xs font-semibold outline-none"
                  required
                >
                  <option value="Competition">प्रतियोगिता (Competition)</option>
                  <option value="Seminar">संगोष्ठी (Seminar/Webinar)</option>
                  <option value="Poetry">कवि सम्मेलन (Poetry Recitation)</option>
                  <option value="Workshop">कार्यशाला (Workshop)</option>
                  <option value="Debate">वाद-विवाद (Debate)</option>
                  <option value="Talk Show">वार्तालाप (Talk Show)</option>
                  <option value="Others">अन्य (Others)</option>
                </select>
              </div>

              <Textarea 
                label="विवरण (Description) *" 
                placeholder="Event details, schedule and details..." 
                value={evtDesc} 
                onChange={e => setEvtDesc(e.target.value)} 
                required 
                rows={4}
              />
            </div>

            <div className="space-y-3">
              <h4 className="font-bold text-xs uppercase tracking-wide text-orange-600 dark:text-orange-400 border-b pb-1">स्थान एवं समय (Venue & Timing)</h4>
              
              <div className="grid grid-cols-2 gap-2">
                <Input type="date" label="तिथि (Date) *" value={evtDate} onChange={e => setEvtDate(e.target.value)} required />
                <Input type="text" label="समय (Time) *" placeholder="e.g. 11:00 AM" value={evtTime} onChange={e => setEvtTime(e.target.value)} required />
              </div>

              <Input label="स्थान (Venue) *" placeholder="e.g. Mirza Ghalib Auditorium" value={evtVenue} onChange={e => setEvtVenue(e.target.value)} required />
              
              <div className="grid grid-cols-2 gap-2">
                <Input label="सीटें (Max Seats) *" type="number" value={evtMax} onChange={e => setEvtMax(e.target.value)} required />
                <Input label="पंजीकरण शुल्क (Fee)" placeholder="e.g. Free or ₹50" value={evtRegistrationFee} onChange={e => setEvtRegistrationFee(e.target.value)} />
              </div>

              <Input label="पोस्टर URL *" value={evtPoster} onChange={e => setEvtPoster(e.target.value)} required />
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-2 border-t border-slate-100 dark:border-slate-800">
            <div className="space-y-3">
              <h4 className="font-bold text-xs uppercase tracking-wide text-orange-600 dark:text-orange-400 border-b pb-1">पंजीकरण प्रकार एवं समय सीमा (Participation & Timeline)</h4>
              
              <div className="grid grid-cols-1 gap-2 bg-slate-50 dark:bg-slate-800/50 p-3 rounded-2xl border border-slate-150 dark:border-slate-800">
                <div>
                  <label className="block text-[11px] font-bold mb-1 uppercase tracking-wide text-slate-500">पंजीकरण प्रकार (Participation Type) *</label>
                  <select 
                    value={evtParticipationType} 
                    onChange={e => setEvtParticipationType(e.target.value as any)} 
                    className="w-full p-2 border border-slate-200 dark:border-slate-700 rounded-lg bg-white dark:bg-slate-800 text-xs font-semibold outline-none"
                    required
                  >
                    <option value="individual">केवल व्यक्तिगत (Individual Only)</option>
                    <option value="group">केवल समूह (Group Only)</option>
                    <option value="both">व्यक्तिगत + समूह (Individual + Group)</option>
                  </select>
                </div>

                {evtParticipationType !== 'individual' && (
                  <div className="grid grid-cols-2 gap-2 pt-1 animate-fadeIn">
                    <Input 
                      type="number" 
                      label="न्यूनतम समूह आकार" 
                      value={evtMinGroupSize} 
                      onChange={e => setEvtMinGroupSize(e.target.value)} 
                      min="2"
                      required 
                    />
                    <Input 
                      type="number" 
                      label="अधिकतम समूह आकार" 
                      value={evtMaxGroupSize} 
                      onChange={e => setEvtMaxGroupSize(e.target.value)} 
                      min="2"
                      required 
                    />
                  </div>
                )}
              </div>

              <Input type="date" label="पंजीकरण प्रारंभ तिथि (Start Date)" value={evtRegistrationStartDate} onChange={e => setEvtRegistrationStartDate(e.target.value)} />
              
              <div className="grid grid-cols-2 gap-2">
                <Input type="date" label="समाप्ति तिथि (End Date) *" value={evtRegistrationEndDate} onChange={e => setEvtRegistrationEndDate(e.target.value)} required />
                <Input type="time" label="समाप्ति समय (End Time) *" value={evtRegistrationEndTime} onChange={e => setEvtRegistrationEndTime(e.target.value)} required />
              </div>
            </div>

            <div className="space-y-3">
              <h4 className="font-bold text-xs uppercase tracking-wide text-orange-600 dark:text-orange-400 border-b pb-1">आयोजक, निर्देश एवं स्थिति</h4>
              
              <div className="grid grid-cols-2 gap-2">
                <Input label="आयोजक (Organizer)" placeholder="e.g. Editorial Board" value={evtOrganizerDetails} onChange={e => setEvtOrganizerDetails(e.target.value)} />
                <Input label="संपर्क (Contact details)" placeholder="e.g. Rahul: 9876543210" value={evtContactDetails} onChange={e => setEvtContactDetails(e.target.value)} />
              </div>

              <div>
                <label className="block text-xs font-bold mb-1 uppercase tracking-wide text-slate-500">कार्यक्रम स्थिति (Status) *</label>
                <select 
                  value={evtStatus} 
                  onChange={e => setEvtStatus(e.target.value as any)} 
                  className="w-full p-2.5 border border-slate-200 dark:border-slate-700 rounded-xl bg-white dark:bg-slate-800 text-xs font-semibold outline-none"
                  required
                >
                  <option value="published">पंजीकरण खुला (Registration Open)</option>
                  <option value="Upcoming">आगामी कार्यक्रम (Upcoming)</option>
                  <option value="Registration Open">पंजीकरण खुला (Registration Open)</option>
                  <option value="Registration Closed">पंजीकरण बंद (Registration Closed)</option>
                  <option value="Ongoing">जारी है (Ongoing)</option>
                  <option value="Completed">पूरा हुआ (Completed)</option>
                  <option value="Cancelled">रद्द किया गया (Cancelled)</option>
                  <option value="draft">ड्राफ्ट (Draft)</option>
                  <option value="closed">पंजीकरण बंद (Closed)</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-bold mb-1 uppercase tracking-wide text-slate-500">पंजीकरण अनुमोदन (Approval Mode) *</label>
                <select 
                  value={evtApprovalMode} 
                  onChange={e => setEvtApprovalMode(e.target.value as any)} 
                  className="w-full p-2.5 border border-slate-200 dark:border-slate-700 rounded-xl bg-white dark:bg-slate-800 text-xs font-semibold outline-none"
                  required
                >
                  <option value="auto">स्वचालित अनुमोदन (Auto Approval)</option>
                  <option value="manual">मैनुअल अनुमोदन (Manual Approval)</option>
                </select>
              </div>

              <Textarea 
                label="निर्देश (Instructions for Students)" 
                placeholder="Instructions, guidelines for participation..." 
                value={evtInstructions} 
                onChange={e => setEvtInstructions(e.target.value)} 
                rows={2}
              />
            </div>
          </div>

          {/* Section: Eligibility Criteria */}
          <div className="pt-4 border-t border-slate-200 dark:border-slate-800 space-y-4">
            <h4 className="font-bold text-xs uppercase tracking-wide text-orange-600 dark:text-orange-400 border-b pb-1">
              पंजीकरण पात्रता मानदंड (Registration Eligibility Criteria)
            </h4>
            <p className="text-[11px] text-slate-500 font-semibold leading-relaxed">
              यदि कोई भी मानदंड खाली छोड़ा जाता है, तो उस विशिष्ट श्रेणी के तहत सभी छात्र पात्र माने जाएंगे। (If left empty, all students under that category are eligible.)
            </p>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {/* Colleges Selection */}
              <div className="space-y-1.5">
                <label className="block text-[11px] font-bold text-slate-500 uppercase tracking-wide">
                  पात्र कॉलेज (Eligible Colleges)
                </label>
                <select
                  value=""
                  onChange={(e) => {
                    const val = e.target.value;
                    if (val && !evtEligibleColleges.includes(val)) {
                      setEvtEligibleColleges([...evtEligibleColleges, val]);
                    }
                  }}
                  className="w-full p-2 border border-slate-200 dark:border-slate-700 rounded-lg bg-white dark:bg-slate-800 text-xs font-semibold outline-none"
                >
                  <option value="">-- कॉलेज चुनें (Select College) --</option>
                  {DELHI_UNIVERSITY_COLLEGES.map((c) => (
                    <option key={c} value={c}>
                      {c}
                    </option>
                  ))}
                </select>
                <div className="flex flex-wrap gap-1.5 pt-1">
                  {evtEligibleColleges.length === 0 ? (
                    <span className="text-[10px] bg-slate-100 dark:bg-slate-800 text-slate-500 font-semibold px-2 py-1 rounded-md">
                      सभी कॉलेज पात्र (All Colleges Eligible)
                    </span>
                  ) : (
                    evtEligibleColleges.map((c) => (
                      <span
                        key={c}
                        className="text-[10px] bg-amber-500/10 dark:bg-amber-950/30 text-amber-700 dark:text-amber-400 font-bold px-2 py-0.5 rounded-full flex items-center gap-1 border border-amber-500/20"
                      >
                        {c}
                        <button
                          type="button"
                          onClick={() => setEvtEligibleColleges(evtEligibleColleges.filter((col) => col !== c))}
                          className="hover:text-red-500 font-black cursor-pointer ml-1 text-xs"
                        >
                          &times;
                        </button>
                      </span>
                    ))
                  )}
                </div>
              </div>

              {/* Departments Selection */}
              <div className="space-y-1.5">
                <label className="block text-[11px] font-bold text-slate-500 uppercase tracking-wide">
                  पात्र विभाग (Eligible Departments)
                </label>
                <select
                  value=""
                  onChange={(e) => {
                    const val = e.target.value;
                    if (val && !evtEligibleDepartments.includes(val)) {
                      setEvtEligibleDepartments([...evtEligibleDepartments, val]);
                    }
                  }}
                  className="w-full p-2 border border-slate-200 dark:border-slate-700 rounded-lg bg-white dark:bg-slate-800 text-xs font-semibold outline-none"
                >
                  <option value="">-- विभाग चुनें (Select Department) --</option>
                  {DEPARTMENTS.map((d) => (
                    <option key={d} value={d}>
                      {d}
                    </option>
                  ))}
                </select>
                <div className="flex flex-wrap gap-1.5 pt-1">
                  {evtEligibleDepartments.length === 0 ? (
                    <span className="text-[10px] bg-slate-100 dark:bg-slate-800 text-slate-500 font-semibold px-2 py-1 rounded-md">
                      सभी विभाग पात्र (All Departments Eligible)
                    </span>
                  ) : (
                    evtEligibleDepartments.map((d) => (
                      <span
                        key={d}
                        className="text-[10px] bg-purple-500/10 dark:bg-purple-950/30 text-purple-700 dark:text-purple-400 font-bold px-2 py-0.5 rounded-full flex items-center gap-1 border border-purple-500/20"
                      >
                        {d}
                        <button
                          type="button"
                          onClick={() => setEvtEligibleDepartments(evtEligibleDepartments.filter((dept) => dept !== d))}
                          className="hover:text-red-500 font-black cursor-pointer ml-1 text-xs"
                        >
                          &times;
                        </button>
                      </span>
                    ))
                  )}
                </div>
              </div>

              {/* Courses Selection */}
              <div className="space-y-1.5">
                <label className="block text-[11px] font-bold text-slate-500 uppercase tracking-wide">
                  पात्र पाठ्यक्रम (Eligible Courses)
                </label>
                <select
                  value=""
                  onChange={(e) => {
                    const val = e.target.value;
                    if (val && !evtEligibleCourses.includes(val)) {
                      setEvtEligibleCourses([...evtEligibleCourses, val]);
                    }
                  }}
                  className="w-full p-2 border border-slate-200 dark:border-slate-700 rounded-lg bg-white dark:bg-slate-800 text-xs font-semibold outline-none"
                >
                  <option value="">-- पाठ्यक्रम चुनें (Select Course) --</option>
                  {COURSES.map((c) => (
                    <option key={c} value={c}>
                      {c}
                    </option>
                  ))}
                </select>
                <div className="flex flex-wrap gap-1.5 pt-1">
                  {evtEligibleCourses.length === 0 ? (
                    <span className="text-[10px] bg-slate-100 dark:bg-slate-800 text-slate-500 font-semibold px-2 py-1 rounded-md">
                      सभी पाठ्यक्रम पात्र (All Courses Eligible)
                    </span>
                  ) : (
                    evtEligibleCourses.map((c) => (
                      <span
                        key={c}
                        className="text-[10px] bg-blue-500/10 dark:bg-blue-950/30 text-blue-700 dark:text-blue-400 font-bold px-2 py-0.5 rounded-full flex items-center gap-1 border border-blue-500/20"
                      >
                        {c}
                        <button
                          type="button"
                          onClick={() => setEvtEligibleCourses(evtEligibleCourses.filter((course) => course !== c))}
                          className="hover:text-red-500 font-black cursor-pointer ml-1 text-xs"
                        >
                          &times;
                        </button>
                      </span>
                    ))
                  )}
                </div>
              </div>

              {/* Years & Semesters Selection */}
              <div className="grid grid-cols-2 gap-2">
                <div className="space-y-1.5">
                  <label className="block text-[11px] font-bold text-slate-500 uppercase tracking-wide">
                    पात्र वर्ष (Eligible Years)
                  </label>
                  <select
                    value=""
                    onChange={(e) => {
                      const val = e.target.value;
                      if (val && !evtEligibleYears.includes(val)) {
                        setEvtEligibleYears([...evtEligibleYears, val]);
                      }
                    }}
                    className="w-full p-2 border border-slate-200 dark:border-slate-700 rounded-lg bg-white dark:bg-slate-800 text-xs font-semibold outline-none"
                  >
                    <option value="">-- चुनें (Select) --</option>
                    {ACADEMIC_YEARS.map((y) => (
                      <option key={y} value={y}>
                        {y}
                      </option>
                    ))}
                  </select>
                  <div className="flex flex-wrap gap-1.5 pt-1">
                    {evtEligibleYears.length === 0 ? (
                      <span className="text-[10px] bg-slate-100 dark:bg-slate-800 text-slate-500 font-semibold px-2 py-1 rounded-md">
                        सभी वर्ष (All Years)
                      </span>
                    ) : (
                      evtEligibleYears.map((y) => (
                        <span
                          key={y}
                          className="text-[10px] bg-emerald-500/10 dark:bg-emerald-950/30 text-emerald-700 dark:text-emerald-400 font-bold px-2 py-0.5 rounded-full flex items-center gap-1 border border-emerald-500/20"
                        >
                          {y}
                          <button
                            type="button"
                            onClick={() => setEvtEligibleYears(evtEligibleYears.filter((year) => year !== y))}
                            className="hover:text-red-500 font-black cursor-pointer ml-1 text-xs"
                          >
                            &times;
                          </button>
                        </span>
                      ))
                    )}
                  </div>
                </div>

                <div className="space-y-1.5">
                  <label className="block text-[11px] font-bold text-slate-500 uppercase tracking-wide">
                    पात्र सेमेस्टर (Eligible Semesters)
                  </label>
                  <select
                    value=""
                    onChange={(e) => {
                      const val = e.target.value;
                      if (val && !evtEligibleSemesters.includes(val)) {
                        setEvtEligibleSemesters([...evtEligibleSemesters, val]);
                      }
                    }}
                    className="w-full p-2 border border-slate-200 dark:border-slate-700 rounded-lg bg-white dark:bg-slate-800 text-xs font-semibold outline-none"
                  >
                    <option value="">-- चुनें (Select) --</option>
                    {['Semester 1', 'Semester 2', 'Semester 3', 'Semester 4', 'Semester 5', 'Semester 6', 'Semester 7', 'Semester 8'].map((s) => (
                      <option key={s} value={s}>
                        {s}
                      </option>
                    ))}
                  </select>
                  <div className="flex flex-wrap gap-1.5 pt-1">
                    {evtEligibleSemesters.length === 0 ? (
                      <span className="text-[10px] bg-slate-100 dark:bg-slate-800 text-slate-500 font-semibold px-2 py-1 rounded-md">
                        सभी सेमेस्टर (All Semesters)
                      </span>
                    ) : (
                      evtEligibleSemesters.map((s) => (
                        <span
                          key={s}
                          className="text-[10px] bg-teal-500/10 dark:bg-teal-950/30 text-teal-700 dark:text-teal-400 font-bold px-2 py-0.5 rounded-full flex items-center gap-1 border border-teal-500/20"
                        >
                          {s}
                          <button
                            type="button"
                            onClick={() => setEvtEligibleSemesters(evtEligibleSemesters.filter((sem) => sem !== s))}
                            className="hover:text-red-500 font-black cursor-pointer ml-1 text-xs"
                          >
                            &times;
                          </button>
                        </span>
                      ))
                    )}
                  </div>
                </div>
              </div>
            </div>
          </div>

          <div className="flex justify-end gap-3 pt-4 border-t border-slate-200 dark:border-slate-800">
            <Button 
              type="button" 
              variant="ghost" 
              onClick={() => {
                setIsNewEventOpen(false);
                setEditingEvent(null);
              }}
            >
              रद्द करें (Cancel)
            </Button>
            <Button type="submit" variant="saffron">
              {editingEvent ? 'अद्यतन सहेजें (Save Changes)' : 'कार्यक्रम प्रकाशित करें (Publish Event)'}
            </Button>
          </div>
        </form>
      </Modal>

      {/* MODAL: CREATE / EDIT NOTICE */}
      <Modal 
        isOpen={isNewNoticeOpen} 
        onClose={() => {
          setIsNewNoticeOpen(false);
          resetNoticeForm();
        }} 
        title={editingNotice ? "सूचना पट्ट की घोषणा संपादित करें (Edit Notice)" : "सूचना पट्ट पर नई घोषणा पोस्ट करें (Create Notice)"}
      >
        <form onSubmit={handleCreateNoticeSubmit} className="space-y-4 text-left max-h-[75vh] overflow-y-auto pr-2 scrollbar-thin">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {/* Left Column: Basic Info */}
            <div className="space-y-3">
              <h4 className="font-bold text-xs uppercase tracking-wide text-orange-600 dark:text-orange-400 border-b pb-1">सूचना विवरण (Notice Details)</h4>
              
              <Input 
                label="शीर्षक (Title) *" 
                placeholder="Circular heading..." 
                value={notTitle} 
                onChange={e => setNotTitle(e.target.value)} 
                required 
              />
              
              <Textarea 
                label="संदेश (Content/Message) *" 
                placeholder="Notice details, guidelines or text..." 
                value={notContent} 
                onChange={e => setNotContent(e.target.value)} 
                required 
                rows={5}
              />

              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="block text-xs font-bold mb-1 uppercase tracking-wide text-slate-500">श्रेणी (Category) *</label>
                  <select 
                    value={notCat} 
                    onChange={e => setNotCat(e.target.value as any)} 
                    className="w-full p-2.5 border border-slate-200 dark:border-slate-700 rounded-xl bg-white dark:bg-slate-800 text-xs font-semibold outline-none"
                    required
                  >
                    <option value="announcement">घोषणा (Announcement)</option>
                    <option value="notice">सर्कुलर (Notice/Circular)</option>
                    <option value="result">परिणाम (Result)</option>
                    <option value="RECRUITMENTS">भर्तियाँ (RECRUITMENTS)</option>
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-bold mb-1 uppercase tracking-wide text-slate-500">प्राथमिकता (Priority) *</label>
                  <select 
                    value={notPriority} 
                    onChange={e => setNotPriority(e.target.value as any)} 
                    className="w-full p-2.5 border border-slate-200 dark:border-slate-700 rounded-xl bg-white dark:bg-slate-800 text-xs font-semibold outline-none"
                    required
                  >
                    <option value="low">निम्न (Low)</option>
                    <option value="medium">मध्यम (Medium)</option>
                    <option value="high">उच्च (High)</option>
                  </select>
                </div>
              </div>
            </div>

            {/* Right Column: Meta & Attachments */}
            <div className="space-y-3">
              <h4 className="font-bold text-xs uppercase tracking-wide text-orange-600 dark:text-orange-400 border-b pb-1">सेटिंग्स एवं संलग्नक (Settings & Attachment)</h4>
              
              <div className="grid grid-cols-2 gap-2">
                <Input 
                  type="date" 
                  label="सूचना की तिथि (Notice Date)" 
                  value={notDate} 
                  onChange={e => setNotDate(e.target.value)} 
                />
                <Input 
                  type="date" 
                  label="समाप्ति तिथि (Expiry Date) - Optional" 
                  value={notExpiryDate} 
                  onChange={e => setNotExpiryDate(e.target.value)} 
                />
              </div>

              <div className="grid grid-cols-2 gap-2 pt-1">
                <div>
                  <label className="block text-xs font-bold mb-1 uppercase tracking-wide text-slate-500">स्थिति (Status) *</label>
                  <select 
                    value={notStatus} 
                    onChange={e => setNotStatus(e.target.value as any)} 
                    className="w-full p-2.5 border border-slate-200 dark:border-slate-700 rounded-xl bg-white dark:bg-slate-800 text-xs font-semibold outline-none"
                    required
                  >
                    <option value="published">प्रकाशित (Published)</option>
                    <option value="draft">ड्राफ्ट (Draft)</option>
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-bold mb-1 uppercase tracking-wide text-slate-500">दृश्यता (Visibility) *</label>
                  <select 
                    value={notVisibility} 
                    onChange={e => setNotVisibility(e.target.value as any)} 
                    className="w-full p-2.5 border border-slate-200 dark:border-slate-700 rounded-xl bg-white dark:bg-slate-800 text-xs font-semibold outline-none"
                    required
                  >
                    <option value="public">सार्वजनिक (Public)</option>
                    <option value="internal">आंतरिक (Internal/Faculty)</option>
                  </select>
                </div>
              </div>

              {/* Attachment Section */}
              <div className="space-y-2 pt-1">
                <label className="block text-xs font-bold uppercase tracking-wide text-slate-500">संलग्नक फ़ाइल (Attachment File - PDF, DOC, DOCX, Image)</label>
                
                {notAttachmentUrl ? (
                  <div className="border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800/40 rounded-xl p-3 flex flex-col gap-2">
                    <div className="flex items-center justify-between">
                      <span className="flex items-center gap-1.5 text-xs font-bold text-slate-700 dark:text-slate-200 truncate max-w-[200px]" title={notAttachmentName}>
                        <Paperclip className="w-3.5 h-3.5 text-orange-500 shrink-0" />
                        <span className="truncate">{notAttachmentName || 'संलग्नक (Attachment)'}</span>
                      </span>
                      <button
                        type="button"
                        onClick={() => {
                          setNotAttachmentUrl('');
                          setNotAttachmentName('');
                        }}
                        className="bg-red-50 hover:bg-red-100 text-red-600 dark:bg-red-950/30 dark:hover:bg-red-950/50 p-1 rounded-full cursor-pointer"
                        title="संलग्नक हटाएं (Remove Attachment)"
                      >
                        <X className="w-3.5 h-3.5" />
                      </button>
                    </div>

                    <div className="flex gap-2 justify-end text-[10px] font-extrabold">
                      <a
                        href={notAttachmentUrl}
                        download={notAttachmentName || 'attachment'}
                        className="px-2.5 py-1 bg-slate-200 hover:bg-slate-300 dark:bg-slate-700 dark:hover:bg-slate-650 text-slate-700 dark:text-slate-200 rounded-lg cursor-pointer"
                      >
                        डाउनलोड (Download)
                      </a>
                      <a
                        href={notAttachmentUrl}
                        target="_blank"
                        rel="noreferrer"
                        className="px-2.5 py-1 bg-orange-600 text-white rounded-lg cursor-pointer flex items-center justify-center"
                      >
                        पूर्वावलोकन (Preview)
                      </a>
                    </div>
                  </div>
                ) : (
                  <div className="border-2 border-dashed border-slate-200 dark:border-slate-700 rounded-2xl p-4 flex flex-col items-center justify-center gap-2 text-center bg-slate-50/50 dark:bg-slate-800/10 hover:bg-slate-100/50 dark:hover:bg-slate-800/25 transition-all">
                    <Paperclip className="w-6 h-6 text-slate-400" />
                    <div className="space-y-0.5">
                      <p className="text-[10px] font-bold text-slate-600 dark:text-slate-300">फ़ाइल अपलोड करें (Upload File)</p>
                      <p className="text-[8px] text-slate-400">PDF, DOC, DOCX, JPG, PNG (Max 10MB)</p>
                    </div>
                    <input
                      type="file"
                      id="notice-attachment-picker"
                      accept=".pdf,.doc,.docx,.jpg,.jpeg,.png,.webp"
                      onChange={handleNoticeAttachmentUpload}
                      className="hidden"
                    />
                    <label
                      htmlFor="notice-attachment-picker"
                      className="px-3 py-1.5 bg-slate-200 hover:bg-slate-300 dark:bg-slate-800 dark:hover:bg-slate-700 rounded-lg text-[10px] font-bold cursor-pointer transition-all"
                    >
                      संलग्न करें (Browse)
                    </label>
                  </div>
                )}
              </div>

              {/* Checkboxes: Pinned & Featured */}
              <div className="flex flex-col gap-2.5 pt-2">
                <label className="flex items-center gap-2 text-xs font-bold text-slate-700 dark:text-slate-300 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={notPinned}
                    onChange={e => setNotPinned(e.target.checked)}
                    className="rounded border-slate-300 dark:border-slate-700 text-orange-600 focus:ring-orange-500 w-4 h-4 cursor-pointer"
                  />
                  <span>शीर्ष पर पिन करें (Pin to Top of Notice Board)</span>
                </label>

                <label className="flex items-center gap-2 text-xs font-bold text-slate-700 dark:text-slate-300 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={notFeatured}
                    onChange={e => setNotFeatured(e.target.checked)}
                    className="rounded border-slate-300 dark:border-slate-700 text-orange-600 focus:ring-orange-500 w-4 h-4 cursor-pointer"
                  />
                  <span>मुख्य रुप से दिखाएं (Featured Notice)</span>
                </label>
              </div>
            </div>
          </div>

          <div className="flex justify-end gap-3 pt-4 border-t border-slate-100 dark:border-slate-800">
            <Button 
              type="button" 
              variant="ghost" 
              onClick={() => {
                setIsNewNoticeOpen(false);
                resetNoticeForm();
              }}
            >
              रद्द करें (Cancel)
            </Button>
            <Button type="submit" variant="saffron">
              {editingNotice ? 'अद्यतन सहेजें (Save Changes)' : 'सूचना प्रकाशित करें (Post Notice)'}
            </Button>
          </div>
        </form>
      </Modal>

      {/* MODAL: DELETE NOTICE CONFIRMATION DIALOG */}
      <Modal
        isOpen={noticeToDeleteId !== null}
        onClose={() => setNoticeToDeleteId(null)}
        title="सूचना पट्ट से हटाना? (Confirm Deletion)"
      >
        <div className="space-y-4 text-left p-1">
          <div className="flex items-start gap-3 bg-red-50 dark:bg-red-950/20 p-3 rounded-2xl border border-red-200 dark:border-red-900/50">
            <AlertTriangle className="w-5 h-5 text-red-600 dark:text-red-400 shrink-0 mt-0.5" />
            <div>
              <h4 className="font-extrabold text-sm text-red-800 dark:text-red-400">चेतावनी (Warning)</h4>
              <p className="text-xs text-red-700 dark:text-red-300 mt-1 leading-relaxed">
                क्या आप वाकई इस घोषणा को सूचना पट्ट से पूर्णतः हटाना चाहते हैं? यह क्रिया पूर्ववत नहीं की जा सकती तथा सूचना सदैव के लिए निरस्त हो जाएगी।
              </p>
            </div>
          </div>

          <div className="flex justify-end gap-3 pt-3 border-t border-slate-100 dark:border-slate-800">
            <Button
              variant="ghost"
              onClick={() => setNoticeToDeleteId(null)}
            >
              रद्द करें (Cancel)
            </Button>
            <Button
              variant="destructive"
              onClick={handleDeleteNoticeConfirm}
            >
              हाँ, हटाएं (Confirm Delete)
            </Button>
          </div>
        </div>
      </Modal>

      {/* MODAL: DELETE EVENT CONFIRMATION DIALOG */}
      <Modal
        isOpen={eventToDeleteId !== null}
        onClose={() => setEventToDeleteId(null)}
        title={language === 'hi' ? 'कार्यक्रम हटाएं? (Delete Event?)' : 'Delete Event?'}
      >
        <div className="space-y-4 text-left p-1 animate-fadeIn">
          <div className="flex flex-col gap-3">
            <div className="flex items-start gap-3 bg-red-50 dark:bg-red-950/20 p-3.5 rounded-2xl border border-red-100 dark:border-red-900/40">
              <AlertTriangle className="w-5 h-5 text-red-600 dark:text-red-400 shrink-0 mt-0.5" />
              <div className="space-y-1">
                <h4 className="font-extrabold text-sm text-red-800 dark:text-red-400">
                  {language === 'hi' ? 'कार्यक्रम हटाना? (Delete Event?)' : 'Delete Event?'}
                </h4>
                <p className="text-xs text-red-700 dark:text-red-300 leading-relaxed font-semibold">
                  {language === 'hi' 
                    ? 'क्या आप वाकई इस कार्यक्रम को हटाना चाहते हैं?' 
                    : 'Are you sure you want to delete this event?'}
                </p>
                <p className="text-xs text-red-600 dark:text-red-400 leading-relaxed font-semibold">
                  {language === 'hi' ? 'यह क्रिया पूर्ववत नहीं की जा सकती।' : 'This action cannot be undone.'}
                </p>
              </div>
            </div>

            {eventToDeleteId && allPasses.some(p => p.eventId === eventToDeleteId && p.status !== 'cancelled') && (
              <div className="flex items-start gap-3 bg-amber-50 dark:bg-amber-950/20 p-3.5 rounded-2xl border border-amber-200 dark:border-amber-900/40">
                <ShieldAlert className="w-5 h-5 text-amber-600 dark:text-amber-400 shrink-0 mt-0.5" />
                <div className="space-y-1">
                  <h4 className="font-extrabold text-sm text-amber-800 dark:text-amber-400">
                    {language === 'hi' ? 'पंजीकरण चेतावनी (Registrations Alert)' : 'Registrations Warning'}
                  </h4>
                  <p className="text-xs text-amber-700 dark:text-amber-300 leading-relaxed font-bold">
                    This event already has registrations. Deleting it may affect participant records.
                  </p>
                  <p className="text-[11px] text-amber-600 dark:text-amber-400 leading-relaxed font-semibold">
                    {language === 'hi'
                      ? 'इस कार्यक्रम में पहले से ही सक्रिय पंजीकरण मौजूद हैं। यदि आप इसे हटाते हैं, तो छात्रों के डिजिटल पास निरस्त हो जाएंगे।'
                      : 'Students have already registered for this event. Deleting it will revoke all active entrance passes.'}
                  </p>
                </div>
              </div>
            )}
          </div>

          <div className="flex justify-end gap-3 pt-4 border-t border-slate-100 dark:border-slate-800">
            <Button
              variant="ghost"
              onClick={() => setEventToDeleteId(null)}
              className="text-slate-500 font-bold"
            >
              {language === 'hi' ? 'रद्द करें (Cancel)' : 'Cancel'}
            </Button>
            <Button
              variant="destructive"
              onClick={handleDeleteEventConfirm}
              className="font-bold px-6"
            >
              {language === 'hi' ? 'हटाएं (Delete)' : 'Delete'}
            </Button>
          </div>
        </div>
      </Modal>

      {/* MODAL: VIEW NOTICE DETAIL */}
      <Modal
        isOpen={viewingNotice !== null}
        onClose={() => setViewingNotice(null)}
        title="सूचना विवरण (Notice Details)"
      >
        {viewingNotice && (
          <div className="space-y-4 text-left max-h-[75vh] overflow-y-auto pr-2 scrollbar-thin">
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 dark:border-slate-800 pb-3">
              <div className="flex items-center gap-1.5 flex-wrap">
                <Badge variant={viewingNotice.category === 'result' ? 'success' : viewingNotice.category === 'announcement' ? 'saffron' : viewingNotice.category === 'RECRUITMENTS' ? 'destructive' : 'info'}>
                  {viewingNotice.category.toUpperCase()}
                </Badge>
                {viewingNotice.isPinned && (
                  <span className="flex items-center gap-0.5 text-[9px] font-extrabold text-orange-600 bg-orange-100 dark:bg-orange-950 px-1.5 py-0.5 rounded-full">
                    <Pin className="w-2.5 h-2.5 rotate-45" /> PINNED
                  </span>
                )}
                <Badge variant={viewingNotice.priority === 'high' ? 'destructive' : viewingNotice.priority === 'low' ? 'ghost' : 'info'}>
                  {viewingNotice.priority || 'medium'} Priority
                </Badge>
              </div>
              <span className="text-xs text-slate-400 font-mono">
                {new Date(viewingNotice.createdAt).toLocaleDateString('en-IN')}
              </span>
            </div>

            <div className="space-y-2">
              <h3 className="font-extrabold text-lg text-slate-900 dark:text-white leading-snug">
                {viewingNotice.title}
              </h3>
              <p className="text-xs text-slate-700 dark:text-slate-300 whitespace-pre-wrap leading-relaxed bg-slate-50 dark:bg-slate-900 p-4 rounded-2xl border border-slate-100 dark:border-slate-800/60 font-sans">
                {viewingNotice.content}
              </p>
            </div>

            {/* Meta details */}
            <div className="grid grid-cols-2 gap-3 text-xs border-t border-b border-slate-100 dark:border-slate-800/85 py-3 font-semibold">
              <div>
                <span className="text-slate-400 font-bold block">स्थिति (Status):</span>
                <span className="font-semibold text-slate-800 dark:text-slate-200 capitalize">{viewingNotice.status || 'published'}</span>
              </div>
              <div>
                <span className="text-slate-400 font-bold block">दृश्यता (Visibility):</span>
                <span className="font-semibold text-slate-800 dark:text-slate-200 capitalize">{viewingNotice.visibility || 'public'}</span>
              </div>
              <div>
                <span className="text-slate-400 font-bold block">अंतिम संशोधन (Last Modified):</span>
                <span className="font-semibold text-slate-800 dark:text-slate-200">
                  {viewingNotice.updatedAt ? new Date(viewingNotice.updatedAt).toLocaleString('en-IN') : 'N/A'}
                </span>
              </div>
              {viewingNotice.expiryDate && (
                <div>
                  <span className="text-slate-400 font-bold block text-red-500">समाप्ति तिथि (Expiry Date):</span>
                  <span className="font-semibold text-red-600 dark:text-red-400">
                    {new Date(viewingNotice.expiryDate).toLocaleDateString('en-IN')}
                  </span>
                </div>
              )}
            </div>

            {/* Attachment preview / download */}
            {viewingNotice.attachmentUrl && (
              <div className="space-y-2">
                <h4 className="font-bold text-xs uppercase tracking-wide text-slate-500">संलग्न फ़ाइल (Attached Attachment)</h4>
                <div className="border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900/60 p-3 rounded-2xl flex flex-col gap-2">
                  <div className="flex items-center gap-2">
                    <Paperclip className="w-4 h-4 text-orange-500 shrink-0" />
                    <span className="text-xs font-bold text-slate-800 dark:text-slate-200 truncate max-w-xs">{viewingNotice.attachmentName || 'Circular attachment'}</span>
                  </div>
                  <div className="flex gap-2 justify-end">
                    <a
                      href={viewingNotice.attachmentUrl}
                      download={viewingNotice.attachmentName || 'attachment'}
                      className="px-3 h-9 text-xs font-bold bg-slate-200 dark:bg-slate-800 text-slate-700 dark:text-slate-300 rounded-xl hover:bg-slate-300 dark:hover:bg-slate-700 cursor-pointer flex items-center justify-center gap-1 transition-all"
                    >
                      डाउनलोड (Download)
                    </a>
                  </div>
                  {viewingNotice.attachmentUrl.startsWith('data:image/') ? (
                    <div className="w-full mt-2 border border-slate-200 dark:border-slate-700 rounded-xl overflow-hidden bg-white dark:bg-slate-950 p-2">
                      <img
                        src={viewingNotice.attachmentUrl}
                        alt="Attachment preview"
                        referrerPolicy="no-referrer"
                        className="max-h-[250px] w-auto mx-auto object-contain rounded-lg"
                      />
                    </div>
                  ) : viewingNotice.attachmentUrl.startsWith('data:application/pdf') ? (
                    <div className="w-full h-[300px] border border-slate-200 dark:border-slate-700 rounded-xl overflow-hidden mt-2">
                      <iframe
                        src={viewingNotice.attachmentUrl}
                        className="w-full h-full border-none"
                        title="PDF Preview"
                      />
                    </div>
                  ) : (
                    <p className="text-[11px] text-slate-400 italic">इस फ़ाइल प्रारूप का सीधा पूर्वावलोकन उपलब्ध नहीं है। कृपया डाउनलोड करें।</p>
                  )}
                </div>
              </div>
            )}

            <div className="flex justify-end pt-2 border-t border-slate-100 dark:border-slate-800">
              <Button
                variant="ghost"
                onClick={() => setViewingNotice(null)}
              >
                बंद करें (Close)
              </Button>
            </div>
          </div>
        )}
      </Modal>

      {/* MODAL: ADD/EDIT TEAM MEMBER */}
      <Modal 
        isOpen={isTeamModalOpen} 
        onClose={() => setIsTeamModalOpen(false)} 
        title={editingMemberId ? "टीम सदस्य के विवरण संपादित करें" : "नया टीम सदस्य जोड़ें"}
      >
        <form onSubmit={handleSaveTeamMember} className="space-y-4 text-left max-h-[80vh] overflow-y-auto pr-2 scrollbar-thin">
          
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            
            <div className="space-y-3">
              <Input 
                label="पूरा नाम (Full Name) *" 
                placeholder="उदा. राहुल कुमार" 
                value={memberName} 
                onChange={e => setMemberName(e.target.value)} 
                required 
              />

              <Input 
                label="पद (Designation/Position) *" 
                placeholder="उदा. President, Coordinator, Editor" 
                value={memberPosition} 
                onChange={e => setMemberPosition(e.target.value)} 
                required 
              />

              <Input 
                label="विभाग (Department) - वैकल्पिक" 
                placeholder="उदा. Department of Hindi" 
                value={memberDepartment} 
                onChange={e => setMemberDepartment(e.target.value)} 
              />

              <div>
                <label className="block text-xs font-bold mb-1 uppercase tracking-wide text-slate-500">समिति (Committee) *</label>
                <select 
                  value={memberCommittee} 
                  onChange={e => setMemberCommittee(e.target.value)} 
                  className="w-full p-2.5 border border-slate-200 dark:border-slate-700 rounded-xl bg-white dark:bg-slate-800 text-xs font-semibold outline-none"
                  required
                >
                  <option value="Executive Committee">Executive Committee</option>
                  <option value="Executive Committee & Editorial Team">Executive Committee & Editorial Team</option>
                  <option value="Editorial Team">Editorial Team</option>
                  <option value="Design Team">Design Team</option>
                  <option value="Technical Team">Technical Team</option>
                  <option value="Photography Team">Photography Team</option>
                  <option value="Media Team">Media Team</option>
                  <option value="Faculty Advisors">Faculty Advisors (संकाय सलाहकार)</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-bold mb-1 uppercase tracking-wide text-slate-500">शैक्षणिक सत्र (Session) *</label>
                <select 
                  value={memberSession} 
                  onChange={e => setMemberSession(e.target.value)} 
                  className="w-full p-2.5 border border-slate-200 dark:border-slate-700 rounded-xl bg-white dark:bg-slate-800 text-xs font-semibold outline-none"
                  required
                >
                  <option value="2025-26">2025-26</option>
                  <option value="2026-27">2026-27</option>
                  <option value="2024-25">2024-25</option>
                  <option value="2023-24">2023-24</option>
                  <option value="2022-23">2022-23</option>
                  <option value="2021-22">2021-22</option>
                </select>
              </div>
            </div>

            <div className="space-y-3">
              
              {/* Photo Upload with Preview & Auto Base64 compression */}
              <div>
                <label className="block text-xs font-bold mb-1.5 uppercase tracking-wide text-slate-500">प्रोफ़ाइल चित्र (Profile Photo) *</label>
                <div className="border-2 border-dashed border-slate-200 dark:border-slate-700 rounded-2xl p-4 flex flex-col items-center justify-center gap-3 text-center bg-slate-50/50 dark:bg-slate-800/10">
                  {memberPhotoUrl ? (
                    <div className="relative group">
                      <img 
                        src={memberPhotoUrl} 
                        alt="Preview" 
                        referrerPolicy="no-referrer"
                        className="w-20 h-20 rounded-full object-cover border border-slate-300 dark:border-slate-700 shadow-md" 
                      />
                      <button
                        type="button"
                        onClick={() => setMemberPhotoUrl('')}
                        className="absolute -top-1.5 -right-1.5 bg-red-600 hover:bg-red-700 text-white p-1 rounded-full cursor-pointer shadow"
                        title="हटाएं"
                      >
                        <X className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  ) : (
                    <div className="w-12 h-12 rounded-full bg-slate-100 dark:bg-slate-800 flex items-center justify-center text-slate-400">
                      <Users className="w-5 h-5" />
                    </div>
                  )}

                  <div className="space-y-1">
                    <p className="text-[10px] font-bold text-slate-600 dark:text-slate-300">ड्रैग और ड्रॉप करें या फ़ाइल चुनें</p>
                    <p className="text-[9px] text-slate-400 font-medium">PNG, JPG, JPEG (Max 5MB)</p>
                  </div>

                  <input 
                    type="file" 
                    accept=".jpg,.jpeg,.png,.webp"
                    onChange={handlePhotoUpload}
                    className="hidden" 
                    id="team-photo-file-picker" 
                  />
                  <label 
                    htmlFor="team-photo-file-picker"
                    className="px-3 py-1.5 bg-slate-200 hover:bg-slate-300 dark:bg-slate-800 dark:hover:bg-slate-700 rounded-xl text-[10px] font-bold cursor-pointer transition-all"
                  >
                    फ़ाइल चुनें (Browse)
                  </label>
                </div>
              </div>

              <Textarea 
                label="लघु परिचय (Bio) - वैकल्पिक" 
                placeholder="उदा. हिंदी साहित्य की सेवा में तत्पर..." 
                value={memberBio} 
                onChange={e => setMemberBio(e.target.value)} 
                rows={2}
              />

              <div className="grid grid-cols-2 gap-2">
                <Input 
                  label="ईमेल (Email)" 
                  placeholder="name@email.com" 
                  value={memberEmail} 
                  onChange={e => setMemberEmail(e.target.value)} 
                  type="email"
                />
                <Input 
                  label="फ़ोन (Phone)" 
                  placeholder="+91" 
                  value={memberPhone} 
                  onChange={e => setMemberPhone(e.target.value)} 
                  type="tel"
                />
              </div>

              <div className="grid grid-cols-2 gap-2">
                <Input 
                  label="LinkedIn URL" 
                  placeholder="https://linkedin.com/..." 
                  value={memberLinkedinUrl} 
                  onChange={e => setMemberLinkedinUrl(e.target.value)} 
                />
                <Input 
                  label="Instagram URL" 
                  placeholder="https://instagram.com/..." 
                  value={memberInstagramUrl} 
                  onChange={e => setMemberInstagramUrl(e.target.value)} 
                />
              </div>

              <div>
                <label className="block text-xs font-bold mb-1 uppercase tracking-wide text-slate-500">सदस्यता स्थिति (Status)</label>
                <div className="flex gap-4 mt-1.5">
                  <label className="flex items-center gap-1.5 text-xs font-semibold cursor-pointer">
                    <input 
                      type="radio" 
                      name="memberStatus" 
                      checked={memberStatus === 'Active'} 
                      onChange={() => setMemberStatus('Active')} 
                      className="accent-orange-500" 
                    />
                    सक्रिय (Active)
                  </label>
                  <label className="flex items-center gap-1.5 text-xs font-semibold cursor-pointer">
                    <input 
                      type="radio" 
                      name="memberStatus" 
                      checked={memberStatus === 'Inactive'} 
                      onChange={() => setMemberStatus('Inactive')} 
                      className="accent-orange-500" 
                    />
                    निष्क्रिय (Inactive)
                  </label>
                </div>
              </div>
            </div>
          </div>

          <div className="flex justify-end gap-3 pt-4 border-t border-slate-200 dark:border-slate-800">
            <Button type="button" variant="ghost" onClick={() => setIsTeamModalOpen(false)}>रद्द करें (Cancel)</Button>
            <Button type="submit" variant="saffron">सदस्य सहेजें (Save Member)</Button>
          </div>
        </form>
      </Modal>

      {/* MODAL: VIEW TEAM MEMBER DETAILS */}
      <Modal
        isOpen={viewingMember !== null}
        onClose={() => setViewingMember(null)}
        title={language === 'hi' ? 'सदस्य प्रोफ़ाइल विवरण' : 'Member Profile Details'}
      >
        {viewingMember && (
          <div className="space-y-6 text-left max-h-[85vh] overflow-y-auto pr-1">
            <div className="flex flex-col sm:flex-row items-center gap-5 pb-5 border-b border-slate-100 dark:border-slate-800">
              <img
                src={viewingMember.photoUrl}
                alt={viewingMember.name}
                referrerPolicy="no-referrer"
                className="w-24 h-24 rounded-2xl object-cover shadow-md border-2 border-orange-500/30 bg-slate-100 shrink-0"
              />
              <div className="space-y-2 text-center sm:text-left">
                <div className="flex flex-wrap items-center justify-center sm:justify-start gap-2">
                  <Badge variant={viewingMember.status !== 'Inactive' ? 'success' : 'slate'}>
                    {viewingMember.status !== 'Inactive' ? 'ACTIVE' : 'INACTIVE'}
                  </Badge>
                  {viewingMember.roleCategory === 'faculty' && (
                    <Badge variant="danger">Faculty</Badge>
                  )}
                </div>
                <h3 className="text-xl font-black text-slate-950 dark:text-white leading-tight font-sans">
                  {viewingMember.name}
                </h3>
                <p className="text-xs font-bold text-orange-600 dark:text-orange-400">
                  {viewingMember.position}
                </p>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs font-semibold">
              <div className="p-3 bg-slate-50 dark:bg-slate-900 rounded-xl space-y-1">
                <span className="text-[10px] text-slate-400 uppercase tracking-wider block">विभाग (Department)</span>
                <span className="text-slate-800 dark:text-slate-200">{viewingMember.department || 'Department of Hindi'}</span>
              </div>
              <div className="p-3 bg-slate-50 dark:bg-slate-900 rounded-xl space-y-1">
                <span className="text-[10px] text-slate-400 uppercase tracking-wider block">सत्र (Session)</span>
                <span className="text-slate-800 dark:text-slate-200">{viewingMember.session || '2025-26'}</span>
              </div>
              <div className="p-3 bg-slate-50 dark:bg-slate-900 rounded-xl space-y-1">
                <span className="text-[10px] text-slate-400 uppercase tracking-wider block">समिति (Committee)</span>
                <span className="text-slate-800 dark:text-slate-200">{viewingMember.committee || 'Executive Committee'}</span>
              </div>
              <div className="p-3 bg-slate-50 dark:bg-slate-900 rounded-xl space-y-1">
                <span className="text-[10px] text-slate-400 uppercase tracking-wider block">भूमिका वर्ग (Role Category)</span>
                <span className="text-slate-800 dark:text-slate-200 capitalize">{viewingMember.roleCategory}</span>
              </div>
            </div>

            <div className="space-y-2">
              <span className="text-[10px] text-slate-400 uppercase tracking-wider font-bold block">जीवनी (Biography)</span>
              <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed font-medium bg-slate-50 dark:bg-slate-900/50 p-4 rounded-xl border border-slate-150 dark:border-slate-800/60">
                {viewingMember.bio || (language === 'hi' ? 'कोई परिचय उपलब्ध नहीं है।' : 'No profile description provided.')}
              </p>
            </div>

            {/* Social profiles & contacts */}
            <div className="space-y-3 pt-3 border-t border-slate-100 dark:border-slate-800">
              <span className="text-[10px] text-slate-400 uppercase tracking-wider font-bold block">संपर्क सूत्र (Contact Details)</span>
              <div className="flex flex-wrap gap-2">
                {viewingMember.email && (
                  <a
                    href={`mailto:${viewingMember.email}`}
                    className="flex items-center gap-2 px-3 py-2 bg-slate-100 dark:bg-slate-850 hover:bg-orange-500 hover:text-white dark:hover:bg-orange-500 rounded-xl text-slate-700 dark:text-slate-300 transition-colors text-xs font-semibold"
                  >
                    <Mail className="w-4 h-4" /> {viewingMember.email}
                  </a>
                )}
                {viewingMember.phone && (
                  <a
                    href={`tel:${viewingMember.phone}`}
                    className="flex items-center gap-2 px-3 py-2 bg-slate-100 dark:bg-slate-850 hover:bg-orange-500 hover:text-white dark:hover:bg-orange-500 rounded-xl text-slate-700 dark:text-slate-300 transition-colors text-xs font-semibold"
                  >
                    <Phone className="w-4 h-4" /> {viewingMember.phone}
                  </a>
                )}
                {viewingMember.linkedinUrl && (
                  <a
                    href={viewingMember.linkedinUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex items-center gap-2 px-3 py-2 bg-slate-100 dark:bg-slate-850 hover:bg-blue-600 hover:text-white rounded-xl text-slate-700 dark:text-slate-300 transition-colors text-xs font-semibold"
                  >
                    <Linkedin className="w-4 h-4" /> LinkedIn
                  </a>
                )}
                {viewingMember.instagramUrl && (
                  <a
                    href={viewingMember.instagramUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex items-center gap-2 px-3 py-2 bg-slate-100 dark:bg-slate-850 hover:bg-pink-600 hover:text-white rounded-xl text-slate-700 dark:text-slate-300 transition-colors text-xs font-semibold"
                  >
                    <Instagram className="w-4 h-4" /> Instagram
                  </a>
                )}
              </div>
            </div>

            <div className="flex justify-end pt-2">
              <Button onClick={() => setViewingMember(null)} variant="slate">
                {language === 'hi' ? 'बंद करें' : 'Close'}
              </Button>
            </div>
          </div>
        )}
      </Modal>

      {/* MODAL: EVENT REGISTRATIONS LIST */}
      <Modal
        isOpen={selectedEventRegs !== null}
        onClose={() => setSelectedEventRegs(null)}
        title={`पंजीकरण सूची (Registration List): ${selectedEventRegs?.title || ''}`}
      >
        {selectedEventRegs && (
          <div className="space-y-4 text-left max-h-[75vh] overflow-y-auto pr-1">
            <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center bg-slate-50 dark:bg-slate-900 p-4 rounded-2xl border border-slate-100 dark:border-slate-800 gap-3">
              <div>
                <span className="text-[10px] text-slate-400 font-bold uppercase tracking-wider block">कुल पंजीकृत छात्र</span>
                <span className="text-xl font-black mt-1 block font-mono">
                  {allPasses.filter(p => p.eventId === selectedEventRegs.id).length} / {selectedEventRegs.maxParticipants}
                </span>
              </div>
              <Button
                variant="saffron"
                size="sm"
                leftIcon={<FileSpreadsheet className="w-4 h-4" />}
                onClick={() => {
                  const regs = allPasses.filter(p => p.eventId === selectedEventRegs.id);
                  const headers = "PassID,StudentName,RollNumber,Course,Status,ScannedAt\n";
                  const rows = regs.map(p => `${p.id},"${p.studentName}",${p.rollNumber},"${p.course}",${p.status},${p.scannedAt || 'N/A'}`).join("\n");
                  const blob = new Blob([headers + rows], { type: 'text/csv;charset=utf-8;' });
                  const url = URL.createObjectURL(blob);
                  const a = document.createElement('a');
                  a.href = url;
                  a.download = `attendance_${selectedEventRegs.title.replace(/\s+/g, '_')}.csv`;
                  a.click();
                  toast.success('पंजीकरण रिपोर्ट डाउनलोड की गई!');
                }}
              >
                CSV रिपोर्ट डाउनलोड करें
              </Button>
            </div>

            <div className="overflow-x-auto rounded-xl border border-slate-200 dark:border-slate-850">
              <table className="w-full text-left text-xs divide-y divide-slate-250 dark:divide-slate-800">
                <thead className="bg-slate-50 dark:bg-slate-800/80 text-slate-500 font-bold uppercase">
                  <tr>
                    <th className="p-3">छात्र का नाम (Name)</th>
                    <th className="p-3">रोल नंबर (Roll No)</th>
                    <th className="p-3">कोर्स (Course)</th>
                    <th className="p-3">स्थिति (Status)</th>
                    <th className="p-3">कार्रवाई (Action)</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-150 dark:divide-slate-800/60">
                  {allPasses.filter(p => p.eventId === selectedEventRegs.id).length === 0 ? (
                    <tr>
                      <td colSpan={5} className="p-6 text-center text-slate-400 font-medium">
                        इस कार्यक्रम में अभी तक कोई पंजीकरण नहीं हुआ है।
                      </td>
                    </tr>
                  ) : (
                    allPasses.filter(p => p.eventId === selectedEventRegs.id).map(p => (
                      <tr key={p.id} className="hover:bg-slate-50 dark:hover:bg-slate-800/40 font-medium text-slate-700 dark:text-slate-300">
                        <td className="p-3 font-bold text-slate-900 dark:text-white">{p.studentName}</td>
                        <td className="p-3 font-mono">{p.rollNumber}</td>
                        <td className="p-3">{p.course}</td>
                        <td className="p-3">
                          <Badge 
                            variant={
                              p.status === 'present' ? 'success' : 
                              p.status === 'rejected' ? 'danger' : 
                              p.status === 'pending' ? 'saffron' : 'success'
                            }
                          >
                            {
                              p.status === 'present' ? 'PRESENT' : 
                              p.status === 'rejected' ? 'REJECTED' : 
                              p.status === 'pending' ? 'PENDING APPROVAL' : 'APPROVED'
                            }
                          </Badge>
                        </td>
                        <td className="p-3">
                          {p.status === 'pending' ? (
                            <div className="flex gap-1.5">
                              <button
                                onClick={async () => {
                                  try {
                                    await onUpdateRegistrationStatus(p.id, 'registered');
                                  } catch (e) {
                                    toast.error('अनुमोदन करने में त्रुटि हुई (Error approving).');
                                  }
                                }}
                                className="bg-emerald-600 hover:bg-emerald-700 active:bg-emerald-800 text-white font-bold rounded-lg px-2.5 py-1 text-[10px] tracking-wide transition-colors"
                              >
                                स्वीकार करें
                              </button>
                              <button
                                onClick={async () => {
                                  try {
                                    await onUpdateRegistrationStatus(p.id, 'rejected');
                                  } catch (e) {
                                    toast.error('अस्वीकार करने में त्रुटि हुई (Error rejecting).');
                                  }
                                }}
                                className="bg-rose-600 hover:bg-rose-700 active:bg-rose-800 text-white font-bold rounded-lg px-2.5 py-1 text-[10px] tracking-wide transition-colors"
                              >
                                अस्वीकार
                              </button>
                            </div>
                          ) : (
                            <span className="text-slate-400 dark:text-slate-500 text-[10px] font-bold uppercase tracking-wide">
                              कोई कार्रवाई नहीं (Done)
                            </span>
                          )}
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>

            <div className="flex justify-end gap-2 pt-2">
              <Button variant="slate" onClick={() => setSelectedEventRegs(null)}>
                बंद करें (Close)
              </Button>
            </div>
          </div>
        )}
      </Modal>

      {/* MODAL: EVENT SHARE OPTIONS */}
      <Modal
        isOpen={sharingEvent !== null}
        onClose={() => setSharingEvent(null)}
        title="साहित्यिक कार्यक्रम साझा करें (Share Event)"
      >
        {sharingEvent && (
          <div className="space-y-4 text-left">
            <p className="text-xs font-semibold text-slate-500">
              छात्रों और शिक्षकों के साथ सीधे पंजीकरण पृष्ठ साझा करने के लिए नीचे दिए गए विकल्पों में से किसी एक को चुनें।
            </p>
            
            <div className="p-3.5 bg-slate-50 dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 flex items-center justify-between gap-3">
              <span className="text-xs truncate font-mono select-all font-bold text-slate-600 dark:text-slate-400 flex-1">
                {getShareUrl(sharingEvent.id)}
              </span>
              <Button 
                variant="saffron" 
                size="sm" 
                leftIcon={<Copy className="w-3.5 h-3.5" />}
                onClick={() => handleCopyLink(sharingEvent.id)}
              >
                कॉपी लिंक
              </Button>
            </div>

            <div className="grid grid-cols-2 gap-2.5 pt-2">
              <a
                href={`https://api.whatsapp.com/send?text=${encodeURIComponent(`अरुणोदय हिंदी साहित्यिक कार्यक्रम में शामिल हों: ${sharingEvent.title}\nपंजीकरण करने के लिए लिंक खोलें: ${getShareUrl(sharingEvent.id)}`)}`}
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center justify-center gap-2 p-3 bg-emerald-50 dark:bg-emerald-950/30 text-emerald-700 dark:text-emerald-400 hover:bg-emerald-100 dark:hover:bg-emerald-900/40 rounded-xl font-bold text-xs transition-colors"
              >
                WhatsApp पर भेजें
              </a>
              <a
                href={`https://t.me/share/url?url=${encodeURIComponent(getShareUrl(sharingEvent.id))}&text=${encodeURIComponent(sharingEvent.title)}`}
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center justify-center gap-2 p-3 bg-sky-50 dark:bg-sky-950/30 text-sky-700 dark:text-sky-400 hover:bg-sky-100 dark:hover:bg-sky-900/40 rounded-xl font-bold text-xs transition-colors"
              >
                Telegram पर साझा करें
              </a>
              <a
                href={`mailto:?subject=${encodeURIComponent(sharingEvent.title)}&body=${encodeURIComponent(`Check out this Hindi Literary society event at Zakir Husain Delhi College:\n\n${sharingEvent.title}\n\nRegister here: ${getShareUrl(sharingEvent.id)}`)}`}
                className="flex items-center justify-center gap-2 p-3 bg-rose-50 dark:bg-rose-950/30 text-rose-700 dark:text-rose-400 hover:bg-rose-100 dark:hover:bg-rose-900/40 rounded-xl font-bold text-xs transition-colors"
              >
                ईमेल (Email)
              </a>
              <a
                href={`https://twitter.com/intent/tweet?url=${encodeURIComponent(getShareUrl(sharingEvent.id))}&text=${encodeURIComponent(sharingEvent.title)}`}
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center justify-center gap-2 p-3 bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-750 text-slate-800 dark:text-slate-200 rounded-xl font-bold text-xs transition-colors"
              >
                X (Twitter)
              </a>
            </div>

            <div className="flex justify-center pt-2">
              <Button 
                variant="outline" 
                size="sm" 
                leftIcon={<QrCode className="w-4 h-4" />}
                onClick={() => {
                  handleDownloadQR(sharingEvent);
                }}
              >
                QR कोड डाउनलोड करें
              </Button>
            </div>

            <div className="flex justify-end gap-2 pt-2 border-t border-slate-100 dark:border-slate-800">
              <Button variant="slate" onClick={() => setSharingEvent(null)}>
                बंद करें (Close)
              </Button>
            </div>
          </div>
        )}
      </Modal>

      {/* MODAL: EVENT PREVIEW */}
      <Modal
        isOpen={previewEvent !== null}
        onClose={() => setPreviewEvent(null)}
        title="कार्यक्रम विवरण पूर्वावलोकन (Event Preview)"
      >
        {previewEvent && (
          <div className="space-y-4 text-left max-h-[75vh] overflow-y-auto pr-1">
            <img 
              src={previewEvent.posterUrl} 
              alt={previewEvent.title} 
              className="w-full h-48 object-cover rounded-2xl border border-slate-100 dark:border-slate-800" 
            />
            
            <div className="space-y-1">
              <div className="flex items-center gap-2">
                <Badge variant="saffron">{previewEvent.category || 'Competition'}</Badge>
                <Badge variant={previewEvent.status === 'published' || previewEvent.status === 'Registration Open' ? 'success' : 'slate'}>
                  {previewEvent.status.toUpperCase()}
                </Badge>
              </div>
              <h3 className="text-xl font-black text-slate-900 dark:text-white mt-1 leading-snug">{previewEvent.title}</h3>
              {previewEvent.titleHindi && <p className="text-sm font-black text-amber-700 dark:text-amber-400 font-sans">{previewEvent.titleHindi}</p>}
            </div>

            <div className="grid grid-cols-2 gap-3 text-xs font-semibold p-3.5 bg-slate-50 dark:bg-slate-900 rounded-2xl border border-slate-100 dark:border-slate-800">
              <div>
                <span className="text-slate-400 block text-[10px] uppercase font-bold tracking-wide">दिनांक एवं समय:</span>
                <span className="text-slate-800 dark:text-slate-200">{previewEvent.date} • {previewEvent.time}</span>
              </div>
              <div>
                <span className="text-slate-400 block text-[10px] uppercase font-bold tracking-wide">स्थान:</span>
                <span className="text-slate-800 dark:text-slate-200">{previewEvent.venue}</span>
              </div>
              <div>
                <span className="text-slate-400 block text-[10px] uppercase font-bold tracking-wide">शुल्क:</span>
                <span className="text-slate-800 dark:text-slate-200">{previewEvent.registrationFee || 'Free'}</span>
              </div>
              <div>
                <span className="text-slate-400 block text-[10px] uppercase font-bold tracking-wide">सीटें (Max Seats):</span>
                <span className="text-slate-800 dark:text-slate-200">{previewEvent.registeredCount || 0} / {previewEvent.maxParticipants}</span>
              </div>
            </div>

            <div className="space-y-1">
              <span className="text-slate-400 text-[10px] uppercase font-bold tracking-wide block">आयोजक विवरण (Organizer):</span>
              <p className="text-xs font-semibold text-slate-800 dark:text-slate-200">{previewEvent.organizerDetails || 'Arunoday Hindi Sahitya Sabha'}</p>
            </div>

            {previewEvent.contactDetails && (
              <div className="space-y-1">
                <span className="text-slate-400 text-[10px] uppercase font-bold tracking-wide block">संपर्क सूत्र (Contact):</span>
                <p className="text-xs font-semibold text-slate-800 dark:text-slate-200">{previewEvent.contactDetails}</p>
              </div>
            )}

            <div className="space-y-1">
              <span className="text-slate-400 text-[10px] uppercase font-bold tracking-wide block">विवरण (Description):</span>
              <p className="text-xs font-medium leading-relaxed bg-white dark:bg-slate-900 p-4 rounded-xl border border-slate-150 dark:border-slate-800 text-slate-700 dark:text-slate-300">{previewEvent.description}</p>
            </div>

            {previewEvent.instructions && (
              <div className="space-y-1">
                <span className="text-slate-400 text-[10px] uppercase font-bold tracking-wide block">विशेष निर्देश (Instructions):</span>
                <p className="text-xs font-bold leading-relaxed bg-amber-50/50 dark:bg-amber-950/20 p-4 rounded-xl border border-amber-100 dark:border-amber-900/40 text-amber-900 dark:text-amber-200">{previewEvent.instructions}</p>
              </div>
            )}

            <div className="flex justify-end pt-2 border-t border-slate-100 dark:border-slate-800">
              <Button variant="slate" onClick={() => setPreviewEvent(null)}>
                बंद करें (Close)
              </Button>
            </div>
          </div>
        )}
      </Modal>

      {/* MODAL: PROPOSED EVENT REVIEW WORKFLOW */}
      <Modal
        isOpen={isReviewModalOpen}
        onClose={() => {
          setIsReviewModalOpen(false);
          setReviewingEvent(null);
        }}
        title="प्रस्तावित कार्यक्रम की समीक्षा (Event Proposal Review)"
      >
        {reviewingEvent && (
          <div className="space-y-4 text-left font-sans">
            <div className="bg-slate-50 dark:bg-slate-900 p-4 rounded-2xl border border-slate-150 dark:border-slate-800 space-y-1">
              <span className="text-[10px] text-slate-400 font-bold uppercase tracking-wider">समीक्षाधीन कार्यक्रम (Reviewing Event)</span>
              <h4 className="text-base font-black text-slate-900 dark:text-white">{reviewingEvent.title}</h4>
              {reviewingEvent.titleHindi && <p className="text-xs font-bold text-amber-700 dark:text-amber-400">{reviewingEvent.titleHindi}</p>}
              <div className="pt-2 text-xs text-slate-500 font-semibold font-mono space-y-0.5">
                <p>विभाग (Department): {reviewingEvent.department || 'N/A'}</p>
                <p>प्रस्तावकर्ता (Created By): {reviewingEvent.creatorName || 'Coordinator'}</p>
              </div>
            </div>

            <div className="space-y-3">
              <div>
                <label className="block text-xs font-bold mb-1 uppercase tracking-wide text-slate-500">निर्णय (Decision) *</label>
                <div className="grid grid-cols-2 gap-3 mt-1">
                  <button
                    type="button"
                    onClick={() => setReviewDecision('approved')}
                    className={`p-3 rounded-xl border font-bold text-xs flex flex-col items-center justify-center gap-1 cursor-pointer transition-all ${
                      reviewDecision === 'approved' 
                        ? 'bg-emerald-650 border-emerald-650 text-white shadow-md' 
                        : 'bg-white dark:bg-slate-800 border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-300'
                    }`}
                  >
                    <Check className="w-5 h-5 shrink-0" />
                    <span>स्वीकार करें (Approve)</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setReviewDecision('rejected')}
                    className={`p-3 rounded-xl border font-bold text-xs flex flex-col items-center justify-center gap-1 cursor-pointer transition-all ${
                      reviewDecision === 'rejected' 
                        ? 'bg-red-650 border-red-650 text-white shadow-md' 
                        : 'bg-white dark:bg-slate-800 border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-300'
                    }`}
                  >
                    <X className="w-5 h-5 shrink-0" />
                    <span>अस्वीकार करें (Reject)</span>
                  </button>
                </div>
              </div>

              <div className="space-y-1">
                <label className="block text-xs font-bold uppercase tracking-wide text-slate-500">पुनरीक्षण टिप्पणी (Review Comments/Feedback) *</label>
                <textarea
                  value={reviewComment}
                  onChange={(e) => setReviewComment(e.target.value)}
                  placeholder="स्वीकृति या अस्वीकृति के मुख्य कारण और निर्देश लिखें..."
                  className="w-full p-3 text-xs bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl focus:outline-none focus:ring-2 focus:ring-amber-500 font-medium min-h-[90px]"
                />
              </div>
            </div>

            <div className="flex justify-end gap-3 pt-3 border-t border-slate-100 dark:border-slate-800">
              <Button 
                variant="slate" 
                onClick={() => {
                  setIsReviewModalOpen(false);
                  setReviewingEvent(null);
                }}
              >
                रद्द करें (Cancel)
              </Button>
              <Button 
                variant="saffron" 
                onClick={handleReviewSubmit}
              >
                समीक्षा सबमिट करें (Submit Review)
              </Button>
            </div>
          </div>
        )}
      </Modal>

      {/* MODAL: ENTERPRISE RBAC USER PROFILE DIRECTORY MANAGEMENT */}
      <Modal
        isOpen={isUserEditOpen}
        onClose={() => {
          setIsUserEditOpen(false);
          setSelectedUserForEdit(null);
        }}
        title="उपयोगकर्ता प्रोफ़ाइल एवं भूमिका प्रबंधन (User RBAC Manager)"
      >
        {selectedUserForEdit && (() => {
          return (
            <form
              onSubmit={(e) => {
                e.preventDefault();
                const form = e.currentTarget;
                const role = (form.elements.namedItem('userRole') as HTMLSelectElement).value;
                const department = (form.elements.namedItem('userDept') as HTMLSelectElement).value;
                const isLocked = (form.elements.namedItem('isLocked') as HTMLInputElement).checked;
                const deactivated = (form.elements.namedItem('deactivated') as HTMLInputElement).checked;
                
                // Construct departments array
                const departments = department ? [department] : [];

                handleUserEditSubmit({
                  role,
                  department,
                  departments,
                  isLocked,
                  deactivated
                });
              }}
              className="space-y-5 text-left font-sans"
            >
              <div className="bg-slate-50 dark:bg-slate-900 p-4 rounded-2xl border border-slate-150 dark:border-slate-800 flex items-center gap-3">
                <div className="w-12 h-12 rounded-full bg-amber-500/10 text-amber-500 font-black flex items-center justify-center text-base border border-amber-500/20 shadow-xs shrink-0">
                  {selectedUserForEdit.photoURL || selectedUserForEdit.photoUrl ? (
                    <img src={selectedUserForEdit.photoURL || selectedUserForEdit.photoUrl} alt="" className="w-full h-full rounded-full object-cover" />
                  ) : (
                    (selectedUserForEdit.displayName || selectedUserForEdit.name || selectedUserForEdit.email || '?')[0].toUpperCase()
                  )}
                </div>
                <div className="space-y-0.5">
                  <h4 className="font-bold text-slate-900 dark:text-white text-sm">{selectedUserForEdit.displayName || selectedUserForEdit.name || 'Anonymous User'}</h4>
                  <p className="text-xs text-slate-400 font-medium font-mono">{selectedUserForEdit.email}</p>
                </div>
              </div>

              <div className="space-y-3.5">
                <div>
                  <label className="block text-xs font-bold mb-1 uppercase tracking-wide text-slate-500">भूमिका असाइनमेंट (Role Assignment)</label>
                  <select
                    name="userRole"
                    defaultValue={selectedUserForEdit.role || 'student'}
                    className="w-full bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl px-4 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-amber-500 font-sans font-semibold text-slate-800 dark:text-slate-200"
                  >
                    <option value="student">Student (👨‍🎓)</option>
                    <option value="coordinator">Event Coordinator (🎯)</option>
                    <option value="faculty">Faculty Coordinator (👨‍🏫)</option>
                    <option value="admin">Admin (🛡️)</option>
                    <option value="superadmin">Super Admin (👑)</option>
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-bold mb-1 uppercase tracking-wide text-slate-500">विभाग असाइनमेंट (Department Assignment)</label>
                  <select
                    name="userDept"
                    defaultValue={selectedUserForEdit.department || (selectedUserForEdit.departments && selectedUserForEdit.departments[0]) || ''}
                    className="w-full bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl px-4 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-amber-500 font-sans font-semibold text-slate-800 dark:text-slate-200"
                  >
                    <option value="">कोई विभाग नहीं (None - Universal)</option>
                    <option value="Department of Hindi">Department of Hindi (हिन्दी विभाग)</option>
                    <option value="Department of Sanskrit">Department of Sanskrit (संस्कृत विभाग)</option>
                    <option value="Department of History">Department of History (इतिहास विभाग)</option>
                    <option value="Department of Political Science">Department of Political Science (राजनीति विज्ञान विभाग)</option>
                  </select>
                  <p className="text-[10px] text-slate-400 mt-1 font-medium">संकाय समन्वयकों को विशिष्ट शैक्षणिक विभागों का प्रबंधन करने के लिए इसे असाइन करें।</p>
                </div>

                <div className="p-4 bg-red-550/5 rounded-2xl border border-red-500/10 space-y-3">
                  <span className="text-[10px] text-red-500 font-black uppercase tracking-wider block">खाता सुरक्षा नियंत्रण (Security Governance)</span>
                  <div className="space-y-2">
                    <label className="flex items-center gap-2.5 text-xs font-bold text-slate-700 dark:text-slate-350 cursor-pointer">
                      <input
                        type="checkbox"
                        name="isLocked"
                        defaultChecked={!!selectedUserForEdit.isLocked}
                        className="w-4 h-4 rounded-md accent-rose-600 cursor-pointer"
                      />
                      <span>खाता लॉक करें (Lock Account - Suspicious login/brute force)</span>
                    </label>

                    <label className="flex items-center gap-2.5 text-xs font-bold text-slate-700 dark:text-slate-350 cursor-pointer">
                      <input
                        type="checkbox"
                        name="deactivated"
                        defaultChecked={!!selectedUserForEdit.deactivated}
                        className="w-4 h-4 rounded-md accent-rose-600 cursor-pointer"
                      />
                      <span>खाता निष्क्रिय करें (Deactivate User Profile - Permanent ban)</span>
                    </label>
                  </div>
                </div>
              </div>

              <div className="flex justify-end gap-3 pt-3 border-t border-slate-100 dark:border-slate-800">
                <Button
                  type="button"
                  variant="slate"
                  onClick={() => {
                    setIsUserEditOpen(false);
                    setSelectedUserForEdit(null);
                  }}
                >
                  रद्द करें (Cancel)
                </Button>
                <Button
                  type="submit"
                  variant="saffron"
                >
                  अधिकार अद्यतन करें (Update Permissions)
                </Button>
              </div>
            </form>
          );
        })()}
      </Modal>

    </div>
  );
};
