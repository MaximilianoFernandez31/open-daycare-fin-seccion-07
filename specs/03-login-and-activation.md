# SPEC 03 — Login y activación de cuenta (calco de login.dc.html + activar-cuenta.dc.html)

> **Estado:** Implementado
> **Depende de:** Spec 01 (layout global, fuentes Fredoka/Nunito, tokens CSS e iconos compartidos)
> **Fecha:** 2026-12-04
> **Objetivo:** Implementar las páginas standalone `/login` y `/activate-account` como calco visual de sus templates, sin autenticación real, sin selector de rol y con navegación cruzada entre ambas.

## Scope

**In:**

- Página `/login` en `app/login/page.tsx`, calco de `login.dc.html`:
  - Layout de dos columnas en desktop (`1.05fr 1fr`); en mobile se apila el panel naranja arriba y el formulario abajo.
  - Panel izquierdo con gradiente, logo `OpenDayCare`, titular `El día de cada niño, compartido con su familia.`, párrafo y footer `Guardería Sala Soles`.
  - Panel derecho con h2 `Iniciar sesión`, subtítulo `Ingresá para ver el día de hoy.`, campo `EMAIL` prellenado con `caro@opendaycare.com`, campo `CONTRASEÑA` vacío con placeholder `••••••••`, link `¿Olvidaste tu contraseña?` (`#`), botón `Iniciar sesión` → `/` y link `Activá tu cuenta` → `/activate-account`.
  - Sin selector `Personal`/`Familia` ni el bloque `INGRESO COMO`.
- Página `/activate-account` en `app/activate-account/page.tsx`, calco de `activar-cuenta.dc.html`:
  - Layout centrado con ancho máximo 440px.
  - Logo, h1 `Bienvenida a OpenDayCare`, párrafo explicativo.
  - Tarjeta de invitación: avatar `M`, `Te invitaron a seguir a` y `Mateo · Sala Soles`.
  - Campo `CÓDIGO DE INVITACIÓN` prellenado con `7K4P9`, campo `EMAIL` prellenado con `lucia.fernandez@gmail.com`, campo `CREAR CONTRASEÑA` vacío con placeholder `••••••••`.
  - Checkbox de consentimiento marcado por defecto e interactivo.
  - Botón `Activar mi cuenta` → `/login` y link `Iniciar sesión` → `/login`.
- Componentes reutilizables en `components/auth/`: `AuthField`, `PrimaryButton` y `ConsentCheckbox`.
- Icono `CheckIcon` en `components/shared/icons.tsx`.
- Reutilización de `SunIcon`, fuentes Fredoka/Nunito y tokens CSS existentes.
- Metadatos por ruta: `Iniciar sesión · OpenDayCare` y `Activar cuenta · OpenDayCare`.
- Ambas pantallas son standalone: sin `Sidebar` ni `MobileNav`.

**Out of scope (para specs futuras):**

- Autenticación real, sesiones, cookies, roles y persistencia.
- Validación de formularios, manejo de errores y estados de carga.
- Recuperación de contraseña: el link queda como placeholder.
- Envío real de invitaciones o verificación de códigos.
- Feed de familia y las demás pantallas del catálogo.
- Backend o base de datos.
- Toggle de visibilidad de contraseña.
- Tests automatizados (el proyecto no tiene framework configurado).

## Data model

Valores iniciales en `app/_data/auth.ts`. No hay persistencia: son solo valores por defecto para los inputs.

```ts
export interface LoginDefaults {
  email: string;
}

export const loginDefaults: LoginDefaults = {
  email: 'caro@opendaycare.com',
};

export interface ActivationDefaults {
  inviteCode: string;
  email: string;
  childName: string;
  childInitial: string;
  room: string;
}

export const activationDefaults: ActivationDefaults = {
  inviteCode: '7K4P9',
  email: 'lucia.fernandez@gmail.com',
  childName: 'Mateo',
  childInitial: 'M',
  room: 'Sala Soles',
};
```

Convenciones:

- Las contraseñas no tienen valor inicial: usan placeholder `••••••••`.
- El consentimiento arranca en `true` dentro del componente `ConsentCheckbox`, no en la data.
- No se introducen tipos de sesión, rol ni usuario autenticado.

## Implementation plan

1. **Datos iniciales.** Crear `app/_data/auth.ts` con `LoginDefaults`, `ActivationDefaults`, `loginDefaults` y `activationDefaults`. _Prueba: importar desde una página sin romper._

2. **Icono Check.** Agregar `CheckIcon` a `components/shared/icons.tsx` con el check del template (`strokeWidth={3}`). _Prueba: importar sin errores._

3. **Componentes de auth.** Crear en `components/auth/`:
   - `AuthField.tsx`: label en mayúsculas + input con los estilos del template; acepta `type`, `defaultValue`, `placeholder` y `code` (Fredoka + letter-spacing para el código de invitación).
   - `PrimaryButton.tsx`: `Link` con gradiente, texto blanco y sombra; recibe `href` y `children`.
   - `ConsentCheckbox.tsx`: `'use client'`, checkbox controlado con estado inicial `true`, recuadro verde con `CheckIcon` y texto.
   _Prueba: importar los tres sin errores; se validan en los pasos 4 y 5._

