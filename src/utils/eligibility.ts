import { UserProfile, SocietyEvent } from '../types';

export interface EligibilityResult {
  eligible: boolean;
  reasons: string[]; // English reasons
  reasonsHindi: string[]; // Hindi reasons
}

export function checkEventEligibility(user: UserProfile | null, event: SocietyEvent | null): EligibilityResult {
  if (!user) {
    return {
      eligible: false,
      reasons: ["Please login to check event eligibility."],
      reasonsHindi: ["कृपया कार्यक्रम की पात्रता जांचने के लिए लॉगिन करें।"]
    };
  }

  if (!event) {
    return {
      eligible: true,
      reasons: [],
      reasonsHindi: []
    };
  }

  // Administrators, faculty and coordinators bypass eligibility checks
  if (user.role === 'admin' || user.role === 'superadmin' || user.role === 'faculty' || user.role === 'coordinator') {
    return {
      eligible: true,
      reasons: [],
      reasonsHindi: []
    };
  }

  const reasons: string[] = [];
  const reasonsHindi: string[] = [];

  // 1. University Validation
  if (event.eligibleUniversities && event.eligibleUniversities.length > 0) {
    const userUniv = (user.university || 'Delhi University').trim().toLowerCase();
    const matches = event.eligibleUniversities.some(univ => univ.trim().toLowerCase() === userUniv);
    if (!matches) {
      reasons.push(`This event is only open to students of: ${event.eligibleUniversities.join(', ')}.`);
      reasonsHindi.push(`यह कार्यक्रम केवल इन विश्वविद्यालयों के छात्रों के लिए खुला है: ${event.eligibleUniversities.join(', ')}।`);
    }
  }

  // 2. College Validation
  if (event.eligibleColleges && event.eligibleColleges.length > 0) {
    const userCol = (user.college || '').trim().toLowerCase();
    const matches = event.eligibleColleges.some(col => col.trim().toLowerCase() === userCol);
    if (!matches) {
      reasons.push(`This event is restricted to specific colleges. Eligible: ${event.eligibleColleges.join(', ')}.`);
      reasonsHindi.push(`यह कार्यक्रम केवल विशिष्ट महाविद्यालयों के लिए सीमित है। पात्र: ${event.eligibleColleges.join(', ')}।`);
    }
  }

  // 3. Department Validation
  if (event.eligibleDepartments && event.eligibleDepartments.length > 0) {
    const userDept = (user.department || '').trim().toLowerCase();
    const matches = event.eligibleDepartments.some(dept => dept.trim().toLowerCase() === userDept);
    if (!matches) {
      reasons.push(`Your department (${user.department || 'N/A'}) is not eligible. Allowed: ${event.eligibleDepartments.join(', ')}.`);
      reasonsHindi.push(`आपका विभाग (${user.department || 'लागू नहीं'}) पात्र नहीं है। अनुमत विभाग: ${event.eligibleDepartments.join(', ')}।`);
    }
  }

  // 4. Course Validation
  if (event.eligibleCourses && event.eligibleCourses.length > 0) {
    const userCourse = (user.course || '').trim().toLowerCase();
    const matches = event.eligibleCourses.some(course => course.trim().toLowerCase() === userCourse);
    if (!matches) {
      reasons.push(`Your course (${user.course || 'N/A'}) is not eligible. Allowed: ${event.eligibleCourses.join(', ')}.`);
      reasonsHindi.push(`आपका पाठ्यक्रम (${user.course || 'लागू नहीं'}) पात्र नहीं है। अनुमत पाठ्यक्रम: ${event.eligibleCourses.join(', ')}।`);
    }
  }

  // 5. Academic Year Validation
  if (event.eligibleYears && event.eligibleYears.length > 0) {
    const userYear = (user.year || '').trim().toLowerCase();
    const matches = event.eligibleYears.some(year => year.trim().toLowerCase() === userYear);
    if (!matches) {
      reasons.push(`Your academic year (${user.year || 'N/A'}) is not eligible. Allowed: ${event.eligibleYears.join(', ')}.`);
      reasonsHindi.push(`आपका शैक्षणिक वर्ष (${user.year || 'लागू नहीं'}) पात्र नहीं है। अनुमत वर्ष: ${event.eligibleYears.join(', ')}।`);
    }
  }

  // 6. Semester Validation
  if (event.eligibleSemesters && event.eligibleSemesters.length > 0) {
    const userSem = (user.semester || '').trim().toLowerCase();
    const matches = event.eligibleSemesters.some(sem => sem.trim().toLowerCase() === userSem);
    if (!matches) {
      reasons.push(`Your semester (${user.semester || 'N/A'}) is not eligible. Allowed: ${event.eligibleSemesters.join(', ')}.`);
      reasonsHindi.push(`आपका सेमेस्टर (${user.semester || 'लागू नहीं'}) पात्र नहीं है। अनुमत सेमेस्टर: ${event.eligibleSemesters.join(', ')}।`);
    }
  }

  return {
    eligible: reasons.length === 0,
    reasons,
    reasonsHindi
  };
}
