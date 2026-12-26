import { useMemo, useState } from 'react';
import {
  AlertCircle,
  CheckCircle2,
  Download,
  Edit3,
  Lock,
  Plus,
  RotateCcw,
  ShieldCheck,
  Trash2,
  Upload,
} from 'lucide-react';
import {
  SEMESTERS,
  SUBJECT_TYPES,
  VERIFICATION_STATUSES,
} from '../data/mockData.js';
import {
  generateCsvTemplate,
  generateJsonTemplate,
  normalizeAndValidateImportRows,
  parseImportText,
} from '../utils/datasetImport.js';
import { useApp } from '../context/AppContext.jsx';
import { Badge } from '../components/ui/Badge.jsx';
import { Button } from '../components/ui/Button.jsx';
import { Input, SearchInput, Select, Textarea } from '../components/ui/Input.jsx';
import { Modal } from '../components/ui/Modal.jsx';

const STATUS_BADGE = {
  Verified: 'success',
  'Pending Verification': 'warning',
  'Needs Review': 'danger',
};

function downloadFile(filename, content, mimeType) {
  const blob = new Blob([content], { type: mimeType });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  link.click();
  URL.revokeObjectURL(url);
}

export function AdminDatasetPage() {
  const {
    university,
    isAdmin,
    toggleAdminMode,
    programmes,
    specialisations,
    academicSessions,
    curriculumVersions,
    subjects,
    getCourse,
    getSession,
    updateSubject,
    approveSubjectVerification,
    deleteSubject,
    importStagedSubjects,
    createAcademicSession,
    createCurriculumVersion,
    openCreateSubjectModal,
    resetDataset,
    addToast,
  } = useApp();

  const [activeTab, setActiveTab] = useState('subjects');
  const [statusFilter, setStatusFilter] = useState('all');
  const [query, setQuery] = useState('');

  // Import state
  const [rawImportText, setRawImportText] = useState('');
  const [importError, setImportError] = useState('');
  const [stagedRows, setStagedRows] = useState([]);

  // Edit subject modal state
  const [editingSubject, setEditingSubject] = useState(null);
  const [editForm, setEditForm] = useState(null);
  const [unitDraftText, setUnitDraftText] = useState('');

  // Session & curriculum version forms
  const [newSessionLabel, setNewSessionLabel] = useState('');
  const [newSessionBatch, setNewSessionBatch] = useState('');
  const [newVersionSpec, setNewVersionSpec] = useState(specialisations[0]?.id || 'cse');
  const [newVersionSession, setNewVersionSession] = useState(academicSessions[0]?.id || '2026-27');
  const [newVersionCode, setNewVersionCode] = useState('');
  const [newVersionSource, setNewVersionSource] = useState('');

  const filteredSubjects = useMemo(() => {
    const q = query.trim().toLowerCase();
    return subjects
      .filter((s) => {
        if (statusFilter !== 'all' && s.verificationStatus !== statusFilter) return false;
        if (q) {
          return (
            s.code.toLowerCase().includes(q) ||
            (s.name || '').toLowerCase().includes(q) ||
            (s.sourceReference || '').toLowerCase().includes(q) ||
            (s.academicSessionId || '').toLowerCase().includes(q)
          );
        }
        return true;
      })
      .sort((a, b) => a.semester - b.semester || a.code.localeCompare(b.code));
  }, [subjects, statusFilter, query]);

  const counts = useMemo(
    () => ({
      all: subjects.length,
      verified: subjects.filter((s) => s.verificationStatus === 'Verified').length,
      pending: subjects.filter((s) => s.verificationStatus === 'Pending Verification').length,
      review: subjects.filter((s) => s.verificationStatus === 'Needs Review').length,
    }),
    [subjects]
  );

  // Admin-only access guard
  if (!isAdmin) {
    return (
      <div className="container-page py-20">
        <div className="mx-auto max-w-md rounded-lg border border-line bg-surface p-8 text-center">
          <div className="mx-auto mb-4 flex h-10 w-10 items-center justify-center rounded-full bg-subtle text-ink-secondary">
            <Lock className="h-4 w-4" />
          </div>
          <h1 className="text-lg font-semibold text-ink">Admin Access Required</h1>
          <p className="mt-2 text-sm leading-relaxed text-ink-secondary">
            Academic Dataset Management is restricted to administrators who import and verify official {university.shortName} curriculum documents.
          </p>
          <div className="mt-6 flex flex-col items-center gap-2">
            <Button variant="primary" size="md" onClick={toggleAdminMode} className="w-full">
              <ShieldCheck className="h-4 w-4" />
              Enable Admin Mode (Demo Preview)
            </Button>
            <Button variant="ghost" size="sm" to="/explore">
              Back to Explore Subjects
            </Button>
          </div>
          <p className="mt-4 text-[11px] text-ink-muted">
            Frontend prototype — role switching runs locally without a backend auth server.
          </p>
        </div>
      </div>
    );
  }

  const handleFileUpload = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      const content = String(reader.result || '');
      setRawImportText(content);
      setImportError('');
      const format = file.name.toLowerCase().endsWith('.json') ? 'json' : 'csv';
      runParseAndValidate(content, format);
    };
    reader.readAsText(file);
    e.target.value = '';
  };

  const runParseAndValidate = (text = rawImportText, format = 'auto') => {
    const { error, records } = parseImportText(text, format);
    if (error) {
      setImportError(error);
      setStagedRows([]);
      return;
    }
    setImportError('');
    const normalized = normalizeAndValidateImportRows(records, {
      existingSubjects: subjects,
      programmes,
      specialisations,
      academicSessions,
      curriculumVersions,
    });
    setStagedRows(normalized);
    addToast(`Parsed ${normalized.length} row(s) for review.`, 'info');
  };

  const handleConfirmImport = () => {
    const { importedCount } = importStagedSubjects(stagedRows);
    if (importedCount > 0) {
      setStagedRows([]);
      setRawImportText('');
      setActiveTab('subjects');
    }
  };

  const openEditModal = (subject) => {
    setEditingSubject(subject);
    setEditForm({
      code: subject.code,
      name: subject.name || '',
      specialisationId: subject.specialisationId,
      academicSessionId: subject.academicSessionId,
      curriculumVersionId: subject.curriculumVersionId || '',
      semester: String(subject.semester),
      credits: subject.credits === null || subject.credits === undefined ? '' : String(subject.credits),
      subjectType: subject.subjectType || '',
      unitCount: String(subject.unitCount ?? subject.units.length),
      sourceReference: subject.sourceReference || '',
      verificationStatus: subject.verificationStatus,
    });
    setUnitDraftText((subject.units || []).map((u) => u.title).join('\n'));
  };

  const handleSaveEdit = (e) => {
    e.preventDefault();
    if (!editingSubject || !editForm) return;
    const unitLines = unitDraftText
      .split('\n')
      .map((line) => line.trim())
      .filter(Boolean);

    const units = unitLines.map((title, idx) => ({
      id: editingSubject.units[idx]?.id || `${editingSubject.id}-u${idx + 1}`,
      number: idx + 1,
      title,
    }));

    const result = updateSubject(editingSubject.id, {
      code: editForm.code,
      name: editForm.name,
      specialisationId: editForm.specialisationId,
      academicSessionId: editForm.academicSessionId,
      curriculumVersionId: editForm.curriculumVersionId,
      semester: Number(editForm.semester),
      credits: editForm.credits === '' ? null : Number(editForm.credits),
      subjectType: editForm.subjectType,
      unitCount: units.length > 0 ? units.length : Number(editForm.unitCount) || 0,
      units,
      sourceReference: editForm.sourceReference,
      verificationStatus: editForm.verificationStatus,
    });

    if (result.updated) {
      setEditingSubject(null);
      setEditForm(null);
    }
  };

  const handleCreateSession = (e) => {
    e.preventDefault();
    if (!newSessionLabel.trim()) return;
    const res = createAcademicSession({
      label: newSessionLabel,
      admissionBatch: newSessionBatch || newSessionLabel.slice(0, 4),
    });
    if (res.created) {
      setNewSessionLabel('');
      setNewSessionBatch('');
    }
  };

  const handleCreateVersion = (e) => {
    e.preventDefault();
    if (!newVersionCode.trim()) return;
    const res = createCurriculumVersion({
      specialisationId: newVersionSpec,
      academicSessionId: newVersionSession,
      versionCode: newVersionCode,
      sourceReference: newVersionSource,
    });
    if (res.created) {
      setNewVersionCode('');
      setNewVersionSource('');
    }
  };

  return (
    <div className="container-page py-10 pb-20">
      {/* Header */}
      <div className="flex flex-col justify-between gap-4 border-b border-line pb-6 sm:flex-row sm:items-end">
        <div>
          <div className="mb-2 flex items-center gap-2">
            <Badge variant="accent">
              <ShieldCheck className="h-3 w-3" />
              Admin
            </Badge>
            <span className="text-xs text-ink-secondary">{university.name}</span>
          </div>
          <h1 className="text-2xl font-semibold tracking-tight text-ink">
            Academic Dataset Management
          </h1>
          <p className="mt-1 text-sm text-ink-secondary">
            Import, validate, edit, and verify curriculum subjects from official sources.
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <Button variant="ghost" size="sm" onClick={toggleAdminMode}>
            Exit Admin
          </Button>
          <Button variant="secondary" size="sm" onClick={resetDataset}>
            <RotateCcw className="h-3.5 w-3.5" />
            Reset
          </Button>
          <Button
            variant="primary"
            size="sm"
            onClick={() => openCreateSubjectModal({ verificationStatus: 'Pending Verification' })}
          >
            <Plus className="h-3.5 w-3.5" />
            Add Subject
          </Button>
        </div>
      </div>

      {/* Source Policy Note */}
      <div className="mt-5 flex items-start gap-2.5 rounded-lg border border-line bg-surface px-4 py-3 text-xs leading-relaxed text-ink-secondary">
        <AlertCircle className="mt-0.5 h-3.5 w-3.5 shrink-0 text-ink-muted" />
        <p>
          Use only officially published {university.shortName} curriculum documents or authorised course syllabi. Do not connect to undocumented private UMS endpoints. Unverified entries cannot be published as <strong className="font-medium text-ink">Verified</strong> without a source reference.
        </p>
      </div>

      {/* Tabs */}
      <div className="mt-6 flex gap-6 border-b border-line overflow-x-auto">
        {[
          { id: 'subjects', label: `Subjects (${counts.all})` },
          { id: 'import', label: 'Import CSV / JSON' },
          { id: 'sessions', label: 'Sessions & Versions' },
        ].map((tab) => (
          <button
            key={tab.id}
            type="button"
            onClick={() => setActiveTab(tab.id)}
            className={`whitespace-nowrap border-b-2 pb-2.5 text-sm font-medium transition-colors ${
              activeTab === tab.id
                ? 'border-accent text-ink'
                : 'border-transparent text-ink-secondary hover:text-ink'
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {/* TAB 1: SUBJECTS */}
      {activeTab === 'subjects' && (
        <div className="mt-6">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex flex-wrap items-center gap-1.5">
              {[
                { key: 'all', label: `All (${counts.all})` },
                { key: 'Verified', label: `Verified (${counts.verified})` },
                { key: 'Pending Verification', label: `Pending (${counts.pending})` },
                { key: 'Needs Review', label: `Needs Review (${counts.review})` },
              ].map((pill) => (
                <button
                  key={pill.key}
                  type="button"
                  onClick={() => setStatusFilter(pill.key)}
                  className={`rounded-md px-2.5 py-1 text-xs font-medium transition-colors ${
                    statusFilter === pill.key
                      ? 'bg-accent-soft text-accent'
                      : 'text-ink-secondary hover:bg-subtle hover:text-ink'
                  }`}
                >
                  {pill.label}
                </button>
              ))}
            </div>
            <div className="w-full sm:w-64">
              <SearchInput
                placeholder="Search code, name, source..."
                value={query}
                onChange={(e) => setQuery(e.target.value)}
              />
            </div>
          </div>

          <div className="mt-4 overflow-x-auto rounded-lg border border-line bg-surface">
            <table className="w-full min-w-[780px] border-collapse text-left text-sm">
              <thead>
                <tr className="border-b border-line text-xs font-medium text-ink-secondary">
                  <th className="px-4 py-2.5">Code</th>
                  <th className="px-4 py-2.5">Subject Name</th>
                  <th className="px-3 py-2.5">Course / Session</th>
                  <th className="px-3 py-2.5">Sem</th>
                  <th className="px-3 py-2.5">Units</th>
                  <th className="px-3 py-2.5">Source</th>
                  <th className="px-3 py-2.5">Status</th>
                  <th className="px-4 py-2.5 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-line">
                {filteredSubjects.length === 0 ? (
                  <tr>
                    <td colSpan={8} className="px-4 py-10 text-center text-xs text-ink-secondary">
                      No subjects match this view.
                    </td>
                  </tr>
                ) : (
                  filteredSubjects.map((s) => {
                    const spec = getCourse(s.specialisationId);
                    const sess = getSession(s.academicSessionId);
                    const unitLen = s.units.length || s.unitCount || 0;
                    return (
                      <tr key={s.id} className="hover:bg-[#FCFCFC]">
                        <td className="px-4 py-3 font-mono text-xs font-medium text-ink">
                          {s.code}
                        </td>
                        <td className="px-4 py-3">
                          <span className={s.name ? 'text-ink' : 'italic text-ink-muted'}>
                            {s.name || 'Subject name missing'}
                          </span>
                          {s.credits !== null && (
                            <span className="ml-2 text-xs text-ink-muted tabular-nums">
                              {s.credits} cr
                            </span>
                          )}
                        </td>
                        <td className="px-3 py-3 text-xs text-ink-secondary">
                          {spec?.label || s.specialisationId} · {sess?.label || s.academicSessionId}
                        </td>
                        <td className="px-3 py-3 text-xs text-ink-secondary tabular-nums">
                          {s.semester}
                        </td>
                        <td className="px-3 py-3 text-xs text-ink-secondary tabular-nums">
                          {unitLen}
                        </td>
                        <td className="max-w-[160px] truncate px-3 py-3 text-xs text-ink-secondary">
                          {s.sourceReference || <span className="text-ink-muted">Missing</span>}
                        </td>
                        <td className="px-3 py-3">
                          <Badge variant={STATUS_BADGE[s.verificationStatus] || 'default'}>
                            {s.verificationStatus}
                          </Badge>
                        </td>
                        <td className="px-4 py-3">
                          <div className="flex items-center justify-end gap-1">
                            {s.verificationStatus !== 'Verified' && (
                              <button
                                type="button"
                                onClick={() => approveSubjectVerification(s.id)}
                                title="Approve & mark Verified (requires name and source)"
                                className="inline-flex h-7 items-center gap-1 rounded px-2 text-xs font-medium text-status-success hover:bg-status-success-bg"
                              >
                                <CheckCircle2 className="h-3.5 w-3.5" />
                                Verify
                              </button>
                            )}
                            <button
                              type="button"
                              onClick={() => openEditModal(s)}
                              aria-label={`Edit ${s.code}`}
                              className="inline-flex h-7 w-7 items-center justify-center rounded text-ink-secondary hover:bg-subtle hover:text-ink"
                            >
                              <Edit3 className="h-3.5 w-3.5" />
                            </button>
                            <button
                              type="button"
                              onClick={() => deleteSubject(s.id)}
                              aria-label={`Delete ${s.code}`}
                              className="inline-flex h-7 w-7 items-center justify-center rounded text-ink-muted hover:bg-status-danger-bg hover:text-status-danger"
                            >
                              <Trash2 className="h-3.5 w-3.5" />
                            </button>
                          </div>
                        </td>
                      </tr>
                    );
                  })
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* TAB 2: IMPORT CSV / JSON */}
      {activeTab === 'import' && (
        <div className="mt-6 space-y-6">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h2 className="text-base font-medium text-ink">Import Curriculum Dataset</h2>
              <p className="mt-0.5 text-xs text-ink-secondary">
                Upload or paste CSV/JSON records. Imported subjects are staged for review and never auto-verified.
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-2">
              <Button
                variant="secondary"
                size="sm"
                onClick={() =>
                  downloadFile('notes-exchange-lpu-template.csv', generateCsvTemplate(), 'text/csv')
                }
              >
                <Download className="h-3.5 w-3.5" />
                CSV Template
              </Button>
              <Button
                variant="ghost"
                size="sm"
                onClick={() =>
                  downloadFile(
                    'notes-exchange-lpu-schema.json',
                    generateJsonTemplate(),
                    'application/json'
                  )
                }
              >
                JSON Schema
              </Button>
            </div>
          </div>

          <div className="rounded-lg border border-line bg-surface p-5 space-y-4">
            <div className="flex flex-wrap items-center gap-3">
              <label className="inline-flex cursor-pointer items-center gap-2 rounded-md border border-line bg-surface px-3 py-1.5 text-xs font-medium text-ink hover:bg-subtle">
                <Upload className="h-3.5 w-3.5 text-ink-secondary" />
                Choose CSV or JSON file
                <input
                  type="file"
                  accept=".csv,.json,text/csv,application/json"
                  onChange={handleFileUpload}
                  className="sr-only"
                />
              </label>
              <span className="text-xs text-ink-muted">
                Or paste directly below. Separate multiple unit titles with <code>;</code> in CSV.
              </span>
            </div>

            <Textarea
              rows={7}
              placeholder={`universityId,programme,specialisation,academicSession,curriculumVersion,semester,subjectCode,subjectName,credits,subjectType,numberOfUnits,sourceReference,verificationStatus,unitTitles`}
              value={rawImportText}
              onChange={(e) => setRawImportText(e.target.value)}
              className="font-mono text-xs"
            />

            {importError && (
              <p className="rounded-md border border-status-danger-border bg-status-danger-bg px-3 py-2 text-xs text-status-danger">
                {importError}
              </p>
            )}

            <div className="flex items-center justify-end gap-2">
              <Button
                variant="secondary"
                size="sm"
                onClick={() => {
                  setRawImportText('');
                  setStagedRows([]);
                  setImportError('');
                }}
              >
                Clear
              </Button>
              <Button variant="primary" size="sm" onClick={() => runParseAndValidate()}>
                Preview & Validate
              </Button>
            </div>
          </div>

          {/* Preview & Validation Table */}
          {stagedRows.length > 0 && (
            <div className="space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <p className="text-sm font-medium text-ink">
                  Preview ({stagedRows.filter((r) => r.selected).length} of {stagedRows.length} selected)
                </p>
                <Button variant="primary" size="sm" onClick={handleConfirmImport}>
                  Import Selected as Pending / Review
                </Button>
              </div>

              <div className="overflow-x-auto rounded-lg border border-line bg-surface">
                <table className="w-full min-w-[780px] border-collapse text-left text-xs">
                  <thead>
                    <tr className="border-b border-line font-medium text-ink-secondary">
                      <th className="w-10 px-3 py-2.5"></th>
                      <th className="px-3 py-2.5">Code</th>
                      <th className="px-3 py-2.5">Subject Name</th>
                      <th className="px-3 py-2.5">Course · Session · Sem</th>
                      <th className="px-3 py-2.5">Validation</th>
                      <th className="px-3 py-2.5">Staged Status</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-line">
                    {stagedRows.map((row) => (
                      <tr key={row.tempId} className={row.isDuplicate ? 'bg-subtle/50' : ''}>
                        <td className="px-3 py-2.5">
                          <input
                            type="checkbox"
                            disabled={row.isDuplicate || !row.code}
                            checked={row.selected}
                            onChange={(e) =>
                              setStagedRows((prev) =>
                                prev.map((r) =>
                                  r.tempId === row.tempId
                                    ? { ...r, selected: e.target.checked }
                                    : r
                                )
                              )
                            }
                            className="h-3.5 w-3.5 rounded border-line-strong text-accent"
                          />
                        </td>
                        <td className="px-3 py-2.5 font-mono font-medium text-ink">
                          {row.code || <span className="text-status-danger">Missing</span>}
                        </td>
                        <td className="px-3 py-2.5 text-ink">
                          {row.name || <span className="italic text-ink-muted">Missing</span>}
                        </td>
                        <td className="px-3 py-2.5 text-ink-secondary">
                          {row.specialisationId || '—'} · {row.academicSessionId || '—'} · Sem {row.semester}
                        </td>
                        <td className="px-3 py-2.5">
                          <div className="space-y-1">
                            {row.isExistingDuplicate && (
                              <span className="block font-medium text-status-danger">
                                Duplicate of existing record
                              </span>
                            )}
                            {row.isBatchDuplicate && (
                              <span className="block font-medium text-status-danger">
                                Duplicate within import file
                              </span>
                            )}
                            {row.missingFields.length > 0 && (
                              <span className="block text-status-warning">
                                Missing: {row.missingFields.join(', ')}
                              </span>
                            )}
                            {row.warnings.map((w) => (
                              <span key={w} className="block text-ink-secondary">
                                {w}
                              </span>
                            ))}
                            {!row.isDuplicate && row.missingFields.length === 0 && row.warnings.length === 0 && (
                              <span className="text-status-success">Ready for verification queue</span>
                            )}
                          </div>
                        </td>
                        <td className="px-3 py-2.5">
                          <Badge variant={STATUS_BADGE[row.verificationStatus] || 'warning'}>
                            {row.verificationStatus}
                          </Badge>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}
        </div>
      )}

      {/* TAB 3: SESSIONS & CURRICULUM VERSIONS */}
      {activeTab === 'sessions' && (
        <div className="mt-6 grid grid-cols-1 gap-8 lg:grid-cols-2">
          {/* Academic Sessions */}
          <section className="space-y-4">
            <div>
              <h2 className="text-base font-medium text-ink">Academic Sessions</h2>
              <p className="mt-0.5 text-xs text-ink-secondary">
                Separate subject mappings by admission batch and academic year.
              </p>
            </div>
            <div className="divide-y divide-line rounded-lg border border-line bg-surface">
              {academicSessions.map((sess) => (
                <div key={sess.id} className="flex items-center justify-between px-4 py-3 text-sm">
                  <div>
                    <p className="font-medium text-ink">{sess.label}</p>
                    <p className="text-xs text-ink-secondary">Admission Batch {sess.admissionBatch}</p>
                  </div>
                  {sess.isCurrent && <Badge variant="accent">Current</Badge>}
                </div>
              ))}
            </div>
            <form onSubmit={handleCreateSession} className="flex flex-col gap-2 sm:flex-row">
              <Input
                placeholder="Session (e.g., 2027–2028)"
                value={newSessionLabel}
                onChange={(e) => setNewSessionLabel(e.target.value)}
                required
              />
              <Input
                placeholder="Batch (e.g., 2027)"
                value={newSessionBatch}
                onChange={(e) => setNewSessionBatch(e.target.value)}
                className="sm:w-36"
              />
              <Button type="submit" variant="secondary" size="md">
                Add
              </Button>
            </form>
          </section>

          {/* Curriculum Versions */}
          <section className="space-y-4">
            <div>
              <h2 className="text-base font-medium text-ink">Curriculum Versions</h2>
              <p className="mt-0.5 text-xs text-ink-secondary">
                Maintain distinct curriculum versions for different admission batches.
              </p>
            </div>
            <div className="divide-y divide-line rounded-lg border border-line bg-surface">
              {curriculumVersions.map((cv) => (
                <div key={cv.id} className="px-4 py-3 text-sm">
                  <div className="flex items-center justify-between gap-2">
                    <p className="font-medium text-ink">{cv.label}</p>
                    <span className="font-mono text-xs text-ink-muted">{cv.versionCode}</span>
                  </div>
                  <p className="mt-0.5 text-xs text-ink-secondary">
                    Source: {cv.sourceReference || 'Not attached yet'}
                  </p>
                </div>
              ))}
            </div>
            <form onSubmit={handleCreateVersion} className="space-y-2 rounded-lg border border-line bg-surface p-4">
              <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                <Select
                  value={newVersionSpec}
                  onChange={(e) => setNewVersionSpec(e.target.value)}
                >
                  {specialisations.map((s) => (
                    <option key={s.id} value={s.id}>
                      {s.label}
                    </option>
                  ))}
                </Select>
                <Select
                  value={newVersionSession}
                  onChange={(e) => setNewVersionSession(e.target.value)}
                >
                  {academicSessions.map((s) => (
                    <option key={s.id} value={s.id}>
                      {s.label}
                    </option>
                  ))}
                </Select>
              </div>
              <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                <Input
                  placeholder="Version code (e.g., v2027)"
                  value={newVersionCode}
                  onChange={(e) => setNewVersionCode(e.target.value)}
                  required
                />
                <Input
                  placeholder="Official source reference"
                  value={newVersionSource}
                  onChange={(e) => setNewVersionSource(e.target.value)}
                />
              </div>
              <div className="flex justify-end">
                <Button type="submit" variant="secondary" size="sm">
                  Add Curriculum Version
                </Button>
              </div>
            </form>
          </section>
        </div>
      )}

      {/* Edit Subject Modal */}
      <Modal
        isOpen={Boolean(editingSubject)}
        onClose={() => {
          setEditingSubject(null);
          setEditForm(null);
        }}
        title={editingSubject ? `Edit ${editingSubject.code}` : 'Edit Subject'}
        subtitle="Attach an official source reference before setting status to Verified."
        maxWidth="max-w-xl"
      >
        {editForm && (
          <form onSubmit={handleSaveEdit} className="space-y-4">
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
              <div>
                <label className="mb-1 block text-xs font-medium text-ink">Subject Code</label>
                <Input
                  required
                  value={editForm.code}
                  onChange={(e) => setEditForm((f) => ({ ...f, code: e.target.value.toUpperCase() }))}
                  className="font-mono uppercase"
                />
              </div>
              <div className="sm:col-span-2">
                <label className="mb-1 block text-xs font-medium text-ink">Subject Name</label>
                <Input
                  placeholder="Enter verified subject name"
                  value={editForm.name}
                  onChange={(e) => setEditForm((f) => ({ ...f, name: e.target.value }))}
                />
              </div>
            </div>

            <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
              <div>
                <label className="mb-1 block text-xs font-medium text-ink">Specialisation</label>
                <Select
                  className="w-full"
                  value={editForm.specialisationId}
                  onChange={(e) => setEditForm((f) => ({ ...f, specialisationId: e.target.value }))}
                >
                  {specialisations.map((s) => (
                    <option key={s.id} value={s.id}>
                      {s.label}
                    </option>
                  ))}
                </Select>
              </div>
              <div>
                <label className="mb-1 block text-xs font-medium text-ink">Academic Session</label>
                <Select
                  className="w-full"
                  value={editForm.academicSessionId}
                  onChange={(e) => setEditForm((f) => ({ ...f, academicSessionId: e.target.value }))}
                >
                  {academicSessions.map((s) => (
                    <option key={s.id} value={s.id}>
                      {s.label}
                    </option>
                  ))}
                </Select>
              </div>
              <div>
                <label className="mb-1 block text-xs font-medium text-ink">Semester</label>
                <Select
                  className="w-full"
                  value={editForm.semester}
                  onChange={(e) => setEditForm((f) => ({ ...f, semester: e.target.value }))}
                >
                  {SEMESTERS.map((sem) => (
                    <option key={sem.id} value={String(sem.number)}>
                      {sem.label}
                    </option>
                  ))}
                </Select>
              </div>
            </div>

            <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
              <div>
                <label className="mb-1 block text-xs font-medium text-ink">Credits</label>
                <Input
                  type="number"
                  min={0}
                  max={12}
                  value={editForm.credits}
                  onChange={(e) => setEditForm((f) => ({ ...f, credits: e.target.value }))}
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-medium text-ink">Subject Type</label>
                <Select
                  className="w-full"
                  value={editForm.subjectType}
                  onChange={(e) => setEditForm((f) => ({ ...f, subjectType: e.target.value }))}
                >
                  <option value="">Select type</option>
                  {SUBJECT_TYPES.map((t) => (
                    <option key={t} value={t}>
                      {t}
                    </option>
                  ))}
                </Select>
              </div>
              <div>
                <label className="mb-1 block text-xs font-medium text-ink">Status</label>
                <Select
                  className="w-full"
                  value={editForm.verificationStatus}
                  onChange={(e) => setEditForm((f) => ({ ...f, verificationStatus: e.target.value }))}
                >
                  {VERIFICATION_STATUSES.map((st) => (
                    <option key={st} value={st}>
                      {st}
                    </option>
                  ))}
                </Select>
              </div>
            </div>

            <div>
              <label className="mb-1 block text-xs font-medium text-ink">
                Official Source Document / Reference
              </label>
              <Input
                placeholder="e.g., LPU B.Tech CSE Curriculum PDF (2025 Batch), page 14"
                value={editForm.sourceReference}
                onChange={(e) => setEditForm((f) => ({ ...f, sourceReference: e.target.value }))}
              />
            </div>

            <div>
              <label className="mb-1 block text-xs font-medium text-ink">
                Verified Unit Titles (one per line)
              </label>
              <Textarea
                rows={4}
                placeholder="Leave empty if the official syllabus units are not yet verified."
                value={unitDraftText}
                onChange={(e) => setUnitDraftText(e.target.value)}
              />
            </div>

            <div className="flex items-center justify-end gap-2 border-t border-line pt-4">
              <Button
                variant="secondary"
                size="sm"
                onClick={() => {
                  setEditingSubject(null);
                  setEditForm(null);
                }}
              >
                Cancel
              </Button>
              <Button type="submit" variant="primary" size="sm">
                Save Changes
              </Button>
            </div>
          </form>
        )}
      </Modal>
    </div>
  );
}
