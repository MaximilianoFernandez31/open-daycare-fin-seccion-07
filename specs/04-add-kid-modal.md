# SPEC 04 — Modal para agregar un niño (calco de agregar-nino.dc.html)

> **Estado:** Implementado
> **Depende de:** Spec 01 (tokens, fuentes, iconos), Spec 02 (lista `/kids`, modelo `Kid`, `KidCard`, perfil `/kids/[id]`)
> **Fecha:** 2026-12-04
> **Objetivo:** Implementar un modal "Agregar niño" sobre `/kids` que cree un niño real en `localStorage` y lo muestre en la lista y en su perfil.

## Scope

**In:**

- Botón `Agregar niño` en `/kids` deja de ser `href="#"` y abre un modal.
- Modal en `components/kids/AddKidModal.tsx` (`'use client'`), calco de `agregar-nino.dc.html`:
  - Overlay oscuro semitransparente + tarjeta centrada `max-width:520px` sobre fondo `#FBF4EC`.
  - Header: `Cancelar` (izquierda, gris), título `Agregar niño` (centro), `Guardar` (derecha, acento `#D9583C`).
  - Campos: `NOMBRE COMPLETO` (input), `FECHA DE NACIMIENTO` (input `dd/mm/aaaa`), `SALA` (`<select>` con opción `Soles`), `ALERGIAS (ETIQUETAS)` (input), `NOTAS MÉDICAS` (textarea).
  - Fuentes Fredoka/Nunito, bordes `#EADFD0`, radios y placeholders del template.
- Estado del modal en `app/kids/page.tsx` con `useState`; sincronizado con `?add=1` para back/refresh.
- Validación inline: nombre obligatorio, fecha obligatoria y válida; error visible sin cerrar el modal.
- Al guardar: parseo de alergias por palabra clave a `AllergyType`, cálculo de `age` y formateo de `birthDate`, generación de `id` y `initial`, colores de avatar desde paleta.
- Persistencia en `localStorage` bajo `opendaycare:kids:v1`; los 8 mock quedan como base inmutable y se mergean con los creados.
- Nuevo módulo `app/_data/kids-store.ts` (cliente) con lectura/merge/append de niños.
- `/kids` y el cuerpo de `/kids/[id]` leen de `kids-store` (merge base + `localStorage`).
- Tras guardar, redirigir a `/kids/[id]` del niño nuevo.
- `Cancelar` y `Guardar` cierran el modal; `Cancelar` vuelve a `/kids` sin guardar.
- Manejo de hidratación: leer `localStorage` en `useEffect` tras montar, sin mismatch SSR.

**Out of scope (para specs futuras):**

- Editar un niño existente (el botón `Editar` del perfil sigue placeholder).
- Vincular padres desde el alta (el niño nuevo se crea sin `linkedParents`).
- Backend, base de datos, API o sincronización entre dispositivos.
- Autenticación, roles o permisos.
- Salas múltiples: solo existe `Soles`.
- Validación de duplicados por nombre.
- Subida de foto de perfil.
- Tests automatizados (el proyecto no tiene framework configurado).

## Data model

No se cambia el tipo `Kid` de `app/_data/kids.ts`. Los niños creados usan el mismo shape y se persisten aparte.

```ts
// app/_data/kids-store.ts (cliente)
export const KIDS_STORAGE_KEY = 'opendaycare:kids:v1';

export function readStoredKids(): Kid[];            // [] si no hay window o JSON inválido
export function getAllKids(): Kid[];                // base `kids` + almacenados, base primero
export function findKidById(id: string): Kid | undefined; // busca en base + almacenados
export function addStoredKid(kid: Kid): void;       // append al array persistido
```

```ts
// Borrador del formulario
export interface AddKidFormValues {
  fullName: string;
  birthDate: string;    // "dd/mm/aaaa"
  room: string;         // "Soles"
  allergiesText: string; // "Maní, Lactosa"
  medicalNotes: string;
}

export function parseBirthDate(input: string): { display: string; age: number } | null;
export function parseAllergies(text: string): AllergyType[];
export function buildKid(values: AddKidFormValues, existingIds: string[]): Kid;
```

Convenciones:

