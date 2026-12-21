/**
 * Fresh Bowl™ — Shopping Cart Management
 * Persists only product IDs and quantities in localStorage; prices are always resolved live from FreshBowlProducts.
 */
(function (global) {
  "use strict";

  const CART_KEY = "freshBowlCart";
  const PENDING_WA_KEY = "freshBowlPendingWaCheckout";
  const PENDING_WA_TTL_MS = 24 * 60 * 60 * 1000;
  const FREE_DELIVERY_MIN_ORDER = 100;

  function getDeliveryPolicyMessage(subtotal) {
    if (Number(subtotal) >= FREE_DELIVERY_MIN_ORDER) {
      return "Eligible for free delivery within 3 KM (minimum purchase ₹100 met), subject to location confirmation.";
    }
    return "Free delivery within 3 KM requires a minimum purchase of ₹100. Orders below ₹100 are still accepted — delivery arrangements will be confirmed on WhatsApp.";
  }

  function sanitizeCart(raw) {
    if (!Array.isArray(raw)) return [];
    const merged = new Map();
    raw.forEach((entry) => {
      if (!entry || typeof entry.id !== "string") return;
      const product = global.FreshBowlProducts?.getById(entry.id);
      if (!product) return;
      const qty = parseInt(entry.qty, 10);
      if (!Number.isFinite(qty) || qty < 1) return;
      const clampedQty = Math.min(qty, 99);
      merged.set(entry.id, Math.min(99, (merged.get(entry.id) || 0) + clampedQty));
    });
    return Array.from(merged.entries()).map(([id, qty]) => ({ id, qty }));
  }

  function getItems() {
    try {
      const raw = global.localStorage.getItem(CART_KEY);
      if (!raw) return [];
      const parsed = JSON.parse(raw);
      const clean = sanitizeCart(parsed);
      if (JSON.stringify(parsed) !== JSON.stringify(clean)) {
        saveItems(clean, false);
      }
      return clean;
    } catch (err) {
      return [];
    }
  }

  function clearPendingWhatsAppCheckout() {
    try {
      global.localStorage.removeItem(PENDING_WA_KEY);
    } catch (err) {
      // Ignore storage errors
    }
  }

  function markPendingWhatsAppCheckout(branchId) {
    if (!getTotalCount()) {
      clearPendingWhatsAppCheckout();
      return null;
    }
    const payload = {
      ts: Date.now(),
      branchId: branchId || global.FreshBowlBranches?.getSelectedId() || null
    };
    try {
      global.localStorage.setItem(PENDING_WA_KEY, JSON.stringify(payload));
    } catch (err) {
      // Ignore storage errors
    }
    return payload;
  }

  function getPendingWhatsAppCheckout() {
    try {
      const raw = global.localStorage.getItem(PENDING_WA_KEY);
      if (!raw) return null;
      const parsed = JSON.parse(raw);
      if (!parsed || typeof parsed.ts !== "number") {
        clearPendingWhatsAppCheckout();
        return null;
      }
      if (Date.now() - parsed.ts > PENDING_WA_TTL_MS || !getTotalCount()) {
        clearPendingWhatsAppCheckout();
        return null;
      }
      return parsed;
    } catch (err) {
      clearPendingWhatsAppCheckout();
      return null;
    }
  }

  function saveItems(items, emit = true) {
    const clean = sanitizeCart(items);
    try {
      global.localStorage.setItem(CART_KEY, JSON.stringify(clean));
    } catch (err) {
      // Ignore storage errors
    }
    if (!clean.length) {
      clearPendingWhatsAppCheckout();
    }
    if (emit) {
      global.dispatchEvent(
        new CustomEvent("freshbowl:cart-changed", {
          detail: { items: clean }
        })
      );
    }
    return clean;
  }

  function getTotalCount() {
    return getItems().reduce((sum, item) => sum + item.qty, 0);
  }

  function addItem(productId, qty = 1) {
    const product = global.FreshBowlProducts?.getById(productId);
    if (!product) {
      return { ok: false, reason: "invalid-product", message: "Product not found." };
    }

    const branchId = global.FreshBowlBranches?.getSelectedId();
    if (branchId && !global.FreshBowlProducts.isAvailable(product, branchId)) {
      const branch = global.FreshBowlBranches.getById(branchId);
      return {
        ok: false,
        reason: "unavailable",
        message: `${product.name} is currently not listed at our ${branch ? branch.name : "selected"} branch.`
      };
    }

    const parsedQty = Math.max(1, Math.min(99, parseInt(qty, 10) || 1));
    const items = getItems();
    const existing = items.find((i) => i.id === productId);
    if (existing) {
      existing.qty = Math.min(99, existing.qty + parsedQty);
    } else {
      items.push({ id: productId, qty: parsedQty });
    }
    saveItems(items, true);
    return { ok: true, product, qty: parsedQty };
  }

  function setQty(productId, qty) {
    const parsedQty = parseInt(qty, 10);
    const items = getItems();
    if (!Number.isFinite(parsedQty) || parsedQty <= 0) {
      return removeItem(productId);
    }
    const clamped = Math.min(99, parsedQty);
    const target = items.find((i) => i.id === productId);
    if (!target) return items;
    target.qty = clamped;
    return saveItems(items, true);
  }

  function changeQty(productId, delta) {
    const items = getItems();
    const target = items.find((i) => i.id === productId);
    if (!target) return items;
    const nextQty = Math.max(1, Math.min(99, target.qty + delta));
    target.qty = nextQty;
    return saveItems(items, true);
  }

  function removeItem(productId) {
    const items = getItems().filter((i) => i.id !== productId);
    return saveItems(items, true);
  }

  function clear() {
    return saveItems([], true);
  }

  function getDetailedItems(branchIdOverride) {
    const branchId =
      branchIdOverride !== undefined
        ? branchIdOverride
        : global.FreshBowlBranches?.getSelectedId() || null;

    return getItems()
      .map((entry) => {
        const product = global.FreshBowlProducts.getById(entry.id);
        if (!product) return null;

        const available = branchId
          ? global.FreshBowlProducts.isAvailable(product, branchId)
          : true;

        if (branchId) {
          const unitPrice = available
            ? global.FreshBowlProducts.getBranchPrice(product, branchId)
            : null;
          return {
            id: product.id,
            product,
            qty: entry.qty,
            available,
            unitPrice,
            minPrice: unitPrice,
            maxPrice: unitPrice,
            subtotal: unitPrice !== null ? unitPrice * entry.qty : null,
            minSubtotal: unitPrice !== null ? unitPrice * entry.qty : 0,
            maxSubtotal: unitPrice !== null ? unitPrice * entry.qty : 0
          };
        }

        const bounds = global.FreshBowlProducts.getPriceBounds(product);
        return {
          id: product.id,
          product,
          qty: entry.qty,
          available: true,
          unitPrice: bounds.min === bounds.max ? bounds.min : null,
          minPrice: bounds.min,
          maxPrice: bounds.max,
          subtotal: bounds.min === bounds.max ? bounds.min * entry.qty : null,
          minSubtotal: bounds.min * entry.qty,
          maxSubtotal: bounds.max * entry.qty,
          srOnly: bounds.srOnly
        };
      })
      .filter(Boolean);
  }

  function getSummary(branchIdOverride) {
    const branchId =
      branchIdOverride !== undefined
        ? branchIdOverride
        : global.FreshBowlBranches?.getSelectedId() || null;
    const branch = branchId ? global.FreshBowlBranches.getById(branchId) : null;
    const items = getDetailedItems(branchId);

    const totalQty = items.reduce((sum, item) => sum + item.qty, 0);
    const unavailableItems = items.filter((item) => !item.available);
    const hasUnavailable = unavailableItems.length > 0;

    if (branch) {
      const subtotal = items.reduce(
        (sum, item) => sum + (item.available && item.subtotal !== null ? item.subtotal : 0),
        0
      );
      return {
        branch,
        branchSelected: true,
        items,
        totalQty,
        hasUnavailable,
        unavailableItems,
        hasVariablePrices: false,
        subtotal,
        minSubtotal: subtotal,
        maxSubtotal: subtotal,
        deliveryNote: getDeliveryPolicyMessage(subtotal)
      };
    }

    const minSubtotal = items.reduce((sum, item) => sum + item.minSubtotal, 0);
    const maxSubtotal = items.reduce((sum, item) => sum + item.maxSubtotal, 0);
    const hasVariablePrices =
      minSubtotal !== maxSubtotal || items.some((item) => item.srOnly);

    return {
      branch: null,
      branchSelected: false,
      items,
      totalQty,
      hasUnavailable: false,
      unavailableItems: [],
      hasVariablePrices,
      subtotal: hasVariablePrices ? null : minSubtotal,
      minSubtotal,
      maxSubtotal,
      deliveryNote: getDeliveryPolicyMessage(minSubtotal)
    };
  }

  global.addEventListener("storage", (event) => {
    if (event.key === CART_KEY || event.key === null) {
      global.dispatchEvent(
        new CustomEvent("freshbowl:cart-changed", {
          detail: { items: getItems(), source: "storage" }
        })
      );
    }
  });

  global.addEventListener("pageshow", () => {
    global.dispatchEvent(
      new CustomEvent("freshbowl:cart-changed", {
        detail: { items: getItems(), source: "pageshow" }
      })
    );
  });

  global.FreshBowlCart = {
    CART_KEY,
    PENDING_WA_KEY,
    FREE_DELIVERY_MIN_ORDER,
    getDeliveryPolicyMessage,
    getItems,
    getTotalCount,
    addItem,
    setQty,
    changeQty,
    removeItem,
    clear,
    markPendingWhatsAppCheckout,
    getPendingWhatsAppCheckout,
    clearPendingWhatsAppCheckout,
    getDetailedItems,
    getSummary
  };
})(window);
