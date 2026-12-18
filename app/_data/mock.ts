export type PostType =
  | "food"
  | "nap"
  | "activity"
  | "achievement"
  | "mood"
  | "photo"
  | "announcement";
export type NavIcon = "home" | "kids" | "bell" | "user";

// Visual labels (Spanish) per type — data is in English, UI in Spanish.
export const POST_TYPE_LABEL: Record<PostType, string> = {
  food: "COMIDA",
  nap: "SIESTA",
  activity: "ACTIVIDAD",
  achievement: "LOGRO",
  mood: "ÁNIMO",
  photo: "FOTO",
  announcement: "ANUNCIO",
};

export const POST_TYPE_CHIP_LABEL: Record<PostType, string> = {
  food: "Comida",
  nap: "Siesta",
  activity: "Actividad",
  achievement: "Logro",
  mood: "Ánimo",
  photo: "Foto",
  announcement: "Anuncio",
};

export const POST_TYPE_BADGE: Record<PostType, { bg: string; color: string }> = {
  food: { bg: "#F4DC8E", color: "#9A7B1E" },
  nap: { bg: "#E7DCF6", color: "#7B5FC0" },
  activity: { bg: "#C7E7F1", color: "#2E89A6" },
  achievement: { bg: "#CFEBD8", color: "#3E9B6C" },
  mood: { bg: "#F9D2DE", color: "#C56486" },
  photo: { bg: "#FBD8CC", color: "#D9684A" },
  announcement: { bg: "#CCD8F4", color: "#4E72C8" },
};

export const POST_TYPE_SOLID: Record<PostType, { bg: string; color: string }> = {
  food: { bg: "#9A7B1E", color: "#FFFFFF" },
  nap: { bg: "#7B5FC0", color: "#FFFFFF" },
  activity: { bg: "#2E89A6", color: "#FFFFFF" },
  achievement: { bg: "#3E9B6C", color: "#FFFFFF" },
  mood: { bg: "#C56486", color: "#FFFFFF" },
  photo: { bg: "#D9684A", color: "#FFFFFF" },
  announcement: { bg: "#4E72C8", color: "#FFFFFF" },
};

export interface FeedPost {
  id: string;
  authorName: string; // "Mateo" | "Anuncio general"
  authorInitial?: string; // "M" (omitted when the avatar uses an icon)
  avatarBg: string; // "#A9D9E8" | "#CCD8F4"
  avatarColor: string; // "#1F7A93" | "#4E72C8"
  avatarIcon?: "megaphone"; // present on the announcement post
  time: string; // "14:20"
  publishedByMe: boolean; // → "publicado por vos"
  type: PostType;
  audience: string; // "familia de Mateo" | "toda la sala"
  text: string;
  photoPlaceholders?: { label: string }[];
  hearts: number;
  comments: number;
}

export interface NavItem {
  label: string;
  icon: NavIcon;
  active: boolean;
  href: string;
}

export interface SidebarUser {
  name: string; // "Caro Giménez"
  role: string; // "Maestra · Soles"
  initial: string; // "C"
}

export const sidebarUser: SidebarUser = {
  name: "Caro Giménez",
  role: "Maestra · Soles",
  initial: "C",
};

export const roomSubtitle: string = "12 niños · martes 17 jun";

export const navItems: NavItem[] = [
  { label: "Feed", icon: "home", active: false, href: "/" },
  { label: "Niños", icon: "kids", active: false, href: "/kids" },
  { label: "Avisos", icon: "bell", active: false, href: "#" },
  { label: "Mi cuenta", icon: "user", active: false, href: "#" },
];

export function getActiveNav(pathname: string): NavItem[] {
  const items = navItems.map((item) => ({ ...item, active: false }));
  if (pathname === '/' || pathname === '') {
    items[0].active = true;
  } else if (pathname.startsWith('/kids')) {
    items[1].active = true;
  }
  return items;
}

export const posts: FeedPost[] = [
  {
    id: "logro-mateo",
    authorName: "Mateo",
    authorInitial: "M",
    avatarBg: "#A9D9E8",
    avatarColor: "#1F7A93",
    time: "14:20",
    publishedByMe: true,
    type: "achievement",
    audience: "familia de Mateo",
    text: "¡Usó el orinal solito por primera vez! Estaba feliz de contárselo a todos. Un gran paso.",
    hearts: 3,
    comments: 1,
  },
  {
    id: "actividad-mateo",
    authorName: "Mateo",
    authorInitial: "M",
    avatarBg: "#A9D9E8",
    avatarColor: "#1F7A93",
    time: "09:40",
    publishedByMe: true,
    type: "activity",
    audience: "familia de Mateo",
    text: "Pintamos con témperas esta mañana. Mateo eligió el azul para todo y se concentró un montón mezclando colores.",
    photoPlaceholders: [{ label: "Foto · pintando con témperas" }],
    hearts: 5,
    comments: 2,
  },
  {
    id: "anuncio-general",
    authorName: "Anuncio general",
    avatarBg: "#CCD8F4",
    avatarColor: "#4E72C8",
    avatarIcon: "megaphone",
    time: "07:50",
    publishedByMe: true,
    type: "announcement",
    audience: "toda la sala",
    text: "El viernes salimos al parque por la mañana. Recuerden mandar gorra y una botellita de agua.",
    hearts: 8,
    comments: 0,
  },
];
