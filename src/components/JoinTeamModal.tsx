import React, { useState, useEffect } from 'react';
import { Users, User, ArrowRight, Loader2, CheckCircle, AlertCircle, Sparkles } from 'lucide-react';
import { repository } from '../lib/repository';
import { EventRegistration, UserProfile, GroupMember } from '../types';
import { Modal } from './ui/Modal';
import { Button } from './ui/Button';
import { useToast } from '../lib/ToastProvider';

export interface JoinTeamModalProps {
  currentUser: UserProfile | null;
  onSuccess: () => void;
}

export const JoinTeamModal: React.FC<JoinTeamModalProps> = ({
  currentUser,
  onSuccess
}) => {
  const toast = useToast();
  const [isOpen, setIsOpen] = useState<boolean>(false);
  const [inviteToken, setInviteToken] = useState<string>('');
  const [regId, setRegId] = useState<string>('');
  const [registration, setRegistration] = useState<EventRegistration | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [isJoining, setIsJoining] = useState<boolean>(false);

  // Form Fields for Joining Member
  const [phone, setPhone] = useState<string>('');
  const [roll, setRoll] = useState<string>('');
  const [dept, setDept] = useState<string>('Department of Hindi');
  const [semester, setSemester] = useState<string>('Semester 4');

  // Detect URL parameters
  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const invite = params.get('invite');
    const id = params.get('regId');

    if (invite && id) {
      setInviteToken(invite);
      setRegId(id);
      setIsOpen(true);
      fetchInviteDetails(id);
    }
  }, []);

  // Set form fields once logged in
  useEffect(() => {
    if (currentUser) {
      setPhone(currentUser.mobileNumber || '');
      setRoll(currentUser.rollNumber || '');
      setDept(currentUser.department || 'Department of Hindi');
    }
  }, [currentUser]);

  const fetchInviteDetails = async (id: string) => {
    setIsLoading(true);
    try {
      const reg = await repository.getRegistrationById(id);
      if (reg) {
        setRegistration(reg);
      } else {
        toast.error('आमंत्रण रिकॉर्ड नहीं मिला (Invitation record not found).');
      }
    } catch (err) {
      console.error(err);
      toast.error('विवरण लोड करने में त्रुटि (Error fetching invite details).');
    } finally {
      setIsLoading(false);
    }
  };

  const clearQueryParams = () => {
    const url = new URL(window.location.href);
    url.searchParams.delete('invite');
    url.searchParams.delete('regId');
    window.history.replaceState({}, document.title, url.pathname + url.search);
    setIsOpen(false);
  };

  const handleJoin = async () => {
    if (!currentUser) {
      toast.warning('कृपया पहले लॉगिन करें (Please login first).');
      return;
    }
    if (!phone.trim() || !roll.trim() || !dept.trim()) {
      toast.warning('कृपया सभी आवश्यक फ़ील्ड भरें (Please fill all fields).');
      return;
    }

    setIsJoining(true);
    try {
      // Fetch fresh copy
      const reg = await repository.getRegistrationById(regId);
      if (!reg || !reg.groupMembers) {
        toast.error('पंजीकरण रिकॉर्ड अमान्य है (Invalid registration record).');
        setIsJoining(false);
        return;
      }

      // Find member slot by invite token
      const idx = reg.groupMembers.findIndex(m => m.inviteToken === inviteToken);
      if (idx === -1) {
        toast.error('अमान्य आमंत्रण टोकन (Invalid or expired invitation token).');
        setIsJoining(false);
        return;
      }

      const existingMember = reg.groupMembers[idx];
      if (existingMember.status === 'Completed') {
        toast.warning('आप पहले ही इस समूह में शामिल हो चुके हैं! (Already joined).');
        clearQueryParams();
        setIsJoining(false);
        return;
      }

      // Update slot with user profile & input fields
      const updatedMembers = [...reg.groupMembers];
      updatedMembers[idx] = {
        fullName: currentUser.fullName,
        email: currentUser.email,
        phone: phone,
        rollNumber: roll,
        department: dept,
        semester: semester,
        status: 'Completed',
        inviteToken: undefined, // Clear token upon joining
        inviteExpiresAt: undefined
      };

      const updatedReg: EventRegistration = {
        ...reg,
        groupMembers: updatedMembers
      };

      // Save updated group details (saves as draft or updates submitted registration)
      if (reg.status === 'draft') {
        await repository.saveRegistrationDraft(updatedReg);
      } else {
        await repository.registerForEvent(updatedReg);
      }

      toast.success(`🎉 बधाई हो! आप समूह '${reg.groupName}' में सफलतापूर्वक शामिल हो गए हैं!`);
      clearQueryParams();
      onSuccess();
    } catch (err) {
      console.error(err);
      toast.error('समूह में शामिल होने में त्रुटि (Failed to join team).');
    } finally {
      setIsJoining(false);
    }
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={clearQueryParams}
      title="समूह भागीदारी आमंत्रण (Team Invitation)"
      maxWidth="md"
    >
      {isLoading ? (
        <div className="flex flex-col items-center justify-center py-10 space-y-3">
          <Loader2 className="w-8 h-8 text-orange-500 animate-spin" />
          <span className="text-xs font-semibold text-slate-500">आमंत्रण सत्यापित किया जा रहा है...</span>
        </div>
      ) : registration ? (
        <div className="space-y-6 text-left">
          
          {/* Saffron Highlight */}
          <div className="bg-gradient-to-br from-amber-500/10 to-orange-500/10 dark:from-amber-950/20 dark:to-orange-950/20 p-5 rounded-2xl border border-orange-500/20 text-center space-y-2 relative overflow-hidden">
            <Sparkles className="w-5 h-5 text-amber-500 absolute right-4 top-4" />
            <Users className="w-12 h-12 text-orange-500 mx-auto" />
            <h3 className="text-base font-black text-slate-900 dark:text-white">
              समूह में शामिल होने का आमंत्रण! (Invited to Join Team)
            </h3>
            <p className="text-xs text-slate-600 dark:text-slate-300 max-w-sm mx-auto leading-relaxed">
              आपको <strong>{registration.studentName}</strong> द्वारा कार्यक्रम <strong>'{registration.eventTitle}'</strong> के लिए समूह <strong>'{registration.groupName}'</strong> में शामिल होने के लिए आमंत्रित किया गया है।
            </p>
          </div>

          {!currentUser ? (
            <div className="space-y-4 py-4 text-center">
              <div className="p-3 bg-rose-50 dark:bg-rose-950/15 rounded-xl border border-rose-100 text-xs text-rose-600 font-semibold flex items-center justify-center gap-1.5">
                <AlertCircle className="w-4 h-4" />
                <span>आमंत्रण स्वीकार करने और विवरण भरने के लिए कृपया पहले लॉगिन करें।</span>
              </div>
              <div className="max-w-xs mx-auto">
                <Button 
                  variant="saffron" 
                  size="sm" 
                  className="w-full text-xs font-extrabold py-3.5 cursor-pointer shadow-md shadow-orange-500/10"
                  onClick={() => window.dispatchEvent(new Event('open-login-modal'))}
                >
                  लॉगिन या नया खाता बनाएं (Login or Create Account)
                </Button>
              </div>
            </div>
          ) : (
            <div className="space-y-4 bg-slate-50 dark:bg-slate-900/40 p-5 rounded-2xl border border-slate-200 dark:border-slate-800 animate-fade-in">
              <h4 className="text-xs font-black text-slate-900 dark:text-white uppercase tracking-wider border-b pb-2 dark:border-slate-800">
                अपना प्रोफाइल विवरण पूर्ण करें (Complete Your Team Profile)
              </h4>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs font-semibold">
                <div>
                  <span className="text-slate-400 block">आपका नाम (Name):</span>
                  <span className="text-slate-800 dark:text-white font-bold text-sm block mt-0.5">{currentUser.fullName}</span>
                </div>
                <div>
                  <span className="text-slate-400 block">ईमेल (Email):</span>
                  <span className="text-slate-800 dark:text-white font-mono block truncate mt-0.5">{currentUser.email}</span>
                </div>

                <div className="space-y-1">
                  <span className="text-slate-400 block">अनुक्रमांक (Roll Number) *</span>
                  <input
                    type="text"
                    placeholder="ZH-1045"
                    value={roll}
                    onChange={(e) => setRoll(e.target.value)}
                    className="w-full px-3 py-1.5 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-lg text-xs font-bold"
                  />
                </div>

                <div className="space-y-1">
                  <span className="text-slate-400 block">मोबाइल नंबर (Phone) *</span>
                  <input
                    type="text"
                    placeholder="+91 9988776655"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    className="w-full px-3 py-1.5 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-lg text-xs font-bold"
                  />
                </div>

                <div className="space-y-1">
                  <span className="text-slate-400 block">विभाग (Department) *</span>
                  <input
                    type="text"
                    value={dept}
                    onChange={(e) => setDept(e.target.value)}
                    className="w-full px-3 py-1.5 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-lg text-xs font-bold"
                  />
                </div>

                <div className="space-y-1">
                  <span className="text-slate-400 block">सेमेस्टर (Semester) *</span>
                  <select
                    value={semester}
                    onChange={(e) => setSemester(e.target.value)}
                    className="w-full px-3 py-1.5 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-lg text-xs font-bold"
                  >
                    {['Semester 1', 'Semester 2', 'Semester 3', 'Semester 4', 'Semester 5', 'Semester 6'].map(sem => (
                      <option key={sem} value={sem}>{sem}</option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="pt-4 flex justify-end gap-3 border-t dark:border-slate-800">
                <Button variant="ghost" size="sm" onClick={clearQueryParams}>
                  रद्द करें
                </Button>
                <Button 
                  variant="saffron" 
                  size="sm" 
                  disabled={isJoining}
                  onClick={handleJoin}
                  leftIcon={isJoining ? <Loader2 className="w-4 h-4 animate-spin" /> : <CheckCircle className="w-4 h-4" />}
                >
                  {isJoining ? 'शामिल हो रहे हैं...' : 'समूह में शामिल हों (Join Team)'}
                </Button>
              </div>
            </div>
          )}

        </div>
      ) : (
        <div className="text-center py-6 text-xs text-red-500 font-bold flex flex-col items-center gap-2">
          <AlertCircle className="w-10 h-10 text-red-500" />
          <span>त्रुटि: आमंत्रण अमान्य या समाप्त हो चुका है।</span>
        </div>
      )}
    </Modal>
  );
};
