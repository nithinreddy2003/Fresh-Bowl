/**
 * Fresh Bowl™ — Page Initializers & Interactive Controllers
 * Handles Home, Menu (shop.html), Product Details, Cart, Contact, and global interactions.
 */
(function (global) {
  "use strict";

  const FALLBACK_IMG_SVG =
    "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 240 192'%3E%3Crect width='240' height='192' fill='%23F6F4E6'/%3E%3Ccircle cx='120' cy='86' r='34' fill='%23E3EFE2' stroke='%232E7D32' stroke-width='2'/%3E%3Cpath d='M96 90h48a24 24 0 0 1-48 0z' fill='%23075E20'/%3E%3Cpath d='M120 76c0-10 8-16 16-16-1 10-7 16-16 16z' fill='%238BC34A'/%3E%3Ctext x='120' y='146' text-anchor='middle' font-family='system-ui,sans-serif' font-size='13' font-weight='700' fill='%23075E20'%3EFresh Bowl%3C/text%3E%3C/svg%3E";

  function initImageFallbacks() {
    document.addEventListener(
      "error",
      (event) => {
        const img = event.target;
        if (!img || img.tagName !== "IMG") return;
        if (img.getAttribute("data-fb-fallback-done") === "1") return;
        const origSrc = img.getAttribute("data-fb-orig-src") || img.getAttribute("src");
        if (!origSrc || origSrc.startsWith("data:")) return;

        if (!img.getAttribute("data-fb-retried") && navigator.onLine !== false) {
          img.setAttribute("data-fb-retried", "1");
          img.setAttribute("data-fb-orig-src", origSrc);
          setTimeout(() => {
            if (!img.isConnected || img.naturalWidth > 0) return;
            img.src = origSrc;
          }, 1500);
          return;
        }

        img.setAttribute("data-fb-fallback-done", "1");
        img.setAttribute("data-fb-failed", "1");
        img.setAttribute("data-fb-orig-src", origSrc);
        img.removeAttribute("srcset");
        img.src = FALLBACK_IMG_SVG;
      },
      true
    );
  }

  function initPreloaderAndReveal() {
    const preloader = document.getElementById("preloader");
    if (preloader) {
      const hidePreloader = () => preloader.classList.add("loaded");
      requestAnimationFrame(hidePreloader);
      setTimeout(hidePreloader, 450);
    }

    const backTop = document.getElementById("backToTop");
    if (backTop) {
      const toggleBackTop = () =>
        backTop.classList.toggle("show", global.scrollY > 450);
      global.addEventListener("scroll", toggleBackTop, { passive: true });
      toggleBackTop();
      backTop.addEventListener("click", () =>
        global.scrollTo({ top: 0, behavior: "smooth" })
      );
    }

    const reveals = document.querySelectorAll(".reveal");
    if ("IntersectionObserver" in global && reveals.length) {
      const observer = new IntersectionObserver(
        (entries) => {
          entries.forEach((entry) => {
            if (entry.isIntersecting) {
              entry.target.classList.add("visible");
              observer.unobserve(entry.target);
            }
          });
        },
        { threshold: 0.05 }
      );
      reveals.forEach((el) => observer.observe(el));
      setTimeout(() => {
        reveals.forEach((el) => el.classList.add("visible"));
      }, 1000);
    } else {
      reveals.forEach((el) => el.classList.add("visible"));
    }
  }

  function initHomePage() {
    const grid = document.getElementById("homeMenuGrid");
    if (!grid) return;

    const render = () => {
      const branchId = global.FreshBowlBranches.getSelectedId();
      const products = global.FreshBowlProducts.getAll();
      grid.innerHTML = products
        .map((p) => global.FreshBowlUI.renderProductCard(p, branchId))
        .join("");
    };

    render();
    global.addEventListener("freshbowl:branch-changed", render);
  }

  function initMenuPage() {
    const grid = document.getElementById("menuProductGrid");
    if (!grid) return;

    const searchInput = document.getElementById("menuSearchInput");
    const sortBtn = document.getElementById("menuSortBtn");
    const sortSheet = document.getElementById("menuSortSheet");
    const sortBackdrop = document.getElementById("menuSortBackdrop");
    const sortCloseBtn = document.getElementById("menuSortCloseBtn");
    const sortOptions = document.querySelectorAll("[data-sort-option]");
    const categoryButtons = document.querySelectorAll("[data-category-filter]");
    const resultsCount = document.getElementById("menuResultsCount");
    const emptyState = document.getElementById("menuEmptyState");
    const clearBtn = document.getElementById("menuClearFiltersBtn");

    const params = new URLSearchParams(global.location.search);
    let activeCategory = params.get("category") || "all";
    const validCategories = new Set([
      ...global.FreshBowlProducts.getCategories().map((c) => c.id),
      "15-day-plans",
      "30-day-plans"
    ]);
    if (!validCategories.has(activeCategory)) activeCategory = "all";

    let searchTerm = "";
    let sortMode = "default";

    function syncCategoryButtons() {
      categoryButtons.forEach((btn) => {
        const cat = btn.getAttribute("data-category-filter");
        btn.classList.toggle("active", cat === activeCategory);
      });
    }

    function syncSortOptions() {
      sortOptions.forEach((opt) => {
        const val = opt.getAttribute("data-sort-option");
        const active = val === sortMode;
        opt.classList.toggle("active", active);
        opt.setAttribute("aria-checked", active ? "true" : "false");
      });
      if (sortBtn) {
        sortBtn.classList.toggle("is-sorted", sortMode !== "default");
      }
    }

    function closeSortMenu() {
      sortSheet?.classList.add("d-none");
      sortBackdrop?.classList.add("d-none");
      sortBtn?.setAttribute("aria-expanded", "false");
    }

    function openSortMenu() {
      sortSheet?.classList.remove("d-none");
      sortBackdrop?.classList.remove("d-none");
      sortBtn?.setAttribute("aria-expanded", "true");
    }

    function toggleSortMenu() {
      const isClosed = sortSheet?.classList.contains("d-none");
      if (isClosed) openSortMenu();
      else closeSortMenu();
    }

    function renderMenu() {
      const branchId = global.FreshBowlBranches.getSelectedId();
      const isSubscriptionCategory =
        activeCategory === "15-day-plans" || activeCategory === "30-day-plans";

      if (isSubscriptionCategory && global.FreshBowlSubscription) {
        const durationDays = activeCategory === "15-day-plans" ? 15 : 30;
        let subList = global.FreshBowlSubscription.getPlans();

        if (searchTerm.trim()) {
          const q = searchTerm.trim().toLowerCase();
          subList = subList.filter((plan) => {
            const hay = `${plan.name} ${plan.ingredients} ${durationDays} days subscription`.toLowerCase();
            return hay.includes(q);
          });
        }

        if (sortMode === "price-asc") {
          subList.sort(
            (a, b) => a.basePrices[durationDays] - b.basePrices[durationDays]
          );
        } else if (sortMode === "price-desc") {
          subList.sort(
            (a, b) => b.basePrices[durationDays] - a.basePrices[durationDays]
          );
        } else if (sortMode === "name-asc") {
          subList.sort((a, b) => a.name.localeCompare(b.name));
        }

        grid.className = "fb-sub-grid";
        if (resultsCount) {
          resultsCount.textContent =
            subList.length === 1 ? "1 plan" : `${subList.length} plans`;
        }

        if (!subList.length) {
          grid.innerHTML = "";
          emptyState?.classList.remove("d-none");
        } else {
          emptyState?.classList.add("d-none");
          grid.innerHTML = subList
            .map((plan) =>
              global.FreshBowlSubscription.renderCompactSubscriptionCard(
                plan,
                durationDays
              )
            )
            .join("");
        }
        return;
      }

      grid.className = "fb-product-grid";
      let list = global.FreshBowlProducts.getAll();

      if (activeCategory !== "all") {
        list = list.filter((p) => p.category === activeCategory);
      }

      if (searchTerm.trim()) {
        const q = searchTerm.trim().toLowerCase();
        list = list.filter((p) => {
          const hay = `${p.name} ${p.categoryLabel} ${p.ingredients.join(" ")}`.toLowerCase();
          return hay.includes(q);
        });
      }

      if (sortMode === "price-asc") {
        list.sort(
          (a, b) =>
            global.FreshBowlProducts.getMinPrice(a, branchId) -
            global.FreshBowlProducts.getMinPrice(b, branchId)
        );
      } else if (sortMode === "price-desc") {
        list.sort(
          (a, b) =>
            global.FreshBowlProducts.getMinPrice(b, branchId) -
            global.FreshBowlProducts.getMinPrice(a, branchId)
        );
      } else if (sortMode === "name-asc") {
        list.sort((a, b) => a.name.localeCompare(b.name));
      }

      if (resultsCount) {
        resultsCount.textContent =
          list.length === 1 ? "1 item" : `${list.length} items`;
      }

      if (!list.length) {
        grid.innerHTML = "";
        emptyState?.classList.remove("d-none");
      } else {
        emptyState?.classList.add("d-none");
        grid.innerHTML = list
          .map((p) => global.FreshBowlUI.renderProductCard(p, branchId))
          .join("");
      }
    }

    categoryButtons.forEach((btn) => {
      btn.addEventListener("click", () => {
        activeCategory = btn.getAttribute("data-category-filter") || "all";
        syncCategoryButtons();
        renderMenu();
      });
    });

    searchInput?.addEventListener("input", () => {
      searchTerm = searchInput.value;
      renderMenu();
    });

    sortBtn?.addEventListener("click", (event) => {
      event.stopPropagation();
      toggleSortMenu();
    });

    sortCloseBtn?.addEventListener("click", closeSortMenu);
    sortBackdrop?.addEventListener("click", closeSortMenu);

    sortOptions.forEach((opt) => {
      opt.addEventListener("click", () => {
        sortMode = opt.getAttribute("data-sort-option") || "default";
        syncSortOptions();
        closeSortMenu();
        renderMenu();
      });
    });

    document.addEventListener("click", (event) => {
      if (!event.target.closest(".fb-sort-wrap")) {
        closeSortMenu();
      }
    });

    document.addEventListener("keydown", (event) => {
      if (event.key === "Escape") {
        closeSortMenu();
      }
    });

    clearBtn?.addEventListener("click", () => {
      activeCategory = "all";
      searchTerm = "";
      sortMode = "default";
      if (searchInput) searchInput.value = "";
      syncCategoryButtons();
      syncSortOptions();
      renderMenu();
    });

    syncCategoryButtons();
    syncSortOptions();
    renderMenu();
    global.addEventListener("freshbowl:branch-changed", renderMenu);
  }

  function initProductDetailsPage() {
    const detailRoot = document.getElementById("productDetailRoot");
    if (!detailRoot) return;

    const notFoundWrap = document.getElementById("productNotFound");
    const params = new URLSearchParams(global.location.search);
    const productId = params.get("id");
    const product = global.FreshBowlProducts.getById(productId);

    if (!product) {
      detailRoot.classList.add("d-none");
      notFoundWrap?.classList.remove("d-none");
      document.title = "Item Not Found | Fresh Bowl™";
      return;
    }

    const escapeHtml = global.FreshBowlUI.escapeHtml;
    document.title = `${product.name} | Fresh Bowl™`;

    const breadcrumbName = document.getElementById("detailBreadcrumbName");
    const breadcrumbCat = document.getElementById("detailBreadcrumbCategory");
    const categoryEl = document.getElementById("detailCategory");
    const titleEl = document.getElementById("detailTitle");
    const descEl = document.getElementById("detailDescription");
    const mainImg = document.getElementById("mainProductImage");
    const thumbsWrap = document.getElementById("detailThumbs");
    const ingredientsWrap = document.getElementById("detailIngredients");
    const allergenWrap = document.getElementById("detailAllergens");
    const branchPricingWrap = document.getElementById("detailBranchPricing");
    const relatedGrid = document.getElementById("relatedProductsGrid");
    const qtyInput = document.getElementById("productQty");
    const qtyMinus = document.getElementById("detailQtyMinus");
    const qtyPlus = document.getElementById("detailQtyPlus");
    const addToCartBtn = document.getElementById("detailAddToCart");
    const buyNowBtn = document.getElementById("detailBuyNow");

    if (breadcrumbName) breadcrumbName.textContent = product.name;
    if (breadcrumbCat) {
      breadcrumbCat.textContent = product.categoryLabel;
      breadcrumbCat.href = `shop.html?category=${encodeURIComponent(product.category)}`;
    }
    if (categoryEl) categoryEl.textContent = product.categoryLabel;
    if (titleEl) titleEl.textContent = product.name;
    if (descEl) descEl.textContent = product.description;

    const proteinEl = document.getElementById("detailProtein");
    const caloriesEl = document.getElementById("detailCalories");
    const nutritionServingEl = document.getElementById("detailNutritionServing");
    const nutritionBoxEl = document.getElementById("detailNutritionBox");
    if (product.nutrition) {
      if (proteinEl) proteinEl.textContent = product.nutrition.protein;
      if (caloriesEl) caloriesEl.textContent = product.nutrition.calories;
      if (nutritionServingEl) {
        nutritionServingEl.textContent = `${product.nutrition.serving} (nutritional values are approximate)`;
      }
      nutritionBoxEl?.classList.remove("d-none");
    } else {
      nutritionBoxEl?.classList.add("d-none");
    }

    if (mainImg) {
      mainImg.src = product.images[0];
      mainImg.alt = product.name;
    }

    if (thumbsWrap) {
      thumbsWrap.innerHTML = product.images
        .map(
          (imgSrc, index) => `
          <button type="button" class="product-thumb ${index === 0 ? "active" : ""}" data-detail-image="${escapeHtml(imgSrc)}" aria-label="View ${escapeHtml(product.name)} image ${index + 1}">
            <img src="${escapeHtml(imgSrc)}" alt="${escapeHtml(product.name)} view ${index + 1}" />
          </button>`
        )
        .join("");

      thumbsWrap.addEventListener("click", (event) => {
        const thumb = event.target.closest("[data-detail-image]");
        if (!thumb || !mainImg) return;
        mainImg.src = thumb.getAttribute("data-detail-image");
        thumbsWrap
          .querySelectorAll(".product-thumb")
          .forEach((btn) => btn.classList.remove("active"));
        thumb.classList.add("active");
      });
    }

    if (ingredientsWrap) {
      ingredientsWrap.innerHTML = product.ingredients
        .map(
          (ing) =>
            `<li><i class="fa-solid fa-check text-success me-2"></i>${escapeHtml(ing)}</li>`
        )
        .join("");
    }

    if (allergenWrap) {
      if (product.allergens.length) {
        allergenWrap.textContent = `Contains: ${product.allergens.join(", ")}. Prepared in a kitchen that also handles milk, peanuts, tree nuts, wheat, and eggs.`;
      } else {
        allergenWrap.textContent =
          "Prepared in a kitchen that handles milk, peanuts, tree nuts, wheat, and eggs.";
      }
    }

    if (branchPricingWrap) {
      const branches = global.FreshBowlBranches.getAll();
      branchPricingWrap.innerHTML = branches
        .map((b) => {
          const available = global.FreshBowlProducts.isAvailable(product, b.id);
          const price = available
            ? global.FreshBowlProducts.formatRupees(
                global.FreshBowlProducts.getBranchPrice(product, b.id)
              ) + (product.unitLabel ? ` ${product.unitLabel}` : "")
            : "Not listed";
          return `<div><span>${escapeHtml(b.name)} Branch</span><strong>${escapeHtml(price)}</strong></div>`;
        })
        .join("");
    }

    if (addToCartBtn) {
      addToCartBtn.setAttribute("data-product-id", product.id);
    }

    qtyMinus?.addEventListener("click", () => {
      if (qtyInput) {
        qtyInput.value = String(Math.max(1, (parseInt(qtyInput.value, 10) || 1) - 1));
      }
    });
    qtyPlus?.addEventListener("click", () => {
      if (qtyInput) {
        qtyInput.value = String(Math.min(99, (parseInt(qtyInput.value, 10) || 1) + 1));
      }
    });
    qtyInput?.addEventListener("change", () => {
      const val = parseInt(qtyInput.value, 10);
      qtyInput.value = String(Number.isFinite(val) && val >= 1 ? Math.min(99, val) : 1);
    });

    buyNowBtn?.addEventListener("click", () => {
      const qty = Math.max(1, Math.min(99, parseInt(qtyInput?.value || "1", 10) || 1));
      const result = global.FreshBowlCart.addItem(product.id, qty);
      if (!result.ok) {
        global.FreshBowlUI.showToast(result.message, "warning");
        return;
      }
      global.location.href = "checkout.html";
    });

    function syncBranchDetailState() {
      const branchId = global.FreshBowlBranches.getSelectedId();
      const branch = branchId ? global.FreshBowlBranches.getById(branchId) : null;
      const available = global.FreshBowlProducts.isAvailable(product, branchId);
      const priceEl = document.getElementById("detailPrice");
      const availBadge = document.getElementById("detailAvailability");

      if (priceEl) {
        priceEl.textContent = global.FreshBowlProducts.formatPriceDisplay(
          product,
          branchId
        );
      }

      if (availBadge) {
        if (!branch) {
          availBadge.className = "fb-avail-pill";
          availBadge.innerHTML =
            product.availability["pragathi-nagar"]
              ? '<i class="fa-solid fa-store me-1"></i>Available at SR Nagar & Pragathi Nagar'
              : '<i class="fa-solid fa-circle-info me-1"></i>Available at SR Nagar branch only';
        } else if (available) {
          availBadge.className = "fb-avail-pill is-available";
          availBadge.innerHTML = `<i class="fa-solid fa-circle-check me-1"></i>Available at ${escapeHtml(branch.name)}`;
        } else {
          availBadge.className = "fb-avail-pill is-unavailable";
          availBadge.innerHTML = `<i class="fa-solid fa-triangle-exclamation me-1"></i>Currently not listed at ${escapeHtml(branch.name)} — select SR Nagar to order`;
        }
      }

      if (addToCartBtn) addToCartBtn.disabled = !available;
      if (buyNowBtn) buyNowBtn.disabled = !available;
      if (qtyInput) qtyInput.disabled = !available;
      if (qtyMinus) qtyMinus.disabled = !available;
      if (qtyPlus) qtyPlus.disabled = !available;

      if (relatedGrid) {
        const related = global.FreshBowlProducts.getRelated(product.id, 4);
        relatedGrid.innerHTML = related
          .map((p) => global.FreshBowlUI.renderProductCard(p, branchId))
          .join("");
      }

      const subBox = document.getElementById("detailSubscriptionBox");
      if (subBox && global.FreshBowlSubscription?.getPlanByProductId) {
        const linkedPlan = global.FreshBowlSubscription.getPlanByProductId(product.id);
        if (!linkedPlan) {
          subBox.classList.add("d-none");
          subBox.innerHTML = "";
        } else {
          const fmt = global.FreshBowlSubscription.formatRupees;
          const p30 = global.FreshBowlSubscription.getPlanPricing(linkedPlan.id, "0-3", 30);
          const p15 = global.FreshBowlSubscription.getPlanPricing(linkedPlan.id, "0-3", 15);
          const offer30Html =
            p30.offer.eligible && p30.offer.type === "price-discount" && typeof p30.originalBasePrice === "number"
              ? `${global.FreshBowlSubscription.renderOfferTagsHtml(p30.offer, escapeHtml)}
                 <div class="fb-detail-sub-price"><del class="fb-sub-old-price">${escapeHtml(fmt(p30.originalBasePrice))}</del> <strong>${escapeHtml(fmt(p30.basePrice))}</strong> <span class="small text-muted">/ 30 Days</span></div>`
              : `${p30.offer.eligible ? global.FreshBowlSubscription.renderOfferTagsHtml(p30.offer, escapeHtml) : ""}
                 <div class="fb-detail-sub-price"><strong>${escapeHtml(fmt(p30.basePrice))}</strong> <span class="small text-muted">/ 30 Days</span></div>`;

          subBox.classList.remove("d-none");
          subBox.innerHTML = `
            <span class="option-label mb-1">Also Available as Breakfast Subscription</span>
            <h3 class="h6 fw-bold mb-2">${escapeHtml(linkedPlan.name)} Plans</h3>
            ${offer30Html}
            <div class="small text-muted mb-3">15-Day Plan: <strong>${escapeHtml(fmt(p15.basePrice))}</strong> · 0–3 KM delivery included</div>
            <div class="d-flex flex-wrap gap-2">
              <a href="subscription.html?plan=${encodeURIComponent(linkedPlan.id)}&duration=30#subscriptionBookingSection" class="btn btn-primary-custom btn-sm">
                Subscribe 30 Days
              </a>
              <a href="subscription.html?plan=${encodeURIComponent(linkedPlan.id)}&duration=15#subscriptionBookingSection" class="btn btn-outline-custom btn-sm">
                Subscribe 15 Days
              </a>
            </div>`;
        }
      }
    }

    syncBranchDetailState();
    global.addEventListener("freshbowl:branch-changed", syncBranchDetailState);
  }

  function initCartPage() {
    const wrap = document.getElementById("cartTableWrap");
    if (!wrap) return;

    const escapeHtml = global.FreshBowlUI.escapeHtml;
    const rupees = global.FreshBowlProducts.formatRupees;

    function renderCart() {
      const summary = global.FreshBowlCart.getSummary();
      const clearBtn = document.getElementById("clearCartBtn");
      const branchTextEl = document.getElementById("cartSelectedBranch");
      const totalQtyEl = document.getElementById("cartTotalQty");
      const subtotalEl = document.getElementById("cartSubtotal");
      const deliveryEl = document.getElementById("cartDelivery");
      const totalEl = document.getElementById("cartTotal");
      const checkoutLink = document.getElementById("checkoutLink");
      const branchWarning = document.getElementById("cartAvailabilityAlert");
      const estimateHint = document.getElementById("cartEstimateNote");

      if (!summary.items.length) {
        wrap.innerHTML = `
          <div class="empty-cart">
            <i class="fa-solid fa-bowl-food"></i>
            <h3>Your cart is empty</h3>
            <p>Explore our fresh oats bowls, nutri sandwiches, Ragi Java, and boiled eggs.</p>
            <a href="shop.html" class="btn btn-primary-custom">Explore Our Menu</a>
          </div>`;
        clearBtn?.classList.add("d-none");
        branchWarning?.classList.add("d-none");
        estimateHint?.classList.add("d-none");
        document.getElementById("cartStickyCheckoutBar")?.classList.add("d-none");
        document.body.classList.remove("has-cart-sticky");
        if (branchTextEl) {
          branchTextEl.textContent = summary.branch
            ? summary.branch.name
            : "Not selected";
        }
        if (totalQtyEl) totalQtyEl.textContent = "0";
        if (subtotalEl) subtotalEl.textContent = rupees(0);
        if (deliveryEl) deliveryEl.textContent = "Free within 3 km on orders ₹100+";
        if (totalEl) totalEl.textContent = rupees(0);
        if (checkoutLink) {
          checkoutLink.classList.add("disabled");
          checkoutLink.setAttribute("aria-disabled", "true");
        }
        return;
      }

      clearBtn?.classList.remove("d-none");

      if (branchWarning) {
        if (summary.hasUnavailable && summary.branch) {
          const names = summary.unavailableItems.map((i) => i.product.name).join(", ");
          const firstId = summary.unavailableItems[0].id;
          branchWarning.classList.remove("d-none");
          branchWarning.innerHTML = `
            <div class="d-flex flex-column gap-2">
              <div>
                <strong><i class="fa-solid fa-triangle-exclamation me-2"></i>Item Unavailable at ${escapeHtml(summary.branch.name)}</strong>
                <p class="mb-0 mt-1">${escapeHtml(names)} is currently not listed at our ${escapeHtml(summary.branch.name)} branch. Please remove this item or select SR Nagar to continue.</p>
              </div>
              <div class="d-flex flex-wrap gap-2">
                <button type="button" class="btn btn-sm btn-outline-danger" data-remove-cart="${escapeHtml(firstId)}">Remove ${escapeHtml(names)}</button>
                <button type="button" class="btn btn-sm btn-primary-custom js-select-branch" data-branch-id="sr-nagar">Switch to SR Nagar</button>
              </div>
            </div>`;
        } else {
          branchWarning.classList.add("d-none");
          branchWarning.innerHTML = "";
        }
      }

      const mobileItemsHtml = summary.items
        .map((item) => {
          let unitPriceText = "";
          let subtotalText = "";
          if (summary.branchSelected) {
            if (!item.available) {
              unitPriceText = "Unavailable";
              subtotalText = "—";
            } else {
              unitPriceText = rupees(item.unitPrice);
              subtotalText = rupees(item.subtotal);
            }
          } else if (item.unitPrice !== null) {
            unitPriceText = rupees(item.unitPrice);
            subtotalText = rupees(item.subtotal);
          } else {
            unitPriceText = `${rupees(item.minPrice)}–${rupees(item.maxPrice)}`;
            subtotalText = `${rupees(item.minSubtotal)}–${rupees(item.maxSubtotal)}`;
          }

          const detailHref = `product-details.html?id=${encodeURIComponent(item.id)}`;
          return `
            <div class="fb-cart-mobile-item ${item.available ? "" : "is-unavailable"}">
              <a href="${detailHref}" class="fb-cart-thumb-link">
                <img src="${escapeHtml(item.product.images[0])}" alt="${escapeHtml(item.product.name)}" class="fb-cart-mobile-thumb" />
              </a>
              <div class="fb-cart-mobile-body">
                <div class="fb-cart-mobile-top">
                  <a href="${detailHref}" class="fb-cart-mobile-title">${escapeHtml(item.product.name)}</a>
                  <button class="fb-cart-mobile-remove" type="button" data-remove-cart="${escapeHtml(item.id)}" aria-label="Remove ${escapeHtml(item.product.name)}">
                    <i class="fa-solid fa-trash-can"></i>
                  </button>
                </div>
                <div class="fb-cart-mobile-bottom">
                  <span class="fb-cart-mobile-unit">${escapeHtml(unitPriceText)}</span>
                  <div class="fb-cart-qty-inline">
                    <button type="button" data-cart-minus="${escapeHtml(item.id)}" aria-label="Decrease quantity of ${escapeHtml(item.product.name)}">−</button>
                    <input type="text" inputmode="numeric" value="${item.qty}" data-cart-qty="${escapeHtml(item.id)}" aria-label="Quantity for ${escapeHtml(item.product.name)}" />
                    <button type="button" data-cart-plus="${escapeHtml(item.id)}" aria-label="Increase quantity of ${escapeHtml(item.product.name)}">+</button>
                  </div>
                  <strong class="fb-cart-mobile-subtotal">${escapeHtml(subtotalText)}</strong>
                </div>
              </div>
            </div>`;
        })
        .join("");

      const desktopTableRowsHtml = summary.items
        .map((item) => {
          let unitPriceText = "";
          let subtotalText = "";
          if (summary.branchSelected) {
            if (!item.available) {
              unitPriceText = `Not listed at ${summary.branch.name}`;
              subtotalText = "Unavailable";
            } else {
              unitPriceText = rupees(item.unitPrice);
              subtotalText = rupees(item.subtotal);
            }
          } else if (item.unitPrice !== null) {
            unitPriceText = rupees(item.unitPrice);
            subtotalText = rupees(item.subtotal);
          } else {
            unitPriceText = `${rupees(item.minPrice)} – ${rupees(item.maxPrice)}`;
            subtotalText = `${rupees(item.minSubtotal)} – ${rupees(item.maxSubtotal)} (est.)`;
          }

          return `
            <tr class="${item.available ? "" : "table-warning"}">
              <td>
                <div class="cart-product">
                  <img src="${escapeHtml(item.product.images[0])}" alt="${escapeHtml(item.product.name)}" />
                  <div>
                    <small>${escapeHtml(item.product.categoryLabel)}</small>
                    <strong><a href="product-details.html?id=${encodeURIComponent(item.id)}">${escapeHtml(item.product.name)}</a></strong>
                    ${!item.available ? `<span class="text-danger small d-block">Unavailable at ${escapeHtml(summary.branch.name)}</span>` : ""}
                  </div>
                </div>
              </td>
              <td>${escapeHtml(unitPriceText)}</td>
              <td>
                <div class="qty-control qty-control-sm">
                  <button type="button" data-cart-minus="${escapeHtml(item.id)}" aria-label="Decrease quantity">−</button>
                  <input type="text" inputmode="numeric" value="${item.qty}" data-cart-qty="${escapeHtml(item.id)}" aria-label="Quantity for ${escapeHtml(item.product.name)}" />
                  <button type="button" data-cart-plus="${escapeHtml(item.id)}" aria-label="Increase quantity">+</button>
                </div>
              </td>
              <td><strong>${escapeHtml(subtotalText)}</strong></td>
              <td>
                <button class="remove-item" type="button" data-remove-cart="${escapeHtml(item.id)}" aria-label="Remove ${escapeHtml(item.product.name)}">
                  <i class="fa-solid fa-trash-can"></i>
                </button>
              </td>
            </tr>`;
        })
        .join("");

      wrap.innerHTML = `
        <div class="fb-cart-mobile-list d-md-none">${mobileItemsHtml}</div>
        <div class="table-responsive d-none d-md-block">
          <table class="table cart-table">
            <thead>
              <tr>
                <th>Item</th>
                <th>Unit Price</th>
                <th>Quantity</th>
                <th>Subtotal</th>
                <th></th>
              </tr>
            </thead>
            <tbody>${desktopTableRowsHtml}</tbody>
          </table>
        </div>`;

      const stickyBar = document.getElementById("cartStickyCheckoutBar");
      const stickyTotal = document.getElementById("cartStickyTotal");
      const stickyMeta = document.getElementById("cartStickyMeta");
      const stickyBtn = document.getElementById("cartStickyCheckoutBtn");

      if (branchTextEl) {
        branchTextEl.textContent = summary.branch
          ? summary.branch.name
          : "Select Delivery Location";
      }
      if (totalQtyEl) totalQtyEl.textContent = String(summary.totalQty);

      const deliveryPendingNote = document.getElementById("cartDeliveryPendingNote");
      let stickyTotalText = "";
      if (summary.branchSelected) {
        stickyTotalText = rupees(summary.subtotal);
        if (subtotalEl) subtotalEl.textContent = stickyTotalText;
        if (deliveryEl) {
          deliveryEl.textContent = summary.deliveryNote;
        }
        if (totalEl) totalEl.textContent = stickyTotalText;
        if (deliveryPendingNote) {
          const isFree = summary.subtotal >= 100;
          deliveryPendingNote.classList.toggle("d-none", isFree);
        }
        estimateHint?.classList.add("d-none");
      } else {
        const displayRange =
          summary.minSubtotal === summary.maxSubtotal
            ? rupees(summary.minSubtotal)
            : `${rupees(summary.minSubtotal)} – ${rupees(summary.maxSubtotal)} (est.)`;
        stickyTotalText = displayRange;
        if (subtotalEl) subtotalEl.textContent = displayRange;
        if (deliveryEl) deliveryEl.textContent = summary.deliveryNote;
        if (totalEl) totalEl.textContent = displayRange;
        deliveryPendingNote?.classList.remove("d-none");
        if (estimateHint) {
          estimateHint.classList.toggle("d-none", !summary.hasVariablePrices);
        }
      }

      if (stickyBar) {
        stickyBar.classList.remove("d-none");
        document.body.classList.add("has-cart-sticky");
        if (stickyTotal) stickyTotal.textContent = stickyTotalText;
        if (stickyMeta) {
          stickyMeta.textContent = summary.totalQty === 1 ? "1 Item" : `${summary.totalQty} Items`;
        }
        if (stickyBtn) {
          stickyBtn.classList.toggle("disabled", summary.hasUnavailable);
        }
      }

      if (checkoutLink) {
        const blocked = summary.hasUnavailable;
        checkoutLink.classList.toggle("disabled", blocked);
        checkoutLink.setAttribute("aria-disabled", blocked ? "true" : "false");
      }
    }

    document.addEventListener("click", (event) => {
      const minus = event.target.closest("[data-cart-minus]");
      const plus = event.target.closest("[data-cart-plus]");
      const remove = event.target.closest("[data-remove-cart]");
      if (minus) {
        global.FreshBowlCart.changeQty(minus.getAttribute("data-cart-minus"), -1);
      } else if (plus) {
        global.FreshBowlCart.changeQty(plus.getAttribute("data-cart-plus"), 1);
      } else if (remove) {
        global.FreshBowlCart.removeItem(remove.getAttribute("data-remove-cart"));
        global.FreshBowlUI.showToast("Item removed from cart.", "success");
      }
    });

    document.addEventListener("change", (event) => {
      const input = event.target.closest("[data-cart-qty]");
      if (!input) return;
      const id = input.getAttribute("data-cart-qty");
      const val = parseInt(input.value, 10);
      global.FreshBowlCart.setQty(id, Number.isFinite(val) ? val : 1);
    });

    document.getElementById("clearCartBtn")?.addEventListener("click", () => {
      global.FreshBowlCart.clear();
      global.FreshBowlUI.showToast("Shopping cart cleared.", "success");
    });

    renderCart();
    global.addEventListener("freshbowl:cart-changed", renderCart);
    global.addEventListener("freshbowl:branch-changed", renderCart);
  }

  function initContactPage() {
    const form = document.getElementById("contactWhatsAppForm");
    if (!form) return;

    const branchSelect = document.getElementById("contactBranch");
    const nameInput = document.getElementById("contactName");
    const mobileInput = document.getElementById("contactMobile");
    const msgInput = document.getElementById("contactMessage");

    const prefillBranch = () => {
      const selected = global.FreshBowlBranches.getSelectedId();
      if (selected && branchSelect && !branchSelect.value) {
        branchSelect.value = selected;
      }
    };
    prefillBranch();

    form.addEventListener("submit", (event) => {
      event.preventDefault();
      let valid = true;

      [branchSelect, nameInput, msgInput].forEach((el) =>
        el?.classList.remove("is-invalid")
      );

      if (!branchSelect?.value || !global.FreshBowlBranches.getById(branchSelect.value)) {
        branchSelect?.classList.add("is-invalid");
        valid = false;
      }
      if (!nameInput?.value.trim()) {
        nameInput?.classList.add("is-invalid");
        valid = false;
      }
      if (!msgInput?.value.trim()) {
        msgInput?.classList.add("is-invalid");
        valid = false;
      }

      if (!valid) return;

      const url = global.FreshBowlWhatsApp.getEnquiryWhatsAppUrl({
        branchId: branchSelect.value,
        name: nameInput.value,
        mobile: mobileInput?.value || "",
        message: msgInput.value
      });

      if (!url) return;

      const notice = document.getElementById("contactSuccessNotice");
      const link = document.getElementById("contactWhatsAppLink");
      if (link) link.href = url;
      notice?.classList.remove("d-none");

      const popup = global.open(url, "_blank", "noopener,noreferrer");
      if (!popup) {
        global.location.href = url;
      }
    });
  }

  document.addEventListener("DOMContentLoaded", () => {
    initImageFallbacks();
    initPreloaderAndReveal();
    global.FreshBowlUI?.initSharedUI();
    initHomePage();
    initMenuPage();
    initProductDetailsPage();
    initCartPage();
    global.FreshBowlCheckout?.initCheckoutPage();
    initContactPage();
  });
})(window);
