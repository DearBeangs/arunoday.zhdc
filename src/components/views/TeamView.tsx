import React, { useState } from 'react';
import { 
  Award, Users, GraduationCap, Mail, Phone, Linkedin, Instagram, 
  Calendar, ChevronRight, Sparkles, LayoutGrid, Compass 
} from 'lucide-react';
import { TeamMember } from '../../types';
import { Card, CardContent } from '../ui/Card';
import { Badge } from '../ui/Badge';
import { useLanguage } from '../../lib/LanguageProvider';

export const TeamView: React.FC<{ team: TeamMember[] }> = ({ team }) => {
  const { language } = useLanguage();

  // Filter only active team members
  const activeMembers = team.filter(t => t.status !== 'Inactive');

  // Dynamically extract unique sessions, sort descending, and default to current session
  const sessions = Array.from(
    new Set(activeMembers.map(m => m.session || '2025-26'))
  ) as string[];
  sessions.sort((a, b) => b.localeCompare(a));

  if (sessions.length === 0) {
    sessions.push('2025-26');
  }

  const [selectedSession, setSelectedSession] = useState(sessions[0]);

  // Keep state updated in case team list changes the available sessions
  const currentSession = sessions.includes(selectedSession) ? selectedSession : sessions[0];

  // Filter members belonging to the selected academic session
  const sessionMembers = activeMembers.filter(
    m => (m.session || '2025-26') === currentSession
  );

  // Group members into faculty advisors and student council
  const faculty = sessionMembers
    .filter(m => m.roleCategory === 'faculty')
    .sort((a, b) => (a.order || 0) - (b.order || 0));

  const executives = sessionMembers
    .filter(m => m.roleCategory === 'executive')
    .sort((a, b) => (a.order || 0) - (b.order || 0));

  // Define committee lists to organize the executive student body
  const committeeSections = [
    { id: 'Executive Committee', labelHi: 'मुख्य कार्यकारिणी समिति', labelEn: 'Executive Committee' },
    { id: 'Editorial Team', labelHi: 'संपादकीय मंडल', labelEn: 'Editorial Team' },
    { id: 'Design Team', labelHi: 'रचनात्मक एवं डिज़ाइन टीम', labelEn: 'Design Team' },
    { id: 'Technical Team', labelHi: 'तकनीकी एवं वेबसाइट शाखा', labelEn: 'Technical Team' },
    { id: 'Photography Team', labelHi: 'छायाचित्रण एवं मीडिया क्लब', labelEn: 'Photography & Media Team' },
    { id: 'Media Team', labelHi: 'प्रचार-प्रसार एवं सोशल मीडिया', labelEn: 'Public Relations Team' }
  ];

  return (
    <div className="space-y-16 max-w-6xl mx-auto px-1 animate-fadeIn">
      
      {/* Page Header and Session Switcher */}
      <div className="flex flex-col md:flex-row items-center justify-between gap-6 border-b border-slate-100 dark:border-slate-800 pb-8">
        <div className="space-y-3 text-center md:text-left max-w-xl">
          <Badge variant="saffron" className="px-3 py-1 font-bold">
            <Award className="w-3.5 h-3.5 mr-1 inline" /> {language === 'hi' ? 'अरुणोदय मार्गदर्शक मंडल' : 'Arunoday Leadership Council'}
          </Badge>
          <h1 className="text-3xl sm:text-4xl font-black text-slate-900 dark:text-white tracking-tight leading-tight">
            {language === 'hi' ? 'हमारी कार्यकारिणी एवं प्राध्यापक मंडल' : 'Faculty Advisory & Student Council'}
          </h1>
          <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400 font-medium">
            {language === 'hi' 
              ? 'ज़किर हुसैन दिल्ली कॉलेज के यशस्वी प्राध्यापकों एवं समर्पित साहित्य-प्रेमी छात्र पदाधिकारियों का दल।' 
              : 'Our exceptional faculty convenors and literary leaders working towards Hindi creative development.'}
          </p>
        </div>

        {/* Dropdown to switch academic session */}
        <div className="bg-slate-50 dark:bg-slate-900 p-3 rounded-2xl border border-slate-200/60 dark:border-slate-800 flex items-center gap-3">
          <Calendar className="w-4 h-4 text-orange-500 shrink-0" />
          <div className="text-left">
            <label className="block text-[9px] font-bold text-slate-400 uppercase tracking-wider">
              {language === 'hi' ? 'सत्र चुनें (Session)' : 'Academic Session'}
            </label>
            <select
              value={currentSession}
              onChange={(e) => setSelectedSession(e.target.value)}
              className="bg-transparent text-xs font-black text-slate-800 dark:text-slate-100 outline-none pr-6 cursor-pointer"
            >
              {sessions.map(s => (
                <option key={s} value={s} className="bg-white dark:bg-slate-900 font-bold">
                  {language === 'hi' ? `सत्र ${s}` : `Session ${s}`}
                </option>
              ))}
            </select>
          </div>
        </div>
      </div>

      {/* 1. FACULTY COORDINATORS */}
      {faculty.length > 0 && (
        <div className="space-y-8">
          <div className="flex items-center gap-3 border-b border-slate-100 dark:border-slate-800 pb-3">
            <GraduationCap className="w-6 h-6 text-orange-600 shrink-0" />
            <h2 className="text-2xl font-black text-slate-900 dark:text-white tracking-tight">
              {language === 'hi' ? 'प्राध्यापक मार्गदर्शक मंडल' : 'Faculty Advisors'}
            </h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            {faculty.map((member) => (
              <Card 
                key={member.id} 
                hoverable 
                className="flex flex-col sm:flex-row items-center sm:items-start p-6 gap-6 bg-gradient-to-r from-orange-50/20 to-white dark:from-slate-900 dark:to-slate-900/60 border-orange-500/10 dark:border-slate-800 hover:border-orange-500/40 transition-all duration-300 shadow-sm"
              >
                <img 
                  src={member.photoUrl} 
                  alt={member.name} 
                  referrerPolicy="no-referrer"
                  className="w-24 h-24 rounded-2xl object-cover shadow-md shrink-0 border-2 border-orange-500/30 bg-slate-100"
                />
                <div className="space-y-2 text-center sm:text-left flex-1">
                  <Badge variant="saffron" className="text-[10px] py-0.5 px-2 bg-orange-100 text-orange-700 dark:bg-orange-950/40 dark:text-orange-300 font-extrabold border-0">
                    {member.position}
                  </Badge>
                  <h3 className="text-lg font-black text-slate-950 dark:text-white leading-tight">
                    {member.name}
                  </h3>
                  <p className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">
                    {member.department || 'Department of Hindi'}
                  </p>
                  
                  {member.bio && (
                    <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed font-medium">
                      {member.bio}
                    </p>
                  )}

                  {/* Social contacts */}
                  <div className="flex items-center justify-center sm:justify-start gap-1.5 pt-2">
                    {member.email && (
                      <a href={`mailto:${member.email}`} className="p-1.5 rounded-lg bg-slate-100 dark:bg-slate-800 hover:bg-orange-500 hover:text-white dark:hover:bg-orange-500 text-slate-500 dark:text-slate-400 transition-colors" title="Email">
                        <Mail className="w-3.5 h-3.5" />
                      </a>
                    )}
                    {member.phone && (
                      <a href={`tel:${member.phone}`} className="p-1.5 rounded-lg bg-slate-100 dark:bg-slate-800 hover:bg-orange-500 hover:text-white dark:hover:bg-orange-500 text-slate-500 dark:text-slate-400 transition-colors" title="Call">
                        <Phone className="w-3.5 h-3.5" />
                      </a>
                    )}
                  </div>
                </div>
              </Card>
            ))}
          </div>
        </div>
      )}

      {/* 2. STUDENT COUNCIL SECTIONS GROUPED BY COMMITTEES */}
      <div className="space-y-12">
        <div className="flex items-center gap-3 border-b border-slate-100 dark:border-slate-800 pb-3">
          <Users className="w-6 h-6 text-amber-600 shrink-0" />
          <h2 className="text-2xl font-black text-slate-900 dark:text-white tracking-tight">
            {language === 'hi' 
              ? `छात्र कार्यकारिणी परिषद् (सत्र ${currentSession})` 
              : `Student Executive Body (Session ${currentSession})`}
          </h2>
        </div>

        {/* Dynamic loop across all defined committee panels */}
        {committeeSections.map((committee) => {
          const membersInCommittee = executives.filter(
            m => m.committee === committee.id
          );

          if (membersInCommittee.length === 0) return null;

          return (
            <div key={committee.id} className="space-y-5">
              <div className="flex items-center gap-2 pl-1">
                <ChevronRight className="w-4 h-4 text-orange-500" />
                <h3 className="font-extrabold text-base text-slate-950 dark:text-white flex items-center gap-2">
                  {language === 'hi' ? committee.labelHi : committee.labelEn}
                  <span className="text-[10px] font-bold text-slate-400 px-2 py-0.5 rounded-full bg-slate-100 dark:bg-slate-800">
                    {membersInCommittee.length} {language === 'hi' ? 'सदस्य' : 'Members'}
                  </span>
                </h3>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
                {membersInCommittee.map((member) => (
                  <Card 
                    key={member.id} 
                    hoverable 
                    className="p-5 flex flex-col justify-between text-center border border-slate-100 dark:border-slate-800 shadow-sm hover:border-amber-500/30 dark:hover:border-amber-500/20"
                  >
                    <div className="space-y-3">
                      <img 
                        src={member.photoUrl} 
                        alt={member.name} 
                        referrerPolicy="no-referrer"
                        className="w-20 h-20 rounded-full object-cover mx-auto shadow-md border-2 border-amber-500/30 bg-slate-100"
                      />
                      <div className="space-y-1">
                        <span className="inline-block px-2 py-0.5 rounded-full bg-amber-50 dark:bg-amber-950/40 text-amber-700 dark:text-amber-400 text-[10px] font-black uppercase tracking-wide">
                          {member.position}
                        </span>
                        <h4 className="text-sm font-black text-slate-950 dark:text-white leading-tight">
                          {member.name}
                        </h4>
                        <p className="text-[10px] font-bold text-slate-400">
                          {member.department || 'B.A. Hindi Sahitya'}
                        </p>
                      </div>

                      {member.bio && (
                        <p className="text-[11px] font-medium text-slate-500 dark:text-slate-400 leading-relaxed line-clamp-3 pt-1 border-t border-slate-100 dark:border-slate-800/80">
                          {member.bio}
                        </p>
                      )}
                    </div>

                    {/* Contact integration and social linking */}
                    <div className="flex items-center justify-center gap-1.5 pt-3 border-t border-slate-100 dark:border-slate-850 mt-4">
                      {member.email && (
                        <a href={`mailto:${member.email}`} className="p-1.5 rounded-lg bg-slate-50 dark:bg-slate-850 hover:bg-orange-500 hover:text-white dark:hover:bg-orange-500 text-slate-500 dark:text-slate-400 transition-colors" title="Email">
                          <Mail className="w-3.5 h-3.5" />
                        </a>
                      )}
                      {member.phone && (
                        <a href={`tel:${member.phone}`} className="p-1.5 rounded-lg bg-slate-50 dark:bg-slate-850 hover:bg-orange-500 hover:text-white dark:hover:bg-orange-500 text-slate-500 dark:text-slate-400 transition-colors" title="Call">
                          <Phone className="w-3.5 h-3.5" />
                        </a>
                      )}
                      {member.linkedinUrl && (
                        <a href={member.linkedinUrl} target="_blank" rel="noopener noreferrer" className="p-1.5 rounded-lg bg-slate-50 dark:bg-slate-850 hover:bg-blue-600 hover:text-white text-slate-500 dark:text-slate-400 transition-colors" title="LinkedIn">
                          <Linkedin className="w-3.5 h-3.5" />
                        </a>
                      )}
                      {member.instagramUrl && (
                        <a href={member.instagramUrl} target="_blank" rel="noopener noreferrer" className="p-1.5 rounded-lg bg-slate-50 dark:bg-slate-850 hover:bg-pink-600 hover:text-white text-slate-500 dark:text-slate-400 transition-colors" title="Instagram">
                          <Instagram className="w-3.5 h-3.5" />
                        </a>
                      )}
                    </div>
                  </Card>
                ))}
              </div>
            </div>
          );
        })}

        {/* Support members with unspecified or legacy committees safely */}
        {executives.filter(m => !committeeSections.map(c => c.id).includes(m.committee || '')).length > 0 && (
          <div className="space-y-5">
            <div className="flex items-center gap-2 pl-1">
              <ChevronRight className="w-4 h-4 text-orange-500" />
              <h3 className="font-extrabold text-base text-slate-950 dark:text-white">
                {language === 'hi' ? 'अतिरिक्त कार्यकारी परिषद सदस्य' : 'Additional Executive Members'}
              </h3>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
              {executives
                .filter(m => !committeeSections.map(c => c.id).includes(m.committee || ''))
                .map((member) => (
                  <Card 
                    key={member.id} 
                    hoverable 
                    className="p-5 flex flex-col justify-between text-center border border-slate-100 dark:border-slate-800 shadow-sm"
                  >
                    <div className="space-y-3">
                      <img 
                        src={member.photoUrl} 
                        alt={member.name} 
                        referrerPolicy="no-referrer"
                        className="w-18 h-18 rounded-full object-cover mx-auto shadow-md border border-slate-200 dark:border-slate-750 bg-slate-100"
                      />
                      <div className="space-y-1">
                        <span className="inline-block px-2 py-0.5 rounded-full bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 text-[10px] font-black">
                          {member.position}
                        </span>
                        <h4 className="text-sm font-black text-slate-950 dark:text-white leading-tight">
                          {member.name}
                        </h4>
                        <p className="text-[10px] font-bold text-slate-400">
                          {member.department}
                        </p>
                      </div>

                      {member.bio && (
                        <p className="text-[11px] text-slate-500 dark:text-slate-400 leading-relaxed line-clamp-3 pt-1 border-t border-slate-100 dark:border-slate-800/80">
                          {member.bio}
                        </p>
                      )}
                    </div>

                    <div className="flex items-center justify-center gap-1.5 pt-3 border-t border-slate-100 dark:border-slate-850 mt-4">
                      {member.email && (
                        <a href={`mailto:${member.email}`} className="p-1.5 rounded-lg bg-slate-50 dark:bg-slate-850 hover:bg-orange-500 hover:text-white dark:hover:bg-orange-500 text-slate-500 dark:text-slate-400 transition-colors" title="Email">
                          <Mail className="w-3.5 h-3.5" />
                        </a>
                      )}
                      {member.phone && (
                        <a href={`tel:${member.phone}`} className="p-1.5 rounded-lg bg-slate-50 dark:bg-slate-850 hover:bg-orange-500 hover:text-white dark:hover:bg-orange-500 text-slate-500 dark:text-slate-400 transition-colors" title="Call">
                          <Phone className="w-3.5 h-3.5" />
                        </a>
                      )}
                    </div>
                  </Card>
                ))}
            </div>
          </div>
        )}
      </div>

    </div>
  );
};
