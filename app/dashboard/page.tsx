import Link from "next/link";
import { auth } from "@/auth";
import { supabaseAdmin } from "@/lib/supabase-admin";
import type { Comprobante } from "@/types";
import { FiltroMes } from "@/components/FiltroMes";

function formatMonto(monto: number) {
  return new Intl.NumberFormat("es-AR", {
    style: "currency",
    currency: "ARS",
  }).format(monto);
}

function formatFecha(fecha: string) {
  const [anio, mes, dia] = fecha.split("-");
  return `${dia}/${mes}/${anio}`;
}

export default async function DashboardPage({
  searchParams,
}: {
  searchParams: Promise<{ mes?: string }>;
}) {
  const { mes } = await searchParams;
  const session = await auth();
  const userId = session!.user.id;

  let query = supabaseAdmin
    .from("comprobantes")
    .select("*")
    .eq("user_id", userId)
    .order("numero", { ascending: false });

  if (mes && /^\d{4}-\d{2}$/.test(mes)) {
    const [anio, mesNum] = mes.split("-").map(Number);
    const desde = `${mes}-01`;
    const ultimoDia = new Date(anio, mesNum, 0).getDate();
    const hasta = `${mes}-${String(ultimoDia).padStart(2, "0")}`;
    query = query.gte("fecha", desde).lte("fecha", hasta);
  }

  const { data: comprobantes } = await query.returns<Comprobante[]>();

  const total = (comprobantes ?? []).reduce((acc, c) => acc + c.monto, 0);

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-xl font-semibold">Historial de comprobantes</h1>
          <p className="text-sm text-neutral-500">
            {(comprobantes ?? []).length} comprobante(s)
            {mes ? ` en ${mes}` : ""} - Total {formatMonto(total)}
          </p>
        </div>
        <FiltroMes mesActual={mes ?? ""} />
      </div>

      <div className="overflow-hidden rounded-lg border border-neutral-200 dark:border-neutral-800">
        <table className="w-full text-sm">
          <thead className="bg-neutral-50 text-left text-neutral-500 dark:bg-neutral-900">
            <tr>
              <th className="px-4 py-2">N.o</th>
              <th className="px-4 py-2">Fecha</th>
              <th className="px-4 py-2">Cliente</th>
              <th className="px-4 py-2">Concepto</th>
              <th className="px-4 py-2 text-right">Monto</th>
              <th className="px-4 py-2 text-right">PDF</th>
            </tr>
          </thead>
          <tbody>
            {(comprobantes ?? []).map((c) => (
              <tr
                key={c.id}
                className="border-t border-neutral-100 dark:border-neutral-800"
              >
                <td className="px-4 py-2">{String(c.numero).padStart(8, "0")}</td>
                <td className="px-4 py-2">{formatFecha(c.fecha)}</td>
                <td className="px-4 py-2">{c.cliente_nombre}</td>
                <td className="px-4 py-2">{c.concepto}</td>
                <td className="px-4 py-2 text-right">
                  {formatMonto(c.monto)}
                </td>
                <td className="px-4 py-2 text-right">
                  <a
                    href={`/api/comprobantes/${c.id}/pdf`}
                    className="text-blue-600 underline dark:text-blue-400"
                  >
                    Descargar
                  </a>
                </td>
              </tr>
            ))}

            {(comprobantes ?? []).length === 0 && (
              <tr>
                <td
                  colSpan={6}
                  className="px-4 py-8 text-center text-neutral-500"
                >
                  No hay comprobantes{mes ? " en este mes" : " todavia"}.{" "}
                  <Link
                    href="/dashboard/comprobantes/nuevo"
                    className="underline"
                  >
                    Crear el primero
                  </Link>
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
