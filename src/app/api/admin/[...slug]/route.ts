import { NextRequest, NextResponse } from 'next/server';
import bcrypt from 'bcryptjs';
import * as XLSX from 'xlsx';
import { connectMongo } from '@/server/db';
import { getAuthAdmin, hasPerm, hasRole } from '@/server/auth';
import { AdminUser } from '@/server/models/AdminUser.js';
import { ActivityLog } from '@/server/models/ActivityLog.js';
import { Product } from '@/server/models/Product.js';
import { Category } from '@/server/models/Category.js';
import { Brand } from '@/server/models/Brand.js';
import { Order } from '@/server/models/Order.js';
import { InventoryLog } from '@/server/models/InventoryLog.js';
import { Customer } from '@/server/models/Customer.js';
import { Coupon } from '@/server/models/Coupon.js';
import { PaymentTransaction } from '@/server/models/PaymentTransaction.js';
import { Review } from '@/server/models/Review.js';
import { Notification } from '@/server/models/Notification.js';
import { StoreContent } from '@/server/models/StoreContent.js';
import { deductOrderStock, logActivity, restoreOrderStock } from '@/server/audit.js';
import { ORDER_STATUSES, ROLE_DEFAULT_PERMISSIONS } from '@/server/constants.js';

type RouteCtx = { params: Promise<{ slug: string[] }> };

function denyPerm(mod: string) {
  return NextResponse.json({ error: `Missing permission for module: ${mod}` }, { status: 403 });
}

