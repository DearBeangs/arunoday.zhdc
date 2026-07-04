import { collection, getDocs, getDoc, doc, setDoc, updateDoc, deleteDoc, query, where } from 'firebase/firestore';
import { db, auth, handleFirestoreError, OperationType, cleanObject, uploadAnyBase64InObject } from './firebase';
import { SocietyEvent, MagazineIssue, TeamMember, Notice, GalleryItem, EventRegistration, RegistrationStatus, GalleryAlbum, UserProfile, AcademicSession, Certificate, RepoDocument, Feedback, EventReport, HallOfFameCategory, HallOfFameEntry } from '../types';
import { INITIAL_EVENTS, INITIAL_MAGAZINES, INITIAL_TEAM, INITIAL_NOTICES, INITIAL_GALLERY, INITIAL_GALLERY_ALBUMS, INITIAL_HOF_CATEGORIES, INITIAL_HOF_ENTRIES } from '../data/mockData';

/**
 * Clean Architecture Repository for Arunoday Digital Platform
 * Handles local cache fallback, network retry, and data consistency.
 */
export class ArunodayRepository {
  
  // Events
  async getEvents(): Promise<SocietyEvent[]> {
    try {
      const snap = await getDocs(collection(db, 'events'));
      if (snap.empty) {
        // Auto-seed missing events collection
        for (const evt of INITIAL_EVENTS) {
          setDoc(doc(db, 'events', evt.id), cleanObject(evt)).catch(err => console.warn('Seeding event failed:', err));
        }
        return INITIAL_EVENTS;
      }
      return snap.docs.map(doc => ({ id: doc.id, ...doc.data() } as SocietyEvent));
    } catch {
      return INITIAL_EVENTS;
    }
  }

  async saveEvent(event: SocietyEvent): Promise<void> {
    try {
      const uploaded = await uploadAnyBase64InObject(event, 'events');
      await setDoc(doc(db, 'events', event.id), cleanObject(uploaded));
    } catch (e) {
      console.warn('Saving event to local mock cache:', e);
      const idx = INITIAL_EVENTS.findIndex(x => x.id === event.id);
      if (idx >= 0) INITIAL_EVENTS[idx] = event;
      else INITIAL_EVENTS.unshift(event);
    }
  }

  async deleteEvent(eventId: string): Promise<void> {
    try {
      await deleteDoc(doc(db, 'events', eventId));
    } catch {
      const idx = INITIAL_EVENTS.findIndex(x => x.id === eventId);
      if (idx >= 0) INITIAL_EVENTS.splice(idx, 1);
    }
  }

  // Magazines
  async getMagazines(): Promise<MagazineIssue[]> {
    try {
      const snap = await getDocs(collection(db, 'magazines'));
      if (snap.empty) {
        // Auto-seed missing magazines collection
        for (const mag of INITIAL_MAGAZINES) {
          setDoc(doc(db, 'magazines', mag.id), cleanObject(mag)).catch(err => console.warn('Seeding magazine failed:', err));
        }
        return INITIAL_MAGAZINES;
      }
      return snap.docs.map(doc => ({ id: doc.id, ...doc.data() } as MagazineIssue));
    } catch {
      return INITIAL_MAGAZINES;
    }
  }

  async saveMagazine(magazine: MagazineIssue): Promise<void> {
    try {
      const uploaded = await uploadAnyBase64InObject(magazine, 'magazines');
      await setDoc(doc(db, 'magazines', magazine.id), cleanObject(uploaded));
    } catch {
      INITIAL_MAGAZINES.unshift(magazine);
    }
  }

  async incrementMagazineDownload(magazineId: string): Promise<void> {
    try {
      const ref = doc(db, 'magazines', magazineId);
      await updateDoc(ref, { downloadCount: (INITIAL_MAGAZINES.find(m => m.id === magazineId)?.downloadCount || 0) + 1 });
    } catch {
      const mag = INITIAL_MAGAZINES.find(m => m.id === magazineId);
      if (mag) mag.downloadCount += 1;
    }
  }

  // Team
  async getTeamMembers(): Promise<TeamMember[]> {
    try {
      const snap = await getDocs(collection(db, 'team_members'));
      if (snap.empty) {
        // Auto-seed missing team_members collection
        for (const mem of INITIAL_TEAM) {
          setDoc(doc(db, 'team_members', mem.id), cleanObject(mem)).catch(err => console.warn('Seeding team member failed:', err));
        }
        return INITIAL_TEAM;
      }
      return snap.docs.map(doc => ({ id: doc.id, ...doc.data() } as TeamMember));
    } catch {
      return INITIAL_TEAM;
    }
  }

  async saveTeamMember(member: TeamMember): Promise<void> {
    const path = `team_members/${member.id}`;
    try {
      const uploaded = await uploadAnyBase64InObject(member, 'team_members');
      await setDoc(doc(db, 'team_members', member.id), cleanObject(uploaded));
    } catch (e) {
      handleFirestoreError(e, OperationType.WRITE, path);
    }
  }

  async deleteTeamMember(memberId: string): Promise<void> {
    const path = `team_members/${memberId}`;
    try {
      await deleteDoc(doc(db, 'team_members', memberId));
    } catch (e) {
      handleFirestoreError(e, OperationType.DELETE, path);
    }
  }

  // Notices
  async getNotices(isAdmin?: boolean): Promise<Notice[]> {
    try {
      const snap = await getDocs(collection(db, 'notices'));
      if (snap.empty) {
        // Auto-seed missing notices collection
        for (const n of INITIAL_NOTICES) {
          setDoc(doc(db, 'notices', n.id), cleanObject(n)).catch(err => console.warn('Seeding notice failed:', err));
        }
        return isAdmin 
          ? INITIAL_NOTICES 
          : INITIAL_NOTICES.filter(n => n.status !== 'draft');
      }
      const all = snap.docs.map(doc => ({ id: doc.id, ...doc.data() } as Notice));
      // Sort in descending order of createdAt
      const sorted = all.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
      
      if (isAdmin) {
        return sorted;
      } else {
        // For public users, only return notices that are published (and not draft)
        return sorted.filter(n => n.status !== 'draft');
      }
    } catch {
      return isAdmin 
        ? INITIAL_NOTICES 
        : INITIAL_NOTICES.filter(n => n.status !== 'draft');
    }
  }

