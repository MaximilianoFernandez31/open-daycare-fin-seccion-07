# SPEC 06 — Modal "Nueva publicación" en el feed (calco de crear-publicacion.dc.html)

> **Estado:** Approved
> **Depende de:** Spec 01 (feed, `PostCard`, `mock.ts`, tokens e iconos), Spec 04 (patrón de modal + parámetro en URL + store cliente), Spec 05 (overlay en `localStorage`)
> **Fecha:** 2026-12-18
> **Objetivo:** Implementar un modal "Nueva publicación" sobre `/` que replique `references/pantallas/crear-publicacion.dc.html`, permita elegir tipo, uno o varios niños o toda la sala, y agregue la publicación al feed persistida en `localStorage`.

## Scope

**In:**

- Modal `Nueva publicación` sobre `/` (`components/home/CreatePostModal.tsx`), calco de `references/pantallas/crear-publicacion.dc.html`:
  - Overlay oscuro + tarjeta centrada `max-width:580px`, fondo `#FBF4EC`, borde `#ECE0D0`, radio 24px y sombra de la referencia.
  - Header: `Cancelar` (izquierda, gris), título `Nueva publicación` (centro), `Publicar` (derecha, `#D9583C`).
  - `PARA`: chips multi-selección generados desde los niños de `kids-store` (todos, incluidos los creados) + botón `Toda la sala`.
  - `Toda la sala` es excluyente: al activarla se limpian los niños; al elegir un niño se desactiva.
  - `TIPO`: 7 chips (`Comida`, `Siesta`, `Actividad`, `Logro`, `Ánimo`, `Foto`, `Anuncio`) con los colores de la referencia; selección única con `Comida` por defecto.
  - `DESCRIPCIÓN`: textarea obligatoria.
  - `FOTOS`: miniatura + tile `Agregar` que suma placeholders visuales (sin subida real).
  - Validación inline: audiencia obligatoria (al menos un niño o `Toda la sala`) y descripción obligatoria; con errores el modal no se cierra.
- Apertura desde el botón `Nueva publicación` del sidebar (desktop y drawer mobile) y desde el composer `Compartí un momento…`.
- Estado del modal sincronizado con `?new-post=1` en `/` (abrir lo agrega, cerrar lo quita; soporta back/refresh).
- Al publicar:
  - Un niño → autor con su nombre, inicial y avatar; audiencia `familia de {nombre}`.
  - Varios niños → autor `Mateo y Sofía` (o `Mateo, Sofía y Benjamín` con 3+), avatar e inicial del primer niño; audiencia `familia de Mateo, Sofía y Benjamín`.
  - `Toda la sala` → autor `Anuncio general` con avatar de megáfono; audiencia `toda la sala`.
  - `time` = hora actual `HH:mm`, `publishedByMe: true`, `hearts: 0`, `comments: 0`.
- La publicación nueva aparece al inicio de `PUBLICADO HOY` y persiste en `localStorage` bajo `opendaycare:posts:v1`; los 3 mock quedan como base inmutable y se mergean.
- `PostType` se extiende a los 7 tipos, con etiqueta y colores por tipo; `PostCard` los renderiza.
- Nuevo módulo `app/_data/posts-store.ts` (cliente) con lectura/merge/append de publicaciones.
- Lectura de `localStorage` en cliente tras montar, sin mismatch de hidratación.

**Out of scope (para specs futuras):**

- Subida real de fotos (input file, `FileReader`, archivos persistidos).
- Editar o eliminar publicaciones existentes o nuevas.
- Reacciones y comentarios funcionales.
- Filtrado del feed por audiencia o feed de familia.
- Notificaciones o envío a las familias.
- Backend, API, autenticación o sincronización entre dispositivos.
- Pantallas `avisos`, `mi-cuenta`, `familia-*`.
- Tests automatizados (el proyecto no tiene framework configurado).

## Data model

`PostType` se amplía a 7 valores. `FeedPost` cambia `photoPlaceholder` por `photoPlaceholders` (array) para permitir varias fotos-placeholder. `Kid` y `LinkedParent` no cambian.

