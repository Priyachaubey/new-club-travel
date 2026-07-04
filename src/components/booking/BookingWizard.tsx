"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Image from "next/image";
import { motion, AnimatePresence } from "framer-motion";
import { Loader2, Check, Shield, Plane, Car, FileCheck, QrCode } from "lucide-react";
import { cn } from "@/lib/utils";

type PkgSummary = {
  slug: string;
  title: string;
  destinationName: string;
  heroImage: string;
  priceFrom: number;
  discountPrice: number | null;
  durationDays: number;
  maxTravelers: number;
};

type PaymentMethod = "wallet" | "stripe" | "razorpay" | "phonepe" | "paytm" | "upi";

const ADD_ON_OPTIONS = [
  { key: "insurance", label: "Travel Insurance", price: 4500, icon: Shield },
  { key: "visa", label: "Visa Assistance", price: 12000, icon: FileCheck },
  { key: "flight", label: "Flight Booking", price: 65000, icon: Plane },
  { key: "transfer", label: "Airport Transfer", price: 3500, icon: Car },
] as const;

const STEPS = ["Traveler Details", "Add-ons", "Payment", "Confirm"];

export default function BookingWizard({
  pkg,
  walletBalance,
}: {
  pkg: PkgSummary;
  walletBalance: number;
}) {
  const router = useRouter();
  const [step, setStep] = useState(0);
  const [travelers, setTravelers] = useState(2);
  const [startDate, setStartDate] = useState("");
  const [addOns, setAddOns] = useState<Record<string, boolean>>({});
  const [couponCode, setCouponCode] = useState("");
  const [giftCardCode, setGiftCardCode] = useState("");
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>("stripe");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [upiQr, setUpiQr] = useState<{ qrDataUrl: string; upiLink: string; bookingId: string } | null>(null);

  const basePrice = pkg.discountPrice ?? pkg.priceFrom;
  const packageSubtotal = basePrice * travelers;
  const addOnSubtotal = ADD_ON_OPTIONS.reduce(
    (sum, o) => sum + (addOns[o.key] ? o.price * travelers : 0),
    0
  );
  const estimatedTotal = packageSubtotal + addOnSubtotal;

  const canProceedStep0 = travelers >= 1 && travelers <= pkg.maxTravelers && !!startDate;
  const canPayWithWallet = walletBalance >= estimatedTotal;

  const handleSubmit = async () => {
    setLoading(true);
    setError(null);
    const res = await fetch("/api/bookings", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        packageSlug: pkg.slug,
        travelers,
        startDate,
        addOns,
        couponCode: couponCode || undefined,
        giftCardCode: giftCardCode || undefined,
        paymentMethod,
      }),
    });
    const json = await res.json();
    setLoading(false);

    if (!res.ok) {
      setError(json.error || "Something went wrong");
      return;
    }

    // PhonePe — simple redirect
    if (json.redirectUrl && paymentMethod === "phonepe") {
      window.location.href = json.redirectUrl;
      return;
    }

    // Paytm — signed auto-submit form POST
    if (json.redirectUrl && paymentMethod === "paytm" && json.formParams) {
      const form = document.createElement("form");
      form.method = "POST";
      form.action = json.redirectUrl;
      Object.entries(json.formParams).forEach(([key, value]) => {
        const input = document.createElement("input");
        input.type = "hidden";
        input.name = key;
        input.value = String(value);
        form.appendChild(input);
      });
      document.body.appendChild(form);
      form.submit();
      return;
    }

    // UPI — show QR / deep link, wait for admin confirmation
    if (json.redirectUrl && paymentMethod === "upi" && json.qrDataUrl) {
      setUpiQr({ qrDataUrl: json.qrDataUrl, upiLink: json.redirectUrl, bookingId: json.booking.id });
      return;
    }

    router.push(`/booking/confirmation/${json.booking.id}`);
  };

  if (upiQr) {
    return (
      <div className="glass rounded-2xl p-8 sm:p-10 text-center">
        <QrCode className="w-8 h-8 text-gold-400 mx-auto mb-4" />
        <h2 className="font-display text-xl font-bold text-white mb-2">Scan to Pay via UPI</h2>
        <p className="text-white/50 text-sm mb-6">
          Scan with Google Pay, PhonePe, Paytm, or any UPI app. Your booking confirms once
          our team verifies receipt — you&apos;ll get a notification within a few hours.
        </p>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={upiQr.qrDataUrl} alt="UPI payment QR code" className="w-48 h-48 bg-white rounded-xl p-3 mx-auto mb-6" />
        <a
          href={upiQr.upiLink}
          className="inline-block px-6 py-3 rounded-full bg-gold-500 hover:bg-gold-400 text-navy-950 font-semibold text-sm transition-colors mb-4"
        >
          Open in UPI App
        </a>
        <div>
          <button
            onClick={() => router.push(`/booking/confirmation/${upiQr.bookingId}`)}
            className="text-white/50 text-sm hover:text-white"
          >
            I&apos;ve paid — view booking status
          </button>
        </div>
      </div>
    );
  }

  return (
    <div>
      {/* Package summary */}
      <div className="glass rounded-2xl p-5 flex items-center gap-4 mb-8">
        <div className="relative w-20 h-16 rounded-xl overflow-hidden shrink-0">
          <Image
            src={`https://images.unsplash.com/${pkg.heroImage}?w=400&q=80`}
            alt={pkg.title}
            fill
            className="object-cover"
          />
        </div>
        <div>
          <p className="text-white font-medium">{pkg.title}</p>
          <p className="text-white/50 text-sm">
            {pkg.destinationName} &middot; {pkg.durationDays} days
          </p>
        </div>
      </div>

      {/* Step indicator */}
      <div className="flex items-center gap-2 mb-8">
        {STEPS.map((s, i) => (
          <div key={s} className="flex items-center gap-2 flex-1">
            <div
              className={cn(
                "w-7 h-7 rounded-full flex items-center justify-center text-xs font-semibold shrink-0",
                i <= step ? "bg-gold-500 text-navy-950" : "bg-white/10 text-white/40"
              )}
            >
              {i < step ? <Check className="w-3.5 h-3.5" /> : i + 1}
            </div>
            <span className={cn("text-xs hidden sm:block", i <= step ? "text-white" : "text-white/40")}>
              {s}
            </span>
            {i < STEPS.length - 1 && <div className="flex-1 h-px bg-white/10" />}
          </div>
        ))}
      </div>

      <AnimatePresence mode="wait">
        <motion.div
          key={step}
          initial={{ opacity: 0, x: 20 }}
          animate={{ opacity: 1, x: 0 }}
          exit={{ opacity: 0, x: -20 }}
          transition={{ duration: 0.3 }}
          className="glass rounded-2xl p-6 sm:p-8"
        >
          {step === 0 && (
            <div className="space-y-5">
              <h2 className="font-display text-xl font-bold text-white">Traveler Details</h2>
              <div>
                <label className="text-xs text-white/50 uppercase tracking-wider mb-1.5 block">
                  Number of Travelers (max {pkg.maxTravelers})
                </label>
                <input
                  type="number"
                  min={1}
                  max={pkg.maxTravelers}
                  value={travelers}
                  onChange={(e) => setTravelers(Number(e.target.value))}
                  className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-3 text-sm text-white focus:outline-none focus:border-gold-500"
                />
              </div>
              <div>
                <label className="text-xs text-white/50 uppercase tracking-wider mb-1.5 block">
                  Travel Start Date
                </label>
                <input
                  type="date"
                  min={new Date().toISOString().split("T")[0]}
                  value={startDate}
                  onChange={(e) => setStartDate(e.target.value)}
                  className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-3 text-sm text-white focus:outline-none focus:border-gold-500"
                />
              </div>
            </div>
          )}

          {step === 1 && (
            <div className="space-y-5">
              <h2 className="font-display text-xl font-bold text-white">Add-ons</h2>
              <div className="space-y-3">
                {ADD_ON_OPTIONS.map((o) => (
                  <label
                    key={o.key}
                    className="flex items-center justify-between px-4 py-3.5 rounded-xl bg-white/5 border border-white/10 cursor-pointer hover:border-gold-500/40 transition-colors"
                  >
                    <span className="flex items-center gap-3">
                      <o.icon className="w-4 h-4 text-gold-400" />
                      <span className="text-white text-sm">{o.label}</span>
                    </span>
                    <span className="flex items-center gap-3">
                      <span className="text-white/50 text-xs">
                        +₹{(o.price / 100).toFixed(0)}/traveler
                      </span>
                      <input
                        type="checkbox"
                        checked={!!addOns[o.key]}
                        onChange={(e) => setAddOns({ ...addOns, [o.key]: e.target.checked })}
                        className="w-4 h-4 accent-gold-500"
                      />
                    </span>
                  </label>
                ))}
              </div>
              <div>
                <label className="text-xs text-white/50 uppercase tracking-wider mb-1.5 block">
                  Coupon Code (optional)
                </label>
                <input
                  value={couponCode}
                  onChange={(e) => setCouponCode(e.target.value.toUpperCase())}
                  placeholder="e.g. WELCOME10"
                  className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-3 text-sm text-white placeholder:text-white/30 focus:outline-none focus:border-gold-500"
                />
              </div>
              <div>
                <label className="text-xs text-white/50 uppercase tracking-wider mb-1.5 block">
                  Gift Card Code (optional)
                </label>
                <input
                  value={giftCardCode}
                  onChange={(e) => setGiftCardCode(e.target.value.toUpperCase())}
                  placeholder="e.g. CR-XXXX-XXXX"
                  className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-3 text-sm text-white placeholder:text-white/30 focus:outline-none focus:border-gold-500"
                />
              </div>
            </div>
          )}

          {step === 2 && (
            <div className="space-y-3">
              <h2 className="font-display text-xl font-bold text-white mb-2">Payment Method</h2>

              <PaymentOption
                active={paymentMethod === "wallet"}
                disabled={!canPayWithWallet}
                onSelect={() => setPaymentMethod("wallet")}
                title="Wallet"
                subtitle={`Balance: ₹${(walletBalance / 100).toLocaleString("en-IN")}${!canPayWithWallet ? " — insufficient for this total" : ""}`}
              />
              <PaymentOption
                active={paymentMethod === "stripe"}
                onSelect={() => setPaymentMethod("stripe")}
                title="Credit / Debit Card"
                subtitle="Secured checkout via Stripe"
              />
              <PaymentOption
                active={paymentMethod === "razorpay"}
                onSelect={() => setPaymentMethod("razorpay")}
                title="Razorpay"
                subtitle="Cards, netbanking, UPI, and wallets via Razorpay's checkout"
              />
              <PaymentOption
                active={paymentMethod === "upi"}
                onSelect={() => setPaymentMethod("upi")}
                title="UPI — Google Pay / PhonePe / Paytm"
                subtitle="Scan a QR with any UPI app"
              />
              <PaymentOption
                active={paymentMethod === "phonepe"}
                onSelect={() => setPaymentMethod("phonepe")}
                title="PhonePe"
                subtitle="Redirects to PhonePe's secure checkout"
              />
              <PaymentOption
                active={paymentMethod === "paytm"}
                onSelect={() => setPaymentMethod("paytm")}
                title="Paytm"
                subtitle="Redirects to Paytm's secure checkout"
              />
            </div>
          )}

          {step === 3 && (
            <div className="space-y-4">
              <h2 className="font-display text-xl font-bold text-white mb-2">Review & Confirm</h2>
              <div className="space-y-2 text-sm">
                <div className="flex justify-between text-white/60">
                  <span>Package ({travelers} traveler{travelers > 1 ? "s" : ""})</span>
                  <span>₹{(packageSubtotal / 100).toLocaleString("en-IN")}</span>
                </div>
                {addOnSubtotal > 0 && (
                  <div className="flex justify-between text-white/60">
                    <span>Add-ons</span>
                    <span>₹{(addOnSubtotal / 100).toLocaleString("en-IN")}</span>
                  </div>
                )}
                <div className="flex justify-between text-white font-semibold pt-2 border-t border-white/10">
                  <span>Estimated Total</span>
                  <span>₹{(estimatedTotal / 100).toLocaleString("en-IN")}</span>
                </div>
                <p className="text-white/30 text-xs pt-1">
                  Coupon discount (if valid) is applied at checkout.
                </p>
              </div>
              {error && <p className="text-sm text-red-400">{error}</p>}
            </div>
          )}
        </motion.div>
      </AnimatePresence>

      <div className="flex items-center justify-between mt-6">
        <button
          onClick={() => setStep((s) => Math.max(0, s - 1))}
          disabled={step === 0}
          className="px-6 py-3 rounded-full border border-white/15 text-white text-sm disabled:opacity-30 hover:border-white/30 transition-colors"
        >
          Back
        </button>

        {step < STEPS.length - 1 ? (
          <button
            onClick={() => setStep((s) => s + 1)}
            disabled={step === 0 && !canProceedStep0}
            className="px-8 py-3 rounded-full bg-gold-500 hover:bg-gold-400 disabled:opacity-40 text-navy-950 font-semibold text-sm transition-colors"
          >
            Continue
          </button>
        ) : (
          <button
            onClick={handleSubmit}
            disabled={loading}
            className="flex items-center gap-2 px-8 py-3 rounded-full bg-gold-500 hover:bg-gold-400 disabled:opacity-60 text-navy-950 font-semibold text-sm transition-colors"
          >
            {loading && <Loader2 className="w-4 h-4 animate-spin" />}
            Confirm & Pay
          </button>
        )}
      </div>
    </div>
  );
}

function PaymentOption({
  active,
  disabled,
  onSelect,
  title,
  subtitle,
}: {
  active: boolean;
  disabled?: boolean;
  onSelect: () => void;
  title: string;
  subtitle: string;
}) {
  return (
    <label
      className={cn(
        "flex items-center justify-between px-4 py-3.5 rounded-xl border cursor-pointer transition-colors",
        active ? "border-gold-500 bg-gold-500/10" : "border-white/10 bg-white/5",
        disabled && "opacity-50 cursor-not-allowed"
      )}
    >
      <span className="text-white text-sm">
        {title}
        <span className="block text-white/40 text-xs mt-0.5">{subtitle}</span>
      </span>
      <input
        type="radio"
        checked={active}
        disabled={disabled}
        onChange={onSelect}
        className="w-4 h-4 accent-gold-500 shrink-0"
      />
    </label>
  );
}
