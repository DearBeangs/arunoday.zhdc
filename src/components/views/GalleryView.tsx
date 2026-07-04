import React, { useState, useMemo, useEffect } from 'react';
import { Image as ImageIcon, Sparkles, Folder, Calendar as CalendarIcon, Search, ArrowLeft, ChevronLeft, ChevronRight, X, Film } from 'lucide-react';
import { useAppViewModel } from '../../viewmodels/useAppViewModel';
import { useLanguage } from '../../lib/LanguageProvider';
import { Badge } from '../ui/Badge';
import { Modal } from '../ui/Modal';
import { GalleryAlbum, GalleryPhoto } from '../../types';
import { motion, AnimatePresence } from 'motion/react';

export const GalleryView: React.FC = () => {
  const { galleryAlbums } = useAppViewModel();
  const { language, t } = useLanguage();

  const [selectedAlbum, setSelectedAlbum] = useState<GalleryAlbum | null>(null);
  const [activeCategory, setActiveCategory] = useState<string>('All');
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [lightboxPhotoIndex, setLightboxPhotoIndex] = useState<number | null>(null);

  // Available categories
  const categories = [
    { id: 'All', labelHI: 'सभी एल्बम', labelEN: 'All Albums' },
    { id: 'Sahitya Utsav', labelHI: 'साहित्य उत्सव', labelEN: 'Sahitya Utsav' },
    { id: 'Kavi Sammelan', labelHI: 'कवि सम्मेलन', labelEN: 'Kavi Sammelan' },
    { id: 'Rashmi Release', labelHI: 'रश्मि विमोचन', labelEN: 'Rashmi Release' },
    { id: 'Theatrical Arts', labelHI: 'रंगमंच एवं कला', labelEN: 'Theatrical Arts' },
    { id: 'Team Council', labelHI: 'टीम परिषद', labelEN: 'Team Council' },
    { id: 'Other', labelHI: 'अन्य गतिविधियाँ', labelEN: 'Other' }
  ];

  // Filter published albums
  const filteredAlbums = useMemo(() => {
    if (!galleryAlbums) return [];
    
    // Only published albums on public view
    let result = galleryAlbums.filter(album => album.status === 'published');

    // Category filter
    if (activeCategory !== 'All') {
      result = result.filter(album => album.category === activeCategory);
    }

    // Search query
    if (searchQuery.trim() !== '') {
      const query = searchQuery.toLowerCase();
      result = result.filter(album => 
        album.title.toLowerCase().includes(query) ||
        (album.description && album.description.toLowerCase().includes(query)) ||
        (album.eventName && album.eventName.toLowerCase().includes(query))
      );
    }

    return result;
  }, [galleryAlbums, activeCategory, searchQuery]);

  // Keyboard navigation for Lightbox
  useEffect(() => {
    if (lightboxPhotoIndex === null || !selectedAlbum) return;

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setLightboxPhotoIndex(null);
      } else if (e.key === 'ArrowRight') {
        handleNextPhoto();
      } else if (e.key === 'ArrowLeft') {
        handlePrevPhoto();
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [lightboxPhotoIndex, selectedAlbum]);

  const handleNextPhoto = () => {
    if (!selectedAlbum || !selectedAlbum.photos || selectedAlbum.photos.length === 0) return;
    setLightboxPhotoIndex(prev => {
      if (prev === null) return 0;
      return (prev + 1) % selectedAlbum.photos.length;
    });
  };

  const handlePrevPhoto = () => {
    if (!selectedAlbum || !selectedAlbum.photos || selectedAlbum.photos.length === 0) return;
    setLightboxPhotoIndex(prev => {
      if (prev === null) return 0;
      return (prev - 1 + selectedAlbum.photos.length) % selectedAlbum.photos.length;
    });
  };

  const currentLightboxPhoto = useMemo(() => {
    if (!selectedAlbum || lightboxPhotoIndex === null || !selectedAlbum.photos) return null;
    return selectedAlbum.photos[lightboxPhotoIndex];
  }, [selectedAlbum, lightboxPhotoIndex]);

  return (
    <div className="space-y-10 text-left min-h-[60vh] max-w-7xl mx-auto px-4">
      <AnimatePresence mode="wait">
        {!selectedAlbum ? (
          // --- VIEW 1: ALBUM COLLECTION ARCHIVE ---
          <motion.div
            key="album-list-view"
            initial={{ opacity: 0, y: 15 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -15 }}
            transition={{ duration: 0.3 }}
            className="space-y-8"
          >
            {/* Header Banner */}
            <div className="text-center max-w-2xl mx-auto space-y-4">
              <Badge variant="saffron" className="px-3 py-1 bg-amber-500/10 text-amber-600 dark:bg-amber-500/20 dark:text-amber-400 font-sans border border-amber-500/20">
                <Sparkles className="w-3.5 h-3.5 mr-1.5 inline" /> {language === 'hi' ? 'साहित्यिक स्मृतियाँ' : 'Literary Memories'}
              </Badge>
              <h1 className="text-3xl sm:text-4.5xl font-black text-slate-950 dark:text-white tracking-tight leading-none font-sans">
                {language === 'hi' ? 'अरुणोदय चित्र दीर्घा' : 'Arunoday Media Gallery'}
              </h1>
              <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400 font-sans">
                {language === 'hi' 
                  ? 'हिन्दी साहित्य सभा के स्वर्णिम क्षणों, कवि गोष्ठियों, वार्षिक उत्सवों और सांस्कृतिक यात्रा की सजीव झलकियाँ।' 
                  : 'Vivid glimpses of Hindi Literary Society events, seminars, annual festivals, and memorable literary journeys.'}
              </p>
            </div>

            {/* Filter and Search Bar */}
            <div className="flex flex-col md:flex-row gap-4 justify-between items-center bg-slate-50 dark:bg-slate-900/40 p-5 rounded-3xl border border-slate-100 dark:border-slate-800">
              {/* Categories Navigation */}
              <div className="flex gap-2 overflow-x-auto w-full md:w-auto pb-2 md:pb-0 scrollbar-none">
                {categories.map((cat) => (
                  <button
                    key={cat.id}
                    onClick={() => setActiveCategory(cat.id)}
                    className={`px-4 py-2 rounded-2xl text-xs font-bold whitespace-nowrap transition cursor-pointer ${
                      activeCategory === cat.id
                        ? 'bg-amber-500 text-white shadow-md shadow-amber-500/20'
                        : 'bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-300 hover:bg-slate-50'
                    }`}
                  >
                    {language === 'hi' ? cat.labelHI : cat.labelEN}
                  </button>
                ))}
              </div>

              {/* Search Box */}
              <div className="relative w-full md:w-80 shrink-0">
                <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  placeholder={language === 'hi' ? 'एल्बम खोजें (कार्यक्रम, श्रेणी)...' : 'Search albums...'}
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="w-full bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl pl-10 pr-4 py-2.5 text-xs font-sans focus:outline-none focus:ring-2 focus:ring-amber-500 text-slate-800 dark:text-slate-100"
                />
                {searchQuery && (
                  <button onClick={() => setSearchQuery('')} className="absolute right-3.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600">
                    <X className="w-3.5 h-3.5" />
                  </button>
                )}
              </div>
            </div>

            {/* Albums Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {filteredAlbums.length === 0 ? (
                <div className="col-span-full text-center py-20 bg-slate-50 dark:bg-slate-900/20 rounded-3xl border border-slate-100 dark:border-slate-800 text-slate-400 font-sans">
                  <Folder className="w-12 h-12 text-slate-300 dark:text-slate-700 mx-auto mb-3" />
                  <p className="text-sm font-bold text-slate-800 dark:text-slate-200">कोई एल्बम नहीं मिला (No albums found)</p>
                  <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">कृपया अन्य श्रेणी चुनें या खोज बदलें।</p>
                </div>
              ) : (
                filteredAlbums.map((album) => (
                  <div
                    key={album.id}
                    onClick={() => setSelectedAlbum(album)}
                    className="group flex flex-col justify-between bg-white dark:bg-slate-900 border border-slate-150 dark:border-slate-800 rounded-3xl overflow-hidden cursor-pointer shadow-sm hover:shadow-xl transition-all duration-300 transform hover:-translate-y-1"
                  >
                    <div>
                      {/* Album Cover */}
                      <div className="relative h-56 bg-slate-100 dark:bg-slate-800 overflow-hidden">
                        <img
                          src={album.coverImage}
                          alt={album.title}
                          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                          referrerPolicy="no-referrer"
                        />
                        <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent opacity-80" />
                        
                        {/* Featured badge / Category */}
                        <div className="absolute top-4 left-4 flex gap-1">
                          <Badge className="bg-amber-500 text-white font-sans text-[10px]">
                            {categories.find(c => c.id === album.category)?.[language === 'hi' ? 'labelHI' : 'labelEN'] || album.category}
                          </Badge>
                          {album.isFeatured && (
                            <Badge className="bg-orange-600 text-white font-sans text-[10px] flex items-center">
                              ★ Featured
                            </Badge>
                          )}
                        </div>

                        {/* Image count */}
                        <div className="absolute bottom-4 right-4 bg-slate-900/75 backdrop-blur-xs text-white px-3 py-1 rounded-full text-[10px] font-bold flex items-center gap-1">
                          <ImageIcon className="w-3 h-3 text-amber-400" />
                          <span>{album.photos ? album.photos.length : 0} चित्र (Photos)</span>
                        </div>
                      </div>

                      {/* Info */}
                      <div className="p-6 space-y-2">
                        <div className="flex items-center gap-1.5 text-[10px] text-slate-400 dark:text-slate-500 font-bold font-sans">
                          <CalendarIcon className="w-3.5 h-3.5" />
                          <span>{album.date}</span>
                        </div>
                        <h3 className="text-base font-black text-slate-950 dark:text-white line-clamp-1 group-hover:text-amber-600 dark:group-hover:text-amber-400 transition-colors font-sans">
                          {album.title}
                        </h3>
                        {album.description && (
                          <p className="text-xs text-slate-500 dark:text-slate-400 line-clamp-2 font-sans leading-relaxed">
                            {album.description}
                          </p>
                        )}
                      </div>
                    </div>

                    <div className="px-6 pb-6 pt-2">
                      <div className="w-full py-2 border-t border-slate-100 dark:border-slate-800 flex justify-between items-center text-xs font-bold text-amber-600 dark:text-amber-400 font-sans">
                        <span>गैलरी देखें (View Gallery)</span>
                        <ChevronRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
                      </div>
                    </div>
                  </div>
                ))
              )}
            </div>
          </motion.div>
        ) : (
          // --- VIEW 2: DETAILED PHOTO ALBUM VIEW ---
          <motion.div
            key="album-detail-view"
            initial={{ opacity: 0, y: 15 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -15 }}
            transition={{ duration: 0.3 }}
            className="space-y-8"
          >
            {/* Back Nav */}
            <button
              onClick={() => setSelectedAlbum(null)}
              className="flex items-center gap-2 px-4 py-2 border border-slate-200 dark:border-slate-800 rounded-2xl text-xs font-bold text-slate-700 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-900 transition cursor-pointer"
            >
              <ArrowLeft className="w-4 h-4" />
              <span>सारे एल्बम वापस जाएं (Back to Albums)</span>
            </button>

            {/* Album Header card */}
            <div className="bg-slate-50 dark:bg-slate-900/40 p-6 sm:p-8 rounded-3xl border border-slate-100 dark:border-slate-800 flex flex-col md:flex-row gap-6 items-start md:items-center">
              <div className="w-24 h-24 sm:w-32 sm:h-32 rounded-2xl overflow-hidden shrink-0 border border-slate-200 dark:border-slate-800 shadow-sm bg-slate-100 dark:bg-slate-800">
                <img src={selectedAlbum.coverImage} alt="" className="w-full h-full object-cover" referrerPolicy="no-referrer" />
              </div>
              <div className="space-y-2">
                <div className="flex flex-wrap gap-1.5 items-center">
                  <Badge variant="saffron" className="text-[10px]">{selectedAlbum.category}</Badge>
                  <span className="text-xs text-slate-400 flex items-center gap-1">
                    <CalendarIcon className="w-3.5 h-3.5" /> {selectedAlbum.date}
                  </span>
                </div>
                <h2 className="text-xl sm:text-2xl font-black text-slate-950 dark:text-white font-sans">{selectedAlbum.title}</h2>
                {selectedAlbum.description && (
                  <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400 font-sans leading-relaxed max-w-3xl">
                    {selectedAlbum.description}
                  </p>
                )}
                {selectedAlbum.eventName && (
                  <span className="text-[10px] text-amber-600 dark:text-amber-400 bg-amber-50 dark:bg-amber-950/20 px-2.5 py-0.5 rounded-full inline-block font-sans font-bold">
                    संबद्ध कार्यक्रम: {selectedAlbum.eventName}
                  </span>
                )}
              </div>
            </div>

            {/* Photos Masonry/Grid */}
            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
              {(!selectedAlbum.photos || selectedAlbum.photos.length === 0) ? (
                <div className="col-span-full text-center py-16 text-slate-400 font-sans">
                  इस एल्बम में अभी कोई फोटो उपलब्ध नहीं है। (No photos inside this album yet)
                </div>
              ) : (
                selectedAlbum.photos
                  .sort((a, b) => a.order - b.order)
                  .map((photo, index) => (
                    <div
                      key={photo.id}
                      onClick={() => setLightboxPhotoIndex(index)}
                      className="group relative aspect-square rounded-2xl overflow-hidden bg-slate-100 dark:bg-slate-900 border border-slate-150 dark:border-slate-800/80 cursor-pointer shadow-sm hover:shadow-xl transition-all duration-300"
                    >
                      <img
                        src={photo.url}
                        alt={photo.caption || ''}
                        className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                        referrerPolicy="no-referrer"
                      />
                      <div className="absolute inset-0 bg-gradient-to-t from-slate-950/80 via-slate-950/20 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300 flex items-end p-4" />
                      
                      {/* Caption or zoom indicator on hover */}
                      <div className="absolute bottom-4 left-4 right-4 text-white opacity-0 group-hover:opacity-100 transition-opacity duration-300 space-y-1">
                        <h5 className="text-xs font-black truncate font-sans">
                          {photo.caption || `${selectedAlbum.title} - ${index + 1}`}
                        </h5>
                        <p className="text-[9px] text-slate-300 font-sans">क्लिक कर पूर्ण चित्र देखें (Zoom)</p>
                      </div>
                    </div>
                  ))
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* --- DETAILED FULL-SCREEN INTERACTIVE LIGHTBOX VIEWER --- */}
      <Modal 
        isOpen={lightboxPhotoIndex !== null} 
        onClose={() => setLightboxPhotoIndex(null)}
        maxWidth="5xl"
      >
        {selectedAlbum && lightboxPhotoIndex !== null && currentLightboxPhoto && (
          <div className="space-y-4 relative select-none">
            {/* Main Lightbox Frame */}
            <div className="relative max-h-[75vh] min-h-[40vh] rounded-3xl overflow-hidden bg-black flex items-center justify-center p-2 border border-slate-800">
              
              {/* Photo Display with Crossfade Animations */}
              <AnimatePresence mode="wait">
                <motion.img 
                  key={currentLightboxPhoto.id}
                  src={currentLightboxPhoto.url} 
                  alt={currentLightboxPhoto.caption || ''} 
                  initial={{ opacity: 0, scale: 0.95 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0, scale: 0.95 }}
                  transition={{ duration: 0.25 }}
                  className="max-h-[72vh] w-auto max-w-full object-contain"
                  referrerPolicy="no-referrer"
                />
              </AnimatePresence>

              {/* Slider Controls */}
              {selectedAlbum.photos && selectedAlbum.photos.length > 1 && (
                <>
                  <button 
                    onClick={(e) => { e.stopPropagation(); handlePrevPhoto(); }}
                    className="absolute left-4 top-1/2 -translate-y-1/2 p-3 bg-slate-900/60 hover:bg-amber-500 hover:text-white backdrop-blur-xs text-white rounded-full transition cursor-pointer"
                    title="पिछला चित्र (Previous)"
                  >
                    <ChevronLeft className="w-5 h-5" />
                  </button>
                  <button 
                    onClick={(e) => { e.stopPropagation(); handleNextPhoto(); }}
                    className="absolute right-4 top-1/2 -translate-y-1/2 p-3 bg-slate-900/60 hover:bg-amber-500 hover:text-white backdrop-blur-xs text-white rounded-full transition cursor-pointer"
                    title="अगला चित्र (Next)"
                  >
                    <ChevronRight className="w-5 h-5" />
                  </button>
                </>
              )}

              {/* Close Button on top-right of lightbox */}
              <button 
                onClick={() => setLightboxPhotoIndex(null)}
                className="absolute top-4 right-4 p-2 bg-slate-900/60 hover:bg-red-500 text-white rounded-full transition cursor-pointer"
                title="बंद करें (Close)"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Bottom Caption bar */}
            <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center pt-2 gap-2 text-left">
              <div className="space-y-1">
                <span className="text-[10px] text-amber-500 dark:text-amber-400 font-black uppercase tracking-wider bg-amber-50 dark:bg-amber-950/20 px-2 py-0.5 rounded-md inline-block font-sans">
                  {selectedAlbum.category}
                </span>
                <h3 className="text-base font-black text-slate-900 dark:text-white font-sans">
                  {currentLightboxPhoto.caption || `${selectedAlbum.title} - चित्र ${lightboxPhotoIndex + 1}`}
                </h3>
                <p className="text-[11px] text-slate-400 flex items-center gap-1 font-sans">
                  <CalendarIcon className="w-3.5 h-3.5" /> {selectedAlbum.date}
                </p>
              </div>

              {/* Photos paging status indicator */}
              <div className="text-xs font-bold text-slate-500 dark:text-slate-400 bg-slate-100 dark:bg-slate-900 px-3 py-1.5 rounded-full font-sans">
                {lightboxPhotoIndex + 1} / {selectedAlbum.photos ? selectedAlbum.photos.length : 0} चित्र
              </div>
            </div>
          </div>
        )}
      </Modal>

    </div>
  );
};
