import { PrismaClient } from "@prisma/client";
import bcrypt from "bcryptjs";
import {
  demoCountries,
  demoCities,
  demoDestinations,
  demoHotels,
  demoPackages,
  demoExperiences,
  demoBlogCategories,
  demoBlogPosts,
  demoTestimonials,
  demoGalleryItems,
  demoFaqs,
} from "./demo-data";
import { propertyNetwork } from "./property-network";

const prisma = new PrismaClient();

const destinations = [
  {
    slug: "maldives",
    name: "Maldives",
    tagline: "Paradise on Earth",
    description:
      "Overwater villas, turquoise lagoons, and world-class diving make the Maldives the ultimate luxury escape.",
    country: "Maldives",
    heroImage: "photo-1512453979798-5ea266f8880c",
    priceFrom: 18500000,
    rating: 4.9,
    category: ["Beaches", "Resorts"],
    featured: true,
    latitude: 3.2028,
    longitude: 73.2207,
  },
  {
    slug: "dubai",
    name: "Dubai",
    tagline: "City of Gold",
    description:
      "From desert safaris to sky-high dining, Dubai blends futuristic luxury with timeless Arabian hospitality.",
    country: "United Arab Emirates",
    heroImage: "photo-1493976040374-85c8e12f0c0e",
    priceFrom: 13500000,
    rating: 4.8,
    category: ["Cities", "Resorts"],
    featured: true,
    latitude: 25.2048,
    longitude: 55.2708,
  },
  {
    slug: "switzerland",
    name: "Switzerland",
    tagline: "Alpine Luxury",
    description:
      "Snow-capped peaks, glacier railways, and five-star chalets define this quintessential alpine escape.",
    country: "Switzerland",
    heroImage: "photo-1499856871958-5b9627545d1a",
    priceFrom: 24500000,
    rating: 4.9,
    category: ["Mountains"],
    featured: true,
    latitude: 46.8182,
    longitude: 8.2275,
  },
  {
    slug: "japan",
    name: "Japan",
    tagline: "Ancient Meets Modern",
    description:
      "Cherry blossoms, ancient temples, and neon-lit cities come together in a journey through contrasts.",
    country: "Japan",
    heroImage: "photo-1506929562872-bb421503ef21",
    priceFrom: 17500000,
    rating: 4.8,
    category: ["Culture", "Cities"],
    featured: true,
    latitude: 35.6762,
    longitude: 139.6503,
  },
  {
    slug: "bali",
    name: "Bali",
    tagline: "Island of Gods",
    description:
      "Rice terraces, ancient temples, and private villa retreats make Bali a spiritually rich luxury escape.",
    country: "Indonesia",
    heroImage: "photo-1507525428034-b723cf961d3e",
    priceFrom: 11500000,
    rating: 4.7,
    category: ["Culture", "Beaches"],
    featured: true,
    latitude: -8.3405,
    longitude: 115.092,
  },
  {
    slug: "europe",
    name: "Europe",
    tagline: "Timeless Elegance",
    description:
      "A grand tour across Europe's most iconic cities, châteaux, and Michelin-starred tables.",
    country: "Multi-country",
    heroImage: "photo-1499856871958-5b9627545d1a",
    priceFrom: 27500000,
    rating: 4.9,
    category: ["Cities", "Culture"],
    featured: true,
    latitude: 48.8566,
    longitude: 2.3522,
  },
];

const hotels = [
  { name: "The Azure Pearl Maldives", city: "Fari Islands", country: "Maldives", starRating: 5, image: "photo-1512453979798-5ea266f8880c", amenities: ["Overwater Villa", "Private Pool", "Spa", "Butler Service"] },
  { name: "Halcyon Sands Dubai", city: "Dubai", country: "UAE", starRating: 5, image: "photo-1493976040374-85c8e12f0c0e", amenities: ["Sky Suite", "Private Beach", "Chauffeured Transfer"] },
  { name: "Alpenglow Lodge Andermatt", city: "Andermatt", country: "Switzerland", starRating: 5, image: "photo-1499856871958-5b9627545d1a", amenities: ["Alpine Spa", "Fine Dining", "Ski Access"] },
  { name: "The Sakura Sanctuary Tokyo", city: "Tokyo", country: "Japan", starRating: 5, image: "photo-1506929562872-bb421503ef21", amenities: ["City View", "Onsen Spa", "Kaiseki Dining"] },
  { name: "The Emerald Canopy Ubud", city: "Ubud", country: "Indonesia", starRating: 5, image: "photo-1507525428034-b723cf961d3e", amenities: ["Rice Terrace View", "Private Villa", "Yoga Pavilion"] },
];

