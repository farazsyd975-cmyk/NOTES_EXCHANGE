import { useMemo, useState } from 'react';
import { Check, Edit3, Upload } from 'lucide-react';
import { SEMESTERS } from '../data/mockData.js';
import { useApp } from '../context/AppContext.jsx';
import { Avatar } from '../components/ui/Avatar.jsx';
import { Button } from '../components/ui/Button.jsx';
import { Input, Select, Textarea } from '../components/ui/Input.jsx';
import { ResourceRow } from '../components/ui/ResourceRow.jsx';

export function ProfilePage() {
  const { university, courses, user, resources, getCourse, updateProfileMock, openUploadModal } = useApp();
  const [isEditing, setIsEditing] = useState(false);
  const [formState, setFormState] = useState({
    name: user.name,
    course: user.specialisationId || user.course || 'cse',
    semester: String(user.semester),
    bio: user.bio || '',
  });

  const uploadedResources = useMemo(
    () => resources.filter((r) => r.uploaderId === user.id),
    [resources, user.id]
  );

  const courseObj = getCourse(user.specialisationId || user.course);

  const handleSave = (e) => {
    e.preventDefault();
    const matched = getCourse(formState.course);
    updateProfileMock({
      name: formState.name,
      course: formState.course,
      specialisationId: formState.course,
      department: matched?.fullName || user.department,
      semester: Number(formState.semester),
      bio: formState.bio,
    });
    setIsEditing(false);
  };

  return (
    <div className="container-page py-10 pb-20">
      <div className="border-b border-line pb-6">
        {isEditing ? (
          <form onSubmit={handleSave} className="max-w-xl space-y-4">
            <h1 className="text-xl font-semibold text-ink">Edit Profile</h1>
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
              <div>
                <label className="mb-1 block text-xs font-medium text-ink">Name</label>
                <Input
                  required
                  value={formState.name}
                  onChange={(e) => setFormState((s) => ({ ...s, name: e.target.value }))}
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-medium text-ink">Course</label>
                <Select
                  className="w-full"
                  value={formState.course}
                  onChange={(e) => setFormState((s) => ({ ...s, course: e.target.value }))}
                >
                  {courses.map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.label}
                    </option>
                  ))}
                </Select>
              </div>
              <div>
                <label className="mb-1 block text-xs font-medium text-ink">Semester</label>
                <Select
                  className="w-full"
                  value={formState.semester}
                  onChange={(e) => setFormState((s) => ({ ...s, semester: e.target.value }))}
                >
                  {SEMESTERS.map((s) => (
                    <option key={s.id} value={String(s.number)}>
                      {s.label}
                    </option>
                  ))}
                </Select>
              </div>
            </div>
            <div>
              <label className="mb-1 block text-xs font-medium text-ink">Bio</label>
              <Textarea
                rows={2}
                value={formState.bio}
                onChange={(e) => setFormState((s) => ({ ...s, bio: e.target.value }))}
              />
            </div>
            <div className="flex gap-2">
              <Button type="submit" variant="primary" size="sm">
                <Check className="h-3.5 w-3.5" />
                Save
              </Button>
              <Button variant="ghost" size="sm" onClick={() => setIsEditing(false)}>
                Cancel
              </Button>
            </div>
          </form>
        ) : (
          <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-start">
            <div className="flex items-start gap-4">
              <Avatar initials={user.initials} name={user.name} size="lg" />
              <div>
                <h1 className="text-2xl font-semibold tracking-tight text-ink">{user.name}</h1>
                <p className="mt-1 text-sm text-ink-secondary">
                  {university.shortName} · {courseObj?.label || 'B.Tech'} · Semester {user.semester}
                </p>
                {user.bio && <p className="mt-2 max-w-lg text-sm text-ink-secondary">{user.bio}</p>}
              </div>
            </div>
            <div className="flex gap-2">
              <Button
                variant="secondary"
                size="sm"
                onClick={() => {
                  setFormState({
                    name: user.name,
                    course: user.specialisationId || user.course || 'cse',
                    semester: String(user.semester),
                    bio: user.bio || '',
                  });
                  setIsEditing(true);
                }}
              >
                <Edit3 className="h-3.5 w-3.5" />
                Edit
              </Button>
              <Button variant="primary" size="sm" onClick={() => openUploadModal()}>
                <Upload className="h-3.5 w-3.5" />
                Upload Notes
              </Button>
            </div>
          </div>
        )}
      </div>

      <section className="mt-8">
        <h2 className="mb-3 text-base font-semibold tracking-tight text-ink">
          Uploaded Resources ({uploadedResources.length})
        </h2>
        {uploadedResources.length > 0 ? (
          <div className="divide-y divide-line overflow-hidden rounded-lg border border-line bg-surface">
            {uploadedResources.map((resource) => (
              <ResourceRow key={resource.id} resource={resource} />
            ))}
          </div>
        ) : (
          <p className="rounded-lg border border-line bg-surface px-5 py-8 text-sm text-ink-secondary">
            No uploaded resources yet.
          </p>
        )}
      </section>
    </div>
  );
}