```ts
// app/_data/mock.ts
export type PostType =
  | 'food'
  | 'nap'
  | 'activity'
  | 'achievement'
  | 'mood'
  | 'photo'
  | 'announcement';

// Etiquetas del badge del feed (mayúsculas).
export const POST_TYPE_LABEL: Record<PostType, string> = {
  food: 'COMIDA',
  nap: 'SIESTA',
  activity: 'ACTIVIDAD',
  achievement: 'LOGRO',
  mood: 'ÁNIMO',
  photo: 'FOTO',
  announcement: 'ANUNCIO',
};

// Etiquetas de los chips del modal (capitalizadas).
export const POST_TYPE_CHIP_LABEL: Record<PostType, string> = {
  food: 'Comida',
  nap: 'Siesta',
  activity: 'Actividad',
  achievement: 'Logro',
  mood: 'Ánimo',
  photo: 'Foto',
  announcement: 'Anuncio',
};

// Badge del feed: fondo suave + texto/dot con el color del tipo.
export const POST_TYPE_BADGE: Record<PostType, { bg: string; color: string }> = {
  food: { bg: '#F4DC8E', color: '#9A7B1E' },
  nap: { bg: '#E7DCF6', color: '#7B5FC0' },
  activity: { bg: '#C7E7F1', color: '#2E89A6' },
  achievement: { bg: '#CFEBD8', color: '#3E9B6C' },
  mood: { bg: '#F9D2DE', color: '#C56486' },
  photo: { bg: '#FBD8CC', color: '#D9684A' },
  announcement: { bg: '#CCD8F4', color: '#4E72C8' },
};

// Chip del modal seleccionado: fondo sólido + texto blanco.
export const POST_TYPE_SOLID: Record<PostType, { bg: string; color: string }> = {
  food: { bg: '#9A7B1E', color: '#FFFFFF' },
  nap: { bg: '#7B5FC0', color: '#FFFFFF' },
  activity: { bg: '#2E89A6', color: '#FFFFFF' },
  achievement: { bg: '#3E9B6C', color: '#FFFFFF' },
  mood: { bg: '#C56486', color: '#FFFFFF' },
  photo: { bg: '#D9684A', color: '#FFFFFF' },
  announcement: { bg: '#4E72C8', color: '#FFFFFF' },
};

export interface FeedPost {
  id: string;
  authorName: string;
  authorInitial?: string;
  avatarBg: string;
  avatarColor: string;
  avatarIcon?: 'megaphone';
  time: string;
  publishedByMe: boolean;
  type: PostType;
  audience: string;
  text: string;
  photoPlaceholders?: { label: string }[];
  hearts: number;
  comments: number;
}
```

```ts
// app/_data/posts-store.ts (cliente)
export const POSTS_STORAGE_KEY = 'opendaycare:posts:v1';

export interface CreatePostFormValues {
  kidIds: string[];      // [] cuando wholeRoom = true
  wholeRoom: boolean;
  type: PostType;
  text: string;
  photoCount: number;    // cantidad de placeholders agregados
}

export function joinNames(names: string[]): string; // "Mateo, Sofía y Benjamín"
export function buildAudience(kids: Kid[], wholeRoom: boolean): string;
export function buildPost(values: CreatePostFormValues, kids: Kid[]): FeedPost;
export function readStoredPosts(): FeedPost[];       // [] si no hay window o JSON inválido
export function getPostsSnapshot(): FeedPost[];      // almacenados + mock
export function getServerPostsSnapshot(): FeedPost[]; // solo mock
export function subscribePosts(onChange: () => void): () => void;
export function addStoredPost(post: FeedPost): void; // unshift + persistir + evento
```

Convenciones:

