'use client';

import React, { useState, useEffect, useRef } from 'react';
import { usePathname, useRouter } from 'next/navigation';
import Image from 'next/image';
import Link from 'next/link';
import { useAuth } from '@/context/AuthContext';
import { AdminRole, UserRole, canAccessRoute, getRoleLabel } from '@/lib/rbac';
import { getOrders, getMessages } from '@/services/storeService';
import { Order } from '@/types';
import {
  LayoutDashboard,
  ShoppingBag,
  Package,
  Star,
  SlidersHorizontal,
  Boxes,
  Tag,
  BarChart3,
  Quote,
  Truck,
  Clock,
  Users,
  MessageSquare,
  Settings,
  LogOut,
  ExternalLink,
  Menu,
  X,
  ChevronDown,
  Check,
  Shield,
  ShieldCheck,
  Bell,
  ArrowUpRight,
} from 'lucide-react';

/* ─────────────────────────── Types ─────────────────────────── */
interface NavItem {
  name: string;
  href: string;
  icon: React.ElementType;
  badge?: number | string;
}

interface AdminNotification {
  id: string;
  title: string;
  time: string;
  customerName: string;
  details: string;
  unread: boolean;
  link: string;
}

const READ_NOTIFS_KEY = 'lola_read_notif_ids';

function getReadNotifIds(): string[] {
  if (typeof window === 'undefined') return [];
  try {
    const raw = localStorage.getItem(READ_NOTIFS_KEY);
    return raw ? JSON.parse(raw) : [];
  } catch {
    return [];
  }
}

function saveReadNotifIds(ids: string[]) {
  if (typeof window === 'undefined') return;
  localStorage.setItem(READ_NOTIFS_KEY, JSON.stringify(ids));
}

const NAV_ITEMS: NavItem[] = [
  { name: 'Dashboard',           href: '/admin',              icon: LayoutDashboard },
  { name: 'Order Management',    href: '/admin/orders',       icon: ShoppingBag },
  { name: 'Product Catalog',     href: '/admin/products',     icon: Package },
  { name: 'Featured Products',   href: '/admin/featured',     icon: Star },
  { name: 'Master Data',         href: '/admin/categories',   icon: SlidersHorizontal },
  { name: 'Stock & Inventory',   href: '/admin/inventory',    icon: Boxes },
  { name: 'Promotions & Offers', href: '/admin/promotions',   icon: Tag },
  { name: 'Analytics',           href: '/admin/analytics',    icon: BarChart3 },
  { name: 'Testimonials',        href: '/admin/testimonials', icon: Quote },
  { name: 'Delivery & Shipping', href: '/admin/shipping',     icon: Truck },
  { name: 'Audit Logs',          href: '/admin/logs',         icon: Clock },
  { name: 'User Management',     href: '/admin/customers',    icon: Users },
  { name: 'Messages',            href: '/admin/messages',     icon: MessageSquare },
  { name: 'System Settings',     href: '/admin/settings',     icon: Settings },
];

/* ─────────────────────── Sidebar View ──────────────────────── */
interface SidebarViewProps {
  currentPath: string;
  role: UserRole;
  orderBadgeCount: number;
  messageBadgeCount: number;
  onCloseMobile?: () => void;
  onLogout: () => void;
}

