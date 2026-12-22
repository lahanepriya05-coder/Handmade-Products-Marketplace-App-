import Order from "../models/Order.js";
import Product from "../models/Product.js";
import User from "../models/User.js";
import { isDatabaseConnected } from "../config/db.js";
import { memoryProducts } from "./sellerController.js";

export const memoryOrders = [];
let memoryOrderId = 1;

const normalizeOrder = (order) => ({
  id: order._id?.toString?.() || String(order.id),
  buyerName: order.buyerName,
  buyerEmail: order.buyerEmail,
  items: order.items || [],
  total: order.total,
  status: order.status,
  createdAt: order.createdAt || new Date().toISOString(),
});

const createOrderCode = () => `ORD-${Date.now()}`;

const normalizeOrderItems = (items = []) =>
  items.map((item) => ({
    productId: item.productId ? String(item.productId) : "",
    productTitle: item.productTitle,
    quantity: Number(item.quantity || 0),
    price: Number(item.price || 0),
    source: item.source === "catalog" ? "catalog" : "seller",
    sellerId: item.sellerId ? String(item.sellerId) : "",
  }));

const restoreMemoryStock = (items = []) => {
  items.forEach((item) => {
    if (!item.productId || item.source !== "seller") return;

    const product = memoryProducts.find((entry) => String(entry.id) === String(item.productId));
    if (!product) return;

    product.stock = Number(product.stock || 0) + Number(item.quantity || 0);
  });
};

export const placeOrder = async (req, res) => {
  try {
    const {
      buyerName,
      buyerEmail,
      items,
      total,
      sellerId: requestedSellerId,
    } = req.body;

    if (!buyerName || !buyerEmail || !Array.isArray(items) || items.length === 0 || !total) {
      return res.status(400).json({ message: "Missing required order details" });
    }

    const normalizedItems = normalizeOrderItems(items);
    const inferredSellerId = normalizedItems.find((item) => item?.sellerId)?.sellerId;
    const sellerId = requestedSellerId || inferredSellerId;

    if (isDatabaseConnected()) {
      const seller =
        (sellerId && (await User.findOne({ _id: sellerId, role: "seller" }))) ||
        (await User.findOne({ email: "seller@example.com", role: "seller" }));

      if (!seller) {
        return res.status(500).json({ message: "Demo seller account not found" });
      }

      for (const item of normalizedItems) {
        if (!item.productId || item.source !== "seller") {
          continue;
        }

        const product = await Product.findOne({ _id: item.productId, status: "active" });
        if (!product) {
          return res.status(404).json({ message: `${item.productTitle} is no longer available.` });
        }

        if (Number(product.stock || 0) < item.quantity) {
          return res.status(400).json({
            message: `${item.productTitle} only has ${Number(product.stock || 0)} item(s) left.`,
          });
        }
      }

      for (const item of normalizedItems) {
        if (!item.productId || item.source !== "seller") {
          continue;
        }

        await Product.updateOne(
          { _id: item.productId },
          { $inc: { stock: -item.quantity } }
        );
      }

      const order = await Order.create({
        seller: seller._id,
        buyerName,
        buyerEmail,
        items: normalizedItems,
        total,
        status: "pending",
      });

      return res.status(201).json({ order: normalizeOrder(order) });
    }

    for (const item of normalizedItems) {
      if (!item.productId || item.source !== "seller") {
        continue;
      }

      const product = memoryProducts.find((entry) => String(entry.id) === String(item.productId));
      if (!product) {
        return res.status(404).json({ message: `${item.productTitle} is no longer available.` });
      }

      const availableStock = Number(product.stock || 0);
      if (availableStock < item.quantity) {
        return res.status(400).json({
          message: `${item.productTitle} only has ${availableStock} item(s) left.`,
        });
      }
    }

    for (const item of normalizedItems) {
      if (!item.productId || item.source !== "seller") {
        continue;
      }

      const product = memoryProducts.find((entry) => String(entry.id) === String(item.productId));
      if (product) {
        product.stock = Number(product.stock || 0) - item.quantity;
      }
    }

    const order = {
      id: `${createOrderCode()}-${memoryOrderId++}`,
      seller: sellerId || "2",
      buyerName,
      buyerEmail,
      items: normalizedItems,
      total,
      status: "pending",
      createdAt: new Date().toISOString(),
    };

    memoryOrders.push(order);

    return res.status(201).json({ order: normalizeOrder(order) });
  } catch (error) {
    console.error("place order error", error);
    return res.status(500).json({ message: "Failed to place order" });
  }
};

export const getMyOrders = async (req, res) => {
  try {
    if (isDatabaseConnected()) {
      const orders = await Order.find({ buyerEmail: req.user.email }).sort({ createdAt: -1 });
      return res.json({ orders: orders.map(normalizeOrder) });
    }

    const orders = memoryOrders
      .filter((order) => order.buyerEmail === req.user.email)
      .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));

    return res.json({ orders: orders.map(normalizeOrder) });
  } catch (error) {
    console.error("get my orders error", error);
    return res.status(500).json({ message: "Failed to load orders" });
  }
};

export const cancelMyOrder = async (req, res) => {
  try {
    const { orderId } = req.params;

    if (isDatabaseConnected()) {
      const order = await Order.findOne({ _id: orderId, buyerEmail: req.user.email });

      if (!order) {
        return res.status(404).json({ message: "Order not found" });
      }

      if (["shipped", "delivered"].includes(order.status)) {
        return res.status(400).json({ message: "This order can no longer be cancelled." });
      }

      for (const item of order.items || []) {
        if (!item.productId || item.source !== "seller") {
          continue;
        }

        await Product.updateOne(
          { _id: item.productId },
          { $inc: { stock: Number(item.quantity || 0) } }
        );
      }

      await Order.deleteOne({ _id: orderId, buyerEmail: req.user.email });

      return res.json({ message: "Order cancelled and removed." });
    }

    const index = memoryOrders.findIndex(
      (order) => String(order.id) === String(orderId) && order.buyerEmail === req.user.email
    );

    if (index === -1) {
      return res.status(404).json({ message: "Order not found" });
    }

    if (["shipped", "delivered"].includes(memoryOrders[index].status)) {
      return res.status(400).json({ message: "This order can no longer be cancelled." });
    }

    restoreMemoryStock(memoryOrders[index].items || []);
    memoryOrders.splice(index, 1);

    return res.json({ message: "Order cancelled and removed." });
  } catch (error) {
    console.error("cancel order error", error);
    return res.status(500).json({ message: "Failed to cancel order" });
  }
};
