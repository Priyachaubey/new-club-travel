import { Document, Page, Text, View, StyleSheet } from "@react-pdf/renderer";

const styles = StyleSheet.create({
  page: { padding: 40, fontFamily: "Helvetica", backgroundColor: "#0d1423", color: "#ffffff" },
  header: { marginBottom: 24, borderBottom: "1pt solid #2a3550", paddingBottom: 16 },
  brand: { fontSize: 16, fontWeight: 700, color: "#c9a84c" },
  brandSub: { fontSize: 8, color: "#8891a8", letterSpacing: 2 },
  title: { fontSize: 20, fontWeight: 700, marginTop: 12, marginBottom: 4 },
  subtitle: { fontSize: 10, color: "#8891a8", marginBottom: 20 },
  row: { flexDirection: "row", justifyContent: "space-between", marginBottom: 6, fontSize: 10 },
  label: { color: "#8891a8" },
  value: { color: "#ffffff" },
  tableHeader: { flexDirection: "row", borderBottom: "1pt solid #2a3550", paddingBottom: 6, marginTop: 16, marginBottom: 6 },
  tableRow: { flexDirection: "row", paddingVertical: 6, borderBottom: "0.5pt solid #2a3550" },
  colDesc: { flex: 3, fontSize: 9, color: "#ffffff" },
  colQty: { flex: 1, fontSize: 9, color: "#b8c0d4", textAlign: "right" },
  colPrice: { flex: 1, fontSize: 9, color: "#b8c0d4", textAlign: "right" },
  colTotal: { flex: 1, fontSize: 9, color: "#ffffff", textAlign: "right" },
  headerLabel: { fontSize: 8, color: "#8891a8", textTransform: "uppercase" },
  totalsBlock: { marginTop: 16, alignItems: "flex-end" },
  totalRow: { flexDirection: "row", justifyContent: "space-between", width: 200, marginBottom: 4, fontSize: 10 },
  grandTotal: { flexDirection: "row", justifyContent: "space-between", width: 200, marginTop: 6, paddingTop: 8, borderTop: "1pt solid #2a3550" },
  grandTotalLabel: { fontSize: 12, fontWeight: 700, color: "#ffffff" },
  grandTotalValue: { fontSize: 12, fontWeight: 700, color: "#c9a84c" },
  footer: { position: "absolute", bottom: 30, left: 40, right: 40, fontSize: 8, color: "#6b7590", textAlign: "center", borderTop: "0.5pt solid #2a3550", paddingTop: 10 },
});

export type QuotationPdfProps = {
  quotationId: string;
  title: string;
  companyName: string;
  contactName: string;
  date: string;
  validUntil: string;
  lineItems: { description: string; quantity: number; unitPrice: number; total: number }[];
  subtotal: string;
  taxAmount: string;
  total: string;
  notes?: string;
};

export default function QuotationPdf(props: QuotationPdfProps) {
  return (
    <Document>
      <Page size="A4" style={styles.page}>
        <View style={styles.header}>
          <Text style={styles.brand}>CLUB RADIANT</Text>
          <Text style={styles.brandSub}>INTERNATIONAL &middot; CORPORATE TRAVEL</Text>
          <Text style={styles.title}>{props.title}</Text>
          <Text style={styles.subtitle}>
            Quotation #{props.quotationId} &middot; {props.date} &middot; Valid until {props.validUntil}
          </Text>
        </View>

        <View style={styles.row}>
          <Text style={styles.label}>Prepared For</Text>
          <Text style={styles.value}>{props.companyName} ({props.contactName})</Text>
        </View>

        <View style={styles.tableHeader}>
          <Text style={[styles.colDesc, styles.headerLabel]}>Description</Text>
          <Text style={[styles.colQty, styles.headerLabel]}>Qty</Text>
          <Text style={[styles.colPrice, styles.headerLabel]}>Unit Price</Text>
          <Text style={[styles.colTotal, styles.headerLabel]}>Total</Text>
        </View>

        {props.lineItems.map((li, i) => (
          <View key={i} style={styles.tableRow}>
            <Text style={styles.colDesc}>{li.description}</Text>
            <Text style={styles.colQty}>{li.quantity}</Text>
            <Text style={styles.colPrice}>₹{(li.unitPrice / 100).toFixed(2)}</Text>
            <Text style={styles.colTotal}>₹{(li.total / 100).toFixed(2)}</Text>
          </View>
        ))}

        <View style={styles.totalsBlock}>
          <View style={styles.totalRow}>
            <Text style={styles.label}>Subtotal</Text>
            <Text style={styles.value}>{props.subtotal}</Text>
          </View>
          <View style={styles.totalRow}>
            <Text style={styles.label}>Tax</Text>
            <Text style={styles.value}>{props.taxAmount}</Text>
          </View>
          <View style={styles.grandTotal}>
            <Text style={styles.grandTotalLabel}>Total</Text>
            <Text style={styles.grandTotalValue}>{props.total}</Text>
          </View>
        </View>

        {props.notes && (
          <Text style={{ fontSize: 9, color: "#b8c0d4", marginTop: 20 }}>{props.notes}</Text>
        )}

        <Text style={styles.footer}>
          Club Radiant International Corporate Desk &middot; info@clubradiantinternational.com &middot; 1800-547-50750
        </Text>
      </Page>
    </Document>
  );
}
