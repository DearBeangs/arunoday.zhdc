import React, { useState } from 'react';
import { Ticket, ArrowRight, ShieldCheck, Award, MessageSquare, Star, Smile, Meh, Frown, Sparkles, CheckCircle2, Shield, Eye, Download, Info } from 'lucide-react';
import { EventRegistration, UserProfile, Certificate, SocietyEvent, Feedback } from '../../types';
import { NavTab } from '../../viewmodels/useAppViewModel';
import { PassCard } from '../PassCard';
import { EmptyState } from '../ui/States';
import { Button } from '../ui/Button';
import { Card, CardContent } from '../ui/Card';
import { Modal } from '../ui/Modal';
import { Badge } from '../ui/Badge';
import { Textarea } from '../ui/Input';
import { useToast } from '../../lib/ToastProvider';
import { jsPDF } from 'jspdf';
import { QRCodeCanvas } from 'qrcode.react';

export interface MyPassesViewProps {
  passes: EventRegistration[];
  currentUser: UserProfile;
  onGoToEvents: () => void;
  onContinueRegistration?: (registration: EventRegistration) => void;
  certificates?: Certificate[];
  events?: SocietyEvent[];
  feedbacks?: Feedback[];
  onSubmitFeedback?: (feedback: Omit<Feedback, 'id' | 'createdAt'>) => Promise<void>;
}

