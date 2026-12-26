import { useMemo, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { ArrowLeft, Upload } from 'lucide-react';
import { RESOURCE_TYPES } from '../data/mockData.js';
import { useApp } from '../context/AppContext.jsx';
import { Button } from '../components/ui/Button.jsx';
import { SearchInput, Select } from '../components/ui/Input.jsx';
import { ResourceRow } from '../components/ui/ResourceRow.jsx';

export function UnitDetailsPage() {
  const { subjectId, unitId } = useParams();
  const { getSubject, getUnit, resources, openUploadModal } = useApp();
  const [query, setQuery] = useState('');
  const [typeFilter, setTypeFilter] = useState('all');

  const subject = getSubject(subjectId);
  const unit = getUnit(subjectId, unitId);

  const unitResources = useMemo(() => {
    const q = query.trim().toLowerCase();
    return resources.filter((r) => {
      if (r.subjectId !== subjectId) return false;
      if (r.unitId !== unitId && r.unitNumber !== unit?.number) return false;
      if (typeFilter !== 'all' && r.type !== typeFilter) return false;
      if (q && !r.title.toLowerCase().includes(q)) return false;
      return true;
    });
  }, [resources, subjectId, unitId, unit?.number, query, typeFilter]);

  if (!subject || !unit) {
    return (
      <div className="container-page py-20 text-center">
        <p className="text-sm font-medium text-ink">Unit not found</p>
        <Button variant="secondary" size="sm" to="/explore" className="mt-4">
          Back to Explore Subjects
        </Button>
      </div>
    );
  }

  return (
    <div className="container-page py-10 pb-20">
      <Link
        to={`/subjects/${subject.id}`}
        className="inline-flex items-center gap-1.5 text-xs font-medium text-ink-secondary hover:text-ink"
      >
        <ArrowLeft className="h-3.5 w-3.5" />
        Back to {subject.code}
      </Link>

      <div className="mt-5 flex flex-col justify-between gap-4 border-b border-line pb-6 sm:flex-row sm:items-end">
        <div>
          <p className="font-mono text-xs font-medium text-accent">
            {subject.code} · Unit {unit.number}
          </p>
          <h1 className="mt-1.5 text-2xl font-semibold tracking-tight text-ink">
            {unit.title || `Unit ${unit.number}`}
          </h1>
        </div>
        <Button
          variant="primary"
          size="sm"
          onClick={() =>
            openUploadModal({
              subjectId: subject.id,
              unitId: unit.id,
              unitNumber: unit.number,
            })
          }
        >
          <Upload className="h-3.5 w-3.5" />
          Upload Notes
        </Button>
      </div>

      <div className="mt-6 flex flex-col gap-3 sm:flex-row sm:items-center">
        <div className="flex-1">
          <SearchInput
            placeholder="Search notes in this unit..."
            value={query}
            onChange={(e) => setQuery(e.target.value)}
          />
        </div>
        <Select value={typeFilter} onChange={(e) => setTypeFilter(e.target.value)}>
          <option value="all">All Types</option>
          {RESOURCE_TYPES.map((type) => (
            <option key={type} value={type}>
              {type}
            </option>
          ))}
        </Select>
      </div>

      <div className="mt-5 overflow-hidden rounded-lg border border-line bg-surface">
        {unitResources.length > 0 ? (
          <div className="divide-y divide-line">
            {unitResources.map((resource) => (
              <ResourceRow
                key={resource.id}
                resource={resource}
                showSubject={false}
                showUnit={false}
              />
            ))}
          </div>
        ) : (
          <p className="px-6 py-12 text-center text-sm text-ink-secondary">
            No notes uploaded for this unit yet.
          </p>
        )}
      </div>
    </div>
  );
}