  async saveNotice(notice: Notice): Promise<void> {
    try {
      const uploaded = await uploadAnyBase64InObject(notice, 'notices');
      await setDoc(doc(db, 'notices', notice.id), cleanObject(uploaded));
    } catch {
      const idx = INITIAL_NOTICES.findIndex(n => n.id === notice.id);
      if (idx >= 0) {
        INITIAL_NOTICES[idx] = notice;
      } else {
        INITIAL_NOTICES.unshift(notice);
      }
    }
  }

  async deleteNotice(id: string): Promise<void> {
    try {
      await deleteDoc(doc(db, 'notices', id));
    } catch {
      const idx = INITIAL_NOTICES.findIndex(n => n.id === id);
      if (idx >= 0) {
        INITIAL_NOTICES.splice(idx, 1);
      }
    }
  }

  // Gallery
  async getGallery(): Promise<GalleryItem[]> {
    return INITIAL_GALLERY;
  }

  // Gallery Albums CRUD
  async getGalleryAlbums(): Promise<GalleryAlbum[]> {
    try {
      const snap = await getDocs(collection(db, 'gallery_albums'));
      if (snap.empty) {
        // Auto-seed missing gallery_albums collection
        for (const alb of INITIAL_GALLERY_ALBUMS) {
          setDoc(doc(db, 'gallery_albums', alb.id), cleanObject(alb)).catch(err => console.warn('Seeding gallery album failed:', err));
        }
        return INITIAL_GALLERY_ALBUMS;
      }
      return snap.docs.map(doc => ({ id: doc.id, ...doc.data() } as GalleryAlbum));
    } catch {
      return INITIAL_GALLERY_ALBUMS;
    }
  }

  async saveGalleryAlbum(album: GalleryAlbum): Promise<void> {
    const path = `gallery_albums/${album.id}`;
    try {
      const uploaded = await uploadAnyBase64InObject(album, 'gallery_albums');
      await setDoc(doc(db, 'gallery_albums', album.id), cleanObject(uploaded));
    } catch (e) {
      console.warn("Firestore saveGalleryAlbum error, falling back to mock:", e);
      const idx = INITIAL_GALLERY_ALBUMS.findIndex(x => x.id === album.id);
      if (idx >= 0) {
        INITIAL_GALLERY_ALBUMS[idx] = album;
      } else {
        INITIAL_GALLERY_ALBUMS.unshift(album);
      }
      handleFirestoreError(e, OperationType.WRITE, path);
    }
  }

  async deleteGalleryAlbum(albumId: string): Promise<void> {
    const path = `gallery_albums/${albumId}`;
    try {
      await deleteDoc(doc(db, 'gallery_albums', albumId));
    } catch (e) {
      console.warn("Firestore deleteGalleryAlbum error, falling back to mock:", e);
      const idx = INITIAL_GALLERY_ALBUMS.findIndex(x => x.id === albumId);
      if (idx >= 0) {
        INITIAL_GALLERY_ALBUMS.splice(idx, 1);
      }
      handleFirestoreError(e, OperationType.DELETE, path);
    }
  }

  // Hall of Fame Categories
  async getHallOfFameCategories(): Promise<HallOfFameCategory[]> {
    try {
      const snap = await getDocs(collection(db, 'hof_categories'));
      if (snap.empty) {
        // Auto-seed missing hof_categories collection
        for (const cat of INITIAL_HOF_CATEGORIES) {
          setDoc(doc(db, 'hof_categories', cat.id), cleanObject(cat)).catch(err => console.warn('Seeding hof category failed:', err));
        }
        return INITIAL_HOF_CATEGORIES;
      }
      return snap.docs.map(doc => ({ id: doc.id, ...doc.data() } as HallOfFameCategory));
    } catch {
      return INITIAL_HOF_CATEGORIES;
    }
  }

  async saveHallOfFameCategory(category: HallOfFameCategory): Promise<void> {
    const path = `hof_categories/${category.id}`;
    try {
      await setDoc(doc(db, 'hof_categories', category.id), cleanObject(category));
    } catch (e) {
      console.warn("Firestore saveHallOfFameCategory error, falling back to mock:", e);
      const idx = INITIAL_HOF_CATEGORIES.findIndex(x => x.id === category.id);
      if (idx >= 0) {
        INITIAL_HOF_CATEGORIES[idx] = category;
      } else {
        INITIAL_HOF_CATEGORIES.push(category);
      }
    }
  }

  async deleteHallOfFameCategory(id: string): Promise<void> {
    try {
      await deleteDoc(doc(db, 'hof_categories', id));
    } catch (e) {
      console.warn("Firestore deleteHallOfFameCategory error, falling back to mock:", e);
      const idx = INITIAL_HOF_CATEGORIES.findIndex(x => x.id === id);
      if (idx >= 0) {
        INITIAL_HOF_CATEGORIES.splice(idx, 1);
      }
    }
  }

  // Hall of Fame Entries
  async getHallOfFameEntries(): Promise<HallOfFameEntry[]> {
    try {
      const snap = await getDocs(collection(db, 'hof_entries'));
      if (snap.empty) {
        // Auto-seed missing hof_entries collection
        for (const ent of INITIAL_HOF_ENTRIES) {
          setDoc(doc(db, 'hof_entries', ent.id), cleanObject(ent)).catch(err => console.warn('Seeding hof entry failed:', err));
        }
        return INITIAL_HOF_ENTRIES;
      }
      return snap.docs.map(doc => ({ id: doc.id, ...doc.data() } as HallOfFameEntry));
    } catch {
      return INITIAL_HOF_ENTRIES;
    }
  }

