'use client';

import React, { useState, useEffect } from 'react';
import Image from 'next/image';
import { getProducts, saveProduct } from '@/services/storeService';
import { Product } from '@/types';
import { Star, Check } from 'lucide-react';

export default function FeaturedProductsPage() {
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function load() {
      setLoading(true);
      const list = await getProducts();
      setProducts(list);
      setLoading(false);
    }
    load();
  }, []);

  const toggleFeatured = async (product: Product) => {
    const updated = { ...product, isFeatured: !product.isFeatured };
    setProducts((prev) => prev.map((p) => (p.id === product.id ? updated : p)));
    await saveProduct(updated);
  };

  const featuredItems = products.filter((p) => p.isFeatured);

  return (
    <div className="space-y-8 max-w-7xl mx-auto">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-2xl bg-[#F4EDE1] border border-[#543c2f]/40 flex items-center justify-center text-[#543c2f] shadow-sm">
            <Star className="w-5 h-5 fill-current" />
          </div>
          <div>
            <h1 className="font-serif text-2xl sm:text-3xl font-bold text-[#22201E]">
              Featured Products
            </h1>
            <p className="text-xs text-[#6E6B65] mt-0.5">
              Curate the signature handcrafted masterpieces highlighted on Lola Studio&apos;s homepage.
            </p>
          </div>
        </div>

        <span className="text-xs font-semibold px-3 py-1.5 rounded-full bg-[#F4EDE1] text-[#543c2f] border border-[#543c2f]/40">
          {featuredItems.length} Featured
        </span>
      </div>

      {/* Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
        {products.map((product) => (
          <div
            key={product.id}
            className={`bg-white rounded-2xl border transition-all p-4 space-y-3 ${
              product.isFeatured
                ? 'border-[#543c2f] ring-1 ring-[#543c2f]/30 shadow-md'
                : 'border-[#E8E4DC] shadow-sm hover:border-[#543c2f]/40'
            }`}
          >
            <div className="relative h-48 w-full rounded-xl overflow-hidden bg-[#FAF7F2]">
              <Image
                src={product.images[0] || '/FB_IMG_1793104373311.webp'}
                alt={product.name}
                fill
                className="object-cover"
              />
              <button
                onClick={() => toggleFeatured(product)}
                className={`absolute top-3 right-3 p-2 rounded-full shadow-md transition-all ${
                  product.isFeatured
                    ? 'bg-[#543c2f] text-white hover:bg-[#674937]'
                    : 'bg-white/90 text-[#6E6B65] hover:text-[#543c2f]'
                }`}
                title={product.isFeatured ? 'Remove from Featured' : 'Add to Featured'}
              >
                <Star className={`w-4 h-4 ${product.isFeatured ? 'fill-current' : ''}`} />
              </button>
            </div>

            <div>
              <span className="text-[10px] font-bold uppercase tracking-wider text-[#543c2f]">
                {product.categoryName}
              </span>
              <h3 className="font-serif font-bold text-sm text-[#22201E] line-clamp-1 mt-0.5">
                {product.name}
              </h3>
              <p className="font-semibold text-xs text-[#22201E] mt-1">
                LKR {product.price.toLocaleString()}
              </p>
            </div>

            <button
              onClick={() => toggleFeatured(product)}
              className={`w-full py-2 rounded-xl text-xs font-semibold flex items-center justify-center gap-1.5 transition-all ${
                product.isFeatured
                  ? 'bg-[#F4EDE1] text-[#543c2f] border border-[#543c2f]/50'
                  : 'bg-[#FAF7F2] text-[#22201E] hover:bg-[#F4EDE1]'
              }`}
            >
              {product.isFeatured ? (
                <>
                  <Check className="w-3.5 h-3.5 text-[#543c2f]" />
                  <span>Featured on Homepage</span>
                </>
              ) : (
                <span>Feature This Item</span>
              )}
            </button>
          </div>
        ))}
      </div>
    </div>
  );
}