- Persistencia: `localStorage[KIDS_STORAGE_KEY]` guarda un `Kid[]` solo con los creados; los 8 mock no se duplican.
- `birthDate` se guarda como texto de display `"dd mmm aaaa"` (ej. `15 mar 2022`), igual que el mock; `age` se calcula al crear.
- `enrollmentDate` se genera al crear con mes abreviado + año actual (ej. `dic 2026`).
- `parseAllergies` mapea palabras clave: `maní`→`peanut`, `lactosa`→`lactose`, `gluten`→`gluten`; texto desconocido se ignora. Sin coincidencias → `[]`.
- `buildKid` deriva `firstName`/`lastName`, `initial`, `id` (slug del nombre) y colores de avatar desde una paleta fija; si el `id` choca, agrega sufijo `-2`, `-3`, etc.
- `linkedParents: []` en todo niño nuevo, por lo que la tarjeta muestra el badge `VINCULAR`.
- El parámetro `?add=1` controla el modal: al abrir se agrega, al cerrar se quita.
- Lectura de `localStorage` siempre en `useEffect` (nunca en render) para evitar mismatch de hidratación.

## Implementation plan

1. **Store de niños.** Crear `app/_data/kids-store.ts` con `KIDS_STORAGE_KEY`, `readStoredKids`, `getAllKids`, `findKidById`, `addStoredKid` y los helpers `parseBirthDate`, `parseAllergies`, `buildKid` + paleta de avatares. _Prueba: importar sin romper; `readStoredKids()` devuelve `[]` sin datos._

2. **Lista `/kids` con datos mergeados.** En `app/kids/page.tsx`, arrancar con los 8 mock y, en `useEffect`, leer `getAllKids()` y setear estado para incluir los creados (sin mismatch SSR). _Prueba: `/kids` sigue mostrando 8 niños y aparece uno nuevo si ya está en `localStorage`._

3. **Perfil cliente.** Extraer el cuerpo de `app/kids/[id]/page.tsx` a `components/kids/KidProfile.tsx` (`'use client'`). La page server resuelve el mock con `getKidById` y lo pasa como `initialKid`; el cliente, tras montar, busca también en el store para cubrir niños nuevos. _Prueba: los 8 perfiles mock siguen renderizando; un id inexistente muestra el fallback._

4. **Modal `AddKidModal`.** Crear `components/kids/AddKidModal.tsx` con overlay, tarjeta `520px`, header `Cancelar / Agregar niño / Guardar`, los cinco campos controlados, `<select>` de sala y validación inline (nombre y fecha). _Prueba: montarlo visible muestra el calco del template._

5. **Conectar botón y URL.** En `/kids`, el botón `Agregar niño` abre el modal; sincronizar con `?add=1` vía `useSearchParams` dentro de `<Suspense>`. `Cancelar` cierra, limpia el parámetro y va a `/kids`. _Prueba: abrir/cerrar con click y con back/refresh._

6. **Guardar.** Al validar, `buildKid(...)`, `addStoredKid(...)`, cerrar el modal y `router.push('/kids/<id>')`. _Prueba: el niño nuevo aparece en `/kids` y en su perfil, y persiste al recargar._

7. **Verificación final.** Comparar el modal contra `references/pantallas/agregar-nino.dc.html`, correr `npm run lint` y `npx tsc --noEmit`. _Prueba: sin errores._

## Acceptance criteria

- [x] Click en `Agregar niño` en `/kids` abre el modal con overlay y tarjeta centrada de `max-width:520px`.
- [x] El modal muestra nombre, fecha de nacimiento, sala (`<select>` con `Soles`), alergias y notas médicas.
- [x] El header muestra `Cancelar`, el título `Agregar niño` y `Guardar` con los estilos del template.
- [x] `Cancelar` cierra el modal y deja la lista sin cambios.
- [x] Abrir el modal agrega `?add=1` a la URL; cerrarlo lo quita.
- [x] Cargar `/kids?add=1` abre el modal.
- [x] `Guardar` con nombre vacío muestra error inline y no cierra el modal.
- [x] `Guardar` con fecha vacía o inválida muestra error inline y no cierra el modal.
- [x] `Guardar` con datos válidos crea el niño y redirige a `/kids/[id]`.
- [x] El niño nuevo aparece en `/kids`.
- [x] El niño nuevo persiste en `/kids` tras recargar la página.
- [x] El perfil del niño nuevo muestra nombre, edad, sala, fecha de nacimiento e ingreso.
- [x] `15/03/2022` produce `15 mar 2022` y la edad correcta.
- [x] Alergias `Maní, Lactosa` producen `peanut` y `lactose`, y la tarjeta muestra el badge `MANÍ`.
- [x] Un niño nuevo sin padres muestra el badge `VINCULAR` en la lista.
- [x] Dos niños con el mismo nombre reciben `id` distintos y ambos aparecen.
- [x] Los 8 niños mock y sus perfiles siguen renderizando sin cambios.
- [x] No hay advertencias de hidratación ni errores en la consola.
- [x] `npm run lint` pasa sin errores.
- [x] `npx tsc --noEmit` pasa sin errores.

