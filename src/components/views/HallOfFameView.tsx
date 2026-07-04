import React, { useState, useMemo } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  Trophy, Search, Filter, Calendar, Award, User, BookOpen, 
  ExternalLink, Eye, Trash2, Edit3, Plus, X, Check, Image as ImageIcon, 
  Sparkles, Shield, ChevronRight, Share2, ZoomIn, Download
} from 'lucide-react';
import { HallOfFameEntry, HallOfFameCategory, UserProfile, SocietyEvent } from '../../types';

interface HallOfFameViewProps {
  hofEntries: HallOfFameEntry[];
  hofCategories: HallOfFameCategory[];
  saveHofEntry: (entry: HallOfFameEntry) => Promise<void>;
  deleteHofEntryById: (id: string) => Promise<void>;
  saveHofCategory: (category: HallOfFameCategory) => Promise<void>;
  deleteHofCategoryById: (id: string) => Promise<void>;
  currentUser: UserProfile | null;
  events: SocietyEvent[];
  focusedHofParam: string | null;
  setFocusedHofParam: (id: string | null) => void;
}

export function HallOfFameView({
  hofEntries,
  hofCategories,
  saveHofEntry,
  deleteHofEntryById,
  saveHofCategory,
  deleteHofCategoryById,
  currentUser,
  events,
  focusedHofParam,
  setFocusedHofParam
}: HallOfFameViewProps) {
  // Navigation tabs within HOF: 'view' | 'timeline' | 'admin'
  const [activeSubTab, setActiveSubTab] = useState<'cards' | 'timeline' | 'admin'>('cards');
  
  // Search and filter states
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<string>('all');
  const [selectedSession, setSelectedSession] = useState<string>('all');
  const [selectedEntry, setSelectedEntry] = useState<HallOfFameEntry | null>(() => {
    if (focusedHofParam) {
      return hofEntries.find(e => e.id === focusedHofParam) || null;
    }
    return null;
  });

  // Lightbox zoom state for gallery
  const [activePhotoUrl, setActivePhotoUrl] = useState<string | null>(null);

  // Form states for creating/editing entry
  const [isEditingEntry, setIsEditingEntry] = useState(false);
  const [editingEntryId, setEditingEntryId] = useState<string | null>(null);
  const [formPhotoUrl, setFormPhotoUrl] = useState('');
  const [formFullName, setFormFullName] = useState('');
  const [formCategoryId, setFormCategoryId] = useState('');
  const [formSession, setFormSession] = useState('');
  const [formDepartment, setFormDepartment] = useState('');
  const [formYearSemester, setFormYearSemester] = useState('');
  const [formAwardDescription, setFormAwardDescription] = useState('');
  const [formAchievementSummary, setFormAchievementSummary] = useState('');
  const [formAssociatedEventId, setFormAssociatedEventId] = useState('');
  const [formCertificateId, setFormCertificateId] = useState('');
  const [formGalleryPhotos, setFormGalleryPhotos] = useState<string[]>([]);
  const [newGalleryPhotoUrl, setNewGalleryPhotoUrl] = useState('');
  const [formIsFeatured, setFormIsFeatured] = useState(false);
  const [formIsPublished, setFormIsPublished] = useState(true);

  // Form states for custom category creation
  const [newCategoryName, setNewCategoryName] = useState('');
  const [categoryFormOpen, setCategoryFormOpen] = useState(false);

  // Is current user authorized to manage HOF
  const isAuthorized = useMemo(() => {
    if (!currentUser) return false;
    return ['admin', 'superadmin', 'coordinator', 'faculty'].includes(currentUser.role);
  }, [currentUser]);

  // Synchronize URL focused entry if URL changes
  React.useEffect(() => {
    if (focusedHofParam) {
      const entry = hofEntries.find(e => e.id === focusedHofParam);
      if (entry) setSelectedEntry(entry);
    } else {
      setSelectedEntry(null);
    }
  }, [focusedHofParam, hofEntries]);

  // Handle opening an entry detail
  const handleOpenDetail = (entry: HallOfFameEntry) => {
    setSelectedEntry(entry);
    setFocusedHofParam(entry.id);
  };

  const handleCloseDetail = () => {
    setSelectedEntry(null);
    setFocusedHofParam(null);
  };

  // List of unique sessions for filtering
  const sessionsList = useMemo(() => {
    const sessions = new Set<string>();
    hofEntries.forEach(e => {
      if (e.session) sessions.add(e.session);
    });
    return Array.from(sessions).sort().reverse();
  }, [hofEntries]);

  // Filtering entries logic
  const filteredEntries = useMemo(() => {
    return hofEntries.filter(entry => {
      // If not published, only admins/coordinators can see
      if (!entry.isPublished && !isAuthorized) return false;

      const matchesSearch = entry.fullName.toLowerCase().includes(searchQuery.toLowerCase()) ||
        entry.awardTitle.toLowerCase().includes(searchQuery.toLowerCase()) ||
        entry.department.toLowerCase().includes(searchQuery.toLowerCase()) ||
        entry.achievementSummary.toLowerCase().includes(searchQuery.toLowerCase());
      
      const matchesCategory = selectedCategory === 'all' || entry.categoryId === selectedCategory;
      const matchesSession = selectedSession === 'all' || entry.session === selectedSession;

      return matchesSearch && matchesCategory && matchesSession;
    });
  }, [hofEntries, searchQuery, selectedCategory, selectedSession, isAuthorized]);

  // Featured Honorees
  const featuredEntries = useMemo(() => {
    return hofEntries.filter(e => e.isFeatured && (e.isPublished || isAuthorized));
  }, [hofEntries, isAuthorized]);

  // Timeline entries grouped by Session
  const entriesBySessionTimeline = useMemo(() => {
    const grouped: { [session: string]: HallOfFameEntry[] } = {};
    filteredEntries.forEach(entry => {
      if (!grouped[entry.session]) {
        grouped[entry.session] = [];
      }
      grouped[entry.session].push(entry);
    });
    return Object.keys(grouped).sort().reverse().map(sess => ({
      session: sess,
      entries: grouped[sess]
    }));
  }, [filteredEntries]);

  // Handle entry edit mode
  const startEditEntry = (entry: HallOfFameEntry) => {
    setEditingEntryId(entry.id);
    setFormPhotoUrl(entry.photoUrl);
    setFormFullName(entry.fullName);
    setFormCategoryId(entry.categoryId);
    setFormSession(entry.session);
    setFormDepartment(entry.department);
    setFormYearSemester(entry.yearSemester || '');
    setFormAwardDescription(entry.awardDescription);
    setFormAchievementSummary(entry.achievementSummary);
    setFormAssociatedEventId(entry.associatedEventId || '');
    setFormCertificateId(entry.certificateId || '');
    setFormGalleryPhotos(entry.galleryPhotos || []);
    setFormIsFeatured(entry.isFeatured);
    setFormIsPublished(entry.isPublished);
    setIsEditingEntry(true);
    setActiveSubTab('admin');
  };

  // Reset entry form
  const resetEntryForm = () => {
    setEditingEntryId(null);
    setFormPhotoUrl('');
    setFormFullName('');
    setFormCategoryId(hofCategories[0]?.id || '');
    setFormSession('2025-26');
    setFormDepartment('');
    setFormYearSemester('');
    setFormAwardDescription('');
    setFormAchievementSummary('');
    setFormAssociatedEventId('');
    setFormCertificateId('');
    setFormGalleryPhotos([]);
    setNewGalleryPhotoUrl('');
    setFormIsFeatured(false);
    setFormIsPublished(true);
    setIsEditingEntry(false);
  };

  // Submit Entry Form
  const handleSubmitEntry = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!formFullName || !formCategoryId || !formSession || !formDepartment || !formAwardDescription || !formAchievementSummary) {
      alert('कृपया सभी आवश्यक फ़ील्ड भरें (Please fill all required fields).');
      return;
    }

    const matchedCategory = hofCategories.find(c => c.id === formCategoryId);
    const categoryName = matchedCategory ? matchedCategory.name : 'Custom Award';

    const selectedEvent = events.find(ev => ev.id === formAssociatedEventId);

    const entryData: HallOfFameEntry = {
      id: editingEntryId || `hof-${Date.now()}`,
      photoUrl: formPhotoUrl || 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?w=200&auto=format&fit=crop&q=80',
      fullName: formFullName,
      awardTitle: categoryName,
      categoryId: formCategoryId,
      session: formSession,
      department: formDepartment,
      yearSemester: formYearSemester || undefined,
      awardDescription: formAwardDescription,
      achievementSummary: formAchievementSummary,
      associatedEventId: formAssociatedEventId || undefined,
      associatedEventName: selectedEvent ? selectedEvent.title : undefined,
      certificateId: formCertificateId || undefined,
      galleryPhotos: formGalleryPhotos,
      isFeatured: formIsFeatured,
      isPublished: formIsPublished,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString()
    };

    await saveHofEntry(entryData);
    resetEntryForm();
    setActiveSubTab('cards');
  };

  // Add gallery photo to form array
  const addGalleryPhotoToForm = () => {
    if (newGalleryPhotoUrl) {
      setFormGalleryPhotos(prev => [...prev, newGalleryPhotoUrl]);
      setNewGalleryPhotoUrl('');
    }
  };

  // Remove gallery photo from form array
  const removeGalleryPhotoFromForm = (index: number) => {
    setFormGalleryPhotos(prev => prev.filter((_, idx) => idx !== index));
  };

  // Handle Category Creation
  const handleCreateCategory = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newCategoryName.trim()) return;

    const newCat: HallOfFameCategory = {
      id: `cat-${Date.now()}`,
      name: newCategoryName,
      createdAt: new Date().toISOString()
    };

    await saveHofCategory(newCat);
    setNewCategoryName('');
    setCategoryFormOpen(false);
  };

  return (
    <div className="space-y-12" id="hall-of-fame-view">
      
      {/* 1. HERO SECTION (Visually Majestic Gold/Dark Theme) */}
      <section className="relative overflow-hidden rounded-3xl bg-slate-950 text-white p-8 md:p-12 lg:p-16 border border-amber-500/20 shadow-2xl">
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_top_right,rgba(245,158,11,0.15),transparent_60%)] pointer-events-none" />
        <div className="absolute -bottom-24 -left-24 w-96 h-96 bg-orange-600/5 rounded-full blur-3xl pointer-events-none" />
        
        <div className="relative z-10 max-w-3xl space-y-6">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-amber-500/10 border border-amber-500/30 text-amber-400 text-sm font-semibold tracking-wide uppercase">
            <Trophy className="w-4 h-4 animate-pulse" /> अरुणोदय हॉल ऑफ फेम
          </div>
          
          <h1 className="text-4xl md:text-5xl font-extrabold tracking-tight bg-clip-text text-transparent bg-gradient-to-r from-amber-200 via-amber-400 to-orange-400">
            ARUNODAY Hall of Fame
          </h1>
          
          <p className="text-slate-300 text-lg leading-relaxed font-sans">
            हमारी साहित्यिक सभा के उन असाधारण व्यक्तित्वों और मार्गदर्शकों का सम्मान, जिन्होंने अपनी अद्वितीय प्रतिभा, निरंतर प्रतिबद्धता और उत्कृष्ट नेतृत्व से अरुणोदय को गौरवान्वित किया है।
          </p>

          <div className="pt-2 text-sm font-mono text-amber-500/80 flex flex-wrap gap-x-6 gap-y-2">
            <span>🏆 Outstanding Contributors</span>
            <span>✍️ Award-Winning Poets & Writers</span>
            <span>🏛️ Dedicated Office Bearers</span>
          </div>
        </div>
      </section>

      {/* 2. SUB-TABS NAVIGATION */}
      <div className="flex flex-col sm:flex-row gap-4 justify-between items-center border-b border-slate-200 dark:border-slate-800 pb-4">
        <div className="flex bg-slate-100 dark:bg-slate-900 p-1.5 rounded-xl border border-slate-200/50 dark:border-slate-800/50 w-full sm:w-auto">
          <button
            onClick={() => { setActiveSubTab('cards'); resetEntryForm(); }}
            className={`flex-1 sm:flex-initial flex items-center justify-center gap-2 px-4 py-2 rounded-lg font-medium text-sm transition-all duration-200 ${
              activeSubTab === 'cards' 
                ? 'bg-amber-500 text-white shadow-md' 
                : 'text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white'
            }`}
          >
            <Award className="w-4 h-4" /> सम्मान पत्रक (Honoree Cards)
          </button>
          
          <button
            onClick={() => { setActiveSubTab('timeline'); resetEntryForm(); }}
            className={`flex-1 sm:flex-initial flex items-center justify-center gap-2 px-4 py-2 rounded-lg font-medium text-sm transition-all duration-200 ${
              activeSubTab === 'timeline' 
                ? 'bg-amber-500 text-white shadow-md' 
                : 'text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white'
            }`}
          >
            <Calendar className="w-4 h-4" /> सम्मान समयरेखा (Timeline)
          </button>

          {isAuthorized && (
            <button
              onClick={() => setActiveSubTab('admin')}
              className={`flex-1 sm:flex-initial flex items-center justify-center gap-2 px-4 py-2 rounded-lg font-medium text-sm transition-all duration-200 ${
                activeSubTab === 'admin' 
                  ? 'bg-orange-600 text-white shadow-md' 
                  : 'text-orange-600 dark:text-orange-400 hover:bg-orange-500/10'
              }`}
            >
              <Shield className="w-4 h-4" /> प्रबंधन (Admin Panel)
            </button>
          )}
        </div>

        {/* Floating Add Honoree Quick Action for Admins */}
        {isAuthorized && activeSubTab !== 'admin' && (
          <button
            onClick={() => {
              resetEntryForm();
              setActiveSubTab('admin');
            }}
            className="flex items-center gap-2 px-4 py-2 rounded-xl bg-orange-600 hover:bg-orange-700 text-white text-sm font-semibold transition-all duration-200 shadow-lg hover:shadow-orange-500/20 w-full sm:w-auto justify-center"
          >
            <Plus className="w-4 h-4" /> प्रविष्टि जोड़ें (Add Honoree)
          </button>
        )}
      </div>

      {/* 3. FEATURED HIGHLIGHTS SLIDER / GRID (Only in Cards View) */}
      {activeSubTab === 'cards' && featuredEntries.length > 0 && (
        <div className="space-y-4">
          <div className="flex items-center gap-2 text-amber-500 dark:text-amber-400 font-bold uppercase tracking-wider text-xs">
            <Sparkles className="w-4 h-4 text-amber-500 animate-spin" /> प्रमुख सम्मान (Featured Honorees)
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {featuredEntries.map(entry => (
              <div 
                key={`featured-${entry.id}`}
                className="group relative overflow-hidden rounded-2xl bg-gradient-to-br from-amber-500/5 to-orange-500/5 dark:from-amber-500/10 dark:to-orange-500/10 border border-amber-500/30 p-6 flex flex-col md:flex-row gap-6 shadow-xl transition-all duration-300 hover:border-amber-500 hover:shadow-amber-500/5 cursor-pointer"
                onClick={() => handleOpenDetail(entry)}
              >
                <div className="absolute top-3 right-3 bg-amber-500/10 border border-amber-500/30 rounded-full px-2 py-0.5 text-[10px] font-bold text-amber-400 tracking-wide flex items-center gap-1">
                  ★ FEATURED
                </div>

                <div className="relative shrink-0 mx-auto md:mx-0 w-28 h-28 md:w-32 md:h-32 rounded-xl overflow-hidden border-2 border-amber-400/50 shadow-lg group-hover:scale-105 transition-transform duration-300">
                  <img 
                    src={entry.photoUrl} 
                    alt={entry.fullName} 
                    className="w-full h-full object-cover"
                    onError={(e) => {
                      (e.target as HTMLImageElement).src = 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?w=200&auto=format&fit=crop&q=80';
                    }}
                  />
                </div>

                <div className="flex flex-col justify-between grow space-y-3 text-center md:text-left">
                  <div className="space-y-1">
                    <div className="text-amber-600 dark:text-amber-400 font-mono text-xs font-semibold tracking-widest uppercase">
                      {entry.awardTitle}
                    </div>
                    <h3 className="text-xl font-bold tracking-tight text-slate-900 dark:text-white group-hover:text-amber-500 transition-colors">
                      {entry.fullName}
                    </h3>
                    <p className="text-slate-500 dark:text-slate-400 text-xs font-medium">
                      {entry.department} • {entry.session}
                    </p>
                  </div>

                  <p className="text-slate-600 dark:text-slate-300 text-sm line-clamp-2 italic">
                    "{entry.awardDescription}"
                  </p>

                  <div className="flex items-center justify-center md:justify-start gap-3 pt-2 text-xs font-bold text-amber-500">
                    <span>पूरा विवरण पढ़ें (Read Biography)</span>
                    <ChevronRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* 4. MAIN INTERACTIVE FILTERING & VIEW CONTROLS */}
      {activeSubTab !== 'admin' && (
        <div className="bg-slate-50 dark:bg-slate-900/50 rounded-2xl p-4 border border-slate-200/60 dark:border-slate-800/60 space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            {/* Search Input */}
            <div className="relative">
              <Search className="absolute left-3 top-2.5 h-4.5 w-4.5 text-slate-400" />
              <input
                type="text"
                placeholder="नाम, पुरस्कार या विभाग से खोजें..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="pl-10 pr-4 py-2 w-full rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-950 text-slate-800 dark:text-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-amber-500"
              />
            </div>

            {/* Category Filter */}
            <div className="relative">
              <select
                value={selectedCategory}
                onChange={(e) => setSelectedCategory(e.target.value)}
                className="pl-3 pr-8 py-2 w-full rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-950 text-slate-800 dark:text-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-amber-500 appearance-none cursor-pointer"
              >
                <option value="all">सभी श्रेणियाँ (All Categories)</option>
                {hofCategories.map(cat => (
                  <option key={cat.id} value={cat.id}>{cat.name}</option>
                ))}
              </select>
              <Filter className="absolute right-3 top-3 h-4 w-4 text-slate-400 pointer-events-none" />
            </div>

            {/* Session Filter */}
            <div className="relative">
              <select
                value={selectedSession}
                onChange={(e) => setSelectedSession(e.target.value)}
                className="pl-3 pr-8 py-2 w-full rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-950 text-slate-800 dark:text-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-amber-500 appearance-none cursor-pointer"
              >
                <option value="all">सभी अकादमिक सत्र (All Sessions)</option>
                {sessionsList.map(sess => (
                  <option key={sess} value={sess}>{sess}</option>
                ))}
              </select>
              <Calendar className="absolute right-3 top-3 h-4 w-4 text-slate-400 pointer-events-none" />
            </div>
          </div>
        </div>
      )}

      {/* 5. HONOREE CARDS GRID */}
      {activeSubTab === 'cards' && (
        <div className="space-y-6">
          {filteredEntries.length === 0 ? (
            <div className="text-center py-16 bg-slate-50 dark:bg-slate-900 rounded-3xl border border-dashed border-slate-200 dark:border-slate-800">
              <Trophy className="w-12 h-12 text-slate-300 dark:text-slate-700 mx-auto mb-4" />
              <h3 className="text-lg font-bold text-slate-700 dark:text-slate-300">कोई प्रविष्टि नहीं मिली (No honorees found)</h3>
              <p className="text-slate-500 text-sm mt-1">कृपया अपनी खोज या फ़िल्टर बदलें।</p>
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
              {filteredEntries.map(entry => (
                <div 
                  key={entry.id}
                  className="group relative bg-white dark:bg-slate-950 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-md hover:shadow-xl transition-all duration-300 flex flex-col justify-between overflow-hidden cursor-pointer"
                  onClick={() => handleOpenDetail(entry)}
                >
                  {/* Card Ribbon / Decoration */}
                  <div className="h-1.5 bg-gradient-to-r from-amber-400 to-orange-500 w-full" />
                  
                  {/* Unpublished Indicator */}
                  {!entry.isPublished && (
                    <div className="absolute top-4 right-4 bg-red-500 text-white text-[10px] font-bold px-2 py-0.5 rounded-full tracking-wider z-10">
                      DRAFT (अप्रकाशित)
                    </div>
                  )}

                  <div className="p-6 space-y-4">
                    {/* Top Section with Image and Quick Metadata */}
                    <div className="flex items-center gap-4">
                      <div className="relative w-16 h-16 rounded-xl overflow-hidden border-2 border-amber-500/30 group-hover:border-amber-500 transition-colors shrink-0">
                        <img 
                          src={entry.photoUrl} 
                          alt={entry.fullName} 
                          className="w-full h-full object-cover"
                          onError={(e) => {
                            (e.target as HTMLImageElement).src = 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?w=200&auto=format&fit=crop&q=80';
                          }}
                        />
                      </div>
                      <div className="space-y-0.5 min-w-0">
                        <span className="inline-block text-[10px] font-bold text-amber-600 dark:text-amber-400 tracking-wider uppercase truncate max-w-full">
                          {entry.awardTitle}
                        </span>
                        <h4 className="text-base font-bold text-slate-900 dark:text-white truncate">
                          {entry.fullName}
                        </h4>
                        <p className="text-xs text-slate-500 dark:text-slate-400 font-mono">
                          सत्र (Session): {entry.session}
                        </p>
                      </div>
                    </div>

                    <p className="text-slate-600 dark:text-slate-300 text-xs line-clamp-3 italic">
                      "{entry.awardDescription}"
                    </p>

                    <div className="border-t border-slate-100 dark:border-slate-800 pt-3 flex items-center justify-between">
                      <span className="text-[11px] text-slate-400 dark:text-slate-500 font-medium truncate max-w-[65%]">
                        {entry.department}
                      </span>
                      <button 
                        onClick={(e) => {
                          e.stopPropagation();
                          handleOpenDetail(entry);
                        }}
                        className="text-xs font-bold text-amber-500 hover:text-amber-600 dark:hover:text-amber-400 flex items-center gap-1 transition-colors"
                      >
                        <Eye className="w-3.5 h-3.5" /> विवरण (Details)
                      </button>
                    </div>
                  </div>

                  {/* Inline Admin Edit/Delete Buttons */}
                  {isAuthorized && (
                    <div className="px-6 py-3 bg-slate-50 dark:bg-slate-900/50 border-t border-slate-100 dark:border-slate-800 flex justify-end gap-3" onClick={e => e.stopPropagation()}>
                      <button 
                        onClick={() => startEditEntry(entry)}
                        className="p-1.5 text-slate-500 hover:text-blue-500 dark:text-slate-400 dark:hover:text-blue-400 hover:bg-blue-500/10 rounded-lg transition-colors"
                        title="संपादन करें (Edit)"
                      >
                        <Edit3 className="w-4 h-4" />
                      </button>
                      <button 
                        onClick={() => {
                          if (confirm('क्या आप सचमुच इस सम्मान प्रविष्टि को हटाना चाहते हैं?')) {
                            deleteHofEntryById(entry.id);
                          }
                        }}
                        className="p-1.5 text-slate-500 hover:text-red-500 dark:text-slate-400 dark:hover:text-red-400 hover:bg-red-500/10 rounded-lg transition-colors"
                        title="हटाएं (Delete)"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* 6. TIMELINE VIEW */}
      {activeSubTab === 'timeline' && (
        <div className="space-y-12">
          {entriesBySessionTimeline.length === 0 ? (
            <div className="text-center py-16 bg-slate-50 dark:bg-slate-900 rounded-3xl border border-dashed border-slate-200 dark:border-slate-800">
              <Calendar className="w-12 h-12 text-slate-300 dark:text-slate-700 mx-auto mb-4" />
              <h3 className="text-lg font-bold text-slate-700 dark:text-slate-300">समयरेखा खाली है (Timeline is empty)</h3>
              <p className="text-slate-500 text-sm mt-1">कोई मेल खाती हुई सम्मान प्रविष्टि नहीं है।</p>
            </div>
          ) : (
            <div className="relative border-l-2 border-amber-500/40 dark:border-amber-500/20 pl-6 ml-4 md:ml-12 space-y-12">
              {entriesBySessionTimeline.map((group, gIdx) => (
                <div key={group.session} className="relative">
                  {/* Timeline Badge */}
                  <div className="absolute -left-[35px] top-0.5 bg-amber-500 text-white font-mono font-bold text-xs px-2.5 py-1 rounded-full border-4 border-white dark:border-slate-950 shadow">
                    {group.session}
                  </div>

                  <div className="space-y-6 pt-8">
                    <h3 className="text-xl font-black text-slate-900 dark:text-white font-mono tracking-wide flex items-center gap-2">
                      <Trophy className="w-5 h-5 text-amber-500" /> अकादमिक सत्र (Academic Session) {group.session}
                    </h3>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                      {group.entries.map(entry => (
                        <div 
                          key={`timeline-${entry.id}`}
                          className="bg-white dark:bg-slate-950 rounded-2xl p-5 border border-slate-200 dark:border-slate-800 shadow-sm flex gap-4 hover:border-amber-500/50 transition-colors cursor-pointer"
                          onClick={() => handleOpenDetail(entry)}
                        >
                          <img 
                            src={entry.photoUrl} 
                            alt={entry.fullName}
                            className="w-14 h-14 rounded-lg object-cover border border-amber-500/20 shrink-0"
                            onError={(e) => {
                              (e.target as HTMLImageElement).src = 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?w=200&auto=format&fit=crop&q=80';
                            }}
                          />
                          <div className="min-w-0">
                            <span className="text-[10px] font-bold text-amber-600 dark:text-amber-400 tracking-wider uppercase block">
                              {entry.awardTitle}
                            </span>
                            <h4 className="text-base font-bold text-slate-900 dark:text-white truncate">
                              {entry.fullName}
                            </h4>
                            <p className="text-slate-500 dark:text-slate-400 text-xs truncate">
                              {entry.department}
                            </p>
                            <p className="text-slate-600 dark:text-slate-300 text-xs line-clamp-2 mt-2 italic">
                              "{entry.awardDescription}"
                            </p>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* 7. SECURE ADMIN CONTROLS SECTION */}
      {isAuthorized && activeSubTab === 'admin' && (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          
          {/* Main Honoree Form */}
          <div className="lg:col-span-2 bg-white dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-3xl p-6 md:p-8 shadow-xl space-y-6">
            <div className="flex items-center justify-between border-b border-slate-100 dark:border-slate-800 pb-4">
              <h3 className="text-xl font-bold tracking-tight text-slate-900 dark:text-white flex items-center gap-2">
                <Trophy className="w-5 h-5 text-amber-500" />
                {editingEntryId ? 'प्रविष्टि संपादित करें (Edit Entry)' : 'हॉल ऑफ फेम प्रविष्टि जोड़ें (Add HOF Entry)'}
              </h3>
              {editingEntryId && (
                <button 
                  onClick={resetEntryForm}
                  className="px-3 py-1 text-xs text-slate-500 hover:text-slate-900 dark:hover:text-white bg-slate-100 dark:bg-slate-900 rounded-lg transition-colors"
                >
                  रद्द करें (Cancel)
                </button>
              )}
            </div>

            <form onSubmit={handleSubmitEntry} className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {/* Full Name */}
                <div className="space-y-1.5">
                  <label className="text-xs font-bold text-slate-700 dark:text-slate-300">
                    पूरा नाम (Full Name) *
                  </label>
                  <input
                    type="text"
                    required
                    value={formFullName}
                    onChange={(e) => setFormFullName(e.target.value)}
                    placeholder="जैसे: अरुण कुमार तिवारी"
                    className="w-full px-3 py-2 text-sm rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-950 text-slate-800 dark:text-slate-200 focus:outline-none focus:ring-2 focus:ring-amber-500"
                  />
                </div>

                {/* Award Category Selection */}
                <div className="space-y-1.5">
                  <label className="text-xs font-bold text-slate-700 dark:text-slate-300">
                    पुरस्कार श्रेणी (Award Category) *
                  </label>
                  <select
                    required
                    value={formCategoryId}
                    onChange={(e) => setFormCategoryId(e.target.value)}
                    className="w-full px-3 py-2 text-sm rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-950 text-slate-800 dark:text-slate-200 focus:outline-none focus:ring-2 focus:ring-amber-500 cursor-pointer"
                  >
                    <option value="">श्रेणी चुनें (Select Category)</option>
                    {hofCategories.map(cat => (
                      <option key={cat.id} value={cat.id}>{cat.name}</option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                {/* Academic Session */}
                <div className="space-y-1.5">
                  <label className="text-xs font-bold text-slate-700 dark:text-slate-300">
                    अकादमिक सत्र (Academic Session) *
                  </label>
                  <input
                    type="text"
                    required
                    value={formSession}
                    onChange={(e) => setFormSession(e.target.value)}
                    placeholder="जैसे: 2025-26"
                    className="w-full px-3 py-2 text-sm rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-950 text-slate-800 dark:text-slate-200 focus:outline-none focus:ring-2 focus:ring-amber-500"
                  />
                </div>

                {/* Department */}
                <div className="space-y-1.5">
                  <label className="text-xs font-bold text-slate-700 dark:text-slate-300">
                    विभाग (Department) *
                  </label>
                  <input
                    type="text"
                    required
                    value={formDepartment}
                    onChange={(e) => setFormDepartment(e.target.value)}
                    placeholder="जैसे: Department of Hindi"
                    className="w-full px-3 py-2 text-sm rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-950 text-slate-800 dark:text-slate-200 focus:outline-none focus:ring-2 focus:ring-amber-500"
                  />
                </div>

                {/* Year / Semester */}
                <div className="space-y-1.5">
                  <label className="text-xs font-bold text-slate-700 dark:text-slate-300">
                    वर्ष / सेमेस्टर (Year / Semester)
                  </label>
                  <input
                    type="text"
                    value={formYearSemester}
                    onChange={(e) => setFormYearSemester(e.target.value)}
                    placeholder="जैसे: 3rd Year / 6th Semester"
                    className="w-full px-3 py-2 text-sm rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-950 text-slate-800 dark:text-slate-200 focus:outline-none focus:ring-2 focus:ring-amber-500"
                  />
                </div>
              </div>

              {/* Photo URL */}
              <div className="space-y-1.5">
                <label className="text-xs font-bold text-slate-700 dark:text-slate-300 flex items-center gap-1">
                  <ImageIcon className="w-3.5 h-3.5" /> चित्र यूआरएल (Photo URL)
                </label>
                <input
                  type="url"
                  value={formPhotoUrl}
                  onChange={(e) => setFormPhotoUrl(e.target.value)}
                  placeholder="https://images.unsplash.com/..."
                  className="w-full px-3 py-2 text-sm rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-950 text-slate-800 dark:text-slate-200 focus:outline-none focus:ring-2 focus:ring-amber-500"
                />
              </div>

              {/* Award Description (For card summary / quote) */}
              <div className="space-y-1.5">
                <label className="text-xs font-bold text-slate-700 dark:text-slate-300">
                  पुरस्कार संक्षिप्त विवरण / प्रशस्ति (Award Description / Citation) *
                </label>
                <textarea
                  required
                  rows={2}
                  value={formAwardDescription}
                  onChange={(e) => setFormAwardDescription(e.target.value)}
                  placeholder="सम्मान प्रशस्ति या उद्धरण लिखें..."
                  className="w-full px-3 py-2 text-sm rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-950 text-slate-800 dark:text-slate-200 focus:outline-none focus:ring-2 focus:ring-amber-500"
                />
              </div>

              {/* Achievement Summary */}
              <div className="space-y-1.5">
                <label className="text-xs font-bold text-slate-700 dark:text-slate-300">
                  विस्तृत उपलब्धियां (Detailed Achievement Summary / Biography) *
                </label>
                <textarea
                  required
                  rows={5}
                  value={formAchievementSummary}
                  onChange={(e) => setFormAchievementSummary(e.target.value)}
                  placeholder="अरुणोदय साहित्यिक सभा में इनके योगदान, आयोजित प्रमुख कार्यक्रमों और साहित्य के क्षेत्र में प्राप्त उपलब्धियों का विस्तृत विवरण लिखें..."
                  className="w-full px-3 py-2 text-sm rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-950 text-slate-800 dark:text-slate-200 focus:outline-none focus:ring-2 focus:ring-amber-500"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {/* Associated Event */}
                <div className="space-y-1.5">
                  <label className="text-xs font-bold text-slate-700 dark:text-slate-300">
                    संबंधित कार्यक्रम (Associated Event)
                  </label>
                  <select
                    value={formAssociatedEventId}
                    onChange={(e) => setFormAssociatedEventId(e.target.value)}
                    className="w-full px-3 py-2 text-sm rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-950 text-slate-800 dark:text-slate-200 focus:outline-none focus:ring-2 focus:ring-amber-500 cursor-pointer"
                  >
                    <option value="">कोई नहीं (None)</option>
                    {events.map(ev => (
                      <option key={ev.id} value={ev.id}>{ev.title}</option>
                    ))}
                  </select>
                </div>

                {/* Certificate ID */}
                <div className="space-y-1.5">
                  <label className="text-xs font-bold text-slate-700 dark:text-slate-300">
                    प्रमाण पत्र संख्या (Certificate ID)
                  </label>
                  <input
                    type="text"
                    value={formCertificateId}
                    onChange={(e) => setFormCertificateId(e.target.value)}
                    placeholder="जैसे: CERT-HOF-001"
                    className="w-full px-3 py-2 text-sm rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-950 text-slate-800 dark:text-slate-200 focus:outline-none focus:ring-2 focus:ring-amber-500"
                  />
                </div>
              </div>

              {/* Gallery Photos Upload Field */}
              <div className="space-y-2 border-t border-slate-100 dark:border-slate-800 pt-4">
                <label className="text-xs font-bold text-slate-700 dark:text-slate-300 flex items-center gap-1">
                  <ImageIcon className="w-3.5 h-3.5" /> अतिरिक्त गैलरी चित्र (Gallery Photos for Lightbox)
                </label>
                <div className="flex gap-2">
                  <input
                    type="url"
                    value={newGalleryPhotoUrl}
                    onChange={(e) => setNewGalleryPhotoUrl(e.target.value)}
                    placeholder="https://images.unsplash.com/..."
                    className="grow px-3 py-1.5 text-sm rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-950 text-slate-800 dark:text-slate-200 focus:outline-none"
                  />
                  <button
                    type="button"
                    onClick={addGalleryPhotoToForm}
                    className="px-3 py-1.5 bg-slate-100 dark:bg-slate-900 hover:bg-slate-200 hover:dark:bg-slate-800 rounded-xl text-xs font-bold text-slate-700 dark:text-slate-300 transition-colors shrink-0"
                  >
                    जोड़ें (Add)
                  </button>
                </div>

                {formGalleryPhotos.length > 0 && (
                  <div className="flex flex-wrap gap-2 pt-2">
                    {formGalleryPhotos.map((p, idx) => (
                      <div key={idx} className="relative w-12 h-12 rounded-lg overflow-hidden border border-slate-200 dark:border-slate-800 group">
                        <img src={p} className="w-full h-full object-cover" />
                        <button
                          type="button"
                          onClick={() => removeGalleryPhotoFromForm(idx)}
                          className="absolute inset-0 bg-black/60 opacity-0 group-hover:opacity-100 flex items-center justify-center text-white transition-opacity"
                        >
                          <X className="w-4 h-4" />
                        </button>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              {/* Flags: Featured / Published */}
              <div className="flex flex-wrap gap-6 pt-4 border-t border-slate-100 dark:border-slate-800">
                <label className="inline-flex items-center gap-2 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={formIsFeatured}
                    onChange={(e) => setFormIsFeatured(e.target.checked)}
                    className="rounded text-amber-500 focus:ring-amber-500 w-4 h-4"
                  />
                  <span className="text-xs font-bold text-slate-700 dark:text-slate-300">
                    प्रमुख सम्मान में प्रदर्शित करें (Feature in Highlights)
                  </span>
                </label>

                <label className="inline-flex items-center gap-2 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={formIsPublished}
                    onChange={(e) => setFormIsPublished(e.target.checked)}
                    className="rounded text-amber-500 focus:ring-amber-500 w-4 h-4"
                  />
                  <span className="text-xs font-bold text-slate-700 dark:text-slate-300">
                    सार्वजनिक रूप से प्रकाशित करें (Publish immediately)
                  </span>
                </label>
              </div>

              {/* Form Buttons */}
              <div className="pt-4 flex gap-3">
                <button
                  type="submit"
                  className="px-6 py-2 rounded-xl bg-orange-600 hover:bg-orange-700 text-white font-bold text-sm transition-all duration-200 shadow"
                >
                  {editingEntryId ? 'अद्यतन करें (Update Entry)' : 'सहेजें (Save HOF Entry)'}
                </button>
                <button
                  type="button"
                  onClick={resetEntryForm}
                  className="px-6 py-2 rounded-xl bg-slate-100 dark:bg-slate-900 hover:bg-slate-200 text-slate-700 dark:text-slate-300 font-bold text-sm transition-all duration-200"
                >
                  रद्द करें / साफ़ करें (Reset)
                </button>
              </div>
            </form>
          </div>

          {/* Award Categories List & Creation Panel */}
          <div className="space-y-6">
            
            {/* Custom Category Form Trigger */}
            <div className="bg-white dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-3xl p-6 shadow-xl space-y-4">
              <h4 className="text-lg font-bold text-slate-900 dark:text-white flex items-center gap-2 border-b border-slate-100 dark:border-slate-800 pb-3">
                <Award className="w-5 h-5 text-amber-500" /> पुरस्कार श्रेणियां (Award Categories)
              </h4>

              {/* Categories list */}
              <div className="space-y-2 max-h-80 overflow-y-auto pr-1">
                {hofCategories.map(cat => (
                  <div 
                    key={cat.id} 
                    className="flex justify-between items-center p-3 rounded-xl bg-slate-50 dark:bg-slate-900 border border-slate-100 dark:border-slate-850"
                  >
                    <span className="text-xs font-bold text-slate-800 dark:text-slate-200">
                      {cat.name}
                    </span>
                    
                    {/* Delete category is allowed if it's dynamic */}
                    {cat.id.startsWith('cat-') && cat.id !== 'cat-pres' && cat.id !== 'cat-sec' && (
                      <button
                        onClick={async () => {
                          if (confirm('क्या आप सचमुच इस श्रेणी को हटाना चाहते हैं?')) {
                            await deleteHofCategoryById(cat.id);
                          }
                        }}
                        className="text-slate-400 hover:text-red-500 p-1 rounded transition-colors"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    )}
                  </div>
                ))}
              </div>

              {/* Category creation */}
              {!categoryFormOpen ? (
                <button
                  onClick={() => setCategoryFormOpen(true)}
                  className="w-full flex items-center justify-center gap-2 px-4 py-2 bg-slate-100 hover:bg-slate-200 dark:bg-slate-900 hover:dark:bg-slate-850 rounded-xl text-xs font-bold text-slate-700 dark:text-slate-300 transition-colors"
                >
                  <Plus className="w-4 h-4" /> नई पुरस्कार श्रेणी बनाएं (New Category)
                </button>
              ) : (
                <form onSubmit={handleCreateCategory} className="space-y-3 pt-2">
                  <div className="space-y-1.5">
                    <label className="text-[10px] font-bold text-slate-400">
                      श्रेणी का नाम (Category Name) *
                    </label>
                    <input
                      type="text"
                      required
                      value={newCategoryName}
                      onChange={(e) => setNewCategoryName(e.target.value)}
                      placeholder="जैसे: Outstanding Treasurer"
                      className="w-full px-3 py-1.5 text-xs rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-950 text-slate-800 dark:text-slate-200 focus:outline-none focus:ring-1 focus:ring-amber-500"
                    />
                  </div>
                  <div className="flex gap-2">
                    <button
                      type="submit"
                      className="grow px-3 py-1.5 bg-orange-600 hover:bg-orange-700 text-white rounded-xl text-[11px] font-bold transition-colors"
                    >
                      सहेजें (Save)
                    </button>
                    <button
                      type="button"
                      onClick={() => setCategoryFormOpen(false)}
                      className="px-3 py-1.5 bg-slate-100 dark:bg-slate-900 text-slate-700 dark:text-slate-300 hover:bg-slate-200 rounded-xl text-[11px] font-bold transition-colors"
                    >
                      रद्द करें (Cancel)
                    </button>
                  </div>
                </form>
              )}
            </div>

          </div>

        </div>
      )}

      {/* 8. HONOREE PROFILE LIGHTBOX / MODAL DETAILS POPUP */}
      <AnimatePresence>
        {selectedEntry && (
          <motion.div 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-slate-950/80 backdrop-blur-sm z-50 flex items-center justify-center p-4 overflow-y-auto"
            onClick={handleCloseDetail}
          >
            <motion.div 
              initial={{ scale: 0.95, y: 15 }}
              animate={{ scale: 1, y: 0 }}
              exit={{ scale: 0.95, y: 15 }}
              transition={{ type: "spring", damping: 25, stiffness: 350 }}
              className="bg-white dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-3xl w-full max-w-2xl overflow-hidden shadow-2xl relative"
              onClick={e => e.stopPropagation()}
            >
              {/* Header Ribbon Decoration */}
              <div className="h-2 bg-gradient-to-r from-amber-400 via-orange-500 to-amber-400" />

              {/* Close Button */}
              <button 
                onClick={handleCloseDetail}
                className="absolute top-4 right-4 p-2 bg-slate-100 hover:bg-slate-200 dark:bg-slate-900 dark:hover:bg-slate-850 rounded-full text-slate-500 hover:text-slate-950 dark:hover:text-white transition-colors z-10 shadow"
              >
                <X className="w-5 h-5" />
              </button>

              <div className="p-6 md:p-8 space-y-6 max-h-[85vh] overflow-y-auto scrollbar-thin">
                {/* Profile Top Summary Block */}
                <div className="flex flex-col sm:flex-row items-center sm:items-start gap-6 border-b border-slate-100 dark:border-slate-800 pb-6">
                  {/* Portrait with golden glow */}
                  <div className="relative w-32 h-32 rounded-2xl overflow-hidden border-4 border-amber-500/30 shadow-lg shrink-0">
                    <img 
                      src={selectedEntry.photoUrl} 
                      alt={selectedEntry.fullName} 
                      className="w-full h-full object-cover"
                      onError={(e) => {
                        (e.target as HTMLImageElement).src = 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?w=200&auto=format&fit=crop&q=80';
                      }}
                    />
                  </div>

                  {/* Metadata fields */}
                  <div className="text-center sm:text-left space-y-2 grow min-w-0">
                    <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-amber-500/10 border border-amber-500/30 text-amber-600 dark:text-amber-400 text-xs font-bold tracking-wider uppercase font-mono">
                      <Trophy className="w-3.5 h-3.5" /> {selectedEntry.awardTitle}
                    </div>

                    <h2 className="text-2xl md:text-3xl font-extrabold tracking-tight text-slate-900 dark:text-white">
                      {selectedEntry.fullName}
                    </h2>

                    <div className="space-y-1 text-sm text-slate-500 dark:text-slate-400 font-medium">
                      <p className="flex items-center justify-center sm:justify-start gap-1.5">
                        <Calendar className="w-4 h-4 text-slate-400" /> अकादमिक सत्र (Academic Session): {selectedEntry.session}
                      </p>
                      <p className="flex items-center justify-center sm:justify-start gap-1.5">
                        <User className="w-4 h-4 text-slate-400" /> {selectedEntry.department}
                      </p>
                      {selectedEntry.yearSemester && (
                        <p className="flex items-center justify-center sm:justify-start gap-1.5 text-xs text-amber-500 font-mono">
                          🎓 {selectedEntry.yearSemester}
                        </p>
                      )}
                    </div>
                  </div>
                </div>

                {/* Citation (Award Description) */}
                <div className="bg-slate-50 dark:bg-slate-900 rounded-2xl p-5 border border-amber-500/10 italic text-slate-700 dark:text-slate-300 text-sm leading-relaxed text-center relative">
                  <span className="absolute top-2 left-3 text-4xl text-amber-500/20 font-serif">“</span>
                  "{selectedEntry.awardDescription}"
                  <span className="absolute bottom-1 right-3 text-4xl text-amber-500/20 font-serif">”</span>
                </div>

                {/* Achievements Biography Box */}
                <div className="space-y-3">
                  <h4 className="text-sm font-bold text-slate-900 dark:text-white uppercase tracking-wider border-l-4 border-amber-500 pl-2">
                    उपलब्धियां एवं योगदान (Achievements & Contribution)
                  </h4>
                  <p className="text-slate-600 dark:text-slate-300 text-sm leading-relaxed whitespace-pre-wrap font-sans">
                    {selectedEntry.achievementSummary}
                  </p>
                </div>

                {/* Associated Event Link & Certificate Section */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 border-t border-slate-150 dark:border-slate-800 pt-5">
                  
                  {/* Event Reference */}
                  <div className="space-y-1">
                    <span className="text-xs text-slate-400 font-bold block">संबंधित कार्यक्रम (Event)</span>
                    {selectedEntry.associatedEventId ? (
                      <span className="inline-flex items-center gap-1.5 text-sm text-slate-700 dark:text-slate-300 font-semibold bg-slate-100 dark:bg-slate-900 px-3 py-1.5 rounded-xl border border-slate-200/40">
                        <BookOpen className="w-4 h-4 text-amber-500" />
                        {selectedEntry.associatedEventName || 'Arunoday Event'}
                      </span>
                    ) : (
                      <span className="text-slate-500 dark:text-slate-400 text-xs italic block">कोई प्रत्यक्ष लिंक नहीं</span>
                    )}
                  </div>

                  {/* Verifiable Certificate */}
                  <div className="space-y-1">
                    <span className="text-xs text-slate-400 font-bold block">प्रमाण पत्र सत्यापन (Certificate)</span>
                    {selectedEntry.certificateId ? (
                      <a 
                        href={`/verify-certificate?id=${selectedEntry.certificateId}`}
                        onClick={(e) => {
                          e.preventDefault();
                          // Take them to verification view
                          window.history.pushState(null, '', `/verify-certificate?id=${selectedEntry.certificateId}`);
                          window.dispatchEvent(new Event('popstate'));
                        }}
                        className="inline-flex items-center gap-1.5 text-sm text-amber-500 hover:text-amber-600 dark:hover:text-amber-400 font-bold bg-amber-500/5 hover:bg-amber-500/10 px-3 py-1.5 rounded-xl border border-amber-500/20 transition-all cursor-pointer"
                      >
                        <Award className="w-4 h-4 text-amber-500" />
                        {selectedEntry.certificateId} <ExternalLink className="w-3 h-3" />
                      </a>
                    ) : (
                      <span className="text-slate-500 dark:text-slate-400 text-xs italic block">प्रदान नहीं किया गया</span>
                    )}
                  </div>
                </div>

                {/* Related Photos Lightbox Gallery */}
                {selectedEntry.galleryPhotos && selectedEntry.galleryPhotos.length > 0 && (
                  <div className="space-y-3 border-t border-slate-150 dark:border-slate-800 pt-5">
                    <h4 className="text-xs font-bold text-slate-900 dark:text-white uppercase tracking-wider">
                      गैलरी यादें (Gallery Memories)
                    </h4>
                    <div className="flex flex-wrap gap-3">
                      {selectedEntry.galleryPhotos.map((url, index) => (
                        <div 
                          key={index} 
                          className="relative w-20 h-20 rounded-xl overflow-hidden border border-slate-200 dark:border-slate-800 group cursor-zoom-in"
                          onClick={() => setActivePhotoUrl(url)}
                        >
                          <img src={url} className="w-full h-full object-cover transition-transform group-hover:scale-110" />
                          <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 flex items-center justify-center text-white transition-opacity">
                            <ZoomIn className="w-4 h-4" />
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* 9. SUB-GALLERY LIGHTBOX ZOOM FOR PHOTOS */}
      <AnimatePresence>
        {activePhotoUrl && (
          <motion.div 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-black/95 z-55 flex items-center justify-center p-4 cursor-zoom-out"
            onClick={() => setActivePhotoUrl(null)}
          >
            <button 
              onClick={() => setActivePhotoUrl(null)}
              className="absolute top-6 right-6 p-2.5 bg-white/10 hover:bg-white/20 rounded-full text-white transition-colors"
            >
              <X className="w-6 h-6" />
            </button>
            <motion.img 
              initial={{ scale: 0.95 }}
              animate={{ scale: 1 }}
              exit={{ scale: 0.95 }}
              src={activePhotoUrl} 
              className="max-w-full max-h-[90vh] object-contain rounded-lg shadow-2xl" 
            />
          </motion.div>
        )}
      </AnimatePresence>

    </div>
  );
}
