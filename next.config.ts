import type { NextConfig } from "next";

// Headers de seguridad básicos para todas las rutas.
const securityHeaders = [
  // Impide que otro sitio muestre esta app dentro de un iframe (clickjacking).
  { key: "X-Frame-Options", value: "DENY" },
  // El navegador no "adivina" tipos de archivo: un upload no se ejecuta como script.
  { key: "X-Content-Type-Options", value: "nosniff" },
  // Al seguir un link externo no se filtra la URL completa (con ids) de la app.
  { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
  // Fuerza HTTPS en visitas futuras (los navegadores lo ignoran en localhost).
  { key: "Strict-Transport-Security", value: "max-age=63072000" },
  // La app no usa cámara, micrófono ni ubicación.
  { key: "Permissions-Policy", value: "camera=(), microphone=(), geolocation=()" },
];

const nextConfig: NextConfig = {
  async headers() {
    return [{ source: "/:path*", headers: securityHeaders }];
  },
  serverExternalPackages: ["@react-pdf/renderer"],
};

export default nextConfig;