export const MyPassesView: React.FC<MyPassesViewProps> = ({
  passes,
  currentUser,
  onGoToEvents,
  onContinueRegistration,
  certificates = [],
  events = [],
  feedbacks = [],
  onSubmitFeedback
}) => {
  const toast = useToast();
  const [selectedEventForFeedback, setSelectedEventForFeedback] = useState<SocietyEvent | null>(null);
  const [isFeedbackOpen, setIsFeedbackOpen] = useState(false);

  // Feedback form state
  const [starRating, setStarRating] = useState(5);
  const [emojiRating, setEmojiRating] = useState('😀');
  const [contentQuality, setContentQuality] = useState(5);
  const [eventManagement, setEventManagement] = useState(5);
  const [venueRating, setVenueRating] = useState(5);
  const [coordination, setCoordination] = useState(5);
  const [suggestions, setSuggestions] = useState('');
  const [comments, setComments] = useState('');
  const [isAnonymous, setIsAnonymous] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  // Certificate Modal State
  const [selectedCert, setSelectedCert] = useState<Certificate | null>(null);
  const [isCertModalOpen, setIsCertModalOpen] = useState(false);

  // Filter passes to get those that are completed
  const completedPasses = passes.filter(pass => {
    const event = events.find(e => e.id === pass.eventId);
    return event?.status === 'Completed';
  });

  const activePasses = passes.filter(pass => {
    const event = events.find(e => e.id === pass.eventId);
    return event?.status !== 'Completed';
  });

  const hasFeedback = (eventId: string) => {
    return feedbacks.some(f => f.eventId === eventId && (f.isAnonymous ? false : f.userId === currentUser.uid));
  };

  const getCertificateForPass = (pass: EventRegistration) => {
    return certificates.find(c => c.eventId === pass.eventId && (c.email.toLowerCase() === currentUser.email.toLowerCase() || pass.studentName.toLowerCase() === c.participantName.toLowerCase()) && c.valid);
  };

  const openFeedbackModal = (event: SocietyEvent) => {
    setSelectedEventForFeedback(event);
    setStarRating(5);
    setEmojiRating('😀');
    setContentQuality(5);
    setEventManagement(5);
    setVenueRating(5);
    setCoordination(5);
    setSuggestions('');
    setComments('');
    setIsAnonymous(false);
    setIsFeedbackOpen(true);
  };

  const handleFeedbackSubmit = async () => {
    if (!selectedEventForFeedback || !onSubmitFeedback) return;
    setSubmitting(true);
    try {
      await onSubmitFeedback({
        eventId: selectedEventForFeedback.id,
        eventName: selectedEventForFeedback.title,
        session: selectedEventForFeedback.session || '2025–26',
        userId: isAnonymous ? undefined : currentUser.uid,
        isAnonymous,
        rating: starRating,
        emojiRating,
        contentQuality,
        eventManagement,
        venueRating,
        coordination,
        suggestions,
        comments
      });
      setIsFeedbackOpen(false);
    } catch (e) {
      console.error(e);
      toast.error('प्रतिक्रिया सबमिट करने में त्रुटि हुई (Error submitting feedback).');
    } finally {
      setSubmitting(false);
    }
  };

  const downloadCertificatePDF = (cert: Certificate) => {
    try {
      const doc = new jsPDF({
        orientation: 'landscape',
        unit: 'mm',
        format: 'a4' // Landscape A4 is perfect for visual certificates
      });

      // Gorgeous background styling
      doc.setFillColor(255, 253, 246); // Off-white cream color
      doc.rect(0, 0, 297, 210, 'F');

      // Double elegant borders
      doc.setDrawColor(217, 119, 6); // Saffron amber color
      doc.setLineWidth(1.5);
      doc.rect(8, 8, 281, 194, 'D');

      doc.setDrawColor(180, 83, 9); // Deep amber
      doc.setLineWidth(0.4);
      doc.rect(11, 11, 275, 188, 'D');

      // Decorative corner lines
      const drawCornerDecoration = (x: number, y: number) => {
        doc.setFillColor(217, 119, 6);
        doc.rect(x, y, 6, 6, 'F');
      };
      drawCornerDecoration(12, 12);
      drawCornerDecoration(279, 12);
      drawCornerDecoration(12, 192);
      drawCornerDecoration(279, 192);

      // College Title
      doc.setTextColor(15, 23, 42); // slate-900
      doc.setFont('Helvetica', 'bold');
      doc.setFontSize(16);
      doc.text("ZAKIR HUSAIN DELHI COLLEGE", 148, 26, { align: 'center' });
      
      doc.setFont('Helvetica', 'normal');
      doc.setFontSize(10);
      doc.text("UNIVERSITY OF DELHI, NEW DELHI", 148, 32, { align: 'center' });

      // Arunoday Sabha Logo Banner
      doc.setTextColor(194, 65, 12); // Orange-700
      doc.setFont('Helvetica', 'bold');
      doc.setFontSize(22);
      doc.text("ARUNODAY (HINDI SAHITYA SABHA)", 148, 46, { align: 'center' });

      doc.setTextColor(120, 113, 108); // Stone-500
      doc.setFont('Helvetica', 'normal');
      doc.setFontSize(10);
      doc.text(`ACADEMIC SESSION: ${cert.session}`, 148, 52, { align: 'center' });

      // Certificate Title
      doc.setTextColor(30, 41, 59); // Slate-800
      doc.setFont('Helvetica', 'bold');
      doc.setFontSize(24);
      const titleText = cert.type === 'winner' ? 'CERTIFICATE OF MERIT' :
                        cert.type === 'runner_up' ? 'CERTIFICATE OF RUNNER-UP' :
                        cert.type === 'volunteer' ? 'CERTIFICATE OF VOLUNTEER' :
                        cert.type === 'coordinator' ? 'CERTIFICATE OF COORDINATION' :
                        cert.type === 'faculty_appreciation' ? 'CERTIFICATE OF APPRECIATION' :
                        'CERTIFICATE OF PARTICIPATION';
      doc.text(titleText, 148, 70, { align: 'center' });

      // Elegant Separator Line
      doc.setDrawColor(217, 119, 6);
      doc.setLineWidth(0.8);
      doc.line(98, 76, 198, 76);

      // Certificate Narrative
      doc.setTextColor(51, 65, 85); // Slate-700
      doc.setFont('Helvetica', 'normal');
      doc.setFontSize(12);
      doc.text("This is proudly presented to", 148, 90, { align: 'center' });

      // Participant Name
      doc.setTextColor(194, 65, 12); // Orange-700
      doc.setFont('Helvetica', 'bold');
      doc.setFontSize(20);
      doc.text(cert.participantName.toUpperCase(), 148, 103, { align: 'center' });

      // Supporting narrative
      doc.setTextColor(51, 65, 85);
      doc.setFont('Helvetica', 'normal');
      doc.setFontSize(11);
      
      let typeText = "for participating in";
      if (cert.type === 'winner') typeText = "for securing FIRST PLACE in";
      else if (cert.type === 'runner_up') typeText = "for securing SECOND PLACE in";
      else if (cert.type === 'volunteer') typeText = "for selfless volunteering in";
      else if (cert.type === 'coordinator') typeText = "for excellent coordination of";
      else if (cert.type === 'faculty_appreciation') typeText = "in deep appreciation of guidance for";

      doc.text(`${typeText} the literary event / contest`, 148, 113, { align: 'center' });

      doc.setTextColor(15, 23, 42); // slate-900
      doc.setFont('Helvetica', 'bold');
      doc.setFontSize(14);
      doc.text(`"${cert.eventName.toUpperCase()}"`, 148, 123, { align: 'center' });

      doc.setTextColor(51, 65, 85);
      doc.setFont('Helvetica', 'normal');
      doc.setFontSize(11);
      doc.text(`organized by Arunoday Hindi Sahitya Sabha during the session ${cert.session}.`, 148, 131, { align: 'center' });

      // Signatures Layout
      doc.setDrawColor(203, 213, 225); // Slate-200
      doc.setLineWidth(0.5);
      
      // Signature lines
      doc.line(35, 165, 95, 165);
      doc.line(202, 165, 262, 165);

      doc.setTextColor(71, 85, 105);
      doc.setFont('Helvetica', 'bold');
      doc.setFontSize(9);
      doc.text("FACULTY COORDINATOR", 65, 171, { align: 'center' });
      doc.text("ARUNODAY PRESIDENT / ADMIN", 232, 171, { align: 'center' });

      // Authorized electronic signatures placeholders or text
      doc.setTextColor(15, 23, 42);
      doc.setFont('Helvetica', 'normal');
      doc.text("Dr. Pramod Kumar", 65, 161, { align: 'center' });
      doc.text("Hindi Sahitya Sabha Executive", 232, 161, { align: 'center' });

      // Embed Verification Details & QR Code on the bottom center
      doc.setFont('Helvetica', 'normal');
      doc.setFontSize(7);
      doc.setTextColor(148, 163, 184); // slate-400
      doc.text(`VERIFY AT: https://ais-dev-eykrgan3ubblqegeco67qz-959943803209.asia-east1.run.app/verify-certificate`, 148, 182, { align: 'center' });
      doc.setFont('Helvetica', 'bold');
      doc.setTextColor(100, 116, 139); // slate-500
      doc.text(`CERTIFICATE ID: ${cert.id}`, 148, 187, { align: 'center' });
      doc.setFont('Helvetica', 'normal');
      doc.text(`Issue Date: ${new Date(cert.issueDate).toLocaleDateString('en-IN')}`, 148, 192, { align: 'center' });

      // Embed QR Code Canvas
      const qrEl = document.getElementById(`qr-cert-canvas-${cert.id}`) as HTMLCanvasElement;
      if (qrEl) {
        const qrImg = qrEl.toDataURL('image/png');
        doc.addImage(qrImg, 'PNG', 135, 145, 26, 26);
      }

      doc.save(`Arunoday_Certificate_${cert.id}.pdf`);
      toast.success('प्रमाण पत्र पीडीएफ सफलतापूर्वक डाउनलोड किया गया (Certificate downloaded).');
    } catch (e) {
      console.error(e);
      toast.error('प्रमाण पत्र उत्पन्न करने में विफल (Certificate generation failed).');
    }
  };

  return (
    <div className="max-w-4xl mx-auto space-y-8">
      
      {/* Header Banner */}
      <div className="bg-gradient-to-r from-amber-700 to-orange-800 rounded-3xl p-8 text-white shadow-xl flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <span className="text-xs uppercase tracking-widest text-amber-200 font-bold block">
            छात्र प्रवेश अनुभाग (Student Pass Console)
          </span>
          <h1 className="text-3xl font-black mt-1">
            मेरे डिजिटल कार्यक्रम पास (My QR Passes)
          </h1>
          <p className="text-xs text-orange-100 mt-0.5">
            छात्र: <strong>{currentUser.fullName}</strong> ({currentUser.rollNumber})
          </p>
        </div>

        <div className="p-3 bg-white/10 backdrop-blur-md rounded-2xl border border-white/20 text-center">
          <span className="text-xl font-black text-amber-300 block">{passes.length}</span>
          <span className="text-[10px] uppercase tracking-wider text-white">कुल पास</span>
        </div>
      </div>

      {/* Active Passes Section */}
      <div className="space-y-4">
        <h2 className="text-xl font-bold flex items-center gap-2">
          <Ticket className="w-5 h-5 text-orange-500" />
          <span>आगामी एवं सक्रिय पास (Upcoming & Active Passes)</span>
        </h2>
        {activePasses.length === 0 ? (
          <div className="p-6 bg-slate-50 dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 text-center text-slate-500">
            कोई सक्रिय आगामी पास नहीं है।
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {activePasses.map((pass) => (
              <PassCard 
                key={pass.id} 
                pass={pass} 
                onContinueRegistration={onContinueRegistration}
              />
            ))}
          </div>
        )}
      </div>

      {/* Completed Events, Feedback & Certificate Center */}
      <div className="space-y-4 pt-4">
        <h2 className="text-xl font-bold flex items-center gap-2">
          <Award className="w-5 h-5 text-orange-500" />
          <span>समाप्त कार्यक्रम, प्रतिक्रिया एवं प्रमाण पत्र (Completed Events Center)</span>
        </h2>
        {completedPasses.length === 0 ? (
          <div className="p-6 bg-slate-50 dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 text-center text-slate-500">
            अभी तक कोई कार्यक्रम समाप्त नहीं हुआ है या आपने किसी में भागीदारी नहीं की है।
          </div>
        ) : (
          <div className="space-y-4">
            {completedPasses.map((pass) => {
              const event = events.find(e => e.id === pass.eventId);
              const cert = getCertificateForPass(pass);
              const feedbackDone = hasFeedback(pass.eventId);

              return (
                <Card key={pass.id} className="border border-slate-200 dark:border-slate-800 shadow-sm hover:shadow-md transition-all rounded-2xl overflow-hidden">
                  <CardContent className="p-5 flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
                    <div className="space-y-1">
                      <div className="flex items-center gap-2">
                        <Badge variant="slate">सत्र: {event?.session || '2025–26'}</Badge>
                        <Badge variant="success">पूर्ण (Completed)</Badge>
                      </div>
                      <h3 className="text-lg font-bold text-slate-900 dark:text-white">
                        {pass.eventTitle}
                      </h3>
                      <p className="text-xs text-slate-500">
                        भागीदार: <strong>{pass.studentName}</strong> | पंजीकरण सं: #{pass.registrationNumber}
                      </p>
                    </div>

                    <div className="flex flex-wrap gap-2.5 w-full md:w-auto">
                      {/* Feedback Button */}
                      {feedbackDone ? (
                        <div className="inline-flex items-center gap-1 text-xs font-bold text-emerald-600 bg-emerald-500/10 px-3 py-2 rounded-xl">
                          <CheckCircle2 className="w-4 h-4" /> प्रतिक्रिया सबमिट की गई
                        </div>
                      ) : (
                        event && (
                          <Button
                            variant="slate"
                            size="sm"
                            onClick={() => openFeedbackModal(event)}
                            leftIcon={<MessageSquare className="w-4 h-4" />}
                          >
                            प्रतिक्रिया दें (Feedback)
                          </Button>
                        )
                      )}

                      {/* Certificate Download Button */}
                      {cert ? (
                        <div className="relative">
                          {/* Hidden canvas to render QR Code for embedding in PDF */}
                          <div className="hidden">
                            <QRCodeCanvas
                              id={`qr-cert-canvas-${cert.id}`}
                              value={`https://ais-dev-eykrgan3ubblqegeco67qz-959943803209.asia-east1.run.app/verify-certificate?id=${cert.id}`}
                              size={128}
                              level="H"
                            />
                          </div>
                          
                          <Button
                            variant="saffron"
                            size="sm"
                            onClick={() => downloadCertificatePDF(cert)}
                            leftIcon={<Award className="w-4 h-4 text-amber-200" />}
                          >
                            प्रमाण पत्र (Download Certificate)
                          </Button>
                        </div>
                      ) : (
                        <div className="inline-flex items-center gap-1.5 text-xs text-slate-400 bg-slate-100 dark:bg-slate-800 px-3 py-2 rounded-xl border border-slate-200/40 dark:border-slate-700/40">
                          <Info className="w-3.5 h-3.5" /> प्रमाण पत्र विचाराधीन है (Pending release)
                        </div>
                      )}
                    </div>
                  </CardContent>
                </Card>
              );
            })}
          </div>
        )}
      </div>

      {/* Star / Emoji Rating Feedback Dialog Modal */}
      {selectedEventForFeedback && (
        <Modal
          isOpen={isFeedbackOpen}
          onClose={() => setIsFeedbackOpen(false)}
          title={`${selectedEventForFeedback.title} - कार्यक्रम प्रतिक्रिया प्रपत्र (Event Feedback Form)`}
          maxWidth="2xl"
        >
          <div className="space-y-6">
            <p className="text-xs text-slate-500 dark:text-slate-400">
              अरुणोदय आपके साहित्यिक अनुभवों को बेहतर बनाने के लिए आपकी मूल्यवान प्रतिक्रिया की प्रतीक्षा करता है।
            </p>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 bg-slate-50 dark:bg-slate-900/50 p-5 rounded-2xl border border-slate-200/60 dark:border-slate-800">
              {/* Star Rating */}
              <div className="space-y-2">
                <label className="text-xs font-bold text-slate-700 dark:text-slate-300 block">
                  1. समग्र अनुभव (Overall Experience) *
                </label>
                <div className="flex gap-1.5">
                  {[1, 2, 3, 4, 5].map((star) => (
                    <button
                      key={star}
                      onClick={() => setStarRating(star)}
                      className="p-1 hover:scale-110 transition-transform cursor-pointer"
                    >
                      <Star
                        className={`w-7 h-7 ${
                          star <= starRating ? 'fill-amber-500 text-amber-500' : 'text-slate-300'
                        }`}
                      />
                    </button>
                  ))}
                </div>
              </div>

              {/* Emoji Rating */}
              <div className="space-y-2">
                <label className="text-xs font-bold text-slate-700 dark:text-slate-300 block">
                  2. आपका मूड (How do you feel?) *
                </label>
                <div className="flex gap-2">
                  {[
                    { val: '😀', label: 'उत्कृष्ट' },
                    { val: '🙂', label: 'अच्छा' },
                    { val: '😐', label: 'सामान्य' },
                    { val: '🙁', label: 'असंतोषजनक' }
                  ].map((emoji) => (
                    <button
                      key={emoji.val}
                      onClick={() => setEmojiRating(emoji.val)}
                      className={`px-3 py-1.5 rounded-xl text-lg font-semibold flex items-center gap-1 cursor-pointer border ${
                        emojiRating === emoji.val
                          ? 'bg-orange-500/10 border-orange-500 text-orange-600 scale-105'
                          : 'border-slate-200 dark:border-slate-700 text-slate-600 hover:bg-slate-100 dark:hover:bg-slate-800'
                      }`}
                    >
                      <span>{emoji.val}</span>
                      <span className="text-[10px]">{emoji.label}</span>
                    </button>
                  ))}
                </div>
              </div>
            </div>

            {/* Structured Criteria Scores */}
            <div className="space-y-4">
              <h4 className="text-xs font-bold text-orange-600 dark:text-orange-400 uppercase tracking-widest">
                विवरण रेटिंग (Detailed Performance Metrics):
              </h4>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {/* Event Management */}
                <div className="space-y-1.5">
                  <div className="flex justify-between text-xs font-bold">
                    <span>कार्यक्रम प्रबंधन (Event Management)</span>
                    <span className="text-orange-600">{eventManagement}/5</span>
                  </div>
                  <input
                    type="range"
                    min="1"
                    max="5"
                    value={eventManagement}
                    onChange={(e) => setEventManagement(Number(e.target.value))}
                    className="w-full accent-orange-500 cursor-pointer"
                  />
                </div>

                {/* Content Quality */}
                <div className="space-y-1.5">
                  <div className="flex justify-between text-xs font-bold">
                    <span>सामग्री की गुणवत्ता (Content Quality)</span>
                    <span className="text-orange-600">{contentQuality}/5</span>
                  </div>
                  <input
                    type="range"
                    min="1"
                    max="5"
                    value={contentQuality}
                    onChange={(e) => setContentQuality(Number(e.target.value))}
                    className="w-full accent-orange-500 cursor-pointer"
                  />
                </div>

                {/* Venue */}
                <div className="space-y-1.5">
                  <div className="flex justify-between text-xs font-bold">
                    <span>स्थान व बुनियादी ढांचा (Venue/Infrastructure)</span>
                    <span className="text-orange-600">{venueRating}/5</span>
                  </div>
                  <input
                    type="range"
                    min="1"
                    max="5"
                    value={venueRating}
                    onChange={(e) => setVenueRating(Number(e.target.value))}
                    className="w-full accent-orange-500 cursor-pointer"
                  />
                </div>

                {/* Coordination */}
                <div className="space-y-1.5">
                  <div className="flex justify-between text-xs font-bold">
                    <span>समन्वय व मार्गदर्शन (Coordination)</span>
                    <span className="text-orange-600">{coordination}/5</span>
                  </div>
                  <input
                    type="range"
                    min="1"
                    max="5"
                    value={coordination}
                    onChange={(e) => setCoordination(Number(e.target.value))}
                    className="w-full accent-orange-500 cursor-pointer"
                  />
                </div>
              </div>
            </div>

            {/* Suggestions & Comments Textarea */}
            <div className="space-y-4">
              <div className="space-y-1.5">
                <label className="text-xs font-bold text-slate-700 dark:text-slate-300 block">
                  3. आपके बहुमूल्य सुझाव (Your Suggestions)
                </label>
                <Textarea
                  placeholder="हम कार्यक्रम को और बेहतर कैसे बना सकते थे? (How could we make it better?)"
                  value={suggestions}
                  onChange={(e) => setSuggestions(e.target.value)}
                  rows={2}
                />
              </div>

              <div className="space-y-1.5">
                <label className="text-xs font-bold text-slate-700 dark:text-slate-300 block">
                  4. सामान्य टिप्पणियाँ (General Comments)
                </label>
                <Textarea
                  placeholder="कुछ और जो आप अरुणोदय के साथ साझा करना चाहते हैं..."
                  value={comments}
                  onChange={(e) => setComments(e.target.value)}
                  rows={2}
                />
              </div>

              {/* Anonymous Checkbox */}
              <div className="flex items-center gap-2">
                <input
                  type="checkbox"
                  id="anonymous-feedback-checkbox"
                  checked={isAnonymous}
                  onChange={(e) => setIsAnonymous(e.target.checked)}
                  className="w-4 h-4 text-orange-500 border-slate-300 rounded focus:ring-orange-500"
                />
                <label htmlFor="anonymous-feedback-checkbox" className="text-xs font-semibold text-slate-600 dark:text-slate-400 cursor-pointer">
                  गुप्त प्रतिक्रिया सबमिट करें (Submit anonymously)
                </label>
              </div>
            </div>

            {/* Submit Actions */}
            <div className="flex justify-end gap-2.5 pt-4 border-t border-slate-100 dark:border-slate-800">
              <Button variant="slate" onClick={() => setIsFeedbackOpen(false)}>
                रद्द करें
              </Button>
              <Button
                variant="saffron"
                onClick={handleFeedbackSubmit}
                isLoading={submitting}
              >
                प्रतिक्रिया सबमिट करें (Submit)
              </Button>
            </div>
          </div>
        </Modal>
      )}

    </div>
  );
};