## Decisions

- **Sí:** Modal sobre `/kids` en vez de ruta dedicada. Pedido del usuario y evita cambiar la navegación de la lista.
- **Sí:** Sincronizar con `?add=1`. Permite back/refresh y links directos al modal.
- **Sí:** Persistencia en `localStorage` con los mock como base inmutable + niños creados aparte. Evita duplicar los 8 mock y facilita migrar a backend después.
- **Sí:** Clave versionada `opendaycare:kids:v1`. Permite migrar el formato sin romper datos viejos.
- **Sí:** Perfil `/kids/[id]` pasa a componente cliente que mergea base + `localStorage`. Es la única forma de que el niño nuevo tenga perfil tras redirigir.
- **Sí:** El server page pasa el mock como `initialKid` para evitar parpadeo en los 8 existentes; los nuevos muestran un estado breve hasta montar.
- **Sí:** Alergias por palabra clave al enum existente. Reutiliza badges y colores sin ampliar el modelo.
- **Sí:** Sala como `<select>` con única opción `Soles`. Deja la UI lista para más salas sin inventar datos.
- **Sí:** `birthDate` se guarda como texto de display y `age` se calcula al crear. Coherente con el mock existente.
- **Sí:** `enrollmentDate` = mes/año actual al crear. El niño nuevo se registra hoy.
- **Sí:** Colores de avatar desde paleta fija, deterministas por `id`. Evita valores aleatorios y mantiene consistencia visual.
- **Sí:** Colisión de `id` resuelta con sufijo numérico. Dos niños con el mismo nombre deben coexistir.
- **Sí:** Tras guardar, redirigir al perfil del niño nuevo. Pedido del usuario.
- **No:** Editar niño existente. El botón `Editar` sigue placeholder; va en otra spec.
- **No:** Vincular padres en el alta. `linkedParents: []` y se vincula después.
- **No:** Validación de duplicados por nombre. Solo se evita colisión de `id`.
- **No:** Backend, API o auth. Coherente con specs 01–03.
- **No:** Tests automatizados. El proyecto no tiene framework configurado.

## Risks

| Riesgo                                                              | Mitigación                                                                                   |
| ------------------------------------------------------------------- | -------------------------------------------------------------------------------------------- |
| `localStorage` deshabilitado o JSON corrupto                        | `readStoredKids` captura errores y devuelve `[]`; la app sigue con los 8 mock.               |
| Mismatch de hidratación al leer `localStorage` en render            | Leer siempre en `useEffect`; el render inicial usa solo la base.                             |
| El perfil de un niño nuevo no existe en SSR                         | Pasar `initialKid` desde el server y resolver los nuevos en cliente tras montar.             |
| `useSearchParams` sin `<Suspense>` rompe el build                   | Envolver el componente que lo usa en `<Suspense>` en `/kids`.                                |
| Fechas inválidas o fuera de rango                                   | Validar `dd/mm/aaaa` con `parseBirthDate`; rechazar fecha futura o año absurdo.              |
| Colisión de `id` por nombres repetidos                              | `buildKid` agrega sufijo numérico usando `existingIds`.                                      |
| `age` queda desactualizado con el tiempo                            | Se calcula al crear, igual que el mock; recalcular queda para una spec futura.               |
| Alergias escritas distinto a las palabras clave                     | Mapeo case-insensitive y sin tildes; lo no reconocido se ignora y queda documentado.         |

## What is **not** in this spec

- Editar un niño existente.
- Vincular padres desde el alta.
- Backend, base de datos, API o sincronización.
- Autenticación, roles o permisos.
- Salas múltiples.
- Validación de duplicados por nombre.
- Subida de foto de perfil.
- Tests automatizados.

Cada uno de esos, si llega, va en su propia spec.
