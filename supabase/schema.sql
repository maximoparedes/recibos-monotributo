-- Schema para Recibos Monotributo
-- Ejecutar en el SQL Editor de Supabase (Project > SQL Editor > New query)

create extension if not exists "pgcrypto";

-- =========================================================
-- usuarios: cuenta + datos de facturacion (se cargan 1 sola vez)
-- =========================================================
create table if not exists usuarios (
  id uuid primary key default gen_random_uuid(),
  email text unique not null,
  password_hash text not null,
  nombre text not null,
  cuit text not null,
  domicilio text not null,
  condicion_iva text not null default 'Monotributista',
  logo_url text,
  ultimo_numero integer not null default 0,
  created_at timestamptz not null default now()
);

-- =========================================================
-- comprobantes: cada recibo/comprobante emitido
-- =========================================================
create table if not exists comprobantes (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references usuarios(id) on delete cascade,
  numero integer not null,
  cliente_nombre text not null,
  cliente_cuit text,
  concepto text not null,
  monto numeric(14, 2) not null,
  fecha date not null,
  created_at timestamptz not null default now(),
  unique (user_id, numero)
);

create index if not exists comprobantes_user_fecha_idx
  on comprobantes (user_id, fecha desc);

-- =========================================================
-- Numeracion correlativa atomica por usuario.
-- Evita condiciones de carrera: incrementa y devuelve el numero
-- en una unica operacion UPDATE ... RETURNING.
-- =========================================================
create or replace function siguiente_numero_comprobante(p_user_id uuid)
returns integer
language plpgsql
as $$
declare
  v_numero integer;
begin
  update usuarios
    set ultimo_numero = ultimo_numero + 1
    where id = p_user_id
    returning ultimo_numero into v_numero;

  if v_numero is null then
    raise exception 'Usuario % no encontrado', p_user_id;
  end if;

  return v_numero;
end;
$$;

-- =========================================================
-- Row Level Security
-- La app accede desde el servidor (rutas de Next.js) usando la
-- service_role key, que ignora RLS. Se habilita igual como capa
-- de defensa por si en el futuro se usa la anon key desde el cliente.
-- =========================================================
alter table usuarios enable row level security;
alter table comprobantes enable row level security;

-- Sin policies para anon/authenticated: solo service_role (server-side) puede operar.

-- =========================================================
-- Storage: bucket para logos de usuarios
-- Correr una sola vez. Si el bucket ya existe, ignorar el error.
-- =========================================================
insert into storage.buckets (id, name, public)
values ('logos', 'logos', true)
on conflict (id) do nothing;
