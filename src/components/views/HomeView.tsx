import React from 'react';
import { Sparkles, Calendar, BookOpen, Users, ArrowRight, Award, Feather, ShieldCheck } from 'lucide-react';
import { SocietyEvent, Notice, EventRegistration, UserProfile, GalleryAlbum, GalleryPhoto } from '../../types';
import { NavTab } from '../../viewmodels/useAppViewModel';
import { Button } from '../ui/Button';
import { Card, CardContent } from '../ui/Card';
import { Badge } from '../ui/Badge';
import { useLanguage } from '../../lib/LanguageProvider';
import { useToast } from '../../lib/ToastProvider';

export interface HomeViewProps {
  events: SocietyEvent[];
  notices: Notice[];
  myPasses: EventRegistration[];
  galleryAlbums: GalleryAlbum[];
  onTabSelect: (t: NavTab) => void;
  onRegisterClick: (evt: SocietyEvent) => void;
  isLoggedIn: boolean;
  currentUser: UserProfile | null;
}

export const HomeView: React.FC<HomeViewProps> = ({
  events,
  notices,
  myPasses,
  galleryAlbums,
  onTabSelect,
  onRegisterClick,
  isLoggedIn,
  currentUser
}) => {
  const { language, t } = useLanguage();
  const toast = useToast();
  const upcomingEvents = events.filter(e => e.status === 'published').slice(0, 2);
  const displayNotices = notices
    .filter(n => n.status !== 'draft')
    .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime())
    .slice(0, 3);

  // Dynamic derivation of latest photos from published albums
  const latestPhotos = React.useMemo(() => {
    if (!galleryAlbums) return [];
    
    // Sort albums by date descending (latest first)
    const publishedAlbums = [...galleryAlbums]
      .filter(album => album.status === 'published')
      .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());
    
    const photosList: { photo: GalleryPhoto; album: GalleryAlbum }[] = [];
    for (const album of publishedAlbums) {
      if (album.photos) {
        // Sort photos by order ascending
        const sortedPhotos = [...album.photos].sort((a, b) => a.order - b.order);
        for (const p of sortedPhotos) {
          photosList.push({ photo: p, album });
        }
      }
    }
    // Return top 8 latest photos
    return photosList.slice(0, 8);
  }, [galleryAlbums]);

  const isUserRegistered = (evtId: string) => {
    if (!currentUser) return false;
    return myPasses.some(p => p.eventId === evtId && p.userId === currentUser.uid && p.status !== 'cancelled');
  };

  const isRegistrationClosed = (evt: SocietyEvent) => {
    if (evt.status === 'closed' || evt.status === 'Registration Closed' || evt.status === 'Cancelled' || evt.status === 'Completed') {
      return true;
    }
    if (evt.registrationEndDate) {
      return new Date().getTime() > new Date(evt.registrationEndDate).getTime();
    }
    return false;
  };

  const navigateToEvent = (evt: SocietyEvent) => {
    const slug = evt.title
      .toString()
      .toLowerCase()
      .trim()
      .replace(/\s+/g, '-')
      .replace(/[^\w\-]+/g, '')
      .replace(/\-\-+/g, '-');
    window.history.pushState({ tab: 'events', eventParam: slug }, '', `/events/${slug}`);
    window.dispatchEvent(new Event('popstate'));
  };

  return (
    <div className="space-y-16">
      
      {/* Hero Section */}
      <div 
        className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-amber-600 via-orange-600 to-red-700 text-white shadow-2xl p-6 sm:p-8 flex flex-col justify-center"
        style={{ height: '210px' }}
      >
        {/* Decorative background vectors */}
        <div className="absolute -right-16 -bottom-16 w-96 h-96 bg-white/10 rounded-full blur-3xl pointer-events-none" />
        <div className="absolute left-10 top-10 w-48 h-48 bg-amber-400/20 rounded-full blur-2xl pointer-events-none" />

        <div className="relative z-10 max-w-3xl space-y-3">
          <div className="inline-flex items-center gap-2 px-2.5 py-1 rounded-full bg-black/25 backdrop-blur-md text-amber-200 text-[10px] font-bold border border-white/15">
            <Sparkles className="w-3 h-3 text-amber-300" />
            <span>{language === 'hi' ? 'दिल्ली विश्वविद्यालय की ऐतिहासिक साहित्यिक धरोहर' : 'Historical Literary Heritage of Delhi University'}</span>
          </div>

          <h1 className="text-xl sm:text-2xl md:text-3xl font-black tracking-tight leading-tight">
            {t('welcome_title')}
          </h1>

          <p className="text-xs sm:text-sm text-orange-100 font-medium leading-relaxed max-w-2xl line-clamp-1">
            {t('welcome_subtitle')}
          </p>

          <div className="pt-2 flex flex-wrap items-center gap-3">
            <Button 
              variant="secondary" 
              size="sm" 
              onClick={() => onTabSelect('events')}
              rightIcon={<ArrowRight className="w-4 h-4" />}
              className="bg-white text-orange-900 hover:bg-orange-50 font-extrabold shadow-md shadow-black/15 text-xs py-1.5 px-3"
            >
              {language === 'hi' ? 'कार्यक्रम देखें एवं पंजीकरण करें' : 'View Events & Register'}
            </Button>
            
            <Button 
              variant="outline" 
              size="sm" 
              onClick={() => onTabSelect('magazines')}
              leftIcon={<BookOpen className="w-4 h-4" />}
              className="border-white/40 text-white hover:bg-white/10 text-xs py-1.5 px-3"
            >
              {t('society_magazines')}
            </Button>
          </div>
        </div>
      </div>

      {/* Society Mission & Vision Bento Grid */}
      <section className="grid grid-cols-1 md:grid-cols-3 gap-8">
        
        <Card className="md:col-span-1 border-orange-500/30 bg-gradient-to-b from-orange-50/50 to-white dark:from-slate-800/80 dark:to-slate-900">
          <CardContent className="p-8 space-y-4">
            <div className="w-12 h-12 rounded-2xl bg-orange-600 text-white flex items-center justify-center shadow-md shadow-orange-500/20">
              <Feather className="w-6 h-6" />
            </div>
            <h3 className="text-xl font-black text-slate-900 dark:text-white">
              {language === 'hi' ? 'हमारा उद्देश्य' : 'Our Mission'}
            </h3>
            <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
              {language === 'hi' 
                ? 'महाविद्यालय के छात्रों में हिंदी भाषा, रचनात्मक लेखन, वाद-विवाद एवं काव्य सृजन के प्रति गहरी रुचि जागृत करना तथा युवा लेखकों को राष्ट्रीय पहचान दिलाना।'
                : 'To foster a deep appreciation for the Hindi language, creative writing, debate, and poetry among college students, providing young writers with a national platform.'}
            </p>
          </CardContent>
        </Card>

        <Card className="md:col-span-1 border-amber-500/30 bg-gradient-to-b from-amber-50/50 to-white dark:from-slate-800/80 dark:to-slate-900">
          <CardContent className="p-8 space-y-4">
            <div className="w-12 h-12 rounded-2xl bg-amber-600 text-white flex items-center justify-center shadow-md shadow-amber-500/20">
              <BookOpen className="w-6 h-6" />
            </div>
            <h3 className="text-xl font-black text-slate-900 dark:text-white">
              {language === 'hi' ? 'रश्मि पत्रिका (साहित्य)' : 'Rashmi Magazine (Literature)'}
            </h3>
            <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
              {language === 'hi' 
                ? 'विगत २४ वर्षों से निरंतर प्रकाशित होने वाली हमारी गौरवशाली वार्षिक साहित्यिक पत्रिका ‘रश्मि’, जो छात्र रचनाकारों और शोधार्थियों के विचारों का दर्पण है।'
                : 'Our prestigious annual literary magazine "Rashmi," published continuously for 24 years, showcasing the brilliant literary expressions of our student creators.'}
            </p>
          </CardContent>
        </Card>

        <Card className="md:col-span-1 border-red-500/30 bg-gradient-to-b from-red-50/50 to-white dark:from-slate-800/80 dark:to-slate-900">
          <CardContent className="p-8 space-y-4">
            <div className="w-12 h-12 rounded-2xl bg-red-600 text-white flex items-center justify-center shadow-md shadow-red-500/20">
              <Users className="w-6 h-6" />
            </div>
            <h3 className="text-xl font-black text-slate-900 dark:text-white">
              {language === 'hi' ? 'डिजिटल पास (QR प्रणाली)' : 'Digital Pass (QR System)'}
            </h3>
            <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
              {language === 'hi' 
                ? 'कागज रहित और सुरक्षित प्रवेश व्यवस्था। प्रत्येक पंजीकृत छात्र को अद्वितीय QR कोड और बारकोड युक्त डिजिटल पास तुरंत जारी किया जाता है।'
                : 'A safe, paperless entry system. Registered students receive a premium digital pass containing a secure, verified QR code instantly.'}
            </p>
          </CardContent>
        </Card>

      </section>

      {/* Notice Board Preview */}
      <section className="space-y-6">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <span className="w-2.5 h-7 bg-orange-600 rounded-full inline-block"></span>
            <h2 className="text-2xl font-black text-slate-900 dark:text-white tracking-tight">
              {language === 'hi' ? 'महत्वपूर्ण सूचनाएँ (Notice Board)' : 'Important Announcements (Notice Board)'}
            </h2>
          </div>
          <Button variant="ghost" size="sm" onClick={() => onTabSelect('notices')}>
            {language === 'hi' ? 'सभी सूचनाएँ देखें →' : 'View All Notices →'}
          </Button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {displayNotices.map((notice) => (
            <Card key={notice.id} hoverable className="border-l-4 border-l-orange-500">
              <CardContent className="p-6 space-y-3">
                <div className="flex items-center justify-between">
                  <Badge variant={notice.category === 'announcement' ? 'saffron' : 'info'}>
                    {notice.category.toUpperCase()}
                  </Badge>
                  <span className="text-[11px] text-slate-400">
                    {new Date(notice.createdAt).toLocaleDateString('en-IN')}
                  </span>
                </div>
                <h4 className="text-base font-bold text-slate-900 dark:text-white line-clamp-2">
                  {notice.title}
                </h4>
                <p className="text-xs text-slate-600 dark:text-slate-400 line-clamp-3 leading-relaxed">
                  {notice.content}
                </p>
              </CardContent>
            </Card>
          ))}
        </div>
      </section>

      {/* Upcoming Events Highlights */}
      <section className="space-y-6">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <span className="w-2.5 h-7 bg-orange-600 rounded-full inline-block"></span>
            <h2 className="text-2xl font-black text-slate-900 dark:text-white tracking-tight">
              {language === 'hi' ? 'आगामी कार्यक्रम' : 'Upcoming Events'}
            </h2>
          </div>
          <Button variant="saffron" size="sm" onClick={() => onTabSelect('events')}>
            {language === 'hi' ? 'पंजीकरण पोर्टल →' : 'Registration Portal →'}
          </Button>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          {upcomingEvents.map((evt) => (
            <Card key={evt.id} hoverable className="flex flex-col sm:flex-row h-full transition-all hover:scale-[1.01]">
              <div 
                className="sm:w-2/5 h-56 sm:h-auto relative shrink-0 cursor-pointer overflow-hidden"
                onClick={() => navigateToEvent(evt)}
              >
                <img 
                  src={evt.posterUrl} 
                  alt={evt.title} 
                  className="w-full h-full object-cover transition-transform duration-500 hover:scale-110"
                />
                <div className="absolute top-3 left-3">
                  <Badge variant="saffron">
                    {language === 'hi' ? 'पंजीकरण चालू' : 'Registration Open'}
                  </Badge>
                </div>
              </div>
              <div className="p-6 flex flex-col justify-between grow space-y-4">
                <div className="space-y-2">
                  <div className="flex items-center gap-2 text-xs font-semibold text-orange-600 dark:text-orange-400">
                    <Calendar className="w-3.5 h-3.5" />
                    <span>{new Date(evt.date).toLocaleDateString('en-IN', { day: 'numeric', month: 'long', year: 'numeric' })} • {evt.time}</span>
                  </div>
                  <h3 
                    className="text-lg font-bold text-slate-900 dark:text-white leading-snug cursor-pointer hover:text-orange-650 dark:hover:text-orange-400 transition-colors"
                    onClick={() => navigateToEvent(evt)}
                  >
                    {evt.title}
                  </h3>
                  <p className="text-xs text-slate-600 dark:text-slate-300 line-clamp-3 leading-relaxed">
                    {evt.description}
                  </p>
                </div>

                 <div className="pt-2 flex items-center justify-between border-t border-slate-100 dark:border-slate-800">
                  <span className="text-xs font-medium text-slate-500">
                    {language === 'hi' ? 'स्थान: ' : 'Venue: '}{evt.venue.split(',')[0]}
                  </span>
                  {isUserRegistered(evt.id) ? (
                    <Button
                      variant="secondary"
                      size="sm"
                      className="bg-emerald-600 text-white hover:bg-emerald-600 cursor-not-allowed opacity-100 font-bold"
                      disabled
                    >
                       Already Registered
                    </Button>
                  ) : isRegistrationClosed(evt) ? (
                    <Button
                      variant="secondary"
                      size="sm"
                      className="bg-slate-100 dark:bg-slate-800 text-slate-500 cursor-not-allowed opacity-60 font-bold"
                      disabled
                    >
                      Registration Closed
                    </Button>
                  ) : (
                    <Button 
                      variant="saffron" 
                      size="sm" 
                      onClick={() => {
                        if (!isLoggedIn) {
                          toast.warning(language === 'hi' 
                            ? 'पंजीकरण के लिए कृपया पहले ऊपर लॉगिन करें (Please Login first to register for events).'
                            : 'Please login first using the button at the top to register for events.');
                        } else {
                          onRegisterClick(evt);
                        }
                      }}
                    >
                      {language === 'hi' ? 'पास प्राप्त करें' : 'Get Entry Pass'}
                    </Button>
                  )}
                </div>
              </div>
            </Card>
          ))}
        </div>
      </section>

      {/* Dynamic Gallery Highlights */}
      {latestPhotos.length > 0 && (
        <section className="space-y-6 pt-2">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <span className="w-2.5 h-7 bg-amber-500 rounded-full inline-block"></span>
              <div>
                <h2 className="text-2xl font-black text-slate-900 dark:text-white tracking-tight leading-none font-sans">
                  {language === 'hi' ? 'तस्वीरों में अरुणोदय' : 'Arunoday in Photos'}
                </h2>
                <p className="text-[11px] text-slate-400 font-sans mt-1 hidden sm:block">
                  {language === 'hi' ? 'हमारी साहित्यिक गतिविधियों और सभा कार्यक्रमों की हालिया झलकियाँ' : 'Recent glimpses of our literary activities and society events'}
                </p>
              </div>
            </div>
            <Button 
              variant="saffron" 
              size="sm" 
              onClick={() => onTabSelect('gallery')}
              className="bg-amber-500 text-white hover:bg-amber-600 border-none font-sans font-bold"
            >
              {language === 'hi' ? 'चित्र दीर्घा देखें →' : 'View Gallery →'}
            </Button>
          </div>

          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            {latestPhotos.map(({ photo, album }) => (
              <div
                key={photo.id}
                onClick={() => onTabSelect('gallery')}
                className="group relative aspect-square rounded-2xl overflow-hidden bg-slate-100 dark:bg-slate-900 cursor-pointer shadow-sm hover:shadow-lg transition-all duration-300 transform hover:-translate-y-0.5 border border-slate-150 dark:border-slate-800"
              >
                <img
                  src={photo.url}
                  alt={photo.caption || ''}
                  className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                  referrerPolicy="no-referrer"
                  loading="lazy"
                />
                {/* Smooth black gradient mask overlay */}
                <div className="absolute inset-0 bg-gradient-to-t from-slate-950/80 via-slate-950/20 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300 flex items-end p-4" />
                
                <div className="absolute bottom-3 left-3 right-3 text-white opacity-0 group-hover:opacity-100 transition-opacity duration-300 space-y-0.5">
                  <p className="text-[9px] uppercase font-bold tracking-wider text-amber-400 font-sans">
                    {album.category}
                  </p>
                  <p className="text-xs font-black truncate font-sans">
                    {photo.caption || album.title}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </section>
      )}

    </div>
  );
};
