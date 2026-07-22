export interface Usuario {
  id: string;
  email: string;
  password_hash: string;
  nombre: string;
  cuit: string;
  domicilio: string;
  condicion_iva: string;
  logo_url: string | null;
  ultimo_numero: number;
  created_at: string;
}

export type PerfilFacturacion = Pick<
  Usuario,
  "id" | "email" | "nombre" | "cuit" | "domicilio" | "condicion_iva" | "logo_url"
>;

export interface Comprobante {
  id: string;
  user_id: string;
  numero: number;
  cliente_nombre: string;
  cliente_cuit: string | null;
  concepto: string;
  monto: number;
  fecha: string;
  created_at: string;
}
