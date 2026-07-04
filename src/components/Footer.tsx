import React from 'react';
import { Heart, MapPin, Mail, Phone, ExternalLink, Globe } from 'lucide-react';
import { NavTab } from '../viewmodels/useAppViewModel';

export const Footer: React.FC<{ onTabSelect: (t: NavTab) => void }> = ({ onTabSelect }) => {

  return (
    <footer className="bg-slate-950 text-slate-300 border-t border-orange-500/20 pt-16 pb-12 mt-20">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 grid grid-cols-1 md:grid-cols-4 gap-10">
        
        {/* Col 1 */}
        <div className="space-y-4 md:col-span-1">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl bg-gradient-to-tr from-amber-600 to-orange-600 text-white flex items-center justify-center font-black text-xl shadow-md">
              अ
            </div>
            <span className="text-xl font-black text-white tracking-tight">
              ARUNODAY
            </span>
          </div>
          <p className="text-xs text-slate-400 leading-relaxed">
            ज़किर हुसैन दिल्ली महाविद्यालय (दिल्ली विश्वविद्यालय) की अग्रणी एवं ऐतिहासिक हिंदी साहित्य सभा, जो भारतीय भाषाओं और साहित्यानुरागियों को एक सशक्त मंच प्रदान करती है।
          </p>
          <div className="pt-1 flex items-center gap-2 text-xs text-amber-500 font-bold">
            <Globe className="w-4 h-4" /> रश्मि पत्रिका (Rashmi Digital Archive)
          </div>
        </div>

        {/* Col 2 */}
        <div className="space-y-3">
          <h4 className="text-sm font-bold text-white uppercase tracking-wider border-l-2 border-orange-600 pl-2">
            त्वरित संपर्क (Quick Navigation)
          </h4>
          <ul className="space-y-2 text-xs font-medium">
            <li><button onClick={() => onTabSelect('home')} className="hover:text-orange-400 transition-colors cursor-pointer">मुखपृष्ठ (Home Overview)</button></li>
            <li><button onClick={() => onTabSelect('events')} className="hover:text-orange-400 transition-colors cursor-pointer">आगामी कार्यक्रम (Society Events)</button></li>
            <li><button onClick={() => onTabSelect('magazines')} className="hover:text-orange-400 transition-colors cursor-pointer">रश्मि पत्रिका डाउनलोड (Magazines)</button></li>
            <li><button onClick={() => onTabSelect('gallery')} className="hover:text-orange-400 transition-colors cursor-pointer">चित्र दीर्घा (Gallery Showcase)</button></li>
            <li><button onClick={() => onTabSelect('team')} className="hover:text-orange-400 transition-colors cursor-pointer">कार्यकारिणी समिति (Editorial Team)</button></li>
            <li><button onClick={() => onTabSelect('notices')} className="hover:text-orange-400 transition-colors cursor-pointer">सूचना पट्ट (Notice Board)</button></li>
          </ul>
        </div>

        {/* Col 3 */}
        <div className="space-y-3">
          <h4 className="text-sm font-bold text-white uppercase tracking-wider border-l-2 border-orange-600 pl-2">
            महत्वपूर्ण कड़ियाँ (Delhi University)
          </h4>
          <ul className="space-y-2 text-xs font-medium text-slate-400">
            <li><a href="https://zakirhusaindelhicollege.ac.in" target="_blank" rel="noreferrer" className="flex items-center gap-1 hover:text-white"><ExternalLink className="w-3 h-3" /> Zakir Husain Delhi College</a></li>
            <li><a href="https://du.ac.in" target="_blank" rel="noreferrer" className="flex items-center gap-1 hover:text-white"><ExternalLink className="w-3 h-3" /> University of Delhi Portal</a></li>
            <li><a href="https://sahitya-akademi.gov.in" target="_blank" rel="noreferrer" className="flex items-center gap-1 hover:text-white"><ExternalLink className="w-3 h-3" /> Sahitya Akademi India</a></li>
          </ul>
        </div>

        {/* Col 4 */}
        <div className="space-y-3">
          <h4 className="text-sm font-bold text-white uppercase tracking-wider border-l-2 border-orange-600 pl-2">
            कार्यालय संपर्क (Address)
          </h4>
          <div className="space-y-2.5 text-xs text-slate-400">
            <p className="flex items-start gap-2">
              <MapPin className="w-4 h-4 text-orange-500 shrink-0 mt-0.5" />
              <span>हिंदी विभाग, कमरा नं. १४, ज़किर हुसैन दिल्ली कॉलेज, जवाहरलाल नेहरू मार्ग, नई दिल्ली - ११०००२</span>
            </p>
            <p className="flex items-center gap-2">
              <Mail className="w-4 h-4 text-orange-500 shrink-0" />
              <span>arunodaysabha@zdc.du.ac.in</span>
            </p>
            <p className="flex items-center gap-2">
              <Phone className="w-4 h-4 text-orange-500 shrink-0" />
              <span>+91 011 23232218</span>
            </p>
          </div>
        </div>

      </div>

      {/* Copyright Line */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 mt-12 pt-8 border-t border-slate-900 flex flex-col sm:flex-row items-center justify-between text-xs text-slate-500 gap-4">
        <div className="space-y-1 text-center sm:text-left">
          <p>© 2026 Arunoday Hindi Sahitya Sabha. सर्वस्वाधिकार सुरक्षित (All Rights Reserved).</p>
          <p className="flex items-center justify-center sm:justify-start gap-1">
            Designed with <Heart className="w-3.5 h-3.5 text-red-500 fill-red-500" /> for Hindi Literary Society Students.
          </p>
        </div>
      </div>
    </footer>
  );
};
