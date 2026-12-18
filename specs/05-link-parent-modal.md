# SPEC 05 — Modal "Vincular padre" en el perfil del niño (calco de vincular-padre.dc.html)

> **Estado:** Implementado
> **Depende de:** Spec 02 (perfil `/kids/[id]` y modelo `LinkedParent`), Spec 04 (patrón de modal con parámetro en URL y `kids-store`)
> **Fecha:** 2026-12-17
> **Objetivo:** Implementar un modal "Vincular padre" sobre `/kids/[id]` que replique `references/pantallas/vincular-padre.dc.html` y persista al padre invitado como `PENDIENTE` para verlo en el perfil.

## Scope

**In:**

- Modal `Vincular padre` sobre `/kids/[id]` (`components/kids/LinkParentModal.tsx`), calco de `references/pantallas/vincular-padre.dc.html`:
  - Overlay oscuro + tarjeta centrada `max-width:480px`, fondo `#FBF4EC`, borde `#ECE0D0`, radio 24px y sombra de la referencia.
  - Header con título `Vincular padre`, subtítulo `a {kid.fullName}` y botón X para cerrar.
  - Banner informativo azul con el nombre del niño (`Solo verá el feed de {kid.firstName}.`).
  - Campos controlados: `NOMBRE DEL PADRE/MADRE` y `EMAIL`.
  - Selector de `PARENTESCO` con `Mamá` (seleccionado por defecto), `Papá` y `Tutor/a`.
  - Caja `CÓDIGO DE INVITACIÓN` con código de 5 caracteres determinístico por niño y texto `Vence en 7 días`.
  - Botón `Enviar invitación` con el gradiente de la referencia.
  - Validación inline: nombre obligatorio; email obligatorio con formato `usuario@dominio.ext`; con errores el modal no se cierra.
- Apertura desde `Vincular otro padre` en el perfil `/kids/[id]`.
- Apertura desde el badge `VINCULAR` de las tarjetas en `/kids`: navega a `/kids/[id]?link-parent=1` y el modal se muestra al cargar el perfil.
- Estado del modal sincronizado con el parámetro `?link-parent=1` (abrir lo agrega, cerrar lo quita; funciona back/refresh).
- Al enviar: crea un `LinkedParent` con estado `pending`, rol según el parentesco elegido, inicial y colores de avatar de la paleta existente, y lo persiste en `localStorage`.
- El padre vinculado aparece en `PADRES VINCULADOS` del perfil con subtítulo `{rol} · invitación enviada` y badge `PENDIENTE`.
- Persistencia de padres agregados en clave aparte `opendaycare:linked-parents:v1`, mergeada al leer niños, para no mutar los 8 mock ni el formato de `opendaycare:kids:v1`.
- Funciona para niños mock y para niños creados desde el modal de agregar niño.
- Iconos nuevos reutilizables en `components/shared/icons.tsx` (`SendIcon`, `InfoIcon`).

**Out of scope (para specs futuras):**

- Envío real de correo, backend, API o autenticación.
- Persistir el email o el código de invitación; el email solo se valida y el código se deriva del `id` del niño.
- Activar la cuenta del padre o pantalla `activar-cuenta` para invitados.
- Editar, revocar o eliminar padres vinculados.
- Límite de padres por niño o validación de duplicados.
- Editar o eliminar niños existentes.
- Ruta dedicada para el modal; vive sobre `/kids/[id]`.
- Cambiar el tipo `LinkedParent` (sin campo `email`).
- Tests automatizados (el proyecto no tiene framework configurado).

## Data model

No se modifican los tipos `Kid` ni `LinkedParent` de `app/_data/kids.ts`. Todo lo nuevo vive en `app/_data/kids-store.ts`.

