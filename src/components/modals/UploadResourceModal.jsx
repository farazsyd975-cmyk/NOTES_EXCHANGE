import { useState, useMemo, useEffect } from 'react';
import { UploadCloud } from 'lucide-react';
import { useApp } from '../../context/AppContext.jsx';
import { RESOURCE_TYPES } from '../../data/mockData.js';
import { Modal } from '../ui/Modal.jsx';
import { Button } from '../ui/Button.jsx';
import { Input, Select, Textarea } from '../ui/Input.jsx';

export function UploadResourceModal() {
  const {
    subjects,
    isUploadModalOpen,
    uploadDefaults,
    setIsUploadModalOpen,
    uploadResourceMock,
  } = useApp();
  const [title, setTitle] = useState('');
  const [subjectId, setSubjectId] = useState(subjects[0]?.id || '');
  const [unitId, setUnitId] = useState('');
  const [unitNumber, setUnitNumber] = useState('1');
  const [type, setType] = useState(RESOURCE_TYPES[0]);
  const [format, setFormat] = useState('PDF');
  const [summary, setSummary] = useState('');
  const [fileName, setFileName] = useState('');

  useEffect(() => {
    if (!isUploadModalOpen) return;
    const defaultSubj =
      subjects.find((s) => s.id === uploadDefaults.subjectId) || subjects[0];
    setSubjectId(defaultSubj?.id || '');
    const defaultUnit =
      defaultSubj?.units.find((u) => u.id === uploadDefaults.unitId) ||
      defaultSubj?.units[0];
    setUnitId(defaultUnit?.id || '');
    setUnitNumber(String(defaultUnit?.number || uploadDefaults.unitNumber || 1));
    setTitle('');
    setSummary('');
    setFileName('');
  }, [isUploadModalOpen, uploadDefaults, subjects]);

  const selectedSubject = useMemo(
    () => subjects.find((s) => s.id === subjectId) || null,
    [subjects, subjectId]
  );

  const handleSubjectChange = (nextId) => {
    setSubjectId(nextId);
    const subj = subjects.find((s) => s.id === nextId);
    setUnitId(subj?.units[0]?.id || '');
    setUnitNumber(String(subj?.units[0]?.number || 1));
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!title.trim() || !subjectId) return;
    uploadResourceMock({
      title,
      subjectId,
      unitId,
      unitNumber: Number(unitNumber) || 1,
      type,
      format,
      summary,
      size: fileName ? 'Local file' : '—',
    });
    setIsUploadModalOpen(false);
  };

  return (
    <Modal
      isOpen={isUploadModalOpen}
      onClose={() => setIsUploadModalOpen(false)}
      title="Upload Notes"
      subtitle="Add a resource locally to the library (frontend preview)."
      maxWidth="max-w-lg"
    >
      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <label className="mb-1.5 block text-xs font-medium text-ink">
            Title <span className="text-status-danger">*</span>
          </label>
          <Input
            required
            placeholder="e.g., Unit 1 Lecture Notes"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
          />
        </div>

        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          <div>
            <label className="mb-1.5 block text-xs font-medium text-ink">Subject</label>
            <Select
              className="w-full"
              value={subjectId}
              onChange={(e) => handleSubjectChange(e.target.value)}
              disabled={subjects.length === 0}
            >
              {subjects.map((s) => (
                <option key={s.id} value={s.id}>
                  {s.code}{s.name ? ` — ${s.name}` : ''}
                </option>
              ))}
            </Select>
          </div>

          <div>
            <label className="mb-1.5 block text-xs font-medium text-ink">Unit</label>
            {selectedSubject && selectedSubject.units.length > 0 ? (
              <Select
                className="w-full"
                value={unitId}
                onChange={(e) => {
                  const id = e.target.value;
                  setUnitId(id);
                  const u = selectedSubject.units.find((x) => x.id === id);
                  if (u) setUnitNumber(String(u.number));
                }}
              >
                {selectedSubject.units.map((u) => (
                  <option key={u.id} value={u.id}>
                    Unit {u.number}: {u.title}
                  </option>
                ))}
              </Select>
            ) : (
              <Input
                type="number"
                min={1}
                max={12}
                value={unitNumber}
                onChange={(e) => setUnitNumber(e.target.value)}
                className="tabular-nums"
              />
            )}
          </div>
        </div>

        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          <div>
            <label className="mb-1.5 block text-xs font-medium text-ink">Type</label>
            <Select className="w-full" value={type} onChange={(e) => setType(e.target.value)}>
              {RESOURCE_TYPES.map((t) => (
                <option key={t} value={t}>
                  {t}
                </option>
              ))}
            </Select>
          </div>
          <div>
            <label className="mb-1.5 block text-xs font-medium text-ink">Format</label>
            <Select className="w-full" value={format} onChange={(e) => setFormat(e.target.value)}>
              <option value="PDF">PDF</option>
              <option value="PPTX">PPTX</option>
              <option value="DOCX">DOCX</option>
              <option value="ZIP">ZIP</option>
            </Select>
          </div>
        </div>

        <div>
          <label className="mb-1.5 block text-xs font-medium text-ink">Notes (optional)</label>
          <Textarea
            rows={2}
            placeholder="Brief context or topics covered..."
            value={summary}
            onChange={(e) => setSummary(e.target.value)}
          />
        </div>

        <label className="flex cursor-pointer flex-col items-center justify-center rounded-md border border-dashed border-line-strong bg-subtle px-4 py-4 text-center hover:border-accent">
          <UploadCloud className="h-4 w-4 text-ink-muted" />
          <span className="mt-1 text-xs font-medium text-ink">
            {fileName || 'Choose file (simulated locally)'}
          </span>
          <input
            type="file"
            className="sr-only"
            onChange={(e) => {
              const f = e.target.files?.[0];
              if (f) setFileName(f.name);
            }}
          />
        </label>

        <div className="flex items-center justify-end gap-2 border-t border-line pt-4">
          <Button variant="secondary" size="sm" onClick={() => setIsUploadModalOpen(false)}>
            Cancel
          </Button>
          <Button type="submit" variant="primary" size="sm" disabled={subjects.length === 0}>
            Upload
          </Button>
        </div>
      </form>
    </Modal>
  );
}
