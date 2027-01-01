import express from 'express';
import bcrypt from 'bcryptjs';
import multer from 'multer';
import * as XLSX from 'xlsx';
import { AdminUser } from '../models/AdminUser.js';
import { ActivityLog } from '../models/ActivityLog.js';
import { Product } from '../models/Product.js';
import { Category } from '../models/Category.js';
import { Brand } from '../models/Brand.js';
import { Order } from '../models/Order.js';
import { InventoryLog } from '../models/InventoryLog.js';
import { Customer } from '../models/Customer.js';
import { Coupon } from '../models/Coupon.js';
import { PaymentTransaction } from '../models/PaymentTransaction.js';
import { Review } from '../models/Review.js';
import { Notification } from '../models/Notification.js';
import { StoreContent } from '../models/StoreContent.js';
import { requireAuth, requirePermission, requireRole } from '../middleware/auth.js';
import { createNotification, deductOrderStock, logActivity, restoreOrderStock } from '../utils/audit.js';
import { ORDER_STATUSES, ROLE_DEFAULT_PERMISSIONS } from '../config/constants.js';

const router = express.Router();
const excelUpload = multer({ storage: multer.memoryStorage(), limits: { fileSize: 5 * 1024 * 1024 } });

// Every /api/admin route requires a valid JWT admin session
router.use(requireAuth);

// =========================================================================
// 1. OVERVIEW DASHBOARD + SALES GRAPH AGGREGATIONS
// =========================================================================
router.get('/overview', requirePermission('overview'), async (req, res, next) => {
  try {
    const range = String(req.query.range || 'monthly');
    const now = new Date();
    const startOfToday = new Date(now.getFullYear(), now.getMonth(), now.getDate());
    const startOfMonth = new Date(now.getFullYear(), now.getMonth(), 1);

    const [
      orders,
      products,
      categoriesCount,
      brandsCount,
      customers,
      recentActivities,
      unreadNotifications,
    ] = await Promise.all([
      Order.find().sort({ createdAt: -1 }).lean(),
      Product.find().sort({ soldCount: -1 }).lean(),
      Category.countDocuments(),
      Brand.countDocuments(),
      Customer.find().sort({ createdAt: -1 }).lean(),
      ActivityLog.find().sort({ createdAt: -1 }).limit(12).lean(),
      Notification.countDocuments({ isRead: false }),
    ]);

    const validOrders = orders.filter((o) => o.status !== 'Cancelled' && o.status !== 'Refunded');
    const totalRevenue = validOrders.reduce((s, o) => s + o.total, 0);
    const todayRevenue = validOrders
      .filter((o) => new Date(o.createdAt) >= startOfToday)
      .reduce((s, o) => s + o.total, 0);
    const monthRevenue = validOrders
      .filter((o) => new Date(o.createdAt) >= startOfMonth)
      .reduce((s, o) => s + o.total, 0);

    const statusCount = (list) => orders.filter((o) => list.includes(o.status)).length;
    const lowStockProducts = products.filter((p) => p.stockQty > 0 && p.stockQty <= (p.lowStockThreshold || 5));
    const outOfStockProducts = products.filter((p) => p.stockQty <= 0 || !p.inStock);

    // Sales Graph Series (daily / weekly / monthly / yearly)
    const buckets = new Map();
    for (const o of validOrders) {
      const d = new Date(o.createdAt);
      let key;
      if (range === 'daily') key = `${d.getHours()}:00`;
      else if (range === 'weekly') key = d.toLocaleDateString('en-IN', { weekday: 'short' });
      else if (range === 'yearly') key = String(d.getFullYear());
      else key = d.toLocaleDateString('en-IN', { day: '2-digit', month: 'short' });
      buckets.set(key, (buckets.get(key) || 0) + o.total);
    }

    // Category Revenue Breakdown
    const catTotals = new Map();
    for (const o of validOrders) {
      for (const it of o.items) {
        const prod = products.find((p) => p._id.toString() === it.productId || p.legacyId === it.productId || p.name === it.name);
        const cat = prod?.category || 'other';
        catTotals.set(cat, (catTotals.get(cat) || 0) + it.price * it.quantity);
      }
    }

    res.json({
      stats: {
        totalRevenue,
        todayRevenue,
        monthRevenue,
        totalOrders: orders.length,
        pendingOrders: statusCount(['Pending']),
        processingOrders: statusCount(['Confirmed', 'Processing', 'Packed', 'Shipped', 'Out for Delivery']),
        completedOrders: statusCount(['Delivered']),
        cancelledOrders: statusCount(['Cancelled', 'Returned', 'Refunded']),
        totalProducts: products.length,
        totalCategories: categoriesCount,
        totalBrands: brandsCount,
        lowStockCount: lowStockProducts.length,
        outOfStockCount: outOfStockProducts.length,
        totalCustomers: customers.length,
        unreadNotifications,
      },
      salesSeries: Array.from(buckets.entries()).slice(-12).map(([label, value]) => ({ label, value })),
      recentOrders: orders.slice(0, 8),
      bestSellingProducts: products.slice(0, 6),
      topCategories: Array.from(catTotals.entries())
        .sort((a, b) => b[1] - a[1])
        .slice(0, 6)
        .map(([category, revenue]) => ({ category, revenue })),
      recentCustomers: customers.slice(0, 6),
      lowStockAlerts: [...outOfStockProducts, ...lowStockProducts].slice(0, 10),
      recentActivities,
    });
  } catch (err) {
    next(err);
  }
});

