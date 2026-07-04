/**
 * Real brand contact details, sourced from the Club Radiant International business card.
 * Single source of truth — Navbar, Footer, Contact page, and emails all import from here
 * instead of hardcoding values, so updating contact info means editing one file.
 */
export const BRAND = {
  name: "Club Radiant",
  fullName: "Club Radiant International",
  phone: "1800-547-50750",
  phoneHref: "tel:180054750750",
  email: "info@clubradiantinternational.com",
  website: "www.clubradiant.com",
  address: {
    line1: "528/ The Boulevard, Near Pratham Circle",
    line2: "Gallaria Street, Green City Pal Road",
    line3: "Adajan, Surat, Gujarat 394510",
    full: "528/ The Boulevard, Near Pratham Circle, Gallaria Street, Green City Pal Road, Adajan, Surat, Gujarat 394510",
  },
} as const;

/** Currency: prices are stored as integer paise everywhere in the schema (unchanged),
 * but displayed in Indian Rupees with proper lakh/crore comma grouping. */
export function formatINR(amountInPaise: number) {
  return `₹${(amountInPaise / 100).toLocaleString("en-IN")}`;
}