```ts
// app/_data/kids-store.ts (cliente)

export const LINKED_PARENTS_STORAGE_KEY = 'opendaycare:linked-parents:v1';

export type ParentRelation = 'Mamá' | 'Papá' | 'Tutor/a';

export interface LinkParentFormValues {
  name: string;      // "Diego Fernández"
  email: string;     // "correo@ejemplo.com"
  relation: ParentRelation;
}

// Forma del valor en localStorage[LINKED_PARENTS_STORAGE_KEY]:
// Record<kidId, LinkedParent[]> con solo los padres agregados (overlay).
type LinkedParentsOverlay = Record<string, LinkedParent[]>;

export function buildInviteCode(seed: string): string;          // 5 caracteres, determinístico
export function createInvitedParent(values: LinkParentFormValues): LinkedParent;
export function addLinkedParent(kidId: string, parent: LinkedParent): void;
```

Convenciones:

- `localStorage[LINKED_PARENTS_STORAGE_KEY]` guarda solo los padres agregados por niño, como overlay. No se escriben los 8 mock ni se toca `opendaycare:kids:v1`.
- `getKidsSnapshot()` mergea base + niños creados + overlay de padres: `linkedParents = [...kid.linkedParents, ...(overlay[kid.id] ?? [])]`, sin mutar los objetos originales.
- La caché de `getKidsSnapshot()` considera tanto el raw de `opendaycare:kids:v1` como el de `opendaycare:linked-parents:v1`; si cambia cualquiera, recalcula.
- `readStoredParents()` devuelve `{}` sin `window`, sin datos o con JSON inválido; nunca lanza.
- `createInvitedParent()`:
  - `name`: `trim` + espacios repetidos colapsados.
  - `initial`: primer carácter en mayúscula.
  - `role`: el parentesco elegido (`Mamá` | `Papá` | `Tutor/a`).
  - `status`: `'pending'`.
  - `avatarBg` / `avatarColor`: desde `AVATAR_PALETTE`, elegidos de forma determinística por hash del nombre.
- `email` se valida en el modal y no se persiste.
- `buildInviteCode(kid.id)` es puro y determinístico: el mismo niño muestra siempre el mismo código de 5 caracteres (alfabeto sin caracteres ambiguos como `0/O` e `1/I`), por lo que es seguro en SSR y no produce mismatch de hidratación.
- `addLinkedParent()` agrega el padre al final del array del niño en el overlay, persiste el JSON y dispara `KIDS_CHANGED_EVENT` para que el perfil se actualice vía `useSyncExternalStore`.
- No hay lógica de expiración: `Vence en 7 días` es texto informativo del template.
- `getServerKidsSnapshot()` no cambia: devuelve la base mock y el cliente resuelve el overlay tras hidratar.

## Implementation plan

1. **Iconos.** Agregar `SendIcon` e `InfoIcon` en `components/shared/icons.tsx` con el estilo `base` existente. _Prueba: importan sin errores y las páginas actuales siguen renderizando._

2. **Store de padres invitados.** En `app/_data/kids-store.ts` agregar `LINKED_PARENTS_STORAGE_KEY`, `ParentRelation`, `LinkParentFormValues`, `readStoredParents()`, `buildInviteCode()`, `createInvitedParent()`, `addLinkedParent()` y el merge del overlay en `getKidsSnapshot()` (incluyendo el raw de padres en la caché). _Prueba: sin datos en la clave, `/kids` y `/kids/mateo-fernandez` muestran exactamente los mismos padres que antes._

3. **Modal presentacional.** Crear `components/kids/LinkParentModal.tsx` (`'use client'`) con props `{ kid, onClose, onInvite }`: overlay, tarjeta `max-width:480px`, header con X, banner informativo, inputs de nombre y email, selector de parentesco, caja con `buildInviteCode(kid.id)` y botón `Enviar invitación`. Validación inline de nombre y email; si hay errores no llama a `onInvite`. _Prueba: el componente compila; los estilos coinciden con `vincular-padre.dc.html`._

4. **Conectar el modal al perfil.** En `components/kids/KidProfile.tsx` reemplazar el link `Vincular otro padre` por un control que navega a `?link-parent=1`. Agregar un controller con `useSearchParams`/`useRouter` dentro de `<Suspense fallback={null}>`: si `link-parent=1`, renderiza `LinkParentModal`; al cerrar quita el parámetro; al invitar ejecuta `addLinkedParent(kid.id, createInvitedParent(values))` y cierra. _Prueba: abrir/cerrar con click, back y refresh; invitar a Mateo agrega `Diego Fernández` (o el nombre ingresado) con badge `PENDIENTE`, y persiste al recargar._