  async saveHallOfFameEntry(entry: HallOfFameEntry): Promise<void> {
    const path = `hof_entries/${entry.id}`;
    try {
      await setDoc(doc(db, 'hof_entries', entry.id), cleanObject(entry));
    } catch (e) {
      console.warn("Firestore saveHallOfFameEntry error, falling back to mock:", e);
      const idx = INITIAL_HOF_ENTRIES.findIndex(x => x.id === entry.id);
      if (idx >= 0) {
        INITIAL_HOF_ENTRIES[idx] = entry;
      } else {
        INITIAL_HOF_ENTRIES.push(entry);
      }
    }
  }

  async deleteHallOfFameEntry(id: string): Promise<void> {
    try {
      await deleteDoc(doc(db, 'hof_entries', id));
    } catch (e) {
      console.warn("Firestore deleteHallOfFameEntry error, falling back to mock:", e);
      const idx = INITIAL_HOF_ENTRIES.findIndex(x => x.id === id);
      if (idx >= 0) {
        INITIAL_HOF_ENTRIES.splice(idx, 1);
      }
    }
  }

  // Registrations & QR Passes
  async getRegistrationsByUser(userId: string): Promise<EventRegistration[]> {
    if (!auth.currentUser) {
      const local = localStorage.getItem('arunoday_user_passes');
      if (local) {
        const parsed: EventRegistration[] = JSON.parse(local);
        return parsed.filter(p => p.userId === userId);
      }
      return [];
    }
    try {
      const q = query(collection(db, 'event_registrations'), where('userId', '==', userId));
      const snap = await getDocs(q);
      return snap.docs.map(d => ({ id: d.id, ...d.data() } as EventRegistration));
    } catch {
      // Local demo storage fallback
      const local = localStorage.getItem('arunoday_user_passes');
      if (local) {
        const parsed: EventRegistration[] = JSON.parse(local);
        return parsed.filter(p => p.userId === userId);
      }
      return [];
    }
  }

  async getAllRegistrations(): Promise<EventRegistration[]> {
    if (!auth.currentUser) {
      const local = localStorage.getItem('arunoday_user_passes');
      return local ? JSON.parse(local) : [];
    }
    try {
      const snap = await getDocs(collection(db, 'event_registrations'));
      return snap.docs.map(d => ({ id: d.id, ...d.data() } as EventRegistration));
    } catch {
      const local = localStorage.getItem('arunoday_user_passes');
      return local ? JSON.parse(local) : [];
    }
  }

  async registerForEvent(reg: EventRegistration): Promise<EventRegistration> {
    const validateDuplicates = (allRegs: EventRegistration[]) => {
      const newEmails = new Set<string>();
      const newPhones = new Set<string>();
      const newRolls = new Set<string>();

      if (reg.email) newEmails.add(reg.email.toLowerCase().trim());
      if (reg.phone) newPhones.add(reg.phone.trim());
      if (reg.rollNumber) newRolls.add(reg.rollNumber.toLowerCase().trim());

      if (reg.registrationType === 'group' && reg.groupMembers) {
        reg.groupMembers.forEach(m => {
          if (m.email) newEmails.add(m.email.toLowerCase().trim());
          if (m.phone) newPhones.add(m.phone.trim());
          if (m.rollNumber) newRolls.add(m.rollNumber.toLowerCase().trim());
        });
      }

      // Check for internal duplicates in the submitted group
      if (reg.registrationType === 'group' && reg.groupMembers) {
        const leaderEmail = reg.email?.toLowerCase().trim();
        const leaderPhone = reg.phone?.trim();
        const leaderRoll = reg.rollNumber?.toLowerCase().trim();

        const emailsInGroup = leaderEmail ? [leaderEmail] : [];
        const phonesInGroup = leaderPhone ? [leaderPhone] : [];
        const rollsInGroup = leaderRoll ? [leaderRoll] : [];

        for (const m of reg.groupMembers) {
          const mEmail = m.email.toLowerCase().trim();
          const mPhone = m.phone.trim();
          const mRoll = m.rollNumber.toLowerCase().trim();

          if (emailsInGroup.includes(mEmail)) {
            throw new Error(`DUPLICATE_IN_GROUP_EMAIL:${m.fullName} (${m.email})`);
          }
          if (phonesInGroup.includes(mPhone)) {
            throw new Error(`DUPLICATE_IN_GROUP_PHONE:${m.fullName} (${m.phone})`);
          }
          if (rollsInGroup.includes(mRoll)) {
            throw new Error(`DUPLICATE_IN_GROUP_ROLL:${m.fullName} (${m.rollNumber})`);
          }
          emailsInGroup.push(mEmail);
          phonesInGroup.push(mPhone);
          rollsInGroup.push(mRoll);
        }
      }

      const activeRegsForEvent = allRegs.filter(p => p.id !== reg.id && p.eventId === reg.eventId && p.status !== 'cancelled');
      
      for (const p of activeRegsForEvent) {
        if (p.userId === reg.userId) {
          throw new Error('ALREADY_REGISTERED');
        }

        const extEmails = new Set<string>();
        const extPhones = new Set<string>();
        const extRolls = new Set<string>();

        if (p.email) extEmails.add(p.email.toLowerCase().trim());
        if (p.phone) extPhones.add(p.phone.trim());
        if (p.rollNumber) extRolls.add(p.rollNumber.toLowerCase().trim());

        if (p.registrationType === 'group' && p.groupMembers) {
          p.groupMembers.forEach(m => {
            if (m.email) extEmails.add(m.email.toLowerCase().trim());
            if (m.phone) extPhones.add(m.phone.trim());
            if (m.rollNumber) extRolls.add(m.rollNumber.toLowerCase().trim());
          });
        }

        // Check intersections
        for (const email of newEmails) {
          if (extEmails.has(email)) {
            throw new Error(`DUPLICATE_EMAIL:${email}`);
          }
        }
        for (const phone of newPhones) {
          if (extPhones.has(phone)) {
            throw new Error(`DUPLICATE_PHONE:${phone}`);
          }
        }
        for (const roll of newRolls) {
          if (extRolls.has(roll)) {
            throw new Error(`DUPLICATE_ROLL:${roll}`);
          }
        }
      }
    };

    if (!auth.currentUser) {
      // Local storage fallback (offline/demo)
      const local = localStorage.getItem('arunoday_user_passes');
      const list: EventRegistration[] = local ? JSON.parse(local) : [];
      validateDuplicates(list);
      
      const idx = list.findIndex(x => x.id === reg.id);
      if (idx >= 0) {
        list[idx] = reg;
      } else {
        list.unshift(reg);
      }
      localStorage.setItem('arunoday_user_passes', JSON.stringify(list));

      if (reg.status !== 'pending') {
        const evt = INITIAL_EVENTS.find(e => e.id === reg.eventId);
        if (evt) {
          evt.registeredCount = (evt.registeredCount || 0) + 1;
        }
      }
      return reg;
    }

    try {
      // 1. Check ID-level duplicates (User ID + Event ID)
      const docRef = doc(db, 'event_registrations', reg.id);
      const snap = await getDoc(docRef);
      if (snap.exists() && snap.data().status !== 'cancelled' && snap.data().status !== 'draft') {
        throw new Error('ALREADY_REGISTERED');
      }

      // 2. Load all registrations to validate email, phone, and roll number levels
      const allRegs = await this.getAllRegistrations();
      validateDuplicates(allRegs);

      await setDoc(docRef, cleanObject(reg));
      
      // Only increment registeredCount if not pending approval
      if (reg.status !== 'pending') {
        try {
          const eventRef = doc(db, 'events', reg.eventId);
          const eventSnap = await getDoc(eventRef);
          if (eventSnap.exists()) {
            const currentCount = eventSnap.data().registeredCount || 0;
            await setDoc(eventRef, { registeredCount: currentCount + 1 }, { merge: true });
          }
        } catch (evtErr) {
          console.warn('Could not update event registered count in Firestore:', evtErr);
        }
      }
    } catch (e: any) {
      if (e.message === 'ALREADY_REGISTERED' || e.message?.startsWith('DUPLICATE_') || e.code === 'permission-denied' || e.message?.includes('permission-denied')) {
        throw e;
      }
      
      // Fallback to local storage (offline or local development)
      const local = localStorage.getItem('arunoday_user_passes');
      const list: EventRegistration[] = local ? JSON.parse(local) : [];
      validateDuplicates(list);
      
      const idx = list.findIndex(x => x.id === reg.id);
      if (idx >= 0) {
        list[idx] = reg;
      } else {
        list.unshift(reg);
      }
      localStorage.setItem('arunoday_user_passes', JSON.stringify(list));
    }
    
    // Increment local in-memory fallback count
    if (reg.status !== 'pending') {
      const evt = INITIAL_EVENTS.find(e => e.id === reg.eventId);
      if (evt) {
        evt.registeredCount = (evt.registeredCount || 0) + 1;
      }
    }
    
    return reg;
  }

