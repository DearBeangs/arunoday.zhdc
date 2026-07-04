import React, { useState, useEffect } from 'react';
import { 
  Calendar, MapPin, Users, Clock, CheckCircle2, AlertCircle, 
  Share2, Copy, QrCode, Info, ExternalLink, Award, ArrowLeft
} from 'lucide-react';
import { SocietyEvent, UserProfile, EventRegistration } from '../../types';
import { Button } from '../ui/Button';
import { Card, CardContent } from '../ui/Card';
import { Badge } from '../ui/Badge';
import { Modal } from '../ui/Modal';
import { useToast } from '../../lib/ToastProvider';
import { slugify, useAppViewModel } from '../../viewmodels/useAppViewModel';
import { RegistrationWizard } from '../RegistrationWizard';
import { checkEventEligibility } from '../../utils/eligibility';

export interface EventsViewProps {
  events: SocietyEvent[];
  currentUser: UserProfile | null;
  myPasses: EventRegistration[];
  onRegister: (evt: SocietyEvent) => void;
  searchQuery: string;
  focusedEventParam?: string | null;
  setFocusedEventParam?: (param: string | null) => void;
  onLoginGoogle?: () => Promise<void>;
}

// -------------------------------------------------------------
// Real-time Registration Countdown Timer Component
// -------------------------------------------------------------
const RegistrationCountdown: React.FC<{ registrationEndDate: string; onDeadlineReached?: () => void }> = ({ 
  registrationEndDate, 
  onDeadlineReached 
}) => {
  const [timeLeft, setTimeLeft] = useState<{ days: number; hours: number; minutes: number; seconds: number } | null>(null);
  const [isEnded, setIsEnded] = useState(false);

  useEffect(() => {
    const calculateTimeLeft = () => {
      const difference = new Date(registrationEndDate).getTime() - new Date().getTime();
      if (difference <= 0) {
        setTimeLeft(null);
        setIsEnded(true);
        if (onDeadlineReached) onDeadlineReached();
        return;
      }
      
      const days = Math.floor(difference / (1000 * 60 * 60 * 24));
      const hours = Math.floor((difference / (1000 * 60 * 60)) % 24);
      const minutes = Math.floor((difference / 1000 / 60) % 60);
      const seconds = Math.floor((difference / 1000) % 65); // accurate second calculations

      setTimeLeft({ days, hours, minutes, seconds: seconds % 60 });
    };

    calculateTimeLeft();
    const interval = setInterval(calculateTimeLeft, 1000);

    return () => clearInterval(interval);
  }, [registrationEndDate, onDeadlineReached]);

  if (isEnded) {
    return (
      <div className="flex items-center gap-1.5 text-red-600 dark:text-red-400 font-bold text-xs bg-red-50 dark:bg-red-950/20 px-3 py-1.5 rounded-lg border border-red-100 dark:border-red-950/30">
        <AlertCircle className="w-4 h-4 shrink-0" />
        <span>पंजीकरण बंद हो चुका है (Registration Closed)</span>
      </div>
    );
  }

  if (!timeLeft) return null;

  return (
    <div className="space-y-1.5 bg-amber-500/10 dark:bg-amber-950/20 p-3 rounded-2xl border border-amber-500/20">
      <span className="text-[10px] font-black text-amber-700 dark:text-amber-400 uppercase tracking-wider block">
        पंजीकरण बंद होने में शेष समय (Time remaining):
      </span>
      <div className="flex items-center gap-2 text-xs font-black text-slate-800 dark:text-slate-100 font-mono">
        <div className="bg-white dark:bg-slate-800 px-2.5 py-1 rounded-lg border border-amber-500/20 flex flex-col items-center">
          <span>{timeLeft.days}</span>
          <span className="text-[8px] font-bold text-slate-400 uppercase">Days</span>
        </div>
        <div className="bg-white dark:bg-slate-800 px-2.5 py-1 rounded-lg border border-amber-500/20 flex flex-col items-center">
          <span>{timeLeft.hours}</span>
          <span className="text-[8px] font-bold text-slate-400 uppercase">Hours</span>
        </div>
        <div className="bg-white dark:bg-slate-800 px-2.5 py-1 rounded-lg border border-amber-500/20 flex flex-col items-center">
          <span>{timeLeft.minutes}</span>
          <span className="text-[8px] font-bold text-slate-400 uppercase">Min</span>
        </div>
        <div className="bg-white dark:bg-slate-800 px-2.5 py-1 rounded-lg border border-amber-500/20 flex flex-col items-center">
          <span>{timeLeft.seconds}</span>
          <span className="text-[8px] font-bold text-slate-400 uppercase">Sec</span>
        </div>
      </div>
    </div>
  );
};

