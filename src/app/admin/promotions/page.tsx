'use client';

import React, { useState } from 'react';
import { Tag, Plus } from 'lucide-react';

interface Promo {
  id: string;
  code: string;
  discount: string;
  description: string;
  status: 'Active' | 'Scheduled' | 'Expired';
}

export default function PromotionsPage() {
  const [promos] = useState<Promo[]>([
    {
      id: 'p1',
      code: 'ZENLOLA10',
      discount: '10% OFF',
      description: 'Studio Launch special discount on all Buddha statues and incense burners.',
      status: 'Active',
    },
    {
      id: 'p2',
      code: 'ISLANDWIDEFREE',
      discount: 'Free Shipping',
      description: 'Complimentary Cash on Delivery delivery islandwide for orders above LKR 10,000.',
      status: 'Active',
    },
    {
      id: 'p3',
      code: 'GIFTBUNDLE15',
      discount: '15% OFF',
      description: 'Seasonal promotion on bundled gift sets and housewarming hampers.',
      status: 'Scheduled',
    },
  ]);

  return (
    <div className="space-y-8 max-w-7xl mx-auto">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-2xl bg-[#FAF5EB] border border-[#C5A059]/40 flex items-center justify-center text-[#C5A059] shadow-sm">
            <Tag className="w-5 h-5" />
          </div>
          <div>
            <h1 className="font-serif text-2xl sm:text-3xl font-bold text-[#22201E]">
              Promotions &amp; Offers
            </h1>
            <p className="text-xs text-[#6E6B65] mt-0.5">
              Manage coupons, islandwide COD discounts, and seasonal studio campaigns.
            </p>
          </div>
        </div>

        <button
          onClick={() => alert('New promotional code creation opened.')}
          className="px-4 py-2.5 rounded-xl text-xs font-bold flex items-center gap-1.5 transition-all shadow-sm text-[#14120E]"
          style={{ background: 'linear-gradient(135deg, #C8A252, #D5B560)' }}
        >
          <Plus className="w-4 h-4" />
          <span>New Promotion</span>
        </button>
      </div>

      {/* Promo Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
        {promos.map((promo) => (
          <div
            key={promo.id}
            className="bg-white rounded-2xl border border-[#E8E4DC] p-5 shadow-sm space-y-4 hover:border-[#C5A059]/50 transition-all"
          >
            <div className="flex items-center justify-between">
              <span className="font-mono text-xs font-bold px-3 py-1 rounded-lg bg-[#FAF4E6] text-[#8B6914] border border-[#C5A059]/40 tracking-wider">
                {promo.code}
              </span>
              <span className={`text-[10px] font-bold uppercase tracking-wider px-2.5 py-0.5 rounded-full border ${
                promo.status === 'Active'
                  ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
                  : 'bg-stone-50 text-stone-600 border-stone-200'
              }`}>
                {promo.status}
              </span>
            </div>

            <div>
              <p className="font-serif text-xl font-bold text-[#22201E]">{promo.discount}</p>
              <p className="text-xs text-[#6E6B65] mt-1 leading-relaxed">{promo.description}</p>
            </div>

            <div className="pt-2 border-t border-[#E8E4DC] flex items-center justify-between text-[11px] text-[#6E6B65]">
              <span>Valid Islandwide</span>
              <span className="text-[#C5A059] font-semibold">Active Campaign</span>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
