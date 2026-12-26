import {
  ACTIVE_UNIVERSITY,
  buildSubjectDuplicateKey,
} from '../data/mockData.js';

export const CSV_TEMPLATE_HEADERS = [
  'universityId',
  'programme',
  'specialisation',
  'academicSession',
  'curriculumVersion',
  'semester',
  'subjectCode',
  'subjectName',
  'credits',
  'subjectType',
  'numberOfUnits',
  'sourceReference',
  'verificationStatus',
  'unitTitles',
];

export function generateCsvTemplate() {
  // Header-only CSV template so downloading/importing never injects fictional subjects.
  return `${CSV_TEMPLATE_HEADERS.join(',')}\n`;
}

export function generateJsonTemplate() {
  return JSON.stringify(
    [
      {
        universityId: ACTIVE_UNIVERSITY.id,
        programme: 'B.Tech',
        specialisation: 'CSE',
        academicSession: '2025-26',
        curriculumVersion: 'v2025',
        semester: 3,
        subjectCode: 'CSE205',
        subjectName: 'Data Structures and Algorithms',
        credits: '',
        subjectType: 'Core',
        numberOfUnits: '',
        sourceReference: '',
        verificationStatus: 'Pending Verification',
        unitTitles: [],
      },
    ],
    null,
    2
  );
}

// RFC-4180 style CSV parser supporting quoted fields, escaped quotes, and CRLF/LF.
export function parseCsv(text) {
  const rows = [];
  let row = [];
  let field = '';
  let inQuotes = false;

  const clean = text.replace(/^\uFEFF/, '');
  for (let i = 0; i < clean.length; i += 1) {
    const ch = clean[i];
    const next = clean[i + 1];

    if (inQuotes) {
      if (ch === '"' && next === '"') {
        field += '"';
        i += 1;
      } else if (ch === '"') {
        inQuotes = false;
      } else {
        field += ch;
      }
      continue;
    }

    if (ch === '"') {
      inQuotes = true;
    } else if (ch === ',') {
      row.push(field.trim());
      field = '';
    } else if (ch === '\r' && next === '\n') {
      row.push(field.trim());
      if (row.some((cell) => cell !== '')) rows.push(row);
      row = [];
      field = '';
      i += 1;
    } else if (ch === '\n' || ch === '\r') {
      row.push(field.trim());
      if (row.some((cell) => cell !== '')) rows.push(row);
      row = [];
      field = '';
    } else {
      field += ch;
    }
  }
  row.push(field.trim());
  if (row.some((cell) => cell !== '')) rows.push(row);

  if (rows.length === 0) return { headers: [], records: [] };

  const headers = rows[0].map((h) => h.trim());
  const records = rows.slice(1).map((vals) => {
    const obj = {};
    headers.forEach((h, idx) => {
      obj[h] = vals[idx] ?? '';
    });
    return obj;
  });

  return { headers, records };
}

export function parseImportText(rawText, format = 'auto') {
  const trimmed = rawText.trim();
  if (!trimmed) {
    return { error: 'Paste CSV or JSON data, or choose a file to import.', records: [] };
  }

  const detected =
    format === 'auto'
      ? trimmed.startsWith('[') || trimmed.startsWith('{')
        ? 'json'
        : 'csv'
      : format;

  if (detected === 'json') {
    try {
      const parsed = JSON.parse(trimmed);
      const list = Array.isArray(parsed)
        ? parsed
        : Array.isArray(parsed.subjects)
        ? parsed.subjects
        : [parsed];
      return { error: null, format: 'json', records: list };
    } catch (err) {
      return { error: `Invalid JSON: ${err.message}`, format: 'json', records: [] };
    }
  }

  const { headers, records } = parseCsv(trimmed);
  if (headers.length === 0) {
    return { error: 'CSV appears empty or missing a header row.', format: 'csv', records: [] };
  }
  if (records.length === 0) {
    return { error: 'CSV contains headers only — add at least one subject row.', format: 'csv', records: [] };
  }
  return { error: null, format: 'csv', records };
}

const CODE_REGEX = /^[A-Z]{2,6}\s*-?\s*\d{2,4}[A-Z]?$/;

function resolveProgrammeId(rawVal, programmes) {
  const v = String(rawVal || '').trim().toLowerCase();
  if (!v) return '';
  const match = programmes.find(
    (p) =>
      p.id.toLowerCase() === v ||
      p.name.toLowerCase() === v ||
      p.fullName.toLowerCase() === v
  );
  return match?.id || v;
}

function resolveSpecialisationId(rawVal, specialisations) {
  const v = String(rawVal || '').trim().toLowerCase();
  if (!v) return '';
  const match = specialisations.find(
    (s) =>
      s.id.toLowerCase() === v ||
      s.label.toLowerCase() === v ||
      s.fullName.toLowerCase() === v
  );
  return match?.id || v;
}

function resolveSessionId(rawVal, sessions) {
  const v = String(rawVal || '').trim().toLowerCase().replace(/[–—]/g, '-');
  if (!v) return '';
  const match = sessions.find(
    (s) =>
      s.id.toLowerCase() === v ||
      s.label.toLowerCase().replace(/[–—]/g, '-') === v ||
      s.admissionBatch.toLowerCase() === v
  );
  return match?.id || v;
}

function parseUnitTitles(rawUnits) {
  if (Array.isArray(rawUnits)) {
    return rawUnits
      .map((u) => (typeof u === 'string' ? u.trim() : String(u?.title || '').trim()))
      .filter(Boolean);
  }
  const str = String(rawUnits || '').trim();
  if (!str) return [];
  return str
    .split(/[;|]/)
    .map((u) => u.trim())
    .filter(Boolean);
}