const packages = [
  {
    slug: "maldives-overwater-honeymoon",
    title: "Maldives Overwater Honeymoon",
    summary: "7 nights of private-villa romance above turquoise lagoons",
    description:
      "An intimate escape into overwater luxury — sunrise breakfasts on your private deck, sunset dolphin cruises, and candlelit dinners on the sandbank.",
    destinationSlug: "maldives",
    priceFrom: 18500000,
    discountPrice: 16500000,
    durationDays: 7,
    category: "HONEYMOON",
    heroVideo: "https://videos.pexels.com/video-files/4010941/4010941-uhd_2560_1440_25fps.mp4",
    images: ["photo-1512453979798-5ea266f8880c", "photo-1476514525535-07fb3b4ae5f1"],
    inclusions: ["Overwater villa", "All-inclusive dining", "Seaplane transfers", "Couples spa session", "Sunset cruise"],
    exclusions: ["International flights", "Travel insurance", "Personal expenses"],
    faqs: [
      { question: "Is the villa private?", answer: "Yes, every villa has a private plunge pool and direct lagoon access." },
      { question: "Is airport transfer included?", answer: "Seaplane transfer from Male airport is included in the package." },
    ],
    featured: true,
    hotelSlugs: ["The Azure Pearl Maldives"],
    itinerary: [
      { day: 1, title: "Arrival & Seaplane Transfer", detail: "Land in Male, transfer via scenic seaplane to your overwater villa. Evening welcome dinner on the beach." },
      { day: 2, title: "Spa & Snorkeling", detail: "Morning couples spa session, afternoon guided snorkeling over the house reef." },
      { day: 3, title: "Sandbank Picnic", detail: "Private boat to a secluded sandbank for a champagne picnic lunch." },
      { day: 4, title: "Leisure Day", detail: "Free day to enjoy your villa, water sports, or the overwater spa." },
      { day: 5, title: "Dolphin Cruise", detail: "Sunset cruise to spot spinner dolphins, followed by a private dinner on the deck." },
      { day: 6, title: "Island Exploration", detail: "Visit a local island, then relax with an evening at your villa." },
      { day: 7, title: "Departure", detail: "Final breakfast overlooking the lagoon before your seaplane transfer home." },
    ],
    reviews: [
      { authorName: "Priya & Arjun", rating: 5, comment: "Every detail was perfect — the seaplane transfer alone was worth it. Our villa host remembered our anniversary without being asked." },
    ],
  },
  {
    slug: "dubai-luxury-city-escape",
    title: "Dubai Luxury City Escape",
    summary: "5 nights of skyline views, desert adventure, and fine dining",
    description:
      "From the world's only 7-star hotel to a private desert safari under the stars, this Dubai escape blends futuristic luxury with Arabian tradition.",
    destinationSlug: "dubai",
    priceFrom: 13500000,
    durationDays: 5,
    category: "LUXURY",
    heroVideo: "https://videos.pexels.com/video-files/29743154/12785062_2560_1440_30fps.mp4",
    images: ["photo-1493976040374-85c8e12f0c0e"],
    inclusions: ["5-star hotel", "Daily breakfast", "Desert safari with BBQ dinner", "Burj Khalifa access", "Airport transfers"],
    exclusions: ["International flights", "Lunch & dinner (except Day 3)", "Visa fees"],
    faqs: [
      { question: "Is a UAE visa included?", answer: "Visa assistance is available as an add-on during checkout." },
    ],
    featured: true,
    hotelSlugs: ["Halcyon Sands Dubai"],
    itinerary: [
      { day: 1, title: "Arrival", detail: "Private transfer to your hotel, evening at leisure with skyline views." },
      { day: 2, title: "Burj Khalifa & Dubai Mall", detail: "Skip-the-line access to the observation deck, followed by shopping and the Dubai Fountain show." },
      { day: 3, title: "Desert Safari", detail: "Dune bashing, camel ride, and a BBQ dinner under the stars with live entertainment." },
      { day: 4, title: "Leisure & Marina Cruise", detail: "Free morning, evening dhow cruise along Dubai Marina." },
      { day: 5, title: "Departure", detail: "Final breakfast, transfer to the airport." },
    ],
    reviews: [
      { authorName: "Marcus Chen", rating: 5, comment: "The desert safari BBQ dinner was unforgettable, and our concierge sorted every last detail." },
    ],
  },
  {
    slug: "swiss-alps-family-adventure",
    title: "Swiss Alps Family Adventure",
    summary: "6 nights of glacier railways, alpine villages, and family fun",
    description:
      "A family-friendly journey through Switzerland's most scenic railways and mountain villages, with activities for every age.",
    destinationSlug: "switzerland",
    priceFrom: 24500000,
    durationDays: 6,
    category: "FAMILY",
    images: ["photo-1499856871958-5b9627545d1a"],
    inclusions: ["4-star alpine hotel", "Daily breakfast", "Glacier Express ticket", "Cable car passes", "Family activity guide"],
    exclusions: ["International flights", "Lunch & dinner", "Ski equipment rental"],
    faqs: [{ question: "Is this suitable for young children?", answer: "Yes, the itinerary is paced for families with children of all ages." }],
    featured: true,
    hotelSlugs: ["Alpenglow Lodge Andermatt"],
    itinerary: [
      { day: 1, title: "Arrival in Zurich", detail: "Transfer to your alpine hotel, evening welcome dinner." },
      { day: 2, title: "Glacier Express", detail: "Scenic panoramic train journey through the Alps." },
      { day: 3, title: "Mountain Village Day", detail: "Explore a traditional alpine village, cable car ride to a viewpoint." },
      { day: 4, title: "Family Activity Day", detail: "Choose from hiking, mini-golf, or a lake cruise." },
      { day: 5, title: "Leisure & Spa", detail: "Free day, optional family spa session." },
      { day: 6, title: "Departure", detail: "Final breakfast and transfer to the airport." },
    ],
    reviews: [
      { authorName: "The Whitmore Family", rating: 5, comment: "The Glacier Express was magical and the kids loved every stop along the way." },
    ],
  },
  {
    slug: "japan-cultural-discovery",
    title: "Japan Cultural Discovery",
    summary: "8 nights across Tokyo, Kyoto, and Mount Fuji",
    description:
      "Journey through ancient temples, bullet trains, and neon-lit streets on this deep dive into Japanese culture and cuisine.",
    destinationSlug: "japan",
    priceFrom: 17500000,
    durationDays: 8,
    category: "EDUCATIONAL",
    images: ["photo-1506929562872-bb421503ef21"],
    inclusions: ["4-star hotels", "Bullet train passes", "Guided temple tours", "Tea ceremony experience", "Daily breakfast"],
    exclusions: ["International flights", "Lunch & dinner", "Personal expenses"],
    faqs: [{ question: "Is an English-speaking guide included?", answer: "Yes, all guided tours are led by English-speaking local guides." }],
    hotelSlugs: ["The Sakura Sanctuary Tokyo"],
    itinerary: [
      { day: 1, title: "Arrival in Tokyo", detail: "Transfer to hotel, evening exploration of Shibuya." },
      { day: 2, title: "Tokyo Temples & Markets", detail: "Senso-ji Temple, Tsukiji Outer Market, and Asakusa district." },
      { day: 3, title: "Mount Fuji Day Trip", detail: "Scenic drive to the Fuji Five Lakes region." },
      { day: 4, title: "Bullet Train to Kyoto", detail: "Shinkansen journey, evening in Gion district." },
      { day: 5, title: "Kyoto Temples", detail: "Fushimi Inari, Kinkaku-ji, and a traditional tea ceremony." },
      { day: 6, title: "Arashiyama Bamboo Grove", detail: "Morning walk through the bamboo forest, riverside lunch." },
      { day: 7, title: "Return to Tokyo", detail: "Free afternoon for shopping in Ginza." },
      { day: 8, title: "Departure", detail: "Final breakfast and airport transfer." },
    ],
    reviews: [
      { authorName: "Sofia Reyes", rating: 5, comment: "The tea ceremony in Kyoto was a highlight — beautifully organized from start to finish." },
    ],
  },
  {
    slug: "bali-wellness-retreat",
    title: "Bali Wellness Retreat",
    summary: "5 nights of yoga, spa, and rice-terrace serenity",
    description:
      "Reconnect in Ubud's jungle sanctuary with daily yoga, holistic spa treatments, and plant-based dining.",
    destinationSlug: "bali",
    priceFrom: 11500000,
    durationDays: 5,
    category: "WEEKEND",
    images: ["photo-1507525428034-b723cf961d3e"],
    inclusions: ["Private pool villa", "Daily yoga sessions", "2 spa treatments", "Plant-based breakfast", "Airport transfers"],
    exclusions: ["International flights", "Lunch & dinner (except welcome dinner)"],
    faqs: [{ question: "Is this suitable for beginners at yoga?", answer: "Yes, all sessions are led by instructors who adapt to every level." }],
    hotelSlugs: ["The Emerald Canopy Ubud"],
    itinerary: [
      { day: 1, title: "Arrival & Welcome Dinner", detail: "Settle into your villa, evening welcome dinner overlooking the rice terraces." },
      { day: 2, title: "Sunrise Yoga & Spa", detail: "Sunrise yoga session followed by a traditional Balinese massage." },
      { day: 3, title: "Rice Terrace Trek", detail: "Guided walk through the Tegalalang rice terraces." },
      { day: 4, title: "Temple & Water Blessing", detail: "Visit a water temple for a traditional purification ceremony." },
      { day: 5, title: "Departure", detail: "Final yoga session, breakfast, and airport transfer." },
    ],
    reviews: [
      { authorName: "Elena Vos", rating: 5, comment: "Left feeling completely restored — the villa itself was reason enough to return." },
    ],
  },
  {
    slug: "europe-grand-tour",
    title: "Europe Grand Tour",
    summary: "10 nights across Paris, Rome, and the Amalfi Coast",
    description:
      "A sweeping journey through Europe's most iconic cities and coastlines, with private guides and Michelin-recommended dining.",
    destinationSlug: "europe",
    priceFrom: 27500000,
    durationDays: 10,
    category: "LUXURY",
    images: ["photo-1499856871958-5b9627545d1a"],
    inclusions: ["5-star hotels", "High-speed rail between cities", "Private city guides", "Daily breakfast", "Amalfi Coast boat tour"],
    exclusions: ["International flights", "Lunch & dinner", "Museum entry fees"],
    faqs: [{ question: "How much walking is involved?", answer: "Moderate walking is expected, with private transfers available for longer distances." }],
    featured: true,
    hotelSlugs: [],
    itinerary: [
      { day: 1, title: "Arrival in Paris", detail: "Transfer to hotel, evening Seine river cruise." },
      { day: 2, title: "Paris Icons", detail: "Eiffel Tower, Louvre, and Champs-Élysées." },
      { day: 3, title: "Versailles Day Trip", detail: "Guided tour of the Palace of Versailles." },
      { day: 4, title: "Train to Rome", detail: "High-speed rail journey, evening in Trastevere." },
      { day: 5, title: "Ancient Rome", detail: "Colosseum, Roman Forum, and Vatican Museums." },
      { day: 6, title: "Rome Leisure", detail: "Free day for shopping and exploring." },
      { day: 7, title: "Transfer to Amalfi Coast", detail: "Scenic drive to Positano." },
      { day: 8, title: "Amalfi Coast Boat Tour", detail: "Private boat tour along the coastline, stop in Capri." },
      { day: 9, title: "Positano Leisure", detail: "Free day to explore the village and beaches." },
      { day: 10, title: "Departure", detail: "Transfer to Naples airport." },
    ],
    reviews: [
      { authorName: "James & Charlotte Hale", rating: 5, comment: "Ten flawless days — the Amalfi boat tour and our Rome guide were the standouts." },
    ],
  },
];

