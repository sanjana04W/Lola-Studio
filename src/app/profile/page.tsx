'use client';

import React, { useState, useEffect, Suspense } from 'react';
import Link from 'next/link';
import { useRouter, useSearchParams } from 'next/navigation';
import { useAuth } from '@/context/AuthContext';
import { getOrders } from '@/services/storeService';
import { Order } from '@/types';
import { SRI_LANKA_DISTRICTS } from '@/lib/initialData';
import {
  ArrowLeft,
  LayoutGrid,
  ShoppingBag,
  Settings,
  LogOut,
  Mail,
  Phone,
  MapPin,
  CheckCircle2,
  Package,
} from 'lucide-react';

function ProfileContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const initialTab = searchParams?.get('tab') === 'orders' ? 'orders' : 'overview';

  const { customer, customerUpdateProfile, customerLogout } = useAuth();
  const [mounted, setMounted] = useState(false);
  const [tab, setTab] = useState<'overview' | 'orders' | 'settings'>(initialTab);
  const [orders, setOrders] = useState<Order[]>([]);
  const [loadingOrders, setLoadingOrders] = useState(true);

  // Settings form
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [address, setAddress] = useState('');
  const [city, setCity] = useState('');
  const [district, setDistrict] = useState('Colombo');
  const [savedMsg, setSavedMsg] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  useEffect(() => {
    if (mounted && !customer) {
      router.push('/login?redirect=/profile');
    }
  }, [mounted, customer, router]);

  useEffect(() => {
    if (customer) {
      setName(customer.name || '');
      setPhone(customer.phone || '');
      setAddress(customer.address || '');
      setCity(customer.city || '');
      setDistrict(customer.district || 'Colombo');

      (async () => {
        setLoadingOrders(true);
        const all = await getOrders();
        const mine = all.filter(
          (o) =>
            (customer.email && o.customer?.email?.toLowerCase() === customer.email.toLowerCase()) ||
            (customer.phone &&
              o.customer?.phone?.replace(/\s/g, '') === customer.phone.replace(/\s/g, ''))
        );
        setOrders(mine);
        setLoadingOrders(false);
      })();
    }
  }, [customer]);

  if (!mounted || !customer) {
    return (
      <div className="min-h-[60vh] flex items-center justify-center bg-[#FAF7F2]">
        <div className="w-7 h-7 border-2 border-[#543c2f] border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  const totalSpent = orders.reduce(
    (sum, o) => (o.status !== 'Cancelled' ? sum + (o.total || 0) : sum),
    0
  );

  const memberSince = new Date(customer.createdAt || Date.now()).toLocaleDateString('en-GB', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });

  const handleSaveSettings = (e: React.FormEvent) => {
    e.preventDefault();
    customerUpdateProfile({ name, phone, address, city, district });
    setSavedMsg(true);
    setTimeout(() => setSavedMsg(false), 3000);
  };

  const handleLogout = async () => {
    await customerLogout();
    router.push('/');
  };

  const initial = (customer.name || 'L').trim()[0]?.toUpperCase() || 'L';

  return (
    <div className="min-h-[calc(100vh-140px)] bg-[#FAF7F2] py-10 px-4 sm:px-6 lg:px-8">
      <div className="max-w-6xl mx-auto space-y-6">
        {/* Back to shop */}
        <Link
          href="/shop"
          className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-[#6E6B65] hover:text-[#543c2f] transition-colors"
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          Back to Shop
        </Link>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          {/* Left Sidebar Card */}
          <aside className="lg:col-span-3 bg-white rounded-3xl border border-[#E8E4DC] p-5 shadow-soft space-y-5">
            <div className="flex items-center gap-3 pb-4 border-b border-[#E8E4DC]">
              <div className="w-12 h-12 rounded-2xl bg-[#543c2f] text-white flex items-center justify-center font-serif text-xl font-bold shadow-sm flex-shrink-0">
                {initial}
              </div>
              <div className="min-w-0">
                <p className="font-serif text-base font-bold text-[#22201E] truncate">
                  {customer.name}
                </p>
                <p className="text-[10px] font-bold uppercase tracking-widest text-[#543c2f]">
                  Customer
                </p>
              </div>
            </div>

            <nav className="space-y-1 text-xs">
              <button
                onClick={() => setTab('overview')}
                className={`w-full flex items-center gap-2.5 px-3.5 py-2.5 rounded-xl transition-all ${
                  tab === 'overview'
                    ? 'bg-[#F4EDE1] text-[#543c2f] font-semibold'
                    : 'text-[#6E6B65] hover:text-[#22201E] hover:bg-[#FAF7F2] font-medium'
                }`}
              >
                <LayoutGrid className="w-4 h-4" />
                Overview
              </button>

              <button
                onClick={() => setTab('orders')}
                className={`w-full flex items-center gap-2.5 px-3.5 py-2.5 rounded-xl transition-all ${
                  tab === 'orders'
                    ? 'bg-[#F4EDE1] text-[#543c2f] font-semibold'
                    : 'text-[#6E6B65] hover:text-[#22201E] hover:bg-[#FAF7F2] font-medium'
                }`}
              >
                <ShoppingBag className="w-4 h-4" />
                Order History
                <span
                  className={`ml-auto px-2 py-0.5 rounded-full text-[10px] font-bold ${
                    tab === 'orders'
                      ? 'bg-[#543c2f] text-white'
                      : 'bg-[#F4EDE1] text-[#543c2f]'
                  }`}
                >
                  {orders.length}
                </span>
              </button>

              <button
                onClick={() => setTab('settings')}
                className={`w-full flex items-center gap-2.5 px-3.5 py-2.5 rounded-xl transition-all ${
                  tab === 'settings'
                    ? 'bg-[#F4EDE1] text-[#543c2f] font-semibold'
                    : 'text-[#6E6B65] hover:text-[#22201E] hover:bg-[#FAF7F2] font-medium'
                }`}
              >
                <Settings className="w-4 h-4" />
                Settings
              </button>

              <button
                onClick={handleLogout}
                className="w-full flex items-center gap-2.5 px-3.5 py-2.5 rounded-xl text-red-600 hover:bg-red-50 font-medium transition-all"
              >
                <LogOut className="w-4 h-4" />
                Logout
              </button>
            </nav>
          </aside>

          {/* Right Main Panel */}
          <div className="lg:col-span-9 space-y-6">
            <div>
              <h1 className="font-serif text-3xl font-bold text-[#22201E]">
                Welcome Back, {customer.name.split(' ')[0]}!
              </h1>
              <p className="text-xs text-[#6E6B65] mt-1">
                Manage your order history, delivery details, and keep your contact information up-to-date.
              </p>
            </div>

            {/* 3 KPI Cards */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div className="bg-white rounded-2xl border border-[#E8E4DC] p-5 shadow-soft space-y-1">
                <p className="text-[10px] font-bold uppercase tracking-widest text-[#6E6B65]">
                  Total Orders
                </p>
                <p className="font-serif text-2xl font-bold text-[#22201E]">{orders.length}</p>
              </div>
              <div className="bg-white rounded-2xl border border-[#E8E4DC] p-5 shadow-soft space-y-1">
                <p className="text-[10px] font-bold uppercase tracking-widest text-[#6E6B65]">
                  Total Spent
                </p>
                <p className="font-serif text-2xl font-bold text-[#543c2f]">
                  LKR {totalSpent.toLocaleString()}
                </p>
              </div>
              <div className="bg-white rounded-2xl border border-[#E8E4DC] p-5 shadow-soft space-y-1">
                <p className="text-[10px] font-bold uppercase tracking-widest text-[#6E6B65]">
                  Member Since
                </p>
                <p className="font-serif text-base font-bold text-[#22201E] pt-1">{memberSince}</p>
              </div>
            </div>

            {/* Tab Content */}
            {tab === 'overview' && (
              <div className="bg-white rounded-3xl border border-[#E8E4DC] p-6 sm:p-8 shadow-soft space-y-6">
                <div className="flex items-center justify-between border-b border-[#E8E4DC] pb-4">
                  <h2 className="font-serif text-lg font-bold text-[#22201E]">Account Overview</h2>
                  <button
                    onClick={() => setTab('settings')}
                    className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#543c2f] hover:underline"
                  >
                    <Settings className="w-3.5 h-3.5" />
                    Edit Details
                  </button>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 text-xs">
                  <div className="space-y-1.5">
                    <p className="text-[10px] font-bold uppercase tracking-widest text-[#6E6B65]">
                      Email Address
                    </p>
                    <p className="flex items-center gap-2 font-medium text-[#22201E]">
                      <Mail className="w-4 h-4 text-[#543c2f]" />
                      {customer.email}
                    </p>
                  </div>

                  <div className="space-y-1.5">
                    <p className="text-[10px] font-bold uppercase tracking-widest text-[#6E6B65]">
                      Phone Number
                    </p>
                    <p className="flex items-center gap-2 font-medium text-[#22201E]">
                      <Phone className="w-4 h-4 text-[#543c2f]" />
                      {customer.phone || 'Not provided yet.'}
                    </p>
                  </div>

                  <div className="sm:col-span-2 space-y-1.5">
                    <p className="text-[10px] font-bold uppercase tracking-widest text-[#6E6B65]">
                      Default Delivery Address
                    </p>
                    <p className="flex items-center gap-2 font-medium text-[#22201E]">
                      <MapPin className="w-4 h-4 text-[#543c2f]" />
                      {customer.address
                        ? `${customer.address}${customer.city ? `, ${customer.city}` : ''}${
                            customer.district ? ` (${customer.district})` : ''
                          }`
                        : 'No delivery address provided yet.'}
                    </p>
                  </div>
                </div>
              </div>
            )}

            {tab === 'orders' && (
              <div className="bg-white rounded-3xl border border-[#E8E4DC] p-6 sm:p-8 shadow-soft space-y-5">
                <h2 className="font-serif text-lg font-bold text-[#22201E] border-b border-[#E8E4DC] pb-4">
                  Order History
                </h2>

                {loadingOrders ? (
                  <div className="py-12 flex justify-center">
                    <div className="w-6 h-6 border-2 border-[#543c2f] border-t-transparent rounded-full animate-spin" />
                  </div>
                ) : orders.length === 0 ? (
                  <div className="py-12 text-center space-y-3">
                    <Package className="w-8 h-8 text-[#D8D4CC] mx-auto" />
                    <p className="text-xs text-[#6E6B65]">You haven&apos;t placed any orders yet.</p>
                    <Link
                      href="/shop"
                      className="inline-block px-5 py-2.5 rounded-xl bg-[#543c2f] hover:bg-[#674937] text-white text-xs font-bold"
                    >
                      Explore Handcrafted Pieces
                    </Link>
                  </div>
                ) : (
                  <div className="space-y-3">
                    {orders.map((order) => (
                      <div
                        key={order.id}
                        className="p-4 rounded-2xl border border-[#E8E4DC] bg-[#FCFAF6] flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs"
                      >
                        <div>
                          <p className="font-mono font-bold text-[#22201E]">{order.orderNumber}</p>
                          <p className="text-[11px] text-[#6E6B65] mt-0.5">
                            {new Date(order.createdAt).toLocaleDateString('en-GB', {
                              day: 'numeric',
                              month: 'short',
                              year: 'numeric',
                            })}{' '}
                            • {order.items?.length || 0} item(s)
                          </p>
                        </div>
                        <div className="flex items-center gap-3">
                          <span className="px-2.5 py-1 rounded-full text-[10px] font-bold uppercase bg-[#F4EDE1] text-[#543c2f] border border-[#e7d8c3]">
                            {order.status}
                          </span>
                          <span className="font-bold text-[#22201E]">
                            LKR {(order.total || 0).toLocaleString()}
                          </span>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}

            {tab === 'settings' && (
              <form
                onSubmit={handleSaveSettings}
                className="bg-white rounded-3xl border border-[#E8E4DC] p-6 sm:p-8 shadow-soft space-y-5"
              >
                <div className="flex items-center justify-between border-b border-[#E8E4DC] pb-4">
                  <h2 className="font-serif text-lg font-bold text-[#22201E]">Profile Settings</h2>
                  {savedMsg && (
                    <span className="inline-flex items-center gap-1 text-xs font-semibold text-emerald-700">
                      <CheckCircle2 className="w-4 h-4" /> Saved!
                    </span>
                  )}
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
                  <div>
                    <label className="block font-semibold text-[#22201E] mb-1.5">Full Name</label>
                    <input
                      type="text"
                      required
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      className="w-full bg-[#FCFAF6] border border-[#E8E4DC] rounded-xl px-3.5 py-2.5 text-[#22201E] focus:outline-none focus:ring-2 focus:ring-[#543c2f]/25 focus:border-[#543c2f]"
                    />
                  </div>
                  <div>
                    <label className="block font-semibold text-[#22201E] mb-1.5">Phone Number</label>
                    <input
                      type="tel"
                      value={phone}
                      onChange={(e) => setPhone(e.target.value)}
                      placeholder="077 123 4567"
                      className="w-full bg-[#FCFAF6] border border-[#E8E4DC] rounded-xl px-3.5 py-2.5 text-[#22201E] focus:outline-none focus:ring-2 focus:ring-[#543c2f]/25 focus:border-[#543c2f]"
                    />
                  </div>
                  <div className="sm:col-span-2">
                    <label className="block font-semibold text-[#22201E] mb-1.5">
                      Default Delivery Address
                    </label>
                    <input
                      type="text"
                      value={address}
                      onChange={(e) => setAddress(e.target.value)}
                      placeholder="House No, Street Name, Landmark"
                      className="w-full bg-[#FCFAF6] border border-[#E8E4DC] rounded-xl px-3.5 py-2.5 text-[#22201E] focus:outline-none focus:ring-2 focus:ring-[#543c2f]/25 focus:border-[#543c2f]"
                    />
                  </div>
                  <div>
                    <label className="block font-semibold text-[#22201E] mb-1.5">City / Town</label>
                    <input
                      type="text"
                      value={city}
                      onChange={(e) => setCity(e.target.value)}
                      placeholder="e.g. Negombo"
                      className="w-full bg-[#FCFAF6] border border-[#E8E4DC] rounded-xl px-3.5 py-2.5 text-[#22201E] focus:outline-none focus:ring-2 focus:ring-[#543c2f]/25 focus:border-[#543c2f]"
                    />
                  </div>
                  <div>
                    <label className="block font-semibold text-[#22201E] mb-1.5">District</label>
                    <select
                      value={district}
                      onChange={(e) => setDistrict(e.target.value)}
                      className="w-full bg-[#FCFAF6] border border-[#E8E4DC] rounded-xl px-3.5 py-2.5 text-[#22201E] focus:outline-none focus:ring-2 focus:ring-[#543c2f]/25 focus:border-[#543c2f]"
                    >
                      {SRI_LANKA_DISTRICTS.map((d) => (
                        <option key={d} value={d}>
                          {d}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>

                <div className="pt-2 flex justify-end">
                  <button
                    type="submit"
                    className="px-6 py-2.5 rounded-xl bg-[#543c2f] hover:bg-[#674937] text-white text-xs font-bold shadow-soft transition-colors"
                  >
                    Save Changes
                  </button>
                </div>
              </form>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

export default function ProfilePage() {
  return (
    <Suspense
      fallback={
        <div className="min-h-[60vh] flex items-center justify-center bg-[#FAF7F2]">
          <div className="w-7 h-7 border-2 border-[#543c2f] border-t-transparent rounded-full animate-spin" />
        </div>
      }
    >
      <ProfileContent />
    </Suspense>
  );
}
