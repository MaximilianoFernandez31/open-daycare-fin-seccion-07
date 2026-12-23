<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

## Comandos

- `npm run dev` — servidor de desarrollo en http://localhost:3000
- `npm run lint` — ejecuta `eslint` (flat config, ESLint 9). **No** es `next lint`; no ejecutes `next lint`.
- Typecheck: `npx tsc --noEmit` (no existe el script `typecheck`).
- No hay framework de tests configurado — no inventes comandos de test.

## Notas del stack

- Next.js 16.2.10 (App Router) + React 19.2.4. TypeScript strict, `noEmit`, `moduleResolution: bundler`.
- Alias de rutas `@/*` apunta a la raíz del repo (`./*`), no a `src/`.
- Tailwind CSS v4: se configura inline con `@import "tailwindcss"` + `@theme` en `app/globals.css` y el plugin `@tailwindcss/postcss`. **No** hay `tailwind.config.ts`; no lo crees.

## Contexto del proyecto

- `open-daycare`: app de gestión de guardería en español (flujos de personal y de familia). Los textos de la UI están en español.
- `app/page.tsx` sigue siendo el scaffold por defecto de create-next-app — la UI real aún no se ha construido.
- `references/pantallas/*.dc.html` son la fuente de verdad de diseño de cada pantalla; abre `references/pantallas/index.dc.html` para el catálogo de 15 pantallas. `references/screenshots/*.png` son previews renderizadas. Implementa según estas referencias: tipografías Fredoka (títulos) + Nunito (cuerpo) sobre una paleta cálida (fondo `#f6ecdf`, acento `#d9583c`/`#f2937a`, azul de personal `#2e89a6`, morado de familia `#7b5fc0`).

## Supabase

- Backend: Supabase (Postgres, Auth, RLS, Edge Functions). Las credenciales viven en `.env` (ver `.env.template`); nunca las commitees.
- Referencia del esquema de BD: `../07-DB-Schema/opendaycare-database-schema.md` (registrada como referencia `docs` en `opencode.json`).
- Skills (instaladas desde `supabase/agent-skills`, registradas en `skills-lock.json`):
  - `supabase` — cárgala para CUALQUIER tarea que involucre Supabase: librerías cliente (`supabase-js`, `@supabase/ssr`), auth/sesiones, RLS, migraciones, Edge Functions, extensiones, depuración de errores o lectura de logs.
  - `supabase-postgres-best-practices` — cárgala ANTES de escribir o cambiar cualquier cosa que viva en Postgres: tablas, columnas, diseño de esquema, migraciones, políticas RLS, índices, triggers, funciones, pg_cron/pgmq, pgvector, y al diagnosticar consultas lentas o timeouts.
- Verifica los cambios contra el changelog/documentación actual de Supabase (vía Context7 o `supabase_search_docs`) antes de fiarte de tus datos de entrenamiento.
- **Toda manipulación de la base de datos va por migración.** Cualquier cambio en la BD (tablas, columnas, índices, RLS, funciones, triggers, extensiones, seeds o datos) se aplica con MCP `apply_migration` con un nombre descriptivo en snake_case, nunca con DDL/SQL ad-hoc ni editando datos directamente vía `execute_sql`. El SQL aplicado se versiona en el repo en `supabase/migrations/<version>_<name>.sql`, donde `<version>` es el timestamp que devuelve `apply_migration` y el contenido es exactamente el SQL aplicado. `execute_sql` queda solo para lectura/verificación (consultas al catálogo, counts, advisors).

## MCPs

- Playwright: las capturas y cualquier salida de Playwright van en `.playwright-mcp/` (gitignored).
- Context7: úsalo para obtener la documentación actual de frameworks en lugar de fiarte de tus datos de entrenamiento.
- Supabase: usa las herramientas MCP de Supabase para operaciones del proyecto (cambios de esquema, SQL, logs, advisors). Todo cambio en la BD se hace con `apply_migration` y se versiona en `supabase/migrations/` (ver regla en la sección Supabase); nunca con DDL ad-hoc.

## Agentes

- `spec-verifier`: Verifica los criterios de aceptación de un archivo de spec. Revisa la implementación contra cada criterio, corrige los problemas de código/spec encontrados y marca las casillas. Usa el MCP de Playwright con visión para comparar capturas contra las referencias, y el MCP de Context7 para validar buenas prácticas de Next.js.

## Desarrollo dirigido por specs - Skills

- /spec Usaremos esta habilidad para crear las especificaciones.
- /spec-impl Usaremos esta skill para hacer las implementaciones.
- /verify-spec Usaremos este comando para verificar los criterios de aceptación de una spec.

## Reglas de código

- Usar código limpio, nombres, funciones, variables, etc. en inglés.

<!-- BEGIN:nextjs-agent-upgrade -->

## Next.js upgrade reminders

Upgrade reminders emitted by this project's installed Next.js CLI during `next dev` or `next build` are part of the `experimental.agentUpgrade` workflow. Follow these reminders' instructions while respecting user instructions declining upgrades.

<!-- END:nextjs-agent-upgrade -->