const visaRules = [
  {
    country: "Maldives",
    visaType: "Visa on Arrival",
    processingDays: 0,
    feeAmount: 0,
    eligibilityNotes: "Most nationalities receive a free 30-day visa on arrival — no pre-approval needed.",
    requiredDocuments: ["Passport valid 6+ months", "Return/onward ticket", "Proof of accommodation"],
  },
  {
    country: "Dubai",
    visaType: "e-Visa",
    processingDays: 4,
    feeAmount: 1000000,
    eligibilityNotes: "Most nationalities require a pre-approved UAE e-Visa; some are visa-exempt.",
    requiredDocuments: ["Passport valid 6+ months", "Passport photo", "Return ticket", "Hotel booking confirmation"],
  },
  {
    country: "Switzerland",
    visaType: "Schengen (Tourist)",
    processingDays: 15,
    feeAmount: 650000,
    eligibilityNotes: "Schengen visa required for most non-EU nationalities; apply at least 3 weeks before travel.",
    requiredDocuments: ["Passport valid 3+ months beyond stay", "Passport photo", "Travel insurance (EUR 30,000 min)", "Bank statements", "Hotel booking", "Flight itinerary"],
  },
  {
    country: "Japan",
    visaType: "Tourist",
    processingDays: 5,
    feeAmount: 250000,
    eligibilityNotes: "Many nationalities are visa-exempt for short stays; others require a standard tourist visa.",
    requiredDocuments: ["Passport valid 6+ months", "Passport photo", "Flight itinerary", "Hotel booking", "Bank statement"],
  },
  {
    country: "Indonesia",
    visaType: "Visa on Arrival",
    processingDays: 0,
    feeAmount: 300000,
    eligibilityNotes: "Visa on arrival available for most nationalities for stays up to 30 days, extendable once.",
    requiredDocuments: ["Passport valid 6+ months", "Return/onward ticket"],
  },
  {
    country: "Multi-country",
    visaType: "Schengen (Tourist)",
    processingDays: 15,
    feeAmount: 650000,
    eligibilityNotes: "A single Schengen visa covers travel across all participating European countries.",
    requiredDocuments: ["Passport valid 3+ months beyond stay", "Passport photo", "Travel insurance", "Bank statements", "Confirmed itinerary"],
  },
];

