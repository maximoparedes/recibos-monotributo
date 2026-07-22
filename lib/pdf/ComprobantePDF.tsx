import {
  Document,
  Page,
  Text,
  View,
  Image,
  StyleSheet,
} from "@react-pdf/renderer";
import type { Comprobante, PerfilFacturacion } from "@/types";

const styles = StyleSheet.create({
  page: {
    padding: 40,
    fontSize: 11,
    fontFamily: "Helvetica",
    color: "#1a1a1a",
  },
  header: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "flex-start",
    marginBottom: 24,
    paddingBottom: 16,
    borderBottom: "1px solid #e2e2e2",
  },
  emisor: { maxWidth: "60%" },
  emisorNombre: { fontSize: 14, fontWeight: 700, marginBottom: 4 },
  logo: { width: 72, height: 72, objectFit: "contain" },
  tituloBox: { alignItems: "flex-end" },
  titulo: { fontSize: 16, fontWeight: 700, marginBottom: 4 },
  numero: { fontSize: 12, color: "#444" },
  seccion: { marginBottom: 16 },
  seccionTitulo: {
    fontSize: 9,
    textTransform: "uppercase",
    color: "#888",
    marginBottom: 4,
    letterSpacing: 0.5,
  },
  fila: { flexDirection: "row", justifyContent: "space-between" },
  tabla: { marginTop: 16, border: "1px solid #e2e2e2" },
  tablaHeader: {
    flexDirection: "row",
    backgroundColor: "#f5f5f5",
    padding: 8,
    borderBottom: "1px solid #e2e2e2",
  },
  tablaFila: { flexDirection: "row", padding: 8 },
  colConcepto: { flex: 3 },
  colMonto: { flex: 1, textAlign: "right" },
  totalBox: {
    marginTop: 12,
    flexDirection: "row",
    justifyContent: "flex-end",
  },
  totalLabel: { fontSize: 12, marginRight: 12, fontWeight: 700 },
  totalMonto: { fontSize: 14, fontWeight: 700 },
  footer: {
    position: "absolute",
    bottom: 30,
    left: 40,
    right: 40,
    fontSize: 8,
    color: "#999",
    textAlign: "center",
  },
});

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

interface ComprobantePDFProps {
  perfil: PerfilFacturacion;
  comprobante: Comprobante;
}

export function ComprobantePDF({ perfil, comprobante }: ComprobantePDFProps) {
  const numeroFormateado = String(comprobante.numero).padStart(8, "0");

  return (
    <Document
      title={`Comprobante ${numeroFormateado}`}
      author={perfil.nombre}
    >
      <Page size="A4" style={styles.page}>
        <View style={styles.header}>
          <View style={styles.emisor}>
            <Text style={styles.emisorNombre}>{perfil.nombre}</Text>
            <Text>CUIT: {perfil.cuit}</Text>
            <Text>{perfil.domicilio}</Text>
            <Text>{perfil.condicion_iva}</Text>
          </View>
          {perfil.logo_url ? (
            // eslint-disable-next-line jsx-a11y/alt-text
            <Image src={perfil.logo_url} style={styles.logo} />
          ) : null}
        </View>

        <View style={styles.tituloBox}>
          <Text style={styles.titulo}>Comprobante</Text>
          <Text style={styles.numero}>N.o {numeroFormateado}</Text>
          <Text style={styles.numero}>
            Fecha: {formatFecha(comprobante.fecha)}
          </Text>
        </View>

        <View style={[styles.seccion, { marginTop: 20 }]}>
          <Text style={styles.seccionTitulo}>Cliente</Text>
          <Text>{comprobante.cliente_nombre}</Text>
          {comprobante.cliente_cuit ? (
            <Text>CUIT: {comprobante.cliente_cuit}</Text>
          ) : null}
        </View>

        <View style={styles.tabla}>
          <View style={styles.tablaHeader}>
            <Text style={styles.colConcepto}>Concepto</Text>
            <Text style={styles.colMonto}>Monto</Text>
          </View>
          <View style={styles.tablaFila}>
            <Text style={styles.colConcepto}>{comprobante.concepto}</Text>
            <Text style={styles.colMonto}>
              {formatMonto(comprobante.monto)}
            </Text>
          </View>
        </View>

        <View style={styles.totalBox}>
          <Text style={styles.totalLabel}>Total</Text>
          <Text style={styles.totalMonto}>
            {formatMonto(comprobante.monto)}
          </Text>
        </View>

        <Text style={styles.footer}>
          Comprobante no valido como factura. Emitido por {perfil.nombre} -
          Monotributista.
        </Text>
      </Page>
    </Document>
  );
}
