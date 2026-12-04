import { NextResponse } from "next/server";
import { z } from "zod";
import { auth } from "@/auth";
import { supabaseAdmin } from "@/lib/supabase-admin";

const PerfilUpdateSchema = z.object({
  nombre: z.string().trim().min(2).max(200),
  cuit: z.string().trim().regex(/^\d{2}-?\d{8}-?\d{1}$/, "CUIT invalido"),
  domicilio: z.string().trim().min(3).max(300),
  condicionIva: z.string().trim().min(2).max(50),
});

export async function PATCH(request: Request) {
  const session = await auth();
  if (!session?.user?.id) {
    return NextResponse.json({ error: "No autenticado" }, { status: 401 });
  }

  const body = await request.json();
  const parsed = PerfilUpdateSchema.safeParse(body);

  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message ?? "Datos invalidos" },
      { status: 400 }
    );
  }

  const { nombre, cuit, domicilio, condicionIva } = parsed.data;

  const { error } = await supabaseAdmin
    .from("usuarios")
    .update({
      nombre,
      cuit,
      domicilio,
      condicion_iva: condicionIva,
    })
    .eq("id", session.user.id);

  if (error) {
    return NextResponse.json(
      { error: "No se pudo actualizar el perfil" },
      { status: 500 }
    );
  }

  return NextResponse.json({ ok: true });
}