- `localStorage[POSTS_STORAGE_KEY]` guarda solo las publicaciones nuevas, más recientes primero. Los 3 mock no se escriben.
- `getPostsSnapshot()` devuelve `[...readStoredPosts(), ...posts]` con caché por raw, sin mutar los mock.
- `buildPost()`:
  - `wholeRoom` → `authorName: 'Anuncio general'`, `avatarIcon: 'megaphone'`, `avatarBg: '#CCD8F4'`, `avatarColor: '#4E72C8'`, `audience: 'toda la sala'`.
  - un niño → `authorName: kid.firstName`, `authorInitial: kid.initial`, avatar del niño, `audience: 'familia de {firstName}'`.
  - varios niños → `authorName: joinNames(firstNames)`, avatar e inicial del primer niño, `audience: 'familia de {joinNames(firstNames)}'`.
  - `id: 'post-' + Date.now()`, `time` = `HH:mm` actual, `publishedByMe: true`, `hearts: 0`, `comments: 0`.
  - `photoCount > 0` → `photoPlaceholders: [{ label: 'Foto 1' }, …]`.
- `readStoredPosts()` devuelve `[]` sin `window`, sin datos o con JSON inválido; nunca lanza.
- `addStoredPost()` captura errores de `localStorage` y dispara `POSTS_CHANGED_EVENT`.
- El modal obtiene los niños con `getKidsSnapshot()`/`subscribeKids` de `kids-store`.
- `getServerPostsSnapshot()` devuelve la constante `posts`, estable para `useSyncExternalStore`.
- El post mock `actividad-mateo` pasa de `photoPlaceholder` a `photoPlaceholders: [{ label: 'Foto · pintando con témperas' }]`.

## Implementation plan

1. **Modelo y tipos.** En `app/_data/mock.ts` extender `PostType` a los 7 valores, agregar `POST_TYPE_LABEL`, `POST_TYPE_CHIP_LABEL`, `POST_TYPE_BADGE` y `POST_TYPE_SOLID`, y reemplazar `photoPlaceholder` por `photoPlaceholders` (migrando el post `actividad-mateo`). En `components/home/PostCard.tsx` usar `POST_TYPE_BADGE` y mapear `photoPlaceholders`. _Prueba: el feed sigue mostrando los 3 posts con los mismos badges y la foto placeholder._

2. **Store de publicaciones.** Crear `app/_data/posts-store.ts` con `POSTS_STORAGE_KEY`, `CreatePostFormValues`, `joinNames`, `buildAudience`, `buildPost`, `readStoredPosts`, `getPostsSnapshot`, `getServerPostsSnapshot`, `subscribePosts`, `addStoredPost`, caché por raw y `POSTS_CHANGED_EVENT`. _Prueba: sin datos en la clave, `getPostsSnapshot()` devuelve exactamente `posts`._

3. **Lista del feed en cliente.** Crear `components/home/FeedList.tsx` (`'use client'`) con `useSyncExternalStore(subscribePosts, getPostsSnapshot, getServerPostsSnapshot)` y el mapeo de `PostCard`. `app/page.tsx` usa `FeedList` en lugar del mapeo directo. _Prueba: el feed renderiza igual; un post guardado a mano en `localStorage` aparece al recargar._

4. **Modal presentacional.** Crear `components/home/CreatePostModal.tsx` (`'use client'`) con props `{ kids, onClose, onSubmit }`: overlay, tarjeta `max-width:580px`, header `Cancelar / Nueva publicación / Publicar`, chips `PARA` (niños + `Toda la sala`), chips `TIPO` (7), textarea de descripción y bloque `FOTOS` con placeholders + `Agregar`. Validación inline de audiencia y descripción; si hay errores no llama a `onSubmit`. _Prueba: compila y los estilos coinciden con `crear-publicacion.dc.html`._

5. **Abrir desde sidebar y composer.** Convertir el botón `Nueva publicación` de `SidebarContent` y el composer `Compartí un momento…` en `Link` a `/?new-post=1`. _Prueba: desde `/` y desde `/kids`, el click navega a `/` con el parámetro._

6. **Controller del modal y publicación.** Crear `components/home/CreatePostController.tsx` (`'use client'`) que use `useSearchParams`/`useRouter` y `useSyncExternalStore` de niños; montarlo en `app/page.tsx` dentro de `<Suspense fallback={null}>`. Si `new-post=1`, renderiza el modal; `Cancelar` quita el parámetro; `Publicar` ejecuta `addStoredPost(buildPost(values, kids))` y cierra. _Prueba: abrir/cerrar con click, back y refresh; publicar agrega el post arriba y persiste al recargar._

