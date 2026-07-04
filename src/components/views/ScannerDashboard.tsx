import React, { useState, useEffect, useRef } from 'react';
import { 
  QrCode, CheckCircle2, AlertTriangle, XCircle, RefreshCw, 
  UserCheck, Search, ShieldCheck, Camera, CameraOff, Sparkles, Languages
} from 'lucide-react';
import { EventRegistration, UserProfile } from '../../types';
import { Button } from '../ui/Button';
import { Card, CardContent } from '../ui/Card';
import { Badge } from '../ui/Badge';
import { Input } from '../ui/Input';
import { useLanguage } from '../../lib/LanguageProvider';
import { Html5Qrcode } from 'html5-qrcode';
import { ShimmerBlock } from '../ui/States';

export interface ScannerDashboardProps {
  currentUser: UserProfile;
  onVerifyToken: (token: string) => void;
  onCheckIn?: (token: string) => void;
  scanResult: { success?: boolean; message?: string; pass?: EventRegistration } | null;
  isScanning: boolean;
  allPasses: EventRegistration[];
  onResetScanResult?: () => void;
}

export const ScannerDashboard: React.FC<ScannerDashboardProps> = ({
  currentUser,
  onVerifyToken,
  onCheckIn,
  scanResult,
  isScanning,
  allPasses,
  onResetScanResult
}) => {
  const { language, t } = useLanguage();
  const [tokenInput, setTokenInput] = useState('');
  const [activeMode, setActiveMode] = useState<'camera' | 'manual'>('camera');
  
  // Camera state
  const [cameraActive, setCameraActive] = useState(false);
  const [cameraError, setCameraError] = useState<string | null>(null);
  const qrCodeRef = useRef<Html5Qrcode | null>(null);

  // Clean up scanner on unmount
  useEffect(() => {
    return () => {
      if (qrCodeRef.current && qrCodeRef.current.isScanning) {
        qrCodeRef.current.stop().catch(err => console.error("Unmount camera stop failed:", err));
      }
    };
  }, []);

  // Handle camera start/stop
  useEffect(() => {
    if (!cameraActive) {
      if (qrCodeRef.current) {
        if (qrCodeRef.current.isScanning) {
          qrCodeRef.current.stop().then(() => {
            qrCodeRef.current = null;
          }).catch(err => {
            console.error("Error stopping scanning on camera active toggle:", err);
            qrCodeRef.current = null;
          });
        } else {
          qrCodeRef.current = null;
        }
      }
      return;
    }

    // Delay initialization slightly to ensure DOM element id="qr-reader" is fully rendered
    const timer = setTimeout(() => {
      const readerElement = document.getElementById("qr-reader");
      if (!readerElement) {
        console.error("Target div #qr-reader not found in DOM");
        return;
      }

      const html5QrCode = new Html5Qrcode("qr-reader");
      qrCodeRef.current = html5QrCode;

      const qrCodeSuccessCallback = (decodedText: string) => {
        onVerifyToken(decodedText);
        setCameraActive(false);
        if (html5QrCode.isScanning) {
          html5QrCode.stop().catch(err => console.error("Error stopping camera scan after success:", err));
        }
      };

      const qrCodeErrorCallback = () => {
        // Quietly ignore frame level failures
      };

      html5QrCode.start(
        { facingMode: "environment" },
        { 
          fps: 15, 
          qrbox: (width, height) => {
            const size = Math.min(width, height) * 0.72;
            return { width: size, height: size };
          }
        },
        qrCodeSuccessCallback,
        qrCodeErrorCallback
      )
      .then(() => {
        setCameraError(null);
      })
      .catch((err) => {
        console.error("Camera start failed:", err);
        setCameraActive(false);
        setCameraError(
          language === 'hi'
            ? "कैमरा खोलने में असमर्थ। कृपया कैमरा अनुमति की जांच करें और आश्वस्त करें कि अन्य ऐप इसका उपयोग नहीं कर रहे हैं।"
            : "Could not open camera stream. Please check camera permissions or confirm no other application is using it."
        );
      });
    }, 150);

    return () => {
      clearTimeout(timer);
    };
  }, [cameraActive, language]);

  const handleManualSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (tokenInput.trim()) {
      onVerifyToken(tokenInput.trim());
    }
  };

  const handleQuickFill = (pass: EventRegistration) => {
    setTokenInput(pass.qrToken);
    onVerifyToken(pass.qrToken);
  };

  const handleScanNext = () => {
    setTokenInput('');
    if (onResetScanResult) {
      onResetScanResult();
    }
    // Automatically reactive scan for faster attendance flow!
    if (activeMode === 'camera') {
      setCameraActive(true);
    }
  };

  return (
    <div className="max-w-4xl mx-auto space-y-10">
      {/* Dynamic Keyframe Injection for Scan Line */}
      <style>{`
        @keyframes laser-slide {
          0% { top: 8%; opacity: 0.3; }
          50% { top: 92%; opacity: 1; }
          100% { top: 8%; opacity: 0.3; }
        }
        .laser-line {
          animation: laser-slide 2.8s infinite ease-in-out;
        }
      `}</style>
      
      {/* Coordinator Header Banner */}
      <div className="bg-gradient-to-r from-emerald-800 via-teal-800 to-slate-900 rounded-3xl p-8 text-white shadow-xl flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
        <div className="space-y-2">
          <Badge variant="success" className="bg-emerald-500/30 text-emerald-200 border-emerald-400/30">
            <ShieldCheck className="w-3.5 h-3.5 mr-1" /> {language === 'hi' ? 'समन्वयक सत्यापन पोर्टल (Verification Console)' : 'Coordinator Verification Console'}
          </Badge>
          <h1 className="text-3xl font-black tracking-tight">
            {language === 'hi' ? 'प्रवेश एवं उपस्थिति सत्यापन (QR Scanner)' : 'Admission & Attendance Verification'}
          </h1>
          <p className="text-xs text-emerald-100 font-medium">
            {language === 'hi' ? (
              <>समन्वयक: <strong className="text-amber-300">{currentUser.fullName}</strong> • एक-पास-एक-प्रवेश नियम (One Pass One Entry Rule Active)</>
            ) : (
              <>Coordinator: <strong className="text-amber-300">{currentUser.fullName}</strong> • Strict Single Entry Verification Active</>
            )}
          </p>
        </div>

        <div className="p-4 bg-white/10 backdrop-blur-md rounded-2xl border border-white/15 text-center shrink-0">
          <span className="text-2xl font-black block text-emerald-300">
            {allPasses.filter(p => p.status === 'present').length}
          </span>
          <span className="text-[10px] uppercase tracking-wider text-emerald-100 font-bold">
            {language === 'hi' ? 'कुल उपस्थित (Verified Present)' : 'Total Verified Present'}
          </span>
        </div>
      </div>

      {/* Mode Selection Tabs */}
      <div className="flex border-b border-slate-200 dark:border-slate-800 gap-1">
        <button
          onClick={() => {
            setActiveMode('camera');
            setCameraActive(false); // reset state
            if (onResetScanResult) onResetScanResult();
          }}
          className={`flex items-center gap-2 px-6 py-3 text-sm font-black border-b-2 transition-all cursor-pointer ${
            activeMode === 'camera'
              ? 'border-emerald-500 text-emerald-600 dark:text-emerald-400 font-black'
              : 'border-transparent text-slate-500 hover:text-slate-700'
          }`}
        >
          <Camera className="w-4 h-4" />
          <span>{language === 'hi' ? 'कैमरा स्कैनर (Camera Scan)' : 'Camera QR Scanner'}</span>
        </button>
        <button
          onClick={() => {
            setActiveMode('manual');
            setCameraActive(false);
            if (onResetScanResult) onResetScanResult();
          }}
          className={`flex items-center gap-2 px-6 py-3 text-sm font-black border-b-2 transition-all cursor-pointer ${
            activeMode === 'manual'
              ? 'border-emerald-500 text-emerald-600 dark:text-emerald-400 font-black'
              : 'border-transparent text-slate-500 hover:text-slate-700'
          }`}
        >
          <Search className="w-4 h-4" />
          <span>{language === 'hi' ? 'मैन्युअल प्रविष्टि (Manual Input)' : 'Manual Input Token'}</span>
        </button>
      </div>

      {/* Main Verification Card */}
      <Card className="border-2 border-emerald-500/30 shadow-lg overflow-hidden">
        <CardContent className="p-8 space-y-6">
          
          {/* CAMERA QR SCANNER MODE */}
          {activeMode === 'camera' && !scanResult && !isScanning && (
            <div className="space-y-6 text-center">
              <div className="max-w-md mx-auto space-y-2">
                <h3 className="text-xl font-extrabold text-slate-900 dark:text-white">
                  {language === 'hi' ? 'स्मार्टफोन कैमरा से QR कोड स्कैन करें' : 'Scan Student Entry Pass QR Code'}
                </h3>
                <p className="text-xs text-slate-500">
                  {language === 'hi' 
                    ? 'छात्र के डिजिटल पास पर स्थित QR कोड को कैमरे के सामने लाएं ताकि वह स्वतः सत्यापित हो सके।' 
                    : 'Bring the QR code printed on the student pass in front of your camera to verify entry instantly.'}
                </p>
              </div>

              {/* Error state */}
              {cameraError && (
                <div className="max-w-md mx-auto p-4 bg-red-50 dark:bg-red-950/40 text-red-700 dark:text-red-400 rounded-2xl border border-red-200 dark:border-red-900/60 flex items-start gap-3 text-left text-xs">
                  <AlertTriangle className="w-5 h-5 shrink-0 text-red-500" />
                  <div className="space-y-1">
                    <p className="font-extrabold">{language === 'hi' ? 'कैमरा त्रुटि' : 'Camera Access Error'}</p>
                    <p>{cameraError}</p>
                  </div>
                </div>
              )}

              {/* Scanning stream box */}
              <div className="relative w-full max-w-xs sm:max-w-sm aspect-square mx-auto rounded-3xl overflow-hidden bg-slate-900 border-4 border-slate-800 dark:border-slate-700 shadow-inner flex flex-col items-center justify-center">
                
                {cameraActive ? (
                  <>
                    {/* Native qr-reader container */}
                    <div id="qr-reader" className="w-full h-full object-cover"></div>

                    {/* Aesthetic overlay scanner guides */}
                    <div className="absolute inset-0 pointer-events-none flex flex-col justify-between p-12">
                      <div className="flex justify-between">
                        <div className="w-6 h-6 border-t-4 border-l-4 border-emerald-400 rounded-tl-lg"></div>
                        <div className="w-6 h-6 border-t-4 border-r-4 border-emerald-400 rounded-tr-lg"></div>
                      </div>
                      <div className="flex justify-between">
                        <div className="w-6 h-6 border-b-4 border-l-4 border-emerald-400 rounded-bl-lg"></div>
                        <div className="w-6 h-6 border-b-4 border-r-4 border-emerald-400 rounded-br-lg"></div>
                      </div>
                    </div>

                    {/* Animated horizontal scanner laser */}
                    <div className="absolute left-[10%] right-[10%] h-0.5 bg-gradient-to-r from-transparent via-emerald-400 to-transparent shadow-[0_0_8px_rgba(52,211,153,0.8)] laser-line pointer-events-none"></div>

                    {/* Scan indicator badge */}
                    <div className="absolute bottom-4 left-1/2 -translate-x-1/2 bg-black/75 px-3 py-1 rounded-full text-[10px] font-bold text-emerald-300 border border-emerald-500/20 flex items-center gap-1.5 animate-pulse uppercase tracking-wider">
                      <span className="w-2 h-2 rounded-full bg-emerald-500"></span>
                      {language === 'hi' ? 'कैमरा सक्रिय' : 'Camera Active'}
                    </div>
                  </>
                ) : (
                  <div className="space-y-4 p-8 text-center text-slate-400">
                    <div className="w-16 h-16 rounded-full bg-slate-800/80 text-slate-500 flex items-center justify-center mx-auto border border-slate-700/50">
                      <CameraOff className="w-8 h-8" />
                    </div>
                    <p className="text-xs font-bold text-slate-400">
                      {language === 'hi' ? 'कैमरा स्कैनर बंद है।' : 'Camera scanning is currently inactive.'}
                    </p>
                    <Button
                      id="start-camera-button"
                      type="button"
                      variant="saffron"
                      size="sm"
                      onClick={() => setCameraActive(true)}
                      leftIcon={<Camera className="w-4 h-4" />}
                      className="bg-emerald-600 hover:bg-emerald-700 shadow-md shadow-emerald-600/20"
                    >
                      {language === 'hi' ? 'कैमरा चालू करें' : 'Start Camera Scanner'}
                    </Button>
                  </div>
                )}
              </div>

              {/* Camera Security Sandbox notice */}
              <div className="max-w-md mx-auto p-3 bg-amber-50 dark:bg-amber-950/30 border border-amber-200 dark:border-amber-900/40 rounded-2xl text-left text-xs text-amber-800 dark:text-amber-300 space-y-1">
                <p className="font-extrabold flex items-center gap-1.5 text-amber-800 dark:text-amber-200">
                  <Sparkles className="w-4 h-4 text-amber-600 dark:text-amber-400 shrink-0" />
                  <span>{language === 'hi' ? 'कैमरा उपयोग टिप (Iframe / Sandbox Note)' : 'Camera Access Tip'}</span>
                </p>
                <p className="leading-relaxed">
                  {language === 'hi' 
                    ? "सुरक्षा नियमों (iframe sandbox) के कारण, यदि कैमरा प्रारंभ नहीं होता है, तो कृपया शीर्ष दाएं कोने में 'Open in New Tab' बटन पर क्लिक करके ऐप को नए टैब में खोलें।" 
                    : "Due to browser security policies inside iframes, if the camera fails to start, please click the 'Open in New Tab' icon in the top right to grant camera permissions safely."}
                </p>
              </div>

              {cameraActive && (
                <div className="flex justify-center">
                  <Button
                    id="stop-camera-button"
                    type="button"
                    variant="outline"
                    size="sm"
                    onClick={() => setCameraActive(false)}
                    leftIcon={<CameraOff className="w-4 h-4" />}
                    className="border-slate-300 dark:border-slate-700 hover:bg-slate-100 text-slate-700 dark:text-slate-300"
                  >
                    {language === 'hi' ? 'कैमरा बंद करें' : 'Stop Camera'}
                  </Button>
                </div>
              )}
            </div>
          )}

          {/* MANUAL TOKEN INPUT MODE */}
          {activeMode === 'manual' && !scanResult && !isScanning && (
            <div className="space-y-6">
              <div className="text-center space-y-2">
                <div className="w-14 h-14 rounded-2xl bg-emerald-100 dark:bg-emerald-950 text-emerald-600 dark:text-emerald-400 flex items-center justify-center mx-auto shadow-sm">
                  <QrCode className="w-7 h-7" />
                </div>
                <h3 className="text-xl font-extrabold text-slate-900 dark:text-white">
                  {language === 'hi' ? 'मैन्युअल प्रवेश कोड दर्ज करें' : 'Verify Entry Manually'}
                </h3>
                <p className="text-xs text-slate-500 max-w-md mx-auto">
                  {language === 'hi' 
                    ? 'आप बारकोड स्कैनर से सीधे स्कैन कर सकते हैं या प्रवेश पत्र पर लिखा सुरक्षा टोकन (e.g. ZH-QR-...) टाइप करें।' 
                    : 'Type the safety token (e.g. ZH-QR-...) listed on the student pass manually below to verify.'}
                </p>
              </div>

              <form onSubmit={handleManualSubmit} className="flex flex-col sm:flex-row gap-3 max-w-xl mx-auto">
                <Input
                  type="text"
                  placeholder={language === 'hi' ? "सुरक्षा टोकन दर्ज करें (e.g. ZH-QR-)..." : "Enter safety token (e.g. ZH-QR-)..."}
                  value={tokenInput}
                  onChange={(e) => setTokenInput(e.target.value)}
                  className="grow text-mono font-bold"
                  leftIcon={<Search className="w-4 h-4" />}
                />
                <Button 
                  type="submit" 
                  variant="saffron" 
                  size="md" 
                  isLoading={isScanning}
                  className="bg-emerald-600 hover:bg-emerald-700 shadow-emerald-600/20 shrink-0 font-extrabold"
                >
                  {language === 'hi' ? 'सत्यापित करें' : 'Verify Entry'}
                </Button>
              </form>
            </div>
          )}

          {/* Verification Feedback Screen (Green Success or Red Warning) */}
          {isScanning && (
            <div className="p-8 sm:p-12 text-center bg-white dark:bg-slate-900 border border-slate-200/60 dark:border-slate-800/60 rounded-3xl space-y-6 flex flex-col items-center justify-center">
              {/* Circular skeleton matching verification circle */}
              <ShimmerBlock className="w-20 h-20 rounded-full" />
              {/* Text lines shimmer */}
              <div className="space-y-2.5 w-full max-w-xs flex flex-col items-center">
                <ShimmerBlock className="h-4 rounded-md w-3/4" />
                <ShimmerBlock className="h-3.5 rounded-md w-1/2" />
              </div>
              <p className="text-xs font-bold text-emerald-600 dark:text-emerald-400 animate-pulse uppercase tracking-wider">
                {language === 'hi' ? 'डेटाबेस से रिकॉर्ड की जाँच की जा रही है...' : 'Verifying record with central database...'}
              </p>
            </div>
          )}

          {!isScanning && scanResult && (
            <div className={`rounded-3xl p-8 sm:p-10 shadow-2xl transition-all animate-fadeIn ${
              scanResult.success || (scanResult.pass && scanResult.pass.status === 'present')
                ? 'bg-gradient-to-br from-emerald-600 to-teal-700 text-white shadow-emerald-500/30' 
                : 'bg-gradient-to-br from-red-600 to-rose-700 text-white shadow-red-500/30'
            }`}>
              <div className="flex flex-col md:flex-row items-center gap-8 text-center md:text-left">
                
                {/* Status Icon Graphic */}
                <div className="w-24 h-24 rounded-full bg-white/20 backdrop-blur-md flex items-center justify-center shrink-0 border-4 border-white/30 shadow-inner">
                  {scanResult.success && scanResult.pass?.status !== 'present' ? (
                    <CheckCircle2 className="w-14 h-14 text-white animate-bounce" />
                  ) : scanResult.message?.includes('पहले ही') || scanResult.message?.includes('already') || (scanResult.pass && scanResult.pass.status === 'present') ? (
                    <AlertTriangle className="w-14 h-14 text-amber-200" />
                  ) : (
                    <XCircle className="w-14 h-14 text-white" />
                  )}
                </div>

                {/* Response Message & Student Data */}
                <div className="space-y-5 grow w-full">
                  <div className="inline-block px-3 py-1 rounded-full bg-black/30 font-bold text-xs uppercase tracking-widest border border-white/20">
                    {scanResult.pass?.status === 'present'
                      ? (language === 'hi' ? 'ALREADY SCANNED • पूर्व में उपस्थित' : 'ALREADY SCANNED')
                      : scanResult.success 
                        ? (language === 'hi' ? 'PASS VALIDATED • वैध पास' : 'PASS VALIDATED') 
                        : (language === 'hi' ? 'VERIFICATION FAILED • सत्यापन विफल' : 'VERIFICATION FAILED')}
                  </div>

                  <h2 className="text-2xl sm:text-3xl font-black tracking-tight">
                    {scanResult.message}
                  </h2>

                  {scanResult.pass && (
                    <div className="space-y-4 pt-4 border-t border-white/20 text-left">
                      {scanResult.pass.registrationType === 'group' ? (
                        <div className="bg-black/30 p-5 rounded-2xl space-y-4 w-full">
                          <h3 className="text-xs uppercase font-extrabold tracking-widest text-emerald-200 border-b border-white/10 pb-2">
                            👥 {language === 'hi' ? 'समूह पंजीकरण विवरण (Group Registration Details)' : 'Group Registration Details'}
                          </h3>
                          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                            <div>
                              <span className="text-[10px] uppercase text-emerald-200 block font-bold">
                                {language === 'hi' ? 'समूह का नाम (Group Name):' : 'Group Name:'}
                              </span>
                              <span className="text-base font-black text-amber-300">{scanResult.pass.groupName}</span>
                            </div>
                            <div>
                              <span className="text-[10px] uppercase text-emerald-200 block font-bold">
                                {language === 'hi' ? 'समूह नेता (Team Leader):' : 'Team Leader Name:'}
                              </span>
                              <span className="text-sm font-extrabold">{scanResult.pass.studentName} ({scanResult.pass.rollNumber})</span>
                            </div>
                            <div>
                              <span className="text-[10px] uppercase text-emerald-200 block font-bold">
                                {language === 'hi' ? 'पंजीकरण संख्या (Registration ID):' : 'Registration ID:'}
                              </span>
                              <span className="text-sm font-mono font-black text-amber-100">{scanResult.pass.registrationNumber}</span>
                            </div>
                            <div>
                              <span className="text-[10px] uppercase text-emerald-200 block font-bold">
                                {language === 'hi' ? 'कार्यक्रम (Event Title):' : 'Event Title:'}
                              </span>
                              <span className="text-sm font-bold truncate block">{scanResult.pass.eventTitle}</span>
                            </div>
                            <div>
                              <span className="text-[10px] uppercase text-emerald-200 block font-bold">
                                {language === 'hi' ? 'कुल सदस्य (Total Members):' : 'Total Members:'}
                              </span>
                              <span className="text-sm font-extrabold">{(scanResult.pass.groupMembers?.length || 0) + 1} Members</span>
                            </div>
                            <div>
                              <span className="text-[10px] uppercase text-emerald-200 block font-bold">
                                {language === 'hi' ? 'उपस्थिति स्थिति (Check-In Status):' : 'Check-In Status:'}
                              </span>
                              <span className={`text-xs px-2.5 py-1 rounded-full font-extrabold inline-block mt-1 ${
                                scanResult.pass.status === 'present'
                                  ? 'bg-emerald-500/30 border border-emerald-400 text-emerald-100'
                                  : 'bg-amber-500/30 border border-amber-400 text-amber-100'
                              }`}>
                                {scanResult.pass.status === 'present' 
                                  ? (language === 'hi' ? '✓ उपस्थित (Checked In)' : '✓ Checked In')
                                  : (language === 'hi' ? '✗ लंबित (Pending)' : '✗ Not Checked In')}
                              </span>
                            </div>
                          </div>

                          {/* Extra Audit Info if Checked In */}
                          {scanResult.pass.status === 'present' && (
                            <div className="bg-emerald-950/40 p-4 rounded-xl border border-emerald-500/20 text-xs text-emerald-100 grid grid-cols-1 sm:grid-cols-2 gap-2 mt-2">
                              <div>
                                <span className="font-semibold text-[10px] uppercase text-emerald-300 block">{language === 'hi' ? 'चेक-इन समय (Check-In Time):' : 'Check-In Time:'}</span>
                                <span className="font-bold">{scanResult.pass.scannedAt ? new Date(scanResult.pass.scannedAt).toLocaleString('en-IN') : 'N/A'}</span>
                              </div>
                              <div>
                                <span className="font-semibold text-[10px] uppercase text-emerald-300 block">{language === 'hi' ? 'सत्यापितकर्ता (Verified By):' : 'Verified By:'}</span>
                                <span className="font-bold">{scanResult.pass.scannedBy || 'Coordinator'}</span>
                              </div>
                            </div>
                          )}

                          <div className="space-y-2 pt-2 border-t border-white/10">
                            <span className="text-[10px] uppercase text-amber-200 block font-bold">
                              {language === 'hi' ? 'सदस्य सूची (Complete Member List):' : 'Complete Member List:'}
                            </span>
                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 max-h-48 overflow-y-auto pr-1">
                              {/* Member 1 is Leader */}
                              <div className="p-3 bg-white/5 rounded-xl border border-white/10">
                                <p className="text-xs font-bold text-white flex items-center gap-1">
                                  <span className="px-1.5 py-0.5 bg-amber-500 text-[9px] rounded font-mono uppercase">Leader</span>
                                  <span>{scanResult.pass.studentName}</span>
                                </p>
                                <p className="text-[10px] text-slate-300 font-mono mt-1">Roll: {scanResult.pass.rollNumber} • {scanResult.pass.course}</p>
                                <p className="text-[10px] text-slate-300 font-mono">Email: {scanResult.pass.email}</p>
                              </div>

                              {scanResult.pass.groupMembers?.map((m, i) => (
                                <div key={i} className="p-3 bg-white/5 rounded-xl border border-white/10">
                                  <p className="text-xs font-bold text-white flex items-center gap-1">
                                    <span className="px-1.5 py-0.5 bg-slate-500 text-[9px] rounded font-mono uppercase">Member #{i + 2}</span>
                                    <span>{m.fullName}</span>
                                  </p>
                                  <p className="text-[10px] text-slate-300 font-mono mt-1">Roll: {m.rollNumber} • {m.department} (Sem {m.semester})</p>
                                  <p className="text-[10px] text-slate-300 font-mono">Email: {m.email} • Ph: {m.phone}</p>
                                </div>
                              ))}
                            </div>
                          </div>
                        </div>
                      ) : (
                        <div className="bg-black/30 p-5 rounded-2xl space-y-4 w-full">
                          <h3 className="text-xs uppercase font-extrabold tracking-widest text-emerald-200 border-b border-white/10 pb-2">
                            🎓 {language === 'hi' ? 'व्यक्तिगत पंजीकरण विवरण (Individual Registration Details)' : 'Individual Registration Details'}
                          </h3>
                          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4">
                            <div>
                              <span className="text-[10px] uppercase text-emerald-200 block font-semibold">
                                {language === 'hi' ? 'छात्र का नाम (Student Name):' : 'Student Name:'}
                              </span>
                              <span className="text-sm font-extrabold truncate block">{scanResult.pass.studentName}</span>
                            </div>
                            <div>
                              <span className="text-[10px] uppercase text-emerald-200 block font-semibold">
                                {language === 'hi' ? 'रोल नंबर (Roll Number):' : 'Roll Number:'}
                              </span>
                              <span className="text-sm font-mono font-bold block">{scanResult.pass.rollNumber}</span>
                            </div>
                            <div>
                              <span className="text-[10px] uppercase text-emerald-200 block font-semibold">
                                {language === 'hi' ? 'पंजीकरण संख्या (Registration ID):' : 'Registration ID:'}
                              </span>
                              <span className="text-sm font-mono font-black text-amber-100">{scanResult.pass.registrationNumber}</span>
                            </div>
                            <div>
                              <span className="text-[10px] uppercase text-emerald-200 block font-semibold">
                                {language === 'hi' ? 'कोर्स (Course):' : 'Course:'}
                              </span>
                              <span className="text-xs font-bold truncate block">{scanResult.pass.course} ({scanResult.pass.year} Year)</span>
                            </div>
                            <div>
                              <span className="text-[10px] uppercase text-emerald-200 block font-semibold">
                                {language === 'hi' ? 'कार्यक्रम (Event Name):' : 'Event Name:'}
                              </span>
                              <span className="text-xs font-bold truncate block">{scanResult.pass.eventTitle}</span>
                            </div>
                            <div>
                              <span className="text-[10px] uppercase text-emerald-200 block font-semibold">
                                {language === 'hi' ? 'पंजीकरण स्थिति (Status):' : 'Status:'}
                              </span>
                              <span className="text-xs uppercase font-bold px-2 py-0.5 rounded bg-white/10 border border-white/20 inline-block mt-0.5">{scanResult.pass.status}</span>
                            </div>
                            <div>
                              <span className="text-[10px] uppercase text-emerald-200 block font-semibold">
                                {language === 'hi' ? 'उपस्थिति स्थिति (Check-In Status):' : 'Check-In Status:'}
                              </span>
                              <span className={`text-xs px-2.5 py-1 rounded-full font-extrabold inline-block mt-1 ${
                                scanResult.pass.status === 'present'
                                  ? 'bg-emerald-500/30 border border-emerald-400 text-emerald-100'
                                  : 'bg-amber-500/30 border border-amber-400 text-amber-100'
                              }`}>
                                {scanResult.pass.status === 'present' 
                                  ? (language === 'hi' ? '✓ उपस्थित (Checked In)' : '✓ Checked In')
                                  : (language === 'hi' ? '✗ लंबित (Pending)' : '✗ Not Checked In')}
                              </span>
                            </div>
                          </div>

                          {/* Extra Audit Info if Checked In */}
                          {scanResult.pass.status === 'present' && (
                            <div className="bg-emerald-950/40 p-4 rounded-xl border border-emerald-500/20 text-xs text-emerald-100 grid grid-cols-1 sm:grid-cols-2 gap-2 mt-2">
                              <div>
                                <span className="font-semibold text-[10px] uppercase text-emerald-300 block">{language === 'hi' ? 'चेक-इन समय (Check-In Time):' : 'Check-In Time:'}</span>
                                <span className="font-bold">{scanResult.pass.scannedAt ? new Date(scanResult.pass.scannedAt).toLocaleString('en-IN') : 'N/A'}</span>
                              </div>
                              <div>
                                <span className="font-semibold text-[10px] uppercase text-emerald-300 block">{language === 'hi' ? 'सत्यापितकर्ता (Verified By):' : 'Verified By:'}</span>
                                <span className="font-bold">{scanResult.pass.scannedBy || 'Coordinator'}</span>
                              </div>
                            </div>
                          )}
                        </div>
                      )}
                    </div>
                  )}

                  {/* ACTIVE CHECK-IN BUTTON */}
                  {onCheckIn && scanResult.pass && scanResult.pass.status !== 'present' && (
                    <div className="pt-2 flex justify-center md:justify-start">
                      <Button
                        onClick={() => onCheckIn(scanResult.pass!.qrToken || scanResult.pass!.id)}
                        className="w-full sm:w-auto bg-white text-emerald-800 hover:bg-emerald-50 font-black px-8 py-3.5 rounded-2xl shadow-lg hover:shadow-emerald-900/10 active:scale-95 transition-all text-sm flex items-center justify-center gap-2 cursor-pointer border-2 border-emerald-200"
                      >
                        <span>{language === 'hi' ? '✅ उपस्थिति दर्ज करें (Check In Now)' : '✅ Confirm Check In'}</span>
                      </Button>
                    </div>
                  )}

                  <div className="pt-2 flex justify-center md:justify-end">
                    <Button 
                      variant="secondary" 
                      size="sm" 
                      onClick={handleScanNext}
                      className="bg-white text-slate-900 hover:bg-slate-100 font-bold cursor-pointer"
                    >
                      {language === 'hi' ? 'अगला स्कैन करें (Scan Next)' : 'Scan Next Code'}
                    </Button>
                  </div>
                </div>

              </div>
            </div>
          )}

          {/* Quick Demo Test Tokens (Backup / Testing) */}
          {!scanResult && !isScanning && allPasses.length > 0 && (
            <div className="pt-4 border-t border-slate-100 dark:border-slate-800 space-y-2">
              <span className="text-[11px] font-bold text-slate-400 block text-center uppercase tracking-wider">
                {language === 'hi' ? 'त्वरित परीक्षण टोकन (Instant Demo Tokens for Review)' : 'Instant Demo Tokens for Review'}
              </span>
              <div className="flex flex-wrap items-center justify-center gap-2">
                {allPasses.slice(0, 4).map((p) => (
                  <button
                    key={p.id}
                    type="button"
                    onClick={() => handleQuickFill(p)}
                    className="px-3 py-1.5 bg-slate-100 dark:bg-slate-800 hover:bg-emerald-50 dark:hover:bg-emerald-950 text-slate-700 dark:text-slate-300 hover:text-emerald-600 rounded-xl text-xs font-mono border border-slate-200 dark:border-slate-700 transition-all cursor-pointer flex items-center gap-1.5"
                  >
                    <span className="w-2 h-2 rounded-full bg-orange-500"></span>
                    <span className="truncate max-w-[130px]">{p.studentName.split(' ')[0]}: {p.id}</span>
                  </button>
                ))}
              </div>
            </div>
          )}

        </CardContent>
      </Card>

      {/* Scanned Passes Audit Feed */}
      <div className="space-y-4">
        <h3 className="text-lg font-black text-slate-900 dark:text-white flex items-center gap-2">
          <UserCheck className="w-5 h-5 text-emerald-600" />
          <span>{language === 'hi' ? 'हाल ही में सत्यापित छात्र (Recent Verifications Feed)' : 'Recent Verifications Feed'}</span>
        </h3>

        <div className="space-y-2">
          {allPasses.filter(p => p.status === 'present').length === 0 ? (
            <p className="text-xs text-slate-400 py-6 text-center border rounded-2xl border-dashed">
              {language === 'hi' ? 'अभी तक किसी छात्र की उपस्थिति दर्ज नहीं हुई है।' : 'No student attendance records checked-in yet.'}
            </p>
          ) : (
            allPasses.filter(p => p.status === 'present').slice(0, 5).map((p) => (
              <div key={p.id} className="flex items-center justify-between p-4 bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-xs">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-xl bg-emerald-100 dark:bg-emerald-950 text-emerald-700 dark:text-emerald-300 flex items-center justify-center font-bold text-sm">
                    {p.studentName.charAt(0)}
                  </div>
                  <div>
                    <h5 className="text-sm font-bold text-slate-900 dark:text-white">{p.studentName}</h5>
                    <p className="text-xs text-slate-500 font-mono">{p.rollNumber} • {p.course}</p>
                  </div>
                </div>
                <div className="text-right">
                  <Badge variant="success">PRESENT</Badge>
                  <p className="text-[10px] text-slate-400 mt-1">{p.scannedAt ? new Date(p.scannedAt).toLocaleTimeString('en-IN') : ''}</p>
                </div>
              </div>
            ))
          )}
        </div>
      </div>

    </div>
  );
};
