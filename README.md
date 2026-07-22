# Recibos Monotributo

App en Next.js para generar comprobantes/recibos en PDF para monotributistas.

## Stack

- Next.js 16 (App Router)
- NextAuth (Auth.js v5) con Credentials provider
- Supabase (Postgres + Storage) como base de datos
- `@react-pdf/renderer` para generar los PDF
- Tailwind CSS

## Funcionalidad

1. **Auth**: cada usuario se registra una vez y carga sus datos de facturacion (nombre, CUIT, domicilio, logo).
2. **Nuevo comprobante**: formulario (cliente, concepto, monto, fecha) que genera un PDF descargable con numeracion correlativa automatica por usuario.
3. **Dashboard**: historial de comprobantes emitidos, filtrable por mes.

## Setup

### 1. Crear proyecto en Supabase

1. Crea un proyecto en [supabase.com](https://supabase.com).
2. Anda a **SQL Editor** y ejecuta el contenido de [`supabase/schema.sql`](./supabase/schema.sql). Esto crea las tablas `usuarios` y `comprobantes`, la funcion de numeracion correlativa, y el bucket de Storage `logos`.
3. Copia la **Project URL** y la **service_role key** desde Project Settings > API.

### 2. Variables de entorno

Copia `.env.local.example` a `.env.local` y completa los valores:

```bash
cp .env.local.example .env.local
```

- `NEXT_PUBLIC_SUPABASE_URL`: URL del proyecto de Supabase.
- `SUPABASE_SERVICE_ROLE_KEY`: service role key (solo se usa server-side, nunca se expone al cliente).
- `AUTH_SECRET`: generar con `npx auth secret`.
- `NEXTAUTH_URL`: `http://localhost:3000` en desarrollo, la URL de produccion en Vercel.

### 3. Instalar y correr

```bash
npm install
npm run dev
```

## Deploy en Vercel

1. Importa el repo en Vercel.
2. Configura las mismas variables de entorno (`NEXT_PUBLIC_SUPABASE_URL`, `SUPABASE_SERVICE_ROLE_KEY`, `AUTH_SECRET`, `NEXTAUTH_URL` con la URL de produccion).
3. Deploy.

## Estructura

```
app/
  page.tsx                        Landing
  login/page.tsx                  Login (Credentials)
  register/page.tsx               Registro + datos de facturacion
  dashboard/
    layout.tsx                    Layout protegido (nav + sign out)
    page.tsx                      Historial de comprobantes, filtro por mes
    comprobantes/nuevo/page.tsx   Formulario de nuevo comprobante
    perfil/page.tsx               Editar datos de facturacion + logo
  api/
    auth/[...nextauth]/route.ts   Handlers de NextAuth
    auth/register/route.ts        Alta de usuario
    comprobantes/route.ts         GET (listado + filtro mes) / POST (crear)
    comprobantes/[id]/pdf/route.ts Genera y descarga el PDF
    perfil/route.ts               PATCH datos de facturacion
    logo/route.ts                 Upload de logo a Supabase Storage
lib/
  supabase-admin.ts               Cliente Supabase server-only (service role)
  validation.ts                   Schemas de Zod
  pdf/ComprobantePDF.tsx          Documento react-pdf
auth.ts                           Config de NextAuth (Auth.js v5)
proxy.ts                          Proteccion de rutas (reemplaza a middleware en Next 16)
supabase/schema.sql               Schema SQL a correr en Supabase
```
