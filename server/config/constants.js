export const ADMIN_ROLES = [
  'super_admin',
  'store_manager',
  'order_manager',
  'inventory_manager',
  'content_manager',
];

export const ALL_MODULES = [
  'overview',
  'products',
  'categories',
  'orders',
  'inventory',
  'customers',
  'brands',
  'promos',
  'cross_sell',
  'payments',
  'shipping',
  'reviews',
  'content',
  'reports',
  'users',
  'notifications',
  'settings',
];

export const ROLE_DEFAULT_PERMISSIONS = {
  super_admin: [...ALL_MODULES],
  store_manager: [
    'overview', 'products', 'categories', 'orders', 'inventory', 'customers',
    'brands', 'promos', 'cross_sell', 'payments', 'shipping', 'reviews', 'reports', 'notifications',
  ],
  order_manager: ['overview', 'orders', 'customers', 'payments', 'shipping', 'reports', 'notifications'],
  inventory_manager: ['overview', 'products', 'categories', 'inventory', 'brands', 'reports', 'notifications'],
  content_manager: ['overview', 'products', 'categories', 'brands', 'promos', 'cross_sell', 'reviews', 'content', 'notifications'],
};

export const ORDER_STATUSES = [
  'Pending',
  'Confirmed',
  'Processing',
  'Packed',
  'Shipped',
  'Out for Delivery',
  'Delivered',
  'Cancelled',
  'Returned',
  'Refunded',
];
