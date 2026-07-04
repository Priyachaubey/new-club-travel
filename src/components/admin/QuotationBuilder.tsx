"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Plus, Trash2, Loader2 } from "lucide-react";

type LineItem = { description: string; quantity: number; unitPrice: number };

export default function QuotationBuilder({
  leadId,
  defaultTitle,
}: {
  leadId: string;
  defaultTitle: string;
}) {
  const router = useRouter();
  const [title, setTitle] = useState(defaultTitle);
  const [items, setItems] = useState<LineItem[]>([{ description: "", quantity: 1, unitPrice: 0 }]);
  const [taxRate, setTaxRate] = useState(5);
  const [notes, setNotes] = useState("");
  const [loading, setLoading] = useState(false);

  const updateItem = (i: number, patch: Partial<LineItem>) =>
    setItems((prev) => prev.map((it, idx) => (idx === i ? { ...it, ...patch } : it)));

  const addItem = () => setItems((prev) => [...prev, { description: "", quantity: 1, unitPrice: 0 }]);
  const removeItem = (i: number) => setItems((prev) => prev.filter((_, idx) => idx !== i));

  const subtotal = items.reduce((s, it) => s + it.quantity * it.unitPrice, 0);
  const taxAmount = Math.round((subtotal * taxRate) / 100);
  const total = subtotal + taxAmount;

  const handleSubmit = async () => {
    setLoading(true);
    await fetch("/api/admin/corporate/quotations", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ leadId, title, lineItems: items, taxRate, notes }),
    });
    setLoading(false);
    router.refresh();
  };

  return (
    <div className="glass rounded-2xl p-6 sm:p-8 space-y-5">
      <input
        value={title}
        onChange={(e) => setTitle(e.target.value)}
        className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-3 text-sm font-display font-semibold text-white focus:outline-none focus:border-gold-500"
      />

      <div className="space-y-3">
        {items.map((item, i) => (
          <div key={i} className="grid grid-cols-12 gap-2 items-center">
            <input
              value={item.description}
              onChange={(e) => updateItem(i, { description: e.target.value })}
              placeholder="Description (e.g. Business class flights x10)"
              className="col-span-6 bg-white/5 border border-white/10 rounded-lg px-3 py-2 text-sm text-white placeholder:text-white/30 focus:outline-none focus:border-gold-500"
            />
            <input
              type="number"
              min={1}
              value={item.quantity}
              onChange={(e) => updateItem(i, { quantity: Number(e.target.value) })}
              placeholder="Qty"
              className="col-span-2 bg-white/5 border border-white/10 rounded-lg px-3 py-2 text-sm text-white focus:outline-none focus:border-gold-500"
            />
            <input
              type="number"
              min={0}
              value={item.unitPrice / 100}
              onChange={(e) => updateItem(i, { unitPrice: Math.round(Number(e.target.value) * 100) })}
              placeholder="Unit ₹"
              className="col-span-3 bg-white/5 border border-white/10 rounded-lg px-3 py-2 text-sm text-white focus:outline-none focus:border-gold-500"
            />
            <button
              onClick={() => removeItem(i)}
              disabled={items.length === 1}
              className="col-span-1 text-white/30 hover:text-red-400 disabled:opacity-30 flex justify-center"
            >
              <Trash2 className="w-4 h-4" />
            </button>
          </div>
        ))}
        <button
          onClick={addItem}
          className="flex items-center gap-1.5 text-gold-400 hover:text-gold-300 text-xs"
        >
          <Plus className="w-3.5 h-3.5" /> Add Line Item
        </button>
      </div>

      <div className="flex items-center gap-3">
        <label className="text-xs text-white/50">Tax Rate %</label>
        <input
          type="number"
          value={taxRate}
          onChange={(e) => setTaxRate(Number(e.target.value))}
          className="w-20 bg-white/5 border border-white/10 rounded-lg px-3 py-2 text-sm text-white focus:outline-none focus:border-gold-500"
        />
      </div>

      <textarea
        value={notes}
        onChange={(e) => setNotes(e.target.value)}
        placeholder="Notes / terms (optional)"
        rows={2}
        className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-3 text-sm text-white placeholder:text-white/30 focus:outline-none focus:border-gold-500 resize-none"
      />

      <div className="border-t border-white/10 pt-4 space-y-1.5 text-sm">
        <div className="flex justify-between text-white/60">
          <span>Subtotal</span>
          <span>₹{(subtotal / 100).toFixed(2)}</span>
        </div>
        <div className="flex justify-between text-white/60">
          <span>Tax ({taxRate}%)</span>
          <span>₹{(taxAmount / 100).toFixed(2)}</span>
        </div>
        <div className="flex justify-between text-white font-semibold text-base pt-1">
          <span>Total</span>
          <span>₹{(total / 100).toFixed(2)}</span>
        </div>
      </div>

      <button
        onClick={handleSubmit}
        disabled={loading || !title || items.some((i) => !i.description)}
        className="flex items-center gap-2 bg-gold-500 hover:bg-gold-400 disabled:opacity-40 text-navy-950 font-semibold rounded-full px-6 py-3 text-sm transition-colors"
      >
        {loading && <Loader2 className="w-4 h-4 animate-spin" />}
        Generate Quotation
      </button>
    </div>
  );
}