// -------------------------------------------------------------
// Primary Events View Component
// -------------------------------------------------------------
export const EventsView: React.FC<EventsViewProps> = ({
  events,
  currentUser,
  myPasses,
  onRegister,
  searchQuery,
  focusedEventParam,
  setFocusedEventParam,
  onLoginGoogle
}) => {
  const toast = useToast();
  const { addSimulatedEmail, loadPlatformData } = useAppViewModel();
  const [selectedEvent, setSelectedEvent] = useState<SocietyEvent | null>(null);
  const [wizardEvent, setWizardEvent] = useState<SocietyEvent | null>(null);
  const [filterStatus, setFilterStatus] = useState<'all' | 'published' | 'closed' | 'draft'>('all');

  const isUserRegistered = (evtId: string) => {
    if (!currentUser) return false;
    return myPasses.some(p => p.eventId === evtId && p.userId === currentUser.uid && p.status !== 'cancelled');
  };

  // Deep Link Handling: Check URL params on mount as fallback
  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const eventIdParam = params.get('eventId');
    if (eventIdParam) {
      const match = events.find(e => e.id === eventIdParam);
      if (match) {
        setSelectedEvent(match);
      }
    }
  }, [events]);

  const getShareUrl = (evtOrId: SocietyEvent | string) => {
    const evt = typeof evtOrId === 'string' ? events.find(e => e.id === evtOrId) : evtOrId;
    if (!evt) return `${window.location.origin}/events`;
    const slug = slugify(evt.title);
    return `${window.location.origin}/events/${slug}`;
  };

  const handleCopyLink = (evtOrId: SocietyEvent | string) => {
    const evt = typeof evtOrId === 'string' ? events.find(e => e.id === evtOrId) : evtOrId;
    if (!evt) return;
    const url = getShareUrl(evt);
    navigator.clipboard.writeText(url);
    toast.success('Event link copied successfully.');
  };

  // Utility checking functions for deadlines & statuses
  const isRegistrationClosed = (evt: SocietyEvent) => {
    if (evt.status === 'closed' || evt.status === 'Registration Closed' || evt.status === 'Cancelled' || evt.status === 'Completed') {
      return true;
    }
    if (evt.registrationEndDate) {
      return new Date().getTime() > new Date(evt.registrationEndDate).getTime();
    }
    return false;
  };

  const isRegistrationNotStarted = (evt: SocietyEvent) => {
    if (evt.status === 'Upcoming') return true;
    if (evt.registrationStartDate) {
      return new Date().getTime() < new Date(evt.registrationStartDate).getTime();
    }
    return false;
  };

  const isSeatsFull = (evt: SocietyEvent) => {
    return evt.registeredCount >= evt.maxParticipants;
  };

  // Intercept Render for Direct / Dynamic Event routing URL
  if (focusedEventParam) {
    const activeEvent = events.find(e => e.id === focusedEventParam || slugify(e.title) === focusedEventParam);

    if (!activeEvent) {
      return (
        <div className="max-w-md mx-auto text-center py-16 px-4 space-y-6">
          <AlertCircle className="w-16 h-16 text-red-500 mx-auto animate-pulse" />
          <h2 className="text-2xl font-black text-slate-900 dark:text-white tracking-tight">
            Event Not Found
          </h2>
          <p className="text-xs text-slate-500 dark:text-slate-400 font-semibold leading-relaxed">
            This event may have been removed or the link is invalid.
          </p>
          <Button 
            variant="saffron" 
            onClick={() => setFocusedEventParam && setFocusedEventParam(null)}
            className="w-full font-bold"
          >
            ← Back to Events
          </Button>
        </div>
      );
    }

    const closed = isRegistrationClosed(activeEvent);
    const notStarted = isRegistrationNotStarted(activeEvent);
    const full = isSeatsFull(activeEvent);
    const registered = isUserRegistered(activeEvent.id);

    return (
      <div className="max-w-3xl mx-auto space-y-8 animate-fade-in">
        {/* Back navigation */}
        <div>
          <button
            onClick={() => setFocusedEventParam && setFocusedEventParam(null)}
            className="flex items-center gap-2 text-xs font-black text-slate-500 hover:text-orange-650 transition-colors cursor-pointer"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>सभी कार्यक्रम देखें (Back to Events)</span>
          </button>
        </div>

        {/* Detailed Event layout */}
        <div className="bg-white dark:bg-slate-900 rounded-3xl border border-slate-100 dark:border-slate-800 shadow-xl overflow-hidden">
          {/* Large Banner Poster */}
          <div className="h-64 sm:h-96 relative w-full overflow-hidden">
            <img 
              src={activeEvent.posterUrl} 
              alt={activeEvent.title} 
              className="w-full h-full object-cover"
            />
            <div className="absolute top-4 left-4 flex flex-col gap-1.5">
              <Badge variant="saffron">{activeEvent.category || 'Competition'}</Badge>
              <Badge variant={closed ? 'slate' : notStarted ? 'warning' : full ? 'danger' : 'success'}>
                {closed ? 'पंजीकरण बंद (Closed)' : notStarted ? 'शीघ्र आ रहा है (Upcoming)' : full ? 'सीटें पूर्ण (Full)' : 'पंजीकरण खुला (Open)'}
              </Badge>
            </div>
            <div className="absolute bottom-4 right-4 bg-black/70 backdrop-blur-md px-3 py-1.5 rounded-xl text-xs text-white flex items-center gap-1.5 font-mono font-bold">
              <Users className="w-4 h-4 text-orange-400" /> {activeEvent.registeredCount}/{activeEvent.maxParticipants}
            </div>
          </div>

          <div className="p-6 sm:p-8 space-y-6">
            {/* Header titles */}
            <div className="space-y-2 border-b border-slate-150 dark:border-slate-800 pb-4">
              <h1 className="text-2xl sm:text-3xl font-black text-slate-900 dark:text-white leading-tight">
                {activeEvent.title}
              </h1>
              {activeEvent.titleHindi && (
                <p className="text-sm font-bold text-amber-700 dark:text-amber-400 font-sans">
                  {activeEvent.titleHindi}
                </p>
              )}
            </div>

            {/* Countdown timer */}
            {!closed && !notStarted && activeEvent.registrationEndDate && (
              <RegistrationCountdown registrationEndDate={activeEvent.registrationEndDate} />
            )}

            {/* Details Grid */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs font-semibold p-4 bg-slate-50 dark:bg-slate-900/40 rounded-2xl border border-slate-150 dark:border-slate-850">
              <div>
                <span className="text-slate-400 block text-[9px] uppercase tracking-wider font-bold">दिनांक एवं समय (Date & Time):</span>
                <span className="text-slate-800 dark:text-slate-100 font-bold">{new Date(activeEvent.date).toLocaleDateString('hi-IN')} • {activeEvent.time}</span>
              </div>
              <div>
                <span className="text-slate-400 block text-[9px] uppercase tracking-wider font-bold">स्थान (Venue):</span>
                <span className="text-slate-800 dark:text-slate-100 font-bold">{activeEvent.venue}</span>
              </div>
              <div>
                <span className="text-slate-400 block text-[9px] uppercase tracking-wider font-bold">आयोजक (Organizer):</span>
                <span className="text-slate-800 dark:text-slate-100 font-bold">{activeEvent.organizerDetails || 'Arunoday Sahitya Sabha'}</span>
              </div>
              <div>
                <span className="text-slate-400 block text-[9px] uppercase tracking-wider font-bold">शुल्क (Registration Fee):</span>
                <span className="text-emerald-650 dark:text-emerald-400 font-bold">{activeEvent.registrationFee || 'Free'}</span>
              </div>
            </div>

            {/* Description */}
            <div className="space-y-1">
              <span className="text-slate-400 text-[10px] uppercase font-bold tracking-wide block">विवरण (Description):</span>
              <p className="text-sm leading-relaxed text-slate-700 dark:text-slate-300 font-semibold whitespace-pre-wrap">
                {activeEvent.description}
              </p>
            </div>

            {/* Special Instructions */}
            {activeEvent.instructions && (
              <div className="space-y-1 bg-amber-500/5 dark:bg-amber-950/10 p-4 rounded-2xl border border-amber-500/20">
                <span className="text-amber-850 dark:text-amber-400 text-[10px] uppercase font-bold tracking-wide block">विशेष निर्देश (Instructions):</span>
                <p className="text-xs leading-relaxed text-slate-700 dark:text-slate-300 font-bold">
                  {activeEvent.instructions}
                </p>
              </div>
            )}

            {/* Share and QR Code Panel */}
            <div className="p-4 bg-slate-50 dark:bg-slate-900/60 rounded-2xl border border-slate-250 dark:border-slate-800 space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold text-slate-800 dark:text-slate-200">मित्रों के साथ साझा करें (Share Event)</span>
                <Button 
                  variant="ghost" 
                  size="sm" 
                  onClick={() => handleCopyLink(activeEvent)} 
                  className="text-orange-600 font-bold text-xs"
                  leftIcon={<Copy className="w-3.5 h-3.5" />}
                >
                  लिंक कॉपी (Copy)
                </Button>
              </div>

              <div className="flex flex-col sm:flex-row items-center gap-4">
                {/* QR Code */}
                <div className="p-2 bg-white rounded-xl border border-slate-200 shrink-0 shadow-sm flex flex-col items-center">
                  <img 
                    src={`https://api.qrserver.com/v1/create-qr-code/?size=150x150&data=${encodeURIComponent(getShareUrl(activeEvent))}`}
                    alt="Event QR"
                    className="w-24 h-24"
                  />
                  <span className="text-[9px] text-slate-400 font-bold mt-1 font-mono">SCAN TO REGISTER</span>
                </div>

                {/* Share Shortcuts */}
                <div className="flex-1 w-full grid grid-cols-2 gap-2 text-center">
                  <a
                    href={`https://api.whatsapp.com/send?text=${encodeURIComponent(`अरुणोदय साहित्यिक प्रतियोगिता में शामिल हों: ${activeEvent.title}\nपंजीकरण करने के लिए लिंक खोलें: ${getShareUrl(activeEvent)}`)}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="p-2.5 bg-emerald-50 dark:bg-emerald-950/20 text-emerald-700 dark:text-emerald-400 hover:bg-emerald-100 rounded-xl font-bold text-xs transition-colors flex items-center justify-center gap-1.5"
                  >
                    WhatsApp
                  </a>
                  <a
                    href={`https://t.me/share/url?url=${encodeURIComponent(getShareUrl(activeEvent))}&text=${encodeURIComponent(activeEvent.title)}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="p-2.5 bg-sky-50 dark:bg-sky-950/20 text-sky-700 dark:text-sky-400 hover:bg-sky-100 rounded-xl font-bold text-xs transition-colors flex items-center justify-center gap-1.5"
                  >
                    Telegram
                  </a>
                  <a
                    href={`mailto:?subject=${encodeURIComponent(activeEvent.title)}&body=${encodeURIComponent(`Hi,\nCheck out this amazing literary event:\n\n${activeEvent.title}\n\nRegister now here: ${getShareUrl(activeEvent)}`)}`}
                    className="p-2.5 bg-rose-50 dark:bg-rose-950/20 text-rose-700 dark:text-rose-400 hover:bg-rose-100 rounded-xl font-bold text-xs transition-colors flex items-center justify-center gap-1.5"
                  >
                    Email
                  </a>
                  <a
                    href={`https://twitter.com/intent/tweet?url=${encodeURIComponent(getShareUrl(activeEvent))}&text=${encodeURIComponent(activeEvent.title)}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="p-2.5 bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-200 hover:bg-slate-200 rounded-xl font-bold text-xs transition-colors flex items-center justify-center gap-1.5"
                  >
                    Twitter (X)
                  </a>
                </div>
              </div>
            </div>

            {/* Registration Actions Panel */}
            <div className="pt-6 border-t border-slate-150 dark:border-slate-800">
              {closed ? (
                <div className="p-4 bg-red-50 dark:bg-red-950/20 rounded-2xl border border-red-150 dark:border-red-950/30 text-sm text-red-700 dark:text-red-400 flex items-start gap-2.5 font-bold">
                  <AlertCircle className="w-5 h-5 shrink-0 text-red-500" />
                  <span>पंजीकरण बंद हो चुका है (Registration Closed). इस कार्यक्रम के लिए अब और प्रविष्टियाँ स्वीकार नहीं की जा रही हैं।</span>
                </div>
              ) : registered ? (
                <div className="p-4 bg-emerald-50 dark:bg-emerald-950/20 rounded-2xl border border-emerald-150 dark:border-emerald-950/30 text-sm text-emerald-700 dark:text-emerald-400 flex items-start gap-2.5 font-bold">
                  <CheckCircle2 className="w-5 h-5 shrink-0 text-emerald-500" />
                  <span>आप पहले से ही पंजीकृत हैं! आपका डिजिटल QR प्रवेश पास 'मेरे प्रवेश पत्र (My Passes)' अनुभाग में सुरक्षित है।</span>
                </div>
              ) : currentUser ? (
                <div className="space-y-4">
                  <div className="space-y-2 text-xs text-slate-600 dark:text-slate-300 bg-slate-50 dark:bg-slate-900/30 p-4 rounded-2xl border border-slate-150 dark:border-slate-800">
                    <p className="font-bold text-slate-900 dark:text-white text-sm border-b dark:border-slate-800 pb-2 mb-1">
                      आपका पंजीकरण विवरण (Registration Profile):
                    </p>
                    <div className="grid grid-cols-2 gap-2 text-xs font-semibold">
                      <div><span className="text-slate-400 font-medium">नाम (Name):</span> <span className="font-bold text-slate-850 dark:text-white">{currentUser.fullName}</span></div>
                      <div><span className="text-slate-400 font-medium">रोल नं:</span> <span className="font-mono font-bold text-slate-850 dark:text-white">{currentUser.rollNumber}</span></div>
                      <div><span className="text-slate-400 font-medium">कोर्स:</span> <span>{currentUser.course}</span></div>
                      <div><span className="text-slate-400 font-medium">ईमेल:</span> <span className="truncate block">{currentUser.email}</span></div>
                    </div>
                  </div>

                  <div className="flex gap-3">
                    <Button 
                      variant="saffron" 
                      size="lg" 
                      className="flex-1 font-bold text-sm py-3"
                      onClick={() => onRegister(activeEvent)}
                    >
                      पंजीकरण की पुष्टि करें (Confirm & Get Pass)
                    </Button>
                  </div>
                </div>
              ) : (
                <div className="text-center py-8 px-4 space-y-4 bg-slate-50 dark:bg-slate-900 rounded-3xl border border-slate-200 dark:border-slate-800">
                  <AlertCircle className="w-12 h-12 text-amber-500 mx-auto" />
                  <p className="text-base font-black text-slate-900 dark:text-white">
                    पंजीकरण के लिए लॉगिन आवश्यक है (Login Required to Register)
                  </p>
                  <p className="text-xs text-slate-500 max-w-sm mx-auto px-4 font-semibold leading-relaxed">
                    यह कार्यक्रम केवल कॉलेज के छात्रों के लिए उपलब्ध है। कृपया आगे बढ़ने के लिए अपने छात्र क्रेडेंशियल्स का उपयोग करके तुरंत लॉगिन करें।
                  </p>
                  
                  {/* Production Login Option */}
                  <div className="pt-3 max-w-sm mx-auto">
                    <Button 
                      variant="saffron" 
                      className="w-full text-xs font-extrabold py-3.5 shadow-md shadow-orange-500/10 cursor-pointer"
                      onClick={() => window.dispatchEvent(new Event('open-login-modal'))}
                    >
                      लॉगिन या नया खाता बनाएं (Login or Create Account)
                    </Button>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    );
  }

  const filtered = events.filter(e => {
    const matchesSearch = e.title.toLowerCase().includes(searchQuery.toLowerCase()) || 
                          e.description.toLowerCase().includes(searchQuery.toLowerCase()) ||
                          (e.titleHindi && e.titleHindi.includes(searchQuery));
    
    let matchesFilter = true;
    if (filterStatus === 'published') {
      matchesFilter = e.status === 'published' && !isRegistrationClosed(e);
    } else if (filterStatus === 'closed') {
      matchesFilter = e.status === 'closed' || isRegistrationClosed(e);
    } else if (filterStatus === 'draft') {
      matchesFilter = e.status === 'draft';
    }
    
    return matchesSearch && matchesFilter;
  });

  return (
    <div className="space-y-8">
      
      {/* Page Title & Filters */}
      <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4 border-b border-slate-200 dark:border-slate-800 pb-6">
        <div>
          <h1 className="text-3xl font-black text-slate-900 dark:text-white tracking-tight">
            साहित्यिक कार्यक्रम एवं प्रतियोगिताएँ (Events)
          </h1>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
            अरुणोदय हिंदी साहित्य सभा द्वारा आयोजित सभी प्रतियोगिताओं, कार्यशालाओं एवं कवि सम्मेलनों की सूची।
          </p>
        </div>

        {/* Status Filter Buttons */}
        <div className="flex items-center gap-2 overflow-x-auto pb-1 w-full md:w-auto">
          {[
            { id: 'all', label: 'सभी (All)' },
            { id: 'published', label: 'खुले पंजीकरण (Open)' },
            { id: 'draft', label: 'प्रस्तावित (Drafts)' },
            { id: 'closed', label: 'समाप्त (Closed)' },
          ].map((tab) => (
            <button
              key={tab.id}
              onClick={() => setFilterStatus(tab.id as any)}
              className={`px-3.5 py-1.5 rounded-xl text-xs font-bold shrink-0 transition-all cursor-pointer ${
                filterStatus === tab.id
                  ? 'bg-orange-600 text-white shadow-xs'
                  : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 hover:bg-slate-200'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>
      </div>

      {/* Events Grid */}
      {filtered.length === 0 ? (
        <div className="text-center py-16 bg-slate-50 dark:bg-slate-900/40 rounded-3xl border border-dashed border-slate-300 dark:border-slate-800">
          <p className="text-sm text-slate-500">कोई सक्रिय कार्यक्रम नहीं मिला (No matching events found).</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
          {filtered.map((evt) => {
            const closed = isRegistrationClosed(evt);
            const notStarted = isRegistrationNotStarted(evt);
            const full = isSeatsFull(evt);

            return (
              <Card key={evt.id} hoverable className="flex flex-col h-full hover:shadow-lg transition-all border border-slate-100 dark:border-slate-800">
                <div 
                  className="h-52 relative w-full shrink-0 overflow-hidden group cursor-pointer"
                  onClick={() => setFocusedEventParam && setFocusedEventParam(slugify(evt.title))}
                >
                  <img 
                    src={evt.posterUrl} 
                    alt={evt.title} 
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                  />
                  <div className="absolute top-3 left-3 flex flex-col gap-1">
                    <Badge variant="saffron">{evt.category || 'Competition'}</Badge>
                    <Badge variant={closed ? 'slate' : notStarted ? 'warning' : full ? 'danger' : 'success'}>
                      {closed ? 'पंजीकरण बंद (Closed)' : notStarted ? 'शीघ्र आ रहा है (Upcoming)' : full ? 'सीटें पूर्ण (Full)' : 'पंजीकरण खुला (Open)'}
                    </Badge>
                  </div>
                  <div className="absolute bottom-3 right-3 bg-black/60 backdrop-blur-md px-2.5 py-1 rounded-lg text-[11px] text-white flex items-center gap-1 font-mono font-bold">
                    <Users className="w-3 h-3 text-orange-400" /> {evt.registeredCount}/{evt.maxParticipants}
                  </div>
                </div>

                <CardContent className="p-6 flex flex-col justify-between grow space-y-4">
                  <div className="space-y-2.5">
                    <div className="flex items-center justify-between text-xs font-semibold text-orange-600 dark:text-orange-400">
                      <span className="flex items-center gap-1"><Calendar className="w-3.5 h-3.5" /> {new Date(evt.date).toLocaleDateString('hi-IN')}</span>
                      <span className="flex items-center gap-1"><Clock className="w-3.5 h-3.5" /> {evt.time}</span>
                    </div>
                    
                    <h3 
                      className="text-lg font-black text-slate-900 dark:text-white leading-snug cursor-pointer hover:text-orange-650 dark:hover:text-orange-400 transition-colors"
                      onClick={() => setFocusedEventParam && setFocusedEventParam(slugify(evt.title))}
                    >
                      {evt.title}
                    </h3>
                    {evt.titleHindi && (
                      <p className="text-xs font-bold text-amber-700 dark:text-amber-400">
                        {evt.titleHindi}
                      </p>
                    )}

                    <p className="text-xs text-slate-600 dark:text-slate-300 line-clamp-3 leading-relaxed font-semibold">
                      {evt.description}
                    </p>
                  </div>

                  <div className="pt-4 border-t border-slate-100 dark:border-slate-800 space-y-3">
                    <div className="flex items-start gap-2 text-xs text-slate-500 dark:text-slate-400 font-semibold">
                      <MapPin className="w-4 h-4 text-orange-500 shrink-0 mt-0.5" />
                      <span className="line-clamp-1">{evt.venue}</span>
                    </div>

                    {/* Compact Card Countdown if active and has deadline */}
                    {!closed && !notStarted && evt.registrationEndDate && (
                      <div className="pt-1">
                        <RegistrationCountdown registrationEndDate={evt.registrationEndDate} />
                      </div>
                    )}

                    <div className="flex gap-2">
                      {closed ? (
                        <Button
                          variant="secondary"
                          size="md"
                          className="flex-1 font-bold bg-slate-100 dark:bg-slate-800 text-slate-500 cursor-not-allowed opacity-60"
                          disabled
                        >
                          Registration Closed
                        </Button>
                      ) : isUserRegistered(evt.id) ? (
                        <Button
                          variant="secondary"
                          size="md"
                          className="flex-1 font-bold bg-emerald-600 text-white hover:bg-emerald-600 cursor-not-allowed opacity-100"
                          disabled
                        >
                           Already Registered
                        </Button>
                      ) : (
                        <Button 
                          variant={notStarted ? 'secondary' : 'saffron'}
                          size="md"
                          className="flex-1 font-bold"
                          onClick={() => setFocusedEventParam && setFocusedEventParam(slugify(evt.title))}
                        >
                          {notStarted ? 'शीघ्र शुरू होगा' : 'पंजीकरण करें (Register)'}
                        </Button>
                      )}
                      <Button
                        variant="ghost"
                        size="md"
                        className="px-3 border hover:bg-slate-50 dark:hover:bg-slate-800 text-slate-500 rounded-xl"
                        onClick={() => handleCopyLink(evt.id)}
                        title="लिंक कॉपी करें"
                      >
                        <Copy className="w-4 h-4" />
                      </Button>
                    </div>
                  </div>
                </CardContent>
              </Card>
            );
          })}
        </div>
      )}

      {/* Public Event Detail & Registration Confirmation Modal */}
      <Modal
        isOpen={!!selectedEvent}
        onClose={() => setSelectedEvent(null)}
        title="कार्यक्रम विवरण एवं पंजीकरण (Event Details & Registration)"
      >
        {selectedEvent && (() => {
          const closed = isRegistrationClosed(selectedEvent);
          const notStarted = isRegistrationNotStarted(selectedEvent);
          const full = isSeatsFull(selectedEvent);

          return (
            <div className="space-y-5 text-left max-h-[80vh] overflow-y-auto pr-1">
              
              {/* Poster Image */}
              <img 
                src={selectedEvent.posterUrl} 
                alt={selectedEvent.title} 
                className="w-full h-44 object-cover rounded-2xl border border-slate-150 dark:border-slate-800"
              />

              {/* Badges & Titles */}
              <div className="space-y-1">
                <div className="flex items-center gap-2">
                  <Badge variant="saffron">{selectedEvent.category || 'Competition'}</Badge>
                  <Badge variant={closed ? 'slate' : notStarted ? 'warning' : full ? 'danger' : 'success'}>
                    {closed ? 'पंजीकरण बंद (Closed)' : notStarted ? 'Upcoming' : full ? 'सीटें पूर्ण' : 'पंजीकरण खुला'}
                  </Badge>
                  {selectedEvent.registrationFee && (
                    <Badge variant="info">शुल्क: {selectedEvent.registrationFee}</Badge>
                  )}
                </div>
                <h4 className="font-black text-slate-900 dark:text-white text-lg leading-tight mt-1">
                  {selectedEvent.title}
                </h4>
                {selectedEvent.titleHindi && (
                  <p className="text-sm font-bold text-amber-700 dark:text-amber-400 font-sans">
                    {selectedEvent.titleHindi}
                  </p>
                )}
              </div>

              {/* Dynamic Countdown Timer inside detailed modal */}
              {!closed && !notStarted && selectedEvent.registrationEndDate && (
                <RegistrationCountdown registrationEndDate={selectedEvent.registrationEndDate} />
              )}

              {/* Informative Grid */}
              <div className="grid grid-cols-2 gap-3 text-xs font-semibold p-3.5 bg-slate-50 dark:bg-slate-900 rounded-2xl border border-slate-100 dark:border-slate-800">
                <div>
                  <span className="text-slate-400 block text-[9px] uppercase tracking-wider font-bold">दिनांक एवं समय:</span>
                  <span className="text-slate-800 dark:text-slate-100">{selectedEvent.date} • {selectedEvent.time}</span>
                </div>
                <div>
                  <span className="text-slate-400 block text-[9px] uppercase tracking-wider font-bold">स्थान (Venue):</span>
                  <span className="text-slate-800 dark:text-slate-100">{selectedEvent.venue}</span>
                </div>
                <div>
                  <span className="text-slate-400 block text-[9px] uppercase tracking-wider font-bold">आयोजक (Organizer):</span>
                  <span className="text-slate-800 dark:text-slate-100">{selectedEvent.organizerDetails || 'Arunoday Sahitya Sabha'}</span>
                </div>
                <div>
                  <span className="text-slate-400 block text-[9px] uppercase tracking-wider font-bold font-sans">सीटें (Seats Available):</span>
                  <span className="text-slate-800 dark:text-slate-100 font-mono">{selectedEvent.registeredCount} / {selectedEvent.maxParticipants}</span>
                </div>
              </div>

              {/* Description */}
              <div className="space-y-1">
                <span className="text-slate-400 text-[10px] uppercase font-bold tracking-wide block">विवरण (Description):</span>
                <p className="text-xs font-semibold leading-relaxed text-slate-600 dark:text-slate-300 bg-slate-50 dark:bg-slate-900/50 p-3.5 rounded-xl border border-slate-150 dark:border-slate-800/60">
                  {selectedEvent.description}
                </p>
              </div>

              {/* Dynamic instructions if present */}
              {selectedEvent.instructions && (
                <div className="space-y-1">
                  <span className="text-slate-400 text-[10px] uppercase font-bold tracking-wide block">विशेष निर्देश (Instructions):</span>
                  <p className="text-xs font-bold leading-relaxed bg-amber-500/5 dark:bg-amber-950/10 p-3.5 rounded-xl border border-amber-500/20 text-amber-850 dark:text-amber-300">
                    {selectedEvent.instructions}
                  </p>
                </div>
              )}

              {/* Sharing Drawer & QR Code Section */}
              <div className="p-4 bg-slate-50 dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 space-y-3">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold text-slate-800 dark:text-slate-200">मित्रों के साथ साझा करें (Share)</span>
                  <Button 
                    variant="ghost" 
                    size="sm" 
                    onClick={() => handleCopyLink(selectedEvent.id)} 
                    className="text-orange-600 font-bold text-xs"
                    leftIcon={<Copy className="w-3.5 h-3.5" />}
                  >
                    लिंक कॉपी
                  </Button>
                </div>

                <div className="flex flex-col sm:flex-row items-center gap-4">
                  {/* Event QR Code */}
                  <div className="p-2 bg-white rounded-xl border border-slate-200 dark:border-slate-750 shrink-0 shadow-sm flex flex-col items-center">
                    <img 
                      src={`https://api.qrserver.com/v1/create-qr-code/?size=150x150&data=${encodeURIComponent(getShareUrl(selectedEvent.id))}`}
                      alt="Event QR"
                      className="w-24 h-24"
                    />
                    <span className="text-[9px] text-slate-400 font-bold mt-1 font-mono">SCAN TO REGISTER</span>
                  </div>

                  {/* Social Share Buttons */}
                  <div className="flex-1 w-full grid grid-cols-2 gap-2 text-center">
                    <a
                      href={`https://api.whatsapp.com/send?text=${encodeURIComponent(`अरुणोदय साहित्यिक प्रतियोगिता में शामिल हों: ${selectedEvent.title}\nपंजीकरण करने के लिए लिंक खोलें: ${getShareUrl(selectedEvent.id)}`)}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="p-2.5 bg-emerald-50 dark:bg-emerald-950/20 text-emerald-700 dark:text-emerald-400 hover:bg-emerald-100 rounded-xl font-bold text-xs transition-colors flex items-center justify-center gap-1.5"
                    >
                      WhatsApp
                    </a>
                    <a
                      href={`https://t.me/share/url?url=${encodeURIComponent(getShareUrl(selectedEvent.id))}&text=${encodeURIComponent(selectedEvent.title)}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="p-2.5 bg-sky-50 dark:bg-sky-950/20 text-sky-700 dark:text-sky-400 hover:bg-sky-100 rounded-xl font-bold text-xs transition-colors flex items-center justify-center gap-1.5"
                    >
                      Telegram
                    </a>
                    <a
                      href={`mailto:?subject=${encodeURIComponent(selectedEvent.title)}&body=${encodeURIComponent(`Hi,\nCheck out this amazing literary event:\n\n${selectedEvent.title}\n\nRegister now here: ${getShareUrl(selectedEvent.id)}`)}`}
                      className="p-2.5 bg-rose-50 dark:bg-rose-950/20 text-rose-700 dark:text-rose-400 hover:bg-rose-100 rounded-xl font-bold text-xs transition-colors flex items-center justify-center gap-1.5"
                    >
                      Email
                    </a>
                    <a
                      href={`https://twitter.com/intent/tweet?url=${encodeURIComponent(getShareUrl(selectedEvent.id))}&text=${encodeURIComponent(selectedEvent.title)}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="p-2.5 bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-200 hover:bg-slate-200 rounded-xl font-bold text-xs transition-colors flex items-center justify-center gap-1.5"
                    >
                      Twitter (X)
                    </a>
                  </div>
                </div>
              </div>

              {/* Registration Actions Area */}
              <div className="pt-4 border-t border-slate-100 dark:border-slate-800 space-y-3">
                {closed ? (
                  <div className="p-3.5 bg-red-50 dark:bg-red-950/25 rounded-2xl border border-red-150 dark:border-red-950/30 text-xs text-red-700 dark:text-red-400 flex items-start gap-2 font-bold">
                    <AlertCircle className="w-5 h-5 shrink-0 text-red-500" />
                    <span>इस कार्यक्रम के लिए पंजीकरण की समय सीमा समाप्त हो चुकी है। अब नए पंजीकरण स्वीकार नहीं किए जा रहे हैं। (Registration for this event has ended).</span>
                  </div>
                ) : notStarted ? (
                  <div className="p-3.5 bg-amber-50 dark:bg-amber-950/25 rounded-2xl border border-amber-150 dark:border-amber-950/30 text-xs text-amber-700 dark:text-amber-400 flex items-start gap-2 font-bold">
                    <Info className="w-5 h-5 shrink-0 text-amber-500" />
                    <span>यह कार्यक्रम अभी ड्राफ्ट या आगामी चरण में है। पंजीकरण जल्द ही शुरू होगा।</span>
                  </div>
                ) : full ? (
                  <div className="p-3.5 bg-rose-50 dark:bg-rose-950/25 rounded-2xl border border-rose-150 dark:border-rose-950/30 text-xs text-rose-700 dark:text-rose-400 flex items-start gap-2 font-bold">
                    <AlertCircle className="w-5 h-5 shrink-0 text-rose-500" />
                    <span>सभी सीटें आरक्षित हो चुकी हैं! अब और पंजीकरण स्वीकार नहीं किए जा रहे हैं। (Seats full).</span>
                  </div>
                ) : isUserRegistered(selectedEvent.id) ? (
                  <div className="space-y-4">
                    <div className="p-3.5 bg-emerald-50 dark:bg-emerald-950/25 rounded-2xl border border-emerald-150 dark:border-emerald-950/30 text-xs text-emerald-700 dark:text-emerald-400 flex items-start gap-2 font-bold">
                      <CheckCircle2 className="w-5 h-5 shrink-0 text-emerald-500" />
                      <span>आप इस कार्यक्रम के लिए पहले ही पंजीकृत हो चुके हैं। आपका प्रवेश पास 'मेरे प्रवेश पत्र (My Passes)' अनुभाग में उपलब्ध है। (You are already registered for this event).</span>
                    </div>
                    <div className="flex justify-end gap-3 pt-2">
                      <Button variant="ghost" size="md" onClick={() => setSelectedEvent(null)}>
                        बंद करें (Close)
                      </Button>
                      <Button
                        variant="secondary"
                        size="md"
                        className="font-bold bg-emerald-600 text-white hover:bg-emerald-600 cursor-not-allowed opacity-100"
                        disabled
                      >
                        ✅ Already Registered
                      </Button>
                    </div>
                  </div>
                ) : currentUser ? (() => {
                  const eligibility = checkEventEligibility(currentUser, selectedEvent);
                  return (
                    <div className="space-y-4">
                      <div className="space-y-2 text-xs text-slate-600 dark:text-slate-300 font-semibold">
                        <div className="flex items-center justify-between border-b pb-2">
                          <p className="font-bold text-slate-900 dark:text-white text-sm">
                            आपका पंजीकरण विवरण (Your Record):
                          </p>
                          <Badge variant={eligibility.eligible ? 'success' : 'danger'}>
                            {eligibility.eligible ? 'पात्र (Eligible)' : 'अपात्र (Ineligible)'}
                          </Badge>
                        </div>
                        <div className="grid grid-cols-2 gap-2 bg-slate-100 dark:bg-slate-800 p-3.5 rounded-2xl">
                          <div><span className="text-slate-400">नाम:</span> <span className="font-bold text-slate-800 dark:text-white">{currentUser.fullName}</span></div>
                          <div><span className="text-slate-400 font-sans">रोल नं:</span> <span className="font-mono font-bold text-slate-850 dark:text-slate-100">{currentUser.rollNumber || 'लागू नहीं'}</span></div>
                          <div><span className="text-slate-400">कोर्स:</span> <span>{currentUser.course}</span></div>
                          <div><span className="text-slate-400">विभाग:</span> <span>{currentUser.department || 'लागू नहीं'}</span></div>
                          <div><span className="text-slate-400">महाविद्यालय:</span> <span className="truncate block">{currentUser.college || 'Zakir Husain Delhi College'}</span></div>
                          <div><span className="text-slate-400">विश्वविद्यालय:</span> <span>{currentUser.university || 'Delhi University'}</span></div>
                          <div><span className="text-slate-400">वर्ष/सेमेस्टर:</span> <span>{currentUser.year} / {currentUser.semester || 'लागू नहीं'}</span></div>
                        </div>
                      </div>

                      {eligibility.eligible ? (
                        <div className="p-3 bg-emerald-500/10 dark:bg-emerald-950/20 rounded-2xl border border-emerald-500/20 text-xs text-emerald-800 dark:text-emerald-300 flex items-start gap-2 font-semibold animate-fadeIn">
                          <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0 mt-0.5" />
                          <span>पंजीकरण की पुष्टि करते ही आपका डिजिटल QR प्रवेश पास तुरंत तैयार कर दिया जाएगा और इतिहास में सुरक्षित रहेगा।</span>
                        </div>
                      ) : (
                        <div className="p-4 bg-rose-500/10 dark:bg-rose-950/20 rounded-2xl border border-rose-500/20 text-xs text-rose-800 dark:text-rose-300 space-y-2 animate-fadeIn">
                          <div className="flex items-start gap-2 font-black text-rose-650 dark:text-rose-400">
                            <AlertCircle className="w-5 h-5 shrink-0 mt-0.5" />
                            <span>आप इस कार्यक्रम के लिए पात्रता मानदंडों को पूरा नहीं करते हैं (Eligibility Criteria Not Met)</span>
                          </div>
                          <ul className="list-disc pl-5 space-y-1 font-semibold">
                            {eligibility.reasonsHindi.map((reason, i) => (
                              <li key={i}>
                                {reason}
                                <span className="opacity-75 font-normal block text-[10px] font-sans">{eligibility.reasons[i]}</span>
                              </li>
                            ))}
                          </ul>
                        </div>
                      )}

                      <div className="flex justify-end gap-3 pt-2">
                        <Button variant="ghost" size="md" onClick={() => setSelectedEvent(null)}>
                          रद्द करें (Cancel)
                        </Button>
                        <Button 
                          variant="saffron" 
                          size="md" 
                          disabled={!eligibility.eligible}
                          onClick={() => {
                            setWizardEvent(selectedEvent);
                            setSelectedEvent(null);
                          }}
                        >
                          पंजीकरण की पुष्टि करें (Confirm & Get Pass)
                        </Button>
                      </div>
                    </div>
                  );
                })() : (
                  <div className="text-center py-6 space-y-4 bg-slate-50 dark:bg-slate-900 rounded-2xl border border-slate-150 dark:border-slate-800">
                    <AlertCircle className="w-12 h-12 text-amber-500 mx-auto" />
                    <p className="text-sm font-bold text-slate-900 dark:text-white">
                      पंजीकरण के लिए लॉगिन आवश्यक है
                    </p>
                    <p className="text-xs text-slate-500 max-w-sm mx-auto px-4 font-semibold">
                      कृपया ऊपर दायें कोने में दिए गए 'लॉगिन' बटन पर क्लिक करके अपने छात्र खाते से प्रवेश करें।
                    </p>
                    <Button variant="secondary" onClick={() => setSelectedEvent(null)}>
                      ठीक है (Close)
                    </Button>
                  </div>
                )}
              </div>

            </div>
          );
        })()}
      </Modal>

      {/* Registration Wizard Modal */}
      <Modal
        isOpen={!!wizardEvent}
        onClose={() => setWizardEvent(null)}
        title={`${wizardEvent?.title || 'कार्यक्रम'} - पंजीकरण विज़ार्ड (Registration Wizard)`}
        maxWidth="3xl"
      >
        {wizardEvent && currentUser && (
          <RegistrationWizard
            event={wizardEvent}
            currentUser={currentUser}
            onClose={() => setWizardEvent(null)}
            onSuccess={() => {
              setWizardEvent(null);
              loadPlatformData();
            }}
            addSimulatedEmail={addSimulatedEmail}
          />
        )}
      </Modal>

    </div>
  );
};