const blogCategories = [
  { slug: "destination-guides", name: "Destination Guides" },
  { slug: "travel-tips", name: "Travel Tips" },
  { slug: "luxury-living", name: "Luxury Living" },
];

const blogTags = ["Maldives", "Honeymoon", "Family Travel", "Visa Guide", "Luxury"].map((name) => ({
  slug: name.toLowerCase().replace(/\s+/g, "-"),
  name,
}));

const blogPosts = [
  {
    slug: "maldives-overwater-villa-guide",
    title: "The Complete Guide to Overwater Villas in the Maldives",
    excerpt: "Everything you need to know before booking your first overwater stay — from tides to sunset timing.",
    content:
      "<p>There's nothing quite like waking up to the sound of water beneath your floor. Overwater villas remain the Maldives' signature experience, but not all villas are created equal.</p><h2>Choosing the right reef</h2><p>House reef quality varies dramatically between atolls — ask your travel advisor for current snorkeling conditions before booking.</p><h2>Best time to visit</h2><p>The dry season from November to April offers the calmest seas and clearest water for villa photography and snorkeling alike.</p>",
    coverImage: "photo-1512453979798-5ea266f8880c",
    categorySlug: "destination-guides",
    tagSlugs: ["maldives", "luxury"],
    status: "PUBLISHED",
    featured: true,
  },
  {
    slug: "planning-a-multigenerational-family-trip",
    title: "Planning a Multigenerational Family Trip That Actually Works",
    excerpt: "Balancing grandparents, teenagers, and toddlers on one itinerary — our concierge team's field-tested approach.",
    content:
      "<p>The hardest part of family travel isn't the destination — it's the pacing. Every generation has different energy levels and interests.</p><h2>Build in flex days</h2><p>Leave at least one unscheduled day per week for spontaneous rest or exploration.</p><h2>Separate but connected accommodation</h2><p>Villas with connecting suites let everyone have privacy while staying close for shared meals.</p>",
    coverImage: "photo-1499856871958-5b9627545d1a",
    categorySlug: "travel-tips",
    tagSlugs: ["family-travel"],
    status: "PUBLISHED",
    featured: false,
  },
  {
    slug: "schengen-visa-what-changed",
    title: "Schengen Visa Applications: What Changed This Year",
    excerpt: "A quick primer on processing times, required documents, and how to avoid common rejection reasons.",
    content:
      "<p>Schengen visa processing has tightened in recent seasons, with more consulates requesting proof of accommodation for the full length of stay.</p><h2>Common rejection reasons</h2><p>Insufficient travel insurance coverage and unclear financial documentation remain the top two causes of rejection our clients report.</p>",
    coverImage: "photo-1493976040374-85c8e12f0c0e",
    categorySlug: "travel-tips",
    tagSlugs: ["visa-guide"],
    status: "PUBLISHED",
    featured: false,
  },
];

const galleryItems = [
  { type: "PHOTO", url: "photo-1512453979798-5ea266f8880c", caption: "Overwater villas at sunset", category: "Beaches", width: 4, height: 5, featured: true },
  { type: "PHOTO", url: "photo-1476514525535-07fb3b4ae5f1", caption: "Private pool villa, Bali", category: "Resorts", width: 4, height: 3 },
  { type: "PHOTO", url: "photo-1493976040374-85c8e12f0c0e", caption: "Dubai skyline at dusk", category: "Cities", width: 4, height: 5 },
  { type: "PHOTO", url: "photo-1499856871958-5b9627545d1a", caption: "Alpine peaks, Switzerland", category: "Mountains", width: 4, height: 4 },
  { type: "PHOTO", url: "photo-1506929562872-bb421503ef21", caption: "Temple gates, Kyoto", category: "Culture", width: 4, height: 5 },
  { type: "PHOTO", url: "photo-1469521669194-babb45599def", caption: "Rice terraces, Ubud", category: "Culture", width: 4, height: 3 },
  { type: "PHOTO", url: "photo-1464822759023-fed622ff2c3b", caption: "Golden hour over the lagoon", category: "Beaches", width: 4, height: 5, featured: true },
  { type: "PHOTO", url: "photo-1507525428034-b723cf961d3e", caption: "Tropical island aerial", category: "Beaches", width: 4, height: 4 },
  { type: "VIDEO", url: "https://videos.pexels.com/video-files/4010941/4010941-uhd_2560_1440_25fps.mp4", thumbnailUrl: "photo-1507525428034-b723cf961d3e", caption: "Maldives cinematic flythrough", category: "Destination Films", width: 16, height: 9, featured: true },
  { type: "VIDEO", url: "https://videos.pexels.com/video-files/29743154/12785062_2560_1440_30fps.mp4", thumbnailUrl: "photo-1493976040374-85c8e12f0c0e", caption: "Dubai by night", category: "Destination Films", width: 16, height: 9 },
  { type: "REEL", url: "https://videos.pexels.com/video-files/4010941/4010941-uhd_2560_1440_25fps.mp4", thumbnailUrl: "photo-1512453979798-5ea266f8880c", caption: "60 seconds in the Maldives", category: "Travel Reels", width: 9, height: 16 },
  { type: "PHOTO", url: "photo-1494790108377-be9c29b29330", caption: "Victoria & the Santorini sunset", category: "Customer Stories", width: 4, height: 5 },
];

