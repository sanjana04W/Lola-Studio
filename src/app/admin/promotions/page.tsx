'use client';

import React, { useState, useEffect } from 'react';
import { Tag, Plus, Pencil, Trash2, X, CheckCircle2 } from 'lucide-react';
import { getPromotions, savePromotions, PromoItem } from '@/services/storeService';

export default function PromotionsPage() {
  const [promos, setPromos] = useState<PromoItem[]>([]);
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState<PromoItem | null>(null);
  const [form, setForm] = useState<Omit<PromoItem, 'id'>>({
    code: '',
    discount: '',
    description: '',
    status: 'Active',
  });
  const [savedBanner, setSavedBanner] = useState('');

  useEffect(() => {
    setPromos(getPromotions());
  }, []);

  const persist = (next: PromoItem[], msg: string) => {
    setPromos(next);
    savePromotions(next);
    setSavedBanner(msg);
    setTimeout(() => setSavedBanner(''), 2500);
  };

  const openNew = () => {
    setEditing(null);
    setForm({ code: '', discount: '10% OFF', description: '', status: 'Active' });
    setModalOpen(true);
  };

  const openEdit = (p: PromoItem) => {
    setEditing(p);
    setForm({ code: p.code, discount: p.discount, description: p.description, status: p.status });
    setModalOpen(true);
  };

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.code.trim() || !form.discount.trim()) return;

    if (editing) {
      const next = promos.map((p) =>
        p.id === editing.id
          ? { ...p, ...form, code: form.code.trim().toUpperCase() }
          : p
      );
      persist(next, `Updated promo ${form.code.trim().toUpperCase()}.`);
    } else {
      const created: PromoItem = {
        id: `promo-${Date.now()}`,
        code: form.code.trim().toUpperCase(),
        discount: form.discount.trim(),
        description: form.description.trim(),
        status: form.status,
      };
      persist([created, ...promos], `Created promo ${created.code}.`);
    }
    setModalOpen(false);
  };

  const handleToggleStatus = (promo: PromoItem) => {
    const cycle: Record<PromoItem['status'], PromoItem['status']> = {
      Active: 'Scheduled',
      Scheduled: 'Expired',
      Expired: 'Active',
    };
    const nextStatus = cycle[promo.status];
    const next = promos.map((p) => (p.id === promo.id ? { ...p, status: nextStatus } : p));
    persist(next, `${promo.code} set to ${nextStatus}.`);
  };

  const handleDelete = (promo: PromoItem) => {
    if (!confirm(`Delete promotion code ${promo.code}?`)) return;
    persist(
      promos.filter((p) => p.id !== promo.id),
      `Removed ${promo.code}.`
    );
  };

  return (
    <div className="space-y-8 max-w-7xl mx-auto">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-2xl bg-[#F4EDE1] border border-[#543c2f]/40 flex items-center justify-center text-[#543c2f] shadow-sm">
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
          onClick={openNew}
          className="px-4 py-2.5 rounded-xl text-xs font-bold flex items-center gap-1.5 transition-all shadow-soft bg-[#543c2f] hover:bg-[#674937] text-white self-start sm:self-auto"
        >
          <Plus className="w-4 h-4" />
          <span>New Promotion</span>
        </button>
      </div>

      {savedBanner && (
        <div className="p-3.5 rounded-2xl bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs flex items-center gap-2">
          <CheckCircle2 className="w-4 h-4 text-emerald-600" />
          {savedBanner}
        </div>
      )}

      {/* Promo Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
        {promos.map((promo) => (
          <div
            key={promo.id}
            className="bg-white rounded-2xl border border-[#E8E4DC] p-5 shadow-sm space-y-4 hover:border-[#543c2f]/50 transition-all flex flex-col justify-between"
          >
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <span className="font-mono text-xs font-bold px-3 py-1 rounded-lg bg-[#F4EDE1] text-[#543c2f] border border-[#543c2f]/40 tracking-wider">
                  {promo.code}
                </span>
                <button
                  onClick={() => handleToggleStatus(promo)}
                  title="Click to cycle status"
                  className={`text-[10px] font-bold uppercase tracking-wider px-2.5 py-0.5 rounded-full border cursor-pointer transition-colors ${
                    promo.status === 'Active'
                      ? 'bg-emerald-50 text-emerald-700 border-emerald-200 hover:bg-emerald-100'
                      : promo.status === 'Scheduled'
                      ? 'bg-[#F4EDE1] text-[#543c2f] border-[#e7d8c3]'
                      : 'bg-stone-100 text-stone-600 border-stone-200'
                  }`}
                >
                  {promo.status}
                </button>
              </div>

              <div>
                <p className="font-serif text-xl font-bold text-[#22201E]">{promo.discount}</p>
                <p className="text-xs text-[#6E6B65] mt-1 leading-relaxed">{promo.description}</p>
              </div>
            </div>

            <div className="pt-3 border-t border-[#E8E4DC] flex items-center justify-between text-[11px]">
              <span className="text-[#6E6B65]">Lola Studio Campaign</span>
              <div className="flex items-center gap-1.5">
                <button
                  onClick={() => openEdit(promo)}
                  className="p-1.5 rounded-lg hover:bg-[#F4EDE1] text-[#543c2f] transition-colors"
                  title="Edit promotion"
                >
                  <Pencil className="w-3.5 h-3.5" />
                </button>
                <button
                  onClick={() => handleDelete(promo)}
                  className="p-1.5 rounded-lg hover:bg-red-50 text-red-600 transition-colors"
                  title="Delete promotion"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Add / Edit Promo Modal */}
      {modalOpen && (
        <div className="fixed inset-0 z-50 bg-black/50 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl border border-[#E8E4DC] max-w-md w-full p-6 space-y-5 shadow-2xl">
            <div className="flex items-center justify-between border-b border-[#E8E4DC] pb-3">
              <h2 className="font-serif text-lg font-bold text-[#22201E]">
                {editing ? 'Edit Promotion' : 'New Promotion'}
              </h2>
              <button
                onClick={() => setModalOpen(false)}
                className="p-1.5 rounded-xl hover:bg-[#F4EDE1] text-[#6E6B65]"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleSave} className="space-y-4 text-xs">
              <div>
                <label className="block font-semibold text-[#22201E] mb-1">Promo Code *</label>
                <input
                  type="text"
                  required
                  value={form.code}
                  onChange={(e) => setForm({ ...form, code: e.target.value })}
                  placeholder="e.g. ZENLOLA15"
                  className="w-full font-mono uppercase bg-[#FCFAF6] border border-[#E8E4DC] rounded-xl px-3.5 py-2.5 text-[#22201E] focus:outline-none focus:ring-2 focus:ring-[#543c2f]/25"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-semibold text-[#22201E] mb-1">Discount Label *</label>
                  <input
                    type="text"
                    required
                    value={form.discount}
                    onChange={(e) => setForm({ ...form, discount: e.target.value })}
                    placeholder="e.g. 15% OFF"
                    className="w-full bg-[#FCFAF6] border border-[#E8E4DC] rounded-xl px-3.5 py-2.5 text-[#22201E] focus:outline-none focus:ring-2 focus:ring-[#543c2f]/25"
                  />
                </div>
                <div>
                  <label className="block font-semibold text-[#22201E] mb-1">Status</label>
                  <select
                    value={form.status}
                    onChange={(e) => setForm({ ...form, status: e.target.value as PromoItem['status'] })}
                    className="w-full bg-[#FCFAF6] border border-[#E8E4DC] rounded-xl px-3.5 py-2.5 text-[#22201E] focus:outline-none focus:ring-2 focus:ring-[#543c2f]/25"
                  >
                    <option value="Active">Active</option>
                    <option value="Scheduled">Scheduled</option>
                    <option value="Expired">Expired</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block font-semibold text-[#22201E] mb-1">Description</label>
                <textarea
                  rows={3}
                  value={form.description}
                  onChange={(e) => setForm({ ...form, description: e.target.value })}
                  placeholder="Campaign terms & applicable collections..."
                  className="w-full bg-[#FCFAF6] border border-[#E8E4DC] rounded-xl px-3.5 py-2.5 text-[#22201E] focus:outline-none focus:ring-2 focus:ring-[#543c2f]/25"
                />
              </div>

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
                  Save Promotion
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