  async updateRegistrationStatus(passId: string, status: RegistrationStatus): Promise<void> {
    try {
      const docRef = doc(db, 'event_registrations', passId);
      const snap = await getDoc(docRef);
      const oldStatus = snap.exists() ? snap.data().status : 'pending';
      await updateDoc(docRef, { status });

      // If approved, increment registered count of the event
      if (status === 'registered' || status === 'approved') {
        if (oldStatus === 'pending') {
          const regData = snap.data() as EventRegistration;
          const eventRef = doc(db, 'events', regData.eventId);
          const eventSnap = await getDoc(eventRef);
          if (eventSnap.exists()) {
            const currentCount = eventSnap.data().registeredCount || 0;
            await setDoc(eventRef, { registeredCount: currentCount + 1 }, { merge: true });
          }
        }
      }
    } catch (e) {
      console.warn('Local update registration status fallback:', e);
      // Fallback for local storage
      const local = localStorage.getItem('arunoday_user_passes');
      if (local) {
        const list: EventRegistration[] = JSON.parse(local);
        const idx = list.findIndex(p => p.id === passId);
        if (idx >= 0) {
          const reg = list[idx];
          const oldStatus = reg.status;
          reg.status = status;
          localStorage.setItem('arunoday_user_passes', JSON.stringify(list));

          if ((status === 'registered' || status === 'approved') && oldStatus === 'pending') {
            const evt = INITIAL_EVENTS.find(e => e.id === reg.eventId);
            if (evt) {
              evt.registeredCount = (evt.registeredCount || 0) + 1;
            }
          }
        }
      }
    }
  }

  async saveRegistrationDraft(reg: EventRegistration): Promise<void> {
    if (!auth.currentUser) {
      const local = localStorage.getItem('arunoday_user_passes') || '[]';
      const list: EventRegistration[] = JSON.parse(local);
      const idx = list.findIndex(x => x.id === reg.id);
      if (idx >= 0) {
        list[idx] = reg;
      } else {
        list.unshift(reg);
      }
      localStorage.setItem('arunoday_user_passes', JSON.stringify(list));
      return;
    }
    try {
      await setDoc(doc(db, 'event_registrations', reg.id), cleanObject(reg));
    } catch {
      const local = localStorage.getItem('arunoday_user_passes') || '[]';
      const list: EventRegistration[] = JSON.parse(local);
      const idx = list.findIndex(x => x.id === reg.id);
      if (idx >= 0) {
        list[idx] = reg;
      } else {
        list.unshift(reg);
      }
      localStorage.setItem('arunoday_user_passes', JSON.stringify(list));
    }
  }

