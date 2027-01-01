import { ActivityLog } from '../models/ActivityLog.js';
import { Notification } from '../models/Notification.js';
import { Product } from '../models/Product.js';
import { InventoryLog } from '../models/InventoryLog.js';
import { Order } from '../models/Order.js';

export async function logActivity({ admin, action, module, targetId = '', details = '' }) {
  try {
    await ActivityLog.create({
      adminId: admin?._id,
      adminName: admin?.name || 'System',
      role: admin?.role || '',
      action,
      module,
      targetId: String(targetId || ''),
      details,
    });
  } catch (err) {
    console.warn('Activity log write skipped:', err.message);
  }
}

export async function createNotification({ type, title, message, refId = '' }) {
  try {
    await Notification.create({ type, title, message, refId: String(refId || '') });
  } catch (err) {
    console.warn('Notification write skipped:', err.message);
  }
}

/**
 * Idempotent stock deduction:
 * Uses `order.stockDeducted` AND per-product `stockDeductedOrderIds` so repeated
 * webhook calls or status clicks NEVER deduct stock twice.
 */
export async function deductOrderStock(order, actorName = 'System') {
  if (!order || order.stockDeducted) return { skipped: true };

  // Atomically claim the deduction flag on the order
  const claimed = await Order.findOneAndUpdate(
    { _id: order._id, stockDeducted: false },
    { $set: { stockDeducted: true } },
    { new: true }
  );
  if (!claimed) return { skipped: true };

  for (const item of claimed.items) {
    const product = await Product.findOne({
      $or: [{ legacyId: item.productId }, { slug: item.productId }, ...(item.productId.match(/^[0-9a-f]{24}$/i) ? [{ _id: item.productId }] : [])],
    });
    if (!product) continue;
    if (product.stockDeductedOrderIds.includes(claimed.orderId)) continue;

    const prev = product.stockQty;
    const next = Math.max(0, prev - item.quantity);
    product.stockQty = next;
    product.inStock = next > 0;
    product.soldCount = (product.soldCount || 0) + item.quantity;
    product.stockDeductedOrderIds.push(claimed.orderId);

    if (item.variantId && Array.isArray(product.variants)) {
      const variant = product.variants.find((v) => v.id === item.variantId);
      if (variant) {
        variant.stockQty = Math.max(0, (variant.stockQty ?? prev) - item.quantity);
        variant.inStock = variant.stockQty > 0;
      }
    }

    await product.save();
    await InventoryLog.create({
      productId: product._id.toString(),
      productName: product.name,
      variantId: item.variantId || '',
      variantLabel: item.variantLabel || '',
      type: 'order_deduction',
      qtyChange: -item.quantity,
      previousStock: prev,
      newStock: next,
      referenceId: claimed.orderId,
      reason: `Stock deducted for ${claimed.orderType} order ${claimed.orderId}`,
      adminName: actorName,
    });

    if (next === 0) {
      await createNotification({
        type: 'out_of_stock',
        title: 'Out of Stock Alert',
        message: `${product.name} is now out of stock after order ${claimed.orderId}.`,
        refId: product._id.toString(),
      });
    } else if (next <= (product.lowStockThreshold || 5)) {
      await createNotification({
        type: 'low_stock',
        title: 'Low Stock Alert',
        message: `${product.name} has only ${next} unit(s) remaining.`,
        refId: product._id.toString(),
      });
    }
  }

  return { skipped: false };
}

export async function restoreOrderStock(order, actorName = 'System') {
  if (!order || !order.stockDeducted) return { skipped: true };

  const claimed = await Order.findOneAndUpdate(
    { _id: order._id, stockDeducted: true },
    { $set: { stockDeducted: false } },
    { new: true }
  );
  if (!claimed) return { skipped: true };

  for (const item of claimed.items) {
    const product = await Product.findOne({
      $or: [{ legacyId: item.productId }, { slug: item.productId }, ...(item.productId.match(/^[0-9a-f]{24}$/i) ? [{ _id: item.productId }] : [])],
    });
    if (!product) continue;

    const prev = product.stockQty;
    const next = prev + item.quantity;
    product.stockQty = next;
    product.inStock = next > 0;
    product.stockDeductedOrderIds = product.stockDeductedOrderIds.filter((id) => id !== claimed.orderId);
    await product.save();

    await InventoryLog.create({
      productId: product._id.toString(),
      productName: product.name,
      variantId: item.variantId || '',
      variantLabel: item.variantLabel || '',
      type: 'order_cancel_restore',
      qtyChange: item.quantity,
      previousStock: prev,
      newStock: next,
      referenceId: claimed.orderId,
      reason: `Stock restored after cancellation/return of ${claimed.orderId}`,
      adminName: actorName,
    });
  }

  return { skipped: false };
}