5. **Badge `VINCULAR` en `/kids`.** Reestructurar `components/kids/KidCard.tsx` para evitar interactivos anidados: la tarjeta usa un link extendido para navegar a `/kids/[id]` y, cuando no hay padres, el badge `VINCULAR` es un link separado por encima (`relative z-10`) a `/kids/[id]?link-parent=1`. _Prueba: click en el badge abre el perfil con el modal visible; click en el resto de la tarjeta navega al perfil sin modal._

## Acceptance criteria

- [x] `Vincular otro padre` en `/kids/mateo-fernandez` abre el modal y agrega `?link-parent=1` a la URL.
- [x] Cerrar el modal con el botón X quita `?link-parent=1` de la URL y vuelve al perfil sin cambios.
- [x] Cargar `/kids/mateo-fernandez?link-parent=1` directamente abre el modal.
- [x] Back del navegador cierra el modal y refresh con el parámetro lo mantiene abierto.
- [x] El modal muestra el título `Vincular padre` y el subtítulo `a Mateo Fernández`.
- [x] El modal replica la referencia: overlay oscuro, tarjeta `max-width:480px`, fondo `#FBF4EC`, borde `#ECE0D0`, radio 24px y sombra.
- [x] El modal muestra el banner azul con el texto dinámico del niño (`Solo verá el feed de Mateo.`).
- [x] El modal muestra los campos `NOMBRE DEL PADRE/MADRE` y `EMAIL` con sus placeholders de la referencia.
- [x] El selector de parentesco muestra `Mamá` seleccionado por defecto, y `Mamá`, `Papá` y `Tutor/a` son clicables con los estilos activo/inactivo de la referencia.
- [x] La caja `CÓDIGO DE INVITACIÓN` muestra un código de 5 caracteres y el texto `Vence en 7 días`.
- [x] El código de invitación es el mismo para el mismo niño al cerrar y reabrir el modal.
- [x] El botón `Enviar invitación` tiene el gradiente, ícono y sombra de la referencia.
- [x] Enviar con nombre vacío muestra un error inline y no cierra el modal.
- [x] Enviar con email vacío o con formato inválido (`correo`, `a@b`) muestra un error inline y no cierra el modal.
- [x] Enviar con nombre y email válidos cierra el modal y el perfil muestra al padre nuevo con badge `PENDIENTE` y subtítulo `{rol} · invitación enviada`.
- [x] El rol del padre agregado coincide con el parentesco elegido (`Mamá`, `Papá` o `Tutor/a`).
- [x] El padre agregado aparece con inicial mayúscula y avatar de la paleta existente.
- [x] Al recargar el perfil, el padre agregado sigue visible.
- [x] El email ingresado no se guarda en `localStorage`.
- [x] La clave `opendaycare:linked-parents:v1` contiene solo los padres agregados por `kidId`, y los 8 niños mock siguen intactos.
- [x] Vincular un padre a un niño creado desde `Agregar niño` funciona y persiste igual.
- [x] Click en el badge `VINCULAR` de una tarjeta sin padres en `/kids` (ej. Valentina Soto) navega a `/kids/[id]?link-parent=1` con el modal abierto.
- [x] Click en el resto de la tarjeta en `/kids` navega al perfil sin modal.
- [x] Los links `Volver a Niños` y `Resumen del día` no se rompen con la reestructuración de la tarjeta.
- [x] No hay advertencias de hidratación ni errores en la consola al usar el modal.
- [x] `npm run lint` pasa sin errores.
- [x] `npx tsc --noEmit` pasa sin errores.

## Decisions