// =========================================================================
// 2. PRODUCTS ADVANCED CRUD + DUPLICATE + BULK EXCEL + BULK UPDATES
// =========================================================================
router.get('/products', requirePermission('products'), async (req, res, next) => {
  try {
    const { q, category, brand, stock, sort = 'newest', page = 1, limit = 100 } = req.query;
    const filter = {};
    if (category && category !== 'all') filter.category = category;
    if (brand && brand !== 'all') filter.brand = brand;
    if (stock === 'low') filter.$expr = { $and: [{ $gt: ['$stockQty', 0] }, { $lte: ['$stockQty', '$lowStockThreshold'] }] };
    if (stock === 'out') filter.stockQty = { $lte: 0 };
    if (q) filter.$or = [{ name: new RegExp(q, 'i') }, { sku: new RegExp(q, 'i') }, { brand: new RegExp(q, 'i') }];

    const sortMap = {
      newest: { createdAt: -1 },
      'price-asc': { price: 1 },
      'price-desc': { price: -1 },
      popular: { soldCount: -1 },
    };

    const items = await Product.find(filter)
      .sort(sortMap[sort] || { createdAt: -1 })
      .skip((Number(page) - 1) * Number(limit))
      .limit(Number(limit));
    const total = await Product.countDocuments(filter);
    res.json({ products: items, total });
  } catch (err) {
    next(err);
  }
});

router.post('/products', requirePermission('products'), async (req, res, next) => {
  try {
    const product = await Product.create(req.body);
    await logActivity({ admin: req.admin, action: 'CREATE', module: 'products', targetId: product._id, details: product.name });
    res.status(201).json({ product });
  } catch (err) {
    next(err);
  }
});

router.put('/products/:id', requirePermission('products'), async (req, res, next) => {
  try {
    const product = await Product.findById(req.params.id);
    if (!product) return res.status(404).json({ error: 'Product not found.' });
    Object.assign(product, req.body);
    await product.save();
    await logActivity({ admin: req.admin, action: 'UPDATE', module: 'products', targetId: product._id, details: product.name });
    res.json({ product });
  } catch (err) {
    next(err);
  }
});

router.post('/products/:id/duplicate', requirePermission('products'), async (req, res, next) => {
  try {
    const src = await Product.findById(req.params.id).lean();
    if (!src) return res.status(404).json({ error: 'Product not found.' });
    delete src._id;
    delete src.createdAt;
    delete src.updatedAt;
    src.name = `${src.name} (Copy)`;
    src.slug = `${src.slug}-copy-${Date.now().toString().slice(-4)}`;
    src.sku = src.sku ? `${src.sku}-COPY` : '';
    src.soldCount = 0;
    src.stockDeductedOrderIds = [];
    const copy = await Product.create(src);
    await logActivity({ admin: req.admin, action: 'DUPLICATE', module: 'products', targetId: copy._id, details: copy.name });
    res.status(201).json({ product: copy });
  } catch (err) {
    next(err);
  }
});

