import { posts, type FeedPost, type PostType } from '@/app/_data/mock';
import type { Kid } from '@/app/_data/kids';

export const POSTS_STORAGE_KEY = 'opendaycare:posts:v1';

const POSTS_CHANGED_EVENT = 'opendaycare:posts:changed';

const ANNOUNCEMENT_AVATAR = { bg: '#CCD8F4', color: '#4E72C8' };

let cachedRaw: string | null = null;
let cachedSnapshot: FeedPost[] | null = null;

export interface CreatePostFormValues {
  kidIds: string[];
  wholeRoom: boolean;
  type: PostType;
  text: string;
  photoCount: number;
}

export function joinNames(names: string[]): string {
  if (names.length <= 1) return names[0] ?? '';
  if (names.length === 2) return `${names[0]} y ${names[1]}`;
  return `${names.slice(0, -1).join(', ')} y ${names[names.length - 1]}`;
}

export function buildAudience(kids: Kid[], wholeRoom: boolean): string {
  if (wholeRoom) return 'toda la sala';

  const names = joinNames(kids.map((kid) => kid.firstName));
  return names ? `familia de ${names}` : 'toda la sala';
}

function formatTime(date: Date): string {
  const hours = String(date.getHours()).padStart(2, '0');
  const minutes = String(date.getMinutes()).padStart(2, '0');
  return `${hours}:${minutes}`;
}

function buildPhotoPlaceholders(
  count: number
): { label: string }[] | undefined {
  const total = Math.max(0, Math.floor(count));
  if (total === 0) return undefined;

  return Array.from({ length: total }, (_, index) => ({
    label: `Foto ${index + 1}`,
  }));
}

export function buildPost(
  values: CreatePostFormValues,
  kids: Kid[]
): FeedPost {
  const selectedKids = values.kidIds
    .map((id) => kids.find((kid) => kid.id === id))
    .filter((kid): kid is Kid => Boolean(kid));

  const now = new Date();
  const photoPlaceholders = buildPhotoPlaceholders(values.photoCount);
  const base = {
    id: `post-${now.getTime()}-${Math.random().toString(36).slice(2, 6)}`,
    time: formatTime(now),
    publishedByMe: true,
    type: values.type,
    text: values.text.trim(),
    hearts: 0,
    comments: 0,
    ...(photoPlaceholders ? { photoPlaceholders } : {}),
  };

  if (values.wholeRoom || selectedKids.length === 0) {
    return {
      ...base,
      authorName: 'Anuncio general',
      avatarBg: ANNOUNCEMENT_AVATAR.bg,
      avatarColor: ANNOUNCEMENT_AVATAR.color,
      avatarIcon: 'megaphone',
      audience: 'toda la sala',
    };
  }

  const firstKid = selectedKids[0];
  return {
    ...base,
    authorName: joinNames(selectedKids.map((kid) => kid.firstName)),
    authorInitial: firstKid.initial,
    avatarBg: firstKid.avatarBg,
    avatarColor: firstKid.avatarColor,
    audience: buildAudience(selectedKids, false),
  };
}

function parseStoredPosts(raw: string | null): FeedPost[] {
  if (!raw) return [];

  try {
    const parsed: unknown = JSON.parse(raw);
    return Array.isArray(parsed) ? (parsed as FeedPost[]) : [];
  } catch {
    return [];
  }
}

export function readStoredPosts(): FeedPost[] {
  if (typeof window === 'undefined') return [];

  try {
    return parseStoredPosts(window.localStorage.getItem(POSTS_STORAGE_KEY));
  } catch {
    return [];
  }
}

export function getPostsSnapshot(): FeedPost[] {
  if (typeof window === 'undefined') return posts;

  try {
    const raw = window.localStorage.getItem(POSTS_STORAGE_KEY);
    if (cachedSnapshot && raw === cachedRaw) return cachedSnapshot;

    cachedRaw = raw;
    cachedSnapshot = [...parseStoredPosts(raw), ...posts];
    return cachedSnapshot;
  } catch {
    return posts;
  }
}

export function getServerPostsSnapshot(): FeedPost[] {
  return posts;
}

export function subscribePosts(onChange: () => void): () => void {
  if (typeof window === 'undefined') return () => {};

  window.addEventListener('storage', onChange);
  window.addEventListener(POSTS_CHANGED_EVENT, onChange);

  return () => {
    window.removeEventListener('storage', onChange);
    window.removeEventListener(POSTS_CHANGED_EVENT, onChange);
  };
}

export function addStoredPost(post: FeedPost): void {
  if (typeof window === 'undefined') return;

  try {
    const stored = readStoredPosts();
    stored.unshift(post);
    window.localStorage.setItem(POSTS_STORAGE_KEY, JSON.stringify(stored));
    window.dispatchEvent(new Event(POSTS_CHANGED_EVENT));
  } catch {
    // Si localStorage no está disponible, la app sigue funcionando con la base.
  }
}
