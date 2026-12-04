import { kids, type AllergyType, type Kid } from '@/app/_data/kids';

export const KIDS_STORAGE_KEY = 'opendaycare:kids:v1';

const KIDS_CHANGED_EVENT = 'opendaycare:kids:changed';

let cachedStoredRaw: string | null = null;
let cachedSnapshot: Kid[] | null = null;

export interface AddKidFormValues {
  fullName: string;
  birthDate: string;
  room: string;
  allergiesText: string;
  medicalNotes: string;
}

const MONTH_ABBREVIATIONS = [
  'ene',
  'feb',
  'mar',
  'abr',
  'may',
  'jun',
  'jul',
  'ago',
  'sep',
  'oct',
  'nov',
  'dic',
];

const AVATAR_PALETTE = [
  { bg: '#A9D9E8', color: '#1F7A93' },
  { bg: '#F4B8CC', color: '#C44A7A' },
  { bg: '#B9DEC4', color: '#3E8B62' },
  { bg: '#C9B6E8', color: '#7B5FC0' },
  { bg: '#F4DC8E', color: '#9A7B1E' },
  { bg: '#F4C9A9', color: '#C5642F' },
];

const ALLERGY_KEYWORDS: { keyword: string; type: AllergyType }[] = [
  { keyword: 'mani', type: 'peanut' },
  { keyword: 'lactosa', type: 'lactose' },
  { keyword: 'gluten', type: 'gluten' },
];

function normalizeText(value: string): string {
  return value
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .trim();
}

function slugify(value: string): string {
  return normalizeText(value)
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
}

function hashIndex(value: string, length: number): number {
  let hash = 0;
  for (let i = 0; i < value.length; i += 1) {
    hash = (hash * 31 + value.charCodeAt(i)) % 100000;
  }
  return hash % length;
}

export function parseBirthDate(
  input: string
): { display: string; age: number } | null {
  const match = input.trim().match(/^(\d{1,2})\/(\d{1,2})\/(\d{4})$/);
  if (!match) return null;

  const day = Number(match[1]);
  const month = Number(match[2]);
  const year = Number(match[3]);

  const date = new Date(year, month - 1, day);
  const isRealDate =
    date.getFullYear() === year &&
    date.getMonth() === month - 1 &&
    date.getDate() === day;
  if (!isRealDate) return null;

  const today = new Date();
  if (year < 1900 || date > today) return null;

  let age = today.getFullYear() - year;
  const hasNotHadBirthday =
    today.getMonth() < month - 1 ||
    (today.getMonth() === month - 1 && today.getDate() < day);
  if (hasNotHadBirthday) age -= 1;

  return {
    display: `${day} ${MONTH_ABBREVIATIONS[month - 1]} ${year}`,
    age,
  };
}

export function parseAllergies(text: string): AllergyType[] {
  const normalized = normalizeText(text);
  if (!normalized) return [];

  const found = ALLERGY_KEYWORDS.filter(({ keyword }) =>
    normalized.includes(keyword)
  ).map(({ type }) => type);

  return Array.from(new Set(found));
}

function splitName(fullName: string): { firstName: string; lastName: string } {
  const parts = fullName.trim().split(/\s+/).filter(Boolean);
  const firstName = parts[0] ?? '';
  const lastName = parts.slice(1).join(' ');
  return { firstName, lastName };
}

function buildUniqueId(baseId: string, existingIds: string[]): string {
  const id = baseId || 'nino';
  if (!existingIds.includes(id)) return id;

  let suffix = 2;
  while (existingIds.includes(`${id}-${suffix}`)) {
    suffix += 1;
  }
  return `${id}-${suffix}`;
}

export function buildKid(
  values: AddKidFormValues,
  existingIds: string[]
): Kid {
  const fullName = values.fullName.trim().replace(/\s+/g, ' ');
  const { firstName, lastName } = splitName(fullName);
  const parsedBirthDate = parseBirthDate(values.birthDate);
  const id = buildUniqueId(slugify(fullName), existingIds);
  const avatar = AVATAR_PALETTE[hashIndex(id, AVATAR_PALETTE.length)];
  const now = new Date();

  return {
    id,
    firstName,
    lastName,
    fullName,
    initial: firstName.charAt(0).toUpperCase(),
    age: parsedBirthDate?.age ?? 0,
    room: values.room.trim() || 'Soles',
    birthDate: parsedBirthDate?.display ?? values.birthDate.trim(),
    enrollmentDate: `${MONTH_ABBREVIATIONS[now.getMonth()]} ${now.getFullYear()}`,
    allergies: parseAllergies(values.allergiesText),
    medicalNotes: values.medicalNotes.trim(),
    linkedParents: [],
    avatarBg: avatar.bg,
    avatarColor: avatar.color,
  };
}

function parseStoredKids(raw: string | null): Kid[] {
  if (!raw) return [];

  try {
    const parsed: unknown = JSON.parse(raw);
    return Array.isArray(parsed) ? (parsed as Kid[]) : [];
  } catch {
    return [];
  }
}

export function readStoredKids(): Kid[] {
  if (typeof window === 'undefined') return [];

  try {
    return parseStoredKids(window.localStorage.getItem(KIDS_STORAGE_KEY));
  } catch {
    return [];
  }
}

export function getKidsSnapshot(): Kid[] {
  if (typeof window === 'undefined') return kids;

  try {
    const raw = window.localStorage.getItem(KIDS_STORAGE_KEY);
    if (cachedSnapshot && raw === cachedStoredRaw) return cachedSnapshot;

    cachedStoredRaw = raw;
    cachedSnapshot = [...kids, ...parseStoredKids(raw)];
    return cachedSnapshot;
  } catch {
    return kids;
  }
}

export function getServerKidsSnapshot(): Kid[] {
  return kids;
}

export function subscribeKids(onChange: () => void): () => void {
  if (typeof window === 'undefined') return () => {};

  window.addEventListener('storage', onChange);
  window.addEventListener(KIDS_CHANGED_EVENT, onChange);

  return () => {
    window.removeEventListener('storage', onChange);
    window.removeEventListener(KIDS_CHANGED_EVENT, onChange);
  };
}

export function getAllKids(): Kid[] {
  return getKidsSnapshot();
}

export function findKidById(id: string): Kid | undefined {
  return getAllKids().find((kid) => kid.id === id);
}

export function addStoredKid(kid: Kid): void {
  if (typeof window === 'undefined') return;

  try {
    const stored = readStoredKids();
    stored.push(kid);
    window.localStorage.setItem(KIDS_STORAGE_KEY, JSON.stringify(stored));
    window.dispatchEvent(new Event(KIDS_CHANGED_EVENT));
  } catch {
    // Si localStorage no está disponible, la app sigue funcionando con la base.
  }
}
