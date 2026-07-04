import React, { useState } from 'react';
import { BookOpen, Download, Bookmark, FileText, Search, Sparkles } from 'lucide-react';
import { MagazineIssue } from '../../types';
import { Button } from '../ui/Button';
import { Card, CardContent } from '../ui/Card';
import { Badge } from '../ui/Badge';

export interface MagazinesViewProps {
  magazines: MagazineIssue[];
  onDownload: (mag: MagazineIssue) => void;
  searchQuery: string;
}

export const MagazinesView: React.FC<MagazinesViewProps> = ({
  magazines,
  onDownload,
  searchQuery
}) => {
  const [localSearch, setLocalSearch] = useState('');
  const activeQuery = searchQuery || localSearch;

  const filtered = magazines.filter(m => 
    m.title.toLowerCase().includes(activeQuery.toLowerCase()) || 
    m.titleHindi.includes(activeQuery) ||
    m.issueNumber.toLowerCase().includes(activeQuery.toLowerCase())
  );

  return (
    <div className="space-y-10">
      
      {/* Banner Banner */}
      <div className="bg-gradient-to-r from-amber-700 via-orange-800 to-red-900 rounded-3xl p-8 sm:p-12 text-white shadow-xl relative overflow-hidden">
        <div className="absolute right-0 bottom-0 opacity-15 translate-x-10 translate-y-10 pointer-events-none">
          <BookOpen className="w-96 h-96" />
        </div>
        
        <div className="max-w-2xl space-y-4 relative z-10">
          <Badge variant="saffron" className="bg-amber-500/30 text-amber-200 border-amber-400/30">
            <Sparkles className="w-3 h-3 mr-1" /> ऐतिहासिक धरोहर (Literature Archive)
          </Badge>
          <h1 className="text-3xl sm:text-5xl font-black tracking-tight leading-tight">
            रश्मि पत्रिका (Rashmi Patrika)
          </h1>
          <p className="text-sm sm:text-base text-orange-100 leading-relaxed font-medium">
            ज़किर हुसैन दिल्ली कॉलेज की वार्षिक हिंदी साहित्यिक पत्रिका का संपूर्ण डिजिटल पुस्तकालय। यहाँ से आप विगत एवं वर्तमान सभी अंकों को ऑनलाइन पढ़ सकते हैं या पीडीएफ / ई-पब डाउनलोड कर सकते हैं।
          </p>
        </div>
      </div>

      {/* Search Input Filter */}
      <div className="flex items-center justify-between gap-4 bg-slate-50 dark:bg-slate-900/50 p-4 rounded-2xl border border-slate-200 dark:border-slate-800">
        <div className="relative max-w-md w-full">
          <Search className="absolute left-3.5 top-3 w-4 h-4 text-slate-400" />
          <input
            type="text"
            placeholder="पत्रिका का नाम या अंक खोजें (Search magazine issues)..."
            value={localSearch}
            onChange={(e) => setLocalSearch(e.target.value)}
            className="w-full bg-white dark:bg-slate-800 text-slate-900 dark:text-white pl-10 pr-4 py-2.5 rounded-xl text-xs font-semibold border border-slate-200 dark:border-slate-700 focus:outline-none focus:ring-2 focus:ring-orange-500"
          />
        </div>
        <span className="text-xs font-bold text-slate-500 dark:text-slate-400 shrink-0 hidden sm:inline-block">
          कुल अंक: {filtered.length}
        </span>
      </div>

      {/* Magazines Grid */}
      {filtered.length === 0 ? (
        <div className="text-center py-20 bg-slate-50 dark:bg-slate-900/30 rounded-3xl border border-dashed border-slate-300">
          <FileText className="w-12 h-12 text-slate-400 mx-auto mb-3" />
          <p className="text-sm font-semibold text-slate-600 dark:text-slate-400">कोई पत्रिका नहीं मिली (No publications matching criteria).</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
          {filtered.map((mag) => (
            <Card key={mag.id} hoverable className="flex flex-col h-full bg-white dark:bg-slate-900 border-orange-500/20">
              <div className="h-64 sm:h-72 w-full relative overflow-hidden bg-slate-100 dark:bg-slate-800 shrink-0 group flex items-center justify-center p-4">
                <img 
                  src={mag.coverImage} 
                  alt={mag.title}
                  className="h-full w-auto object-cover rounded-xl shadow-lg group-hover:scale-105 transition-transform duration-500"
                />
                <div className="absolute top-3 left-3">
                  <Badge variant={mag.format === 'pdf' ? 'danger' : 'info'}>
                    {mag.format.toUpperCase()}
                  </Badge>
                </div>
                <div className="absolute bottom-3 right-3 bg-black/70 backdrop-blur-md px-2.5 py-1 rounded-lg text-[10px] text-white font-mono">
                  डाउनलोड: {mag.downloadCount}
                </div>
              </div>

              <CardContent className="p-6 flex flex-col justify-between grow space-y-4">
                <div className="space-y-2">
                  <span className="text-[11px] font-mono uppercase text-orange-600 dark:text-orange-400 font-bold tracking-wider">
                    {mag.issueNumber} • {mag.publicationDate}
                  </span>
                  <h3 className="text-lg font-bold text-slate-900 dark:text-white leading-snug">
                    {mag.title}
                  </h3>
                  <p className="text-xs font-bold text-amber-800 dark:text-amber-300">
                    {mag.titleHindi}
                  </p>
                </div>

                <div className="pt-4 border-t border-slate-100 dark:border-slate-800 flex items-center gap-2">
                  <Button 
                    variant="outline" 
                    size="sm" 
                    className="w-1/2 text-xs font-bold"
                    onClick={() => window.open(mag.fileUrl, '_blank')}
                  >
                    ऑनलाइन पढ़ें
                  </Button>
                  <Button 
                    variant="saffron" 
                    size="sm" 
                    className="w-1/2 text-xs font-bold"
                    onClick={() => onDownload(mag)}
                    leftIcon={<Download className="w-3.5 h-3.5" />}
                  >
                    डाउनलोड
                  </Button>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}

    </div>
  );
};
