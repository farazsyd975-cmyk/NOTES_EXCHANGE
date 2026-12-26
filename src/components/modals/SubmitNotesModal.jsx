import { useEffect, useState } from 'react';
import { Coins, UploadCloud } from 'lucide-react';
import { RESOURCE_TYPES } from '../../data/mockData.js';
import { useApp } from '../../context/AppContext.jsx';
import { Modal } from '../ui/Modal.jsx';
import { Button } from '../ui/Button.jsx';
import { Badge } from '../ui/Badge.jsx';
import { Input, Select, Textarea } from '../ui/Input.jsx';

export function SubmitNotesModal() {
  const {
    activeSubmitRequest,
    setActiveSubmitRequest,
    getCourse,
    getSubject,
    submitNotesForRequest,
  } = useApp();

  const [title, setTitle] = useState('');
  const [type, setType] = useState('Handwritten Notes');
  const [format, setFormat] = useState('PDF');
  const [summary, setSummary] = useState('');
  const [fileName, setFileName] = useState('');

  useEffect(() => {
    if (!activeSubmitRequest) return;
    const subj = getSubject(activeSubmitRequest.subjectId);
    const code = subj?.code || activeSubmitRequest.subjectCode || '';
    setTitle(
      `${code}${code ? ' ' : ''}Unit ${activeSubmitRequest.unitNumber || 1} — ${activeSubmitRequest.resourceType}`
    );
    setType(activeSubmitRequest.resourceType || RESOURCE_TYPES[0]);
    setFormat('PDF');
    setSummary('');
    setFileName('');
  }, [activeSubmitRequest, getSubject]);

  if (!activeSubmitRequest) return null;

  const subject = getSubject(activeSubmitRequest.subjectId);
  const courseObj = getCourse(activeSubmitRequest.course || subject?.course);
  const displayCode = subject?.code || activeSubmitRequest.subjectCode || '';

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!title.trim()) return;
    submitNotesForRequest(activeSubmitRequest, {
      title,
      type,
      format,
      summary,
      pages: Math.floor(12 + Math.random() * 20),
      size: `${(1.4 + Math.random() * 2.8).toFixed(1)} MB`,
    });
    setActiveSubmitRequest(null);
  };

  return (
    <Modal
      isOpen={Boolean(activeSubmitRequest)}
      onClose={() => setActiveSubmitRequest(null)}
      title="Submit Notes for Request"
      subtitle={`${courseObj ? `${courseObj.label} · ` : ''}Sem ${activeSubmitRequest.semester || subject?.semester || 1} · ${displayCode}${
        subject?.name ? ` — ${subject.name}` : ''
      }${activeSubmitRequest.unitNumber ? ` · Unit ${activeSubmitRequest.unitNumber}` : ''}`}
      maxWidth="max-w-lg"
    >
      <form onSubmit={handleSubmit} className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2 rounded-lg border border-accent-border bg-accent-soft/60 px-3.5 py-2.5 text-xs">
          <span className="font-medium text-ink">
            {activeSubmitRequest.title}
          </span>
          <Badge variant="accent" className="tabular-nums">
            <Coins className="h-3 w-3" />
            {activeSubmitRequest.rewardCoins} NotesCoins
          </Badge>
        </div>

        <div>
          <label className="mb-1.5 block text-xs font-medium text-ink">
            Submission Title <span className="text-status-danger">*</span>
          </label>
          <Input
            required
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="e.g., Unit 4 Complete Handwritten Notes"
          />
        </div>

        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          <div>
            <label className="mb-1.5 block text-xs font-medium text-ink">Resource Type</label>
            <Select className="w-full" value={type} onChange={(e) => setType(e.target.value)}>
              {RESOURCE_TYPES.map((t) => (
                <option key={t} value={t}>
                  {t}
                </option>
              ))}
            </Select>
          </div>
          <div>
            <label className="mb-1.5 block text-xs font-medium text-ink">File Format</label>
            <Select className="w-full" value={format} onChange={(e) => setFormat(e.target.value)}>
              <option value="PDF">PDF</option>
              <option value="PPTX">PPTX</option>
              <option value="DOCX">DOCX</option>
              <option value="ZIP">ZIP</option>
            </Select>
          </div>
        </div>

        <div>
          <label className="mb-1.5 block text-xs font-medium text-ink">Notes Summary</label>
          <Textarea
            rows={3}
            placeholder="Describe which topics, derivations, or solved examples are included..."
            value={summary}
            onChange={(e) => setSummary(e.target.value)}
          />
        </div>

        <div>
          <label className="mb-1.5 block text-xs font-medium text-ink">Attach File (Mock)</label>
          <label className="flex cursor-pointer flex-col items-center justify-center rounded-lg border border-dashed border-line-strong bg-subtle px-4 py-4 text-center transition-colors hover:border-accent hover:bg-accent-soft/40">
            <UploadCloud className="h-5 w-5 text-ink-muted" />
            <span className="mt-1.5 text-xs font-medium text-ink">
              {fileName || 'Select file to submit (simulated locally)'}
            </span>
            <span className="mt-0.5 text-[11px] text-ink-muted">
              PDF, PPTX, DOCX, or ZIP · Earns +{activeSubmitRequest.rewardCoins} NotesCoins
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
        </div>

        <div className="flex items-center justify-end gap-2 border-t border-line pt-4">
          <Button variant="secondary" size="sm" onClick={() => setActiveSubmitRequest(null)}>
            Cancel
          </Button>
          <Button type="submit" variant="primary" size="sm">
            Submit Notes
          </Button>
        </div>
      </form>
    </Modal>
  );
}
