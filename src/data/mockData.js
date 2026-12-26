// Centralised LPU academic dataset architecture.
// Kept modular via universityId / programmeId / specialisationId / academicSessionId / curriculumVersionId.
//
// INTEGRITY RULE:
// - Do NOT seed fictional subject codes, names, semester mappings, credits, or unit syllabi.
// - Never mark a subject as "Verified" without an official source document / reference.

export const VERIFICATION_STATUSES = [
  'Verified',
  'Pending Verification',
  'Needs Review',
];

export const SUBJECT_TYPES = [
  'Core',
  'Elective',
  'Lab',
  'Project',
  'Seminar',
  'Open Elective',
  'Departmental Elective',
];

export const RESOURCE_TYPES = [
  'Lecture Notes',
  'Handwritten Notes',
  'Previous Papers',
  'Lab Manual',
  'Slide Deck',
  'Study Guide',
  'Assignment Solutions',
];

// 1. University entity
export const ACTIVE_UNIVERSITY = {
  id: 'lpu',
  name: 'Lovely Professional University',
  shortName: 'LPU',
  city: 'Phagwara, Punjab',
  domain: 'lpu.in',
};

export const INITIAL_UNIVERSITIES = [ACTIVE_UNIVERSITY];

// 2. Programme entity
export const INITIAL_PROGRAMMES = [
  {
    id: 'btech',
    universityId: ACTIVE_UNIVERSITY.id,
    name: 'B.Tech',
    fullName: 'Bachelor of Technology',
    durationSemesters: 8,
  },
];

// 3. Specialisation entity (maps to the "Course" filter shown to students)
export const INITIAL_SPECIALISATIONS = [
  {
    id: 'cse',
    universityId: ACTIVE_UNIVERSITY.id,
    programmeId: 'btech',
    label: 'CSE',
    fullName: 'Computer Science and Engineering (CSE)',
    verificationStatus: 'Verified',
  },
  {
    id: 'cse-aiml',
    universityId: ACTIVE_UNIVERSITY.id,
    programmeId: 'btech',
    label: 'CSE AI & ML',
    fullName: 'Computer Science and Engineering (AI & ML)',
    verificationStatus: 'Verified',
  },
  {
    id: 'cse-ds',
    universityId: ACTIVE_UNIVERSITY.id,
    programmeId: 'btech',
    label: 'CSE Data Science',
    fullName: 'Computer Science and Engineering (Data Science)',
    verificationStatus: 'Verified',
  },
  {
    id: 'other',
    universityId: ACTIVE_UNIVERSITY.id,
    programmeId: 'btech',
    label: 'Other',
    fullName: 'Other Verified Specialisations',
    verificationStatus: 'Verified',
  },
];

// Backward-compatible aliases for existing imports
export const INITIAL_COURSES = INITIAL_SPECIALISATIONS;
export const COURSES = INITIAL_SPECIALISATIONS;

// 4. Academic Session entity (admission batches / term years)
export const INITIAL_ACADEMIC_SESSIONS = [
  {
    id: '2026-27',
    universityId: ACTIVE_UNIVERSITY.id,
    label: '2026–2027',
    admissionBatch: '2026',
    isCurrent: true,
  },
  {
    id: '2025-26',
    universityId: ACTIVE_UNIVERSITY.id,
    label: '2025–2026',
    admissionBatch: '2025',
    isCurrent: false,
  },
  {
    id: '2024-25',
    universityId: ACTIVE_UNIVERSITY.id,
    label: '2024–2025',
    admissionBatch: '2024',
    isCurrent: false,
  },
  {
    id: '2023-24',
    universityId: ACTIVE_UNIVERSITY.id,
    label: '2023–2024',
    admissionBatch: '2023',
    isCurrent: false,
  },
];

// 5. Curriculum Version entity (distinct per admission batch / specialisation)
export const INITIAL_CURRICULUM_VERSIONS = [
  {
    id: 'btech-cse-2026',
    universityId: ACTIVE_UNIVERSITY.id,
    programmeId: 'btech',
    specialisationId: 'cse',
    academicSessionId: '2026-27',
    versionCode: 'v2026',
    label: 'B.Tech CSE · Batch 2026',
    sourceReference: '',
  },
  {
    id: 'btech-cse-2025',
    universityId: ACTIVE_UNIVERSITY.id,
    programmeId: 'btech',
    specialisationId: 'cse',
    academicSessionId: '2025-26',
    versionCode: 'v2025',
    label: 'B.Tech CSE · Batch 2025',
    sourceReference: '',
  },
  {
    id: 'btech-aiml-2026',
    universityId: ACTIVE_UNIVERSITY.id,
    programmeId: 'btech',
    specialisationId: 'cse-aiml',
    academicSessionId: '2026-27',
    versionCode: 'v2026',
    label: 'B.Tech CSE AI & ML · Batch 2026',
    sourceReference: '',
  },
  {
    id: 'btech-ds-2026',
    universityId: ACTIVE_UNIVERSITY.id,
    programmeId: 'btech',
    specialisationId: 'cse-ds',
    academicSessionId: '2026-27',
    versionCode: 'v2026',
    label: 'B.Tech CSE Data Science · Batch 2026',
    sourceReference: '',
  },
];