const continents = [
  { slug: "asia", name: "Asia" },
  { slug: "europe", name: "Europe" },
  { slug: "africa", name: "Africa" },
  { slug: "north-america", name: "North America" },
  { slug: "south-america", name: "South America" },
  { slug: "oceania", name: "Oceania" },
];

const countries = [
  { slug: "maldives", name: "Maldives", continentSlug: "asia", currency: "MVR", languages: ["Dhivehi", "English"] },
  { slug: "uae", name: "United Arab Emirates", continentSlug: "asia", currency: "AED", languages: ["Arabic", "English"] },
  { slug: "switzerland", name: "Switzerland", continentSlug: "europe", currency: "CHF", languages: ["German", "French", "Italian"] },
  { slug: "japan", name: "Japan", continentSlug: "asia", currency: "JPY", languages: ["Japanese"] },
  { slug: "indonesia", name: "Indonesia", continentSlug: "asia", currency: "IDR", languages: ["Indonesian"] },
  { slug: "france", name: "France", continentSlug: "europe", currency: "EUR", languages: ["French"] },
  { slug: "italy", name: "Italy", continentSlug: "europe", currency: "EUR", languages: ["Italian"] },
  { slug: "thailand", name: "Thailand", continentSlug: "asia", currency: "THB", languages: ["Thai"] },
  { slug: "singapore", name: "Singapore", continentSlug: "asia", currency: "SGD", languages: ["English", "Mandarin", "Malay", "Tamil"] },
  { slug: "south-africa", name: "South Africa", continentSlug: "africa", currency: "ZAR", languages: ["English", "Afrikaans", "Zulu"] },
  { slug: "usa", name: "United States", continentSlug: "north-america", currency: "USD", languages: ["English"] },
  { slug: "australia", name: "Australia", continentSlug: "oceania", currency: "AUD", languages: ["English"] },
];

const destinationCategories = [
  { slug: "beaches", name: "Beaches" },
  { slug: "cities", name: "Cities" },
  { slug: "culture", name: "Culture" },
  { slug: "mountains", name: "Mountains" },
  { slug: "resorts", name: "Resorts" },
  { slug: "wellness", name: "Wellness" },
];

const experienceCategories = [
  { slug: "adventure", name: "Adventure" },
  { slug: "luxury", name: "Luxury" },
  { slug: "romantic", name: "Romantic" },
  { slug: "family", name: "Family" },
  { slug: "corporate", name: "Corporate" },
  { slug: "wildlife", name: "Wildlife" },
  { slug: "camping", name: "Camping" },
  { slug: "scuba-diving", name: "Scuba Diving" },
  { slug: "paragliding", name: "Paragliding" },
  { slug: "river-rafting", name: "River Rafting" },
  { slug: "safari", name: "Safari" },
  { slug: "cruise", name: "Cruise" },
  { slug: "private-yacht", name: "Private Yacht" },
  { slug: "luxury-train", name: "Luxury Train" },
  { slug: "helicopter-ride", name: "Helicopter Ride" },
  { slug: "sky-diving", name: "Sky Diving" },
  { slug: "snow-activities", name: "Snow Activities" },
  { slug: "festival-experience", name: "Festival Experience" },
  { slug: "food-experience", name: "Food Experience" },
  { slug: "spa-wellness", name: "Spa & Wellness" },
];

const experiences = [
  { slug: "maldives-scuba-diving", title: "Maldives Reef Scuba Diving", summary: "Guided dive through vibrant coral reefs and manta ray cleaning stations.", description: "<p>Explore the Maldives' celebrated house reefs with a certified dive master, spotting manta rays, reef sharks, and technicolor coral gardens.</p>", categorySlug: "scuba-diving", destinationSlug: "maldives", heroImage: "photo-1544551763-46a013bb70d5", priceFrom: 850000, durationHours: 3, featured: true },
  { slug: "maldives-private-yacht", title: "Private Sunset Yacht Charter", summary: "A private yacht charter across the atolls at golden hour.", description: "<p>Sail across the Maldivian atolls on a private yacht as the sun sets, with champagne service and a dedicated crew.</p>", categorySlug: "private-yacht", destinationSlug: "maldives", heroImage: "photo-1540946485063-a40da27545f8", priceFrom: 1200000, durationHours: 4, featured: true },
  { slug: "dubai-helicopter-tour", title: "Dubai Skyline Helicopter Tour", summary: "A 20-minute helicopter flight over the Palm Jumeirah and Burj Khalifa.", description: "<p>See Dubai's iconic skyline — the Palm, Burj Khalifa, and coastline — from a private helicopter tour.</p>", categorySlug: "helicopter-ride", destinationSlug: "dubai", heroImage: "photo-1512632578888-169bbbc64f33", priceFrom: 950000, durationHours: 1, featured: true },
  { slug: "dubai-desert-safari", title: "Luxury Desert Safari", summary: "Dune bashing, camel riding, and a private BBQ dinner under the stars.", description: "<p>An evening desert safari with dune bashing, falconry displays, and a private candlelit BBQ dinner in the dunes.</p>", categorySlug: "safari", destinationSlug: "dubai", heroImage: "photo-1451337516015-6b6e9a44a8a3", priceFrom: 450000, durationHours: 5 },
  { slug: "swiss-alps-snow-activities", title: "Swiss Alps Ski & Snow Day", summary: "A full day of skiing and snow activities in the Swiss Alps.", description: "<p>Hit the slopes of the Swiss Alps with a private ski instructor, followed by an alpine lunch with mountain views.</p>", categorySlug: "snow-activities", destinationSlug: "switzerland", heroImage: "photo-1551698618-1dfe5d97d256", priceFrom: 680000, durationHours: 6 },
  { slug: "japan-food-experience", title: "Kyoto Kaiseki Food Journey", summary: "A multi-course traditional Japanese kaiseki dining experience.", description: "<p>Experience Japan's refined kaiseki cuisine over a multi-course dinner guided by a local culinary expert.</p>", categorySlug: "food-experience", destinationSlug: "japan", heroImage: "photo-1579027989536-b7b1f875659b", priceFrom: 320000, durationHours: 3, featured: true },
  { slug: "bali-spa-wellness", title: "Ubud Jungle Spa Retreat", summary: "A full-day spa and wellness retreat overlooking the rice terraces.", description: "<p>A day of holistic wellness in Ubud — traditional Balinese massage, a flower bath, and a plant-based lunch.</p>", categorySlug: "spa-wellness", destinationSlug: "bali", heroImage: "photo-1540555700478-4be289fbecef", priceFrom: 280000, durationHours: 4 },
  { slug: "europe-luxury-train", title: "Alpine Luxury Train Journey", summary: "A scenic luxury rail journey through the Swiss and Italian Alps.", description: "<p>Ride one of Europe's most scenic rail routes in a luxury carriage, with panoramic windows across the Alps.</p>", categorySlug: "luxury-train", destinationSlug: "europe", heroImage: "photo-1516900557549-41557d405adf", priceFrom: 540000, durationHours: 8 },
];

