import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { ThemeProvider } from './lib/ThemeProvider';
import { LanguageProvider } from './lib/LanguageProvider';
import { useAppViewModel } from './viewmodels/useAppViewModel';
import { Navbar } from './components/Navbar';
import { Footer } from './components/Footer';
import { HomeView } from './components/views/HomeView';
import { EventsView } from './components/views/EventsView';
import { MagazinesView } from './components/views/MagazinesView';
import { TeamView } from './components/views/TeamView';
import { NoticesView } from './components/views/NoticesView';
import { GalleryView } from './components/views/GalleryView';
import { MyPassesView } from './components/views/MyPassesView';
import { ScannerDashboard } from './components/views/ScannerDashboard';
import { AdminDashboard } from './components/views/AdminDashboard';
import { VerifyCertificateView } from './components/views/VerifyCertificateView';
import { HallOfFameView } from './components/views/HallOfFameView';
import { BackToTopButton } from './components/BackToTopButton';
import { ProfileView } from './components/views/ProfileView';
import { SettingsView } from './components/views/SettingsView';
import { JoinTeamModal } from './components/JoinTeamModal';
import { RegistrationWizard } from './components/RegistrationWizard';
import { Modal } from './components/ui/Modal';
import { SocietyEvent, EventRegistration } from './types';
import { ScreenLoader, ErrorState, ShimmerBlock, ShimmerCard, ShimmerList, ShimmerTable, ShimmerProfile, ShimmerDashboard } from './components/ui/States';
import { ToastProvider } from './lib/ToastProvider';

