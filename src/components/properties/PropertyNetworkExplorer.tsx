"use client";

import { useState, useEffect, useCallback, useRef } from "react";
import Image from "next/image";
import Link from "next/link";
import dynamic from "next/dynamic";
import { motion } from "framer-motion";
import { MapPin, Star, Search, Loader2 } from "lucide-react";
import { resolveImageUrl, cn } from "@/lib/utils";
import { useDebouncedValue } from "@/hooks/useDebouncedValue";
import TiltCard from "@/components/ui/TiltCard";

const PropertyWorldMap = dynamic(() => import("./PropertyWorldMap"), { ssr: false });

type Property = {
  id: string; slug: string; name: string; brand: string | null;
  city: string; country: string; tier: string; starRating: number; image: string;
};
type Facets = { total: number; tiers: { tier: string; count: number }[]; countries: { country: string; count: number }[]; cities: string[]; brands: string[] };

export default function PropertyNetworkExplorer({
  tierInfo,
}: {
  tierInfo: Record<string, { label: string; description: string }>;
}) {
  const [facets, setFacets] = useState<Facets | null>(null);
  const [activeTier, setActiveTier] = useState("PRIME");
  const [country, setCountry] = useState("");
  const [city, setCity] = useState("");
  const [brand, setBrand] = useState("");
  const [query, setQuery] = useState("");
  const debouncedQuery = useDebouncedValue(query, 300);

  const [properties, setProperties] = useState<Property[]>([]);
  const [cursor, setCursor] = useState<string | null>(null);
  const [hasMore, setHasMore] = useState(true);
  const [loading, setLoading] = useState(false);
  const sentinelRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    fetch("/api/properties/facets").then((r) => r.json()).then(setFacets);
  }, []);

  const loadPage = useCallback(
    async (reset: boolean) => {
      if (loading) return;
      setLoading(true);
      const params = new URLSearchParams();
      if (activeTier) params.set("tier", activeTier);
      if (country) params.set("country", country);
      if (city) params.set("city", city);
      if (brand) params.set("brand", brand);
      if (debouncedQuery) params.set("q", debouncedQuery);
      if (!reset && cursor) params.set("cursor", cursor);

      const res = await fetch(`/api/properties?${params.toString()}`);
      const json = await res.json();
      setProperties((prev) => (reset ? json.properties : [...prev, ...json.properties]));
      setCursor(json.nextCursor);
      setHasMore(json.hasMore);
      setLoading(false);
    },
    [activeTier, country, city, brand, debouncedQuery, cursor, loading]
  );

  // Reset and reload whenever filters change
  useEffect(() => {
    setProperties([]);
    setCursor(null);
    setHasMore(true);
    loadPage(true);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [activeTier, country, city, brand, debouncedQuery]);

  // Infinite scroll via IntersectionObserver — loads the next page only when the
  // sentinel div actually enters the viewport, not all 783 properties up front.
  useEffect(() => {
    const el = sentinelRef.current;
    if (!el) return;
    const observer = new IntersectionObserver(
      (entries) => {
        if (entries[0].isIntersecting && hasMore && !loading) {
          loadPage(false);
        }
      },
      { rootMargin: "400px" }
    );
    observer.observe(el);
    return () => observer.disconnect();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [hasMore, loading, cursor]);

  return (
    <div>
      <div className="flex flex-wrap justify-center gap-2 mb-6">
        {Object.entries(tierInfo).map(([tier, info]) => (
          <button
            key={tier}
            onClick={() => setActiveTier(tier)}
            className={cn(
              "px-5 py-2.5 rounded-full text-sm font-medium border transition-colors",
              activeTier === tier
                ? "bg-gold-500 text-navy-950 border-gold-500"
                : "text-white/60 border-white/15 hover:border-gold-500/50"
            )}
          >
            {info.label}
          </button>
        ))}
      </div>

      <p className="text-center text-white/40 text-sm mb-8 max-w-lg mx-auto">
        {tierInfo[activeTier]?.description}
      </p>

      {facets && facets.countries.length > 0 && (
        <PropertyWorldMap
          countries={facets.countries}
          activeCountry={country}
          onSelectCountry={(c) => setCountry((prev) => (prev === c ? "" : c))}
        />
      )}

      <div className="flex flex-wrap justify-center gap-3 mb-10 max-w-3xl mx-auto">
        <div className="relative flex-1 min-w-[220px]">
          <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-white/30" />
          <input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search by hotel, city, or country..."
            className="w-full bg-white/5 border border-white/10 rounded-full pl-10 pr-4 py-3 text-sm text-white placeholder:text-white/30"
          />
        </div>
        <select
          value={country}
          onChange={(e) => setCountry(e.target.value)}
          className="bg-white/5 border border-white/10 rounded-full px-4 py-3 text-sm text-white"
        >
          <option value="" className="bg-navy-900">All Countries</option>
          {facets?.countries.map((c) => (
            <option key={c.country} value={c.country} className="bg-navy-900">{c.country} ({c.count})</option>
          ))}
        </select>
        <select
          value={city}
          onChange={(e) => setCity(e.target.value)}
          className="bg-white/5 border border-white/10 rounded-full px-4 py-3 text-sm text-white"
        >
          <option value="" className="bg-navy-900">All Cities</option>
          {facets?.cities.map((c) => (
            <option key={c} value={c} className="bg-navy-900">{c}</option>
          ))}
        </select>
        <select
          value={brand}
          onChange={(e) => setBrand(e.target.value)}
          className="bg-white/5 border border-white/10 rounded-full px-4 py-3 text-sm text-white"
        >
          <option value="" className="bg-navy-900">All Brands</option>
          {facets?.brands.map((b) => (
            <option key={b} value={b} className="bg-navy-900">{b}</option>
          ))}
        </select>
      </div>

      {properties.length === 0 && !loading ? (
        <p className="text-center text-white/50 py-16">No properties match this search yet.</p>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
          {properties.map((h, i) => (
            <motion.div
              key={h.id}
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.4, delay: (i % 6) * 0.05 }}
            >
              <TiltCard maxTilt={6}>
              <Link
                href={`/properties/${h.slug}`}
                className="block glass rounded-2xl overflow-hidden border border-white/10 group"
              >
                <div className="relative h-36">
                  <Image
                    src={resolveImageUrl(h.image, "w=500&q=70")}
                    alt={h.name}
                    fill
                    loading="lazy"
                    className="object-cover transition-transform duration-500 group-hover:scale-105"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-navy-950/90 to-transparent" />
                  {h.brand && (
                    <span className="absolute top-3 left-3 glass rounded-full px-2.5 py-1 text-[10px] text-gold-300">
                      {h.brand}
                    </span>
                  )}
                </div>
                <div className="p-4">
                  <p className="text-white text-sm font-medium leading-snug mb-1.5">{h.name}</p>
                  <div className="flex items-center justify-between text-xs text-white/50">
                    <span className="flex items-center gap-1">
                      <MapPin className="w-3 h-3" /> {h.city}, {h.country}
                    </span>
                    <span className="flex items-center gap-0.5 text-gold-400">
                      {Array.from({ length: h.starRating }).map((_, idx) => (
                        <Star key={idx} className="w-3 h-3 fill-gold-400" />
                      ))}
                    </span>
                  </div>
                </div>
              </Link>
              </TiltCard>
            </motion.div>
          ))}
        </div>
      )}

      <div ref={sentinelRef} className="h-10 flex items-center justify-center mt-8">
        {loading && <Loader2 className="w-5 h-5 text-gold-400 animate-spin" />}
      </div>
    </div>
  );
}
