'use client';

import React, { useState, useEffect } from 'react';
import { getCustomers, getOrders } from '@/services/storeService';
import { Customer } from '@/types';
import {
  AdminRole,
  PermissionId,
  PERMISSION_GROUPS,
  ALL_PERMISSIONS,
  ROLE_DEFAULT_PERMISSIONS,
} from '@/lib/rbac';
import {
  Users,
  Search,
  MessageCircle,
  Sparkles,
  ShieldCheck,
  Plus,
  Crown,
  User as UserIcon,
  Eye,
  Power,
  Pencil,
  Trash2,
  X,
  Check,
  LayoutDashboard,
  ShoppingBag,
  Package,
  MessageSquare,
  BarChart3,
  Settings,
} from 'lucide-react';

interface StaffMember {
  id: string;
  name: string;
  email: string;
  role: AdminRole;
  active: boolean;
  permissions: PermissionId[];
  protected?: boolean;
}

const INITIAL_STAFF: StaffMember[] = [
  {
    id: 'staff-owner',
    name: 'Lola Studio Owner',
    email: 'owner@lolastudio.lk',
    role: 'owner',
    active: true,
    permissions: [...ALL_PERMISSIONS],
    protected: true,
  },
  {
    id: 'staff-manager',
    name: 'Kavindi Perera',
    email: 'kavindi@lolastudio.lk',
    role: 'manager',
    active: true,
    permissions: [...ROLE_DEFAULT_PERMISSIONS.manager],
  },
  {
    id: 'staff-order',
    name: 'Kasun Silva',
    email: 'kasun@lolastudio.lk',
    role: 'staff',
    active: true,
    permissions: [...ROLE_DEFAULT_PERMISSIONS.staff],
  },
];

const GROUP_ICONS: Record<string, React.ElementType> = {
  dashboard: LayoutDashboard,
  orders: ShoppingBag,
  products: Package,
  messages: MessageSquare,
  customers: Users,
  analytics: BarChart3,
  settings: Settings,
};

function getInitials(name: string) {
  const parts = name.trim().split(/\s+/);
  if (parts.length >= 2) return `${parts[0][0]}${parts[1][0]}`.toUpperCase();
  return name.slice(0, 2).toUpperCase();
}

function summarizePermissions(perms: PermissionId[], role: AdminRole): string {
  if (role === 'owner' || perms.length === ALL_PERMISSIONS.length) {
    return 'All pages & features';
  }
  const labels: string[] = [];
  if (perms.includes('view_dashboard')) labels.push('Dashboard');
  if (perms.includes('view_orders')) labels.push('Orders');
  if (perms.includes('view_products') || perms.includes('manage_inventory')) labels.push('Stock & Products');
  if (perms.includes('view_analytics')) labels.push('Analytics');
  if (perms.includes('view_messages')) labels.push('Messages');
  return labels.slice(0, 4).join(', ') || 'Custom access';
}