  async getRegistrationById(id: string): Promise<EventRegistration | null> {
    if (!auth.currentUser) {
      const local = localStorage.getItem('arunoday_user_passes');
      if (local) {
        const list: EventRegistration[] = JSON.parse(local);
        return list.find(x => x.id === id) || null;
      }
      return null;
    }
    try {
      const snap = await getDoc(doc(db, 'event_registrations', id));
      if (snap.exists()) {
        return { id: snap.id, ...snap.data() } as EventRegistration;
      }
      return null;
    } catch {
      const local = localStorage.getItem('arunoday_user_passes');
      if (local) {
        const list: EventRegistration[] = JSON.parse(local);
        return list.find(x => x.id === id) || null;
      }
      return null;
    }
  }

  async verifyQrToken(
    qrToken: string, 
    coordinatorName: string, 
    performCheckIn: boolean = false
  ): Promise<{ success: boolean; message: string; pass?: EventRegistration }> {
    const trimmedToken = qrToken.trim();
    
    // 10. DEBUGGING: Log scanned QR Value
    console.log("==================================================");
    console.log("[QR Scanner Audit] STEP 1: Scanned QR Code Value received:", trimmedToken);
    console.log("[QR Scanner Audit] STEP 2: Performing Database Lookup...");
    console.log("[QR Scanner Audit] Coordinator executing action:", coordinatorName);
    console.log("[QR Scanner Audit] Action type:", performCheckIn ? "CHECK-IN EXECUTION" : "LOOKUP/VALIDATION");

    let pass: EventRegistration | null = null;

    if (auth.currentUser) {
      try {
        // Query 1: Lookup by qrToken field
        console.log("[QR Scanner Audit] Executing Query 1: search by 'qrToken' equal to", trimmedToken);
        const qToken = query(collection(db, 'event_registrations'), where('qrToken', '==', trimmedToken));
        const snapToken = await getDocs(qToken);
        console.log("[QR Scanner Audit] Query 1 Result Size:", snapToken.size);
        
        if (!snapToken.empty) {
          const docSnap = snapToken.docs[0];
          pass = { id: docSnap.id, ...docSnap.data() } as EventRegistration;
        }

        // Query 2: Lookup by registrationNumber field (case-insensitive conversion comparison)
        if (!pass) {
          console.log("[QR Scanner Audit] Executing Query 2: search by 'registrationNumber' equal to", trimmedToken);
          const qNum = query(collection(db, 'event_registrations'), where('registrationNumber', '==', trimmedToken));
          const snapNum = await getDocs(qNum);
          console.log("[QR Scanner Audit] Query 2 Result Size:", snapNum.size);
          
          if (!snapNum.empty) {
            const docSnap = snapNum.docs[0];
            pass = { id: docSnap.id, ...docSnap.data() } as EventRegistration;
          }
        }

        // Query 3: Lookup by document path ID directly
        if (!pass) {
          console.log("[QR Scanner Audit] Executing Query 3: search by document path ID equal to", trimmedToken);
          const docRef = doc(db, 'event_registrations', trimmedToken);
          const snapDoc = await getDoc(docRef);
          console.log("[QR Scanner Audit] Query 3 Document exists:", snapDoc.exists());
          
          if (snapDoc.exists()) {
            pass = { id: snapDoc.id, ...snapDoc.data() } as EventRegistration;
          }
        }

        // Query 4: Case-insensitive search on registrationNumber fallback (e.g. if entered in different case)
        if (!pass) {
          console.log("[QR Scanner Audit] Executing Query 4: Scan all registrations (case-insensitive fallback)...");
          const allRegs = await this.getAllRegistrations();
          pass = allRegs.find(p => 
            (p.qrToken && p.qrToken.toLowerCase() === trimmedToken.toLowerCase()) || 
            (p.id && p.id.toLowerCase() === trimmedToken.toLowerCase()) || 
            (p.registrationNumber && p.registrationNumber.toLowerCase() === trimmedToken.toLowerCase())
          ) || null;
          console.log("[QR Scanner Audit] Query 4 Scan result found:", !!pass);
        }
      } catch (err) {
        console.error("[QR Scanner Audit] Database queries encountered an error:", err);
      }
    }

    // Local/Offline storage fallback if no internet or running local mock
    if (!pass) {
      console.log("[QR Scanner Audit] No database record found. Querying Local Storage fallback...");
      const local = localStorage.getItem('arunoday_user_passes');
      if (local) {
        const list: EventRegistration[] = JSON.parse(local);
        pass = list.find(p => 
          (p.qrToken && p.qrToken.toLowerCase() === trimmedToken.toLowerCase()) || 
          (p.id && p.id.toLowerCase() === trimmedToken.toLowerCase()) || 
          (p.registrationNumber && p.registrationNumber.toLowerCase() === trimmedToken.toLowerCase())
        ) || null;
        console.log("[QR Scanner Audit] Local Storage fallback match found:", !!pass);
      }
    }

    // 10. DEBUGGING: Log Returned Record and Lookup Results
    console.log("[QR Scanner Audit] STEP 3: Returned Database Record:", pass);

    if (!pass) {
      console.log("[QR Scanner Audit] RESULT: No Record Found (Invalid QR Code)");
      console.log("==================================================");
      return { 
        success: false, 
        message: 'अमान्य क्यूआर कोड या पास आईडी (Invalid QR Token or Pass ID not found in records).' 
      };
    }

    if (pass.status === 'cancelled') {
      console.log("[QR Scanner Audit] RESULT: Registration Cancelled");
      console.log("==================================================");
      return { 
        success: false, 
        message: 'यह पंजीकरण रद्द किया जा चुका है (Registration was cancelled).', 
        pass 
      };
    }

    // If already checked in
    if (pass.status === 'present') {
      const originalTime = pass.scannedAt ? new Date(pass.scannedAt).toLocaleTimeString('en-IN') : 'earlier';
      console.log("[QR Scanner Audit] RESULT: Already Checked In. Check-in Time:", pass.scannedAt, "Checked-by:", pass.scannedBy);
      console.log("==================================================");
      return { 
        success: false, 
        message: `Already Checked In (पहले ही उपस्थिति दर्ज की जा चुकी है at ${originalTime})`,
        pass 
      };
    }

    // Perform active check-in if requested
    if (performCheckIn) {
      console.log("[QR Scanner Audit] STEP 4: Executing Active Check-in for Pass ID:", pass.id);
      pass.status = 'present';
      pass.scannedAt = new Date().toISOString();
      pass.scannedBy = coordinatorName;

      try {
        await updateDoc(doc(db, 'event_registrations', pass.id), {
          status: 'present',
          scannedAt: pass.scannedAt,
          scannedBy: pass.scannedBy
        });
        console.log("[QR Scanner Audit] Firestore updated successfully.");
      } catch (err) {
        console.warn("[QR Scanner Audit] Firestore update failed. Falling back to local storage...", err);
        const local = localStorage.getItem('arunoday_user_passes');
        if (local) {
          const list: EventRegistration[] = JSON.parse(local);
          const idx = list.findIndex(x => x.id === pass!.id);
          if (idx >= 0) {
            list[idx] = pass;
            localStorage.setItem('arunoday_user_passes', JSON.stringify(list));
            console.log("[QR Scanner Audit] Local storage updated successfully.");
          }
        }
      }

      console.log("[QR Scanner Audit] RESULT: Check-in completed successfully.");
      console.log("==================================================");
      return { 
        success: true, 
        message: 'सफल सत्यापन! उपस्थिति दर्ज की गई (Attendance Verified & Checked In Successfully).', 
        pass 
      };
    }

    // Otherwise, just display the pass as "Ready to Check-in"
    console.log("[QR Scanner Audit] RESULT: Valid registration found. Ready for coordinator Check-in.");
    console.log("==================================================");
    return { 
      success: true, 
      message: 'सत्यापित! प्रवेश के लिए तैयार (Verified! Ready for Check-in).', 
      pass 
    };
  }