export function normalizeAndValidateImportRows(records, context) {
  const {
    existingSubjects,
    programmes,
    specialisations,
    academicSessions,
    curriculumVersions,
  } = context;

  const existingKeys = new Set(
    existingSubjects.map((s) => buildSubjectDuplicateKey(s))
  );
  const seenBatchKeys = new Set();

  return records.map((raw, idx) => {
    const get = (...keys) => {
      for (const k of keys) {
        if (raw[k] !== undefined && raw[k] !== null && String(raw[k]).trim() !== '') {
          return raw[k];
        }
        // Case-insensitive header lookup
        const foundKey = Object.keys(raw).find(
          (rk) => rk.toLowerCase().replace(/[^a-z0-9]/g, '') === k.toLowerCase().replace(/[^a-z0-9]/g, '')
        );
        if (foundKey && raw[foundKey] !== undefined && raw[foundKey] !== null && String(raw[foundKey]).trim() !== '') {
          return raw[foundKey];
        }
      }
      return '';
    };

    const universityId = String(get('universityId', 'university') || ACTIVE_UNIVERSITY.id)
      .trim()
      .toLowerCase();
    const rawProgramme = get('programmeId', 'programme');
    const programmeId = resolveProgrammeId(rawProgramme, programmes) || 'btech';
    const rawSpec = get('specialisationId', 'specialisation', 'specialization', 'course');
    const specialisationId = resolveSpecialisationId(rawSpec, specialisations);
    const rawSession = get('academicSessionId', 'academicSession', 'session', 'batch');
    const academicSessionId = resolveSessionId(rawSession, academicSessions);
    const rawVersion = String(get('curriculumVersionId', 'curriculumVersion', 'version') || '').trim();

    const matchedVersion = curriculumVersions.find(
      (cv) =>
        cv.id.toLowerCase() === rawVersion.toLowerCase() ||
        cv.versionCode.toLowerCase() === rawVersion.toLowerCase() ||
        cv.label.toLowerCase() === rawVersion.toLowerCase()
    );
    const curriculumVersionId = matchedVersion?.id || rawVersion;

    const semesterNum = Number(get('semester', 'semesterNumber', 'sem'));
    const code = String(get('subjectCode', 'code') || '').trim().toUpperCase();
    const name = String(get('subjectName', 'name', 'title') || '').trim();
    const rawCredits = get('credits', 'credit');
    const credits = rawCredits === '' ? null : Number(rawCredits);
    const subjectType = String(get('subjectType', 'type') || '').trim();
    const rawUnitCount = get('numberOfUnits', 'unitCount', 'units');
    const unitTitles = parseUnitTitles(get('unitTitles'));
    const unitCount =
      rawUnitCount !== '' && !Number.isNaN(Number(rawUnitCount))
        ? Number(rawUnitCount)
        : unitTitles.length;
    const sourceReference = String(
      get('sourceReference', 'sourceDocument', 'source') || ''
    ).trim();

    // Never auto-publish imported rows as Verified!
    // Verification always requires an explicit admin approval with a source document.
    const requestedStatus = String(get('verificationStatus', 'status') || '').trim();

    const missingFields = [];
    const warnings = [];

    if (!specialisationId) missingFields.push('specialisation');
    if (!academicSessionId) missingFields.push('academicSession');
    if (!Number.isInteger(semesterNum) || semesterNum < 1 || semesterNum > 8) {
      missingFields.push('semester (1–8)');
    }
    if (!code) missingFields.push('subjectCode');
    if (!name) missingFields.push('subjectName');
    if (credits === null || Number.isNaN(credits)) missingFields.push('credits');
    if (!subjectType) missingFields.push('subjectType');
    if (!sourceReference) missingFields.push('sourceReference');

    if (code && !CODE_REGEX.test(code)) {
      warnings.push(`Unusual subject code format "${code}"`);
    }
    if (credits !== null && (Number.isNaN(credits) || credits < 0 || credits > 12)) {
      warnings.push('Credits should be between 0 and 12');
    }
    if (requestedStatus.toLowerCase() === 'verified') {
      warnings.push('Imported rows cannot be auto-verified; staged as Pending Verification');
    }

    const dupKey = buildSubjectDuplicateKey({
      universityId,
      programmeId,
      specialisationId,
      academicSessionId,
      code,
    });

    const isExistingDuplicate = Boolean(code && specialisationId && academicSessionId && existingKeys.has(dupKey));
    const isBatchDuplicate = Boolean(code && specialisationId && academicSessionId && seenBatchKeys.has(dupKey));
    const isDuplicate = isExistingDuplicate || isBatchDuplicate;

    if (code && specialisationId && academicSessionId) {
      seenBatchKeys.add(dupKey);
    }

    const verificationStatus =
      missingFields.length > 0 || warnings.some((w) => !w.includes('auto-verified'))
        ? 'Needs Review'
        : 'Pending Verification';

    return {
      rowIndex: idx + 1,
      tempId: `imp-${Date.now()}-${idx}`,
      universityId,
      programmeId,
      specialisationId,
      academicSessionId,
      curriculumVersionId,
      semester: Number.isInteger(semesterNum) && semesterNum >= 1 && semesterNum <= 8 ? semesterNum : 1,
      code,
      name,
      credits: credits !== null && !Number.isNaN(credits) ? credits : null,
      subjectType,
      unitCount: unitCount > 0 ? unitCount : 0,
      unitTitles,
      sourceReference,
      verificationStatus,
      missingFields,
      warnings,
      isDuplicate,
      isExistingDuplicate,
      isBatchDuplicate,
      selected: !isDuplicate && Boolean(code),
    };
  });
}
