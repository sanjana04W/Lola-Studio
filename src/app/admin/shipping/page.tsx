'use client';

import React, { useState, useEffect } from 'react';
import { Truck, CheckCircle2 } from 'lucide-react';
import { getStoreSettings, saveStoreSettings } from '@/services/storeService';
import { DEFAULT_STORE_SETTINGS } from '@/lib/initialData';
import { StoreSettings } from '@/types';

export default function DeliveryShippingPage() {
  const [storeSettings, setStoreSettings] = useState<StoreSettings>(DEFAULT_STORE_SETTINGS);
  const [rates, setRates] = useState({
    colomboFee: DEFAULT_STORE_SETTINGS.codFeeColombo,
    outstationFee: DEFAULT_STORE_SETTINGS.codFeeOther,
    freeThreshold: DEFAULT_STORE_SETTINGS.freeDeliveryThreshold,
  });
  const [saved, setSaved] = useState(false);

  useEffect(() => {
    getStoreSettings().then((s) => {
      setStoreSettings(s);
      setRates({
        colomboFee: s.codFeeColombo,
        outstationFee: s.codFeeOther,
        freeThreshold: s.freeDeliveryThreshold,
      });
    });
  }, []);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    const updated: StoreSettings = {
      ...storeSettings,
      codFeeColombo: Number(rates.colomboFee),
      codFeeOther: Number(rates.outstationFee),
      freeDeliveryThreshold: Number(rates.freeThreshold),
    };
    await saveStoreSettings(updated);
    setStoreSettings(updated);
    setSaved(true);
    setTimeout(() => setSaved(false), 3000);
  };

  return (
    <div className="space-y-8 max-w-7xl mx-auto">
      {/* Header */}
      <div className="flex items-center gap-3">
        <div className="w-10 h-10 rounded-2xl bg-[#F4EDE1] border border-[#543c2f]/40 flex items-center justify-center text-[#543c2f] shadow-sm">
          <Truck className="w-5 h-5" />
        </div>
        <div>
          <h1 className="font-serif text-2xl sm:text-3xl font-bold text-[#22201E]">
            Delivery &amp; Shipping
          </h1>
          <p className="text-xs text-[#6E6B65] mt-0.5">
            Configure islandwide Sri Lanka Cash on Delivery rates and fulfillment rules.
          </p>
        </div>
      </div>

      {saved && (
        <div className="p-4 rounded-2xl bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs flex items-center gap-2">
          <CheckCircle2 className="w-4 h-4 text-emerald-600 flex-shrink-0" />
          Shipping rates successfully updated across the checkout system.
        </div>
      )}

      {/* Configuration Form */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-white rounded-2xl border border-[#E8E4DC] p-6 shadow-sm space-y-5">
          <h2 className="font-serif text-base font-bold text-[#22201E] border-b border-[#E8E4DC] pb-3">
            Islandwide COD Rates (LKR)
          </h2>

          <form onSubmit={handleSave} className="space-y-4">
            <div>
              <label className="block text-[11px] font-bold text-[#22201E] uppercase tracking-wider mb-1">
                Colombo &amp; Suburbs COD Delivery (LKR)
              </label>
              <input
                type="number"
                value={rates.colomboFee}
                onChange={(e) => setRates({ ...rates, colomboFee: Number(e.target.value) })}
                className="w-full text-xs bg-[#FCFAF6] border border-[#E8E4DC] rounded-xl px-3.5 py-2.5 text-[#22201E] focus:outline-none focus:ring-2 focus:ring-[#543c2f]/30"
              />
            </div>

            <div>
              <label className="block text-[11px] font-bold text-[#22201E] uppercase tracking-wider mb-1">
                Outstation Districts COD Delivery (LKR)
              </label>
              <input
                type="number"
                value={rates.outstationFee}
                onChange={(e) => setRates({ ...rates, outstationFee: Number(e.target.value) })}
                className="w-full text-xs bg-[#FCFAF6] border border-[#E8E4DC] rounded-xl px-3.5 py-2.5 text-[#22201E] focus:outline-none focus:ring-2 focus:ring-[#543c2f]/30"
              />
            </div>

            <div>
              <label className="block text-[11px] font-bold text-[#22201E] uppercase tracking-wider mb-1">
                Free Delivery Order Minimum (LKR)
              </label>
              <input
                type="number"
                value={rates.freeThreshold}
                onChange={(e) => setRates({ ...rates, freeThreshold: Number(e.target.value) })}
                className="w-full text-xs bg-[#FCFAF6] border border-[#E8E4DC] rounded-xl px-3.5 py-2.5 text-[#22201E] focus:outline-none focus:ring-2 focus:ring-[#543c2f]/30"
              />
            </div>

            <button
              type="submit"
              className="w-full py-2.5 rounded-xl text-xs font-bold transition-all shadow-soft bg-[#543c2f] hover:bg-[#674937] text-white"
            >
              Save Shipping Rates
            </button>
          </form>
        </div>

        {/* Studio Logistics Info */}
        <div className="bg-white rounded-2xl border border-[#E8E4DC] p-6 shadow-sm space-y-4">
          <h2 className="font-serif text-base font-bold text-[#22201E] border-b border-[#E8E4DC] pb-3">
            Workshop Logistics &amp; Packaging
          </h2>
          <div className="space-y-3 text-xs text-[#22201E] leading-relaxed">
            <p>
              <span className="font-bold text-[#22201E]">Dispatch Origin:</span> Lola Studio Workshop, Negombo, Western Province
            </p>
            <p>
              <span className="font-bold text-[#22201E]">Courier Turnaround:</span> 1–2 business days for Colombo &amp; Gampaha; 2–4 business days outstation.
            </p>
            <p>
              <span className="font-bold text-[#22201E]">Protection Protocol:</span> Multi-layer biodegradable honeycomb wrap &amp; shock-proof double carton.
            </p>
            <p>
              <span className="font-bold text-[#22201E]">Hotline for Delivery Updates:</span> 075 148 3613 (WhatsApp Direct)
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