router.post('/products/bulk-update', requirePermission('products'), async (req, res, next) => {
  try {
    const { ids = [], priceDeltaPercent, setStockQty, isActive } = req.body || {};
    const products = await Product.find({ _id: { $in: ids } });
    for (const p of products) {
      if (typeof priceDeltaPercent === 'number' && priceDeltaPercent !== 0) {
        p.price = Math.max(1, Math.round(p.price * (1 + priceDeltaPercent / 100)));
      }
      if (typeof setStockQty === 'number') {
        const prev = p.stockQty;
        p.stockQty = Math.max(0, setStockQty);
        await InventoryLog.create({
          productId: p._id.toString(),
          productName: p.name,
          type: 'adjustment',
          qtyChange: p.stockQty - prev,
          previousStock: prev,
          newStock: p.stockQty,
          reason: 'Bulk stock update',
          adminName: req.admin.name,
        });
      }
      if (typeof isActive === 'boolean') p.isActive = isActive;
      await p.save();
    }
    await logActivity({ admin: req.admin, action: 'BULK_UPDATE', module: 'products', details: `Updated ${products.length} products` });
    res.json({ updated: products.length });
  } catch (err) {
    next(err);
  }
});

router.post('/products/bulk-upload', requirePermission('products'), excelUpload.single('file'), async (req, res, next) => {
  try {
    if (!req.file) return res.status(400).json({ error: 'Upload an .xlsx or .csv file.' });
    const wb = XLSX.read(req.file.buffer, { type: 'buffer' });
    const sheet = wb.Sheets[wb.SheetNames[0]];
    const rows = XLSX.utils.sheet_to_json(sheet);
    let created = 0;
    for (const r of rows) {
      const name = String(r.name || r.Name || '').trim();
      if (!name) continue;
      const slug = `${name.toLowerCase().replace(/[^a-z0-9]+/g, '-')}-${Date.now().toString().slice(-4)}-${created}`;
      await Product.create({
        name,
        slug,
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
    await logActivity({ admin: req.admin, action: 'BULK_UPLOAD', module: 'products', details: `Imported ${created} products from spreadsheet` });
    res.status(201).json({ created });
  } catch (err) {
    next(err);
  }
});

router.delete('/products/:id', requirePermission('products'), async (req, res, next) => {
  try {
    const deleted = await Product.findByIdAndDelete(req.params.id);
    if (!deleted) return res.status(404).json({ error: 'Product not found.' });
    await logActivity({ admin: req.admin, action: 'DELETE', module: 'products', targetId: req.params.id, details: deleted.name });
    res.json({ ok: true });
  } catch (err) {
    next(err);
  }
});

// =========================================================================
// 3. CATEGORIES + DRAG-AND-DROP REORDER
// =========================================================================
router.get('/categories', requirePermission('categories'), async (_req, res, next) => {
  try {
    const [categories, counts] = await Promise.all([
      Category.find().sort({ displayOrder: 1, name: 1 }).lean(),
      Product.aggregate([{ $group: { _id: '$category', count: { $sum: 1 } } }]),
    ]);
    const countMap = new Map(counts.map((c) => [c._id, c.count]));
    res.json({
      categories: categories.map((c) => ({ ...c, productCount: countMap.get(c.slug) || 0 })),
    });
  } catch (err) {
    next(err);
  }
});

router.post('/categories', requirePermission('categories'), async (req, res, next) => {
  try {
    const cat = await Category.create(req.body);
    await logActivity({ admin: req.admin, action: 'CREATE', module: 'categories', targetId: cat._id, details: cat.name });
    res.status(201).json({ category: cat });
  } catch (err) {
    next(err);
  }
});

router.put('/categories/reorder', requirePermission('categories'), async (req, res, next) => {
  try {
    const { orderedSlugs = [] } = req.body || {};
    await Promise.all(
      orderedSlugs.map((slug, idx) => Category.updateOne({ slug }, { $set: { displayOrder: idx } }))
    );
    await logActivity({ admin: req.admin, action: 'REORDER', module: 'categories', details: `Updated order for ${orderedSlugs.length} categories` });
    res.json({ ok: true });
  } catch (err) {
    next(err);
  }
});

router.put('/categories/:id', requirePermission('categories'), async (req, res, next) => {
  try {
    const cat = await Category.findByIdAndUpdate(req.params.id, req.body, { new: true });
    if (!cat) return res.status(404).json({ error: 'Category not found.' });
    await logActivity({ admin: req.admin, action: 'UPDATE', module: 'categories', targetId: cat._id, details: cat.name });
    res.json({ category: cat });
  } catch (err) {
    next(err);
  }
});

router.delete('/categories/:id', requirePermission('categories'), async (req, res, next) => {
  try {
    const deleted = await Category.findByIdAndDelete(req.params.id);
    if (!deleted) return res.status(404).json({ error: 'Category not found.' });
    await logActivity({ admin: req.admin, action: 'DELETE', module: 'categories', targetId: req.params.id, details: deleted.name });
    res.json({ ok: true });
  } catch (err) {
    next(err);
  }
});

// =========================================================================
// 4. ORDERS + WALK-IN POS + EXPORT EXCEL
// =========================================================================
router.get('/orders', requirePermission('orders'), async (req, res, next) => {
  try {
    const { status, orderType, q } = req.query;
    const filter = {};
    if (status && status !== 'all') filter.status = status;
    if (orderType && orderType !== 'all') filter.orderType = orderType;
    if (q) filter.$or = [{ orderId: new RegExp(q, 'i') }, { customerName: new RegExp(q, 'i') }, { phone: new RegExp(q, 'i') }];
    const orders = await Order.find(filter).sort({ createdAt: -1 });
    res.json({ orders });
  } catch (err) {
    next(err);
  }
});

router.post('/orders/walk-in', requirePermission('orders'), async (req, res, next) => {
  try {
    const body = req.body || {};
    const orderId = `WI-${new Date().getFullYear()}-${Math.floor(100000 + Math.random() * 900000)}`;
    const order = await Order.create({
      orderId,
      orderType: 'walk-in',
      customerName: body.customerName || 'Walk-in Customer',
      phone: body.phone || '0000000000',
      email: body.email || '',
      address: 'Showroom Walk-in Sale',
      deliveryMethod: 'pickup',
      items: body.items || [],
      subtotal: Number(body.subtotal) || 0,
      discount: Number(body.discount) || 0,
      gstAmount: Number(body.gstAmount) || 0,
      shippingFee: 0,
      total: Number(body.total) || 0,
      paymentMethod: body.paymentMethod || 'cash',
      paymentStatus: body.paymentStatus || 'paid',
      paymentDetail: `${String(body.paymentMethod || 'cash').toUpperCase()} (Walk-in POS)`,
      status: body.paymentStatus === 'paid' ? 'Delivered' : 'Pending',
      statusHistory: [{ status: body.paymentStatus === 'paid' ? 'Delivered' : 'Pending', note: 'Walk-in POS invoice generated', updatedBy: req.admin.name }],
    });

    await deductOrderStock(order, req.admin.name);
    await PaymentTransaction.create({
      transactionId: `WI-TXN-${Date.now()}`,
      orderId: order.orderId,
      customerName: order.customerName,
      phone: order.phone,
      amount: order.total,
      method: order.paymentMethod,
      gateway: 'walk-in-pos',
      status: order.paymentStatus,
      verifiedOnServer: true,
    });
    await createNotification({
      type: 'walkin_order',
      title: `Walk-in Sale ${order.orderId}`,
      message: `${order.customerName} — ₹${order.total} (${order.paymentMethod.toUpperCase()}).`,
      refId: order.orderId,
    });
    await logActivity({ admin: req.admin, action: 'CREATE_WALKIN', module: 'orders', targetId: order.orderId, details: `₹${order.total}` });
    res.status(201).json({ order });
  } catch (err) {
    next(err);
  }
});

router.put('/orders/:id/status', requirePermission('orders'), async (req, res, next) => {
  try {
    const { status, note = '', trackingId, courierPartner, awbNumber, shippingStatus, paymentTransactionId, paymentStatus } = req.body || {};
    const order = await Order.findById(req.params.id);
    if (!order) return res.status(404).json({ error: 'Order not found.' });

    if (status && ORDER_STATUSES.includes(status)) {
      order.status = status;
      order.statusHistory.push({ status, note, updatedBy: req.admin.name, at: new Date() });
      if (['Cancelled', 'Returned', 'Refunded'].includes(status)) {
        await restoreOrderStock(order, req.admin.name);
        if (status === 'Cancelled') {
          await createNotification({
            type: 'order_cancelled',
            title: `Order Cancelled (${order.orderId})`,
            message: `Cancelled by ${req.admin.name}. Stock restored.`,
            refId: order.orderId,
          });
        }
      } else {
        await deductOrderStock(order, req.admin.name);
      }
    }
    if (trackingId !== undefined) order.trackingId = trackingId;
    if (courierPartner !== undefined) order.courierPartner = courierPartner;
    if (awbNumber !== undefined) order.awbNumber = awbNumber;
    if (shippingStatus !== undefined) order.shippingStatus = shippingStatus;
    if (paymentTransactionId !== undefined) order.paymentTransactionId = paymentTransactionId;
    if (paymentStatus !== undefined) order.paymentStatus = paymentStatus;

    await order.save();
    await logActivity({ admin: req.admin, action: 'STATUS_UPDATE', module: 'orders', targetId: order.orderId, details: `${order.status}` });
    res.json({ order });
  } catch (err) {
    next(err);
  }
});

router.get('/orders/export', requirePermission('orders'), async (_req, res, next) => {
  try {
    const orders = await Order.find().sort({ createdAt: -1 }).lean();
    const rows = orders.map((o) => ({
      OrderID: o.orderId,
      Type: o.orderType,
      Date: new Date(o.createdAt).toLocaleString('en-IN'),
      Customer: o.customerName,
      Phone: o.phone,
      Status: o.status,
      PaymentMethod: o.paymentMethod,
      PaymentStatus: o.paymentStatus,
      Subtotal: o.subtotal,
      Discount: o.discount,
      GST: o.gstAmount,
      Shipping: o.shippingFee,
      Total: o.total,
      Items: o.items.map((i) => `${i.name} (${i.variantLabel}) x${i.quantity}`).join('; '),
    }));
    const wb = XLSX.utils.book_new();
    const ws = XLSX.utils.json_to_sheet(rows);
    XLSX.utils.book_append_sheet(wb, ws, 'Orders');
    const buf = XLSX.write(wb, { type: 'buffer', bookType: 'xlsx' });
    res.setHeader('Content-Disposition', 'attachment; filename="aashirwad-orders.xlsx"');
    res.setHeader('Content-Type', 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet');
    res.send(buf);
  } catch (err) {
    next(err);
  }
});

router.delete('/orders/:id', requirePermission('orders'), async (req, res, next) => {
  try {
    const order = await Order.findByIdAndDelete(req.params.id);
    if (!order) return res.status(404).json({ error: 'Order not found.' });
    await logActivity({ admin: req.admin, action: 'DELETE', module: 'orders', targetId: order.orderId, details: order.customerName });
    res.json({ ok: true });
  } catch (err) {
    next(err);
  }
});

// =========================================================================
// 5. INVENTORY + STOCK IN/OUT/ADJUST + HISTORY
// =========================================================================
router.get('/inventory', requirePermission('inventory'), async (_req, res, next) => {
  try {
    const [products, logs] = await Promise.all([
      Product.find().select('name sku category brand stockQty lowStockThreshold inStock variants price').sort({ stockQty: 1 }).lean(),
      InventoryLog.find().sort({ createdAt: -1 }).limit(80).lean(),
    ]);
    res.json({ products, logs });
  } catch (err) {
    next(err);
  }
});

router.post('/inventory/adjust', requirePermission('inventory'), async (req, res, next) => {
  try {
    const { productId, variantId, type = 'adjustment', qty, reason = '' } = req.body || {};
    const product = await Product.findById(productId);
    if (!product) return res.status(404).json({ error: 'Product not found.' });

    const prev = product.stockQty;
    const change = type === 'stock_out' ? -Math.abs(Number(qty) || 0) : type === 'stock_in' ? Math.abs(Number(qty) || 0) : Number(qty) - prev;
    const nextQty = Math.max(0, type === 'adjustment' ? Number(qty) : prev + change);

    product.stockQty = nextQty;
    product.inStock = nextQty > 0;
    if (variantId) {
      const v = product.variants.find((x) => x.id === variantId);
      if (v) {
        v.stockQty = nextQty;
        v.inStock = nextQty > 0;
      }
    }
    await product.save();

    const log = await InventoryLog.create({
      productId: product._id.toString(),
      productName: product.name,
      variantId: variantId || '',
      type,
      qtyChange: nextQty - prev,
      previousStock: prev,
      newStock: nextQty,
      reason,
      adminName: req.admin.name,
    });
    await logActivity({ admin: req.admin, action: 'STOCK_ADJUST', module: 'inventory', targetId: product._id, details: `${product.name}: ${prev} → ${nextQty}` });
    res.json({ product, log });
  } catch (err) {
    next(err);
  }
});

// =========================================================================
// 6. CUSTOMERS CRM
// =========================================================================
router.get('/customers', requirePermission('customers'), async (req, res, next) => {
  try {
    const { q } = req.query;
    const filter = q ? { $or: [{ name: new RegExp(q, 'i') }, { phone: new RegExp(q, 'i') }, { email: new RegExp(q, 'i') }] } : {};
    const customers = await Customer.find(filter).sort({ totalSpent: -1 }).lean();
    res.json({ customers });
  } catch (err) {
    next(err);
  }
});

router.get('/customers/:id', requirePermission('customers'), async (req, res, next) => {
  try {
    const customer = await Customer.findById(req.params.id).lean();
    if (!customer) return res.status(404).json({ error: 'Customer not found.' });
    const orders = await Order.find({ phone: customer.phone }).sort({ createdAt: -1 }).lean();
    res.json({ customer, orders });
  } catch (err) {
    next(err);
  }
});

router.put('/customers/:id/block', requirePermission('customers'), async (req, res, next) => {
  try {
    const customer = await Customer.findById(req.params.id);
    if (!customer) return res.status(404).json({ error: 'Customer not found.' });
    customer.isBlocked = Boolean(req.body?.isBlocked);
    await customer.save();
    await logActivity({ admin: req.admin, action: customer.isBlocked ? 'BLOCK_CUSTOMER' : 'UNBLOCK_CUSTOMER', module: 'customers', targetId: customer._id, details: customer.phone });
    res.json({ customer });
  } catch (err) {
    next(err);
  }
});

// =========================================================================
// 7. BRANDS, COUPONS, PAYMENTS, SHIPPING, REVIEWS, CONTENT
// =========================================================================
router.get('/brands', requirePermission('brands'), async (_req, res, next) => {
  try {
    const [brands, counts] = await Promise.all([
      Brand.find().sort({ displayOrder: 1, name: 1 }).lean(),
      Product.aggregate([{ $group: { _id: '$brand', count: { $sum: 1 } } }]),
    ]);
    const map = new Map(counts.map((c) => [c._id, c.count]));
    res.json({ brands: brands.map((b) => ({ ...b, productCount: map.get(b.name) || 0 })) });
  } catch (err) { next(err); }
});
router.post('/brands', requirePermission('brands'), async (req, res, next) => {
  try {
    const brand = await Brand.create(req.body);
    await logActivity({ admin: req.admin, action: 'CREATE', module: 'brands', targetId: brand._id, details: brand.name });
    res.status(201).json({ brand });
  } catch (err) { next(err); }
});
router.put('/brands/:id', requirePermission('brands'), async (req, res, next) => {
  try {
    const brand = await Brand.findByIdAndUpdate(req.params.id, req.body, { new: true });
    res.json({ brand });
  } catch (err) { next(err); }
});
router.delete('/brands/:id', requirePermission('brands'), async (req, res, next) => {
  try {
    await Brand.findByIdAndDelete(req.params.id);
    res.json({ ok: true });
  } catch (err) { next(err); }
});

router.get('/coupons', requirePermission('promos'), async (_req, res, next) => {
  try { res.json({ coupons: await Coupon.find().sort({ createdAt: -1 }).lean() }); } catch (err) { next(err); }
});
router.post('/coupons', requirePermission('promos'), async (req, res, next) => {
  try {
    const coupon = await Coupon.create(req.body);
    await logActivity({ admin: req.admin, action: 'CREATE', module: 'promos', targetId: coupon._id, details: coupon.code });
    res.status(201).json({ coupon });
  } catch (err) { next(err); }
});
router.put('/coupons/:id', requirePermission('promos'), async (req, res, next) => {
  try {
    const coupon = await Coupon.findByIdAndUpdate(req.params.id, req.body, { new: true });
    res.json({ coupon });
  } catch (err) { next(err); }
});
router.delete('/coupons/:id', requirePermission('promos'), async (req, res, next) => {
  try { await Coupon.findByIdAndDelete(req.params.id); res.json({ ok: true }); } catch (err) { next(err); }
});

router.get('/payments', requirePermission('payments'), async (_req, res, next) => {
  try { res.json({ transactions: await PaymentTransaction.find().sort({ createdAt: -1 }).lean() }); } catch (err) { next(err); }
});

router.get('/reviews', requirePermission('reviews'), async (_req, res, next) => {
  try { res.json({ reviews: await Review.find().sort({ createdAt: -1 }).lean() }); } catch (err) { next(err); }
});
router.put('/reviews/:id/status', requirePermission('reviews'), async (req, res, next) => {
  try {
    const review = await Review.findByIdAndUpdate(req.params.id, { status: req.body.status }, { new: true });
    res.json({ review });
  } catch (err) { next(err); }
});
router.delete('/reviews/:id', requirePermission('reviews'), async (req, res, next) => {
  try { await Review.findByIdAndDelete(req.params.id); res.json({ ok: true }); } catch (err) { next(err); }
});

router.get('/content', requirePermission('content'), async (_req, res, next) => {
  try {
    const content = await StoreContent.findOne({ key: 'main' });
    res.json({ content });
  } catch (err) { next(err); }
});
router.put('/content', requirePermission('content'), async (req, res, next) => {
  try {
    const content = await StoreContent.findOneAndUpdate({ key: 'main' }, { $set: req.body }, { upsert: true, new: true });
    await logActivity({ admin: req.admin, action: 'UPDATE', module: 'content', details: 'Updated website CMS content/settings' });
    res.json({ content });
  } catch (err) { next(err); }
});

router.put('/shipping', requirePermission('shipping'), async (req, res, next) => {
  try {
    const { shippingConfig, settings } = req.body || {};
    const patch = {};
    if (shippingConfig) patch.shippingConfig = shippingConfig;
    if (settings) {
      if (typeof settings.freeDeliveryThreshold === 'number') patch['settings.freeDeliveryThreshold'] = settings.freeDeliveryThreshold;
      if (typeof settings.standardDeliveryFee === 'number') patch['settings.standardDeliveryFee'] = settings.standardDeliveryFee;
      if (typeof settings.expressPromise === 'string') patch['settings.expressPromise'] = settings.expressPromise;
    }
    const content = await StoreContent.findOneAndUpdate({ key: 'main' }, { $set: patch }, { upsert: true, new: true });
    await logActivity({ admin: req.admin, action: 'UPDATE', module: 'shipping', details: 'Updated shipping configuration' });
    res.json({ content });
  } catch (err) { next(err); }
});

router.put('/products/:id/cross-sell', requirePermission('cross_sell'), async (req, res, next) => {
  try {
    const { addonIds, crossSellIds, relatedIds } = req.body || {};
    const patch = {};
    if (Array.isArray(addonIds)) patch.addonIds = addonIds;
    if (Array.isArray(crossSellIds)) patch.crossSellIds = crossSellIds;
    if (Array.isArray(relatedIds)) patch.relatedIds = relatedIds;
    const product = await Product.findByIdAndUpdate(req.params.id, { $set: patch }, { new: true });
    if (!product) return res.status(404).json({ error: 'Product not found.' });
    await logActivity({ admin: req.admin, action: 'UPDATE_CROSS_SELL', module: 'cross_sell', targetId: product._id, details: product.name });
    res.json({ product });
  } catch (err) { next(err); }
});

// =========================================================================
// 8. REPORTS (Sales, GST, Product, Category, Brand, Walk-in, Inventory)
// =========================================================================
router.get('/reports', requirePermission('reports'), async (_req, res, next) => {
  try {
    const [orders, products] = await Promise.all([Order.find().lean(), Product.find().lean()]);
    const active = orders.filter((o) => !['Cancelled', 'Refunded'].includes(o.status));
    const walkIn = active.filter((o) => o.orderType === 'walk-in');
    const cancelled = orders.filter((o) => o.status === 'Cancelled');
    res.json({
      summary: {
        totalRevenue: active.reduce((s, o) => s + o.total, 0),
        walkInRevenue: walkIn.reduce((s, o) => s + o.total, 0),
        totalGst: active.reduce((s, o) => s + (o.gstAmount || 0), 0),
        totalDiscounts: active.reduce((s, o) => s + (o.discount || 0), 0),
        cancelledCount: cancelled.length,
        inventoryValue: products.reduce((s, p) => s + p.price * p.stockQty, 0),
      },
      topProducts: products.sort((a, b) => (b.soldCount || 0) - (a.soldCount || 0)).slice(0, 15),
    });
  } catch (err) { next(err); }
});

// =========================================================================
// 9. ADMIN USERS, ROLES, ACTIVITY LOGS, NOTIFICATIONS & DB BACKUP
// =========================================================================
router.get('/users', requireRole('super_admin'), async (_req, res, next) => {
  try { res.json({ users: await AdminUser.find().select('-passwordHash').sort({ createdAt: -1 }).lean() }); } catch (err) { next(err); }
});
router.post('/users', requireRole('super_admin'), async (req, res, next) => {
  try {
    const { name, email, phone, password, role = 'store_manager', permissions } = req.body || {};
    const passwordHash = await bcrypt.hash(String(password), 12);
    const user = await AdminUser.create({
      name, email, phone, passwordHash, role,
      permissions: Array.isArray(permissions) && permissions.length ? permissions : ROLE_DEFAULT_PERMISSIONS[role] || [],
    });
    await logActivity({ admin: req.admin, action: 'CREATE_USER', module: 'users', targetId: user._id, details: `${email} (${role})` });
    res.status(201).json({ user: { id: user._id, name: user.name, email: user.email, role: user.role, permissions: user.permissions, isActive: user.isActive } });
  } catch (err) { next(err); }
});
router.put('/users/:id', requireRole('super_admin'), async (req, res, next) => {
  try {
    const patch = { ...req.body };
    if (patch.password) {
      patch.passwordHash = await bcrypt.hash(String(patch.password), 12);
      delete patch.password;
    }
    const user = await AdminUser.findByIdAndUpdate(req.params.id, patch, { new: true }).select('-passwordHash');
    res.json({ user });
  } catch (err) { next(err); }
});

router.delete('/users/:id', requireRole('super_admin'), async (req, res, next) => {
  try {
    if (String(req.params.id) === String(req.admin._id)) {
      return res.status(400).json({ error: 'You cannot delete your own active account.' });
    }
    const deleted = await AdminUser.findByIdAndDelete(req.params.id);
    if (!deleted) return res.status(404).json({ error: 'Admin user not found.' });
    await logActivity({ admin: req.admin, action: 'DELETE_USER', module: 'users', targetId: req.params.id, details: deleted.email });
    res.json({ ok: true });
  } catch (err) { next(err); }
});

router.get('/activity-logs', requireRole('super_admin'), async (_req, res, next) => {
  try { res.json({ logs: await ActivityLog.find().sort({ createdAt: -1 }).limit(100).lean() }); } catch (err) { next(err); }
});

router.get('/notifications', requirePermission('notifications'), async (_req, res, next) => {
  try { res.json({ notifications: await Notification.find().sort({ createdAt: -1 }).limit(50).lean() }); } catch (err) { next(err); }
});
router.put('/notifications/read-all', requirePermission('notifications'), async (_req, res, next) => {
  try { await Notification.updateMany({ isRead: false }, { $set: { isRead: true } }); res.json({ ok: true }); } catch (err) { next(err); }
});
router.put('/notifications/:id/read', requirePermission('notifications'), async (req, res, next) => {
  try { await Notification.findByIdAndUpdate(req.params.id, { isRead: true }); res.json({ ok: true }); } catch (err) { next(err); }
});

router.get('/backup', requireRole('super_admin'), async (_req, res, next) => {
  try {
    const [products, categories, brands, orders, customers, coupons, reviews, content, logs] = await Promise.all([
      Product.find().lean(),
      Category.find().lean(),
      Brand.find().lean(),
      Order.find().lean(),
      Customer.find().lean(),
      Coupon.find().lean(),
      Review.find().lean(),
      StoreContent.find().lean(),
      InventoryLog.find().lean(),
    ]);
    await logActivity({ admin: _req.admin, action: 'BACKUP_EXPORT', module: 'settings', details: 'Downloaded full MongoDB JSON backup' });
    res.setHeader('Content-Disposition', `attachment; filename="aashirwad-backup-${new Date().toISOString().slice(0, 10)}.json"`);
    res.json({ exportedAt: new Date().toISOString(), products, categories, brands, orders, customers, coupons, reviews, content, logs });
  } catch (err) { next(err); }
});

export default router;