export default function UserManagementPage() {
  const [activeTab, setActiveTab] = useState<'staff' | 'customers'>('staff');

  // Staff RBAC state
  const [staffList, setStaffList] = useState<StaffMember[]>(INITIAL_STAFF);
  const [staffSearch, setStaffSearch] = useState('');
  const [editingStaff, setEditingStaff] = useState<StaffMember | null>(null);
  const [isNewStaff, setIsNewStaff] = useState(false);
  const [viewingStaff, setViewingStaff] = useState<StaffMember | null>(null);

  // Modal form fields
  const [formName, setFormName] = useState('');
  const [formEmail, setFormEmail] = useState('');
  const [formActive, setFormActive] = useState(true);
  const [formRole, setFormRole] = useState<AdminRole>('staff');
  const [formPermissions, setFormPermissions] = useState<PermissionId[]>([]);

  // Customer directory state
  const [customers, setCustomers] = useState<Customer[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');

  useEffect(() => {
    async function load() {
      setLoading(true);
      const list = await getCustomers();
      if (list.length === 0) {
        const orders = await getOrders();
        const map = new Map<string, Customer>();
        for (const o of orders) {
          const phone = o.customer.phone.replace(/\s+/g, '');
          if (map.has(phone)) {
            const existing = map.get(phone)!;
            existing.totalOrders += 1;
            existing.totalSpent += o.total;
            existing.isRepeatCustomer = true;
          } else {
            map.set(phone, {
              id: phone,
              name: o.customer.name,
              phone: o.customer.phone,
              email: o.customer.email,
              address: o.customer.address,
              district: o.customer.district,
              totalOrders: 1,
              totalSpent: o.total,
              lastOrderDate: o.createdAt,
              isRepeatCustomer: false,
            });
          }
        }
        setCustomers(Array.from(map.values()));
      } else {
        setCustomers(list);
      }
      setLoading(false);
    }
    load();
  }, []);

  const openAddStaff = () => {
    setIsNewStaff(true);
    setEditingStaff(null);
    setFormName('');
    setFormEmail('');
    setFormActive(true);
    setFormRole('staff');
    setFormPermissions([...ROLE_DEFAULT_PERMISSIONS.staff]);
  };

  const openEditStaff = (member: StaffMember) => {
    setIsNewStaff(false);
    setEditingStaff(member);
    setFormName(member.name);
    setFormEmail(member.email);
    setFormActive(member.active);
    setFormRole(member.role);
    setFormPermissions(
      member.role === 'owner' ? [...ALL_PERMISSIONS] : [...member.permissions]
    );
  };

  const closeStaffModal = () => {
    setIsNewStaff(false);
    setEditingStaff(null);
  };

  const handleSelectRole = (nextRole: AdminRole) => {
    setFormRole(nextRole);
    setFormPermissions([...ROLE_DEFAULT_PERMISSIONS[nextRole]]);
  };

  const togglePermission = (permId: PermissionId) => {
    setFormPermissions((prev) =>
      prev.includes(permId) ? prev.filter((p) => p !== permId) : [...prev, permId]
    );
  };

  const handleSaveStaff = (e: React.FormEvent) => {
    e.preventDefault();
    if (!formName.trim() || !formEmail.trim()) return;

    const finalPerms = formRole === 'owner' ? [...ALL_PERMISSIONS] : formPermissions;

    if (isNewStaff) {
      const created: StaffMember = {
        id: `staff-${Date.now()}`,
        name: formName.trim(),
        email: formEmail.trim().toLowerCase(),
        role: formRole,
        active: formActive,
        permissions: finalPerms,
      };
      setStaffList((prev) => [...prev, created]);
    } else if (editingStaff) {
      setStaffList((prev) =>
        prev.map((m) =>
          m.id === editingStaff.id
            ? {
                ...m,
                name: formName.trim(),
                email: formEmail.trim().toLowerCase(),
                role: formRole,
                active: formActive,
                permissions: finalPerms,
              }
            : m
        )
      );
    }
    closeStaffModal();
  };

  const toggleStaffActive = (id: string) => {
    setStaffList((prev) =>
      prev.map((m) => (m.id === id && !m.protected ? { ...m, active: !m.active } : m))
    );
  };

  const deleteStaff = (id: string) => {
    setStaffList((prev) => prev.filter((m) => m.id !== id || m.protected));
  };

  const filteredStaff = staffList.filter((m) => {
    if (!staffSearch.trim()) return true;
    const q = staffSearch.toLowerCase();
    return m.name.toLowerCase().includes(q) || m.email.toLowerCase().includes(q);
  });

  const filteredCustomers = customers.filter((c) => {
    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase();
      return (
        c.name.toLowerCase().includes(q) ||
        c.phone.includes(q) ||
        c.district.toLowerCase().includes(q)
      );
    }
    return true;
  });

  const totalCustomerSpend = customers.reduce((sum, c) => sum + c.totalSpent, 0);
  const repeatCount = customers.filter((c) => c.isRepeatCustomer).length;

  return (
    <div className="space-y-6 max-w-7xl mx-auto">
      {/* Header Card */}
      <div className="bg-white rounded-2xl border border-[#E8E4DC] p-5 sm:p-6 shadow-[0_1px_4px_rgba(0,0,0,0.05)] flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-center gap-4">
          <div className="w-11 h-11 rounded-2xl bg-[#F4EDE1] border border-[#e7d8c3] flex items-center justify-center text-[#543c2f] flex-shrink-0">
            <ShieldCheck className="w-5 h-5" />
          </div>
          <div>
            <h1 className="font-serif text-xl sm:text-2xl font-bold text-[#22201E]">
              Backend Staff Profiles
            </h1>
            <p className="text-xs text-[#6E6B65] mt-0.5">
              Manage Role-Based Access Control (RBAC) permissions &amp; staff logins for Lola Studio.
            </p>
          </div>
        </div>

        <button
          onClick={openAddStaff}
          className="px-4 py-2.5 rounded-xl bg-[#543c2f] hover:bg-[#674937] text-white text-xs font-bold uppercase tracking-wider flex items-center justify-center gap-2 shadow-soft transition-all self-start sm:self-auto"
        >
          <Plus className="w-4 h-4" />
          Add Staff Member
        </button>
      </div>

      {/* Tabs */}
      <div className="flex items-center gap-2 border-b border-[#E8E4DC] pb-3">
        <button
          onClick={() => setActiveTab('staff')}
          className={`px-4 py-2 rounded-xl text-xs font-semibold transition-all ${
            activeTab === 'staff'
              ? 'bg-[#F4EDE1] text-[#543c2f] border border-[#543c2f]/30 shadow-xs'
              : 'text-[#6E6B65] hover:text-[#22201E] hover:bg-white'
          }`}
        >
          Staff &amp; Access Roles ({staffList.length})
        </button>
        <button
          onClick={() => setActiveTab('customers')}
          className={`px-4 py-2 rounded-xl text-xs font-semibold transition-all ${
            activeTab === 'customers'
              ? 'bg-[#F4EDE1] text-[#543c2f] border border-[#543c2f]/30 shadow-xs'
              : 'text-[#6E6B65] hover:text-[#22201E] hover:bg-white'
          }`}
        >
          Customer Accounts ({customers.length})
        </button>
      </div>

      {activeTab === 'staff' ? (
        <div className="space-y-4">
          {/* Staff Search */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div className="relative w-full sm:w-80">
              <input
                type="text"
                placeholder="Search staff by name or email…"
                value={staffSearch}
                onChange={(e) => setStaffSearch(e.target.value)}
                className="w-full text-xs bg-white border border-[#E8E4DC] rounded-xl py-2.5 pl-9 pr-3 text-[#22201E] placeholder-[#6E6B65]/70 focus:outline-none focus:ring-2 focus:ring-[#543c2f]/25 focus:border-[#543c2f] transition-all"
              />
              <Search className="w-4 h-4 text-[#6E6B65] absolute left-3 top-2.5 pointer-events-none" />
            </div>
            <span className="text-xs text-[#6E6B65]">
              Showing {filteredStaff.length} {filteredStaff.length === 1 ? 'member' : 'members'}
            </span>
          </div>

          {/* Staff Table */}
          <div className="bg-white rounded-2xl border border-[#E8E4DC] shadow-[0_1px_4px_rgba(0,0,0,0.06)] overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead>
                  <tr className="bg-[#FCFAF6] border-b border-[#E8E4DC] text-[#6E6B65] uppercase text-[10px] tracking-widest">
                    <th className="py-3.5 px-5 font-semibold">Member</th>
                    <th className="py-3.5 px-5 font-semibold">Role</th>
                    <th className="py-3.5 px-5 font-semibold">Permissions</th>
                    <th className="py-3.5 px-5 font-semibold">Status</th>
                    <th className="py-3.5 px-5 font-semibold text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#E8E4DC]">
                  {filteredStaff.map((member) => (
                    <tr key={member.id} className="hover:bg-[#FAF7F2] transition-colors">
                      <td className="py-4 px-5">
                        <div className="flex items-center gap-3">
                          <div
                            className={`w-9 h-9 rounded-full flex items-center justify-center font-bold text-xs flex-shrink-0 ${
                              member.role === 'owner'
                                ? 'bg-[#543c2f] text-white'
                                : member.role === 'manager'
                                ? 'bg-[#2d1e17] text-white'
                                : 'bg-[#F4EDE1] text-[#543c2f] border border-[#e7d8c3]'
                            }`}
                          >
                            {getInitials(member.name)}
                          </div>
                          <div>
                            <p className="font-bold text-[#22201E]">{member.name}</p>
                            <p className="text-[11px] text-[#6E6B65]">{member.email}</p>
                          </div>
                        </div>
                      </td>

                      <td className="py-4 px-5">
                        {member.role === 'owner' && (
                          <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[10px] font-bold uppercase tracking-wider bg-[#F4EDE1] text-[#543c2f] border border-[#543c2f]/30">
                            <Crown className="w-3 h-3" /> Owner
                          </span>
                        )}
                        {member.role === 'manager' && (
                          <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[10px] font-bold uppercase tracking-wider bg-[#FAF7F2] text-[#22201E] border border-[#E8E4DC]">
                            <ShieldCheck className="w-3 h-3 text-[#543c2f]" /> Manager
                          </span>
                        )}
                        {member.role === 'staff' && (
                          <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[10px] font-bold uppercase tracking-wider bg-blue-50 text-blue-700 border border-blue-200">
                            <UserIcon className="w-3 h-3" /> Order Staff
                          </span>
                        )}
                      </td>

                      <td className="py-4 px-5">
                        <p className="font-semibold text-[#22201E]">
                          {member.role === 'owner'
                            ? 'All permissions'
                            : `${member.permissions.length} permissions`}
                        </p>
                        <p className="text-[11px] text-[#6E6B65]">
                          {summarizePermissions(member.permissions, member.role)}
                        </p>
                      </td>

                      <td className="py-4 px-5">
                        {member.active ? (
                          <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[10px] font-bold uppercase tracking-wider bg-emerald-50 text-emerald-700 border border-emerald-200">
                            <span className="w-1.5 h-1.5 rounded-full bg-emerald-500" />
                            Active
                          </span>
                        ) : (
                          <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[10px] font-bold uppercase tracking-wider bg-stone-100 text-[#6E6B65] border border-[#E8E4DC]">
                            <span className="w-1.5 h-1.5 rounded-full bg-[#6E6B65]" />
                            Inactive
                          </span>
                        )}
                      </td>

                      <td className="py-4 px-5 text-right">
                        <div className="inline-flex items-center gap-1.5 text-[#6E6B65]">
                          <button
                            onClick={() => setViewingStaff(member)}
                            title="View permissions"
                            className="p-1.5 rounded-lg hover:bg-[#F4EDE1] hover:text-[#543c2f] transition-colors"
                          >
                            <Eye className="w-4 h-4" />
                          </button>
                          <button
                            onClick={() => toggleStaffActive(member.id)}
                            disabled={member.protected}
                            title={member.protected ? 'Primary owner cannot be deactivated' : 'Toggle status'}
                            className="p-1.5 rounded-lg hover:bg-[#F4EDE1] hover:text-[#543c2f] transition-colors disabled:opacity-40 disabled:cursor-not-allowed"
                          >
                            <Power className="w-4 h-4" />
                          </button>
                          <button
                            onClick={() => openEditStaff(member)}
                            title="Edit role & permissions"
                            className="p-1.5 rounded-lg hover:bg-[#F4EDE1] hover:text-[#543c2f] transition-colors"
                          >
                            <Pencil className="w-4 h-4" />
                          </button>
                          {!member.protected && (
                            <button
                              onClick={() => deleteStaff(member.id)}
                              title="Remove staff member"
                              className="p-1.5 rounded-lg hover:bg-red-50 hover:text-red-600 transition-colors"
                            >
                              <Trash2 className="w-4 h-4" />
                            </button>
                          )}
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      ) : (
        <div className="space-y-6">
          {/* KPI Stats */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div className="p-5 rounded-2xl bg-white border border-[#E8E4DC] shadow-[0_1px_4px_rgba(0,0,0,0.06)] space-y-1.5">
              <p className="text-[10px] font-semibold uppercase tracking-widest text-[#6E6B65]">Total Unique Customers</p>
              <p className="font-serif text-2xl font-bold text-[#22201E]">{customers.length} Contacts</p>
              <p className="text-[11px] text-[#6E6B65]">Acquired via social media &amp; website COD</p>
            </div>
            <div className="p-5 rounded-2xl bg-white border border-[#E8E4DC] shadow-[0_1px_4px_rgba(0,0,0,0.06)] space-y-1.5">
              <p className="text-[10px] font-semibold uppercase tracking-widest text-[#6E6B65]">Repeat Buyer Loyalty</p>
              <p className="font-serif text-2xl font-bold text-emerald-700">{repeatCount} Repeat Clients</p>
              <p className="text-[11px] text-[#6E6B65]">High affinity for new product releases</p>
            </div>
            <div className="p-5 rounded-2xl bg-white border border-[#E8E4DC] shadow-[0_1px_4px_rgba(0,0,0,0.06)] space-y-1.5">
              <p className="text-[10px] font-semibold uppercase tracking-widest text-[#6E6B65]">Lifetime Customer Value</p>
              <p className="font-serif text-2xl font-bold text-[#22201E]">LKR {totalCustomerSpend.toLocaleString()}</p>
              <p className="text-[11px] text-[#6E6B65]">Avg LKR {customers.length > 0 ? Math.round(totalCustomerSpend / customers.length).toLocaleString() : 0} per client</p>
            </div>
          </div>

          {/* Search */}
          <div className="bg-white border border-[#E8E4DC] rounded-2xl p-4 flex items-center justify-between shadow-[0_1px_4px_rgba(0,0,0,0.05)]">
            <div className="relative w-full sm:w-96">
              <input
                type="text"
                placeholder="Search by customer name, phone, or district…"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full text-xs bg-[#FCFAF6] border border-[#E8E4DC] rounded-xl py-2.5 pl-9 pr-3 text-[#22201E] placeholder-[#C4C0B8] focus:outline-none focus:ring-2 focus:ring-[#543c2f]/30 focus:border-[#543c2f] transition-all"
              />
              <Search className="w-4 h-4 text-[#C4C0B8] absolute left-3 top-2.5 pointer-events-none" />
            </div>
            <span className="text-xs text-[#6E6B65] hidden sm:inline">{filteredCustomers.length} customers</span>
          </div>

          {/* Customer Table */}
          <div className="bg-white rounded-2xl border border-[#E8E4DC] shadow-[0_1px_4px_rgba(0,0,0,0.06)] overflow-hidden">
            {loading ? (
              <div className="py-16 flex items-center justify-center">
                <div className="w-6 h-6 border-2 border-[#543c2f] border-t-transparent rounded-full animate-spin" />
              </div>
            ) : filteredCustomers.length === 0 ? (
              <div className="py-16 text-center">
                <Users className="w-8 h-8 text-[#D8D4CC] mx-auto mb-3" />
                <p className="text-xs text-[#6E6B65]">No customers yet. Orders placed on the website register here automatically.</p>
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs">
                  <thead>
                    <tr className="bg-[#FCFAF6] border-b border-[#E8E4DC] text-[#6E6B65] uppercase text-[10px] tracking-widest">
                      <th className="py-3 px-4 font-semibold">Customer</th>
                      <th className="py-3 px-4 font-semibold">Location</th>
                      <th className="py-3 px-4 font-semibold">Orders</th>
                      <th className="py-3 px-4 font-semibold">Total Spent</th>
                      <th className="py-3 px-4 font-semibold">Last Order</th>
                      <th className="py-3 px-4 font-semibold">Loyalty</th>
                      <th className="py-3 px-4 font-semibold text-right">Contact</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#E8E4DC]">
                    {filteredCustomers.map((customer) => (
                      <tr key={customer.id} className="hover:bg-[#FCFAF6] transition-colors">
                        <td className="py-3 px-4">
                          <p className="font-bold text-[#22201E]">{customer.name}</p>
                          <p className="text-[10px] text-[#6E6B65]">{customer.email || 'No email'}</p>
                        </td>
                        <td className="py-3 px-4">
                          <p className="font-medium text-[#22201E]">{customer.district} District</p>
                          <p className="text-[10px] text-[#6E6B65] truncate max-w-[140px]">{customer.address}</p>
                        </td>
                        <td className="py-3 px-4 font-semibold text-[#22201E]">
                          {customer.totalOrders} {customer.totalOrders === 1 ? 'order' : 'orders'}
                        </td>
                        <td className="py-3 px-4 font-bold text-[#22201E]">LKR {customer.totalSpent.toLocaleString()}</td>
                        <td className="py-3 px-4 text-[#6E6B65]">
                          {new Date(customer.lastOrderDate).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' })}
                        </td>
                        <td className="py-3 px-4">
                          {customer.isRepeatCustomer ? (
                            <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[10px] font-bold uppercase tracking-wider border border-[#543c2f]/20 bg-[#F4EDE1] text-[#543c2f]">
                              <Sparkles className="w-3 h-3" /> VIP Repeat
                            </span>
                          ) : (
                            <span className="px-2.5 py-1 rounded-full bg-[#F4EDE1] text-[#6E6B65] text-[10px] font-semibold">First-Time</span>
                          )}
                        </td>
                        <td className="py-3 px-4 text-right">
                          <a
                            href={`https://wa.me/94${customer.phone.replace(/^0/, '').replace(/\s/g, '')}?text=${encodeURIComponent(`Hello ${customer.name}, thank you for supporting Lola Studio!`)}`}
                            target="_blank" rel="noopener noreferrer"
                            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-emerald-50 text-emerald-800 hover:bg-emerald-100 font-semibold text-xs transition-colors border border-emerald-100"
                          >
                            <MessageCircle className="w-3.5 h-3.5 text-emerald-600" /> WhatsApp
                          </a>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </div>
      )}

      {/* ────────────── View Staff Details Modal ────────────── */}
      {viewingStaff && (
        <div className="fixed inset-0 z-50 bg-black/50 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl border border-[#E8E4DC] max-w-md w-full p-6 space-y-4 shadow-2xl">
            <div className="flex items-start justify-between">
              <div>
                <p className="text-[10px] uppercase tracking-widest font-bold text-[#543c2f]">Staff Profile</p>
                <h2 className="font-serif text-xl font-bold text-[#22201E] mt-0.5">{viewingStaff.name}</h2>
                <p className="text-xs text-[#6E6B65]">{viewingStaff.email}</p>
              </div>
              <button onClick={() => setViewingStaff(null)} className="p-1.5 rounded-lg hover:bg-[#F4EDE1] text-[#6E6B65]">
                <X className="w-4 h-4" />
              </button>
            </div>
            <div className="p-4 rounded-2xl bg-[#FAF7F2] border border-[#E8E4DC] space-y-2 text-xs">
              <p className="font-semibold text-[#22201E]">
                Role: <span className="text-[#543c2f] uppercase">{viewingStaff.role === 'staff' ? 'Order Staff' : viewingStaff.role}</span>
              </p>
              <p className="text-[#6E6B65]">
                {viewingStaff.role === 'owner'
                  ? 'Unrestricted access to all 14 admin pages and all 20 permissions.'
                  : `${viewingStaff.permissions.length} active permissions enabled.`}
              </p>
            </div>
            <div className="flex justify-end gap-2 pt-2">
              <button
                onClick={() => setViewingStaff(null)}
                className="px-4 py-2 rounded-xl border border-[#E8E4DC] text-xs font-semibold text-[#6E6B65] hover:bg-[#FAF7F2]"
              >
                Close
              </button>
              <button
                onClick={() => {
                  const target = viewingStaff;
                  setViewingStaff(null);
                  openEditStaff(target);
                }}
                className="px-4 py-2 rounded-xl bg-[#543c2f] hover:bg-[#674937] text-white text-xs font-bold"
              >
                Edit Permissions
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ────────────── Edit / Add Staff Member Modal ────────────── */}
      {(isNewStaff || editingStaff) && (
        <div className="fixed inset-0 z-50 bg-black/50 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl border border-[#E8E4DC] max-w-2xl w-full max-h-[90vh] flex flex-col shadow-2xl overflow-hidden">
            {/* Modal Header */}
            <div className="px-6 py-5 border-b border-[#E8E4DC] flex items-start justify-between">
              <div>
                <h2 className="font-serif text-xl sm:text-2xl font-bold text-[#22201E]">
                  {isNewStaff ? 'Add Staff Member' : 'Edit Staff Member'}
                </h2>
                <p className="text-xs text-[#6E6B65] mt-0.5">
                  Assign a role and choose individual permissions.
                </p>
              </div>
              <button
                type="button"
                onClick={closeStaffModal}
                className="p-1.5 rounded-xl text-[#6E6B65] hover:text-[#22201E] hover:bg-[#F4EDE1] transition-colors"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Modal Body */}
            <form onSubmit={handleSaveStaff} className="flex-1 overflow-y-auto p-6 space-y-5">
              {/* Name & Email */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-[#22201E] mb-1.5">
                    Full Name <span className="text-red-500">*</span>
                  </label>
                  <input
                    type="text"
                    required
                    value={formName}
                    onChange={(e) => setFormName(e.target.value)}
                    placeholder="e.g. Kavindi Perera"
                    className="w-full text-xs bg-[#FCFAF6] border border-[#E8E4DC] rounded-xl px-3.5 py-2.5 text-[#22201E] focus:outline-none focus:ring-2 focus:ring-[#543c2f]/25 focus:border-[#543c2f]"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-[#22201E] mb-1.5">
                    Email Address <span className="text-red-500">*</span>
                  </label>
                  <input
                    type="email"
                    required
                    value={formEmail}
                    onChange={(e) => setFormEmail(e.target.value)}
                    placeholder="name@lolastudio.lk"
                    className="w-full text-xs bg-[#FCFAF6] border border-[#E8E4DC] rounded-xl px-3.5 py-2.5 text-[#22201E] focus:outline-none focus:ring-2 focus:ring-[#543c2f]/25 focus:border-[#543c2f]"
                  />
                </div>
              </div>

              {/* Account Status */}
              <div className="p-4 rounded-2xl border border-[#E8E4DC] bg-[#FCFAF6] flex items-center justify-between gap-4">
                <div>
                  <p className="text-xs font-bold text-[#22201E]">Account Status</p>
                  <p className="text-[11px] text-[#6E6B65]">Inactive accounts cannot access the admin panel.</p>
                </div>
                <button
                  type="button"
                  onClick={() => setFormActive(!formActive)}
                  className={`w-11 h-6 rounded-full transition-colors p-0.5 flex items-center ${
                    formActive ? 'bg-[#543c2f] justify-end' : 'bg-[#E8E4DC] justify-start'
                  }`}
                >
                  <span className="w-5 h-5 rounded-full bg-white shadow-sm block" />
                </button>
              </div>

              {/* Role Selector (3 Roles) */}
              <div className="space-y-2.5">
                <p className="text-xs font-semibold text-[#22201E]">
                  Role <span className="text-red-500">*</span>{' '}
                  <span className="font-normal text-[#6E6B65]">— Selecting a role pre-fills recommended permissions</span>
                </p>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  {(
                    [
                      {
                        id: 'owner' as AdminRole,
                        title: 'Owner',
                        desc: 'Full unrestricted access to all 14 pages & features.',
                      },
                      {
                        id: 'manager' as AdminRole,
                        title: 'Manager',
                        desc: 'Orders, catalog, promotions, analytics & messages.',
                      },
                      {
                        id: 'staff' as AdminRole,
                        title: 'Order Staff',
                        desc: 'Access to Dashboard, Orders, Stock & Messages only.',
                      },
                    ]
                  ).map((r) => {
                    const selected = formRole === r.id;
                    return (
                      <button
                        key={r.id}
                        type="button"
                        onClick={() => handleSelectRole(r.id)}
                        className={`p-3.5 rounded-2xl border text-left transition-all ${
                          selected
                            ? 'bg-[#F4EDE1] border-[#543c2f] ring-1 ring-[#543c2f]/25'
                            : 'bg-white border-[#E8E4DC] hover:border-[#543c2f]/40'
                        }`}
                      >
                        <div className="flex items-center gap-2 mb-1">
                          <span
                            className={`w-4 h-4 rounded-full border flex items-center justify-center ${
                              selected ? 'border-[#543c2f]' : 'border-[#C4C0B8]'
                            }`}
                          >
                            {selected && <span className="w-2 h-2 rounded-full bg-[#543c2f]" />}
                          </span>
                          <span className="text-xs font-bold text-[#22201E]">{r.title}</span>
                        </div>
                        <p className="text-[11px] text-[#6E6B65] leading-snug pl-6">{r.desc}</p>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Access Permissions */}
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <span className="text-[11px] font-bold uppercase tracking-wider text-[#22201E]">
                    Access Permissions
                  </span>
                  <div className="flex items-center gap-2 text-xs">
                    <button
                      type="button"
                      onClick={() => setFormPermissions([...ALL_PERMISSIONS])}
                      className="font-semibold text-[#543c2f] hover:underline"
                    >
                      Select All
                    </button>
                    <span className="text-[#E8E4DC]">|</span>
                    <button
                      type="button"
                      onClick={() => formRole !== 'owner' && setFormPermissions([])}
                      disabled={formRole === 'owner'}
                      className="font-semibold text-[#6E6B65] hover:text-[#22201E] disabled:opacity-40"
                    >
                      Clear All
                    </button>
                  </div>
                </div>

                <div className="space-y-3">
                  {PERMISSION_GROUPS.map((group) => {
                    const GroupIcon = GROUP_ICONS[group.id] || ShieldCheck;
                    const selectedInGroup = group.items.filter((i) =>
                      formPermissions.includes(i.id)
                    ).length;

                    return (
                      <div
                        key={group.id}
                        className="rounded-2xl border border-[#E8E4DC] bg-white overflow-hidden"
                      >
                        <div className="px-4 py-2.5 bg-[#FCFAF6] border-b border-[#E8E4DC] flex items-center justify-between">
                          <div className="flex items-center gap-2">
                            <GroupIcon className="w-3.5 h-3.5 text-[#543c2f]" />
                            <span className="text-[11px] font-bold uppercase tracking-wider text-[#22201E]">
                              {group.label}
                            </span>
                          </div>
                          <span className="text-[11px] text-[#6E6B65]">
                            {selectedInGroup}/{group.items.length} selected
                          </span>
                        </div>

                        <div className="p-3 space-y-2">
                          {group.items.map((item) => {
                            const checked = formPermissions.includes(item.id);
                            return (
                              <label
                                key={item.id}
                                className="flex items-center gap-2.5 cursor-pointer py-0.5 select-none"
                              >
                                <button
                                  type="button"
                                  onClick={() => formRole !== 'owner' && togglePermission(item.id)}
                                  className={`w-4 h-4 rounded flex items-center justify-center border transition-colors ${
                                    checked
                                      ? 'bg-[#543c2f] border-[#543c2f] text-white'
                                      : 'bg-white border-[#C4C0B8]'
                                  }`}
                                >
                                  {checked && <Check className="w-3 h-3 stroke-[3]" />}
                                </button>
                                <span className="text-xs text-[#22201E]">{item.label}</span>
                              </label>
                            );
                          })}
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* Modal Footer */}
              <div className="pt-3 border-t border-[#E8E4DC] flex justify-end gap-2.5">
                <button
                  type="button"
                  onClick={closeStaffModal}
                  className="px-4 py-2 rounded-xl border border-[#E8E4DC] text-xs font-semibold text-[#6E6B65] hover:bg-[#FAF7F2] transition-colors"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 rounded-xl bg-[#543c2f] hover:bg-[#674937] text-white text-xs font-bold shadow-soft transition-colors"
                >
                  {isNewStaff ? 'Create Staff Member' : 'Save Changes'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
