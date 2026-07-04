import React, { useState, useEffect } from 'react';
import { ShieldCheck, ShieldAlert, Search, QrCode, FileText, Award, Calendar, Bookmark, Building, CheckCircle } from 'lucide-react';
import { Certificate } from '../../types';
import { repository } from '../../lib/repository';
import { Button } from '../ui/Button';
import { Card, CardContent } from '../ui/Card';
import { Input } from '../ui/Input';
import { Badge } from '../ui/Badge';

export const VerifyCertificateView: React.FC = () => {
  const [certIdInput, setCertIdInput] = useState('');
  const [searching, setSearching] = useState(false);
  const [verifiedCert, setVerifiedCert] = useState<Certificate | null>(null);
  const [notFound, setNotFound] = useState(false);

  // Auto-fill from query parameter if available
  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const id = params.get('id');
    if (id) {
      setCertIdInput(id);
      handleVerify(id);
    }
  }, []);

  const handleVerify = async (idToVerify?: string) => {
    const id = idToVerify || certIdInput.trim();
    if (!id) return;

    setSearching(true);
    setVerifiedCert(null);
    setNotFound(false);

    try {
      const certs = await repository.getCertificates();
      const found = certs.find(c => c.id.toLowerCase() === id.toLowerCase());
      if (found) {
        setVerifiedCert(found);
      } else {
        setNotFound(true);
      }
    } catch (e) {
      console.error(e);
      setNotFound(true);
    } finally {
      setSearching(false);
    }
  };

  const getFriendlyType = (type: string) => {
    switch (type) {
      case 'participation': return 'भागीदारी प्रमाण पत्र (Participation Certificate)';
      case 'winner': return 'विजेता प्रमाण पत्र (Winner Certificate)';
      case 'runner_up': return 'उपविजेता प्रमाण पत्र (Runner-Up Certificate)';
      case 'volunteer': return 'स्वयंसेवक प्रमाण पत्र (Volunteer Certificate)';
      case 'coordinator': return 'समन्वयक प्रमाण पत्र (Coordinator Certificate)';
      case 'faculty_appreciation': return 'संकाय प्रशंसा पत्र (Faculty Appreciation Certificate)';
      default: return 'प्रमाण पत्र (Certificate)';
    }
  };

  return (
    <div className="max-w-3xl mx-auto space-y-8">
      {/* Visual Portal Header */}
      <div className="text-center space-y-3 py-4">
        <div className="inline-flex p-3.5 bg-orange-500/10 dark:bg-orange-500/20 rounded-full text-orange-600 dark:text-orange-400">
          <ShieldCheck className="w-10 h-10" />
        </div>
        <h1 className="text-3xl sm:text-4xl font-black font-sans tracking-tight">
          प्रमाण पत्र सत्यापन पोर्टल
        </h1>
        <p className="text-sm text-slate-500 dark:text-slate-400 max-w-lg mx-auto">
          अरुणोदय (हिंदी साहित्य सभा) द्वारा जारी किए गए सभी प्रमाण पत्रों की प्रमाणिकता सत्यापित करें।
        </p>
      </div>

      <Card className="border border-slate-200 dark:border-slate-800 shadow-xl overflow-hidden rounded-3xl">
        <CardContent className="p-6 sm:p-8 space-y-6">
          <div className="space-y-2">
            <label className="text-sm font-bold text-slate-700 dark:text-slate-300 block">
              प्रमाण पत्र संख्या दर्ज करें (Enter Certificate ID)
            </label>
            <div className="flex gap-2">
              <div className="relative grow">
                <Input
                  placeholder="उदा: ARU-2025-26-HIND-837492"
                  value={certIdInput}
                  onChange={(e) => setCertIdInput(e.target.value)}
                  onKeyDown={(e) => e.key === 'Enter' && handleVerify()}
                  className="pl-10 font-mono text-slate-800 dark:text-white uppercase tracking-wider"
                />
                <Bookmark className="absolute left-3.5 top-3.5 w-4.5 h-4.5 text-slate-400" />
              </div>
              <Button
                variant="saffron"
                onClick={() => handleVerify()}
                isLoading={searching}
                leftIcon={<Search className="w-4 h-4" />}
              >
                सत्यापित करें
              </Button>
            </div>
            <p className="text-[11px] text-slate-400">
              प्रत्येक प्रमाण पत्र के कोने पर छपी विशिष्ट संख्या (Unique ID) का उपयोग करें।
            </p>
          </div>

          {/* Search Result */}
          {verifiedCert && (
            <div className="border border-emerald-500/30 bg-emerald-500/5 rounded-2xl p-6 space-y-6 animate-fade-in">
              <div className="flex items-center gap-3">
                <div className="p-2 bg-emerald-500/15 rounded-full text-emerald-600 dark:text-emerald-400">
                  <ShieldCheck className="w-8 h-8" />
                </div>
                <div>
                  <span className="text-xs font-black uppercase text-emerald-600 dark:text-emerald-400 tracking-wider">
                    वैध प्रमाण पत्र (Valid Certificate)
                  </span>
                  <h3 className="text-xl font-extrabold text-slate-900 dark:text-white mt-0.5">
                    सत्यापन सफल (Verification Successful)
                  </h3>
                </div>
              </div>

              {/* Certificate Metadata Display */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 border-t border-slate-200 dark:border-slate-800 pt-5">
                <div>
                  <span className="text-[11px] font-bold text-slate-400 block uppercase tracking-wider">
                    प्रतिभागी का नाम (Participant Name)
                  </span>
                  <span className="text-base font-extrabold text-slate-800 dark:text-white mt-0.5 block">
                    {verifiedCert.participantName}
                  </span>
                </div>

                <div>
                  <span className="text-[11px] font-bold text-slate-400 block uppercase tracking-wider">
                    प्रमाण पत्र प्रकार (Certificate Type)
                  </span>
                  <span className="text-sm font-bold text-slate-800 dark:text-white mt-0.5 block">
                    {getFriendlyType(verifiedCert.type)}
                  </span>
                </div>

                <div>
                  <span className="text-[11px] font-bold text-slate-400 block uppercase tracking-wider">
                    कार्यक्रम का नाम (Event Name)
                  </span>
                  <span className="text-sm font-bold text-orange-600 dark:text-orange-400 mt-0.5 block">
                    {verifiedCert.eventName}
                  </span>
                </div>

                <div>
                  <span className="text-[11px] font-bold text-slate-400 block uppercase tracking-wider">
                    शैक्षणिक सत्र (Academic Session)
                  </span>
                  <span className="text-sm font-bold text-slate-800 dark:text-white mt-0.5 block">
                    {verifiedCert.session}
                  </span>
                </div>

                <div>
                  <span className="text-[11px] font-bold text-slate-400 block uppercase tracking-wider">
                    जारी करने की तिथि (Issue Date)
                  </span>
                  <span className="text-xs font-mono font-bold text-slate-700 dark:text-slate-300 mt-0.5 block">
                    {new Date(verifiedCert.issueDate).toLocaleDateString('en-IN', {
                      day: 'numeric',
                      month: 'long',
                      year: 'numeric'
                    })}
                  </span>
                </div>

                <div>
                  <span className="text-[11px] font-bold text-slate-400 block uppercase tracking-wider">
                    प्रमाण पत्र आईडी (Certificate ID)
                  </span>
                  <span className="text-xs font-mono font-bold text-emerald-600 dark:text-emerald-400 mt-0.5 block">
                    {verifiedCert.id}
                  </span>
                </div>

                <div>
                  <span className="text-[11px] font-bold text-slate-400 block uppercase tracking-wider">
                    सत्यापन स्थिति (Status)
                  </span>
                  <Badge variant="success" className="mt-1">
                    सक्रिय और प्रमाणित
                  </Badge>
                </div>

                <div>
                  <span className="text-[11px] font-bold text-slate-400 block uppercase tracking-wider">
                    जारीकर्ता (Issued By)
                  </span>
                  <span className="text-xs font-bold text-slate-800 dark:text-white mt-0.5 block">
                    अरुणोदय (हिंदी साहित्य सभा)
                  </span>
                </div>
              </div>
            </div>
          )}

          {notFound && (
            <div className="border border-red-500/30 bg-red-500/5 rounded-2xl p-6 space-y-4 animate-fade-in text-center">
              <div className="inline-flex p-2 bg-red-500/15 rounded-full text-red-600 dark:text-red-400">
                <ShieldAlert className="w-8 h-8" />
              </div>
              <div>
                <h3 className="text-lg font-extrabold text-slate-900 dark:text-white">
                  अमान्य प्रमाण पत्र (Invalid Certificate)
                </h3>
                <p className="text-xs text-slate-500 mt-1">
                  दर्ज की गई आईडी के साथ कोई रिकॉर्ड नहीं मिला। कृपया प्रमाण पत्र पर मुद्रित आईडी की स्पेलिंग और प्रारूप की जांच करें।
                </p>
              </div>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
};