function SidebarView({
  currentPath,
  role,
  orderBadgeCount,
  messageBadgeCount,
  onCloseMobile,
  onLogout,
}: SidebarViewProps) {
  const visibleNavItems = NAV_ITEMS.filter((item) => canAccessRoute(role, item.href));
  const roleLabel = getRoleLabel(role);
  const accessBadgeLabel =
    role === 'owner' ? 'FULL OWNER ACCESS' : role === 'manager' ? 'MANAGER ACCESS' : 'ORDER STAFF ACCESS';

  return (
    <div className="flex flex-col h-full bg-white text-[#22201E]">
      {/* Brand Header */}
      <div className="px-6 py-5 border-b border-[#E8E4DC]">
        <Link href="/admin" className="flex items-center gap-3 group">
          <div className="relative w-9 h-9 flex-shrink-0">
            <Image src="/logo.png" alt="Lola Studio" fill className="object-contain" priority />
          </div>
          <div className="flex flex-col">
            <span className="font-serif font-bold text-sm tracking-[0.12em] text-[#22201E] uppercase leading-tight group-hover:text-[#543c2f] transition-colors">
              Lola Studio
            </span>
            <span className="text-[9px] font-bold tracking-[0.22em] text-[#543c2f] uppercase leading-none mt-1">
              Operations Panel
            </span>
          </div>
        </Link>
      </div>

      {/* Nav Group Label */}
      <div className="px-5 pt-4 pb-2 flex items-center justify-between">
        <span className="text-[10px] font-bold tracking-[0.18em] uppercase text-[#6E6B65]">Navigation</span>
        <span className="text-[9px] font-bold tracking-wider uppercase px-2 py-0.5 rounded-full bg-[#F4EDE1] text-[#543c2f] border border-[#e7d8c3]">
          {roleLabel}
        </span>
      </div>

      {/* Nav Items */}
      <nav className="flex-1 px-3 py-1 space-y-0.5 overflow-y-auto">
        {visibleNavItems.map((item) => {
          const active =
            item.href === '/admin' ? currentPath === '/admin' : currentPath.startsWith(item.href);
          const Icon = item.icon;
          return (
            <Link
              key={item.href}
              href={item.href}
              prefetch={true}
              onClick={onCloseMobile}
              className={`flex items-center gap-3 px-3.5 py-2.5 text-xs transition-all group ${
                active
                  ? 'bg-[#543c2f] text-white font-semibold rounded-2xl shadow-soft'
                  : 'text-[#6E6B65] hover:text-[#2d1e17] hover:bg-[#F4EDE1]/60 font-medium rounded-xl'
              }`}
            >
              <Icon
                className={`w-4 h-4 flex-shrink-0 ${
                  active ? 'text-white' : 'text-[#6E6B65] group-hover:text-[#543c2f]'
                }`}
              />
              <span className="leading-none">{item.name}</span>
              {item.href === '/admin/orders' && orderBadgeCount > 0 && (
                <span
                  className={`ml-auto text-[10px] font-bold px-2 py-0.5 rounded-full ${
                    active ? 'bg-white/20 text-white' : 'bg-[#543c2f] text-white'
                  }`}
                >
                  {orderBadgeCount}
                </span>
              )}
              {item.href === '/admin/messages' && messageBadgeCount > 0 && (
                <span
                  className={`ml-auto text-[10px] font-bold px-2 py-0.5 rounded-full ${
                    active ? 'bg-white/20 text-white' : 'bg-[#543c2f] text-white'
                  }`}
                >
                  {messageBadgeCount}
                </span>
              )}
            </Link>
          );
        })}
      </nav>

      {/* Bottom Actions */}
      <div className="p-3 border-t border-[#E8E4DC] space-y-2 bg-[#FAF7F2]">
        <div className="w-full flex items-center justify-center gap-2 py-2 px-3 rounded-xl border border-[#E8E4DC] bg-white text-[11px] font-semibold text-[#22201E] shadow-sm">
          <Shield className="w-3.5 h-3.5 text-[#543c2f]" />
          {accessBadgeLabel}
        </div>
        <a
          href="/"
          target="_blank"
          rel="noopener noreferrer"
          className="w-full flex items-center justify-center gap-2 py-2 px-3 rounded-xl border border-[#E8E4DC] bg-white text-[11px] font-medium text-[#6E6B65] hover:text-[#22201E] hover:border-[#543c2f]/40 transition-colors shadow-sm"
        >
          <ExternalLink className="w-3.5 h-3.5 text-[#6E6B65]" />
          Visit Online Store
        </a>
        <button
          onClick={onLogout}
          className="w-full flex items-center justify-center gap-2 py-2 px-3 rounded-xl border border-red-100 bg-red-50/60 text-[11px] font-semibold text-red-600 hover:bg-red-100/80 transition-colors shadow-sm"
        >
          <LogOut className="w-3.5 h-3.5" />
          Logout
        </button>
      </div>
    </div>
  );
}

