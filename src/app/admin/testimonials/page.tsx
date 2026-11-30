'use client';

import React, { useState } from 'react';
import { Quote, Star } from 'lucide-react';

interface Review {
  id: string;
  author: string;
  location: string;
  rating: number;
  text: string;
  product: string;
  date: string;
  isPublished: boolean;
}

export default function TestimonialsPage() {
  const [reviews, setReviews] = useState<Review[]>([
    {
      id: 'rev-1',
      author: 'Dilshan Perera',
      location: 'Colombo 07',
      rating: 5,
      text: 'The Serene Samadhi Buddha statue is breathtaking! The warm stone texture feels authentic and grounds our living room in so much tranquility. Cash on delivery was seamless.',
      product: 'Serene Samadhi Buddha Statue',
      date: '2 days ago',
      isPublished: true,
    },
    {
      id: 'rev-2',
      author: 'Sanduni Fernando',
      location: 'Negombo',
      rating: 5,
      text: 'Purchased the Incense Sanctuary for our yoga studio. Fast doorstep delivery within 24 hours. Beautiful organic craftsmanship, highly recommended!',
      product: 'Artisan Incense Sanctuary',
      date: '5 days ago',
      isPublished: true,
    },
    {
      id: 'rev-3',
      author: 'Anura Wickramasinghe',
      location: 'Kandy',
      rating: 5,
      text: 'Exceptional safe mineral wrapping. Even traveling all the way up to Kandy, the statue arrived in pristine condition. Proud to support Sri Lankan artisans.',
      product: 'Mindful Lotus Meditator',
      date: '1 week ago',
      isPublished: true,
    },
  ]);

  const togglePublish = (id: string) => {
    setReviews(reviews.map((r) => (r.id === id ? { ...r, isPublished: !r.isPublished } : r)));
  };

  return (
    <div className="space-y-8 max-w-7xl mx-auto">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-2xl bg-[#F4EDE1] border border-[#543c2f]/40 flex items-center justify-center text-[#543c2f] shadow-sm">
            <Quote className="w-5 h-5" />
          </div>
          <div>
            <h1 className="font-serif text-2xl sm:text-3xl font-bold text-[#22201E]">
              Customer Testimonials
            </h1>
            <p className="text-xs text-[#6E6B65] mt-0.5">
              Verified patron reviews on Lola Studio&apos;s statues, incense burners, and packaging.
            </p>
          </div>
        </div>

        <span className="text-xs font-semibold px-3 py-1.5 rounded-full bg-[#F4EDE1] text-[#543c2f] border border-[#543c2f]/40">
          {reviews.length} Verified Reviews
        </span>
      </div>

      {/* Reviews Grid */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
        {reviews.map((rev) => (
          <div
            key={rev.id}
            className="bg-white rounded-2xl border border-[#E8E4DC] p-5 shadow-sm space-y-4 hover:border-[#543c2f]/50 transition-all flex flex-col justify-between"
          >
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-1 text-[#543c2f]">
                  {Array.from({ length: Math.max(0, Math.min(5, rev.rating || 5)) }).map((_, i) => (
                    <Star key={i} className="w-3.5 h-3.5 fill-current" />
                  ))}
                </div>
                <span className="text-[10px] text-[#6E6B65]">{rev.date}</span>
              </div>

              <p className="text-xs text-[#22201E] italic leading-relaxed">
                &ldquo;{rev.text}&rdquo;
              </p>
            </div>

            <div className="pt-3 border-t border-[#E8E4DC] space-y-2">
              <div className="flex items-center justify-between">
                <div>
                  <p className="font-serif font-bold text-xs text-[#22201E]">{rev.author}</p>
                  <p className="text-[10px] text-[#6E6B65]">{rev.location}</p>
                </div>
                <span className="text-[10px] font-semibold text-[#543c2f] max-w-[120px] truncate text-right">
                  {rev.product}
                </span>
              </div>

              <button
                onClick={() => togglePublish(rev.id)}
                className={`w-full py-1.5 rounded-xl text-xs font-semibold transition-all ${
                  rev.isPublished
                    ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                    : 'bg-stone-50 text-stone-600 border border-stone-200'
                }`}
              >
                {rev.isPublished ? 'Published on Site' : 'Hidden'}
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
