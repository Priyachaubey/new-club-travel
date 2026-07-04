import { Document, Page, Text, View, StyleSheet, Image } from "@react-pdf/renderer";

const styles = StyleSheet.create({
  page: { padding: 40, fontFamily: "Helvetica", backgroundColor: "#0d1423", color: "#ffffff" },
  header: { flexDirection: "row", justifyContent: "space-between", alignItems: "center", marginBottom: 24, borderBottom: "1pt solid #2a3550", paddingBottom: 16 },
  brand: { fontSize: 16, fontWeight: 700, color: "#c9a84c" },
  brandSub: { fontSize: 8, color: "#8891a8", letterSpacing: 2 },
  title: { fontSize: 22, fontWeight: 700, marginBottom: 4 },
  subtitle: { fontSize: 10, color: "#8891a8", marginBottom: 20 },
  section: { marginBottom: 18 },
  sectionTitle: { fontSize: 12, fontWeight: 700, color: "#c9a84c", marginBottom: 8 },
  row: { flexDirection: "row", justifyContent: "space-between", marginBottom: 6, fontSize: 10 },
  label: { color: "#8891a8" },
  value: { color: "#ffffff" },
  dayBlock: { marginBottom: 10, paddingBottom: 10, borderBottom: "0.5pt solid #2a3550" },
  dayTitle: { fontSize: 11, fontWeight: 700, marginBottom: 3 },
  dayDetail: { fontSize: 9, color: "#b8c0d4" },
  qr: { width: 70, height: 70 },
  footer: { position: "absolute", bottom: 30, left: 40, right: 40, fontSize: 8, color: "#6b7590", textAlign: "center", borderTop: "0.5pt solid #2a3550", paddingTop: 10 },
});

export type ItineraryPdfProps = {
  bookingRef: string;
  travelerName: string;
  packageTitle: string;
  destination: string;
  startDate: string;
  endDate: string;
  travelers: number;
  inclusions: string[];
  itinerary: { day: number; title: string; detail: string }[];
  qrDataUrl: string;
};

export default function ItineraryPdf(props: ItineraryPdfProps) {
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

        <Text style={styles.title}>{props.packageTitle}</Text>
        <Text style={styles.subtitle}>
          Booking Reference {props.bookingRef} &middot; {props.destination}
        </Text>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Trip Summary</Text>
          <View style={styles.row}>
            <Text style={styles.label}>Traveler</Text>
            <Text style={styles.value}>{props.travelerName}</Text>
          </View>
          <View style={styles.row}>
            <Text style={styles.label}>Travel Dates</Text>
            <Text style={styles.value}>{props.startDate} &ndash; {props.endDate}</Text>
          </View>
          <View style={styles.row}>
            <Text style={styles.label}>Travelers</Text>
            <Text style={styles.value}>{props.travelers}</Text>
          </View>
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Day-by-Day Itinerary</Text>
          {props.itinerary.map((d) => (
            <View key={d.day} style={styles.dayBlock}>
              <Text style={styles.dayTitle}>Day {d.day}: {d.title}</Text>
              <Text style={styles.dayDetail}>{d.detail}</Text>
            </View>
          ))}
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Inclusions</Text>
          {props.inclusions.map((i) => (
            <Text key={i} style={{ fontSize: 9, color: "#b8c0d4", marginBottom: 3 }}>
              • {i}
            </Text>
          ))}
        </View>

        <Text style={styles.footer}>
          Club Radiant International &middot; info@clubradiantinternational.com &middot; 1800-547-50750{"\n"}
          Present the QR code above for verification at any partner venue.
        </Text>
      </Page>
    </Document>
  );
}