7. **Verificación final.** Comparar el modal contra `references/pantallas/crear-publicacion.dc.html`, correr `npm run lint` y `npx tsc --noEmit`. _Prueba: sin errores._

## Acceptance criteria

- [ ] Click en `Nueva publicación` del sidebar abre el modal y agrega `?new-post=1` a `/`.
- [ ] Click en el composer `Compartí un momento…` abre el modal y agrega `?new-post=1`.
- [ ] Cargar `/?new-post=1` directamente abre el modal.
- [ ] `Cancelar` cierra el modal y quita `?new-post=1` de la URL.
- [ ] Back del navegador cierra el modal; refresh con el parámetro lo mantiene abierto.
- [ ] El modal replica la referencia: overlay oscuro, tarjeta `max-width:580px`, fondo `#FBF4EC`, borde `#ECE0D0`, radio 24px y sombra.
- [ ] El header muestra `Cancelar`, el título `Nueva publicación` y `Publicar` con los estilos de la referencia.
- [ ] `PARA` lista todos los niños del store (mock y creados) como chips con inicial, nombre y avatar.
- [ ] Los chips de niños permiten seleccionar varios a la vez.
- [ ] `Toda la sala` es excluyente: al activarla se limpian los niños y al elegir un niño se desactiva.
- [ ] `TIPO` muestra los 7 chips (`Comida`, `Siesta`, `Actividad`, `Logro`, `Ánimo`, `Foto`, `Anuncio`) con los colores de la referencia.
- [ ] `Comida` aparece seleccionado por defecto y elegir otro tipo desmarca el anterior.
- [ ] `DESCRIPCIÓN` muestra el textarea con el placeholder `Contá cómo le fue hoy…`.
- [ ] `FOTOS` muestra la miniatura y el tile `Agregar`; cada click en `Agregar` suma un placeholder.
- [ ] `Publicar` sin audiencia muestra un error inline y no cierra el modal.
- [ ] `Publicar` sin descripción muestra un error inline y no cierra el modal.
- [ ] Publicar con un niño crea un post con el nombre, inicial y avatar de ese niño, y audiencia `familia de {nombre}`.
- [ ] Publicar con varios niños crea un post con autor `Mateo, Sofía y Benjamín` y el avatar del primer niño.
- [ ] Publicar con `Toda la sala` crea un post con autor `Anuncio general`, avatar de megáfono y audiencia `toda la sala`.
- [ ] El post nuevo aparece primero en `PUBLICADO HOY`, arriba de los 3 mock.
- [ ] El post nuevo muestra el badge con la etiqueta del tipo elegido (`COMIDA`, `SIESTA`, etc.).
- [ ] El post nuevo muestra `Para: …`, la descripción, la hora actual `HH:mm` y `publicado por vos`.
- [ ] El post nuevo muestra `0` corazones y `0` comentarios.
- [ ] Si se agregaron placeholders de foto, el post los muestra.
- [ ] Al recargar `/`, el post nuevo sigue visible.
- [ ] La clave `opendaycare:posts:v1` contiene solo las publicaciones nuevas y los 3 mock siguen intactos.
- [ ] Los 3 posts mock siguen mostrando `LOGRO`, `ACTIVIDAD` y `ANUNCIO` con sus estilos.
- [ ] Un niño creado desde `Agregar niño` aparece en `PARA`, se puede elegir y publicar con él.
- [ ] No hay advertencias de hidratación ni errores en la consola.
- [ ] `npm run lint` pasa sin errores.
- [ ] `npx tsc --noEmit` pasa sin errores.

## Decisions