4. **Página `/login`.** Crear `app/login/page.tsx` (server component) con el layout de dos columnas, panel izquierdo y formulario derecho usando `AuthField` y `PrimaryButton`. Sin selector de rol. Botón → `/`, link `Activá tu cuenta` → `/activate-account`, link `¿Olvidaste tu contraseña?` → `#`. Exportar `metadata`. _Prueba: abrir `/login` y comparar contra `login.dc.html`._

5. **Página `/activate-account`.** Crear `app/activate-account/page.tsx` (server component) con layout centrado, logo, título, tarjeta de invitación, tres `AuthField`, `ConsentCheckbox` y `PrimaryButton` → `/login`; link `Iniciar sesión` → `/login`. Exportar `metadata`. _Prueba: abrir `/activate-account` y comparar contra `activar-cuenta.dc.html`._

6. **Responsive y enlaces.** Ajustar `/login` a una columna en mobile (panel arriba, formulario abajo) y verificar navegación `/login` ↔ `/activate-account` y login → `/`. _Prueba: viewport mobile y clicks reales._

## Acceptance criteria

- [x] `/login` renderiza el layout de dos columnas con panel naranja a la izquierda y formulario a la derecha.
- [x] En viewport `< md` el login se apila en una columna.
- [x] `/login` no muestra el selector `Personal`/`Familia` ni el bloque `INGRESO COMO`.
- [x] El campo `EMAIL` de `/login` aparece prellenado con `caro@opendaycare.com`.
- [x] El campo `CONTRASEÑA` de `/login` aparece vacío con placeholder `••••••••`.
- [x] El botón `Iniciar sesión` navega a `/`.
- [x] El link `Activá tu cuenta` navega a `/activate-account`.
- [x] El link `¿Olvidaste tu contraseña?` queda como placeholder sin navegación.
- [x] `/activate-account` renderiza el layout centrado con logo, título, tarjeta de invitación y formulario.
- [x] La tarjeta de invitación muestra avatar `M` y `Mateo · Sala Soles`.
- [x] El código aparece prellenado con `7K4P9` y el email con `lucia.fernandez@gmail.com`.
- [x] El campo `CREAR CONTRASEÑA` aparece vacío con placeholder `••••••••`.
- [x] El checkbox de consentimiento aparece marcado y se puede desmarcar y volver a marcar.
- [x] El botón `Activar mi cuenta` navega a `/login`.
- [x] El link `Iniciar sesión` navega a `/login`.
- [x] Ninguna de las dos pantallas muestra `Sidebar` ni `MobileNav`.
- [x] Las fuentes Fredoka/Nunito y la paleta coinciden con los templates.
- [x] `npm run lint` pasa sin errores.
- [x] `npx tsc --noEmit` pasa sin errores.
- [x] No hay errores en la consola del navegador al cargar ambas páginas.

## Decisions

- **Sí:** Solo calco visual, sin autenticación real ni sesión. Coherente con las specs 01 y 02.
- **Sí:** Rutas `/login` y `/activate-account` en inglés. Mantiene la convención de código en inglés y UI en español.
- **Sí:** `Iniciar sesión` navega a `/` (feed staff). Da un camino usable sin implementar auth.
- **Sí:** `Activar mi cuenta` navega a `/login`. Todavía no existe el feed de familia.
- **Sí:** Links cruzados login ↔ activación. Los templates los declaran y mejoran la navegación.
- **Sí:** Mantener email y código prellenados. Fidelidad visual con los templates.
- **No:** Prellenar la contraseña con `contraseña` como en el template. Es un valor ficticio y confuso; se usa placeholder.
- **Sí:** Checkbox de consentimiento interactivo. Es un control de formulario y no requiere lógica de negocio.
- **Sí:** Sin validación de formularios. El alcance es visual.
- **Sí:** Responsive apilado en login. El template no define mobile; apilar es la interpretación más directa.
- **Sí:** Datos iniciales en `app/_data/auth.ts`. Sigue el patrón de `mock.ts` y `kids.ts`.
- **Sí:** Componentes compartidos en `components/auth/`. Evita duplicar campos y botón entre ambas pantallas.
- **No:** Selector `Personal`/`Familia`. Pedido explícito del usuario.
- **No:** Toggle de visibilidad de contraseña. No está en el template.
- **No:** Recuperación de contraseña funcional. Va en otra spec si llega.

## Risks

| Riesgo                                                              | Mitigación                                                          |
| ------------------------------------------------------------------- | ------------------------------------------------------------------- |
| El login de dos columnas no tiene diseño mobile en el template       | Apilar con breakpoint `md` y reducir el padding del panel en mobile. |
| Quitar el selector de rol altera el ritmo vertical del formulario    | Ajustar márgenes para conservar el espaciado del template.          |
| La contraseña vacía difiere visualmente del template                 | Es intencional; queda documentado en Decisions.                     |
| Colores del gradiente y del consentimiento no están todos en `@theme`| Usar valores arbitrarios de Tailwind, como en las specs previas.    |
| `ConsentCheckbox` cliente dentro de una página server                | Aislar el checkbox en su propio componente `'use client'`.          |

## What is **not** in this spec

- Autenticación real, sesiones, cookies, roles y persistencia.
- Validación de formularios y manejo de errores.
- Recuperación de contraseña funcional.
- Envío real de invitaciones o verificación de códigos.
- Feed de familia y demás pantallas del catálogo.
- Backend o base de datos.
- Toggle de visibilidad de contraseña.
- Tests automatizados.

Cada uno de esos, si llega, va en su propia spec.
