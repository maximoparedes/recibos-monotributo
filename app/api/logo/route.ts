import { NextResponse } from "next/server";
import { auth } from "@/auth";
import { supabaseAdmin } from "@/lib/supabase-admin";

const MAX_SIZE = 2 * 1024 * 1024; // 2MB
// La extensión sale del tipo MIME (ya validado), nunca del nombre de archivo que
// manda el usuario: un nombre como "x.png/../../otro-usuario/logo" permitiría
// escribir fuera de la carpeta propia en el storage.
const EXTENSION_BY_TYPE: Record<string, string> = {
  "image/png": "png",
  "image/jpeg": "jpg",
  "image/webp": "webp",
};
const ALLOWED_TYPES = Object.keys(EXTENSION_BY_TYPE);

export async function POST(request: Request) {
  const session = await auth();
  if (!session?.user?.id) {
    return NextResponse.json({ error: "No autenticado" }, { status: 401 });
  }

  const formData = await request.formData();
  const file = formData.get("logo");

  if (!(file instanceof File)) {
    return NextResponse.json({ error: "Archivo faltante" }, { status: 400 });
  }

  if (!ALLOWED_TYPES.includes(file.type)) {
    return NextResponse.json(
      { error: "Formato no soportado (usa PNG, JPG o WEBP)" },
      { status: 400 }
    );
  }

  if (file.size > MAX_SIZE) {
    return NextResponse.json(
      { error: "El archivo supera los 2MB" },
      { status: 400 }
    );
  }

  const userId = session.user.id;
  const extension = EXTENSION_BY_TYPE[file.type];
  const path = `${userId}/logo.${extension}`;
  const buffer = Buffer.from(await file.arrayBuffer());

  const { error: uploadError } = await supabaseAdmin.storage
    .from("logos")
    .upload(path, buffer, { contentType: file.type, upsert: true });

  if (uploadError) {
    return NextResponse.json(
      { error: "No se pudo subir el logo" },
      { status: 500 }
    );
  }

  const { data: publicUrlData } = supabaseAdmin.storage
    .from("logos")
    .getPublicUrl(path);

  const logoUrl = `${publicUrlData.publicUrl}?v=${Date.now()}`;

  const { error: updateError } = await supabaseAdmin
    .from("usuarios")
    .update({ logo_url: logoUrl })
    .eq("id", userId);

  if (updateError) {
    return NextResponse.json(
      { error: "No se pudo guardar el logo en el perfil" },
      { status: 500 }
    );
  }

  return NextResponse.json({ logoUrl });
}
