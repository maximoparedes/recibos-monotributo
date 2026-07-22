import Link from "next/link";
import { redirect } from "next/navigation";
import { auth } from "@/auth";

export default async function Home() {
  const session = await auth();
  if (session?.user) {
    redirect("/dashboard");
  }

  return (
    <main className="flex flex-1 flex-col items-center justify-center gap-8 px-6 text-center">
      <div className="max-w-xl space-y-4">
        <h1 className="text-3xl font-bold tracking-tight">
          Comprobantes para Monotributistas
        </h1>
        <p className="text-neutral-600 dark:text-neutral-300">
          Carga tus datos de facturacion una sola vez y generá comprobantes en
          PDF con numeracion correlativa automatica en segundos.
        </p>
      </div>
      <div className="flex gap-4">
        <Link
          href="/register"
          className="rounded-md bg-neutral-900 px-5 py-2.5 text-sm font-medium text-white hover:bg-neutral-700 dark:bg-white dark:text-neutral-900 dark:hover:bg-neutral-200"
        >
          Crear cuenta
        </Link>
        <Link
          href="/login"
          className="rounded-md border border-neutral-300 px-5 py-2.5 text-sm font-medium hover:bg-neutral-50 dark:border-neutral-700 dark:hover:bg-neutral-900"
        >
          Iniciar sesion
        </Link>
      </div>
    </main>
  );
}
