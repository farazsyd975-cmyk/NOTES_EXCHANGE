import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { CheckCircle2, Plus, Upload } from 'lucide-react';
import { RESOURCE_TYPES, SEMESTERS } from '../data/mockData.js';
import { useApp } from '../context/AppContext.jsx';
import { Badge } from '../components/ui/Badge.jsx';
import { Button } from '../components/ui/Button.jsx';
import { Input, SearchInput, Select, Textarea } from '../components/ui/Input.jsx';
import { Modal } from '../components/ui/Modal.jsx';

const STATUS_BADGE = {
  Open: 'warning',
  'In Progress': 'accent',
  Fulfilled: 'success',
};

export function RequestPortalPage() {
  const {
    courses,
    subjects,
    requests,
    getSubject,
    createRequest,
    markRequestFulfilled,
    setActiveSubmitRequest,
  } = useApp();

  const [query, setQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [isModalOpen, setIsModalOpen] = useState(false);

  const [title, setTitle] = useState('');
  const [reqCourse, setReqCourse] = useState(courses[0]?.id || 'cse');
  const [reqSemester, setReqSemester] = useState('3');
  const [subjectId, setSubjectId] = useState('');
  const [customSubjectCode, setCustomSubjectCode] = useState('');
  const [unitNumber, setUnitNumber] = useState('1');
  const [resourceType, setResourceType] = useState(RESOURCE_TYPES[0]);
  const [rewardCoins, setRewardCoins] = useState('50');
  const [description, setDescription] = useState('');

  const matchingSubjects = useMemo(
    () =>
      subjects.filter(
        (s) => s.specialisationId === reqCourse && s.semester === Number(reqSemester)
      ),
    [subjects, reqCourse, reqSemester]
  );

  const filteredRequests = useMemo(() => {
    const q = query.trim().toLowerCase();
    return requests.filter((r) => {
      if (statusFilter !== 'all' && r.status !== statusFilter) return false;
      if (q) {
        const subj = getSubject(r.subjectId);
        const code = (subj?.code || r.subjectCode || '').toLowerCase();
        return (
          r.title.toLowerCase().includes(q) ||
          code.includes(q)
        );
      }
      return true;
    });
  }, [requests, query, statusFilter, getSubject]);

  const openModal = () => {
    const defaultCourse = courses[0]?.id || 'cse';
    const matches = subjects.filter(
      (s) => s.specialisationId === defaultCourse && s.semester === 3
    );
    setReqCourse(defaultCourse);
    setReqSemester('3');
    setSubjectId(matches[0]?.id || '');
    setCustomSubjectCode('');
    setUnitNumber('1');
    setIsModalOpen(true);
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    const chosenSubj = matchingSubjects.find((s) => s.id === subjectId);
    const resolvedCode = (chosenSubj?.code || customSubjectCode).trim().toUpperCase();
    if (!title.trim() || !resolvedCode) return;

    createRequest({
      title,
      course: reqCourse,
      semester: Number(reqSemester),
      subjectId: chosenSubj?.id || '',
      subjectCode: resolvedCode,
      unitNumber: Number(unitNumber) || 1,
      resourceType,
      rewardCoins: Number(rewardCoins) || 50,
      description,
    });
    setTitle('');
    setCustomSubjectCode('');
    setDescription('');
    setRewardCoins('50');
    setIsModalOpen(false);
  };

  return (
    <div className="container-page py-10 pb-20">
      <div className="flex flex-col justify-between gap-4 border-b border-line pb-6 sm:flex-row sm:items-end">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight text-ink">
            Request Portal
          </h1>
          <p className="mt-1 text-sm text-ink-secondary">
            Request missing notes by subject code and unit.
          </p>
        </div>
        <Button variant="primary" size="sm" onClick={openModal}>
          <Plus className="h-3.5 w-3.5" />
          Create Request
        </Button>
      </div>

      {/* Compact Search & Status Filter */}
      <div className="mt-6 flex flex-col gap-3 sm:flex-row sm:items-center">
        <div className="flex-1">
          <SearchInput
            placeholder="Search by subject code or title..."
            value={query}
            onChange={(e) => setQuery(e.target.value)}
          />
        </div>
        <Select
          aria-label="Filter by status"
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
        >
          <option value="all">All Statuses</option>
          <option value="Open">Open</option>
          <option value="In Progress">In Progress</option>
          <option value="Fulfilled">Fulfilled</option>
        </Select>
      </div>

      {/* Compact Clean Rows */}
      <div className="mt-5 overflow-hidden rounded-lg border border-line bg-surface">
        {filteredRequests.length === 0 ? (
          <div className="px-6 py-12 text-center">
            <p className="text-sm font-medium text-ink">No requests yet</p>
            <p className="mt-1 text-xs text-ink-secondary">
              Create a request if you need notes for a specific subject and unit.
            </p>
            <Button variant="secondary" size="sm" onClick={openModal} className="mt-4">
              Create Request
            </Button>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[680px] border-collapse text-left text-sm">
              <thead>
                <tr className="border-b border-line text-xs font-medium text-ink-secondary">
                  <th className="px-4 py-2.5">Subject</th>
                  <th className="px-4 py-2.5">Request</th>
                  <th className="px-3 py-2.5">Unit</th>
                  <th className="px-3 py-2.5">Reward</th>
                  <th className="px-3 py-2.5">Status</th>
                  <th className="px-4 py-2.5 text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-line">
                {filteredRequests.map((req) => {
                  const subj = getSubject(req.subjectId);
                  const code = subj?.code || req.subjectCode;
                  return (
                    <tr key={req.id} className="hover:bg-[#FCFCFC]">
                      <td className="px-4 py-3 font-mono text-xs font-medium text-accent">
                        {subj ? (
                          <Link to={`/subjects/${subj.id}`} className="hover:underline">
                            {code}
                          </Link>
                        ) : (
                          code
                        )}
                      </td>
                      <td className="px-4 py-3">
                        <p className="font-medium text-ink">{req.title}</p>
                      </td>
                      <td className="px-3 py-3 text-xs text-ink-secondary tabular-nums">
                        Unit {req.unitNumber}
                      </td>
                      <td className="px-3 py-3 text-xs font-medium text-ink tabular-nums">
                        {req.rewardCoins} coins
                      </td>
                      <td className="px-3 py-3">
                        <Badge variant={STATUS_BADGE[req.status] || 'outline'}>
                          {req.status}
                        </Badge>
                      </td>
                      <td className="px-4 py-3 text-right">
                        {req.status !== 'Fulfilled' ? (
                          <div className="inline-flex items-center gap-1.5">
                            <button
                              type="button"
                              onClick={() => setActiveSubmitRequest(req)}
                              className="inline-flex h-7 items-center gap-1 rounded px-2 text-xs font-medium text-accent hover:bg-accent-soft"
                            >
                              <Upload className="h-3 w-3" />
                              Submit
                            </button>
                            <button
                              type="button"
                              onClick={() => markRequestFulfilled(req.id)}
                              title="Mark fulfilled"
                              className="inline-flex h-7 w-7 items-center justify-center rounded text-status-success hover:bg-status-success-bg"
                            >
                              <CheckCircle2 className="h-3.5 w-3.5" />
                            </button>
                          </div>
                        ) : (
                          <span className="text-xs text-ink-muted">Done</span>
                        )}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Create Request Modal */}
      <Modal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        title="Create Request"
        subtitle="Associate your request with a course, semester, subject code, and unit."
      >
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="mb-1.5 block text-xs font-medium text-ink">
              Request Title <span className="text-status-danger">*</span>
            </label>
            <Input
              required
              placeholder="e.g., Unit 2 lecture notes"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
            />
          </div>

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <div>
              <label className="mb-1.5 block text-xs font-medium text-ink">Course</label>
              <Select
                className="w-full"
                value={reqCourse}
                onChange={(e) => {
                  const next = e.target.value;
                  setReqCourse(next);
                  const list = subjects.filter(
                    (s) => s.specialisationId === next && s.semester === Number(reqSemester)
                  );
                  setSubjectId(list[0]?.id || '');
                }}
              >
                {courses.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.label}
                  </option>
                ))}
              </Select>
            </div>
            <div>
              <label className="mb-1.5 block text-xs font-medium text-ink">Semester</label>
              <Select
                className="w-full"
                value={reqSemester}
                onChange={(e) => {
                  const next = e.target.value;
                  setReqSemester(next);
                  const list = subjects.filter(
                    (s) => s.specialisationId === reqCourse && s.semester === Number(next)
                  );
                  setSubjectId(list[0]?.id || '');
                }}
              >
                {SEMESTERS.map((s) => (
                  <option key={s.id} value={String(s.number)}>
                    {s.label}
                  </option>
                ))}
              </Select>
            </div>
          </div>

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
            <div className="sm:col-span-2">
              <label className="mb-1.5 block text-xs font-medium text-ink">
                Subject Code <span className="text-status-danger">*</span>
              </label>
              {matchingSubjects.length > 0 ? (
                <Select
                  className="w-full"
                  value={subjectId}
                  onChange={(e) => setSubjectId(e.target.value)}
                >
                  {matchingSubjects.map((s) => (
                    <option key={s.id} value={s.id}>
                      {s.code}{s.name ? ` — ${s.name}` : ''}
                    </option>
                  ))}
                  <option value="">Enter another subject code</option>
                </Select>
              ) : (
                <Input
                  required
                  placeholder="e.g., CSE205"
                  value={customSubjectCode}
                  onChange={(e) => setCustomSubjectCode(e.target.value.toUpperCase())}
                  className="font-mono uppercase"
                />
              )}
              {matchingSubjects.length > 0 && !subjectId && (
                <Input
                  required
                  placeholder="e.g., CSE205"
                  value={customSubjectCode}
                  onChange={(e) => setCustomSubjectCode(e.target.value.toUpperCase())}
                  className="mt-2 font-mono uppercase"
                />
              )}
            </div>
            <div>
              <label className="mb-1.5 block text-xs font-medium text-ink">Unit</label>
              <Input
                type="number"
                min={1}
                max={12}
                required
                value={unitNumber}
                onChange={(e) => setUnitNumber(e.target.value)}
                className="tabular-nums"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <div>
              <label className="mb-1.5 block text-xs font-medium text-ink">Resource Type</label>
              <Select
                className="w-full"
                value={resourceType}
                onChange={(e) => setResourceType(e.target.value)}
              >
                {RESOURCE_TYPES.map((t) => (
                  <option key={t} value={t}>
                    {t}
                  </option>
                ))}
              </Select>
            </div>
            <div>
              <label className="mb-1.5 block text-xs font-medium text-ink">
                Reward (NotesCoins)
              </label>
              <Input
                type="number"
                min={10}
                step={5}
                value={rewardCoins}
                onChange={(e) => setRewardCoins(e.target.value)}
                className="tabular-nums"
              />
            </div>
          </div>

          <div>
            <label className="mb-1.5 block text-xs font-medium text-ink">Details (optional)</label>
            <Textarea
              rows={2}
              placeholder="Specific topics or exam context..."
              value={description}
              onChange={(e) => setDescription(e.target.value)}
            />
          </div>

          <div className="flex items-center justify-end gap-2 border-t border-line pt-4">
            <Button variant="secondary" size="sm" onClick={() => setIsModalOpen(false)}>
              Cancel
            </Button>
            <Button type="submit" variant="primary" size="sm">
              Post Request
            </Button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