const testimonials = [
  {
    name: "Victoria Ashford",
    title: "CEO, Ashford Capital",
    location: "Santorini, Greece",
    quote:
      "Club Radiant transformed our anniversary trip into something truly magical. The attention to detail at every step was extraordinary — from the private villa in Santorini to the helicopter tour, everything was flawless.",
    avatar: "photo-1494790108377-be9c29b29330",
    rating: 5,
    featured: true,
  },
];

async function main() {
  const adminPasswordHash = await bcrypt.hash("Admin@12345", 12);
  const admin = await prisma.user.upsert({
    where: { email: "admin@clubradiant.com" },
    update: {},
    create: {
      email: "admin@clubradiant.com",
      name: "Club Radiant Admin",
      passwordHash: adminPasswordHash,
      role: "ADMIN",
      membershipTier: "PLATINUM",
    },
  });

  const continentIdBySlug: Record<string, string> = {};
  for (const c of continents) {
    const rec = await prisma.continent.upsert({ where: { slug: c.slug }, update: c, create: c });
    continentIdBySlug[c.slug] = rec.id;
  }

  const countryIdBySlug: Record<string, string> = {};
  for (const c of countries) {
    const { continentSlug, ...data } = c;
    const rec = await prisma.country.upsert({
      where: { slug: c.slug },
      update: { ...data, continentId: continentIdBySlug[continentSlug] },
      create: { ...data, continentId: continentIdBySlug[continentSlug] },
    });
    countryIdBySlug[c.slug] = rec.id;
  }

  const destCategoryIdBySlug: Record<string, string> = {};
  for (const c of destinationCategories) {
    const rec = await prisma.destinationCategory.upsert({ where: { slug: c.slug }, update: c, create: c });
    destCategoryIdBySlug[c.slug] = rec.id;
  }

  // Maps each seeded destination slug to its structured country + category slugs
  // (kept separate from the `destinations` array above so existing display fields
  // stay untouched — this only adds the new structured taxonomy links).
  const destinationTaxonomy: Record<string, { countrySlug: string; categorySlugs: string[] }> = {
    maldives: { countrySlug: "maldives", categorySlugs: ["beaches", "resorts"] },
    dubai: { countrySlug: "uae", categorySlugs: ["cities", "resorts"] },
    switzerland: { countrySlug: "switzerland", categorySlugs: ["mountains"] },
    japan: { countrySlug: "japan", categorySlugs: ["culture", "cities"] },
    bali: { countrySlug: "indonesia", categorySlugs: ["culture", "beaches"] },
    europe: { countrySlug: "france", categorySlugs: ["cities", "culture"] },
  };

  for (const d of destinations) {
    await prisma.destination.upsert({
      where: { slug: d.slug },
      update: d,
      create: d,
    });
  }

  for (const [slug, tax] of Object.entries(destinationTaxonomy)) {
    const dest = await prisma.destination.findUnique({ where: { slug } });
    if (!dest) continue;
    await prisma.destination.update({
      where: { id: dest.id },
      data: { countryId: countryIdBySlug[tax.countrySlug] },
    });
    for (const catSlug of tax.categorySlugs) {
      const categoryId = destCategoryIdBySlug[catSlug];
      if (!categoryId) continue;
      await prisma.destinationCategoryOnDestination.upsert({
        where: { destinationId_categoryId: { destinationId: dest.id, categoryId } },
        update: {},
        create: { destinationId: dest.id, categoryId },
      });
    }
  }

  const expCategoryIdBySlug: Record<string, string> = {};
  for (const c of experienceCategories) {
    const rec = await prisma.experienceCategory.upsert({ where: { slug: c.slug }, update: c, create: c });
    expCategoryIdBySlug[c.slug] = rec.id;
  }

  for (const e of experiences) {
    const { categorySlug, destinationSlug, ...data } = e;
    const destination = destinationSlug ? await prisma.destination.findUnique({ where: { slug: destinationSlug } }) : null;
    await prisma.experience.upsert({
      where: { slug: e.slug },
      update: { ...data, categoryId: expCategoryIdBySlug[categorySlug], destinationId: destination?.id },
      create: { ...data, categoryId: expCategoryIdBySlug[categorySlug], destinationId: destination?.id },
    });
  }

  for (const t of testimonials) {
    const exists = await prisma.testimonial.findFirst({ where: { name: t.name } });
    if (!exists) await prisma.testimonial.create({ data: t });
  }

  const hotelIdByName: Record<string, string> = {};
  for (const h of hotels) {
    const existing = await prisma.hotel.findFirst({ where: { name: h.name } });
    const slug = h.name.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/(^-|-$)/g, "");
    const record = existing ?? (await prisma.hotel.create({ data: { ...h, slug } }));
    hotelIdByName[h.name] = record.id;
  }

  for (const p of packages) {
    const destination = await prisma.destination.findUnique({ where: { slug: p.destinationSlug } });
    if (!destination) continue;

    const { destinationSlug, hotelSlugs, itinerary, reviews, ...packageData } = p;

    const pkg = await prisma.package.upsert({
      where: { slug: p.slug },
      update: {
        ...packageData,
        category: packageData.category as never,
        destinationId: destination.id,
      },
      create: {
        ...packageData,
        category: packageData.category as never,
        destinationId: destination.id,
      },
    });

    for (const day of itinerary) {
      await prisma.itineraryDay.upsert({
        where: { packageId_day: { packageId: pkg.id, day: day.day } },
        update: day,
        create: { ...day, packageId: pkg.id },
      });
    }

    for (const hotelName of hotelSlugs) {
      const hotelId = hotelIdByName[hotelName];
      if (!hotelId) continue;
      await prisma.packageHotel.upsert({
        where: { packageId_hotelId: { packageId: pkg.id, hotelId } },
        update: { nights: p.durationDays - 1 },
        create: { packageId: pkg.id, hotelId, nights: p.durationDays - 1 },
      });
    }

    const existingReviews = await prisma.review.count({ where: { packageId: pkg.id } });
    if (existingReviews === 0) {
      for (const r of reviews) {
        await prisma.review.create({ data: { ...r, packageId: pkg.id } });
      }
    }
  }

  for (const v of visaRules) {
    await prisma.visaCountryRule.upsert({
      where: { country: v.country },
      update: v,
      create: v,
    });
  }

  await prisma.coupon.upsert({
    where: { code: "WELCOME10" },
    update: {},
    create: { code: "WELCOME10", type: "PERCENT", value: 10, active: true },
  });

  const categoryIdBySlug: Record<string, string> = {};
  for (const c of blogCategories) {
    const cat = await prisma.blogCategory.upsert({ where: { slug: c.slug }, update: c, create: c });
    categoryIdBySlug[c.slug] = cat.id;
  }

  const tagIdBySlug: Record<string, string> = {};
  for (const t of blogTags) {
    const tag = await prisma.blogTag.upsert({ where: { slug: t.slug }, update: t, create: t });
    tagIdBySlug[t.slug] = tag.id;
  }

  for (const p of blogPosts) {
    const { categorySlug, tagSlugs, ...postData } = p;
    const post = await prisma.blogPost.upsert({
      where: { slug: p.slug },
      update: {
        ...postData,
        status: postData.status as never,
        authorId: admin.id,
        categoryId: categoryIdBySlug[categorySlug],
        publishedAt: postData.status === "PUBLISHED" ? new Date() : null,
      },
      create: {
        ...postData,
        status: postData.status as never,
        authorId: admin.id,
        categoryId: categoryIdBySlug[categorySlug],
        publishedAt: postData.status === "PUBLISHED" ? new Date() : null,
      },
    });

    for (const tagSlug of tagSlugs) {
      const tagId = tagIdBySlug[tagSlug];
      if (!tagId) continue;
      await prisma.blogPostTag.upsert({
        where: { postId_tagId: { postId: post.id, tagId } },
        update: {},
        create: { postId: post.id, tagId },
      });
    }
  }

  const existingGalleryCount = await prisma.galleryItem.count();
  if (existingGalleryCount === 0) {
    await prisma.galleryItem.createMany({
      data: galleryItems.map((g) => ({ ...g, type: g.type as never })),
    });
  }

  // ---------- Fictional demo dataset (25 countries, 80+ cities, 60 destinations, ----------
  // ---------- 120 hotels, 50 packages, 80 experiences, 50 blogs, 50 testimonials, ----------
  // ---------- 300 gallery items) — see prisma/demo-data.ts for the full generator notes. ----------
  const demoCountryIdBySlug: Record<string, string> = {};
  for (const c of demoCountries) {
    const rec = await prisma.country.upsert({
      where: { slug: c.slug },
      update: { name: c.name, continentId: continentIdBySlug[c.continentSlug], currency: c.currency, languages: c.languages },
      create: { slug: c.slug, name: c.name, continentId: continentIdBySlug[c.continentSlug], currency: c.currency, languages: c.languages },
    });
    demoCountryIdBySlug[c.slug] = rec.id;
  }

  for (const city of demoCities) {
    const countryId = demoCountryIdBySlug[city.countrySlug];
    if (!countryId) continue;
    const exists = await prisma.city.findFirst({ where: { name: city.name } });
    if (!exists) {
      await prisma.city.create({ data: { name: city.name, stateId: null } });
    }
  }

  const demoDestIdBySlug: Record<string, string> = {};
  for (const d of demoDestinations) {
    const rec = await prisma.destination.upsert({
      where: { slug: d.slug },
      update: {
        name: d.name, tagline: d.tagline, description: d.description, country: d.country,
        countryId: demoCountryIdBySlug[d.countrySlug], heroImage: d.heroImage, priceFrom: d.priceFrom,
        category: d.category, featured: d.featured,
      },
      create: {
        slug: d.slug, name: d.name, tagline: d.tagline, description: d.description, country: d.country,
        countryId: demoCountryIdBySlug[d.countrySlug], heroImage: d.heroImage, priceFrom: d.priceFrom,
        category: d.category, featured: d.featured,
      },
    });
    demoDestIdBySlug[d.slug] = rec.id;
  }

  const demoHotelsByDestSlug: Record<string, string[]> = {};
  for (const h of demoHotels) {
    const existing = await prisma.hotel.findFirst({ where: { name: h.name } });
    const slug = `${h.name}-${h.city}`.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/(^-|-$)/g, "");
    const rec = existing ?? (await prisma.hotel.create({
      data: { slug, name: h.name, city: h.city, country: h.country, starRating: h.starRating, image: h.image, amenities: h.amenities },
    }));
    (demoHotelsByDestSlug[h.destSlug] ??= []).push(rec.id);
  }

  for (const p of demoPackages) {
    const destId = demoDestIdBySlug[p.destinationSlug];
    if (!destId) continue;
    const pkg = await prisma.package.upsert({
      where: { slug: p.slug },
      update: {
        title: p.title, summary: p.summary, description: p.description, destinationId: destId,
        priceFrom: p.priceFrom, durationDays: p.durationDays, category: p.category as never,
        images: p.images, inclusions: p.inclusions, exclusions: p.exclusions, featured: p.featured,
      },
      create: {
        slug: p.slug, title: p.title, summary: p.summary, description: p.description, destinationId: destId,
        priceFrom: p.priceFrom, durationDays: p.durationDays, category: p.category as never,
        images: p.images, inclusions: p.inclusions, exclusions: p.exclusions, featured: p.featured,
      },
    });

    // Link one hotel from the same destination, if any were seeded there.
    const candidateHotelIds = demoHotelsByDestSlug[p.destinationSlug];
    if (candidateHotelIds?.length) {
      const hotelId = candidateHotelIds[0];
      await prisma.packageHotel.upsert({
        where: { packageId_hotelId: { packageId: pkg.id, hotelId } },
        update: {},
        create: { packageId: pkg.id, hotelId, nights: Math.max(1, p.durationDays - 1) },
      });
    }
  }

  for (const e of demoExperiences) {
    const destId = demoDestIdBySlug[e.destinationSlug];
    const categoryId = expCategoryIdBySlug[e.categorySlug];
    if (!categoryId) continue;
    await prisma.experience.upsert({
      where: { slug: e.slug },
      update: {
        title: e.title, summary: e.summary, description: e.description, categoryId,
        destinationId: destId, heroImage: e.heroImage, priceFrom: e.priceFrom,
        durationHours: e.durationHours, featured: e.featured,
      },
      create: {
        slug: e.slug, title: e.title, summary: e.summary, description: e.description, categoryId,
        destinationId: destId, heroImage: e.heroImage, priceFrom: e.priceFrom,
        durationHours: e.durationHours, featured: e.featured, images: [],
      },
    });
  }

  const demoBlogCategoryIdBySlug: Record<string, string> = {};
  for (const c of demoBlogCategories) {
    const rec = await prisma.blogCategory.upsert({ where: { slug: c.slug }, update: c, create: c });
    demoBlogCategoryIdBySlug[c.slug] = rec.id;
  }

  for (const b of demoBlogPosts) {
    const categoryId = demoBlogCategoryIdBySlug[b.categorySlug] ?? Object.values(demoBlogCategoryIdBySlug)[0];
    await prisma.blogPost.upsert({
      where: { slug: b.slug },
      update: {
        title: b.title, excerpt: b.excerpt, content: b.content, coverImage: b.coverImage,
        categoryId, status: b.status, featured: b.featured, authorId: admin.id,
        publishedAt: b.status === "PUBLISHED" ? new Date() : null,
      },
      create: {
        slug: b.slug, title: b.title, excerpt: b.excerpt, content: b.content, coverImage: b.coverImage,
        categoryId, status: b.status, featured: b.featured, authorId: admin.id,
        publishedAt: b.status === "PUBLISHED" ? new Date() : null,
      },
    });
  }

  const existingDemoTestimonials = await prisma.testimonial.count();
  if (existingDemoTestimonials < 5) {
    await prisma.testimonial.createMany({ data: demoTestimonials });
  }

  const existingDemoGallery = await prisma.galleryItem.count();
  if (existingDemoGallery < 20) {
    await prisma.galleryItem.createMany({
      data: demoGalleryItems.map((g) => ({ ...g, type: g.type as never })),
    });
  }

  const existingFaqCount = await prisma.faq.count();
  if (existingFaqCount === 0) {
    await prisma.faq.createMany({
      data: demoFaqs.map((f, i) => ({ ...f, sortOrder: i })),
    });
  }

  // Real property partner network (Prime/Regalia/Imperial/International), transcribed
  // from the client's actual Property List PDF — see prisma/property-network.ts.
  const existingPropertyCount = await prisma.hotel.count({ where: { slug: propertyNetwork[0]?.slug } });
  if (existingPropertyCount === 0) {
    for (const p of propertyNetwork) {
      const destination = await prisma.destination.findFirst({
        where: { name: { equals: p.city, mode: "insensitive" } },
      });
      await prisma.hotel.upsert({
        where: { slug: p.slug },
        update: {},
        create: {
          slug: p.slug, name: p.name, brand: p.brand, city: p.city, country: p.country,
          tier: p.tier as never, starRating: p.starRating, image: p.image, gallery: p.gallery,
          amenities: p.amenities, destinationId: destination?.id,
        },
      });
    }
  }

  console.log(
    `Seeded demo dataset: ${demoCountries.length} countries, ${demoCities.length} cities, ${demoDestinations.length} destinations, ${demoHotels.length} hotels, ${demoPackages.length} packages, ${demoExperiences.length} experiences, ${demoBlogPosts.length} blog posts, ${demoTestimonials.length} testimonials, ${demoGalleryItems.length} gallery items, ${demoFaqs.length} FAQs, ${propertyNetwork.length} real property network hotels.`
  );

  console.log(
    `Seeded admin user (admin@clubradiant.com), ${continents.length} continents, ${countries.length} countries, ${destinationCategories.length} destination categories, ${destinations.length} destinations, ${packages.length} packages, ${hotels.length} hotels, ${experienceCategories.length} experience categories, ${experiences.length} experiences, ${blogPosts.length} blog posts, ${testimonials.length} testimonials.`
  );
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(() => prisma.$disconnect());
