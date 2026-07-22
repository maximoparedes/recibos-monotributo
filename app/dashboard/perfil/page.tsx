import { auth } from "@/auth";
import { supabaseAdmin } from "@/lib/supabase-admin";
import type { Usuario } from "@/types";
import { PerfilForm } from "@/components/PerfilForm";

export default async function PerfilPage() {
  const session = await auth();
  const userId = session!.user.id;

  const { data: usuario } = await supabaseAdmin
    .from("usuarios")
    .select("*")
    .eq("id", userId)
    .single<Usuario>();

  return (
    <div className="mx-auto max-w-lg">
      <h1 className="mb-6 text-xl font-semibold">Mis datos de facturacion</h1>
      <PerfilForm perfil={usuario!} />
    </div>
  );
}
