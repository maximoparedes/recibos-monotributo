"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import type { Usuario } from "@/types";

export function PerfilForm({ perfil }: { perfil: Usuario }) {
  const router = useRouter();
  const [nombre, setNombre] = useState(perfil.nombre);
  const [cuit, setCuit] = useState(perfil.cuit);
  const [domicilio, setDomicilio] = useState(perfil.domicilio);
  const [condicionIva, setCondicionIva] = useState(perfil.condicion_iva);
  const [logoUrl, setLogoUrl] = useState(perfil.logo_url);
  const [error, setError] = useState<string | null>(null);
  const [ok, setOk] = useState(false);
  const [loading, setLoading] = useState(false);
  const [uploading, setUploading] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setOk(false);
    setLoading(true);

    const res = await fetch("/api/perfil", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ nombre, cuit, domicilio, condicionIva }),
    });

    const data = await res.json();
    setLoading(false);

    if (!res.ok) {
      setError(data.error ?? "No se pudo actualizar el perfil");
      return;
    }

    setOk(true);
    router.refresh();
  }

  async function handleLogoChange(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;

    setUploading(true);
    setError(null);

    const formData = new FormData();
    formData.append("logo", file);

    const res = await fetch("/api/logo", { method: "POST", body: formData });
    const data = await res.json();
    setUploading(false);

    if (!res.ok) {
      setError(data.error ?? "No se pudo subir el logo");
      return;
    }

    setLogoUrl(data.logoUrl);
    router.refresh();
  }

  return (
    <div className="space-y-6">
      <div className="space-y-2 rounded-lg border border-neutral-200 p-6 dark:border-neutral-800">
        <label className="text-sm font-medium">Logo</label>
        <div className="flex items-center gap-4">
          {logoUrl ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={logoUrl}
              alt="Logo"
              className="h-16 w-16 rounded object-contain"
            />
          ) : (
            <div className="flex h-16 w-16 items-center justify-center rounded bg-neutral-100 text-xs text-neutral-400 dark:bg-neutral-900">
              Sin logo
            </div>
          )}
          <input
            type="file"
            accept="image/png,image/jpeg,image/webp"
            onChange={handleLogoChange}
            disabled={uploading}
            className="text-sm"
          />
        </div>
      </div>

      <form
        onSubmit={handleSubmit}
        className="space-y-4 rounded-lg border border-neutral-200 p-6 dark:border-neutral-800"
      >
        <div className="space-y-1">
          <label className="text-sm font-medium">Nombre / Razon social</label>
          <input
            type="text"
            required
            value={nombre}
            onChange={(e) => setNombre(e.target.value)}
            className="w-full rounded-md border border-neutral-300 px-3 py-2 text-sm dark:border-neutral-700 dark:bg-neutral-900"
          />
        </div>

        <div className="space-y-1">
          <label className="text-sm font-medium">CUIT</label>
          <input
            type="text"
            required
            value={cuit}
            onChange={(e) => setCuit(e.target.value)}
            className="w-full rounded-md border border-neutral-300 px-3 py-2 text-sm dark:border-neutral-700 dark:bg-neutral-900"
          />
        </div>

        <div className="space-y-1">
          <label className="text-sm font-medium">Condicion frente al IVA</label>
          <input
            type="text"
            required
            value={condicionIva}
            onChange={(e) => setCondicionIva(e.target.value)}
            className="w-full rounded-md border border-neutral-300 px-3 py-2 text-sm dark:border-neutral-700 dark:bg-neutral-900"
          />
        </div>

        <div className="space-y-1">
          <label className="text-sm font-medium">Domicilio</label>
          <input
            type="text"
            required
            value={domicilio}
            onChange={(e) => setDomicilio(e.target.value)}
            className="w-full rounded-md border border-neutral-300 px-3 py-2 text-sm dark:border-neutral-700 dark:bg-neutral-900"
          />
        </div>

        {error && <p className="text-sm text-red-600">{error}</p>}
        {ok && <p className="text-sm text-green-600">Perfil actualizado.</p>}

        <button
          type="submit"
          disabled={loading}
          className="w-full rounded-md bg-neutral-900 px-4 py-2 text-sm font-medium text-white hover:bg-neutral-700 disabled:opacity-50 dark:bg-white dark:text-neutral-900"
        >
          {loading ? "Guardando..." : "Guardar cambios"}
        </button>
      </form>
    </div>
  );
}