- **Sí:** Modal sobre `/kids/[id]` sincronizado con `?link-parent=1`. Reutiliza el perfil y sigue el patrón de `?add=1` del Spec 04, con soporte de back/refresh.
- **Sí:** Vinculación funcional: el padre se guarda como `PENDIENTE` y se ve en el perfil. El pedido era poder vincular, no solo calcar la pantalla.
- **Sí:** Overlay en `localStorage[opendaycare:linked-parents:v1]` con `Record<kidId, LinkedParent[]>`. Los 8 mock quedan inmutables, funciona para niños creados y separa los datos.
- **Sí:** Clave versionada `:v1`. Permite migrar el formato sin romper datos existentes.
- **Sí:** Código de invitación determinístico por `id` del niño. Es estable al reabrir, SSR-safe y evita mismatch de hidratación.
- **Sí:** Email validado pero no persistido. No se amplía `LinkedParent` y no hay backend de correo.
- **Sí:** Estado inicial `pending` y rol según el parentesco elegido. Reutiliza los badges y textos existentes (`PENDIENTE`, `invitación enviada`).
- **Sí:** Avatar con la paleta existente elegido por hash del nombre. Es determinístico y visualmente coherente.
- **Sí:** Badge `VINCULAR` de `/kids` como link separado encima de la tarjeta, apuntando a `/kids/[id]?link-parent=1`. Evita interactivos anidados dentro del link de la tarjeta y mantiene el modal en un solo lugar.
- **Sí:** El modal se renderiza sobre el perfil sin sidebar propia. Es una capa de la pantalla `/kids/[id]`, no una ruta nueva.
- **No:** Ruta dedicada `/kids/[id]/vincular-padre`. El flujo es modal y el parámetro de URL ya cubre back/refresh.
- **No:** Código aleatorio en cada apertura o fijo `7K4P9`. El aleatorio rompe hidratación y el fijo no se relaciona con el niño.
- **No:** Mutar `linkedParents` de los mock o de `opendaycare:kids:v1`. El overlay evita duplicar datos base.
- **No:** Envío real de correo, backend o autenticación. Coherente con los specs 01–04.
- **No:** Lógica de expiración de 7 días. El texto del template es solo informativo.
- **No:** Validar duplicados o limitar cantidad de padres. No fue pedido y no está en el template.
- **No:** Tests automatizados. El proyecto no tiene framework configurado.

## Risks

| Riesgo                                                            | Mitigación                                                                                                       |
| ----------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------- |
| `localStorage` deshabilitado o JSON corrupto                      | `readStoredParents()` devuelve `{}` y `addLinkedParent()` captura errores; la app sigue funcionando sin persistir. |
| Mismatch de hidratación por leer el overlay en render             | `getServerKidsSnapshot()` devuelve solo la base y el overlay se resuelve en cliente; el código es determinístico. |
| `useSearchParams` sin `<Suspense>` rompe el build                 | El controller que usa `useSearchParams` se envuelve en `<Suspense fallback={null}>` dentro del perfil.           |
| Links anidados inválidos al hacer clickeable el badge `VINCULAR`  | La tarjeta usa un link extendido y el badge es un link separado con `relative z-10`; se verifica que ambos clicks funcionen. |
| Caché de `getKidsSnapshot()` desactualizada tras agregar un padre | La caché compara el raw de `kids` y de `linked-parents`, y `addLinkedParent()` dispara `KIDS_CHANGED_EVENT`.      |
| Dos niños pueden generar el mismo código de 5 caracteres          | El código es informativo/visual y no se usa para autenticar; si se vuelve real, se delega a backend.             |
| Padres duplicados si se envía dos veces el mismo nombre           | Se permite a propósito en este spec; editar/revocar padres queda para una spec futura.                          |
| Validación de email demasiado estricta o laxa                     | Se usa una comprobación simple `usuario@dominio.ext`; no hay backend que imponga reglas adicionales.             |

## What is **not** in this spec

- Envío real de correo, backend, API o autenticación.
- Persistencia del email o del código de invitación.
- Activación de la cuenta del padre invitado (`activar-cuenta`).
- Editar, revocar o eliminar padres vinculados.
- Límite de padres por niño o validación de duplicados.
- Editar o eliminar niños existentes.
- Ruta dedicada para el modal; vive sobre `/kids/[id]`.
- Cambios al tipo `LinkedParent` (sin campo `email`).
- Lógica real de expiración del código a los 7 días.
- Tests automatizados.

Cada uno de esos, si llega, va en su propia spec.
