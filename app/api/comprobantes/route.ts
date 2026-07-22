import { NextResponse } from "next/server";
import { auth } from "@/auth";
import { supabaseAdmin } from "@/lib/supabase-admin";
import { ComprobanteSchema } from "@/lib/validation";

export async function GET(request: Request) {
  const session = await auth();
  if (!session?.user?.id) {
    return NextResponse.json({ error: "No autenticado" }, { status: 401 });
  }

  const { searchParams } = new URL(request.url);
  const mes = searchParams.get("mes"); // formato YYYY-MM

  let query = supabaseAdmin
    .from("comprobantes")
    .select("*")
    .eq("user_id", session.user.id)
    .order("numero", { ascending: false });

  if (mes && /^\d{4}-\d{2}$/.test(mes)) {
    const [anio, mesNum] = mes.split("-").map(Number);
    const desde = `${mes}-01`;
    const ultimoDia = new Date(anio, mesNum, 0).getDate();
    const hasta = `${mes}-${String(ultimoDia).padStart(2, "0")}`;
    query = query.gte("fecha", desde).lte("fecha", hasta);
  }

  const { data, error } = await query;

  if (error) {
    return NextResponse.json(
      { error: "No se pudo obtener el historial" },
      { status: 500 }
    );
  }

  return NextResponse.json({ comprobantes: data });
}

export async function POST(request: Request) {
  const session = await auth();
  if (!session?.user?.id) {
    return NextResponse.json({ error: "No autenticado" }, { status: 401 });
  }

  const body = await request.json();
  const parsed = ComprobanteSchema.safeParse(body);

  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message ?? "Datos invalidos" },
      { status: 400 }
    );
  }

  const { clienteNombre, clienteCuit, concepto, monto, fecha } = parsed.data;
  const userId = session.user.id;

  const { data: numero, error: numeroError } = await supabaseAdmin.rpc(
    "siguiente_numero_comprobante",
    { p_user_id: userId }
  );

  if (numeroError || numero == null) {
    return NextResponse.json(
      { error: "No se pudo generar el numero de comprobante" },
      { status: 500 }
    );
  }

  const { data: comprobante, error } = await supabaseAdmin
    .from("comprobantes")
    .insert({
      user_id: userId,
      numero,
      cliente_nombre: clienteNombre,
      cliente_cuit: clienteCuit || null,
      concepto,
      monto,
      fecha,
    })
    .select("*")
    .single();

  if (error) {
    return NextResponse.json(
      { error: "No se pudo crear el comprobante" },
      { status: 500 }
    );
  }

  return NextResponse.json({ comprobante }, { status: 201 });
}
