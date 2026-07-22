"use client";

import { useRouter } from "next/navigation";

export function FiltroMes({ mesActual }: { mesActual: string }) {
  const router = useRouter();

  return (
    <div className="flex items-center gap-2">
      <label htmlFor="mes" className="text-sm text-neutral-500">
        Mes
      </label>
      <input
        id="mes"
        type="month"
        value={mesActual}
        onChange={(e) => {
          const value = e.target.value;
          router.push(value ? `/dashboard?mes=${value}` : "/dashboard");
        }}
        className="rounded-md border border-neutral-300 px-3 py-1.5 text-sm dark:border-neutral-700 dark:bg-neutral-900"
      />
      {mesActual && (
        <button
          onClick={() => router.push("/dashboard")}
          className="text-sm text-neutral-500 underline"
        >
          Limpiar
        </button>
      )}
    </div>
  );
}
