export type AdminRole = 'owner' | 'manager' | 'staff';
export type UserRole = AdminRole | 'guest';

export type PermissionId =
  | 'view_dashboard'
  | 'view_orders'
  | 'update_order_status'
  | 'whatsapp_customers'
  | 'manage_inventory'
  | 'view_products'
  | 'add_products'
  | 'edit_products'
  | 'delete_products'
  | 'manage_featured'
  | 'manage_shipping'
  | 'view_messages'
  | 'reply_messages'
  | 'view_customers'
  | 'view_analytics'
  | 'view_sales_reports'
  | 'system_settings'
  | 'manage_promotions'
  | 'view_audit_logs'
  | 'user_management';

export interface PermissionGroup {
  id: string;
  label: string;
  items: { id: PermissionId; label: string }[];
}

export const PERMISSION_GROUPS: PermissionGroup[] = [
  {
    id: 'dashboard',
    label: 'DASHBOARD',
    items: [{ id: 'view_dashboard', label: 'View Dashboard' }],
  },
  {
    id: 'orders',
    label: 'ORDERS',
    items: [
      { id: 'view_orders', label: 'View Orders' },
      { id: 'update_order_status', label: 'Update Order Status' },
      { id: 'whatsapp_customers', label: 'Contact Customers via WhatsApp' },
    ],
  },
  {
    id: 'products',
    label: 'PRODUCTS & INVENTORY',
    items: [
      { id: 'manage_inventory', label: 'Manage Stock & Inventory' },
      { id: 'view_products', label: 'View Products' },
      { id: 'add_products', label: 'Add New Products' },
      { id: 'edit_products', label: 'Edit Existing Products' },
      { id: 'delete_products', label: 'Delete Products' },
      { id: 'manage_featured', label: 'Featured Products & Master Data' },
      { id: 'manage_shipping', label: 'Delivery & Shipping Rates' },
    ],
  },
  {
    id: 'messages',
    label: 'MESSAGES',
    items: [
      { id: 'view_messages', label: 'View Messages' },
      { id: 'reply_messages', label: 'Reply to Customer Inquiries' },
    ],
  },
  {
    id: 'customers',
    label: 'CUSTOMERS',
    items: [{ id: 'view_customers', label: 'View Customer Profiles' }],
  },
  {
    id: 'analytics',
    label: 'ANALYTICS',
    items: [
      { id: 'view_analytics', label: 'View Analytics & Revenue' },
      { id: 'view_sales_reports', label: 'View Sales Reports' },
    ],
  },
  {
    id: 'settings',
    label: 'SETTINGS',
    items: [
      { id: 'system_settings', label: 'System Settings' },
      { id: 'manage_promotions', label: 'Promotions & Discounts' },
      { id: 'view_audit_logs', label: 'Audit Logs' },
      { id: 'user_management', label: 'User Management' },
    ],
  },
];

export const ALL_PERMISSIONS: PermissionId[] = PERMISSION_GROUPS.flatMap((g) =>
  g.items.map((i) => i.id)
);

export const ROLE_DEFAULT_PERMISSIONS: Record<AdminRole, PermissionId[]> = {
  owner: ALL_PERMISSIONS,
  manager: [
    'view_dashboard',
    'view_orders',
    'update_order_status',
    'whatsapp_customers',
    'manage_inventory',
    'view_products',
    'add_products',
    'edit_products',
    'manage_featured',
    'manage_shipping',
    'view_messages',
    'reply_messages',
    'view_customers',
    'view_analytics',
    'view_sales_reports',
    'manage_promotions',
  ],
  staff: [
    'view_dashboard',
    'view_orders',
    'update_order_status',
    'whatsapp_customers',
    'manage_inventory',
    'view_messages',
    'reply_messages',
  ],
};

export const ROUTE_PERMISSION_MAP: Record<string, PermissionId> = {
  '/admin': 'view_dashboard',
  '/admin/orders': 'view_orders',
  '/admin/products': 'view_products',
  '/admin/featured': 'manage_featured',
  '/admin/categories': 'manage_featured',
  '/admin/inventory': 'manage_inventory',
  '/admin/promotions': 'manage_promotions',
  '/admin/analytics': 'view_analytics',
  '/admin/testimonials': 'manage_featured',
  '/admin/shipping': 'manage_shipping',
  '/admin/logs': 'view_audit_logs',
  '/admin/customers': 'user_management',
  '/admin/messages': 'view_messages',
  '/admin/settings': 'system_settings',
};

export function canAccessRoute(role: UserRole, pathname: string): boolean {
  if (role === 'guest') return false;
  // Owner always has unrestricted access to all pages
  if (role === 'owner') return true;

  const perms = ROLE_DEFAULT_PERMISSIONS[role];
  if (pathname === '/admin') return perms.includes('view_dashboard');

  const matchedEntry = Object.entries(ROUTE_PERMISSION_MAP)
    .filter(([route]) => route !== '/admin')
    .find(([route]) => pathname.startsWith(route));

  if (!matchedEntry) return true;
  return perms.includes(matchedEntry[1]);
}

export function getRoleLabel(role: UserRole): string {
  if (role === 'owner') return 'Owner';
  if (role === 'manager') return 'Manager';
  if (role === 'staff') return 'Order Staff';
  return 'Guest';
}