  // Enterprise RBAC: Fetch all users
  async getAllUsers(): Promise<UserProfile[]> {
    const initialUsers: UserProfile[] = [
      {
        uid: 'superadmin-owner',
        fullName: 'SIT Super Admin',
        course: 'Director / IT Cell Office',
        year: 'Permanent',
        rollNumber: 'SIT-SUPER-ADMIN',
        mobileNumber: '+91 9900112233',
        email: 'superadmin@sit.edu',
        department: 'IT Cell',
        photoURL: 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?w=400&auto=format&fit=crop&q=80',
        role: 'superadmin',
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
      },
      {
        uid: 'admin-owner',
        fullName: 'Arunoday Admin Executive',
        course: 'Faculty / Editorial Council',
        year: 'Permanent',
        rollNumber: 'ZH-ADMIN',
        mobileNumber: '+91 9911002233',
        email: 'mdw090874@gmail.com',
        department: 'Zakir Husain Delhi College',
        photoURL: 'https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?w=400&auto=format&fit=crop&q=80',
        role: 'admin',
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
      },
      {
        uid: 'faculty-member-1',
        fullName: 'Dr. Ramesh Kumar (Faculty Coord)',
        course: 'Associate Professor',
        year: 'Permanent',
        rollNumber: 'SIT-FAC-789',
        mobileNumber: '+91 9833445566',
        email: 'ramesh.faculty@sit.edu',
        department: 'Information Technology',
        departments: ['Information Technology', 'Computer Science'],
        photoURL: 'https://images.unsplash.com/photo-1560250097-0b93528c311a?w=400&auto=format&fit=crop&q=80',
        role: 'faculty',
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
      },
      {
        uid: 'coordinator-member-1',
        fullName: 'Piyush Joshi (Event Coord)',
        course: 'B.Sc. (Hons.) Computer Science',
        year: '3rd Year',
        rollNumber: 'ZH-CS-2025',
        mobileNumber: '+91 9988776655',
        email: 'piyush.coordinator@zdc.du.ac.in',
        department: 'Department of Computer Science',
        photoURL: 'https://images.unsplash.com/photo-1539571696357-5a69c17a67c6?w=400&auto=format&fit=crop&q=80',
        role: 'coordinator',
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
      },
      {
        uid: 'student-demo-user',
        fullName: 'Aarav Verma (Student Member)',
        course: 'B.A. (Hons.) Hindi',
        year: '2nd Year',
        rollNumber: 'ZH-2026',
        mobileNumber: '+91 9899887766',
        email: 'aarav.student@zdc.du.ac.in',
        department: 'Department of Hindi',
        photoURL: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=400&auto=format&fit=crop&q=80',
        role: 'student',
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
      }
    ];

    if (!auth.currentUser) {
      const local = localStorage.getItem('arunoday_all_users');
      if (local) return JSON.parse(local);
      localStorage.setItem('arunoday_all_users', JSON.stringify(initialUsers));
      return initialUsers;
    }

    try {
      const snap = await getDocs(collection(db, 'users'));
      if (snap.empty) {
        const local = localStorage.getItem('arunoday_all_users');
        if (local) return JSON.parse(local);
        localStorage.setItem('arunoday_all_users', JSON.stringify(initialUsers));
        return initialUsers;
      }
      return snap.docs.map(doc => ({ uid: doc.id, ...doc.data() } as UserProfile));
    } catch {
      const local = localStorage.getItem('arunoday_all_users');
      if (local) return JSON.parse(local);
      localStorage.setItem('arunoday_all_users', JSON.stringify(initialUsers));
      return initialUsers;
    }
  }