// 6. Semester entity (1–8)
export const SEMESTERS = [
  { id: 1, number: 1, label: 'Semester 1', shortLabel: 'Sem 1', yearLabel: 'Year 1' },
  { id: 2, number: 2, label: 'Semester 2', shortLabel: 'Sem 2', yearLabel: 'Year 1' },
  { id: 3, number: 3, label: 'Semester 3', shortLabel: 'Sem 3', yearLabel: 'Year 2' },
  { id: 4, number: 4, label: 'Semester 4', shortLabel: 'Sem 4', yearLabel: 'Year 2' },
  { id: 5, number: 5, label: 'Semester 5', shortLabel: 'Sem 5', yearLabel: 'Year 3' },
  { id: 6, number: 6, label: 'Semester 6', shortLabel: 'Sem 6', yearLabel: 'Year 3' },
  { id: 7, number: 7, label: 'Semester 7', shortLabel: 'Sem 7', yearLabel: 'Year 4' },
  { id: 8, number: 8, label: 'Semester 8', shortLabel: 'Sem 8', yearLabel: 'Year 4' },
];

// 7. Subject & 8. Subject Units entities
// Only unverified reference placeholders explicitly cited by project owners are seeded here.
// Credits, source documents, and unit syllabi must be imported/entered from official LPU curriculum documents
// and approved by an admin before becoming "Verified".
export const INITIAL_SUBJECTS = [
  {
    id: 'lpu-btech-cse-2025-26-cse205',
    universityId: 'lpu',
    programmeId: 'btech',
    specialisationId: 'cse',
    course: 'cse',
    academicSessionId: '2025-26',
    curriculumVersionId: 'btech-cse-2025',
    semester: 3,
    code: 'CSE205',
    name: 'Data Structures and Algorithms',
    credits: null,
    subjectType: 'Core',
    unitCount: 0,
    units: [],
    sourceReference: '',
    verificationStatus: 'Pending Verification',
    popularity: 100,
    updatedAt: '2026-12-26',
  },
  {
    id: 'lpu-btech-cse-2025-26-cse438',
    universityId: 'lpu',
    programmeId: 'btech',
    specialisationId: 'cse',
    course: 'cse',
    academicSessionId: '2025-26',
    curriculumVersionId: 'btech-cse-2025',
    semester: 4,
    code: 'CSE438',
    name: '',
    credits: null,
    subjectType: '',
    unitCount: 0,
    units: [],
    sourceReference: '',
    verificationStatus: 'Needs Review',
    popularity: 50,
    updatedAt: '2026-12-26',
  },
];

export const SUBJECTS = INITIAL_SUBJECTS;

// No fabricated notes, requests, or contributor scores are seeded.
export const INITIAL_RESOURCES = [];
export const INITIAL_REQUESTS = [];
export const INITIAL_ACTIVITY = [];

export const INITIAL_CURRENT_USER = {
  id: 'student-local',
  username: 'student',
  name: 'LPU Student',
  email: 'student@lpu.in',
  initials: 'LS',
  role: 'Student', // Toggleable to 'Admin' in demo mode for Academic Dataset Management
  universityId: ACTIVE_UNIVERSITY.id,
  programmeId: 'btech',
  course: 'cse',
  specialisationId: 'cse',
  department: 'Computer Science and Engineering (CSE)',
  semester: 3,
  batch: '2025–2029',
  bio: '',
  joinedDate: '2026',
  uploads: 0,
  downloadsReceived: 0,
  requestsFulfilled: 0,
  notesCoins: 0,
  points: { weekly: 0, monthly: 0, allTime: 0 },
  badges: [],
};

export const CONTRIBUTORS = [INITIAL_CURRENT_USER];

// Helpers
export const getUniversityById = (id) =>
  id === ACTIVE_UNIVERSITY.id ? ACTIVE_UNIVERSITY : null;

export const getCourseById = (id, specialisations = INITIAL_SPECIALISATIONS) =>
  specialisations.find((c) => c.id === id);

export const getSubjectById = (id, subjects = INITIAL_SUBJECTS) =>
  subjects.find((s) => s.id === id);

export const getContributorById = (id, contributors = CONTRIBUTORS) =>
  contributors.find((c) => c.id === id);

export const getUnitById = (subjectId, unitId, subjects = INITIAL_SUBJECTS) => {
  const subject = getSubjectById(subjectId, subjects);
  return subject?.units.find((u) => u.id === unitId);
};

export const getSemesterById = (num) =>
  SEMESTERS.find((s) => s.id === Number(num));

export const getSubjectsBySemester = (num, subjects = INITIAL_SUBJECTS) =>
  subjects.filter((s) => Number(s.semester) === Number(num));

export const getSubjectResourceCount = (subjectId, resources = INITIAL_RESOURCES) =>
  resources.filter((r) => r.subjectId === subjectId).length;

export const getUnitResourceCount = (unitId, resources = INITIAL_RESOURCES) =>
  resources.filter((r) => r.unitId === unitId).length;

export const getSemesterResourceCount = (
  semesterNum,
  resources = INITIAL_RESOURCES,
  subjects = INITIAL_SUBJECTS
) => {
  const subjectIds = new Set(getSubjectsBySemester(semesterNum, subjects).map((s) => s.id));
  return resources.filter((r) => subjectIds.has(r.subjectId)).length;
};

// Composite case-insensitive duplicate key:
// University + Programme + Specialisation + Academic Session + Subject Code
export const buildSubjectDuplicateKey = ({
  universityId,
  programmeId,
  specialisationId,
  academicSessionId,
  code,
}) =>
  [
    String(universityId || '').trim().toLowerCase(),
    String(programmeId || '').trim().toLowerCase(),
    String(specialisationId || '').trim().toLowerCase(),
    String(academicSessionId || '').trim().toLowerCase(),
    String(code || '').trim().toUpperCase(),
  ].join('::');
