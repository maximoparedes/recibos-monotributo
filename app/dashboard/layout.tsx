import Link from "next/link";
import { redirect } from "next/navigation";
import { auth } from "@/auth";
import { SignOutButton } from "@/components/SignOutButton";

export default async function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const session = await auth();
  if (!session?.user) {
    redirect("/login");
  }

  return (
    <div className="flex min-h-full flex-1 flex-col">
      <header className="flex items-center justify-between border-b border-neutral-200 px-6 py-4 dark:border-neutral-800">
        <nav className="flex items-center gap-6 text-sm font-medium">
          <Link href="/dashboard">Historial</Link>
          <Link href="/dashboard/comprobantes/nuevo">Nuevo comprobante</Link>
          <Link href="/dashboard/perfil">Mi perfil</Link>
        </nav>
        <div className="flex items-center gap-4 text-sm text-neutral-500">
          <span>{session.user.email}</span>
          <SignOutButton />
        </div>
      </header>
      <main className="flex-1 px-6 py-8">{children}</main>
    </div>
  );
}
