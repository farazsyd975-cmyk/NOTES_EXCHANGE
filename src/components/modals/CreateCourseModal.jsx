import { useEffect, useState } from 'react';
import { useApp } from '../../context/AppContext.jsx';
import { Modal } from '../ui/Modal.jsx';
import { Button } from '../ui/Button.jsx';
import { Input } from '../ui/Input.jsx';

export function CreateCourseModal() {
  const { university, isCreateCourseOpen, setIsCreateCourseOpen, createCourse } = useApp();
  const [label, setLabel] = useState('');
  const [fullName, setFullName] = useState('');

  useEffect(() => {
    if (isCreateCourseOpen) {
      setLabel('');
      setFullName('');
    }
  }, [isCreateCourseOpen]);

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!label.trim()) return;
    createCourse({ label, fullName: fullName.trim() || label.trim() });
    setIsCreateCourseOpen(false);
  };

  return (
    <Modal
      isOpen={isCreateCourseOpen}
      onClose={() => setIsCreateCourseOpen(false)}
      title="Add a New Course"
      subtitle={`Create a course under ${university.name} (${university.shortName}) with Semesters 1–8.`}
      maxWidth="max-w-md"
    >
      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <label htmlFor="cc-label" className="mb-1.5 block text-xs font-medium text-ink">
            Course Short Name / Code <span className="text-status-danger">*</span>
          </label>
          <Input
            id="cc-label"
            required
            placeholder="e.g., BBA, BCA, Biotech, CSE (Cyber Security)"
            value={label}
            onChange={(e) => setLabel(e.target.value)}
          />
          <p className="mt-1 text-[11px] text-ink-muted">
            Displayed as a compact tag on subject cards and filters.
          </p>
        </div>

        <div>
          <label htmlFor="cc-fullname" className="mb-1.5 block text-xs font-medium text-ink">
            Full Course Name <span className="text-status-danger">*</span>
          </label>
          <Input
            id="cc-fullname"
            required
            placeholder="e.g., Bachelor of Business Administration"
            value={fullName}
            onChange={(e) => setFullName(e.target.value)}
          />
        </div>

        <p className="rounded-lg border border-line bg-subtle px-3 py-2 text-[11px] leading-relaxed text-ink-muted">
          Semester 1 through Semester 8 will automatically be available for this course.
        </p>

        <div className="flex items-center justify-end gap-2 border-t border-line pt-4">
          <Button variant="secondary" size="sm" onClick={() => setIsCreateCourseOpen(false)}>
            Cancel
          </Button>
          <Button type="submit" variant="primary" size="sm">
            Add Course
          </Button>
        </div>
      </form>
    </Modal>
  );
}
