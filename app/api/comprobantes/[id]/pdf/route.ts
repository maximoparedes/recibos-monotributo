import { createElement } from "react";
import type { ReactElement } from "react";
import { NextResponse } from "next/server";
import { renderToBuffer } from "@react-pdf/renderer";
import type { DocumentProps } from "@react-pdf/renderer";
import { auth } from "@/auth";
import { supabaseAdmin } from "@/lib/supabase-admin";
import { ComprobantePDF } from "@/lib/pdf/ComprobantePDF";
import type { Comprobante, Usuario } from "@/types";

export async function GET(
  _request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const session = await auth();
  if (!session?.user?.id) {
    return NextResponse.json({ error: "No autenticado" }, { status: 401 });
  }

  const { id } = await params;

  const { data: comprobante } = await supabaseAdmin
    .from("comprobantes")
    .select("*")
    .eq("id", id)
    .eq("user_id", session.user.id)
    .maybeSingle<Comprobante>();

  if (!comprobante) {
    return NextResponse.json(
      { error: "Comprobante no encontrado" },
      { status: 404 }
    );
  }

  const { data: usuario } = await supabaseAdmin
    .from("usuarios")
    .select("*")
    .eq("id", session.user.id)
    .maybeSingle<Usuario>();

  if (!usuario) {
    return NextResponse.json(
      { error: "Perfil no encontrado" },
      { status: 404 }
    );
  }

  const element = createElement(ComprobantePDF, {
    perfil: usuario,
    comprobante,
  }) as unknown as ReactElement<DocumentProps>;

  const buffer = await renderToBuffer(element);

  const numeroFormateado = String(comprobante.numero).padStart(8, "0");

  return new NextResponse(new Uint8Array(buffer), {
    headers: {
      "Content-Type": "application/pdf",
      "Content-Disposition": `attachment; filename="comprobante-${numeroFormateado}.pdf"`,
    },
  });
}
