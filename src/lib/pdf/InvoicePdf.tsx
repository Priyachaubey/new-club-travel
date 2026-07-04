import { Document, Page, Text, View, StyleSheet, Image } from "@react-pdf/renderer";

const styles = StyleSheet.create({
  page: { padding: 40, fontFamily: "Helvetica", backgroundColor: "#0d1423", color: "#ffffff" },
  header: { flexDirection: "row", justifyContent: "space-between", alignItems: "center", marginBottom: 24, borderBottom: "1pt solid #2a3550", paddingBottom: 16 },
  brand: { fontSize: 16, fontWeight: 700, color: "#c9a84c" },
  brandSub: { fontSize: 8, color: "#8891a8", letterSpacing: 2 },
  title: { fontSize: 20, fontWeight: 700, marginBottom: 4 },
  subtitle: { fontSize: 10, color: "#8891a8", marginBottom: 24 },
  section: { marginBottom: 18 },
  sectionTitle: { fontSize: 11, fontWeight: 700, color: "#c9a84c", marginBottom: 8 },
  row: { flexDirection: "row", justifyContent: "space-between", marginBottom: 6, fontSize: 10 },
  label: { color: "#8891a8" },
  value: { color: "#ffffff" },
  table: { marginTop: 10, borderTop: "0.5pt solid #2a3550" },
  tableRow: { flexDirection: "row", justifyContent: "space-between", paddingVertical: 8, borderBottom: "0.5pt solid #2a3550" },
  tableLabel: { fontSize: 10, color: "#b8c0d4" },
  tableValue: { fontSize: 10, color: "#ffffff" },
  totalRow: { flexDirection: "row", justifyContent: "space-between", paddingVertical: 12, marginTop: 6 },
  totalLabel: { fontSize: 13, fontWeight: 700, color: "#ffffff" },
  totalValue: { fontSize: 13, fontWeight: 700, color: "#c9a84c" },
  qr: { width: 60, height: 60 },
  terms: { fontSize: 7, color: "#6b7590", marginTop: 24, lineHeight: 1.5 },
  footer: { position: "absolute", bottom: 30, left: 40, right: 40, fontSize: 8, color: "#6b7590", textAlign: "center", borderTop: "0.5pt solid #2a3550", paddingTop: 10 },
});

export type InvoicePdfProps = {
  invoiceId: string;
  date: string;
  billedTo: { name: string; email: string };
  bookingRef: string;
  packageTitle: string;
  taxable: string;
  gst: string;
  total: string;
  paymentStatus: string;
  paymentMethod: string;
  qrDataUrl: string;
};

export default function InvoicePdf(props: InvoicePdfProps) {
  return (
    <Document>
      <Page size="A4" style={styles.page}>
        <View style={styles.header}>
          <View>
            <Text style={styles.brand}>CLUB RADIANT</Text>
            <Text style={styles.brandSub}>INTERNATIONAL</Text>
          </View>
          <Image src={props.qrDataUrl} style={styles.qr} />
        </View>

        <Text style={styles.title}>Tax Invoice</Text>
        <Text style={styles.subtitle}>Invoice {props.invoiceId} &middot; {props.date}</Text>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Billed To</Text>
          <View style={styles.row}>
            <Text style={styles.label}>Name</Text>
            <Text style={styles.value}>{props.billedTo.name}</Text>
          </View>
          <View style={styles.row}>
            <Text style={styles.label}>Email</Text>
            <Text style={styles.value}>{props.billedTo.email}</Text>
          </View>
          <View style={styles.row}>
            <Text style={styles.label}>Booking Reference</Text>
            <Text style={styles.value}>{props.bookingRef}</Text>
          </View>
          <View style={styles.row}>
            <Text style={styles.label}>Package</Text>
            <Text style={styles.value}>{props.packageTitle}</Text>
          </View>
        </View>

        <View style={styles.table}>
          <View style={styles.tableRow}>
            <Text style={styles.tableLabel}>Taxable Amount</Text>
            <Text style={styles.tableValue}>{props.taxable}</Text>
          </View>
          <View style={styles.tableRow}>
            <Text style={styles.tableLabel}>GST (5%)</Text>
            <Text style={styles.tableValue}>{props.gst}</Text>
          </View>
        </View>
        <View style={styles.totalRow}>
          <Text style={styles.totalLabel}>Total Paid</Text>
          <Text style={styles.totalValue}>{props.total}</Text>
        </View>

        <View style={styles.section}>
          <View style={styles.row}>
            <Text style={styles.label}>Payment Status</Text>
            <Text style={styles.value}>{props.paymentStatus}</Text>
          </View>
          <View style={styles.row}>
            <Text style={styles.label}>Payment Method</Text>
            <Text style={styles.value}>{props.paymentMethod}</Text>
          </View>
        </View>

        <Text style={styles.terms}>
          This is a system-generated tax invoice issued by Club Radiant International. GST is
          calculated at a placeholder rate of 5% — update this to reflect your registered tax
          jurisdiction before issuing invoices in production. All bookings are subject to Club
          Radiant&apos;s Terms of Service and Cancellation Policy, available at clubradiant.com/terms.
        </Text>

        <Text style={styles.footer}>
          Club Radiant International &middot; info@clubradiantinternational.com &middot; 1800-547-50750
        </Text>
      </Page>
    </Document>
  );
}
