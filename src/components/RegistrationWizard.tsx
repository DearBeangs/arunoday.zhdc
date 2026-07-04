import React, { useState, useEffect } from 'react';
import { 
  Users, User, Mail, Phone, BookOpen, GraduationCap, 
  Plus, Trash2, Save, Send, Copy, CheckCircle2, 
  AlertCircle, ArrowRight, ArrowLeft, Loader2, Info, Share2, Eye
} from 'lucide-react';
import { SocietyEvent, UserProfile, EventRegistration, GroupMember, RegistrationStatus, SimulatedEmail } from '../types';
import { Button } from './ui/Button';
import { Card, CardContent } from './ui/Card';
import { Badge } from './ui/Badge';
import { useToast } from '../lib/ToastProvider';
import { repository } from '../lib/repository';

export interface RegistrationWizardProps {
  event: SocietyEvent;
  currentUser: UserProfile;
  existingRegistration?: EventRegistration | null;
  onClose: () => void;
  onSuccess: () => void;
  addSimulatedEmail: (email: SimulatedEmail) => void;
}

export const RegistrationWizard: React.FC<RegistrationWizardProps> = ({
  event,
  currentUser,
  existingRegistration,
  onClose,
  onSuccess,
  addSimulatedEmail
}) => {
  const toast = useToast();
  const [step, setStep] = useState<number>(1);
  const [isSubmitting, setIsSubmitting] = useState<boolean>(false);
  const [isSavingDraft, setIsSavingDraft] = useState<boolean>(false);

  // Configuration from Event
  const participationTypeAllowed = event.participationType || 'individual';
  const minGroupSize = event.minGroupSize || 2;
  const maxGroupSize = event.maxGroupSize || 4;

  // State: Participation Mode
  const [regType, setRegType] = useState<'individual' | 'group'>(
    existingRegistration?.registrationType || 
    (participationTypeAllowed === 'group' ? 'group' : 'individual')
  );

  // State: Group details
  const [groupName, setGroupName] = useState<string>(existingRegistration?.groupName || '');
  const [leaderDept, setLeaderDept] = useState<string>(currentUser.department || 'Department of Hindi');
  const [leaderSem, setLeaderSem] = useState<string>('Semester 4');

  // State: Team Members
  const [members, setMembers] = useState<GroupMember[]>(
    existingRegistration?.groupMembers || []
  );

  // Auto-fill and validation
  const isClosed = (() => {
    if (event.status === 'closed' || event.status === 'Registration Closed' || event.status === 'Cancelled' || event.status === 'Completed') {
      return true;
    }
    if (event.registrationEndDate) {
      return new Date().getTime() > new Date(event.registrationEndDate).getTime();
    }
    return false;
  })();

  // Sync state if editing an existing registration
  useEffect(() => {
    if (existingRegistration) {
      setRegType(existingRegistration.registrationType || 'individual');
      setGroupName(existingRegistration.groupName || '');
      setMembers(existingRegistration.groupMembers || []);
    }
  }, [existingRegistration]);

  // Generate invite token
  const generateInviteDetails = (index: number) => {
    const token = Math.random().toString(36).substring(2, 10).toUpperCase();
    const expires = new Date();
    expires.setHours(expires.getHours() + 48); // 48 hours expiry
    return { token, expires: expires.toISOString() };
  };

  const handleAddMemberSlot = () => {
    if (members.length + 1 >= maxGroupSize) {
      toast.warning(`अधिकतम सदस्य सीमा ${maxGroupSize} है (Max member limit reached).`);
      return;
    }

    const { token, expires } = generateInviteDetails(members.length);
    const newMember: GroupMember = {
      fullName: '',
      rollNumber: '',
      email: '',
      phone: '',
      department: 'Department of Hindi',
      semester: 'Semester 4',
      status: 'Pending',
      inviteToken: token,
      inviteExpiresAt: expires
    };

    setMembers([...members, newMember]);
    toast.info('नया सदस्य स्लॉट जोड़ा गया (New member slot added).');
  };

  const handleRemoveMemberSlot = (index: number) => {
    const updated = members.filter((_, idx) => idx !== index);
    setMembers(updated);
    toast.info('सदस्य स्लॉट हटाया गया (Member slot removed).');
  };

  const handleMemberChange = (index: number, field: keyof GroupMember, value: string) => {
    const updated = [...members];
    updated[index] = {
      ...updated[index],
      [field]: value,
      // If the user starts typing manually, mark it as completed/accepted
      status: field === 'fullName' || field === 'rollNumber' ? 'Completed' : updated[index].status
    };
    setMembers(updated);
  };

  const handleToggleMode = (index: number, mode: 'manual' | 'invite') => {
    const updated = [...members];
    if (mode === 'invite') {
      const { token, expires } = generateInviteDetails(index);
      updated[index] = {
        fullName: updated[index].fullName || 'Invited Member',
        rollNumber: updated[index].rollNumber || 'PENDING',
        email: updated[index].email || '',
        phone: updated[index].phone || '',
        department: updated[index].department || 'Department of Hindi',
        semester: updated[index].semester || 'Semester 4',
        status: 'Pending',
        inviteToken: token,
        inviteExpiresAt: expires
      };
    } else {
      updated[index] = {
        fullName: '',
        rollNumber: '',
        email: '',
        phone: '',
        department: 'Department of Hindi',
        semester: 'Semester 4',
        status: 'Completed',
        inviteToken: undefined,
        inviteExpiresAt: undefined
      };
    }
    setMembers(updated);
  };

  // Construct Invite Links & WhatsApp messages
  const getInviteLink = (member: GroupMember) => {
    const regId = existingRegistration?.id || `${currentUser.uid}_${event.id}`;
    return `${window.location.origin}?invite=${member.inviteToken}&regId=${regId}`;
  };

  const handleCopyInvite = (member: GroupMember) => {
    if (!member.inviteToken) return;
    const link = getInviteLink(member);
    navigator.clipboard.writeText(link);
    toast.success('आमंत्रण लिंक कॉपी हो गया! (Invitation Link Copied!)');

    // Email simulator trigger
    if (member.email) {
      const emailObj: SimulatedEmail = {
        id: `email-${Date.now()}`,
        subject: `You've been invited to join Team ${groupName || 'Arunoday Team'} for ${event.title}`,
        toEmail: member.email,
        studentName: member.fullName || 'Student',
        eventName: event.title,
        eventDate: event.date,
        eventTime: event.time,
        venue: event.venue,
        status: 'Invited / Pending',
        registrationId: regType === 'group' ? groupName : 'Individual',
        sentAt: new Date().toISOString(),
        type: 'received',
        qrToken: member.inviteToken
      };
      addSimulatedEmail(emailObj);
    }
  };

  const handleShareWhatsApp = (member: GroupMember) => {
    const link = getInviteLink(member);
    const text = `नमस्ते! मुझे अरुणोदय (ARUNODAY) साहित्यिक मंच पर '${event.title}' प्रतियोगिता के लिए हमारे समूह '${groupName}' में शामिल होने के लिए आपका आमंत्रण मिला है। समूह में शामिल होने के लिए इस लिंक पर क्लिक करें और अपना विवरण भरें: ${link}`;
    window.open(`https://api.whatsapp.com/send?text=${encodeURIComponent(text)}`, '_blank');
  };

  const handleShareEmail = (member: GroupMember) => {
    const link = getInviteLink(member);
    const subject = `Invitation to join Team ${groupName} for ${event.title}`;
    const body = `Hi,\n\nYou have been invited by ${currentUser.fullName} to join their team "${groupName}" for the upcoming event "${event.title}" on the Arunoday Digital Platform.\n\nPlease click the link below to accept the invitation and complete your profile details:\n\n${link}\n\nBest regards,\nArunoday Editorial Board`;
    window.open(`mailto:${member.email}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`);
  };

  // Core Validations
  const validateStep = (currentStep: number): boolean => {
    if (currentStep === 1) {
      if (regType === 'group') {
        if (!groupName.trim()) {
          toast.warning('कृपया समूह का नाम दर्ज करें (Please enter Group Name).');
          return false;
        }
        if (groupName.length < 3) {
          toast.warning('समूह का नाम कम से कम 3 वर्णों का होना चाहिए (Group name must be at least 3 chars).');
          return false;
        }
      }
      return true;
    }

    if (currentStep === 2 && regType === 'group') {
      const totalSize = 1 + members.length;
      if (totalSize < minGroupSize) {
        toast.warning(`पंजीकरण के लिए न्यूनतम ${minGroupSize} सदस्य होना अनिवार्य है (Minimum ${minGroupSize} members required).`);
        return false;
      }
      if (totalSize > maxGroupSize) {
        toast.warning(`अधिकतम सदस्य सीमा ${maxGroupSize} है (Maximum ${maxGroupSize} members allowed).`);
        return false;
      }

      // Validate member fields (for manually added completed members)
      for (let i = 0; i < members.length; i++) {
        const m = members[i];
        if (m.status === 'Completed') {
          if (!m.fullName.trim() || !m.rollNumber.trim() || !m.email.trim() || !m.phone.trim()) {
            toast.warning(`सदस्य #${i + 2} का पूरा विवरण दर्ज करें (Please fill complete details for Member #${i + 2}).`);
            return false;
          }
          if (!m.email.includes('@')) {
            toast.warning(`सदस्य #${i + 2} का ईमेल अमान्य है (Invalid email for Member #${i + 2}).`);
            return false;
          }
        } else if (m.status === 'Pending') {
          if (!m.email.trim()) {
            toast.warning(`आमंत्रित सदस्य #${i + 2} के लिए ईमेल आवश्यक है ताकि आमंत्रण भेजा जा सके (Email required to invite Member #${i + 2}).`);
            return false;
          }
        }
      }

      // Check for internal duplicates (Leader vs Members)
      const emails = [currentUser.email.toLowerCase().trim()];
      const phones = [currentUser.mobileNumber.trim()];
      const rolls = [currentUser.rollNumber.toLowerCase().trim()];

      for (let i = 0; i < members.length; i++) {
        const m = members[i];
        if (m.email) {
          const mEmail = m.email.toLowerCase().trim();
          if (emails.includes(mEmail)) {
            toast.warning(`डुप्लिकेट ईमेल पाया गया: ${m.email} (Duplicate email detected).`);
            return false;
          }
          emails.push(mEmail);
        }
        if (m.phone) {
          const mPhone = m.phone.trim();
          if (phones.includes(mPhone)) {
            toast.warning(`डुप्लिकेट फ़ोन पाया गया: ${m.phone} (Duplicate phone detected).`);
            return false;
          }
          phones.push(mPhone);
        }
        if (m.rollNumber && m.rollNumber !== 'PENDING') {
          const mRoll = m.rollNumber.toLowerCase().trim();
          if (rolls.includes(mRoll)) {
            toast.warning(`डुप्लिकेट रोल नंबर पाया गया: ${m.rollNumber} (Duplicate roll number).`);
            return false;
          }
          rolls.push(mRoll);
        }
      }
    }

    return true;
  };

  const handleNext = () => {
    if (validateStep(step)) {
      setStep(step + 1);
    }
  };

  const handleBack = () => {
    if (step > 1) {
      setStep(step - 1);
    }
  };

  // Draft Save Handler
  const handleSaveDraft = async () => {
    if (isSavingDraft || isSubmitting) return;
    setIsSavingDraft(true);

    const passId = existingRegistration?.id || `${currentUser.uid}_${event.id}`;
    const token = existingRegistration?.qrToken || `ZH-QR-${event.id}-${currentUser.uid.substring(0, 5).toUpperCase()}`;

    const draftReg: EventRegistration = {
      id: passId,
      userId: currentUser.uid,
      studentName: currentUser.fullName,
      rollNumber: currentUser.rollNumber,
      course: currentUser.course,
      year: currentUser.year,
      eventId: event.id,
      eventTitle: event.title,
      registrationNumber: existingRegistration?.registrationNumber || `ARUNODAY-${Math.floor(100000 + Math.random() * 900000)}`,
      qrToken: token,
      status: 'draft',
      createdAt: existingRegistration?.createdAt || new Date().toISOString(),
      email: currentUser.email,
      phone: currentUser.mobileNumber,
      registrationType: regType,
      groupName: regType === 'group' ? groupName : undefined,
      groupMembers: regType === 'group' ? members : undefined
    };

    try {
      await repository.saveRegistrationDraft(draftReg);

      // Trigger email simulator for Draft
      const emailObj: SimulatedEmail = {
        id: `email-${Date.now()}`,
        subject: `Registration Saved as Draft – ${event.title}`,
        toEmail: currentUser.email,
        studentName: currentUser.fullName,
        eventName: event.title,
        eventDate: event.date,
        eventTime: event.time,
        venue: event.venue,
        status: 'Draft Saved (Incomplete)',
        registrationId: draftReg.registrationNumber,
        sentAt: new Date().toISOString(),
        type: 'received'
      };
      addSimulatedEmail(emailObj);

      toast.success('पंजीकरण ड्राफ्ट के रूप में सुरक्षित! आप बाद में जारी रख सकते हैं (Draft Saved! Continue later).');
      onSuccess();
    } catch (err) {
      console.error(err);
      toast.error('ड्राफ्ट सहेजने में त्रुटि हुई (Error saving draft).');
    } finally {
      setIsSavingDraft(false);
    }
  };

  // Final Submission Handler
  const handleFinalSubmit = async () => {
    if (isSubmitting || isSavingDraft) return;
    setIsSubmitting(true);

    // 1. Explicit Frontend Validations
    if (!currentUser) {
      toast.error('त्रुटि: पंजीकरण करने के लिए कृपया लॉगिन करें (Error: Please login to register).');
      setIsSubmitting(false);
      return;
    }

    if (!event || !event.id) {
      toast.error('त्रुटि: कार्यक्रम नहीं मिला (Error: Event not found).');
      setIsSubmitting(false);
      return;
    }

    if (isClosed) {
      toast.error('पंजीकरण की समय सीमा समाप्त हो चुकी है (Registration deadline has passed).');
      setIsSubmitting(false);
      return;
    }

    if (event.maxParticipants && event.registeredCount >= event.maxParticipants) {
      toast.error('अधिकतम प्रतिभागी सीमा पार हो चुकी है (Maximum participants reached for this event).');
      setIsSubmitting(false);
      return;
    }

    // Run complete validations for previous steps
    if (!validateStep(1) || (regType === 'group' && !validateStep(2))) {
      setIsSubmitting(false);
      return;
    }

    const isManual = event.approvalMode === 'manual';
    const finalStatus: RegistrationStatus = isManual ? 'pending' : 'registered';

    const passId = existingRegistration?.id || `${currentUser.uid}_${event.id}`;
    const token = existingRegistration?.qrToken || `ZH-QR-${event.id}-${currentUser.uid.substring(0, 5).toUpperCase()}`;

    // Map clean status to completed members if manual submitting
    const cleanedMembers = members.map(m => ({
      ...m,
      status: m.status === 'Pending' ? 'Pending' : 'Completed'
    }));

    const finalReg: EventRegistration = {
      id: passId,
      userId: currentUser.uid,
      studentName: currentUser.fullName,
      rollNumber: currentUser.rollNumber,
      course: currentUser.course,
      year: currentUser.year,
      eventId: event.id,
      eventTitle: event.title,
      registrationNumber: existingRegistration?.registrationNumber || `ARUNODAY-${Math.floor(100000 + Math.random() * 900000)}`,
      qrToken: token,
      status: finalStatus,
      createdAt: existingRegistration?.createdAt || new Date().toISOString(),
      email: currentUser.email,
      phone: currentUser.mobileNumber,
      registrationType: regType,
      groupName: regType === 'group' ? groupName : undefined,
      groupMembers: regType === 'group' ? cleanedMembers : undefined
    };

    try {
      await repository.registerForEvent(finalReg);

      // Simulated confirmation email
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
        registrationId: finalReg.registrationNumber,
        qrToken: isManual ? undefined : finalReg.qrToken,
        sentAt: new Date().toISOString(),
        type: isManual ? 'received' : 'confirmed'
      };
      addSimulatedEmail(emailObj);

      if (isManual) {
        toast.success('पंजीकरण अनुरोध सबमिट किया गया! अनुमोदन लंबित है (Submitted, Approval Pending).');
      } else {
        toast.success('🎉 पंजीकरण सफल! डिजिटल प्रवेश पास तैयार (Registration Successful!)');
      }
      onSuccess();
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
      } else if (errMsg.startsWith('DUPLICATE_IN_GROUP_EMAIL:')) {
        toast.error(`समूह त्रुटि: ईमेल पहले से सूची में है: ${errMsg.split(':')[1]}`);
      } else if (errMsg.startsWith('DUPLICATE_IN_GROUP_PHONE:')) {
        toast.error(`समूह त्रुटि: फ़ोन नंबर पहले से सूची में है: ${errMsg.split(':')[1]}`);
      } else if (errMsg.startsWith('DUPLICATE_IN_GROUP_ROLL:')) {
        toast.error(`समूह त्रुटि: रोल नंबर पहले से सूची में है: ${errMsg.split(':')[1]}`);
      } else if (errMsg.includes('permission-denied') || err.code === 'permission-denied') {
        toast.error('पंजीकरण विफल: डेटाबेस अनुमति अस्वीकृत। कृपया व्यवस्थापक से संपर्क करें (Database Permission Denied).');
      } else if (errMsg.includes('quota-exceeded')) {
        toast.error('पंजीकरण विफल: डेटाबेस कोटा सीमा पार हो गई है (Database Quota Exceeded).');
      } else if (errMsg.includes('unavailable') || errMsg.includes('network')) {
        toast.error('पंजीकरण विफल: नेटवर्क त्रुटि, डेटाबेस अनुपलब्ध है (Network error: Database unavailable).');
      } else {
        toast.error(`पंजीकरण विफल: ${errMsg} (Registration submission failed).`);
      }
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="space-y-6">
      
      {/* ProgressBar */}
      <div className="relative pt-1">
        <div className="flex mb-2 items-center justify-between">
          <div>
            <span className="text-xs font-semibold inline-block py-1 px-2.5 uppercase rounded-full text-orange-600 bg-orange-100 dark:bg-orange-950/40 dark:text-orange-300">
              चरण {step} ऑफ़ {regType === 'group' ? 3 : 2}
            </span>
          </div>
          <div className="text-right">
            <span className="text-xs font-black text-slate-500 dark:text-slate-400 font-mono">
              {Math.round((step / (regType === 'group' ? 3 : 2)) * 100)}%
            </span>
          </div>
        </div>
        <div className="overflow-hidden h-2 mb-4 text-xs flex rounded bg-slate-100 dark:bg-slate-800">
          <div 
            style={{ width: `${(step / (regType === 'group' ? 3 : 2)) * 100}%` }}
            className="shadow-none flex flex-col text-center whitespace-nowrap text-white justify-center bg-gradient-to-r from-amber-500 to-orange-600 transition-all duration-300"
          />
        </div>
      </div>

      {isClosed && (
        <div className="p-4 bg-red-50 dark:bg-red-950/20 rounded-2xl border border-red-200 text-xs text-red-600 font-bold flex items-center gap-2">
          <AlertCircle className="w-4 h-4" />
          <span>पंजीकरण की समय सीमा समाप्त हो चुकी है (Registration Locked - Closed).</span>
        </div>
      )}

      {/* STEP 1: PARTICIPATION TYPE & GROUP BASICS */}
      {step === 1 && (
        <div className="space-y-6">
          {participationTypeAllowed === 'both' && !existingRegistration && (
            <div className="space-y-3">
              <label className="text-xs font-black text-slate-700 dark:text-slate-300 uppercase tracking-wide block">
                भागीदारी का प्रकार चुनें (Choose Participation Type) *
              </label>
              <div className="grid grid-cols-2 gap-4">
                <button
                  type="button"
                  onClick={() => setRegType('individual')}
                  className={`p-5 rounded-2xl border text-left transition-all ${
                    regType === 'individual'
                      ? 'border-orange-500 bg-orange-500/5 dark:bg-orange-950/10 shadow-md ring-1 ring-orange-500'
                      : 'border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 hover:bg-slate-50'
                  }`}
                >
                  <User className="w-8 h-8 text-orange-500 mb-2" />
                  <span className="font-bold text-sm text-slate-900 dark:text-white block">
                    व्यक्तिगत भागीदारी (Individual)
                  </span>
                  <span className="text-[11px] text-slate-500 block mt-1">
                    अकेले भाग लें और डिजिटल पास प्राप्त करें।
                  </span>
                </button>

                <button
                  type="button"
                  onClick={() => setRegType('group')}
                  className={`p-5 rounded-2xl border text-left transition-all ${
                    regType === 'group'
                      ? 'border-orange-500 bg-orange-500/5 dark:bg-orange-950/10 shadow-md ring-1 ring-orange-500'
                      : 'border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 hover:bg-slate-50'
                  }`}
                >
                  <Users className="w-8 h-8 text-amber-500 mb-2" />
                  <span className="font-bold text-sm text-slate-900 dark:text-white block">
                    समूह भागीदारी (Group / Team)
                  </span>
                  <span className="text-[11px] text-slate-500 block mt-1">
                    अपनी टीम बनाएं (आकार: {minGroupSize} से {maxGroupSize} छात्र)।
                  </span>
                </button>
              </div>
            </div>
          )}

          {regType === 'group' && (
            <div className="space-y-5 animate-fade-in">
              <div className="p-4 bg-amber-500/5 dark:bg-amber-950/10 rounded-2xl border border-amber-500/20 text-xs text-amber-800 dark:text-amber-400 font-bold flex items-center gap-2">
                <Info className="w-4 h-4 shrink-0" />
                <span>आप इस समूह के **टीम लीडर (Leader)** होंगे। केवल लीडर ही समूह को प्रबंधित कर सकता है।</span>
              </div>

              <div className="space-y-2">
                <label className="text-xs font-black text-slate-700 dark:text-slate-300 uppercase tracking-wide block">
                  समूह का नाम (Group Name) *
                </label>
                <div className="relative">
                  <Users className="absolute left-4 top-3.5 w-5 h-5 text-slate-400" />
                  <input
                    type="text"
                    disabled={isClosed}
                    placeholder="उदा: कबीर काव्य सेना, प्रेमचंद योद्धा"
                    value={groupName}
                    onChange={(e) => setGroupName(e.target.value)}
                    className="w-full pl-12 pr-4 py-3 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl focus:outline-none focus:ring-2 focus:ring-orange-500 text-sm font-semibold text-slate-800 dark:text-white"
                  />
                </div>
              </div>

              {/* Read Only Leader Profile info */}
              <div className="bg-slate-50 dark:bg-slate-900/40 rounded-2xl p-5 border border-slate-200 dark:border-slate-800 space-y-4">
                <h4 className="text-xs font-black text-slate-900 dark:text-white uppercase tracking-wider border-b pb-2 dark:border-slate-800">
                  टीम लीडर विवरण (Leader Details - Auto Filled)
                </h4>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs font-semibold">
                  <div>
                    <span className="text-slate-400 block">नाम (Name):</span>
                    <span className="text-slate-850 dark:text-white font-bold text-sm">{currentUser.fullName}</span>
                  </div>
                  <div>
                    <span className="text-slate-400 block">ईमेल (Email):</span>
                    <span className="text-slate-850 dark:text-white font-mono block truncate">{currentUser.email}</span>
                  </div>
                  <div>
                    <span className="text-slate-400 block">मोबाइल नंबर (Phone):</span>
                    <span className="text-slate-850 dark:text-white font-mono">{currentUser.mobileNumber}</span>
                  </div>
                  <div>
                    <span className="text-slate-400 block">अनुक्रमांक (Roll No):</span>
                    <span className="text-slate-850 dark:text-white font-mono">{currentUser.rollNumber}</span>
                  </div>
                  
                  {/* Editable basics for leader relative to event */}
                  <div className="space-y-1">
                    <span className="text-slate-400 block">विभाग (Department):</span>
                    <input
                      type="text"
                      disabled={isClosed}
                      value={leaderDept}
                      onChange={(e) => setLeaderDept(e.target.value)}
                      className="w-full px-3 py-1.5 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-lg text-xs font-bold"
                    />
                  </div>
                  <div className="space-y-1">
                    <span className="text-slate-400 block">सेमेस्टर (Semester):</span>
                    <select
                      disabled={isClosed}
                      value={leaderSem}
                      onChange={(e) => setLeaderSem(e.target.value)}
                      className="w-full px-3 py-1.5 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-lg text-xs font-bold"
                    >
                      {['Semester 1', 'Semester 2', 'Semester 3', 'Semester 4', 'Semester 5', 'Semester 6'].map(sem => (
                        <option key={sem} value={sem}>{sem}</option>
                      ))}
                    </select>
                  </div>
                </div>
              </div>
            </div>
          )}

          {regType === 'individual' && (
            <div className="p-5 bg-slate-50 dark:bg-slate-900/40 rounded-3xl border border-slate-200 dark:border-slate-800 text-center py-8 space-y-4">
              <CheckCircle2 className="w-12 h-12 text-emerald-500 mx-auto" />
              <h3 className="text-base font-black text-slate-900 dark:text-white">
                व्यक्तिगत पंजीकरण के लिए तैयार (Ready for Individual Pass)
              </h3>
              <p className="text-xs text-slate-500 max-w-sm mx-auto leading-relaxed">
                आप इस कार्यक्रम में व्यक्तिगत छात्र के रूप में भाग ले रहे हैं। कोई अतिरिक्त सदस्य विवरण आवश्यक नहीं है। अगला क्लिक करें।
              </p>
            </div>
          )}
        </div>
      )}

      {/* STEP 2: TEAM MEMBERS BUILDER (GROUP ONLY) */}
      {step === 2 && regType === 'group' && (
        <div className="space-y-6 animate-fade-in">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="text-sm font-black text-slate-900 dark:text-white uppercase tracking-tight">
                टीम के सदस्य जोड़ें (Add Team Members)
              </h3>
              <p className="text-[11px] text-slate-400">
                कुल सदस्य सीमा: **{minGroupSize} से {maxGroupSize}** (आप सहित)
              </p>
            </div>
            
            <Button 
              variant="saffron" 
              size="xs" 
              onClick={handleAddMemberSlot}
              disabled={isClosed || (1 + members.length >= maxGroupSize)}
              className="text-xs font-bold flex items-center gap-1.5"
            >
              <Plus className="w-4 h-4" /> सदस्य जोड़ें (Add)
            </Button>
          </div>

          {members.length === 0 ? (
            <div className="text-center py-10 bg-slate-50 dark:bg-slate-900/30 rounded-2xl border border-dashed border-slate-250 dark:border-slate-800">
              <Users className="w-10 h-10 text-slate-300 mx-auto mb-2" />
              <p className="text-xs text-slate-500">समूह में अभी कोई अन्य सदस्य नहीं है। शुरू करने के लिए 'सदस्य जोड़ें' पर क्लिक करें।</p>
            </div>
          ) : (
            <div className="space-y-4 max-h-[40vh] overflow-y-auto pr-1">
              {members.map((member, idx) => (
                <div 
                  key={idx}
                  className="p-5 bg-white dark:bg-slate-950 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm relative space-y-4"
                >
                  <div className="flex items-center justify-between border-b pb-2 dark:border-slate-850">
                    <span className="text-xs font-black text-orange-600 dark:text-orange-400">
                      सदस्य #{idx + 2} (Member #{idx + 2})
                    </span>
                    <div className="flex items-center gap-2">
                      <select
                        disabled={isClosed}
                        value={member.status === 'Pending' ? 'invite' : 'manual'}
                        onChange={(e) => handleToggleMode(idx, e.target.value as any)}
                        className="text-[10px] font-bold px-2 py-1 bg-slate-100 dark:bg-slate-800 rounded-lg border-none"
                      >
                        <option value="manual">विवरण भरें (Manual)</option>
                        <option value="invite">आमंत्रित करें (Invite via Link)</option>
                      </select>
                      {!isClosed && (
                        <button
                          type="button"
                          onClick={() => handleRemoveMemberSlot(idx)}
                          className="p-1 text-red-500 hover:bg-red-50 dark:hover:bg-red-950/20 rounded-lg"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      )}
                    </div>
                  </div>

                  {member.status === 'Pending' ? (
                    <div className="space-y-3 bg-amber-500/5 dark:bg-amber-950/10 p-3 rounded-xl border border-amber-500/10 text-xs">
                      <p className="font-bold text-amber-850 dark:text-amber-400 flex items-center gap-1">
                        <Share2 className="w-3.5 h-3.5" /> सदस्य आमंत्रण लिंक (Invitation Settings)
                      </p>
                      
                      <div className="space-y-2">
                        <span className="text-[10px] text-slate-400 block font-bold">आमंत्रित ईमेल (Invitee Email) *</span>
                        <input
                          type="email"
                          disabled={isClosed}
                          placeholder="member.student@zdc.du.ac.in"
                          value={member.email}
                          onChange={(e) => handleMemberChange(idx, 'email', e.target.value)}
                          className="w-full px-3 py-1.5 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-lg text-xs"
                        />
                      </div>

                      <div className="pt-2 flex flex-wrap gap-2 justify-end">
                        <Button
                          variant="secondary"
                          size="xs"
                          onClick={() => handleCopyInvite(member)}
                          leftIcon={<Copy className="w-3 h-3" />}
                        >
                          लिंक कॉपी
                        </Button>
                        <Button
                          variant="ghost"
                          size="xs"
                          className="bg-emerald-50 text-emerald-600 hover:bg-emerald-100 dark:bg-emerald-950/20"
                          onClick={() => handleShareWhatsApp(member)}
                        >
                          WhatsApp
                        </Button>
                        <Button
                          variant="ghost"
                          size="xs"
                          className="bg-rose-50 text-rose-600 hover:bg-rose-100 dark:bg-rose-950/20"
                          onClick={() => handleShareEmail(member)}
                        >
                          Email Invite
                        </Button>
                      </div>

                      <div className="mt-2 text-[9px] text-slate-400 flex items-center gap-1 font-mono">
                        <span>स्थिति (Status): <strong>{member.status}</strong></span>
                        <span className="w-1.5 h-1.5 bg-amber-400 rounded-full animate-ping inline-block"></span>
                      </div>
                    </div>
                  ) : (
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
                      <div className="space-y-1">
                        <label className="text-[10px] font-bold text-slate-400 block uppercase">पूरा नाम (Full Name) *</label>
                        <input
                          type="text"
                          disabled={isClosed}
                          placeholder="विवेक शर्मा"
                          value={member.fullName}
                          onChange={(e) => handleMemberChange(idx, 'fullName', e.target.value)}
                          className="w-full px-3 py-1.5 bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-lg text-xs font-semibold"
                        />
                      </div>
                      <div className="space-y-1">
                        <label className="text-[10px] font-bold text-slate-400 block uppercase">अनुक्रमांक (Roll Number) *</label>
                        <input
                          type="text"
                          disabled={isClosed}
                          placeholder="ZH-2035"
                          value={member.rollNumber}
                          onChange={(e) => handleMemberChange(idx, 'rollNumber', e.target.value)}
                          className="w-full px-3 py-1.5 bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-lg text-xs font-semibold font-mono"
                        />
                      </div>
                      <div className="space-y-1">
                        <label className="text-[10px] font-bold text-slate-400 block uppercase">ईमेल (Email) *</label>
                        <input
                          type="email"
                          disabled={isClosed}
                          placeholder="student@college.edu"
                          value={member.email}
                          onChange={(e) => handleMemberChange(idx, 'email', e.target.value)}
                          className="w-full px-3 py-1.5 bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-lg text-xs font-semibold font-mono"
                        />
                      </div>
                      <div className="space-y-1">
                        <label className="text-[10px] font-bold text-slate-400 block uppercase">मोबाइल नंबर (Phone) *</label>
                        <input
                          type="text"
                          disabled={isClosed}
                          placeholder="+91 9911223344"
                          value={member.phone}
                          onChange={(e) => handleMemberChange(idx, 'phone', e.target.value)}
                          className="w-full px-3 py-1.5 bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-lg text-xs font-semibold font-mono"
                        />
                      </div>
                      <div className="space-y-1">
                        <label className="text-[10px] font-bold text-slate-400 block uppercase">विभाग (Department)</label>
                        <input
                          type="text"
                          disabled={isClosed}
                          value={member.department}
                          onChange={(e) => handleMemberChange(idx, 'department', e.target.value)}
                          className="w-full px-3 py-1.5 bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-lg text-xs font-semibold"
                        />
                      </div>
                      <div className="space-y-1">
                        <label className="text-[10px] font-bold text-slate-400 block uppercase">सेमेस्टर (Semester)</label>
                        <select
                          disabled={isClosed}
                          value={member.semester}
                          onChange={(e) => handleMemberChange(idx, 'semester', e.target.value)}
                          className="w-full px-3 py-1.5 bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-lg text-xs font-semibold"
                        >
                          {['Semester 1', 'Semester 2', 'Semester 3', 'Semester 4', 'Semester 5', 'Semester 6'].map(sem => (
                            <option key={sem} value={sem}>{sem}</option>
                          ))}
                        </select>
                      </div>
                    </div>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* STEP 3 (GROUP) or STEP 2 (INDIVIDUAL): REGISTRATION SUMMARY */}
      {((step === 3 && regType === 'group') || (step === 2 && regType === 'individual')) && (
        <div className="space-y-6 animate-fade-in">
          <div>
            <h3 className="text-sm font-black text-slate-900 dark:text-white uppercase tracking-tight">
              पंजीकरण सारांश (Registration Summary)
            </h3>
            <p className="text-[11px] text-slate-400">कृपया सबमिट करने से पहले अपने प्रविष्टि विवरण की पुष्टि करें।</p>
          </div>

          <div className="border border-slate-200 dark:border-slate-850 rounded-2xl overflow-hidden divide-y divide-slate-100 dark:divide-slate-800 text-xs">
            <div className="p-4 bg-slate-50 dark:bg-slate-900/60 flex justify-between items-center font-bold">
              <span className="text-slate-500">कार्यक्रम (Event):</span>
              <span className="text-slate-900 dark:text-white text-sm">{event.title}</span>
            </div>

            <div className="p-4 flex justify-between items-center font-semibold">
              <span className="text-slate-500">भागीदारी का प्रकार (Type):</span>
              <Badge variant={regType === 'group' ? 'saffron' : 'info'}>
                {regType === 'group' ? 'समूह (Group)' : 'व्यक्तिगत (Individual)'}
              </Badge>
            </div>

            {regType === 'group' && (
              <>
                <div className="p-4 flex justify-between items-center font-bold">
                  <span className="text-slate-500">समूह का नाम (Group Name):</span>
                  <span className="text-orange-650 dark:text-orange-400 text-sm">{groupName}</span>
                </div>
                <div className="p-4 flex justify-between items-center font-semibold">
                  <span className="text-slate-500">टीम लीडर (Leader):</span>
                  <span className="text-slate-900 dark:text-white">{currentUser.fullName} ({leaderSem})</span>
                </div>
                <div className="p-4 font-semibold">
                  <span className="text-slate-500 block mb-2 font-bold">समूह के सदस्य (Group Members):</span>
                  {members.length === 0 ? (
                    <span className="text-slate-400 text-xs italic">कोई अन्य सदस्य नहीं</span>
                  ) : (
                    <div className="space-y-1.5 pl-3 border-l-2 border-orange-400">
                      {members.map((m, idx) => (
                        <div key={idx} className="flex justify-between text-[11px] font-mono">
                          <span className="text-slate-700 dark:text-slate-300">
                            {idx + 2}. {m.fullName || 'Invited/Pending Email: ' + m.email}
                          </span>
                          <span className={`px-1.5 py-0.5 rounded text-[9px] font-black ${
                            m.status === 'Completed' ? 'bg-emerald-100 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-400' : 'bg-amber-100 text-amber-800 dark:bg-amber-950 dark:text-amber-400'
                          }`}>
                            {m.status}
                          </span>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
                <div className="p-4 flex justify-between items-center font-bold">
                  <span className="text-slate-500">कुल सदस्य संख्या (Total Size):</span>
                  <span className="text-slate-900 dark:text-white font-mono">{1 + members.length} सदस्य</span>
                </div>
              </>
            )}

            {regType === 'individual' && (
              <div className="p-4 flex justify-between items-center font-semibold">
                <span className="text-slate-500">प्रतिभागी का नाम (Participant):</span>
                <span className="text-slate-900 dark:text-white">{currentUser.fullName} ({currentUser.rollNumber})</span>
              </div>
            )}
          </div>
        </div>
      )}

      {/* FOOTER ACTIONS */}
      <div className="flex justify-between items-center pt-6 border-t border-slate-150 dark:border-slate-800">
        <div>
          {step > 1 ? (
            <Button
              variant="outline"
              size="sm"
              onClick={handleBack}
              leftIcon={<ArrowLeft className="w-4 h-4" />}
            >
              पीछे (Back)
            </Button>
          ) : (
            <Button
              variant="ghost"
              size="sm"
              onClick={onClose}
              className="text-slate-400"
            >
              रद्द करें
            </Button>
          )}
        </div>

        <div className="flex gap-2">
          {!isClosed && regType === 'group' && step < 3 && (
            <Button
              variant="outline"
              size="sm"
              disabled={isSavingDraft || isSubmitting}
              onClick={handleSaveDraft}
              leftIcon={isSavingDraft ? <Loader2 className="w-4 h-4 animate-spin" /> : <Save className="w-4 h-4" />}
            >
              {isSavingDraft ? 'सुरक्षित हो रहा है...' : 'ड्राफ्ट सहेजें (Save Draft)'}
            </Button>
          )}

          {((step < 3 && regType === 'group') || (step < 2 && regType === 'individual')) ? (
            <Button
              variant="saffron"
              size="sm"
              onClick={handleNext}
              rightIcon={<ArrowRight className="w-4 h-4" />}
            >
              आगे बढ़ें (Next)
            </Button>
          ) : (
            <Button
              variant="saffron"
              size="sm"
              disabled={isSubmitting || isSavingDraft || isClosed}
              onClick={handleFinalSubmit}
              leftIcon={isSubmitting ? <Loader2 className="w-4 h-4 animate-spin" /> : <CheckCircle2 className="w-4 h-4" />}
            >
              {isSubmitting ? 'सबमिट हो रहा है...' : 'पंजीकरण पूर्ण करें (Submit)'}
            </Button>
          )}
        </div>
      </div>

    </div>
  );
};