  // Enterprise RBAC: Update specific user profile (Admin/Super Admin only)
  async adminUpdateUserProfile(userId: string, updates: Partial<UserProfile>): Promise<void> {
    try {
      await updateDoc(doc(db, 'users', userId), cleanObject(updates));
    } catch (e) {
      console.warn("Firestore user profile update failed. Updating locally...");
    }

    // Sync localStorage
    const local = localStorage.getItem('arunoday_all_users');
    let list: UserProfile[] = [];
    if (local) {
      list = JSON.parse(local);
    } else {
      list = await this.getAllUsers();
    }

    const idx = list.findIndex(u => u.uid === userId);
    if (idx >= 0) {
      list[idx] = { ...list[idx], ...updates, updatedAt: new Date().toISOString() };
    } else {
      // Add as new profile if not found
      const newU: UserProfile = {
        uid: userId,
        fullName: updates.fullName || 'New User',
        course: updates.course || 'B.A.',
        year: updates.year || '1st Year',
        rollNumber: updates.rollNumber || 'SIT-NEW',
        mobileNumber: updates.mobileNumber || '',
        email: updates.email || '',
        department: updates.department || 'Information Technology',
        photoURL: updates.photoURL || 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?w=400&auto=format&fit=crop&q=80',
        role: updates.role || 'student',
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
        ...updates
      };
      list.push(newU);
    }
    localStorage.setItem('arunoday_all_users', JSON.stringify(list));
  }

  // Enterprise RBAC: Fetch all Audit Logs (Super Admin only)
  async getAuditLogs(): Promise<any[]> {
    if (!auth.currentUser) {
      const local = localStorage.getItem('arunoday_audit_logs');
      return local ? JSON.parse(local) : [];
    }

    try {
      const snap = await getDocs(collection(db, 'audit_logs'));
      const list = snap.docs.map(doc => ({ id: doc.id, ...doc.data() }));
      return list.sort((a: any, b: any) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime());
    } catch {
      const local = localStorage.getItem('arunoday_audit_logs');
      return local ? JSON.parse(local) : [];
    }
  }

  // Enterprise RBAC: Direct write log
  async addAuditLogDirect(action: string, details: string, userId: string, userEmail: string): Promise<void> {
    const log = {
      action,
      details,
      userId,
      userEmail,
      timestamp: new Date().toISOString()
    };

    try {
      await setDoc(doc(db, 'audit_logs', `log-${Date.now()}`), log);
    } catch (e) {
      console.warn("Could not write direct audit log to Firestore. Writing locally...", e);
    }

    // Sync locally
    const local = localStorage.getItem('arunoday_audit_logs');
    const logs = local ? JSON.parse(local) : [];
    logs.unshift({ id: `log-${Date.now()}`, ...log });
    localStorage.setItem('arunoday_audit_logs', JSON.stringify(logs.slice(0, 200))); // Limit to 200 logs
  }

  // Academic Sessions Management
  async getAcademicSessions(): Promise<AcademicSession[]> {
    try {
      const snap = await getDocs(collection(db, 'academic_sessions'));
      if (snap.empty) throw new Error('empty');
      return snap.docs.map(doc => ({ id: doc.id, ...doc.data() } as AcademicSession));
    } catch {
      const local = localStorage.getItem('arunoday_academic_sessions');
      if (local) return JSON.parse(local);
      const defaultSessions: AcademicSession[] = [
        { id: 'sess-1', name: '2025–26', isActive: true, isArchived: false, createdAt: new Date().toISOString() },
        { id: 'sess-2', name: '2026–27', isActive: false, isArchived: false, createdAt: new Date().toISOString() },
        { id: 'sess-3', name: '2024–25', isActive: false, isArchived: true, createdAt: new Date().toISOString() }
      ];
      localStorage.setItem('arunoday_academic_sessions', JSON.stringify(defaultSessions));
      return defaultSessions;
    }
  }

  async saveAcademicSession(session: AcademicSession): Promise<void> {
    try {
      await setDoc(doc(db, 'academic_sessions', session.id), cleanObject(session));
    } catch (e) {
      console.warn("Firestore error saving session, saving locally...", e);
    }
    const sessions = await this.getAcademicSessions();
    const idx = sessions.findIndex(s => s.id === session.id);
    if (idx >= 0) {
      sessions[idx] = session;
    } else {
      sessions.push(session);
    }
    localStorage.setItem('arunoday_academic_sessions', JSON.stringify(sessions));
  }

  async deleteAcademicSession(id: string): Promise<void> {
    try {
      await deleteDoc(doc(db, 'academic_sessions', id));
    } catch (e) {
      console.warn("Firestore error deleting session, deleting locally...", e);
    }
    const sessions = await this.getAcademicSessions();
    const filtered = sessions.filter(s => s.id !== id);
    localStorage.setItem('arunoday_academic_sessions', JSON.stringify(filtered));
  }

  // QR-Based Certificates
  async getCertificates(): Promise<Certificate[]> {
    try {
      const snap = await getDocs(collection(db, 'certificates'));
      if (snap.empty) throw new Error('empty');
      return snap.docs.map(doc => ({ id: doc.id, ...doc.data() } as Certificate));
    } catch {
      const local = localStorage.getItem('arunoday_certificates');
      if (local) return JSON.parse(local);
      const initialCerts: Certificate[] = [];
      localStorage.setItem('arunoday_certificates', JSON.stringify(initialCerts));
      return initialCerts;
    }
  }

  async saveCertificate(certificate: Certificate): Promise<void> {
    try {
      await setDoc(doc(db, 'certificates', certificate.id), cleanObject(certificate));
    } catch (e) {
      console.warn("Firestore error saving certificate, saving locally...", e);
    }
    const certs = await this.getCertificates();
    const idx = certs.findIndex(c => c.id === certificate.id);
    if (idx >= 0) {
      certs[idx] = certificate;
    } else {
      certs.push(certificate);
    }
    localStorage.setItem('arunoday_certificates', JSON.stringify(certs));
  }

