# SPEC 07 — Tabla `daycares` en Supabase

> **Estado:** Aprobado
> **Depende de:** Ninguna (primera spec de backend)
> **Fecha:** 2026-12-22
> **Objetivo:** Crear la tabla `daycares` en el schema `public` de Supabase mediante una migración versionada, como entidad raíz del modelo de datos.

## Scope

**In:**

- Migración `create_daycares` aplicada al proyecto Supabase vía MCP (`apply_migration`).
- SQL versionado en el repo: `supabase/migrations/<timestamp>_create_daycares.sql`.
- Tabla `public.daycares` con las columnas del esquema de referencia: `id uuid PK default gen_random_uuid()`, `name text NOT NULL` con `CHECK (length(trim(name)) > 0)`, `created_at timestamptz NOT NULL default now()`.
- Row Level Security habilitado en `daycares`, sin políticas (solo service role accede).
- Verificación de que la tabla existe, está vacía y RLS está activo.

**Out of scope (para specs futuras):**

- Integración con la app (`@supabase/supabase-js`, `@supabase/ssr`, clientes, queries).
- Autenticación y políticas RLS reales.
- Resto de las tablas del esquema (`users`, `rooms`, `children`, `posts`, etc.) y los ENUMs.
- Seed de datos (fila semilla de guardería).
- Supabase CLI local (`supabase/config.toml`, `supabase link`, stack local).
- Trigger de `updated_at` en `daycares`.
- Tests automatizados (no hay framework configurado).

## Data model

```sql
create table public.daycares (
  id         uuid primary key default gen_random_uuid(),
  name       text not null check (length(trim(name)) > 0),
  created_at timestamptz not null default now()
);

alter table public.daycares enable row level security;
```

Convenciones:

- `id` es `uuid` PK con default `gen_random_uuid()`.
- `name` es obligatorio y no vacío; sin `UNIQUE` (dos guarderías pueden llamarse igual).
- No hay `updated_at`: el esquema de referencia no lo define para `daycares`.
- RLS habilitado sin políticas: solo el service role accede hasta que exista auth.
- Sin filas semilla: la tabla queda vacía.
- La migración se llama `create_daycares` y el archivo local replica exactamente el SQL aplicado, con `<timestamp>` igual al version que devuelve `apply_migration`.

## Implementation plan

1. **Aplicar la migración.** Ejecutar `apply_migration` con nombre `create_daycares` y el DDL acordado (tabla + `enable row level security`). _Prueba: `list_tables` muestra `public.daycares` y `list_migrations` muestra `create_daycares`._

2. **Versionar el SQL.** Crear `supabase/migrations/<version>_create_daycares.sql` con exactamente el SQL aplicado, usando como `<version>` el timestamp que devolvió la migración. _Prueba: el nombre del archivo coincide con el version remoto y el SQL es idéntico al aplicado._

3. **Verificar la estructura.** Consultar el catálogo con `execute_sql` (columnas, tipos, defaults, PK, constraint y `relrowsecurity`). _Prueba: `id uuid` PK con `gen_random_uuid()`, `name text NOT NULL` con `daycares_name_check`, `created_at timestamptz NOT NULL DEFAULT now()`, RLS activo, 0 filas y 0 políticas._

4. **Revisar advisors.** Correr `get_advisors` de seguridad sobre el proyecto. _Prueba: no aparece nada nuevo inesperado; como mucho, el aviso esperado de `RLS enabled, no policies`._

## Acceptance criteria

- [ ] `public.daycares` existe en el proyecto Supabase.
- [ ] La tabla tiene exactamente las columnas `id`, `name` y `created_at`, con tipos `uuid`, `text` y `timestamptz`.
- [ ] `id` es PK con default `gen_random_uuid()`.
- [ ] `created_at` es `NOT NULL` con default `now()`.
- [ ] `name` es `NOT NULL` y existe el constraint `daycares_name_check` con la expresión `length(trim(name)) > 0`.
- [ ] `name` no tiene constraint `UNIQUE`.
- [ ] `daycares` tiene RLS habilitado (`relrowsecurity = true`).
- [ ] `daycares` no tiene políticas y tiene 0 filas.
- [ ] `list_migrations` incluye la migración `create_daycares`.
- [ ] Existe `supabase/migrations/<version>_create_daycares.sql` cuyo `<version>` coincide con el de la migración remota y cuyo SQL coincide con el aplicado.
- [ ] Los advisors de seguridad no reportan nada nuevo inesperado (el aviso de RLS sin políticas es esperado y aceptado).

## Decisions

- **Sí:** aplicar la migración con MCP `apply_migration`. Es la regla del proyecto (migraciones, nunca DDL ad-hoc) y queda en el historial de Supabase.
- **Sí:** versionar el SQL en `supabase/migrations/<version>_create_daycares.sql`. El repo conserva la fuente de verdad y el version coincide con la migración remota.
- **Sí:** seguir el esquema de referencia exacto: `id`, `name`, `created_at`, sin `updated_at`. El doc es el contrato del modelo de datos.
- **Sí:** `name NOT NULL` + `CHECK (length(trim(name)) > 0)`, sin `UNIQUE`. Evita nombres vacíos sin prohibir nombres repetidos.
- **Sí:** RLS habilitado sin políticas. Bloquea el acceso anónimo desde el día uno; las políticas llegan con la spec de auth.
- **Sí:** tabla vacía, sin fila semilla. Los datos de demo viven en los mocks de la UI.
- **Sí:** esta spec es solo de base de datos. La integración con la app merece su propia spec.
- **No:** Supabase CLI local (`config.toml`, `link`). No hay stack local y el MCP ya cubre aplicar y verificar.
- **No:** trigger de `updated_at`. La tabla no tiene esa columna según el doc.
- **No:** `UNIQUE` en `name`. No fue pedido y dos guarderías podrían llamarse igual.
- **No:** políticas RLS o autenticación. Van en la spec de auth.
- **No:** `@supabase/supabase-js` / `@supabase/ssr` en la app. Integración futura.
- **No:** seed de datos. No aporta y ensucia una tabla recién creada.
- **No:** tests automatizados. No hay framework configurado; la verificación es vía MCP.

## Risks

| Riesgo | Mitigación |
| --- | --- |
| RLS sin políticas bloquea todo acceso con anon/authenticated | Es intencional hasta la spec de auth; el service role (MCP) sigue operando. |
| El `<version>` del archivo local no coincide con la migración remota | Se aplica primero y se nombra el archivo con el timestamp devuelto por `apply_migration`. |
| `gen_random_uuid()` no disponible | Supabase corre Postgres 13+ donde es nativo; si faltara, la migración falla de forma visible y se resuelve ahí mismo. |
| El advisor marca `RLS enabled, no policies` | Aviso esperado y aceptado; se documenta en la spec y se resuelve con políticas en auth. |
| `apply_migration` rechaza queries de más de 1 MB | El DDL es mínimo; no aplica en la práctica. |
| Drift entre el SQL aplicado y el archivo versionado | Se copia el SQL exacto de la migración y se verifica contra `list_migrations`. |

## What is **not** in this spec

- Integración de la app con Supabase (`@supabase/supabase-js`, `@supabase/ssr`, clientes, queries).
- Autenticación y políticas RLS.
- Resto de tablas del esquema (`users`, `rooms`, `children`, `posts`, etc.) y ENUMs.
- Seed de datos.
- Supabase CLI local (`config.toml`, `link`, stack local).
- Trigger de `updated_at`.
- Tests automatizados.

Cada uno de esos, si llega, va en su propia spec.