/* ─────────────────────── Main Layout ───────────────────────── */
export default function AdminLayout({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();
  const { isAdmin, role, logout, switchRole, loading } = useAuth();

  const [mounted, setMounted] = useState(false);
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [roleMenuOpen, setRoleMenuOpen] = useState(false);
  const [notifOpen, setNotifOpen] = useState(false);
  const [notifications, setNotifications] = useState<AdminNotification[]>([]);
  const [pendingOrdersCount, setPendingOrdersCount] = useState(0);
  const [newMessagesCount, setNewMessagesCount] = useState(0);
  const [totalRevenue, setTotalRevenue] = useState(0);

  const roleDropdownRef = useRef<HTMLDivElement>(null);
  const notifRef = useRef<HTMLDivElement>(null);

  const unreadCount = notifications.length;

  useEffect(() => { setMounted(true); }, []);

  useEffect(() => {
    const syncOrdersAndNotifs = async () => {
      const [orders, msgs] = await Promise.all([getOrders(), getMessages()]);
      setPendingOrdersCount(orders.filter((o) => o.status === 'Pending').length);
      setNewMessagesCount(msgs.filter((m) => m.status === 'New').length);
      setTotalRevenue(
        orders.reduce((sum, o) => (o.status !== 'Cancelled' ? sum + (o.total || 0) : sum), 0)
      );

      const readIds = new Set(getReadNotifIds());
      const orderNotifs: AdminNotification[] = orders
        .filter((o) => !readIds.has(o.id))
        .slice(0, 8)
        .map((o) => ({
          id: o.id,
          title: `New Order: ${o.orderNumber}`,
          time: new Date(o.createdAt).toLocaleString('en-GB', {
            day: '2-digit',
            month: 'short',
            hour: '2-digit',
            minute: '2-digit',
          }),
          customerName: o.customer?.name || 'Customer',
          details: `LKR ${(o.total || 0).toLocaleString()} • ${o.items?.length || 0} item(s) • ${
            o.customer?.district || 'Sri Lanka'
          }`,
          unread: true,
          link: `/admin/orders?search=${o.orderNumber}`,
        }));

      const msgNotifs: AdminNotification[] = msgs
        .filter((m) => m.status === 'New' && !readIds.has(m.id))
        .slice(0, 8)
        .map((m) => ({
          id: m.id,
          title: `New Message: ${m.subject}`,
          time: new Date(m.createdAt).toLocaleString('en-GB', {
            day: '2-digit',
            month: 'short',
            hour: '2-digit',
            minute: '2-digit',
          }),
          customerName: m.name,
          details: m.preview,
          unread: true,
          link: '/admin/messages',
        }));

      setNotifications([...msgNotifs, ...orderNotifs].slice(0, 12));
    };

    if (mounted && isAdmin) {
      syncOrdersAndNotifs();
    }
    window.addEventListener('lola:store-updated', syncOrdersAndNotifs);
    window.addEventListener('storage', syncOrdersAndNotifs);
    return () => {
      window.removeEventListener('lola:store-updated', syncOrdersAndNotifs);
      window.removeEventListener('storage', syncOrdersAndNotifs);
    };
  }, [mounted, isAdmin, pathname]);

  // Close all dropdowns on outside click
  useEffect(() => {
    function onOutside(e: MouseEvent) {
      if (roleDropdownRef.current && !roleDropdownRef.current.contains(e.target as Node)) {
        setRoleMenuOpen(false);
      }
      if (notifRef.current && !notifRef.current.contains(e.target as Node)) {
        setNotifOpen(false);
      }
    }
    document.addEventListener('mousedown', onOutside);
    return () => document.removeEventListener('mousedown', onOutside);
  }, []);

  const currentPath = pathname || '';

  useEffect(() => {
    if (mounted && !loading && !isAdmin && currentPath !== '/admin/login') {
      router.push('/admin/login');
    }
  }, [mounted, isAdmin, loading, currentPath, router]);

  if (currentPath === '/admin/login') return <>{children}</>;

  if (!mounted || loading || !isAdmin) {
    return (
      <div className="min-h-screen bg-[#FAF7F2] flex items-center justify-center">
        <div className="flex flex-col items-center gap-3">
          <div className="w-8 h-8 border-2 border-[#543c2f] border-t-transparent rounded-full animate-spin" />
          <p className="text-xs text-[#6E6B65] uppercase tracking-widest font-medium">Verifying access…</p>
        </div>
      </div>
    );
  }

  const activeNavItem = NAV_ITEMS.find((item) =>
    item.href === '/admin' ? currentPath === '/admin' : currentPath.startsWith(item.href)
  );
  const pageTitle = activeNavItem ? activeNavItem.name : 'Operations Panel';

  const handleLogout = async () => { await logout(); router.push('/admin/login'); };

  const removeNotifications = (idsToRemove: string[]) => {
    const updatedRead = Array.from(new Set([...getReadNotifIds(), ...idsToRemove]));
    saveReadNotifIds(updatedRead);
    setNotifications((prev) => prev.filter((n) => !idsToRemove.includes(n.id)));
  };

  const markAllRead = () => {
    removeNotifications(notifications.map((n) => n.id));
  };
  const dismissNotif = (id: string) => {
    removeNotifications([id]);
  };
  const markRead = (id: string) => {
    removeNotifications([id]);
  };

  return (
    <div className="min-h-screen bg-[#FAF7F2] flex">

      {/* Desktop Sidebar */}
      <aside className="hidden lg:flex lg:flex-col w-64 bg-white border-r border-[#E8E4DC] flex-shrink-0 z-20 shadow-[1px_0_4px_rgba(0,0,0,0.02)]">
        <SidebarView
          currentPath={currentPath}
          role={role}
          orderBadgeCount={pendingOrdersCount}
          messageBadgeCount={newMessagesCount}
          onLogout={handleLogout}
        />
      </aside>

      {/* Mobile Sidebar Drawer */}
      {sidebarOpen && (
        <div className="lg:hidden fixed inset-0 z-50 flex">
          <div className="absolute inset-0 bg-black/40 backdrop-blur-sm" onClick={() => setSidebarOpen(false)} />
          <aside className="relative w-64 flex-shrink-0 flex flex-col z-10 bg-white border-r border-[#E8E4DC] shadow-xl">
            <div className="absolute top-4 right-4 z-20">
              <button
                onClick={() => setSidebarOpen(false)}
                className="p-1.5 rounded-xl text-[#6E6B65] hover:text-[#22201E] hover:bg-[#F4EDE1] transition-colors"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <SidebarView
              currentPath={currentPath}
              role={role}
              orderBadgeCount={pendingOrdersCount}
              messageBadgeCount={newMessagesCount}
              onCloseMobile={() => setSidebarOpen(false)}
              onLogout={handleLogout}
            />
          </aside>
        </div>
      )}

      {/* Main Content */}
      <div className="flex-1 flex flex-col min-w-0">

        {/* Top Bar */}
        <header className="bg-white border-b border-[#E8E4DC] px-4 sm:px-8 py-3.5 flex items-center justify-between sticky top-0 z-30 shadow-[0_1px_4px_rgba(0,0,0,0.03)]">

          {/* Left */}
          <div className="flex items-center gap-3">
            <button
              onClick={() => setSidebarOpen(true)}
              className="lg:hidden p-2 rounded-xl text-[#6E6B65] hover:text-[#22201E] hover:bg-[#F4EDE1] transition-colors"
            >
              <Menu className="w-5 h-5" />
            </button>
            <h1 className="font-serif text-xl sm:text-2xl font-bold text-[#22201E] tracking-tight">
              {pageTitle}
            </h1>
          </div>

          {/* Right */}
          <div className="flex items-center gap-2.5 sm:gap-4">

            {/* Revenue */}
            <div className="hidden sm:flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-[#543c2f]/10 border border-[#543c2f]/30 text-[#543c2f] text-xs font-semibold">
              <ArrowUpRight className="w-3.5 h-3.5" />
              LKR {totalRevenue.toLocaleString()}
            </div>

            {/* Role switcher */}
            <div className="relative" ref={roleDropdownRef}>
              <button
                onClick={() => setRoleMenuOpen(!roleMenuOpen)}
                className="flex items-center gap-1.5 px-3 py-1.5 rounded-full border border-[#E8E4DC] bg-[#FAF7F2] text-[11px] font-semibold text-[#22201E] hover:border-[#543c2f]/50 transition-all shadow-sm"
              >
                <ShieldCheck className="w-3.5 h-3.5 text-[#543c2f]" />
                ROLE: {getRoleLabel(role)}
                <ChevronDown className="w-3 h-3 text-[#6E6B65]" />
              </button>
              {roleMenuOpen && (
                <div className="absolute right-0 mt-2 w-44 bg-white rounded-2xl border border-[#E8E4DC] shadow-lg py-1.5 z-40 text-xs">
                  {(
                    [
                      { label: 'Owner', val: 'owner' as AdminRole },
                      { label: 'Manager', val: 'manager' as AdminRole },
                      { label: 'Order Staff', val: 'staff' as AdminRole },
                    ]
                  ).map(({ label, val }) => {
                    const activeRole = role === val;
                    return (
                      <button
                        key={val}
                        onClick={() => { switchRole(val); setRoleMenuOpen(false); }}
                        className={`w-full px-3.5 py-2 text-left flex items-center justify-between hover:bg-[#FAF7F2] font-medium transition-colors ${
                          activeRole ? 'bg-[#F4EDE1]/60 text-[#543c2f] font-semibold' : 'text-[#22201E]'
                        }`}
                      >
                        {label}
                        {activeRole && <Check className="w-3.5 h-3.5 text-[#543c2f]" />}
                      </button>
                    );
                  })}
                </div>
              )}
            </div>

            {/* Notifications */}
            <div className="relative" ref={notifRef}>
              <button
                onClick={() => setNotifOpen(!notifOpen)}
                className="relative p-2 rounded-xl text-[#6E6B65] hover:text-[#22201E] hover:bg-[#FAF7F2] transition-colors"
              >
                <Bell className="w-4 h-4" />
                {unreadCount > 0 && (
                  <span className="absolute top-0.5 right-0.5 w-4 h-4 bg-red-500 text-white rounded-full text-[9px] font-bold flex items-center justify-center leading-none">
                    {unreadCount}
                  </span>
                )}
              </button>

              {notifOpen && (
                <div className="absolute right-0 mt-2 w-80 bg-white rounded-2xl border border-[#E8E4DC] shadow-xl z-40 overflow-hidden">
                  {/* Notif header */}
                  <div className="flex items-center justify-between px-4 py-3 border-b border-[#E8E4DC] bg-[#FAF7F2]">
                    <div className="flex items-center gap-2">
                      <Bell className="w-3.5 h-3.5 text-[#22201E]" />
                      <span className="font-bold text-sm text-[#22201E]">Notifications</span>
                      {unreadCount > 0 && (
                        <span className="px-2 py-0.5 rounded-full bg-red-500 text-white text-[10px] font-bold">
                          {unreadCount} new
                        </span>
                      )}
                    </div>
                    <div className="flex items-center gap-3">
                      <button
                        onClick={markAllRead}
                        className="text-[11px] text-[#6E6B65] hover:text-[#22201E] flex items-center gap-1 transition-colors"
                      >
                        <Check className="w-3 h-3" /> All read
                      </button>
                      <button onClick={() => setNotifOpen(false)} className="text-[#6E6B65] hover:text-[#22201E]">
                        <X className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>

                  {/* Notif list */}
                  <div className="max-h-72 overflow-y-auto divide-y divide-[#E8E4DC]">
                    {notifications.length === 0 ? (
                      <div className="py-10 text-center text-xs text-[#6E6B65]">No notifications</div>
                    ) : (
                      notifications.map((notif) => (
                        <div
                          key={notif.id}
                          className={`flex items-start gap-3 px-4 py-3 hover:bg-[#FAF7F2] transition-colors ${
                            notif.unread ? 'border-l-2 border-[#543c2f]' : 'border-l-2 border-transparent'
                          }`}
                        >
                          <div className="w-9 h-9 rounded-full bg-[#543c2f]/15 flex items-center justify-center flex-shrink-0 mt-0.5">
                            {notif.link === '/admin/messages' ? (
                              <MessageSquare className="w-4 h-4 text-[#543c2f]" />
                            ) : (
                              <ShoppingBag className="w-4 h-4 text-[#543c2f]" />
                            )}
                          </div>
                          <div className="flex-1 min-w-0">
                            <div className="flex items-start justify-between gap-2">
                              <Link
                                href={notif.link}
                                prefetch={true}
                                onClick={() => { markRead(notif.id); setNotifOpen(false); }}
                                className="font-semibold text-xs text-[#22201E] hover:text-[#543c2f] transition-colors leading-snug"
                              >
                                {notif.title}
                              </Link>
                              <div className="flex items-center gap-1 flex-shrink-0">
                                <span className="text-[10px] text-[#6E6B65] whitespace-nowrap">{notif.time}</span>
                                <button onClick={() => dismissNotif(notif.id)} className="text-[#543c2f]/40 hover:text-[#6E6B65]">
                                  <X className="w-3 h-3" />
                                </button>
                              </div>
                            </div>
                            <p className="text-xs font-semibold text-[#22201E] mt-0.5">{notif.customerName}</p>
                            <p className="text-[11px] text-[#6E6B65] mt-0.5">{notif.details}</p>
                          </div>
                        </div>
                      ))
                    )}
                  </div>

                  {/* Footer links */}
                  <div className="flex border-t border-[#E8E4DC] divide-x divide-[#E8E4DC]">
                    <Link
                      href="/admin/orders"
                      prefetch={true}
                      onClick={() => setNotifOpen(false)}
                      className="flex-1 flex items-center justify-center gap-1.5 py-3 text-xs font-semibold text-[#6E6B65] hover:text-[#22201E] hover:bg-[#FAF7F2] transition-colors"
                    >
                      <ShoppingBag className="w-3.5 h-3.5" /> View Orders
                    </Link>
                    <Link
                      href="/admin/messages"
                      prefetch={true}
                      onClick={() => setNotifOpen(false)}
                      className="flex-1 flex items-center justify-center gap-1.5 py-3 text-xs font-semibold text-[#6E6B65] hover:text-[#22201E] hover:bg-[#FAF7F2] transition-colors"
                    >
                      <MessageSquare className="w-3.5 h-3.5" /> View Messages
                    </Link>
                  </div>
                </div>
              )}
            </div>

            {/* Admin profile */}
            <div className="flex items-center gap-2 pl-1 sm:pl-2 border-l border-[#E8E4DC]">
              <div className="w-8 h-8 rounded-full bg-[#2d1e17] text-white flex items-center justify-center font-bold text-xs shadow-sm">
                LS
              </div>
              <div className="hidden md:flex flex-col text-left">
                <span className="text-xs font-bold text-[#22201E] leading-none">Lola Studio</span>
                <span className="text-[9px] font-bold text-[#6E6B65] tracking-wider uppercase leading-none mt-1">
                  {role === 'owner' ? 'OWNER (ALL ACCESS)' : role === 'manager' ? 'MANAGER' : 'ORDER STAFF'}
                </span>
              </div>
            </div>

          </div>
        </header>

        {/* Page content */}
        <main className="flex-1 p-5 sm:p-7 lg:p-8 overflow-y-auto">
          {canAccessRoute(role, currentPath) ? (
            children
          ) : (
            <div className="max-w-lg mx-auto mt-16 bg-white rounded-2xl border border-[#E8E4DC] p-8 text-center shadow-sm space-y-4">
              <div className="w-12 h-12 rounded-2xl bg-[#F4EDE1] border border-[#e7d8c3] text-[#543c2f] flex items-center justify-center mx-auto">
                <Shield className="w-6 h-6" />
              </div>
              <h2 className="font-serif text-xl font-bold text-[#22201E]">Access Restricted</h2>
              <p className="text-xs text-[#6E6B65] leading-relaxed">
                The <span className="font-semibold text-[#543c2f]">{getRoleLabel(role)}</span> role does not have permission to view this page. Contact the Owner or switch roles to access all pages.
              </p>
              <div className="pt-2 flex items-center justify-center gap-3">
                <Link
                  href="/admin"
                  className="px-5 py-2.5 rounded-xl bg-[#543c2f] hover:bg-[#674937] text-white text-xs font-bold transition-colors"
                >
                  Back to Dashboard
                </Link>
              </div>
            </div>
          )}
        </main>
      </div>
    </div>
  );
}
