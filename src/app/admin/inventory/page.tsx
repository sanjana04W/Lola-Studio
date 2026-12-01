'use client';

import React, { useState, useEffect } from 'react';
import Image from 'next/image';
import { getProducts, saveProduct } from '@/services/storeService';
import { Product } from '@/types';
import { Boxes, AlertTriangle, Check, RefreshCw, Plus, Minus } from 'lucide-react';

export default function StockInventoryPage() {
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);

  const load = async () => {
    setLoading(true);
    const list = await getProducts();
    setProducts(list);
    setLoading(false);
  };

  useEffect(() => { load(); }, []);

  const adjustStock = async (product: Product, delta: number) => {
    const newQty = Math.max(0, product.stockQuantity + delta);
    const updated = { ...product, stockQuantity: newQty };
    setProducts((prev) => prev.map((p) => (p.id === product.id ? updated : p)));
    await saveProduct(updated);
  };

  const lowStock = products.filter((p) => p.stockQuantity <= 3);

  return (
    <div className="space-y-8 max-w-7xl mx-auto">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-2xl bg-[#F4EDE1] border border-[#543c2f]/40 flex items-center justify-center text-[#543c2f] shadow-sm">
            <Boxes className="w-5 h-5" />
          </div>
          <div>
            <h1 className="font-serif text-2xl sm:text-3xl font-bold text-[#22201E]">
              Stock &amp; Inventory
            </h1>
            <p className="text-xs text-[#6E6B65] mt-0.5">
              Monitor and replenish handmade Buddha statues and organic zen decor.
            </p>
          </div>
        </div>

        <button
          onClick={load}
          className="p-2.5 rounded-xl bg-white border border-[#E8E4DC] text-[#6E6B65] hover:text-[#22201E] hover:border-[#543c2f]/40 transition-all shadow-sm"
          title="Refresh"
        >
          <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} />
        </button>
      </div>

      {/* Low stock alert banner */}
      {lowStock.length > 0 && (
        <div className="p-4 rounded-2xl bg-amber-50 border border-amber-200 text-amber-900 text-xs flex items-center gap-3 shadow-sm">
          <AlertTriangle className="w-5 h-5 text-amber-600 flex-shrink-0" />
          <div>
            <span className="font-bold">{lowStock.length} handcrafted items</span> are currently low on stock (≤ 3 units). Consider casting more in the Negombo workshop.
          </div>
        </div>
      )}

      {/* Products Stock Table */}
      <div className="bg-white rounded-2xl border border-[#E8E4DC] overflow-hidden shadow-sm">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-[#FAF7F2] border-b border-[#E8E4DC] text-[10px] font-bold uppercase tracking-wider text-[#6E6B65]">
              <tr>
                <th className="px-5 py-3.5">Product</th>
                <th className="px-5 py-3.5">Category</th>
                <th className="px-5 py-3.5">Price</th>
                <th className="px-5 py-3.5">Stock Status</th>
                <th className="px-5 py-3.5 text-right">Quick Stock Adjustment</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#E8E4DC]">
              {products.map((p) => {
                const isLow = p.stockQuantity <= 3;
                return (
                  <tr key={p.id} className="hover:bg-[#FAF7F2] transition-colors">
                    <td className="px-5 py-3.5">
                      <div className="flex items-center gap-3">
                        <div className="relative w-10 h-10 rounded-lg overflow-hidden bg-[#FAF7F2] flex-shrink-0">
                          <Image
                            src={p.images[0] || '/FB_IMG_1793104373311.webp'}
                            alt={p.name}
                            fill
                            className="object-cover"
                          />
                        </div>
                        <div>
                          <p className="font-serif font-bold text-sm text-[#22201E]">{p.name}</p>
                          <p className="text-[10px] text-[#6E6B65]">SKU: {p.sku || p.id}</p>
                        </div>
                      </div>
                    </td>
                    <td className="px-5 py-3.5 text-[#22201E]">{p.categoryName}</td>
                    <td className="px-5 py-3.5 font-semibold text-[#22201E]">
                      LKR {p.price.toLocaleString()}
                    </td>
                    <td className="px-5 py-3.5">
                      <span className={`px-2.5 py-1 rounded-full text-[10px] font-bold uppercase tracking-wider border ${
                        p.stockQuantity === 0
                          ? 'bg-red-50 text-red-600 border-red-200'
                          : isLow
                          ? 'bg-amber-50 text-amber-700 border-amber-200'
                          : 'bg-emerald-50 text-emerald-700 border-emerald-200'
                      }`}>
                        {p.stockQuantity} in stock
                      </span>
                    </td>
                    <td className="px-5 py-3.5 text-right">
                      <div className="inline-flex items-center gap-1.5 bg-[#FAF7F2] p-1 rounded-xl border border-[#E8E4DC]">
                        <button
                          onClick={() => adjustStock(p, -1)}
                          disabled={p.stockQuantity <= 0}
                          className="w-7 h-7 rounded-lg bg-white border border-[#E8E4DC] flex items-center justify-center text-[#22201E] hover:text-[#22201E] disabled:opacity-40 transition-colors"
                        >
                          <Minus className="w-3.5 h-3.5" />
                        </button>
                        <span className="w-8 text-center font-bold text-xs text-[#22201E]">
                          {p.stockQuantity}
                        </span>
                        <button
                          onClick={() => adjustStock(p, 1)}
                          className="w-7 h-7 rounded-lg bg-white border border-[#E8E4DC] flex items-center justify-center text-[#22201E] hover:text-[#22201E] transition-colors"
                        >
                          <Plus className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