export function ArunodayAppContent() {
  const {
    activeTab,
    setActiveTab,
    focusedEventParam,
    setFocusedEventParam,
    currentUser,
    isAuthLoading,
    authError,
    events,
    magazines,
    team,
    notices,
    myPasses,
    isLoadingData,
    dataError,
    loadPlatformData,
    globalSearchQuery,
    setGlobalSearchQuery,
    handleLoginGoogle,
    handleLoginEmail,
    handleSignUpEmail,
    handleForgotPassword,
    handleLogout,
    registerStudentForEvent,
    verifyStudentToken,
    checkInStudent,
    scanResult,
    setScanResult,
    isScanning,
    handleDownloadMagazine,
    createNewEvent,
    updateEvent,
    deleteEventById,
    createNewNotice,
    updateNotice,
    deleteNoticeById,
    saveTeamMember,
    deleteTeamMemberById,
    saveTeamMembersOrder,
    updateUserProfile,
    deleteCurrentUserAccount,
    allRegistrations,
    updateRegistrationStatus,
    galleryAlbums,
    createNewGalleryAlbum,
    updateGalleryAlbum,
    deleteGalleryAlbumById,
    addSimulatedEmail,
    allUsers,
    auditLogs,
    loadAllUsers,
    loadAuditLogs,
    adminUpdateUserProfile,
    academicSessions,
    activeSession,
    certificates,
    repoDocuments,
    feedbacks,
    eventReports,
    createNewSession,
    updateSession,
    deleteSessionById,
    generateCertificatesForEvent,
    revokeCertificateById,
    createRepoDocument,
    deleteRepoDocumentById,
    submitEventFeedback,
    submitEventReport,
    updateEventReportStatus,
    hofEntries,
    hofCategories,
    saveHofEntry,
    deleteHofEntryById,
    saveHofCategory,
    deleteHofCategoryById,
    focusedHofParam,
    setFocusedHofParam
  } = useAppViewModel();

  const [resumeEvent, setResumeEvent] = useState<SocietyEvent | null>(null);
  const [resumeReg, setResumeReg] = useState<EventRegistration | null>(null);

  if (dataError && events.length === 0) {
    return <ErrorState message={dataError} onRetry={loadPlatformData} />;
  }

  return (
    <div className="min-h-screen bg-white dark:bg-slate-950 text-slate-900 dark:text-slate-100 flex flex-col transition-colors duration-300 font-sans selection:bg-orange-500 selection:text-white">
      
      {/* Sticky Top Navigation */}
      <Navbar
        activeTab={activeTab}
        setActiveTab={setActiveTab}
        currentUser={currentUser}
        onLoginGoogle={handleLoginGoogle}
        onLoginEmail={handleLoginEmail}
        onSignUpEmail={handleSignUpEmail}
        onForgotPassword={handleForgotPassword}
        onLogout={handleLogout}
        searchQuery={globalSearchQuery}
        setSearchQuery={setGlobalSearchQuery}
        authError={authError}
      />

      {/* Main Content Area */}
      <main className="grow max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 pt-8 pb-16">
        
        {isLoadingData && events.length === 0 ? (
          <div className="space-y-6">
            <div className="space-y-2 mb-6">
              <ShimmerBlock className="h-8 w-64 rounded-lg" />
              <ShimmerBlock className="h-4 w-96 rounded-md" />
            </div>
            
            {activeTab === 'home' && <ShimmerDashboard />}
            {(activeTab === 'events' || activeTab === 'magazines' || activeTab === 'gallery') && <ShimmerCard count={3} />}
            {(activeTab === 'team' || activeTab === 'notices' || activeTab === 'my_passes') && <ShimmerList count={4} />}
            {(activeTab === 'profile' || activeTab === 'settings') && <ShimmerProfile />}
            {(activeTab === 'scanner') && <ShimmerDashboard />}
            {(activeTab === 'admin') && <ShimmerTable rows={6} cols={5} />}
          </div>
        ) : (
          <AnimatePresence mode="wait">
            <motion.div
              key={activeTab}
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -12 }}
              transition={{ duration: 0.2, ease: "easeOut" }}
              className="w-full"
            >
              {activeTab === 'home' && (
                <HomeView
                  events={events}
                  notices={notices}
                  myPasses={myPasses}
                  galleryAlbums={galleryAlbums}
                  onTabSelect={setActiveTab}
                  onRegisterClick={(evt) => {
                    setResumeEvent(evt);
                  }}
                  isLoggedIn={!!currentUser}
                  currentUser={currentUser}
                />
              )}

              {activeTab === 'events' && (
                <EventsView
                  events={events}
                  currentUser={currentUser}
                  myPasses={myPasses}
                  onRegister={(evt) => {
                    setResumeEvent(evt);
                  }}
                  searchQuery={globalSearchQuery}
                  focusedEventParam={focusedEventParam}
                  setFocusedEventParam={setFocusedEventParam}
                  onLoginGoogle={handleLoginGoogle}
                />
              )}

              {activeTab === 'magazines' && (
                <MagazinesView
                  magazines={magazines}
                  onDownload={handleDownloadMagazine}
                  searchQuery={globalSearchQuery}
                />
              )}

              {activeTab === 'gallery' && (
                <GalleryView />
              )}

              {activeTab === 'team' && (
                <TeamView team={team} />
              )}

              {activeTab === 'notices' && (
                <NoticesView notices={notices} />
              )}

              {activeTab === 'my_passes' && (
                currentUser ? (
                  <MyPassesView
                    passes={myPasses}
                    currentUser={currentUser}
                    onGoToEvents={() => setActiveTab('events')}
                    onContinueRegistration={(pass) => {
                      const match = events.find(e => e.id === pass.eventId);
                      if (match) {
                        setResumeEvent(match);
                        setResumeReg(pass);
                      }
                    }}
                    certificates={certificates}
                    events={events}
                    feedbacks={feedbacks}
                    onSubmitFeedback={submitEventFeedback}
                  />
                ) : (
                  <ErrorState message="प्रवेश पत्र देखने के लिए कृपया लॉगिन करें।" onRetry={() => setActiveTab('home')} />
                )
              )}

              {activeTab === 'profile' && (
                currentUser ? (
                  <ProfileView
                    currentUser={currentUser}
                    passes={myPasses}
                    onUpdateProfile={updateUserProfile}
                    onDeleteAccount={deleteCurrentUserAccount}
                  />
                ) : (
                  <ErrorState message="प्रोफ़ाइल देखने के लिए कृपया लॉगिन करें।" onRetry={() => setActiveTab('home')} />
                )
              )}

              {activeTab === 'settings' && (
                currentUser ? (
                  <SettingsView
                    currentUser={currentUser}
                    passes={myPasses}
                    onUpdateProfile={updateUserProfile}
                    onDeleteAccount={deleteCurrentUserAccount}
                  />
                ) : (
                  <ErrorState message="सेटिंग्स देखने के लिए कृपया लॉगिन करें।" onRetry={() => setActiveTab('home')} />
                )
              )}

              {activeTab === 'scanner' && (
                currentUser && (currentUser.role === 'coordinator' || currentUser.role === 'admin' || currentUser.role === 'faculty' || currentUser.role === 'superadmin') ? (
                  <ScannerDashboard
                    currentUser={currentUser}
                    onVerifyToken={verifyStudentToken}
                    onCheckIn={checkInStudent}
                    scanResult={scanResult}
                    isScanning={isScanning}
                    allPasses={allRegistrations} // Passing all registrations
                    onResetScanResult={() => setScanResult(null)}
                  />
                ) : (
                  <ErrorState message="अनधिकृत प्रयास: इस पोर्टल के लिए समन्वयक अधिकार आवश्यक हैं।" onRetry={() => setActiveTab('home')} />
                )
              )}

              {activeTab === 'admin' && (
                currentUser && (currentUser.role === 'admin' || currentUser.role === 'superadmin' || currentUser.role === 'faculty' || currentUser.role === 'coordinator') ? (
                  <AdminDashboard
                    events={events}
                    magazines={magazines}
                    team={team}
                    notices={notices}
                    allPasses={allRegistrations}
                    onCreateEvent={createNewEvent}
                    onUpdateEvent={updateEvent}
                    onDeleteEvent={deleteEventById}
                    onCreateNotice={createNewNotice}
                    onUpdateNotice={updateNotice}
                    onDeleteNotice={deleteNoticeById}
                    onSaveTeamMember={saveTeamMember}
                    onDeleteTeamMember={deleteTeamMemberById}
                    onSaveTeamMembersOrder={saveTeamMembersOrder}
                    onUpdateRegistrationStatus={updateRegistrationStatus}
                    galleryAlbums={galleryAlbums}
                    onCreateGalleryAlbum={createNewGalleryAlbum}
                    onUpdateGalleryAlbum={updateGalleryAlbum}
                    onDeleteGalleryAlbum={deleteGalleryAlbumById}
                    
                    // Enterprise RBAC administrative and faculty props
                    currentUser={currentUser}
                    allUsers={allUsers}
                    auditLogs={auditLogs}
                    onLoadAllUsers={loadAllUsers}
                    onLoadAuditLogs={loadAuditLogs}
                    onAdminUpdateUserProfile={adminUpdateUserProfile}

                    // Advanced Modules
                    academicSessions={academicSessions}
                    activeSession={activeSession}
                    certificates={certificates}
                    repoDocuments={repoDocuments}
                    feedbacks={feedbacks}
                    eventReports={eventReports}
                    onCreateSession={createNewSession}
                    onUpdateSession={updateSession}
                    onDeleteSession={deleteSessionById}
                    onGenerateCertificates={generateCertificatesForEvent}
                    onRevokeCertificate={revokeCertificateById}
                    onCreateDoc={createRepoDocument}
                    onDeleteDoc={deleteRepoDocumentById}
                    onSubmitFeedback={submitEventFeedback}
                    onSubmitReport={submitEventReport}
                    onUpdateReportStatus={updateEventReportStatus}
                  />
                ) : (
                  <ErrorState message="अनधिकृत प्रयास: इस कक्ष के लिए पर्याप्त अधिकार आवश्यक हैं।" onRetry={() => setActiveTab('home')} />
                )
              )}
              {activeTab === 'verify_certificate' && (
                <VerifyCertificateView />
              )}
              {activeTab === 'hall_of_fame' && (
                <HallOfFameView
                  hofEntries={hofEntries}
                  hofCategories={hofCategories}
                  saveHofEntry={saveHofEntry}
                  deleteHofEntryById={deleteHofEntryById}
                  saveHofCategory={saveHofCategory}
                  deleteHofCategoryById={deleteHofCategoryById}
                  currentUser={currentUser}
                  events={events}
                  focusedHofParam={focusedHofParam}
                  setFocusedHofParam={setFocusedHofParam}
                />
              )}
            </motion.div>
          </AnimatePresence>
        )}

      </main>

      {/* Footer */}
      <Footer onTabSelect={setActiveTab} />

      {/* Floating Back-to-Top Button */}
      <BackToTopButton />

      {/* Resume Registration Wizard Modal */}
      <Modal
        isOpen={!!resumeEvent}
        onClose={() => {
          setResumeEvent(null);
          setResumeReg(null);
        }}
        title={`${resumeEvent?.title || 'कार्यक्रम'} - पंजीकरण पूर्ण करें (Complete Registration)`}
        maxWidth="3xl"
      >
        {resumeEvent && currentUser && (
          <RegistrationWizard
            event={resumeEvent}
            currentUser={currentUser}
            existingRegistration={resumeReg}
            onClose={() => {
              setResumeEvent(null);
              setResumeReg(null);
            }}
            onSuccess={() => {
              setResumeEvent(null);
              setResumeReg(null);
              loadPlatformData();
            }}
            addSimulatedEmail={addSimulatedEmail}
          />
        )}
      </Modal>

      {/* Join Team Modal from Invitations */}
      <JoinTeamModal
        currentUser={currentUser}
        onSuccess={() => {
          loadPlatformData();
          setActiveTab('my_passes');
        }}
      />

    </div>
  );
}

export default function App() {
  return (
    <ThemeProvider>
      <LanguageProvider>
        <ToastProvider>
          <ArunodayAppContent />
        </ToastProvider>
      </LanguageProvider>
    </ThemeProvider>
  );
}
