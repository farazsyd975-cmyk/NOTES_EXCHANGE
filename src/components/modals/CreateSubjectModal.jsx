import { useEffect, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { AlertCircle, ArrowRight, Plus } from 'lucide-react';
import { SEMESTERS, SUBJECT_TYPES } from '../../data/mockData.js';
import { useApp } from '../../context/AppContext.jsx';
import { Modal } from '../ui/Modal.jsx';
import { Button } from '../ui/Button.jsx';
import { Input, Select } from '../ui/Input.jsx';

export function CreateSubjectModal() {
  const {
    university,
    programmes,
    specialisations,
    academicSessions,
    isCreateSubjectOpen,
    setIsCreateSubjectOpen,
    createSubjectDefaults,
    createCourse,
    getCourse,
    getSession,
    findDuplicateSubject,
    createSubject,
  } = useApp();
  const navigate = useNavigate();
  const redirectTimerRef = useRef(null);

  const [specialisationId, setSpecialisationId] = useState(specialisations[0]?.id || 'cse');
  const [academicSessionId, setAcademicSessionId] = useState(academicSessions[0]?.id || '2026-27');
  const [semester, setSemester] = useState('1');
  const [code, setCode] = useState('');
  const [name, setName] = useState('');
  const [credits, setCredits] = useState('');
  const [subjectType, setSubjectType] = useState('Core');
  const [unitCount, setUnitCount] = useState('');
  const [sourceReference, setSourceReference] = useState('');
  const [duplicateSubject, setDuplicateSubject] = useState(null);

  const [addingCourse, setAddingCourse] = useState(false);
  const [newCourseLabel, setNewCourseLabel] = useState('');
  const [newCourseFullName, setNewCourseFullName] = useState('');

  useEffect(() => {
    if (!isCreateSubjectOpen) {
      if (redirectTimerRef.current) {
        window.clearTimeout(redirectTimerRef.current);
        redirectTimerRef.current = null;
      }
      return;
    }
    setSpecialisationId(
      createSubjectDefaults.specialisationId ||
        createSubjectDefaults.course ||
        specialisations[0]?.id ||
        'cse'
    );
    setAcademicSessionId(
      createSubjectDefaults.academicSessionId || academicSessions[0]?.id || '2026-27'
    );
    setSemester(String(createSubjectDefaults.semester || 1));
    setCode('');
    setName('');
    setCredits('');
    setSubjectType('Core');
    setUnitCount('');
    setSourceReference('');
    setDuplicateSubject(null);
    setAddingCourse(false);
    setNewCourseLabel('');
    setNewCourseFullName('');
  }, [isCreateSubjectOpen, createSubjectDefaults, specialisations, academicSessions]);

  useEffect(
    () => () => {
      if (redirectTimerRef.current) window.clearTimeout(redirectTimerRef.current);
    },
    []
  );

  // Duplicate check: University + Programme + Specialisation + Academic Session + Subject Code (case-insensitive)
  const liveMatch = code.trim()
    ? findDuplicateSubject({
        universityId: university.id,
        programmeId: programmes[0]?.id || 'btech',
        specialisationId,
        academicSessionId,
        code,
      })
    : null;

  const goToExisting = (existing) => {
    if (redirectTimerRef.current) {
      window.clearTimeout(redirectTimerRef.current);
      redirectTimerRef.current = null;
    }
    setIsCreateSubjectOpen(false);
    navigate(`/subjects/${existing.id}`);
  };

  const handleAddInlineCourse = () => {
    if (!newCourseLabel.trim()) return;
    const result = createCourse({
      label: newCourseLabel,
      fullName: newCourseFullName.trim() || newCourseLabel.trim(),
    });
    if (result?.course) {
      setSpecialisationId(result.course.id);
      setDuplicateSubject(null);
    }
    setNewCourseLabel('');
    setNewCourseFullName('');
    setAddingCourse(false);
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!code.trim() || !name.trim()) return;

    const result = createSubject({
      universityId: university.id,
      programmeId: programmes[0]?.id || 'btech',
      specialisationId,
      academicSessionId,
      semester: Number(semester),
      code,
      name,
      credits: credits === '' ? null : Number(credits),
      subjectType,
      unitCount: unitCount === '' ? 0 : Number(unitCount),
      sourceReference,
      verificationStatus: 'Pending Verification',
    });

    if (!result.created && result.existingSubject) {
      setDuplicateSubject(result.existingSubject);
      redirectTimerRef.current = window.setTimeout(() => {
        goToExisting(result.existingSubject);
      }, 1500);
      return;
    }

    setIsCreateSubjectOpen(false);
    if (result.subject) {
      navigate(`/subjects/${result.subject.id}`);
    }
  };

  const shownDuplicate = duplicateSubject || liveMatch;
  const dupCourse = shownDuplicate ? getCourse(shownDuplicate.specialisationId) : null;
  const dupSession = shownDuplicate ? getSession(shownDuplicate.academicSessionId) : null;

  return (
    <Modal
      isOpen={isCreateSubjectOpen}
      onClose={() => setIsCreateSubjectOpen(false)}
      title="Create Subject"
      subtitle={`New entries at ${university.shortName} are saved as Pending Verification until an admin verifies the syllabus source.`}
      maxWidth="max-w-lg"
    >
      <form onSubmit={handleSubmit} className="space-y-4">
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          <div>
            <div className="mb-1.5 flex items-center justify-between">
              <label htmlFor="cs-course" className="text-xs font-medium text-ink">
                Specialisation <span className="text-status-danger">*</span>
              </label>
              <button
                type="button"
                onClick={() => setAddingCourse((prev) => !prev)}
                className="inline-flex items-center gap-0.5 text-[11px] font-medium text-accent hover:text-accent-hover"
              >
                <Plus className="h-3 w-3" />
                {addingCourse ? 'Cancel' : 'New'}
              </button>
            </div>
            <Select
              id="cs-course"
              className="w-full"
              value={specialisationId}
              onChange={(e) => {
                setSpecialisationId(e.target.value);
                setDuplicateSubject(null);
              }}
            >
              {specialisations.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.label}
                </option>
              ))}
            </Select>
          </div>

          <div>
            <label htmlFor="cs-session" className="mb-1.5 block text-xs font-medium text-ink">
              Academic Session <span className="text-status-danger">*</span>
            </label>
            <Select
              id="cs-session"
              className="w-full"
              value={academicSessionId}
              onChange={(e) => {
                setAcademicSessionId(e.target.value);
                setDuplicateSubject(null);
              }}
            >
              {academicSessions.map((s) => (
                <option key={s.id} value={s.id}>
                  {s.label}
                </option>
              ))}
            </Select>
          </div>
        </div>

        {addingCourse && (
          <div className="rounded-md border border-line bg-subtle p-3 space-y-2">
            <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
              <Input
                placeholder="Short label (e.g., CSE Cyber)"
                value={newCourseLabel}
                onChange={(e) => setNewCourseLabel(e.target.value)}
              />
              <Input
                placeholder="Full specialisation name"
                value={newCourseFullName}
                onChange={(e) => setNewCourseFullName(e.target.value)}
              />
            </div>
            <div className="flex justify-end">
              <Button type="button" variant="secondary" size="xs" onClick={handleAddInlineCourse}>
                Add Specialisation
              </Button>
            </div>
          </div>
        )}

        <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
          <div>
            <label htmlFor="cs-semester" className="mb-1.5 block text-xs font-medium text-ink">
              Semester <span className="text-status-danger">*</span>
            </label>
            <Select
              id="cs-semester"
              className="w-full"
              value={semester}
              onChange={(e) => setSemester(e.target.value)}
            >
              {SEMESTERS.map((s) => (
                <option key={s.id} value={String(s.number)}>
                  {s.label}
                </option>
              ))}
            </Select>
          </div>

          <div>
            <label htmlFor="cs-code" className="mb-1.5 block text-xs font-medium text-ink">
              Subject Code <span className="text-status-danger">*</span>
            </label>
            <Input
              id="cs-code"
              required
              placeholder="e.g., CSE205"
              value={code}
              onChange={(e) => {
                setCode(e.target.value.toUpperCase());
                setDuplicateSubject(null);
              }}
              className="font-mono uppercase"
            />
          </div>

          <div>
            <label htmlFor="cs-units" className="mb-1.5 block text-xs font-medium text-ink">
              Units
            </label>
            <Input
              id="cs-units"
              type="number"
              min={0}
              max={12}
              placeholder="Optional"
              value={unitCount}
              onChange={(e) => setUnitCount(e.target.value)}
              className="tabular-nums"
            />
          </div>
        </div>

        <div>
          <label htmlFor="cs-name" className="mb-1.5 block text-xs font-medium text-ink">
            Subject Name <span className="text-status-danger">*</span>
          </label>
          <Input
            id="cs-name"
            required
            placeholder="Official subject name from syllabus"
            value={name}
            onChange={(e) => setName(e.target.value)}
          />
        </div>

        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          <div>
            <label htmlFor="cs-credits" className="mb-1.5 block text-xs font-medium text-ink">
              Credits
            </label>
            <Input
              id="cs-credits"
              type="number"
              min={0}
              max={12}
              placeholder="Optional"
              value={credits}
              onChange={(e) => setCredits(e.target.value)}
              className="tabular-nums"
            />
          </div>
          <div>
            <label htmlFor="cs-type" className="mb-1.5 block text-xs font-medium text-ink">
              Subject Type
            </label>
            <Select
              id="cs-type"
              className="w-full"
              value={subjectType}
              onChange={(e) => setSubjectType(e.target.value)}
            >
              <option value="">Unspecified</option>
              {SUBJECT_TYPES.map((t) => (
                <option key={t} value={t}>
                  {t}
                </option>
              ))}
            </Select>
          </div>
        </div>

        <div>
          <label htmlFor="cs-source" className="mb-1.5 block text-xs font-medium text-ink">
            Source Document / Reference
          </label>
          <Input
            id="cs-source"
            placeholder="Curriculum PDF or official syllabus reference (recommended)"
            value={sourceReference}
            onChange={(e) => setSourceReference(e.target.value)}
          />
        </div>

        {shownDuplicate && (
          <div className="flex items-start gap-2.5 rounded-md border border-status-warning-border bg-status-warning-bg px-3.5 py-2.5 text-xs">
            <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-status-warning" />
            <div className="space-y-1">
              <p className="font-medium text-ink">
                {shownDuplicate.code} already exists for {dupCourse?.label || shownDuplicate.specialisationId} ({dupSession?.label || shownDuplicate.academicSessionId}).
              </p>
              <button
                type="button"
                onClick={() => goToExisting(shownDuplicate)}
                className="inline-flex items-center gap-1 font-medium text-accent hover:text-accent-hover"
              >
                Open {shownDuplicate.code}
                <ArrowRight className="h-3 w-3" />
              </button>
            </div>
          </div>
        )}

        <div className="flex items-center justify-end gap-2 border-t border-line pt-4">
          <Button variant="secondary" size="sm" onClick={() => setIsCreateSubjectOpen(false)}>
            Cancel
          </Button>
          <Button type="submit" variant="primary" size="sm">
            {liveMatch ? 'Go to Existing Subject' : 'Submit for Verification'}
          </Button>
        </div>
      </form>
    </Modal>
  );
}
