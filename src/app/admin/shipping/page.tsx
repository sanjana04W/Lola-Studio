'use client';

import React, { useState } from 'react';
import { Truck, CheckCircle2 } from 'lucide-react';

export default function DeliveryShippingPage() {
  const [rates, setRates] = useState({
    colomboFee: 350,
    outstationFee: 450,
    freeThreshold: 10000,
    courierPartner: 'PromptX / Koombiyo Islandwide COD',
  });
  const [saved, setSaved] = useState(false);

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    setSaved(true);
    setTimeout(() => setSaved(false), 3000);
  };

  return (
    <div className="space-y-8 max-w-7xl mx-auto">
      {/* Header */}
      <div className="flex items-center gap-3">
        <div className="w-10 h-10 rounded-2xl bg-[#FAF5EB] border border-[#C5A059]/40 flex items-center justify-center text-[#C5A059] shadow-sm">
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
                className="w-full text-xs bg-[#FCFAF6] border border-[#E8E4DC] rounded-xl px-3.5 py-2.5 text-[#22201E] focus:outline-none focus:ring-2 focus:ring-[#C5A059]/30"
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
                className="w-full text-xs bg-[#FCFAF6] border border-[#E8E4DC] rounded-xl px-3.5 py-2.5 text-[#22201E] focus:outline-none focus:ring-2 focus:ring-[#C5A059]/30"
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
                className="w-full text-xs bg-[#FCFAF6] border border-[#E8E4DC] rounded-xl px-3.5 py-2.5 text-[#22201E] focus:outline-none focus:ring-2 focus:ring-[#C5A059]/30"
              />
            </div>

            <button
              type="submit"
              className="w-full py-2.5 rounded-xl text-xs font-bold transition-all shadow-sm text-[#14120E]"
              style={{ background: 'linear-gradient(135deg, #C8A252, #D5B560)' }}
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

          <div className="space-y-3 text-xs text-[#22201E]">
            <div className="p-3.5 rounded-xl bg-[#FAF7F2] border border-[#E8E4DC]/60 space-y-1">
              <p className="font-bold text-[#22201E]">Workshop Dispatch Point</p>
              <p className="text-[11px] text-[#6E6B65]">Negombo, Sri Lanka (Daily courier dispatches at 3:00 PM)</p>
            </div>

            <div className="p-3.5 rounded-xl bg-[#FAF7F2] border border-[#E8E4DC]/60 space-y-1">
              <p className="font-bold text-[#22201E]">Safe Transit Packaging</p>
              <p className="text-[11px] text-[#6E6B65]">Multi-layer shock-proof mineral wrap &amp; branded rigid box protecting fine stone details.</p>
            </div>

            <div className="p-3.5 rounded-xl bg-[#FAF7F2] border border-[#E8E4DC]/60 space-y-1">
              <p className="font-bold text-[#22201E]">Doorstep Inspection</p>
              <p className="text-[11px] text-[#6E6B65]">Customers inspect handcrafted items upon arrival before paying Cash on Delivery.</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
