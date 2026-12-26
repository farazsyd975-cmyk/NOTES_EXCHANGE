import { createContext, useContext, useState, useCallback, useMemo, useEffect } from 'react';
import {
  ACTIVE_UNIVERSITY,
  INITIAL_ACADEMIC_SESSIONS,
  INITIAL_ACTIVITY,
  INITIAL_CURRICULUM_VERSIONS,
  INITIAL_CURRENT_USER,
  INITIAL_PROGRAMMES,
  INITIAL_REQUESTS,
  INITIAL_RESOURCES,
  INITIAL_SPECIALISATIONS,
  INITIAL_SUBJECTS,
  buildSubjectDuplicateKey,
} from '../data/mockData.js';

const STORAGE_KEY = 'notes_exchange_lpu_v2';

function loadPersistedState() {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return null;
    return JSON.parse(raw);
  } catch {
    return null;
  }
}

const AppContext = createContext(null);

export function AppProvider({ children }) {
  const persisted = useMemo(() => loadPersistedState(), []);

  const [user, setUser] = useState(persisted?.user || INITIAL_CURRENT_USER);
  const [isAuthenticated, setIsAuthenticated] = useState(true);
  const [isAdmin, setIsAdmin] = useState(Boolean(persisted?.isAdmin));

  // Structured academic entities (kept modular for future multi-university support)
  const [programmes] = useState(INITIAL_PROGRAMMES);
  const [specialisations, setSpecialisations] = useState(
    persisted?.specialisations || INITIAL_SPECIALISATIONS
  );
  const [academicSessions, setAcademicSessions] = useState(
    persisted?.academicSessions || INITIAL_ACADEMIC_SESSIONS
  );
  const [curriculumVersions, setCurriculumVersions] = useState(
    persisted?.curriculumVersions || INITIAL_CURRICULUM_VERSIONS
  );
  const [subjects, setSubjects] = useState(persisted?.subjects || INITIAL_SUBJECTS);

  const [resources, setResources] = useState(persisted?.resources || INITIAL_RESOURCES);
  const [requests, setRequests] = useState(persisted?.requests || INITIAL_REQUESTS);
  const [activityLog, setActivityLog] = useState(persisted?.activityLog || INITIAL_ACTIVITY);
  const [bookmarks, setBookmarks] = useState(persisted?.bookmarks || []);
  const [recentDownloads, setRecentDownloads] = useState(persisted?.recentDownloads || []);

  const [toasts, setToasts] = useState([]);
  const [previewResource, setPreviewResource] = useState(null);
  const [isUploadModalOpen, setIsUploadModalOpen] = useState(false);
  const [uploadDefaults, setUploadDefaults] = useState({});
  const [isCreateSubjectOpen, setIsCreateSubjectOpen] = useState(false);
  const [createSubjectDefaults, setCreateSubjectDefaults] = useState({});
  const [isCreateCourseOpen, setIsCreateCourseOpen] = useState(false);
  const [activeSubmitRequest, setActiveSubmitRequest] = useState(null);

  // Persist locally so imported/verified datasets survive reloads
  useEffect(() => {
    try {
      window.localStorage.setItem(
        STORAGE_KEY,
        JSON.stringify({
          user,
          isAdmin,
          specialisations,
          academicSessions,
          curriculumVersions,
          subjects,
          resources,
          requests,
          activityLog,
          bookmarks,
          recentDownloads,
        })
      );
    } catch {
      // Ignore storage quota / private-mode errors
    }
  }, [
    user,
    isAdmin,
    specialisations,
    academicSessions,
    curriculumVersions,
    subjects,
    resources,
    requests,
    activityLog,
    bookmarks,
    recentDownloads,
  ]);

  const dismissToast = useCallback((id) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  const addToast = useCallback((message, type = 'info') => {
    const id = `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
    setToasts((prev) => [...prev.slice(-3), { id, message, type }]);
    window.setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 3800);
  }, []);

  const logActivity = useCallback((type, title, meta) => {
    const item = {
      id: `act-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      type,
      title,
      meta,
      time: 'Just now',
    };
    setActivityLog((prev) => [item, ...prev].slice(0, 12));
  }, []);

  const openCreateSubjectModal = useCallback((defaults = {}) => {
    setCreateSubjectDefaults(defaults);
    setIsCreateSubjectOpen(true);
  }, []);

  const openUploadModal = useCallback((defaults = {}) => {
    setUploadDefaults(defaults);
    setIsUploadModalOpen(true);
  }, []);

  const toggleAdminMode = useCallback(() => {
    setIsAdmin((prev) => {
      const next = !prev;
      setUser((u) => ({ ...u, role: next ? 'Admin' : 'Student' }));
      addToast(
        next
          ? 'Switched to Admin mode (demo preview) — Dataset Management unlocked.'
          : 'Returned to Student mode.',
        'info'
      );
      return next;
    });
  }, [addToast]);

  // Entity lookups
  const getProgramme = useCallback(
    (id) => programmes.find((p) => p.id === id),
    [programmes]
  );

  const getCourse = useCallback(
    (id) => specialisations.find((c) => c.id === id),
    [specialisations]
  );

  const getSession = useCallback(
    (id) => academicSessions.find((s) => s.id === id),
    [academicSessions]
  );

  const getCurriculumVersion = useCallback(
    (id) => curriculumVersions.find((cv) => cv.id === id),
    [curriculumVersions]
  );

  const getSubject = useCallback(
    (id) => subjects.find((s) => s.id === id),
    [subjects]
  );

  const getUnit = useCallback(
    (subjectId, unitId) => {
      const subject = subjects.find((s) => s.id === subjectId);
      return subject?.units.find((u) => u.id === unitId);
    },
    [subjects]
  );

  // Create Specialisation / Course
  const createCourse = useCallback(
    ({ label, fullName, programmeId = 'btech' }) => {
      const cleanLabel = label.trim();
      const cleanFullName = fullName.trim() || cleanLabel;
      const candidateId = cleanLabel
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, '-')
        .replace(/^-|-$/g, '');

      const existing = specialisations.find(
        (c) =>
          c.id.toLowerCase() === candidateId.toLowerCase() ||
          c.label.toLowerCase() === cleanLabel.toLowerCase() ||
          c.fullName.toLowerCase() === cleanFullName.toLowerCase()
      );
      if (existing) {
        addToast(`Course "${existing.label}" already exists.`, 'info');
        return { created: false, course: existing };
      }

      const newCourse = {
        id: candidateId || `spec-${Date.now().toString(36)}`,
        universityId: ACTIVE_UNIVERSITY.id,
        programmeId,
        label: cleanLabel,
        fullName: cleanFullName,
        verificationStatus: isAdmin ? 'Verified' : 'Pending Verification',
      };
      setSpecialisations((prev) => {
        const otherIdx = prev.findIndex((c) => c.id === 'other');
        if (otherIdx === -1) return [...prev, newCourse];
        return [...prev.slice(0, otherIdx), newCourse, ...prev.slice(otherIdx)];
      });
      logActivity(
        'subject',
        `Added course ${newCourse.label}`,
        `${ACTIVE_UNIVERSITY.shortName} · Semesters 1–8`
      );
      addToast(`Added course "${newCourse.label}".`, 'success');
      return { created: true, course: newCourse };
    },
    [specialisations, isAdmin, addToast, logActivity]
  );

  // Create Academic Session
  const createAcademicSession = useCallback(
    ({ id, label, admissionBatch }) => {
      const cleanBatch = String(admissionBatch || '').trim();
      const cleanLabel = String(label || '').trim() || cleanBatch;
      const cleanId =
        String(id || '')
          .trim()
          .toLowerCase()
          .replace(/[^a-z0-9-]+/g, '-') ||
        cleanLabel.toLowerCase().replace(/[^a-z0-9]+/g, '-');

      if (!cleanId) return { created: false };
      const existing = academicSessions.find((s) => s.id.toLowerCase() === cleanId);
      if (existing) {
        addToast(`Academic session "${existing.label}" already exists.`, 'info');
        return { created: false, session: existing };
      }

      const session = {
        id: cleanId,
        universityId: ACTIVE_UNIVERSITY.id,
        label: cleanLabel,
        admissionBatch: cleanBatch || cleanLabel,
        isCurrent: false,
      };
      setAcademicSessions((prev) => [session, ...prev]);
      addToast(`Academic session "${session.label}" created.`, 'success');
      return { created: true, session };
    },
    [academicSessions, addToast]
  );

  // Create Curriculum Version
  const createCurriculumVersion = useCallback(
    ({ programmeId = 'btech', specialisationId, academicSessionId, versionCode, label, sourceReference = '' }) => {
      const cleanCode = String(versionCode || '').trim() || `v${academicSessionId}`;
      const id = `${programmeId}-${specialisationId}-${cleanCode}`
        .toLowerCase()
        .replace(/[^a-z0-9-]+/g, '-');

      const existing = curriculumVersions.find((cv) => cv.id === id);
      if (existing) {
        addToast(`Curriculum version "${existing.label}" already exists.`, 'info');
        return { created: false, version: existing };
      }

      const spec = specialisations.find((c) => c.id === specialisationId);
      const sess = academicSessions.find((s) => s.id === academicSessionId);
      const version = {
        id,
        universityId: ACTIVE_UNIVERSITY.id,
        programmeId,
        specialisationId,
        academicSessionId,
        versionCode: cleanCode,
        label:
          label?.trim() ||
          `B.Tech ${spec?.label || specialisationId} · ${sess?.label || academicSessionId} (${cleanCode})`,
        sourceReference: sourceReference.trim(),
      };
      setCurriculumVersions((prev) => [version, ...prev]);
      addToast(`Curriculum version "${version.label}" added.`, 'success');
      return { created: true, version };
    },
    [curriculumVersions, specialisations, academicSessions, addToast]
  );

  // Case-insensitive duplicate check using:
  // University + Programme + Specialisation + Academic Session + Subject Code
  const findDuplicateSubject = useCallback(
    ({
      universityId = ACTIVE_UNIVERSITY.id,
      programmeId = 'btech',
      specialisationId,
      course,
      academicSessionId,
      code,
      excludeId,
    }) => {
      const specId = specialisationId || course;
      const normalizedCode = String(code || '').trim().toUpperCase();
      if (!normalizedCode || !specId || !academicSessionId) return null;

      const targetKey = buildSubjectDuplicateKey({
        universityId,
        programmeId,
        specialisationId: specId,
        academicSessionId,
        code: normalizedCode,
      });

      return (
        subjects.find(
          (s) =>
            s.id !== excludeId &&
            buildSubjectDuplicateKey(s) === targetKey
        ) || null
      );
    },
    [subjects]
  );

  const createSubject = useCallback(
    (payload) => {
      const universityId = payload.universityId || ACTIVE_UNIVERSITY.id;
      const programmeId = payload.programmeId || 'btech';
      const specialisationId = payload.specialisationId || payload.course;
      const academicSessionId =
        payload.academicSessionId || academicSessions[0]?.id || '2026-27';
      const curriculumVersionId = payload.curriculumVersionId || '';
      const semester = Number(payload.semester);
      const code = String(payload.code || '').trim().toUpperCase();
      const name = String(payload.name || '').trim();
      const credits =
        payload.credits !== undefined && payload.credits !== null && payload.credits !== ''
          ? Number(payload.credits)
          : null;
      const subjectType = String(payload.subjectType || '').trim();
      const sourceReference = String(payload.sourceReference || '').trim();

      const existing = findDuplicateSubject({
        universityId,
        programmeId,
        specialisationId,
        academicSessionId,
        code,
      });

      if (existing) {
        const specObj = specialisations.find((c) => c.id === existing.specialisationId);
        const sessObj = academicSessions.find((s) => s.id === existing.academicSessionId);
        addToast(
          `${existing.code} already exists for ${specObj?.label || existing.specialisationId} (${sessObj?.label || existing.academicSessionId}). Redirecting to the existing subject.`,
          'info'
        );
        return { created: false, existingSubject: existing };
      }

      const rawUnitCount =
        payload.unitCount !== undefined && payload.unitCount !== ''
          ? Math.max(0, Math.min(12, Number(payload.unitCount) || 0))
          : 0;
      const slug = `${universityId}-${programmeId}-${specialisationId}-${academicSessionId}-${code}`
        .toLowerCase()
        .replace(/[^a-z0-9-]+/g, '-');
      const uniqueId = subjects.some((s) => s.id === slug)
        ? `${slug}-${Date.now().toString(36)}`
        : slug;

      // Never auto-fabricate unit titles or mark unverified data as Verified!
      const suppliedUnits = Array.isArray(payload.unitTitles)
        ? payload.unitTitles
            .map((t) => String(t || '').trim())
            .filter(Boolean)
            .map((title, idx) => ({
              id: `${uniqueId}-u${idx + 1}`,
              number: idx + 1,
              title,
              verified: Boolean(payload.verificationStatus === 'Verified' && sourceReference),
            }))
        : [];

      const verificationStatus =
        payload.verificationStatus === 'Verified' && sourceReference && name
          ? 'Verified'
          : name
          ? 'Pending Verification'
          : 'Needs Review';

      const newSubject = {
        id: uniqueId,
        universityId,
        programmeId,
        specialisationId,
        course: specialisationId,
        academicSessionId,
        curriculumVersionId,
        semester,
        code,
        name,
        credits: credits !== null && !Number.isNaN(credits) ? credits : null,
        subjectType,
        unitCount: suppliedUnits.length > 0 ? suppliedUnits.length : rawUnitCount,
        units: suppliedUnits,
        sourceReference,
        verificationStatus,
        popularity: 0,
        updatedAt: new Date().toISOString().slice(0, 10),
      };

      setSubjects((prev) => [newSubject, ...prev]);
      const specObj = specialisations.find((c) => c.id === specialisationId);
      logActivity(
        'subject',
        `Added ${newSubject.code}${newSubject.name ? ` — ${newSubject.name}` : ''} (${verificationStatus})`,
        `${specObj?.label || specialisationId} · Sem ${semester}`
      );
      addToast(
        verificationStatus === 'Verified'
          ? `Added verified subject ${newSubject.code}.`
          : `Added ${newSubject.code} as ${verificationStatus}.`,
        'success'
      );
      return { created: true, subject: newSubject };
    },
    [subjects, specialisations, academicSessions, findDuplicateSubject, addToast, logActivity]
  );

  // Admin: update an existing subject (including units & metadata)
  const updateSubject = useCallback(
    (subjectId, updates) => {
      const target = subjects.find((s) => s.id === subjectId);
      if (!target) return { updated: false };

      const nextCode = updates.code !== undefined ? String(updates.code).trim().toUpperCase() : target.code;
      const nextSpec = updates.specialisationId ?? target.specialisationId;
      const nextSession = updates.academicSessionId ?? target.academicSessionId;
      const nextProgramme = updates.programmeId ?? target.programmeId;

      const duplicate = findDuplicateSubject({
        universityId: target.universityId,
        programmeId: nextProgramme,
        specialisationId: nextSpec,
        academicSessionId: nextSession,
        code: nextCode,
        excludeId: subjectId,
      });

      if (duplicate) {
        addToast(
          `Cannot update: ${nextCode} already exists for the same programme, specialisation, and session.`,
          'error'
        );
        return { updated: false, duplicate };
      }

      const nextSource =
        updates.sourceReference !== undefined
          ? String(updates.sourceReference).trim()
          : target.sourceReference;
      const nextName =
        updates.name !== undefined ? String(updates.name).trim() : target.name;
      const requestedStatus = updates.verificationStatus ?? target.verificationStatus;

      // Enforce source requirement before marking Verified
      if (requestedStatus === 'Verified' && (!nextSource || !nextName)) {
        addToast(
          'A subject name and official source reference are required before marking it Verified.',
          'error'
        );
        return { updated: false };
      }

      setSubjects((prev) =>
        prev.map((s) => {
          if (s.id !== subjectId) return s;
          const nextUnits = Array.isArray(updates.units)
            ? updates.units.map((u, idx) => ({
                id: u.id || `${s.id}-u${idx + 1}`,
                number: idx + 1,
                title: String(u.title || '').trim(),
                verified: requestedStatus === 'Verified',
              }))
            : s.units;
          const nextUnitCount =
            updates.units !== undefined
              ? nextUnits.length
              : updates.unitCount !== undefined && updates.unitCount !== ''
              ? Number(updates.unitCount)
              : s.unitCount;

          return {
            ...s,
            ...updates,
            code: nextCode,
            name: nextName,
            programmeId: nextProgramme,
            specialisationId: nextSpec,
            course: nextSpec,
            academicSessionId: nextSession,
            semester: updates.semester !== undefined ? Number(updates.semester) : s.semester,
            credits:
              updates.credits === '' || updates.credits === null
                ? null
                : updates.credits !== undefined
                ? Number(updates.credits)
                : s.credits,
            sourceReference: nextSource,
            verificationStatus: requestedStatus,
            units: nextUnits,
            unitCount: nextUnitCount,
            updatedAt: new Date().toISOString().slice(0, 10),
          };
        })
      );

      addToast(`Updated ${nextCode}.`, 'success');
      return { updated: true };
    },
    [subjects, findDuplicateSubject, addToast]
  );

  // Admin: Approve a subject as Verified (requires sourceReference & name)
  const approveSubjectVerification = useCallback(
    (subjectId) => {
      const target = subjects.find((s) => s.id === subjectId);
      if (!target) return false;
      if (!target.name?.trim()) {
        addToast(`Add a subject name for ${target.code} before verifying.`, 'error');
        return false;
      }
      if (!target.sourceReference?.trim()) {
        addToast(
          `Add an official source document/reference for ${target.code} before marking it Verified.`,
          'error'
        );
        return false;
      }
      setSubjects((prev) =>
        prev.map((s) =>
          s.id === subjectId
            ? {
                ...s,
                verificationStatus: 'Verified',
                units: s.units.map((u) => ({ ...u, verified: true })),
                updatedAt: new Date().toISOString().slice(0, 10),
              }
            : s
        )
      );
      logActivity(
        'fulfilled',
        `Verified ${target.code} — ${target.name}`,
        `Source: ${target.sourceReference}`
      );
      addToast(`${target.code} approved as Verified.`, 'success');
      return true;
    },
    [subjects, addToast, logActivity]
  );

  const setSubjectVerificationStatus = useCallback(
    (subjectId, status) => {
      if (status === 'Verified') {
        return approveSubjectVerification(subjectId);
      }
      setSubjects((prev) =>
        prev.map((s) =>
          s.id === subjectId
            ? {
                ...s,
                verificationStatus: status,
                updatedAt: new Date().toISOString().slice(0, 10),
              }
            : s
        )
      );
      addToast(`Subject status set to ${status}.`, 'info');
      return true;
    },
    [approveSubjectVerification, addToast]
  );

  const deleteSubject = useCallback(
    (subjectId) => {
      const target = subjects.find((s) => s.id === subjectId);
      setSubjects((prev) => prev.filter((s) => s.id !== subjectId));
      if (target) {
        addToast(`Removed ${target.code}.`, 'info');
      }
    },
    [subjects, addToast]
  );

  // Admin: Batch import staged CSV/JSON rows (always staged as Pending Verification / Needs Review)
  const importStagedSubjects = useCallback(
    (stagedRows) => {
      let importedCount = 0;
      let skippedDuplicates = 0;

      const existingKeys = new Set(subjects.map((s) => buildSubjectDuplicateKey(s)));
      const newRecords = [];

      stagedRows.forEach((row, idx) => {
        if (!row.selected) return;
        const code = String(row.code || '').trim().toUpperCase();
        if (!code || !row.specialisationId || !row.academicSessionId) return;

        const key = buildSubjectDuplicateKey({
          universityId: row.universityId || ACTIVE_UNIVERSITY.id,
          programmeId: row.programmeId || 'btech',
          specialisationId: row.specialisationId,
          academicSessionId: row.academicSessionId,
          code,
        });

        if (existingKeys.has(key)) {
          skippedDuplicates += 1;
          return;
        }
        existingKeys.add(key);

        const id = `${row.universityId || 'lpu'}-${row.programmeId || 'btech'}-${row.specialisationId}-${row.academicSessionId}-${code}`
          .toLowerCase()
          .replace(/[^a-z0-9-]+/g, '-');

        const units = Array.isArray(row.unitTitles)
          ? row.unitTitles.map((title, uIdx) => ({
              id: `${id}-u${uIdx + 1}`,
              number: uIdx + 1,
              title: String(title || '').trim(),
              verified: false,
            }))
          : [];

        const hasMissing =
          !row.name?.trim() ||
          row.credits === null ||
          row.credits === '' ||
          !row.subjectType?.trim() ||
          !row.sourceReference?.trim();

        newRecords.push({
          id: subjects.some((s) => s.id === id) ? `${id}-${Date.now().toString(36)}-${idx}` : id,
          universityId: row.universityId || ACTIVE_UNIVERSITY.id,
          programmeId: row.programmeId || 'btech',
          specialisationId: row.specialisationId,
          course: row.specialisationId,
          academicSessionId: row.academicSessionId,
          curriculumVersionId: row.curriculumVersionId || '',
          semester: Number(row.semester) || 1,
          code,
          name: String(row.name || '').trim(),
          credits:
            row.credits === null || row.credits === '' || Number.isNaN(Number(row.credits))
              ? null
              : Number(row.credits),
          subjectType: String(row.subjectType || '').trim(),
          unitCount: units.length > 0 ? units.length : Number(row.unitCount) || 0,
          units,
          sourceReference: String(row.sourceReference || '').trim(),
          // Never auto-publish imported subjects as Verified
          verificationStatus: hasMissing ? 'Needs Review' : 'Pending Verification',
          popularity: 0,
          updatedAt: new Date().toISOString().slice(0, 10),
        });
        importedCount += 1;
      });

      if (newRecords.length > 0) {
        setSubjects((prev) => [...newRecords, ...prev]);
        logActivity(
          'subject',
          `Imported ${importedCount} subject(s) for review`,
          skippedDuplicates > 0 ? `${skippedDuplicates} duplicate(s) skipped` : 'Pending Verification'
        );
      }

      addToast(
        `Imported ${importedCount} subject(s)${
          skippedDuplicates > 0 ? `, skipped ${skippedDuplicates} duplicate(s)` : ''
        }. All imported rows require verification before publishing.`,
        importedCount > 0 ? 'success' : 'info'
      );

      return { importedCount, skippedDuplicates };
    },
    [subjects, addToast, logActivity]
  );

  const resetDataset = useCallback(() => {
    setSpecialisations(INITIAL_SPECIALISATIONS);
    setAcademicSessions(INITIAL_ACADEMIC_SESSIONS);
    setCurriculumVersions(INITIAL_CURRICULUM_VERSIONS);
    setSubjects(INITIAL_SUBJECTS);
    setResources(INITIAL_RESOURCES);
    setRequests(INITIAL_REQUESTS);
    setActivityLog(INITIAL_ACTIVITY);
    setBookmarks([]);
    setRecentDownloads([]);
    setUser(INITIAL_CURRENT_USER);
    try {
      window.localStorage.removeItem(STORAGE_KEY);
    } catch {
      // ignore
    }
    addToast('Dataset reset to clean initial LPU template.', 'info');
  }, [addToast]);

  const toggleBookmark = useCallback(
    (resourceId) => {
      setBookmarks((prev) => {
        const exists = prev.includes(resourceId);
        addToast(
          exists ? 'Removed from saved notes.' : 'Saved to your dashboard.',
          exists ? 'info' : 'success'
        );
        return exists ? prev.filter((id) => id !== resourceId) : [resourceId, ...prev];
      });
    },
    [addToast]
  );

  const downloadResource = useCallback(
    (resource) => {
      if (!resource) return;
      setResources((prev) =>
        prev.map((r) => (r.id === resource.id ? { ...r, downloads: r.downloads + 1 } : r))
      );
      setRecentDownloads((prev) =>
        [
          { resourceId: resource.id, downloadedAt: 'Just now' },
          ...prev.filter((d) => d.resourceId !== resource.id),
        ].slice(0, 8)
      );
      const subj = subjects.find((s) => s.id === resource.subjectId);
      logActivity(
        'download',
        `Downloaded ${resource.title}`,
        `${subj?.code || 'Notes'} · ${resource.format}`
      );
      addToast(`Preparing "${resource.title}" (${resource.format}) — mock download started.`, 'success');
    },
    [addToast, logActivity, subjects]
  );

  const createRequest = useCallback(
    (payload) => {
      const subject = payload.subjectId
        ? subjects.find((s) => s.id === payload.subjectId)
        : null;
      const subjectCode = (payload.subjectCode || subject?.code || '').trim().toUpperCase();
      const rewardCoins = Math.max(10, Number(payload.rewardCoins) || 50);
      const specId = payload.course || payload.specialisationId || subject?.specialisationId || 'cse';
      const newRequest = {
        id: `req-${Date.now()}`,
        universityId: ACTIVE_UNIVERSITY.id,
        title: payload.title.trim(),
        subjectId: subject?.id || payload.subjectId || '',
        subjectCode,
        course: specId,
        specialisationId: specId,
        semester: Number(payload.semester) || subject?.semester || 1,
        unitNumber: Number(payload.unitNumber) || 1,
        resourceType: payload.resourceType || 'Lecture Notes',
        description: (payload.description || '').trim(),
        requestedBy: user.id,
        requestedByName: user.name,
        createdDate: new Date().toISOString().slice(0, 10),
        relativeDate: 'Just now',
        deadline: payload.deadline || '',
        status: 'Open',
        rewardCoins,
        submissions: 0,
        upvotes: 1,
        upvotedByMe: true,
      };
      setRequests((prev) => [newRequest, ...prev]);
      const specObj = specialisations.find((c) => c.id === specId);
      logActivity(
        'request',
        `Requested ${subjectCode || 'Notes'} — ${newRequest.title}`,
        `${specObj?.label || specId} · Sem ${newRequest.semester} · Unit ${newRequest.unitNumber}`
      );
      addToast('Request posted.', 'success');
      return newRequest;
    },
    [addToast, logActivity, subjects, specialisations, user.id, user.name]
  );

  const submitNotesForRequest = useCallback(
    (request, payload) => {
      const subject = subjects.find((s) => s.id === request.subjectId);
      const targetUnit =
        subject?.units.find((u) => u.number === Number(request.unitNumber)) ||
        subject?.units[0];

      const newRes = {
        id: `res-${Date.now()}`,
        title: payload.title.trim(),
        subjectId: request.subjectId || '',
        subjectCode: subject?.code || request.subjectCode || '',
        unitId: targetUnit?.id || '',
        unitNumber: Number(request.unitNumber) || targetUnit?.number || 1,
        type: payload.type || request.resourceType,
        format: payload.format || 'PDF',
        pages: Number(payload.pages) || null,
        size: payload.size || '—',
        uploaderId: user.id,
        uploaderName: user.name,
        uploadDate: new Date().toISOString().slice(0, 10),
        relativeDate: 'Just now',
        downloads: 0,
        summary: (payload.summary || '').trim(),
        verified: false,
      };

      setResources((prev) => [newRes, ...prev]);
      setRequests((prev) =>
        prev.map((req) =>
          req.id === request.id
            ? {
                ...req,
                submissions: (req.submissions || 0) + 1,
                status: req.status === 'Open' ? 'In Progress' : req.status,
              }
            : req
        )
      );

      const coinsEarned = request.rewardCoins || 50;
      setUser((prev) => ({
        ...prev,
        uploads: prev.uploads + 1,
        notesCoins: (prev.notesCoins || 0) + coinsEarned,
        points: {
          weekly: prev.points.weekly + 25,
          monthly: prev.points.monthly + 25,
          allTime: prev.points.allTime + 25,
        },
      }));

      logActivity(
        'reward',
        `Submitted notes for ${subject?.code || request.subjectCode || ''} — ${request.title}`,
        `+${coinsEarned} NotesCoins`
      );
      addToast(`Notes submitted (+${coinsEarned} NotesCoins).`, 'success');
      return newRes;
    },
    [addToast, logActivity, subjects, user.id, user.name]
  );

  const toggleRequestUpvote = useCallback((requestId) => {
    setRequests((prev) =>
      prev.map((req) => {
        if (req.id !== requestId) return req;
        const nextVoted = !req.upvotedByMe;
        return {
          ...req,
          upvotedByMe: nextVoted,
          upvotes: nextVoted ? req.upvotes + 1 : Math.max(0, req.upvotes - 1),
        };
      })
    );
  }, []);

  const markRequestFulfilled = useCallback(
    (requestId) => {
      const target = requests.find((r) => r.id === requestId);
      setRequests((prev) =>
        prev.map((req) => (req.id === requestId ? { ...req, status: 'Fulfilled' } : req))
      );
      if (target) {
        logActivity('fulfilled', `Fulfilled request: ${target.title}`, target.subjectCode || '');
      }
      addToast('Request marked fulfilled.', 'success');
    },
    [addToast, logActivity, requests]
  );

  const uploadResourceMock = useCallback(
    (payload) => {
      const subj = subjects.find((s) => s.id === payload.subjectId);
      const unit = subj?.units.find((u) => u.id === payload.unitId);
      const newRes = {
        id: `res-${Date.now()}`,
        title: payload.title.trim(),
        subjectId: payload.subjectId,
        subjectCode: subj?.code || '',
        unitId: payload.unitId || '',
        unitNumber: unit?.number || Number(payload.unitNumber) || 1,
        type: payload.type,
        format: payload.format || 'PDF',
        pages: Number(payload.pages) || null,
        size: payload.size || 'Local file',
        uploaderId: user.id,
        uploaderName: user.name,
        uploadDate: new Date().toISOString().slice(0, 10),
        relativeDate: 'Just now',
        downloads: 0,
        summary: (payload.summary || '').trim(),
        verified: false,
      };
      setResources((prev) => [newRes, ...prev]);
      setUser((prev) => ({
        ...prev,
        uploads: prev.uploads + 1,
        notesCoins: (prev.notesCoins || 0) + 25,
        points: {
          weekly: prev.points.weekly + 25,
          monthly: prev.points.monthly + 25,
          allTime: prev.points.allTime + 25,
        },
      }));
      logActivity(
        'upload',
        `Uploaded ${newRes.title}`,
        `${subj?.code || ''}${newRes.unitNumber ? ` · Unit ${newRes.unitNumber}` : ''} · +25 NotesCoins`
      );
      addToast(`"${newRes.title}" added locally (+25 NotesCoins).`, 'success');
      return newRes;
    },
    [addToast, logActivity, subjects, user.id, user.name]
  );

  const loginMock = useCallback(
    (email) => {
      if (email) {
        setUser((prev) => ({ ...prev, email }));
      }
      setIsAuthenticated(true);
      addToast('Signed in (demo session).', 'success');
    },
    [addToast]
  );

  const registerMock = useCallback(
    ({ name, email, semester, course, department }) => {
      const cleanName = name.trim() || 'LPU Student';
      const initials = cleanName
        .split(' ')
        .filter(Boolean)
        .slice(0, 2)
        .map((p) => p[0].toUpperCase())
        .join('');
      const matchedCourse = course ? specialisations.find((c) => c.id === course) : null;
      setUser((prev) => ({
        ...prev,
        name: cleanName,
        email: email.trim(),
        initials: initials || 'LS',
        universityId: ACTIVE_UNIVERSITY.id,
        course: matchedCourse?.id || prev.course,
        specialisationId: matchedCourse?.id || prev.specialisationId,
        semester: Number(semester) || prev.semester,
        department: matchedCourse?.fullName || department || prev.department,
      }));
      setIsAuthenticated(true);
      addToast(`Welcome to NotesExchange, ${cleanName}.`, 'success');
    },
    [addToast, specialisations]
  );

  const logoutMock = useCallback(() => {
    setIsAuthenticated(false);
    addToast('Signed out.', 'info');
  }, [addToast]);

  const updateProfileMock = useCallback(
    (updates) => {
      setUser((prev) => {
        const nextName = updates.name?.trim() || prev.name;
        const initials = nextName
          .split(' ')
          .filter(Boolean)
          .slice(0, 2)
          .map((p) => p[0].toUpperCase())
          .join('');
        return {
          ...prev,
          ...updates,
          name: nextName,
          initials: initials || prev.initials,
        };
      });
      addToast('Profile updated.', 'success');
    },
    [addToast]
  );

  const value = useMemo(
    () => ({
      university: ACTIVE_UNIVERSITY,
      user,
      isAuthenticated,
      isAdmin,
      programmes,
      specialisations,
      courses: specialisations,
      academicSessions,
      curriculumVersions,
      subjects,
      resources,
      requests,
      activityLog,
      bookmarks,
      recentDownloads,
      toasts,
      previewResource,
      isUploadModalOpen,
      uploadDefaults,
      isCreateSubjectOpen,
      createSubjectDefaults,
      isCreateCourseOpen,
      activeSubmitRequest,
      setPreviewResource,
      setIsUploadModalOpen,
      openUploadModal,
      setIsCreateSubjectOpen,
      openCreateSubjectModal,
      setIsCreateCourseOpen,
      setActiveSubmitRequest,
      toggleAdminMode,
      getProgramme,
      getCourse,
      getSession,
      getCurriculumVersion,
      getSubject,
      getUnit,
      createCourse,
      createAcademicSession,
      createCurriculumVersion,
      findDuplicateSubject,
      createSubject,
      updateSubject,
      approveSubjectVerification,
      setSubjectVerificationStatus,
      deleteSubject,
      importStagedSubjects,
      resetDataset,
      addToast,
      dismissToast,
      toggleBookmark,
      downloadResource,
      createRequest,
      submitNotesForRequest,
      toggleRequestUpvote,
      markRequestFulfilled,
      uploadResourceMock,
      loginMock,
      registerMock,
      logoutMock,
      updateProfileMock,
    }),
    [
      user,
      isAuthenticated,
      isAdmin,
      programmes,
      specialisations,
      academicSessions,
      curriculumVersions,
      subjects,
      resources,
      requests,
      activityLog,
      bookmarks,
      recentDownloads,
      toasts,
      previewResource,
      isUploadModalOpen,
      uploadDefaults,
      isCreateSubjectOpen,
      createSubjectDefaults,
      isCreateCourseOpen,
      activeSubmitRequest,
      openUploadModal,
      openCreateSubjectModal,
      toggleAdminMode,
      getProgramme,
      getCourse,
      getSession,
      getCurriculumVersion,
      getSubject,
      getUnit,
      createCourse,
      createAcademicSession,
      createCurriculumVersion,
      findDuplicateSubject,
      createSubject,
      updateSubject,
      approveSubjectVerification,
      setSubjectVerificationStatus,
      deleteSubject,
      importStagedSubjects,
      resetDataset,
      addToast,
      dismissToast,
      toggleBookmark,
      downloadResource,
      createRequest,
      submitNotesForRequest,
      toggleRequestUpvote,
      markRequestFulfilled,
      uploadResourceMock,
      loginMock,
      registerMock,
      logoutMock,
      updateProfileMock,
    ]
  );

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
}

export function useApp() {
  const ctx = useContext(AppContext);
  if (!ctx) {
    throw new Error('useApp must be used inside AppProvider');
  }
  return ctx;
}
