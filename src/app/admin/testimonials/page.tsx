'use client';

import React, { useState, useEffect } from 'react';
import { Quote, Star, Plus, Pencil, Trash2, X, CheckCircle2 } from 'lucide-react';
import { getTestimonials, saveTestimonials, ReviewItem } from '@/services/storeService';

export default function TestimonialsPage() {
  const [reviews, setReviews] = useState<ReviewItem[]>([]);
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState<ReviewItem | null>(null);
  const [savedBanner, setSavedBanner] = useState('');
  const [form, setForm] = useState<Omit<ReviewItem, 'id'>>({
    author: '',
    location: '',
    rating: 5,
    text: '',
    product: '',
    date: 'Just now',
    isPublished: true,
  });

  useEffect(() => {
    setReviews(getTestimonials());
  }, []);

  const persist = (next: ReviewItem[], msg: string) => {
    setReviews(next);
    saveTestimonials(next);
    setSavedBanner(msg);
    setTimeout(() => setSavedBanner(''), 2500);
  };

  const togglePublish = (id: string) => {
    const next = reviews.map((r) => (r.id === id ? { ...r, isPublished: !r.isPublished } : r));
    persist(next, 'Testimonial visibility updated on the website.');
  };

  const openNew = () => {
    setEditing(null);
    setForm({
      author: '',
      location: 'Colombo',
      rating: 5,
      text: '',
      product: '',
      date: 'Today',
      isPublished: true,
    });
    setModalOpen(true);
  };

  const openEdit = (rev: ReviewItem) => {
    setEditing(rev);
    setForm({
      author: rev.author,
      location: rev.location,
      rating: rev.rating,
      text: rev.text,
      product: rev.product,
      date: rev.date,
      isPublished: rev.isPublished,
    });
    setModalOpen(true);
  };

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.author.trim() || !form.text.trim()) return;

    if (editing) {
      const next = reviews.map((r) => (r.id === editing.id ? { ...r, ...form } : r));
      persist(next, `Updated review from ${form.author} (live on website).`);
    } else {
      const created: ReviewItem = {
        id: `rev-${Date.now()}`,
        ...form,
      };
      persist([created, ...reviews], `Added review from ${created.author} (live on website).`);
    }
    setModalOpen(false);
  };

  const handleDelete = (rev: ReviewItem) => {
    if (!confirm(`Delete review from "${rev.author}"?`)) return;
    persist(
      reviews.filter((r) => r.id !== rev.id),
      `Removed review from ${rev.author}.`
    );
  };

  return (
    <div className="space-y-8 max-w-7xl mx-auto">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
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

        <div className="flex items-center gap-2.5">
          <span className="text-xs font-semibold px-3 py-1.5 rounded-full bg-[#F4EDE1] text-[#543c2f] border border-[#543c2f]/40">
            {reviews.filter((r) => r.isPublished).length} Published / {reviews.length} Total
          </span>
          <button
            onClick={openNew}
            className="px-4 py-2 rounded-xl bg-[#543c2f] hover:bg-[#674937] text-white text-xs font-bold flex items-center gap-1.5 shadow-soft"
          >
            <Plus className="w-4 h-4" />
            Add Review
          </button>
        </div>
      </div>

      {savedBanner && (
        <div className="p-3.5 rounded-2xl bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs flex items-center gap-2">
          <CheckCircle2 className="w-4 h-4 text-emerald-600" />
          {savedBanner}
        </div>
      )}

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

              <p className="text-xs text-[#22201E] leading-relaxed italic">&ldquo;{rev.text}&rdquo;</p>

              <p className="text-[11px] font-semibold text-[#543c2f]">
                Item: {rev.product || 'Handcrafted Studio Piece'}
              </p>
            </div>

            <div className="pt-3 border-t border-[#E8E4DC] flex items-center justify-between gap-2">
              <div>
                <p className="text-xs font-bold text-[#22201E]">{rev.author}</p>
                <p className="text-[10px] text-[#6E6B65]">{rev.location}</p>
              </div>
              <div className="flex items-center gap-1.5">
                <button
                  onClick={() => openEdit(rev)}
                  className="p-1.5 rounded-lg hover:bg-[#F4EDE1] text-[#543c2f]"
                  title="Edit"
                >
                  <Pencil className="w-3.5 h-3.5" />
                </button>
                <button
                  onClick={() => handleDelete(rev)}
                  className="p-1.5 rounded-lg hover:bg-red-50 text-red-600"
                  title="Delete"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
                <button
                  onClick={() => togglePublish(rev.id)}
                  className={`text-[10px] font-bold uppercase tracking-wider px-2.5 py-1 rounded-full border transition-colors ${
                    rev.isPublished
                      ? 'bg-emerald-50 text-emerald-700 border-emerald-200 hover:bg-emerald-100'
                      : 'bg-[#F4EDE1] text-[#6E6B65] border-[#E8E4DC] hover:bg-[#E8E4DC]'
                  }`}
                >
                  {rev.isPublished ? 'Published' : 'Hidden'}
                </button>
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Add / Edit Modal */}
      {modalOpen && (
        <div className="fixed inset-0 z-50 bg-black/50 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl border border-[#E8E4DC] max-w-md w-full p-6 space-y-5 shadow-2xl">
            <div className="flex items-center justify-between border-b border-[#E8E4DC] pb-3">
              <h2 className="font-serif text-lg font-bold text-[#22201E]">
                {editing ? 'Edit Testimonial' : 'Add Testimonial'}
              </h2>
              <button
                onClick={() => setModalOpen(false)}
                className="p-1.5 rounded-xl hover:bg-[#F4EDE1] text-[#6E6B65]"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleSave} className="space-y-3.5 text-xs">
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-semibold text-[#22201E] mb-1">Customer Name *</label>
                  <input
                    type="text"
                    required
                    value={form.author}
                    onChange={(e) => setForm({ ...form, author: e.target.value })}
                    className="w-full bg-[#FCFAF6] border border-[#E8E4DC] rounded-xl px-3.5 py-2.5 text-[#22201E] focus:outline-none focus:ring-2 focus:ring-[#543c2f]/25"
                  />
                </div>
                <div>
                  <label className="block font-semibold text-[#22201E] mb-1">Location</label>
                  <input
                    type="text"
                    value={form.location}
                    onChange={(e) => setForm({ ...form, location: e.target.value })}
                    className="w-full bg-[#FCFAF6] border border-[#E8E4DC] rounded-xl px-3.5 py-2.5 text-[#22201E] focus:outline-none focus:ring-2 focus:ring-[#543c2f]/25"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-semibold text-[#22201E] mb-1">Product Name</label>
                  <input
                    type="text"
                    value={form.product}
                    onChange={(e) => setForm({ ...form, product: e.target.value })}
                    className="w-full bg-[#FCFAF6] border border-[#E8E4DC] rounded-xl px-3.5 py-2.5 text-[#22201E] focus:outline-none focus:ring-2 focus:ring-[#543c2f]/25"
                  />
                </div>
                <div>
                  <label className="block font-semibold text-[#22201E] mb-1">Rating (1-5)</label>
                  <select
                    value={form.rating}
                    onChange={(e) => setForm({ ...form, rating: Number(e.target.value) })}
                    className="w-full bg-[#FCFAF6] border border-[#E8E4DC] rounded-xl px-3.5 py-2.5 text-[#22201E] focus:outline-none focus:ring-2 focus:ring-[#543c2f]/25"
                  >
                    {[5, 4, 3, 2, 1].map((n) => (
                      <option key={n} value={n}>
                        {n} Stars
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div>
                <label className="block font-semibold text-[#22201E] mb-1">Review Quote *</label>
                <textarea
                  rows={3}
                  required
                  value={form.text}
                  onChange={(e) => setForm({ ...form, text: e.target.value })}
                  className="w-full bg-[#FCFAF6] border border-[#E8E4DC] rounded-xl px-3.5 py-2.5 text-[#22201E] focus:outline-none focus:ring-2 focus:ring-[#543c2f]/25"
                />
              </div>

              <label className="flex items-center gap-2 cursor-pointer pt-1">
                <input
                  type="checkbox"
                  checked={form.isPublished}
                  onChange={(e) => setForm({ ...form, isPublished: e.target.checked })}
                  className="w-4 h-4 rounded accent-[#543c2f]"
                />
                <span className="font-semibold text-[#22201E]">Publish on Homepage</span>
              </label>

              <div className="pt-2 flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setModalOpen(false)}
                  className="px-4 py-2 rounded-xl border border-[#E8E4DC] text-[#6E6B65] hover:bg-[#FAF7F2] font-semibold"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 rounded-xl bg-[#543c2f] hover:bg-[#674937] text-white font-bold shadow-soft"
                >
                  Save Review
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
