/**
 * Fresh Bowl™ — Shared UI Components & Interactions
 * Renders navigation chrome, branch selection modal, product cards, toasts, sticky cart bar, and floating WhatsApp button.
 */
(function (global) {
  "use strict";

  function escapeHtml(str) {
    if (str === null || str === undefined) return "";
    return String(str)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#39;");
  }

  function getActivePage() {
    const path = (global.location.pathname || "").split("/").pop() || "index.html";
    return path.toLowerCase();
  }

  function ensureToastContainer() {
    let container = document.getElementById("fbToastContainer");
    if (!container) {
      container = document.createElement("div");
      container.id = "fbToastContainer";
      container.className = "fb-toast-container";
      container.setAttribute("aria-live", "polite");
      document.body.appendChild(container);
    }
    return container;
  }

  function showToast(message, type = "success") {
    const container = ensureToastContainer();
    const toast = document.createElement("div");
    toast.className = `fb-toast fb-toast-${type}`;
    const icon = document.createElement("i");
    icon.className =
      type === "warning"
        ? "fa-solid fa-triangle-exclamation"
        : type === "error"
          ? "fa-solid fa-circle-exclamation"
          : "fa-solid fa-circle-check";
    const text = document.createElement("span");
    text.textContent = message;
    toast.appendChild(icon);
    toast.appendChild(text);
    container.appendChild(toast);

    requestAnimationFrame(() => toast.classList.add("show"));
    setTimeout(() => {
      toast.classList.remove("show");
      setTimeout(() => toast.remove(), 300);
    }, 3200);
  }

  function ensureBranchModal() {
    if (document.getElementById("branchModal")) return;
    const branches = global.FreshBowlBranches.getAll();
    const cardsHtml = branches
      .map(
        (b) => `
      <div class="col-md-6">
        <div class="fb-branch-option" data-branch-card="${escapeHtml(b.id)}">
          <div class="fb-branch-option-top">
            <img src="${escapeHtml(b.logo)}" alt="Fresh Bowl ${escapeHtml(b.name)} logo" class="fb-branch-logo-sm" loading="lazy" />
            <div>
              <span class="fb-branch-pill">Branch</span>
              <h4>${escapeHtml(b.shortLabel)}</h4>
              <p class="mb-1"><i class="fa-solid fa-phone me-1"></i> ${escapeHtml(b.phone)}</p>
            </div>
          </div>
          <p class="fb-branch-delivery"><i class="fa-solid fa-motorcycle me-1"></i> ${escapeHtml(b.deliveryText)}</p>
          <button type="button" class="btn btn-primary-custom w-100 js-select-branch" data-branch-id="${escapeHtml(b.id)}">
            Select ${escapeHtml(b.name)}
          </button>
        </div>
      </div>`
      )
      .join("");

    const modalEl = document.createElement("div");
    modalEl.className = "modal fade";
    modalEl.id = "branchModal";
    modalEl.tabIndex = -1;
    modalEl.setAttribute("aria-labelledby", "branchModalLabel");
    modalEl.setAttribute("aria-hidden", "true");
    modalEl.innerHTML = `
      <div class="modal-dialog modal-dialog-centered modal-lg">
        <div class="modal-content fb-modal-content">
          <div class="modal-header border-0 pb-0">
            <div>
              <span class="eyebrow mb-1">Fresh Bowl™ Delivery</span>
              <h3 class="modal-title" id="branchModalLabel">Select Delivery Location</h3>
            </div>
            <button type="button" class="btn-close shadow-none" data-bs-dismiss="modal" aria-label="Close"></button>
          </div>
          <div class="modal-body pt-2">
            <p class="text-muted mb-4">Choose your nearest Fresh Bowl branch for accurate menu pricing, availability, and free home delivery within 3 km (minimum purchase ₹100).</p>
            <div class="row g-3">${cardsHtml}</div>
          </div>
        </div>
      </div>`;
    document.body.appendChild(modalEl);
  }

  function openBranchModal() {
    ensureBranchModal();
    syncBranchModalState();
    const modalEl = document.getElementById("branchModal");
    if (global.bootstrap?.Modal) {
      global.bootstrap.Modal.getOrCreateInstance(modalEl).show();
    } else {
      modalEl.classList.add("show");
      modalEl.style.display = "block";
    }
  }

  function closeBranchModal() {
    const modalEl = document.getElementById("branchModal");
    if (!modalEl) return;
    if (global.bootstrap?.Modal) {
      global.bootstrap.Modal.getInstance(modalEl)?.hide();
    } else {
      modalEl.classList.remove("show");
      modalEl.style.display = "none";
    }
  }

  function syncBranchModalState() {
    const selectedId = global.FreshBowlBranches.getSelectedId();
    document.querySelectorAll("[data-branch-card]").forEach((card) => {
      const id = card.getAttribute("data-branch-card");
      const isSelected = id === selectedId;
      card.classList.toggle("active", isSelected);
      const btn = card.querySelector(".js-select-branch");
      if (btn) {
        const branch = global.FreshBowlBranches.getById(id);
        btn.innerHTML = isSelected
          ? `<i class="fa-solid fa-check me-2"></i>Selected: ${escapeHtml(branch.name)}`
          : `Select ${escapeHtml(branch.name)}`;
      }
    });
  }

  function syncBranchUI() {
    const branch = global.FreshBowlBranches.getSelected();
    document.querySelectorAll(".js-branch-label").forEach((el) => {
      el.textContent = branch ? branch.name : "Select Delivery Location";
    });
    document.querySelectorAll(".js-branch-chip-label").forEach((el) => {
      el.textContent = branch ? branch.name : "Select Area";
    });
    document.querySelectorAll(".js-branch-btn").forEach((btn) => {
      btn.classList.toggle("has-branch", Boolean(branch));
    });
    document.querySelectorAll("[data-branch-select-card]").forEach((card) => {
      const id = card.getAttribute("data-branch-select-card");
      const isSelected = Boolean(branch && branch.id === id);
      card.classList.toggle("active", isSelected);
      const actionBtn = card.querySelector(".js-branch-card-btn");
      if (actionBtn) {
        const b = global.FreshBowlBranches.getById(id);
        actionBtn.innerHTML = isSelected
          ? `<i class="fa-solid fa-check me-2"></i>Selected Branch`
          : `Select ${escapeHtml(b.name)}`;
      }
    });
    document.querySelectorAll("[data-branch-maps-id]").forEach((link) => {
      const b = global.FreshBowlBranches.getById(link.getAttribute("data-branch-maps-id"));
      if (b?.googleMapsUrl) {
        link.href = b.googleMapsUrl;
        link.setAttribute("target", "_blank");
        link.setAttribute("rel", "noopener noreferrer");
      }
    });
    document.querySelectorAll("[data-branch-instagram-id]").forEach((link) => {
      const b = global.FreshBowlBranches.getById(link.getAttribute("data-branch-instagram-id"));
      if (b?.instagramUrl) {
        link.href = b.instagramUrl;
        link.setAttribute("target", "_blank");
        link.setAttribute("rel", "noopener noreferrer");
      }
    });
    document.querySelectorAll("[data-branch-maps-link]").forEach((link) => {
      if (branch?.googleMapsUrl) {
        link.href = branch.googleMapsUrl;
        link.setAttribute("target", "_blank");
        link.setAttribute("rel", "noopener noreferrer");
        link.classList.remove("js-open-branch-modal");
      } else {
        link.href = "#";
        link.removeAttribute("target");
        link.removeAttribute("rel");
        link.classList.add("js-open-branch-modal");
      }
    });
    document.querySelectorAll("[data-branch-instagram-link]").forEach((link) => {
      if (branch?.instagramUrl) {
        link.href = branch.instagramUrl;
        link.setAttribute("target", "_blank");
        link.setAttribute("rel", "noopener noreferrer");
        link.classList.remove("js-open-branch-modal");
        const handleEl = link.querySelector(".js-branch-ig-handle");
        if (handleEl) handleEl.textContent = branch.instagramHandle;
      } else {
        link.href = "#";
        link.removeAttribute("target");
        link.removeAttribute("rel");
        link.classList.add("js-open-branch-modal");
        const handleEl = link.querySelector(".js-branch-ig-handle");
        if (handleEl) handleEl.textContent = "Instagram";
      }
    });
    syncBranchModalState();
    syncFloatingWhatsApp();
  }

  function syncCartUI() {
    const count = global.FreshBowlCart.getTotalCount();
    document.querySelectorAll(".cart-count-js").forEach((el) => {
      el.textContent = String(count);
      el.classList.toggle("has-items", count > 0);
    });
    syncStickyCartBar();
  }

  function ensureMobileBottomNav() {
    if (document.getElementById("fbMobileNav")) return;
    const page = getActivePage();
    const nav = document.createElement("nav");
    nav.id = "fbMobileNav";
    nav.className = "fb-mobile-bottom-nav d-lg-none";
    nav.setAttribute("aria-label", "Mobile quick navigation");
    nav.innerHTML = `
      <a href="index.html" class="fb-mobile-nav-item ${page === "index.html" || page === "" ? "active" : ""}">
        <i class="fa-solid fa-house"></i>
        <span>Home</span>
      </a>
      <a href="shop.html" class="fb-mobile-nav-item ${page === "shop.html" || page === "product-details.html" ? "active" : ""}">
        <i class="fa-solid fa-bowl-food"></i>
        <span>Menu</span>
      </a>
      <a href="cart.html" class="fb-mobile-nav-item ${page === "cart.html" || page === "checkout.html" ? "active" : ""}">
        <span class="fb-mobile-cart-icon">
          <i class="fa-solid fa-bag-shopping"></i>
          <span class="cart-count cart-count-js">0</span>
        </span>
        <span>Cart</span>
      </a>
      <a href="branches.html" class="fb-mobile-nav-item ${page === "branches.html" ? "active" : ""}">
        <i class="fa-solid fa-location-dot"></i>
        <span>Branches</span>
      </a>`;
    document.body.appendChild(nav);
  }

  function ensureFloatingWhatsApp() {
    if (getActivePage() === "checkout.html") {
      document.getElementById("fbFloatingWa")?.remove();
      return;
    }
    if (document.getElementById("fbFloatingWa")) return;
    const btn = document.createElement("button");
    btn.id = "fbFloatingWa";
    btn.type = "button";
    btn.className = "fb-floating-wa";
    btn.setAttribute("aria-label", "Order or chat on WhatsApp");
    btn.innerHTML = `<i class="fa-brands fa-whatsapp"></i><span class="fb-floating-wa-label">WhatsApp</span>`;
    btn.addEventListener("click", () => {
      const branch = global.FreshBowlBranches.getSelected();
      if (!branch) {
        openBranchModal();
        showToast("Please select SR Nagar or Pragathi Nagar first.", "warning");
        return;
      }
      global.open(branch.whatsappUrl, "_blank", "noopener,noreferrer");
    });
    document.body.appendChild(btn);
    syncFloatingWhatsAppAvoidance();
  }

  function syncFloatingWhatsAppAvoidance() {
    const btn = document.getElementById("fbFloatingWa");
    if (!btn) return;
    if (getActivePage() !== "subscription.html") {
      btn.classList.remove("is-clear-avoid");
      return;
    }

    const targets = [
      document.getElementById("subSummaryTotal"),
      document.getElementById("subSubmitBtn"),
      document.querySelector("#subscriptionBookingForm aside.checkout-card")
    ].filter(Boolean);

    if (!targets.length || typeof btn.getBoundingClientRect !== "function") {
      btn.classList.remove("is-clear-avoid");
      return;
    }

    const wasHidden = btn.classList.contains("is-clear-avoid");
    if (wasHidden) btn.classList.remove("is-clear-avoid");
    const waRect = btn.getBoundingClientRect();
    const pad = 12;

    const overlaps = targets.some((el) => {
      const r = el.getBoundingClientRect();
      if (!r || (r.width === 0 && r.height === 0)) return false;
      return !(
        waRect.right + pad < r.left ||
        waRect.left - pad > r.right ||
        waRect.bottom + pad < r.top ||
        waRect.top - pad > r.bottom
      );
    });

    btn.classList.toggle("is-clear-avoid", overlaps);
  }

  function syncFloatingWhatsApp() {
    const btn = document.getElementById("fbFloatingWa");
    if (!btn) return;
    const branch = global.FreshBowlBranches.getSelected();
    const label = btn.querySelector(".fb-floating-wa-label");
    if (label) {
      label.textContent = branch ? `WhatsApp (${branch.name})` : "Order on WhatsApp";
    }
    btn.title = branch
      ? `Chat with Fresh Bowl ${branch.name} on WhatsApp`
      : "Select a branch to message on WhatsApp";
  }

  function syncStickyCartBar() {
    const page = getActivePage();
    if (page === "cart.html" || page === "checkout.html") {
      document.getElementById("fbStickyCart")?.remove();
      document.body.classList.remove("has-sticky-cart");
      return;
    }

    const summary = global.FreshBowlCart.getSummary();
    let bar = document.getElementById("fbStickyCart");

    if (!summary.totalQty) {
      bar?.remove();
      document.body.classList.remove("has-sticky-cart");
      return;
    }

    if (!bar) {
      bar = document.createElement("div");
      bar.id = "fbStickyCart";
      bar.className = "fb-sticky-cart";
      document.body.appendChild(bar);
    }

    const rupees = global.FreshBowlProducts.formatRupees;
    const itemLabel = summary.totalQty === 1 ? "1 Item" : `${summary.totalQty} Items`;
    let priceLabel = "";

    if (summary.branchSelected) {
      priceLabel = rupees(summary.subtotal);
    } else if (summary.hasVariablePrices) {
      priceLabel =
        summary.minSubtotal === summary.maxSubtotal
          ? `Est. ${rupees(summary.minSubtotal)}`
          : `Est. ${rupees(summary.minSubtotal)} – ${rupees(summary.maxSubtotal)}`;
    } else {
      priceLabel = rupees(summary.minSubtotal);
    }

    const warningNote = summary.hasUnavailable
      ? `<span class="fb-sticky-warn"><i class="fa-solid fa-triangle-exclamation me-1"></i>Branch issue</span>`
      : "";

    bar.innerHTML = `
      <div class="fb-sticky-cart-inner">
        <div class="fb-sticky-cart-info">
          <strong>${escapeHtml(itemLabel)} | ${escapeHtml(priceLabel)}</strong>
          ${warningNote}
        </div>
        <a href="cart.html" class="btn btn-light-custom btn-sm fb-sticky-cart-btn">
          View Cart <i class="fa-solid fa-arrow-right ms-1"></i>
        </a>
      </div>`;
    document.body.classList.add("has-sticky-cart");
  }

  function getProductCartQty(productId) {
    const items = global.FreshBowlCart?.getItems() || [];
    const found = items.find((item) => item.id === productId);
    return found ? found.qty : 0;
  }

  function renderCardActionHtml(product, branchId) {
    const available = global.FreshBowlProducts.isAvailable(product, branchId);
    const id = escapeHtml(product.id);
    const name = escapeHtml(product.name);

    if (!available) {
      return `<button type="button" class="btn btn-primary-custom fb-add-btn" disabled>Not Listed</button>`;
    }

    const cartQty = getProductCartQty(product.id);
    if (cartQty > 0) {
      return `
        <div class="fb-card-qty-control" role="group" aria-label="Quantity controls for ${name}">
          <button type="button" class="js-card-qty-minus" data-product-id="${id}" aria-label="Decrease quantity of ${name}">−</button>
          <span class="fb-card-qty-value" aria-live="polite">${cartQty}</span>
          <button type="button" class="js-card-qty-plus" data-product-id="${id}" aria-label="Increase quantity of ${name}">+</button>
        </div>`;
    }

    return `
      <button
        type="button"
        class="btn btn-primary-custom fb-add-btn js-add-to-cart"
        data-product-id="${id}"
      >
        <i class="fa-solid fa-bag-shopping me-1"></i>Add to Cart
      </button>`;
  }

  function syncProductCards() {
    const branchId = global.FreshBowlBranches.getSelectedId();
    document.querySelectorAll(".fb-product-card[data-product-id]").forEach((card) => {
      const productId = card.getAttribute("data-product-id");
      const product = global.FreshBowlProducts.getById(productId);
      const slot = card.querySelector(".fb-card-actions");
      if (product && slot) {
        slot.innerHTML = renderCardActionHtml(product, branchId);
      }
    });
  }

  function renderNutritionStrip(product) {
    const nutrition = product?.nutrition;
    if (!nutrition) return "";
    const itemHtml = `<i class="fa-solid fa-dumbbell" aria-hidden="true"></i> ${escapeHtml(nutrition.protein)} <span class="fb-nutrition-dot" aria-hidden="true">•</span> <i class="fa-solid fa-fire-flame-curved" aria-hidden="true"></i> ${escapeHtml(nutrition.calories)}`;
    return `
      <div class="fb-nutrition-strip" aria-label="${escapeHtml(nutrition.serving)}: ${escapeHtml(nutrition.protein)}, ${escapeHtml(nutrition.calories)}">
        <div class="fb-nutrition-track">
          <span class="fb-nutrition-item">${itemHtml}</span>
          <span class="fb-nutrition-item fb-nutrition-dup" aria-hidden="true">${itemHtml}</span>
        </div>
      </div>`;
  }

  function getProductSrcset(src) {
    if (!src || !/^img\/products\/[^/]+\.webp$/i.test(src)) return "";
    const sm = src.replace(/^img\/products\//i, "img/products/sm/");
    const md = src.replace(/^img\/products\//i, "img/products/md/");
    const fullW = /high-protein-oats-bowl-2\.webp$/i.test(src) ? "877w" : "960w";
    return `${sm} 480w, ${md} 768w, ${src} ${fullW}`;
  }

  function renderProductCard(product, branchId) {
    const available = global.FreshBowlProducts.isAvailable(product, branchId);
    const priceDisplay = global.FreshBowlProducts.formatPriceDisplay(product, branchId);
    const shortIngredients = global.FreshBowlProducts.getShortIngredients(product);
    const branch = branchId ? global.FreshBowlBranches.getById(branchId) : null;
    const isSrOnly =
      !product.availability["pragathi-nagar"] && product.availability["sr-nagar"];

    let badgeHtml = "";
    if (!available && branch) {
      badgeHtml = `<span class="badge-soft badge-unavailable">Unavailable</span>`;
    } else if (isSrOnly) {
      badgeHtml = `<span class="badge-soft badge-sronly">SR Nagar Only</span>`;
    }

    const primaryRaw = product.images[0];
    const secondaryRaw = product.images[1] || product.images[0];
    const primaryImg = escapeHtml(primaryRaw);
    const secondaryImg = escapeHtml(secondaryRaw);
    const primarySrcset = getProductSrcset(primaryRaw);
    const secondarySrcset = getProductSrcset(secondaryRaw);
    const detailHref = `product-details.html?id=${encodeURIComponent(product.id)}`;
    const nutritionStripHtml = renderNutritionStrip(product);

    return `
      <article class="product-card fb-product-card ${available ? "" : "is-unavailable"}" data-product-id="${escapeHtml(product.id)}">
        <a href="${detailHref}" class="product-media fb-product-media d-block">
          ${badgeHtml}
          <img src="${primaryImg}" ${primarySrcset ? `srcset="${escapeHtml(primarySrcset)}" sizes="(max-width: 767px) 55vw, (max-width: 1023px) 38vw, 340px"` : ""} alt="${escapeHtml(product.name)}" class="fb-img-primary" loading="lazy" decoding="async" />
          ${secondaryRaw !== primaryRaw ? `<img data-hover-src="${secondaryImg}" ${secondarySrcset ? `data-hover-srcset="${escapeHtml(secondarySrcset)}" sizes="(max-width: 767px) 55vw, (max-width: 1023px) 38vw, 340px"` : ""} alt="${escapeHtml(product.name)} alternate view" class="fb-img-secondary" decoding="async" />` : ""}
        </a>
        <div class="product-info fb-product-info">
          <div class="fb-product-body">
            <span class="fb-product-cat">${escapeHtml(product.categoryLabel)}</span>
            <h3 class="fb-product-title">
              <a href="${detailHref}">${escapeHtml(product.name)}</a>
            </h3>${nutritionStripHtml}
            <p class="fb-product-ingredients">${escapeHtml(shortIngredients)}</p>
          </div>
          <div class="fb-product-footer">
            <div class="price ${available ? "" : "price-muted"}">${escapeHtml(priceDisplay)}</div>
            <div class="fb-card-actions">
              ${renderCardActionHtml(product, branchId)}
            </div>
            <a href="${detailHref}" class="fb-details-link">
              View Details <i class="fa-solid fa-arrow-right ms-1"></i>
            </a>
          </div>
        </div>
      </article>`;
  }

  function handleGlobalClicks() {
    document.addEventListener("click", (event) => {
      const openBranchTrigger = event.target.closest(".js-open-branch-modal");
      if (openBranchTrigger) {
        event.preventDefault();
        openBranchModal();
        return;
      }

      const selectBranchBtn = event.target.closest(".js-select-branch");
      if (selectBranchBtn) {
        const branchId = selectBranchBtn.getAttribute("data-branch-id");
        const branch = global.FreshBowlBranches.setSelected(branchId);
        if (branch) {
          closeBranchModal();
          showToast(`Delivery location set to ${branch.name}.`, "success");
        }
        return;
      }

      const cardMinus = event.target.closest(".js-card-qty-minus");
      if (cardMinus) {
        const productId = cardMinus.getAttribute("data-product-id");
        if (productId) {
          const currentQty = getProductCartQty(productId);
          if (currentQty > 1) {
            global.FreshBowlCart.changeQty(productId, -1);
          } else {
            global.FreshBowlCart.removeItem(productId);
            const product = global.FreshBowlProducts.getById(productId);
            if (product) showToast(`Removed ${product.name} from cart.`, "success");
          }
        }
        return;
      }

      const cardPlus = event.target.closest(".js-card-qty-plus");
      if (cardPlus) {
        const productId = cardPlus.getAttribute("data-product-id");
        if (productId) {
          const branchId = global.FreshBowlBranches.getSelectedId();
          const product = global.FreshBowlProducts.getById(productId);
          if (product && branchId && !global.FreshBowlProducts.isAvailable(product, branchId)) {
            const branch = global.FreshBowlBranches.getById(branchId);
            showToast(`${product.name} is currently not listed at our ${branch ? branch.name : "selected"} branch.`, "warning");
            return;
          }
          global.FreshBowlCart.changeQty(productId, 1);
        }
        return;
      }

      const addBtn = event.target.closest(".js-add-to-cart");
      if (addBtn) {
        const productId = addBtn.getAttribute("data-product-id");
        const isDetailBtn = addBtn.id === "detailAddToCart";
        const qtyInput = isDetailBtn ? document.getElementById("productQty") : null;
        const qty = Math.max(1, Math.min(99, parseInt(qtyInput?.value || "1", 10) || 1));

        const result = global.FreshBowlCart.addItem(productId, qty);
        if (!result.ok) {
          showToast(result.message, "warning");
          return;
        }

        showToast(`Added ${qty} × ${result.product.name} to cart.`, "success");

        if (isDetailBtn) {
          if (!addBtn.dataset.originalHtml) {
            addBtn.dataset.originalHtml = addBtn.innerHTML;
          }
          addBtn.innerHTML = '<i class="fa-solid fa-check me-1"></i>Added';
          addBtn.classList.add("is-added");
          document.getElementById("detailViewCartLink")?.classList.remove("d-none");

          setTimeout(() => {
            if (addBtn.dataset.originalHtml) {
              addBtn.innerHTML = addBtn.dataset.originalHtml;
              addBtn.classList.remove("is-added");
            }
          }, 1400);
        }
      }
    });
  }

  function initNetworkBanner() {
    let banner = null;
    const show = () => {
      if (!banner) {
        banner = document.createElement("div");
        banner.id = "fbNetworkBanner";
        banner.className = "fb-network-banner";
        banner.setAttribute("role", "status");
        banner.setAttribute("aria-live", "polite");
        banner.innerHTML =
          '<span>You appear to be offline. Reconnect to place orders on WhatsApp.</span>' +
          '<button type="button" class="fb-network-retry">Retry</button>';
        banner.querySelector(".fb-network-retry")?.addEventListener("click", () => {
          global.location.reload();
        });
        document.body.appendChild(banner);
      }
      banner.classList.add("show");
    };
    const hide = () => {
      banner?.classList.remove("show");
    };

    if (navigator.onLine === false) show();
    global.addEventListener("offline", show);
    global.addEventListener("online", () => {
      hide();
      document.querySelectorAll("img[data-fb-failed='1']").forEach((img) => {
        const orig = img.getAttribute("data-fb-orig-src");
        if (orig) {
          img.removeAttribute("data-fb-failed");
          img.src = orig;
        }
      });
    });
  }

  function initHoverImages() {
    if (
      !global.matchMedia ||
      !global.matchMedia("(hover: hover) and (pointer: fine)").matches
    ) {
      return;
    }
    document.addEventListener(
      "pointerenter",
      (event) => {
        if (event.pointerType && event.pointerType !== "mouse" && event.pointerType !== "pen") {
          return;
        }
        const card = event.target?.closest?.(".fb-product-card");
        if (!card) return;
        const sec = card.querySelector("img.fb-img-secondary");
        if (!sec) return;

        const markReady = () => {
          if (sec.complete && sec.naturalWidth > 0 && !sec.getAttribute("data-fb-failed")) {
            card.classList.add("has-hover-ready");
          }
        };

        const hoverSrc = sec.getAttribute("data-hover-src");
        if (hoverSrc) {
          const hoverSrcset = sec.getAttribute("data-hover-srcset");
          sec.removeAttribute("data-hover-src");
          sec.removeAttribute("data-hover-srcset");
          sec.addEventListener("load", markReady, { once: true });
          if (hoverSrcset) sec.setAttribute("srcset", hoverSrcset);
          sec.setAttribute("src", hoverSrc);
          markReady();
        } else {
          markReady();
        }
      },
      true
    );
  }

  let waConfirmOpen = false;
  let waLeftCurrentTab = false;
  let waArmedThisLoad = false;

  function ensureWhatsAppConfirmModal() {
    let modalEl = document.getElementById("fbWaConfirmModal");
    if (modalEl) return modalEl;

    modalEl = document.createElement("div");
    modalEl.className = "modal fade";
    modalEl.id = "fbWaConfirmModal";
    modalEl.tabIndex = -1;
    modalEl.setAttribute("aria-labelledby", "fbWaConfirmLabel");
    modalEl.setAttribute("aria-hidden", "true");
    modalEl.innerHTML = `
      <div class="modal-dialog modal-dialog-centered">
        <div class="modal-content fb-modal-content">
          <div class="modal-header border-0 pb-0">
            <h3 class="modal-title fs-5" id="fbWaConfirmLabel">Did you send your order on WhatsApp?</h3>
            <button type="button" class="btn-close shadow-none" data-bs-dismiss="modal" aria-label="Close"></button>
          </div>
          <div class="modal-body pt-2 pb-3">
            <p class="text-muted mb-3">Clear your cart if your order has been sent, or keep your items if you still need to finish ordering.</p>
            <div class="d-flex flex-wrap gap-2 justify-content-end">
              <button type="button" id="fbWaKeepCartBtn" class="btn btn-outline-custom">No, Keep Cart</button>
              <button type="button" id="fbWaClearCartBtn" class="btn btn-primary-custom">Yes, Clear Cart</button>
            </div>
          </div>
        </div>
      </div>`;
    document.body.appendChild(modalEl);

    const hideModal = () => {
      if (global.bootstrap?.Modal) {
        global.bootstrap.Modal.getInstance(modalEl)?.hide();
      } else {
        modalEl.classList.remove("show");
        modalEl.style.display = "none";
        modalEl.setAttribute("aria-hidden", "true");
      }
      waConfirmOpen = false;
    };

    modalEl.querySelector("#fbWaClearCartBtn")?.addEventListener("click", () => {
      global.FreshBowlCart.clear();
      hideModal();
      showToast("Your cart has been cleared. Thank you for your order!", "success");
    });

    modalEl.querySelector("#fbWaKeepCartBtn")?.addEventListener("click", () => {
      global.FreshBowlCart.clearPendingWhatsAppCheckout();
      hideModal();
    });

    modalEl.addEventListener("hidden.bs.modal", () => {
      if (waConfirmOpen) {
        global.FreshBowlCart.clearPendingWhatsAppCheckout();
        waConfirmOpen = false;
      }
    });

    modalEl.querySelector(".btn-close")?.addEventListener("click", () => {
      if (!global.bootstrap?.Modal) {
        global.FreshBowlCart.clearPendingWhatsAppCheckout();
        hideModal();
      }
    });

    return modalEl;
  }

  function closeWhatsAppConfirmModalSilently() {
    const modalEl = document.getElementById("fbWaConfirmModal");
    if (!modalEl || !waConfirmOpen) return;
    waConfirmOpen = false;
    if (global.bootstrap?.Modal) {
      global.bootstrap.Modal.getInstance(modalEl)?.hide();
    } else {
      modalEl.classList.remove("show");
      modalEl.style.display = "none";
      modalEl.setAttribute("aria-hidden", "true");
    }
  }

  function maybeShowWhatsAppConfirmModal(forceFromNavigation = false) {
    if (waConfirmOpen) return;
    if (!global.FreshBowlCart?.getPendingWhatsAppCheckout) return;
    const pending = global.FreshBowlCart.getPendingWhatsAppCheckout();
    if (!pending) return;

    if (!forceFromNavigation && !waLeftCurrentTab) {
      if (waArmedThisLoad && Date.now() - pending.ts < 800) return;
      if (Date.now() - pending.ts < 800) return;
    }

    const modalEl = ensureWhatsAppConfirmModal();
    waConfirmOpen = true;
    waLeftCurrentTab = false;
    if (global.bootstrap?.Modal) {
      global.bootstrap.Modal.getOrCreateInstance(modalEl).show();
    } else {
      modalEl.classList.add("show");
      modalEl.style.display = "block";
      modalEl.setAttribute("aria-hidden", "false");
    }
  }

  function armWhatsAppReturnCheck() {
    waArmedThisLoad = true;
    waLeftCurrentTab = false;
  }

  function initWhatsAppReturnWatcher() {
    if (!global.FreshBowlCart?.getPendingWhatsAppCheckout) return;

    const markLeft = () => {
      if (global.FreshBowlCart.getPendingWhatsAppCheckout()) {
        waLeftCurrentTab = true;
      }
    };

    document.addEventListener("visibilitychange", () => {
      if (document.hidden) {
        markLeft();
      } else if (waLeftCurrentTab) {
        maybeShowWhatsAppConfirmModal(false);
      }
    });

    global.addEventListener("blur", markLeft);
    global.addEventListener("pagehide", markLeft);

    global.addEventListener("focus", () => {
      if (waLeftCurrentTab) {
        maybeShowWhatsAppConfirmModal(false);
      }
    });

    global.addEventListener("pageshow", (event) => {
      if (event.persisted || waLeftCurrentTab) {
        maybeShowWhatsAppConfirmModal(false);
      }
    });

    // Cross-tab sync: if another tab resolved the prompt or cleared the cart, close modal here
    global.addEventListener("storage", (event) => {
      if (event.key === global.FreshBowlCart.PENDING_WA_KEY && !event.newValue) {
        closeWhatsAppConfirmModalSilently();
      }
      if (event.key === global.FreshBowlCart.CART_KEY && !global.FreshBowlCart.getTotalCount()) {
        closeWhatsAppConfirmModalSilently();
      }
    });

    // If user navigated to another Fresh Bowl page after initiating checkout
    const pending = global.FreshBowlCart.getPendingWhatsAppCheckout();
    if (pending && Date.now() - pending.ts >= 800) {
      maybeShowWhatsAppConfirmModal(true);
    }
  }

  function initSharedUI() {
    ensureBranchModal();
    ensureMobileBottomNav();
    ensureFloatingWhatsApp();
    initNetworkBanner();
    initHoverImages();
    initWhatsAppReturnWatcher();
    syncBranchUI();
    syncCartUI();
    handleGlobalClicks();

    global.addEventListener("freshbowl:branch-changed", () => {
      syncBranchUI();
      syncStickyCartBar();
      syncProductCards();
      syncFloatingWhatsAppAvoidance();
    });

    global.addEventListener("scroll", syncFloatingWhatsAppAvoidance, { passive: true });
    global.addEventListener("resize", syncFloatingWhatsAppAvoidance, { passive: true });

    global.addEventListener("freshbowl:cart-changed", () => {
      syncCartUI();
      syncProductCards();
    });
  }

  global.FreshBowlUI = {
    escapeHtml,
    showToast,
    openBranchModal,
    closeBranchModal,
    syncBranchUI,
    syncCartUI,
    getProductSrcset,
    renderNutritionStrip,
    renderProductCard,
    armWhatsAppReturnCheck,
    initSharedUI
  };
})(window);
