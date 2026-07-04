import React, { useRef } from 'react';
import { QRCodeCanvas } from 'qrcode.react';
import { Download, CheckCircle2, ShieldCheck, Printer } from 'lucide-react';
import { EventRegistration } from '../types';
import { Badge } from './ui/Badge';
import { Button } from './ui/Button';
import { jsPDF } from 'jspdf';

export interface PassCardProps {
  pass: EventRegistration;
  onPrint?: () => void;
  onContinueRegistration?: (registration: EventRegistration) => void;
}

export const PassCard: React.FC<PassCardProps> = ({ pass, onContinueRegistration }) => {
  const qrContainerRef = useRef<HTMLDivElement>(null);

  if (pass.status === 'draft') {
    return (
      <div className="w-full max-w-md mx-auto bg-amber-500/5 dark:bg-slate-900 border-2 border-dashed border-amber-500/50 rounded-3xl overflow-hidden shadow-lg hover:scale-[1.01] transition-transform my-4 flex flex-col justify-between">
        <div>
          {/* Header Banner */}
          <div className="bg-gradient-to-r from-amber-500 to-orange-600 text-white p-6 relative overflow-hidden">
            <span className="text-xs font-bold tracking-widest uppercase bg-black/20 px-2.5 py-1 rounded-full text-amber-200 border border-white/10">
              अपूर्ण पंजीकरण (Draft Registration)
            </span>
            <h3 className="text-lg font-extrabold mt-2 tracking-tight leading-snug">
              {pass.eventTitle}
            </h3>
            <span className="text-xs font-mono text-amber-100 block mt-1">
              ड्राफ्ट सं: #{pass.registrationNumber}
            </span>
          </div>

          {/* Body */}
          <div className="p-6 space-y-4">
            <div className="bg-white dark:bg-slate-950 p-4 rounded-2xl border border-amber-500/20 space-y-3">
              <span className="text-xs font-bold text-amber-850 dark:text-amber-400 block">
                भागीदारी विवरण (Details Saved):
              </span>
              <div className="grid grid-cols-2 gap-2 text-xs font-semibold text-slate-600 dark:text-slate-400">
                <div>
                  <span className="text-[10px] text-slate-400 block">प्रकार:</span>
                  <span className="text-slate-800 dark:text-white capitalize font-bold">{pass.registrationType || 'Individual'}</span>
                </div>
                {pass.groupName && (
                  <div>
                    <span className="text-[10px] text-slate-400 block">समूह का नाम:</span>
                    <span className="text-slate-800 dark:text-white font-bold">{pass.groupName}</span>
                  </div>
                )}
                <div>
                  <span className="text-[10px] text-slate-400 block">लीडर/आवेदक:</span>
                  <span className="text-slate-800 dark:text-white font-bold">{pass.studentName}</span>
                </div>
                {pass.groupMembers && (
                  <div>
                    <span className="text-[10px] text-slate-400 block">सदस्य संख्या:</span>
                    <span className="text-slate-800 dark:text-white font-bold">{1 + pass.groupMembers.length} सदस्य</span>
                  </div>
                )}
              </div>
            </div>

            {pass.groupMembers && pass.groupMembers.length > 0 && (
              <div className="space-y-1">
                <span className="text-xs font-bold text-slate-500 block">समूह सदस्य की स्थिति (Members Status):</span>
                <div className="bg-slate-50 dark:bg-slate-950 p-3 rounded-xl space-y-1.5 border border-slate-100 dark:border-slate-800">
                  {pass.groupMembers.map((m, idx) => (
                    <div key={idx} className="flex justify-between items-center text-[11px] font-semibold">
                      <span className="text-slate-700 dark:text-slate-300 truncate max-w-[200px]">
                        {idx + 2}. {m.fullName || m.email}
                      </span>
                      <span className={`px-2 py-0.5 rounded-full text-[9px] font-black font-mono ${
                        m.status === 'Completed' ? 'bg-emerald-100 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-400' : 'bg-amber-100 text-amber-800 dark:bg-amber-950 dark:text-amber-400'
                      }`}>
                        {m.status}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            )}

            <div className="text-xs text-amber-700 dark:text-amber-400 font-semibold bg-amber-500/5 p-3 rounded-xl border border-amber-500/10">
              यह पंजीकरण अभी ड्राफ्ट है। कृपया डिजिटल प्रवेश पास (Entry Pass) और क्यूआर कोड जनरेट करने के लिए पंजीकरण पूर्ण करें।
            </div>
          </div>
        </div>

        {/* Footer Action */}
        <div className="px-6 py-4 bg-amber-500/5 dark:bg-slate-950 border-t border-slate-100 dark:border-slate-800 flex justify-end">
          {onContinueRegistration && (
            <Button 
              variant="saffron" 
              size="sm" 
              className="w-full font-bold text-sm"
              onClick={() => onContinueRegistration(pass)}
            >
              पंजीकरण जारी रखें (Continue Registration)
            </Button>
          )}
        </div>
      </div>
    );
  }

  const handlePrint = () => {
    window.print();
  };

  const handleDownloadPdf = () => {
    try {
      const doc = new jsPDF({
        orientation: 'portrait',
        unit: 'mm',
        format: 'a5' // A5 is standard for a clean physical event pass
      });

      // Background color
      doc.setFillColor(255, 255, 255);
      doc.rect(0, 0, 148, 210, 'F');

      // Top Saffron Header Box
      doc.setFillColor(217, 119, 6); // Saffron Amber
      doc.rect(0, 0, 148, 42, 'F');

      // Header Typography
      doc.setTextColor(255, 255, 255);
      doc.setFont('Helvetica', 'bold');
      doc.setFontSize(14);
      doc.text("ARUNODAY - HINDI SAHITYA SABHA", 10, 15);
      
      doc.setFont('Helvetica', 'normal');
      doc.setFontSize(9);
      doc.text("Zakir Husain Delhi College (University of Delhi)", 10, 22);
      
      doc.setFont('Helvetica', 'bold');
      doc.setFontSize(8);
      doc.text("OFFICIAL ENTRY PASS / PRAVESH PATRA", 10, 32);

      // Event Details
      doc.setTextColor(15, 23, 42); // slate-900
      doc.setFont('Helvetica', 'bold');
      doc.setFontSize(11);
      doc.text("EVENT DETAILS", 10, 52);
      
      doc.setFont('Helvetica', 'normal');
      doc.setFontSize(9);
      doc.text(`Event Name: ${pass.eventTitle}`, 10, 60);
      doc.text(`Registration No: ${pass.registrationNumber}`, 10, 66);
      doc.text(`Pass Status: ${
        pass.status === 'present' ? 'PRESENT / VERIFIED' : 
        pass.status === 'pending' ? 'PENDING APPROVAL' : 'APPROVED & ACTIVE'
      }`, 10, 72);

      // Student Profile
      doc.setFont('Helvetica', 'bold');
      doc.setFontSize(11);
      doc.text("STUDENT PROFILE", 10, 85);

      doc.setFont('Helvetica', 'normal');
      doc.setFontSize(9);
      doc.text(`Name: ${pass.studentName}`, 10, 93);
      doc.text(`Roll Number: ${pass.rollNumber}`, 10, 99);
      doc.text(`Course: ${pass.course}`, 10, 105);
      doc.text(`Year: ${pass.year}`, 10, 111);

      // Security Checklist
      doc.setFont('Helvetica', 'bold');
      doc.setFontSize(11);
      doc.text("SECURITY CHECK & SIGNATURES", 10, 125);
      
      doc.setFont('Helvetica', 'normal');
      doc.setFontSize(8);
      doc.text(`Security Token: ${pass.qrToken}`, 10, 133);
      doc.text(`Issued On: ${new Date(pass.createdAt).toLocaleDateString('en-IN')}`, 10, 139);
      doc.text("This pass is valid for ONE student entry only.", 10, 145);

      // Embed QR Code from Canvas if present
      if (qrContainerRef.current) {
        const qrCanvas = qrContainerRef.current.querySelector('canvas');
        if (qrCanvas) {
          const qrDataUrl = qrCanvas.toDataURL('image/png');
          doc.addImage(qrDataUrl, 'PNG', 95, 125, 42, 42);
        }
      }

      // Elegant outer border
      doc.setDrawColor(217, 119, 6); // amber border
      doc.setLineWidth(1.2);
      doc.rect(4, 4, 140, 202, 'D');

      doc.save(`Arunoday_Pass_${pass.registrationNumber}.pdf`);
    } catch (e) {
      console.error("PDF generation failed:", e);
      window.print();
    }
  };

  return (
    <div className="w-full max-w-md mx-auto bg-white dark:bg-slate-900 border-2 border-orange-500/40 rounded-3xl overflow-hidden shadow-xl shadow-orange-500/10 transition-transform hover:scale-[1.01] my-4 print:shadow-none print:border-slate-800 print:m-0">
      {/* Saffron Header Banner */}
      <div className="bg-gradient-to-r from-amber-600 via-orange-600 to-red-600 text-white p-6 relative overflow-hidden">
        <div className="absolute -right-6 -top-6 w-28 h-28 bg-white/10 rounded-full blur-xl pointer-events-none" />
        <div className="flex justify-between items-start z-10 relative">
          <div>
            <span className="text-xs font-bold tracking-widest uppercase bg-black/20 px-2.5 py-1 rounded-full text-amber-200 border border-white/10">
              आधिकारिक प्रवेश पत्र (Official Pass)
            </span>
            <h3 className="text-xl font-extrabold mt-2 tracking-tight leading-snug">
              अरुणोदय हिंदी साहित्य सभा
            </h3>
            <p className="text-xs text-orange-100 font-medium mt-0.5">
              Zakir Husain Delhi College (University of Delhi)
            </p>
          </div>
          <div className="w-12 h-12 rounded-2xl bg-white/15 backdrop-blur-md flex items-center justify-center border border-white/20 text-2xl font-black shrink-0">
            अ
          </div>
        </div>
      </div>

      {/* Pass Body */}
      <div className="p-6 space-y-6">
        {/* Event Details */}
        <div className="border-b border-slate-100 dark:border-slate-800 pb-4">
          <span className="text-xs font-semibold text-orange-600 dark:text-orange-400 uppercase tracking-wider">
            कार्यक्रम (Event)
          </span>
          <h4 className="text-lg font-bold text-slate-900 dark:text-white mt-1">
            {pass.eventTitle}
          </h4>
          <div className="flex items-center gap-2 mt-2">
            <Badge 
              variant={
                pass.status === 'present' ? 'success' : 
                pass.status === 'cancelled' ? 'danger' : 
                pass.status === 'pending' ? 'saffron' : 'success'
              }
            >
              {
                pass.status === 'present' ? 'उपस्थित (Verified & Present)' : 
                pass.status === 'cancelled' ? 'रद्द (Cancelled)' : 
                pass.status === 'pending' ? 'प्रतीक्षारत (Pending Approval)' : 'पंजीकृत (Valid Entry Pass)'
              }
            </Badge>
            <span className="text-xs font-mono text-slate-400">
              #{pass.registrationNumber}
            </span>
          </div>
        </div>

        {/* Student Profile Grid */}
        <div className="grid grid-cols-2 gap-4 bg-slate-50 dark:bg-slate-800/50 p-4 rounded-2xl border border-slate-200/60 dark:border-slate-700/60">
          <div>
            <span className="text-[11px] font-medium text-slate-500 dark:text-slate-400 block">
              छात्र का नाम (Student Name)
            </span>
            <span className="text-sm font-bold text-slate-900 dark:text-white mt-0.5 block truncate">
              {pass.studentName}
            </span>
          </div>
          <div>
            <span className="text-[11px] font-medium text-slate-500 dark:text-slate-400 block">
              अनुक्रमांक (Roll Number)
            </span>
            <span className="text-sm font-mono font-bold text-slate-900 dark:text-white mt-0.5 block">
              {pass.rollNumber}
            </span>
          </div>
          <div>
            <span className="text-[11px] font-medium text-slate-500 dark:text-slate-400 block">
              पाठ्यक्रम (Course)
            </span>
            <span className="text-xs font-semibold text-slate-800 dark:text-slate-200 mt-0.5 block truncate">
              {pass.course}
            </span>
          </div>
          <div>
            <span className="text-[11px] font-medium text-slate-500 dark:text-slate-400 block">
              वर्ष (Year)
            </span>
            <span className="text-xs font-semibold text-slate-800 dark:text-slate-200 mt-0.5 block">
              {pass.year}
            </span>
          </div>
        </div>

        {/* QR Code Verification Section */}
        <div ref={qrContainerRef} className="flex flex-col items-center justify-center p-5 bg-gradient-to-b from-white to-orange-50/40 dark:from-slate-900 dark:to-slate-800/80 rounded-2xl border-2 border-dashed border-orange-300 dark:border-orange-800">
          <div className="p-3 bg-white rounded-2xl shadow-md border border-slate-100 dark:border-slate-800">
            <QRCodeCanvas 
              value={pass.qrToken} 
              size={156}
              level="H"
              includeMargin={false}
              fgColor="#0f172a"
            />
          </div>
          <div className="mt-3 text-center">
            <span className="text-[10px] font-mono tracking-widest text-slate-400 block uppercase">
              सुरक्षा टोकन (Security Token)
            </span>
            <span className="text-xs font-mono font-bold text-slate-700 dark:text-slate-300 select-all block mt-0.5">
              {pass.qrToken}
            </span>
          </div>
          
          {/* Simulated Barcode graphic */}
          <div className="w-full mt-4 pt-3 border-t border-slate-200/60 dark:border-slate-700 flex flex-col items-center">
            <div className="flex h-8 w-56 items-stretch justify-center gap-0.5 opacity-80 overflow-hidden">
              {Array.from({ length: 44 }).map((_, i) => (
                <div 
                   key={i} 
                  className="bg-slate-900 dark:bg-slate-100 h-full"
                  style={{ width: `${(i % 3 === 0 ? 3 : i % 5 === 0 ? 4 : 1)}px` }}
                />
              ))}
            </div>
            <span className="text-[9px] font-mono tracking-[0.3em] text-slate-400 mt-1 uppercase">
              PASS-ID-{pass.id.toUpperCase()}
            </span>
          </div>
        </div>

        {/* Timestamp & Security Note */}
        <div className="flex items-center justify-between text-[11px] text-slate-500 dark:text-slate-400">
          <span className="flex items-center gap-1 text-emerald-600 dark:text-emerald-400 font-medium">
            <ShieldCheck className="w-3.5 h-3.5" /> एक प्रवेश नियम (Single Entry)
          </span>
          <span>जारी: {new Date(pass.createdAt).toLocaleDateString('en-IN')}</span>
        </div>
      </div>

      {/* Footer Print & Download PDF Buttons */}
      <div className="px-6 py-4 bg-slate-50 dark:bg-slate-900/90 border-t border-slate-100 dark:border-slate-800 flex justify-end gap-2.5 print:hidden">
        <Button 
          variant="slate" 
          size="sm" 
          onClick={handlePrint} 
          leftIcon={<Printer className="w-4 h-4" />}
        >
          प्रिंट करें
        </Button>
        <Button 
          variant="saffron" 
          size="sm" 
          onClick={handleDownloadPdf} 
          leftIcon={<Download className="w-4 h-4" />}
        >
          पीडीएफ डाउनलोड (PDF)
        </Button>
      </div>
    </div>
  );
};