async function handle(req: NextRequest, ctx: RouteCtx) {
  const { admin, error } = await getAuthAdmin(req);
  if (error || !admin) return error!;

  await connectMongo();
  const { slug } = await ctx.params;
  const method = req.method.toUpperCase();
  const [a, b, c] = slug;
  const url = new URL(req.url);

  try {
    // 1. OVERVIEW
    if (a === 'overview' && method === 'GET') {
      if (!hasPerm(admin, 'overview')) return denyPerm('overview');
      const range = url.searchParams.get('range') || 'monthly';
      const now = new Date();
      const startOfToday = new Date(now.getFullYear(), now.getMonth(), now.getDate());
      const startOfMonth = new Date(now.getFullYear(), now.getMonth(), 1);
      const [orders, products, categoriesCount, brandsCount, customers, recentActivities, unreadNotifications] = await Promise.all([
        Order.find().sort({ createdAt: -1 }).lean(),
        Product.find().sort({ soldCount: -1 }).lean(),
        Category.countDocuments(),
        Brand.countDocuments(),
        Customer.find().sort({ createdAt: -1 }).lean(),
        ActivityLog.find().sort({ createdAt: -1 }).limit(12).lean(),
        Notification.countDocuments({ isRead: false }),
      ]);
      const validOrders = orders.filter((o: any) => o.status !== 'Cancelled' && o.status !== 'Refunded');
      const totalRevenue = validOrders.reduce((s: number, o: any) => s + o.total, 0);
      const todayRevenue = validOrders.filter((o: any) => new Date(o.createdAt) >= startOfToday).reduce((s: number, o: any) => s + o.total, 0);
      const monthRevenue = validOrders.filter((o: any) => new Date(o.createdAt) >= startOfMonth).reduce((s: number, o: any) => s + o.total, 0);
      const statusCount = (list: string[]) => orders.filter((o: any) => list.includes(o.status)).length;
      const lowStockProducts = products.filter((p: any) => p.stockQty > 0 && p.stockQty <= (p.lowStockThreshold || 5));
      const outOfStockProducts = products.filter((p: any) => p.stockQty <= 0 || !p.inStock);
      const buckets = new Map<string, number>();
      for (const o of validOrders as any[]) {
        const d = new Date(o.createdAt);
        const key = range === 'daily' ? `${d.getHours()}:00` : range === 'weekly' ? d.toLocaleDateString('en-IN', { weekday: 'short' }) : range === 'yearly' ? String(d.getFullYear()) : d.toLocaleDateString('en-IN', { day: '2-digit', month: 'short' });
        buckets.set(key, (buckets.get(key) || 0) + o.total);
      }
      const catTotals = new Map<string, number>();
      for (const o of validOrders as any[]) {
        for (const it of o.items) {
          const prod: any = products.find((p: any) => p._id.toString() === it.productId || p.legacyId === it.productId || p.name === it.name);
          const cat = prod?.category || 'other';
          catTotals.set(cat, (catTotals.get(cat) || 0) + it.price * it.quantity);
        }
      }
      return NextResponse.json({
        stats: {
          totalRevenue, todayRevenue, monthRevenue, totalOrders: orders.length,
          pendingOrders: statusCount(['Pending']),
          processingOrders: statusCount(['Confirmed', 'Processing', 'Packed', 'Shipped', 'Out for Delivery']),
          completedOrders: statusCount(['Delivered']),
          cancelledOrders: statusCount(['Cancelled', 'Returned', 'Refunded']),
          totalProducts: products.length, totalCategories: categoriesCount, totalBrands: brandsCount,
          lowStockCount: lowStockProducts.length, outOfStockCount: outOfStockProducts.length,
          totalCustomers: customers.length, unreadNotifications,
        },
        salesSeries: Array.from(buckets.entries()).slice(-12).map(([label, value]) => ({ label, value })),
        recentOrders: orders.slice(0, 8),
        bestSellingProducts: products.slice(0, 6),
        topCategories: Array.from(catTotals.entries()).sort((x, y) => y[1] - x[1]).slice(0, 6).map(([category, revenue]) => ({ category, revenue })),
        recentCustomers: customers.slice(0, 6),
        lowStockAlerts: [...outOfStockProducts, ...lowStockProducts].slice(0, 10),
        recentActivities,
      });
    }

    // 2. PRODUCTS
    if (a === 'products') {
      if (b && c === 'cross-sell' && method === 'PUT') {
        if (!hasPerm(admin, 'cross_sell')) return denyPerm('cross_sell');
        const body = await req.json();
        const patch: Record<string, unknown> = {};
        if (Array.isArray(body.addonIds)) patch.addonIds = body.addonIds;
        if (Array.isArray(body.crossSellIds)) patch.crossSellIds = body.crossSellIds;
        if (Array.isArray(body.relatedIds)) patch.relatedIds = body.relatedIds;
        const product = await Product.findByIdAndUpdate(b, { $set: patch }, { new: true });
        if (!product) return NextResponse.json({ error: 'Product not found.' }, { status: 404 });
        await logActivity({ admin, action: 'UPDATE_CROSS_SELL', module: 'cross_sell', targetId: b, details: product.name });
        return NextResponse.json({ product });
      }
      if (!hasPerm(admin, 'products')) return denyPerm('products');
      if (!b && method === 'GET') {
        const products = await Product.find().sort({ createdAt: -1 });
        return NextResponse.json({ products, total: products.length });
      }
      if (!b && method === 'POST') {
        const product = await Product.create(await req.json());
        await logActivity({ admin, action: 'CREATE', module: 'products', targetId: product._id, details: product.name });
        return NextResponse.json({ product }, { status: 201 });
      }
      if (b === 'bulk-upload' && method === 'POST') {
        const fd = await req.formData();
        const file = fd.get('file');
        if (!(file instanceof File)) return NextResponse.json({ error: 'Upload an .xlsx or .csv file.' }, { status: 400 });
        const wb = XLSX.read(Buffer.from(await file.arrayBuffer()), { type: 'buffer' });
        const rows = XLSX.utils.sheet_to_json<Record<string, any>>(wb.Sheets[wb.SheetNames[0]]);
        let created = 0;
        for (const r of rows) {
          const name = String(r.name || r.Name || '').trim();
          if (!name) continue;
          await Product.create({
            name,
            slug: `${name.toLowerCase().replace(/[^a-z0-9]+/g, '-')}-${Date.now().toString().slice(-4)}-${created}`,
            sku: String(r.sku || r.SKU || ''),
            category: String(r.category || r.Category || 'stainless-steel-utensils'),
            brand: String(r.brand || r.Brand || 'Aashirwad Craft'),
            material: String(r.material || r.Material || '304 Stainless Steel'),
            price: Number(r.price || r.Price || r['Selling Price']) || 999,
            mrp: Number(r.mrp || r.MRP || r['Regular Price']) || 1299,
            gstPercent: Number(r.gstPercent || r.GST || 12),
            stockQty: Number(r.stockQty || r.Stock || 10),
            description: String(r.description || r.Description || ''),
          });
          created++;
        }
        await logActivity({ admin, action: 'BULK_UPLOAD', module: 'products', details: `Imported ${created} products` });
        return NextResponse.json({ created }, { status: 201 });
      }
      if (b && c === 'duplicate' && method === 'POST') {
        const src: any = await Product.findById(b).lean();
        if (!src) return NextResponse.json({ error: 'Product not found.' }, { status: 404 });
        delete src._id; delete src.createdAt; delete src.updatedAt;
        src.name = `${src.name} (Copy)`;
        src.slug = `${src.slug}-copy-${Date.now().toString().slice(-4)}`;
        src.soldCount = 0; src.stockDeductedOrderIds = [];
        const copy = await Product.create(src);
        return NextResponse.json({ product: copy }, { status: 201 });
      }
      if (b && !c && method === 'PUT') {
        const product = await Product.findById(b);
        if (!product) return NextResponse.json({ error: 'Product not found.' }, { status: 404 });
        Object.assign(product, await req.json());
        await product.save();
        return NextResponse.json({ product });
      }
      if (b && !c && method === 'DELETE') {
        await Product.findByIdAndDelete(b);
        return NextResponse.json({ ok: true });
      }
    }

    // 3. CATEGORIES
    if (a === 'categories') {
      if (!hasPerm(admin, 'categories')) return denyPerm('categories');
      if (!b && method === 'GET') {
        const [categories, counts] = await Promise.all([
          Category.find().sort({ displayOrder: 1, name: 1 }).lean(),
          Product.aggregate([{ $group: { _id: '$category', count: { $sum: 1 } } }]),
        ]);
        const map = new Map(counts.map((x: any) => [x._id, x.count]));
        return NextResponse.json({ categories: categories.map((cat: any) => ({ ...cat, productCount: map.get(cat.slug) || 0 })) });
      }
      if (b === 'reorder' && method === 'PUT') {
        const { orderedSlugs = [] } = await req.json();
        await Promise.all(orderedSlugs.map((s: string, i: number) => Category.updateOne({ slug: s }, { $set: { displayOrder: i } })));
        return NextResponse.json({ ok: true });
      }
      if (!b && method === 'POST') return NextResponse.json({ category: await Category.create(await req.json()) }, { status: 201 });
      if (b && method === 'PUT') return NextResponse.json({ category: await Category.findByIdAndUpdate(b, await req.json(), { new: true }) });
      if (b && method === 'DELETE') { await Category.findByIdAndDelete(b); return NextResponse.json({ ok: true }); }
    }

    // 4. ORDERS
    if (a === 'orders') {
      if (!hasPerm(admin, 'orders')) return denyPerm('orders');
      if (b === 'export' && method === 'GET') {
        const orders = await Order.find().sort({ createdAt: -1 }).lean();
        const rows = orders.map((o: any) => ({
          OrderID: o.orderId, Type: o.orderType, Date: new Date(o.createdAt).toLocaleString('en-IN'),
          Customer: o.customerName, Phone: o.phone, Status: o.status, PaymentMethod: o.paymentMethod,
          PaymentStatus: o.paymentStatus, Subtotal: o.subtotal, Discount: o.discount, GST: o.gstAmount,
          Shipping: o.shippingFee, Total: o.total,
        }));
        const wb = XLSX.utils.book_new();
        XLSX.utils.book_append_sheet(wb, XLSX.utils.json_to_sheet(rows), 'Orders');
        const buf = XLSX.write(wb, { type: 'buffer', bookType: 'xlsx' });
        return new NextResponse(buf, {
          headers: {
            'Content-Disposition': 'attachment; filename="aashirwad-orders.xlsx"',
            'Content-Type': 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
          },
        });
      }
      if (b === 'walk-in' && method === 'POST') {
        const body = await req.json();
        const orderId = `WI-${new Date().getFullYear()}-${Math.floor(100000 + Math.random() * 900000)}`;
        const order = await Order.create({ ...body, orderId, orderType: 'walk-in', deliveryMethod: 'pickup', shippingFee: 0 });
        await deductOrderStock(order, admin.name);
        return NextResponse.json({ order }, { status: 201 });
      }
      if (b && c === 'status' && method === 'PUT') {
        const body = await req.json();
        const order = await Order.findById(b);
        if (!order) return NextResponse.json({ error: 'Order not found.' }, { status: 404 });
        if (body.status && ORDER_STATUSES.includes(body.status)) {
          order.status = body.status;
          order.statusHistory.push({ status: body.status, note: body.note || '', updatedBy: admin.name, at: new Date() });
          if (['Cancelled', 'Returned', 'Refunded'].includes(body.status)) await restoreOrderStock(order, admin.name);
          else await deductOrderStock(order, admin.name);
        }
        await order.save();
        return NextResponse.json({ order });
      }
      if (!b && method === 'GET') return NextResponse.json({ orders: await Order.find().sort({ createdAt: -1 }) });
      if (b && !c && method === 'DELETE') { await Order.findByIdAndDelete(b); return NextResponse.json({ ok: true }); }
    }

    // 5. INVENTORY
    if (a === 'inventory') {
      if (!hasPerm(admin, 'inventory')) return denyPerm('inventory');
      if (!b && method === 'GET') {
        const [products, logs] = await Promise.all([
          Product.find().select('name sku category brand stockQty lowStockThreshold inStock variants price').sort({ stockQty: 1 }).lean(),
          InventoryLog.find().sort({ createdAt: -1 }).limit(80).lean(),
        ]);
        return NextResponse.json({ products, logs });
      }
      if (b === 'adjust' && method === 'POST') {
        const { productId, variantId, type = 'adjustment', qty, reason = '' } = await req.json();
        const product = await Product.findById(productId);
        if (!product) return NextResponse.json({ error: 'Product not found.' }, { status: 404 });
        const prev = product.stockQty;
        const change = type === 'stock_out' ? -Math.abs(Number(qty) || 0) : type === 'stock_in' ? Math.abs(Number(qty) || 0) : Number(qty) - prev;
        const nextQty = Math.max(0, type === 'adjustment' ? Number(qty) : prev + change);
        product.stockQty = nextQty; product.inStock = nextQty > 0;
        await product.save();
        const log = await InventoryLog.create({
          productId: product._id.toString(), productName: product.name, variantId: variantId || '',
          type, qtyChange: nextQty - prev, previousStock: prev, newStock: nextQty, reason, adminName: admin.name,
        });
        return NextResponse.json({ product, log });
      }
    }

    // 6. CUSTOMERS
    if (a === 'customers') {
      if (!hasPerm(admin, 'customers')) return denyPerm('customers');
      if (!b && method === 'GET') return NextResponse.json({ customers: await Customer.find().sort({ totalSpent: -1 }).lean() });
      if (b && c === 'block' && method === 'PUT') {
        const { isBlocked } = await req.json();
        return NextResponse.json({ customer: await Customer.findByIdAndUpdate(b, { isBlocked: Boolean(isBlocked) }, { new: true }) });
      }
      if (b && !c && method === 'GET') {
        const customer: any = await Customer.findById(b).lean();
        if (!customer) return NextResponse.json({ error: 'Customer not found.' }, { status: 404 });
        return NextResponse.json({ customer, orders: await Order.find({ phone: customer.phone }).sort({ createdAt: -1 }).lean() });
      }
    }

    // 7. BRANDS, COUPONS, PAYMENTS, SHIPPING, REVIEWS, CONTENT
    if (a === 'brands') {
      if (!hasPerm(admin, 'brands')) return denyPerm('brands');
      if (method === 'GET') return NextResponse.json({ brands: await Brand.find().sort({ displayOrder: 1, name: 1 }).lean() });
      if (method === 'POST') return NextResponse.json({ brand: await Brand.create(await req.json()) }, { status: 201 });
      if (b && method === 'PUT') return NextResponse.json({ brand: await Brand.findByIdAndUpdate(b, await req.json(), { new: true }) });
      if (b && method === 'DELETE') { await Brand.findByIdAndDelete(b); return NextResponse.json({ ok: true }); }
    }
    if (a === 'coupons') {
      if (!hasPerm(admin, 'promos')) return denyPerm('promos');
      if (method === 'GET') return NextResponse.json({ coupons: await Coupon.find().sort({ createdAt: -1 }).lean() });
      if (method === 'POST') return NextResponse.json({ coupon: await Coupon.create(await req.json()) }, { status: 201 });
      if (b && method === 'PUT') return NextResponse.json({ coupon: await Coupon.findByIdAndUpdate(b, await req.json(), { new: true }) });
      if (b && method === 'DELETE') { await Coupon.findByIdAndDelete(b); return NextResponse.json({ ok: true }); }
    }
    if (a === 'payments' && method === 'GET') {
      if (!hasPerm(admin, 'payments')) return denyPerm('payments');
      return NextResponse.json({ transactions: await PaymentTransaction.find().sort({ createdAt: -1 }).lean() });
    }
    if (a === 'shipping' && method === 'PUT') {
      if (!hasPerm(admin, 'shipping')) return denyPerm('shipping');
      const { shippingConfig, settings } = await req.json();
      const patch: Record<string, unknown> = {};
      if (shippingConfig) patch.shippingConfig = shippingConfig;
      if (settings) {
        if (typeof settings.freeDeliveryThreshold === 'number') patch['settings.freeDeliveryThreshold'] = settings.freeDeliveryThreshold;
        if (typeof settings.standardDeliveryFee === 'number') patch['settings.standardDeliveryFee'] = settings.standardDeliveryFee;
        if (typeof settings.expressPromise === 'string') patch['settings.expressPromise'] = settings.expressPromise;
      }
      const content = await StoreContent.findOneAndUpdate({ key: 'main' }, { $set: patch }, { upsert: true, new: true });
      return NextResponse.json({ content });
    }
    if (a === 'reviews') {
      if (!hasPerm(admin, 'reviews')) return denyPerm('reviews');
      if (method === 'GET') return NextResponse.json({ reviews: await Review.find().sort({ createdAt: -1 }).lean() });
      if (b && c === 'status' && method === 'PUT') {
        const { status } = await req.json();
        return NextResponse.json({ review: await Review.findByIdAndUpdate(b, { status }, { new: true }) });
      }
      if (b && method === 'DELETE') { await Review.findByIdAndDelete(b); return NextResponse.json({ ok: true }); }
    }
    if (a === 'content') {
      if (!hasPerm(admin, 'content')) return denyPerm('content');
      if (method === 'GET') return NextResponse.json({ content: await StoreContent.findOne({ key: 'main' }).lean() });
      if (method === 'PUT') return NextResponse.json({ content: await StoreContent.findOneAndUpdate({ key: 'main' }, { $set: await req.json() }, { upsert: true, new: true }) });
    }

    // 8. USERS, LOGS, NOTIFICATIONS, BACKUP
    if (a === 'users') {
      if (!hasRole(admin, 'super_admin')) return denyPerm('users');
      if (method === 'GET') return NextResponse.json({ users: await AdminUser.find().select('-passwordHash').sort({ createdAt: -1 }).lean() });
      if (method === 'POST') {
        const { name, email, phone, password, role = 'store_manager', permissions } = await req.json();
        const passwordHash = await bcrypt.hash(String(password), 12);
        const user = await AdminUser.create({
          name, email, phone, passwordHash, role,
          permissions: Array.isArray(permissions) && permissions.length ? permissions : ROLE_DEFAULT_PERMISSIONS[role as keyof typeof ROLE_DEFAULT_PERMISSIONS] || [],
        });
        return NextResponse.json({ user: { id: user._id, name: user.name, email: user.email, role: user.role, permissions: user.permissions } }, { status: 201 });
      }
      if (b && method === 'DELETE') {
        if (String(b) === String(admin._id)) return NextResponse.json({ error: 'Cannot delete yourself.' }, { status: 400 });
        await AdminUser.findByIdAndDelete(b);
        return NextResponse.json({ ok: true });
      }
    }
    if (a === 'activity-logs' && method === 'GET') {
      if (!hasRole(admin, 'super_admin')) return denyPerm('users');
      return NextResponse.json({ logs: await ActivityLog.find().sort({ createdAt: -1 }).limit(100).lean() });
    }
    if (a === 'notifications') {
      if (!hasPerm(admin, 'notifications')) return denyPerm('notifications');
      if (!b && method === 'GET') return NextResponse.json({ notifications: await Notification.find().sort({ createdAt: -1 }).limit(50).lean() });
      if (b === 'read-all' && method === 'PUT') { await Notification.updateMany({ isRead: false }, { $set: { isRead: true } }); return NextResponse.json({ ok: true }); }
      if (b && c === 'read' && method === 'PUT') { await Notification.findByIdAndUpdate(b, { isRead: true }); return NextResponse.json({ ok: true }); }
    }
    if (a === 'backup' && method === 'GET') {
      if (!hasRole(admin, 'super_admin')) return denyPerm('settings');
      const [products, categories, brands, orders, customers, coupons, reviews, content, logs] = await Promise.all([
        Product.find().lean(), Category.find().lean(), Brand.find().lean(), Order.find().lean(),
        Customer.find().lean(), Coupon.find().lean(), Review.find().lean(), StoreContent.find().lean(), InventoryLog.find().lean(),
      ]);
      return new NextResponse(JSON.stringify({ exportedAt: new Date().toISOString(), products, categories, brands, orders, customers, coupons, reviews, content, logs }, null, 2), {
        headers: {
          'Content-Disposition': `attachment; filename="aashirwad-backup-${new Date().toISOString().slice(0, 10)}.json"`,
          'Content-Type': 'application/json',
        },
      });
    }

    return NextResponse.json({ error: `Admin endpoint not found: /api/admin/${slug.join('/')}` }, { status: 404 });
  } catch (err) {
    return NextResponse.json({ error: err instanceof Error ? err.message : 'Server error' }, { status: 500 });
  }
}

export const GET = handle;
export const POST = handle;
export const PUT = handle;
export const DELETE = handle;
