import React, { useState } from 'react';
import { Bell, Pin, Calendar, Search, Paperclip, AlertCircle } from 'lucide-react';
import { Notice } from '../../types';
import { Card, CardContent } from '../ui/Card';
import { Badge } from '../ui/Badge';

export const NoticesView: React.FC<{ notices: Notice[] }> = ({ notices }) => {
  const [catFilter, setCatFilter] = useState<'all' | 'announcement' | 'result' | 'notice' | 'RECRUITMENTS'>('all');
  const [searchQuery, setSearchQuery] = useState('');

  // Pinned first, then sorted by date latest
  const sortedAndFiltered = notices
    .filter((n) => {
      // 1. Hide drafts
      if (n.status === 'draft') return false;

      // 2. Category filter
      if (catFilter !== 'all' && n.category !== catFilter) return false;

      // 3. Search query
      if (searchQuery.trim() !== '') {
        const query = searchQuery.toLowerCase();
        const matchesTitle = n.title.toLowerCase().includes(query);
        const matchesContent = n.content.toLowerCase().includes(query);
        const matchesAttachment = n.attachmentName?.toLowerCase().includes(query) || false;
        if (!matchesTitle && !matchesContent && !matchesAttachment) return false;
      }

      return true;
    })
    .sort((a, b) => {
      // Pinned notices go to the top
      if (a.isPinned && !b.isPinned) return -1;
      if (!a.isPinned && b.isPinned) return 1;

      // Otherwise latest date first
      return new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime();
    });

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      
      {/* Header */}
      <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4 border-b dark:border-slate-800 pb-6">
        <div>
          <h1 className="text-3xl font-black text-slate-900 dark:text-white tracking-tight flex items-center gap-3">
            <Bell className="w-8 h-8 text-orange-600 animate-pulse shrink-0" />
            <span>सूचना पट्ट एवं परिणाम (Notice Board)</span>
          </h1>
          <p className="text-xs text-slate-500 mt-1">
            अरुणोदय सभा की सभी आधिकारिक घोषणाएँ, ऑडिशन सर्कुलर, प्रतियोगिता परिणाम एवं भर्तियाँ।
          </p>
        </div>

        <div className="flex gap-2 overflow-x-auto pb-1 w-full md:w-auto">
          {[
            { id: 'all', label: 'सभी (All)' },
            { id: 'announcement', label: 'घोषणाएँ' },
            { id: 'notice', label: 'सर्कुलर' },
            { id: 'result', label: 'परिणाम' },
            { id: 'RECRUITMENTS', label: 'भर्तियाँ' },
          ].map((c) => (
            <button
              key={c.id}
              onClick={() => setCatFilter(c.id as any)}
              className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all shrink-0 cursor-pointer ${
                catFilter === c.id ? 'bg-orange-600 text-white shadow-xs' : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300'
              }`}
            >
              {c.label}
            </button>
          ))}
        </div>
      </div>

      {/* Search Input */}
      <div className="relative">
        <Search className="absolute left-3.5 top-3 w-4 h-4 text-slate-400" />
        <input
          type="text"
          placeholder="सूचना का शीर्षक, विवरण या फ़ाइल नाम खोजें..."
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          className="w-full pl-10 pr-4 py-2.5 bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl text-xs font-semibold outline-none focus:ring-1 focus:ring-orange-500"
        />
      </div>

      {/* Notice List feed */}
      <div className="space-y-4">
        {sortedAndFiltered.length === 0 ? (
          <div className="text-center py-16 bg-slate-50 dark:bg-slate-900/40 rounded-3xl border border-dashed border-slate-200 dark:border-slate-800">
            <p className="text-sm text-slate-400 font-medium">कोई सक्रिय सूचना नहीं मिली।</p>
          </div>
        ) : (
          sortedAndFiltered.map((notice) => (
            <Card key={notice.id} hoverable className={`border-l-4 ${notice.isPinned ? 'border-l-orange-500 bg-orange-50/15 dark:bg-orange-950/5' : 'border-l-slate-400'}`}>
              <CardContent className="p-6 space-y-3">
                <div className="flex items-center justify-between flex-wrap gap-2">
                  <div className="flex items-center gap-1.5 flex-wrap">
                    {notice.isPinned && (
                      <span className="flex items-center gap-1 text-[10px] font-extrabold text-orange-600 bg-orange-100/80 dark:bg-orange-950/60 px-2 py-0.5 rounded-full">
                        <Pin className="w-3 h-3 rotate-45" /> PINNED
                      </span>
                    )}
                    <Badge variant={notice.category === 'result' ? 'success' : notice.category === 'announcement' ? 'saffron' : notice.category === 'RECRUITMENTS' ? 'destructive' : 'info'}>
                      {notice.category.toUpperCase()}
                    </Badge>
                    {notice.priority === 'high' && (
                      <span className="flex items-center gap-0.5 text-[10px] font-bold text-red-600 dark:text-red-400 bg-red-50 dark:bg-red-950/40 px-2 py-0.5 rounded-full border border-red-100 dark:border-red-900/40">
                        <AlertCircle className="w-3 h-3" /> HIGH PRIORITY
                      </span>
                    )}
                  </div>
                  <div className="flex items-center gap-1 text-xs text-slate-400 font-semibold">
                    <Calendar className="w-3.5 h-3.5" />
                    <span>{new Date(notice.createdAt).toLocaleDateString('en-IN')}</span>
                  </div>
                </div>

                <h3 className="text-lg font-extrabold text-slate-900 dark:text-white leading-snug">
                  {notice.title}
                </h3>
                
                <p className="text-xs text-slate-700 dark:text-slate-300 whitespace-pre-wrap leading-relaxed">
                  {notice.content}
                </p>

                {notice.attachmentUrl && (
                  <div className="mt-4 pt-3 border-t border-slate-100 dark:border-slate-800/80 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 bg-slate-50/50 dark:bg-slate-900/40 p-3 rounded-2xl">
                    <div className="flex items-center gap-2 max-w-[250px] sm:max-w-[400px] truncate">
                      <Paperclip className="w-4 h-4 text-orange-500 shrink-0" />
                      <span className="text-xs font-bold text-slate-700 dark:text-slate-300 truncate" title={notice.attachmentName}>
                        {notice.attachmentName || 'संलग्न फ़ाइल (Attachment)'}
                      </span>
                    </div>
                    <div className="flex gap-2 w-full sm:w-auto">
                      <a
                        href={notice.attachmentUrl}
                        download={notice.attachmentName || 'attachment'}
                        className="flex-1 sm:flex-none text-center px-4 py-1.5 bg-orange-600 text-white rounded-xl text-xs font-bold shadow-xs hover:bg-orange-700 transition-colors cursor-pointer"
                      >
                        डाउनलोड करें
                      </a>
                    </div>
                  </div>
                )}
              </CardContent>
            </Card>
          ))
        )}
      </div>

    </div>
  );
};