  async deleteCertificate(id: string): Promise<void> {
    try {
      await deleteDoc(doc(db, 'certificates', id));
    } catch (e) {
      console.warn("Firestore error deleting certificate, deleting locally...", e);
    }
    const certs = await this.getCertificates();
    const filtered = certs.filter(c => c.id !== id);
    localStorage.setItem('arunoday_certificates', JSON.stringify(filtered));
  }

  // Document Repository
  async getRepoDocuments(): Promise<RepoDocument[]> {
    try {
      const snap = await getDocs(collection(db, 'repo_documents'));
      if (snap.empty) throw new Error('empty');
      return snap.docs.map(doc => ({ id: doc.id, ...doc.data() } as RepoDocument));
    } catch {
      const local = localStorage.getItem('arunoday_repo_documents');
      if (local) return JSON.parse(local);
      const defaultDocs: RepoDocument[] = [
        {
          id: 'doc-1',
          title: 'Arunoday Rules and Sabha Bylaws',
          description: 'Official constitution, executive roles, code of conduct, and sabha rules for Hindi Sahitya Sabha.',
          category: 'Rules',
          session: '2025–26',
          fileUrl: 'https://example.com/bylaws.pdf',
          fileName: 'arunoday_sabha_bylaws.pdf',
          fileType: 'pdf',
          uploadDate: new Date().toISOString(),
          visibility: 'public',
          version: '1.0',
          uploadedBy: 'System Admin'
        },
        {
          id: 'doc-2',
          title: 'Hindi Diwas 2025 Brochure & Schedule',
          description: 'Detailed event layout, competition details, rules for poetry slam, debates, and presentation schedules.',
          category: 'Event Brochures',
          session: '2025–26',
          fileUrl: 'https://example.com/brochure.pdf',
          fileName: 'hindi_diwas_brochure_2025.pdf',
          fileType: 'pdf',
          uploadDate: new Date().toISOString(),
          visibility: 'public',
          version: '1.2',
          uploadedBy: 'System Admin'
        }
      ];
      localStorage.setItem('arunoday_repo_documents', JSON.stringify(defaultDocs));
      return defaultDocs;
    }
  }

  async saveRepoDocument(docu: RepoDocument): Promise<void> {
    let finalDocu = docu;
    try {
      finalDocu = await uploadAnyBase64InObject(docu, 'repo_documents');
      await setDoc(doc(db, 'repo_documents', finalDocu.id), cleanObject(finalDocu));
    } catch (e) {
      console.warn("Firestore error saving document, saving locally...", e);
    }
    const docs = await this.getRepoDocuments();
    const idx = docs.findIndex(d => d.id === finalDocu.id);
    if (idx >= 0) {
      docs[idx] = finalDocu;
    } else {
      docs.push(finalDocu);
    }
    localStorage.setItem('arunoday_repo_documents', JSON.stringify(docs));
  }

  async deleteRepoDocument(id: string): Promise<void> {
    try {
      await deleteDoc(doc(db, 'repo_documents', id));
    } catch (e) {
      console.warn("Firestore error deleting document, deleting locally...", e);
    }
    const docs = await this.getRepoDocuments();
    const filtered = docs.filter(d => d.id !== id);
    localStorage.setItem('arunoday_repo_documents', JSON.stringify(filtered));
  }

  // Feedback System
  async getFeedbacks(): Promise<Feedback[]> {
    try {
      const snap = await getDocs(collection(db, 'feedbacks'));
      if (snap.empty) throw new Error('empty');
      return snap.docs.map(doc => ({ id: doc.id, ...doc.data() } as Feedback));
    } catch {
      const local = localStorage.getItem('arunoday_feedbacks');
      if (local) return JSON.parse(local);
      const initialFeedback: Feedback[] = [];
      localStorage.setItem('arunoday_feedbacks', JSON.stringify(initialFeedback));
      return initialFeedback;
    }
  }

  async saveFeedback(feedback: Feedback): Promise<void> {
    try {
      await setDoc(doc(db, 'feedbacks', feedback.id), cleanObject(feedback));
    } catch (e) {
      console.warn("Firestore error saving feedback, saving locally...", e);
    }
    const feeds = await this.getFeedbacks();
    const idx = feeds.findIndex(f => f.id === feedback.id);
    if (idx >= 0) {
      feeds[idx] = feedback;
    } else {
      feeds.push(feedback);
    }
    localStorage.setItem('arunoday_feedbacks', JSON.stringify(feeds));
  }

  // Event Reports Module
  async getEventReports(): Promise<EventReport[]> {
    try {
      const snap = await getDocs(collection(db, 'event_reports'));
      if (snap.empty) throw new Error('empty');
      return snap.docs.map(doc => ({ id: doc.id, ...doc.data() } as EventReport));
    } catch {
      const local = localStorage.getItem('arunoday_event_reports');
      if (local) return JSON.parse(local);
      const initialReports: EventReport[] = [];
      localStorage.setItem('arunoday_event_reports', JSON.stringify(initialReports));
      return initialReports;
    }
  }

  async saveEventReport(report: EventReport): Promise<void> {
    try {
      await setDoc(doc(db, 'event_reports', report.id), cleanObject(report));
    } catch (e) {
      console.warn("Firestore error saving event report, saving locally...", e);
    }
    const reps = await this.getEventReports();
    const idx = reps.findIndex(r => r.id === report.id);
    if (idx >= 0) {
      reps[idx] = report;
    } else {
      reps.push(report);
    }
    localStorage.setItem('arunoday_event_reports', JSON.stringify(reps));
  }

  async deleteEventReport(id: string): Promise<void> {
    try {
      await deleteDoc(doc(db, 'event_reports', id));
    } catch (e) {
      console.warn("Firestore error deleting report, deleting locally...", e);
    }
    const reps = await this.getEventReports();
    const filtered = reps.filter(r => r.id !== id);
    localStorage.setItem('arunoday_event_reports', JSON.stringify(filtered));
  }
}


export const repository = new ArunodayRepository();