- **Sí:** Modal sobre `/` sincronizado con `?new-post=1`. Reutiliza el feed y sigue el patrón de los specs 04 y 05, con soporte de back/refresh.
- **Sí:** Publicación funcional persistida en `localStorage`. El pedido es publicar, no solo calcar la pantalla.
- **Sí:** Extender `PostType` a los 7 tipos de la referencia, con etiqueta, badge y variante sólida en `mock.ts`. Evita mapeos artificiales entre tipos.
- **Sí:** Audiencia con multi-selección de niños y `Toda la sala` excluyente. Permite publicar sobre varios niños sin mezclar alcances.
- **Sí:** Autor derivado de la audiencia: un niño, varios niños (`Mateo, Sofía y Benjamín`) o `Anuncio general`. Mantiene el patrón del mock, donde el autor es el niño y el post dice `publicado por vos`.
- **Sí:** `joinNames` con `,` y ` y ` para autor y audiencia. Texto natural en español.
- **Sí:** Clave `opendaycare:posts:v1` con solo las publicaciones nuevas; los 3 mock quedan como base inmutable.
- **Sí:** `photoPlaceholders` (array) reemplaza `photoPlaceholder`. La referencia muestra varias fotos y el modal permite agregar más de una.
- **Sí:** Fotos solo como placeholders visuales. No hay backend ni almacenamiento de archivos y evita llenar `localStorage`.
- **Sí:** `FeedList` cliente con `useSyncExternalStore` y `getServerPostsSnapshot` = mock. Evita mismatch de hidratación y permite actualización al publicar.
- **Sí:** Abrir con `Link` a `/?new-post=1` desde sidebar y composer. Evita levantar estado global y funciona desde cualquier página.
- **Sí:** Config de badges centralizada en `mock.ts` para los 7 tipos. `PostCard` deja de tener el mapa local.
- **Sí:** Chip de tipo seleccionado = variante sólida; no seleccionado = variante suave. La referencia no marca la selección de forma explícita, así que se define una regla clara.
- **No:** Subida real de fotos (`FileReader`, archivos persistidos). Sin backend y con riesgo de llenar `localStorage`.
- **No:** Editar o eliminar publicaciones. No fue pedido.
- **No:** Reacciones y comentarios funcionales. Siguen siendo contadores estáticos.
- **No:** Filtrado del feed por audiencia o feed de familia. Va en otra spec.
- **No:** Backend, API o autenticación. Coherente con los specs 01–05.
- **No:** Tests automatizados. El proyecto no tiene framework configurado.

## Risks

| Riesgo                                                              | Mitigación                                                                                                       |
| ------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------- |
| `localStorage` deshabilitado o JSON corrupto                        | `readStoredPosts()` devuelve `[]` y `addStoredPost()` captura errores; el feed sigue con los 3 mock.             |
| Mismatch de hidratación por leer posts en render                    | `FeedList` usa `getServerPostsSnapshot()` (mock) y resuelve lo almacenado tras hidratar.                         |
| `useSearchParams` sin `<Suspense>` rompe el build                   | El controller del modal se envuelve en `<Suspense fallback={null}>` en `app/page.tsx`.                            |
| El `Link` a `/?new-post=1` desde `/` no re-renderiza el modal       | Next actualiza `searchParams` y el controller se re-renderiza; se verifica con click, back y refresh.            |
| `Date.now()` como `id` colisiona con dos publicaciones en el mismo ms | `buildPost` agrega un sufijo corto aleatorio al `id`; el `id` no se usa para nada crítico.                       |
| Autor con varios niños rompe el layout del header                   | El nombre se trunca con ellipsis o hace wrap; se verifica con los 8 niños seleccionados.                         |
| `photoPlaceholders` cambia la forma de `FeedPost` y rompe `PostCard` | El mock y `PostCard` se migran en el mismo paso del plan.                                                        |
| Un niño creado después de abrir el modal no aparece en `PARA`       | Los chips se suscriben a `subscribeKids`; se actualizan al agregar un niño.                                       |
| Publicar dos veces seguidas duplica el post                          | El modal se cierra al publicar; el botón `Publicar` no reenvía mientras el modal está cerrado.                   |

## What is **not** in this spec

- Subida real de fotos (`FileReader`, archivos persistidos).
- Editar o eliminar publicaciones existentes o nuevas.
- Reacciones y comentarios funcionales.
- Filtrado del feed por audiencia o feed de familia.
- Notificaciones o envío a las familias.
- Backend, API, autenticación o sincronización entre dispositivos.
- Pantallas `avisos`, `mi-cuenta`, `familia-*`.
- Tests automatizados.

Cada uno de esos, si llega, va en su propia spec.
