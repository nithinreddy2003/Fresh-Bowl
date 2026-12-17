/**
 * Fresh Bowl™ — Monthly Breakfast Subscription Module
 * Centralized subscription plans, distance-based pricing (already inclusive of monthly delivery),
 * booking validation, and SR Nagar WhatsApp routing. Completely separate from regular shopping cart.
 */
(function (global) {
  "use strict";

  const SUBSCRIPTION_BRANCH = {
    id: "sr-nagar",
    name: "SR Nagar",
    availabilityText: "Currently Available at SR Nagar",
    stallLocation: "SR Nagar Metro",
    contactName: "Rajashekhar",
    phone: "9392438030",
    internationalPhone: "+919392438030",
    whatsapp: "919392438030",
    whatsappUrl: "https://wa.me/919392438030",
    durationDays: 30,
    dailyQuantityText: "1 Item Per Day"
  };

  const DISTANCE_TIERS = [
    {
      id: "0-3",
      label: "0–3 KM",
      shortLabel: "0–3 KM",
      deliveryCharge: 0,
      deliveryLabel: "Free",
      contactOnly: false
    },
    {
      id: "3-4",
      label: "Above 3–4 KM",
      shortLabel: "3–4 KM",
      deliveryCharge: 549,
      deliveryLabel: "₹549",
      contactOnly: false
    },
    {
      id: "4-5",
      label: "Above 4–5 KM",
      shortLabel: "4–5 KM",
      deliveryCharge: 699,
      deliveryLabel: "₹699",
      contactOnly: false
    },
    {
      id: "5-6",
      label: "Above 5–6 KM",
      shortLabel: "5–6 KM",
      deliveryCharge: 849,
      deliveryLabel: "₹849",
      contactOnly: false
    },
    {
      id: "above-6",
      label: "Above 6 KM",
      shortLabel: "Above 6 KM",
      deliveryCharge: null,
      deliveryLabel: "Confirm on WhatsApp",
      contactOnly: true
    }
  ];

  const SUBSCRIPTION_PLANS = [
    {
      id: "large-oats-bowl",
      name: "Large Oats Bowl",
      image: "img/products/oats-bowl-1.webp",
      description:
        "Oats, Milk, Chia Seeds, Banana, Pomegranate, Nuts & Dry Fruits, Honey",
      basePrice: 2800,
      unitText: "1 Bowl Per Day",
      pricesByDistance: {
        "0-3": 2800,
        "3-4": 3349,
        "4-5": 3499,
        "5-6": 3649
      }
    },
    {
      id: "chocolate-oats-bowl",
      name: "Chocolate Oats Bowl",
      image: "img/products/chocolate-oats-bowl-1.webp",
      description:
        "Chocolate Oats, Milk, Chia Seeds, Banana, Pomegranate, Nuts & Dry Fruits, Honey",
      basePrice: 3600,
      unitText: "1 Bowl Per Day",
      pricesByDistance: {
        "0-3": 3600,
        "3-4": 4149,
        "4-5": 4299,
        "5-6": 4449
      }
    },
    {
      id: "high-protein-oats-bowl",
      name: "High Protein Oats Bowl",
      image: "img/products/high-protein-oats-bowl-1.webp",
      description:
        "Oats, Milk, Banana, Apple, Peanut Butter, Chia Seeds, Nuts & Dry Fruits, Honey",
      basePrice: 4000,
      unitText: "1 Bowl Per Day",
      pricesByDistance: {
        "0-3": 4000,
        "3-4": 4549,
        "4-5": 4699,
        "5-6": 4849
      }
    },
    {
      id: "pb-sandwich",
      name: "PB Sandwich",
      image: "img/products/nutri-sandwich-1.webp",
      description:
        "2 Brown Bread Slices, Peanut Butter, Banana, Apple, Nuts & Dry Fruits, Honey",
      basePrice: 1900,
      unitText: "1 Sandwich Per Day",
      pricesByDistance: {
        "0-3": 1900,
        "3-4": 2449,
        "4-5": 2599,
        "5-6": 2749
      }
    }
  ];

  function getPlans() {
    return SUBSCRIPTION_PLANS.slice();
  }

  function getPlanById(id) {
    return SUBSCRIPTION_PLANS.find((p) => p.id === id) || null;
  }

  function getDistanceTierById(id) {
    return DISTANCE_TIERS.find((t) => t.id === id) || null;
  }

  function formatRupees(amount) {
    return `₹${Number(amount).toLocaleString("en-IN")}`;
  }

  function getPlanPricing(planId, distanceId) {
    const plan = getPlanById(planId);
    const tier = getDistanceTierById(distanceId);
    if (!plan || !tier || tier.contactOnly) return null;
    const totalPrice = plan.pricesByDistance[tier.id];
    if (typeof totalPrice !== "number") return null;
    return {
      plan,
      tier,
      basePrice: plan.basePrice,
      deliveryCharge: tier.deliveryCharge,
      totalPrice
    };
  }

  function validateMobile(raw) {
    if (global.FreshBowlCheckout?.validateIndianMobile) {
      return global.FreshBowlCheckout.validateIndianMobile(raw);
    }
    const cleaned = String(raw || "").replace(/[\s\-()]/g, "");
    let digits = cleaned;
    if (digits.startsWith("+91")) digits = digits.slice(3);
    else if (digits.startsWith("91") && digits.length === 12) digits = digits.slice(2);
    else if (digits.startsWith("0") && digits.length === 11) digits = digits.slice(1);
    return /^[6-9]\d{9}$/.test(digits)
      ? { valid: true, formatted: `+91 ${digits}` }
      : { valid: false, formatted: "" };
  }

  function buildSubscriptionWhatsAppMessage({
    planId,
    distanceId,
    name,
    mobile,
    address,
    startDate,
    instructions
  }) {
    const pricing = getPlanPricing(planId, distanceId);
    if (!pricing) return null;

    const { plan, tier, basePrice, deliveryCharge, totalPrice } = pricing;
    const deliveryLine =
      deliveryCharge === 0 ? "Free" : formatRupees(deliveryCharge);

    const lines = [
      "Hello Fresh Bowl!",
      "",
      "I would like to book a monthly breakfast subscription.",
      "",
      `Customer Name: ${String(name).trim()}`,
      `Mobile Number: ${String(mobile).trim()}`,
      `Branch: ${SUBSCRIPTION_BRANCH.name}`,
      `Selected Plan: ${plan.name}`,
      `Duration: ${SUBSCRIPTION_BRANCH.durationDays} Days`,
      `Quantity: ${plan.unitText}`,
      `Preferred Start Date: ${String(startDate).trim()}`,
      `Delivery Distance: ${tier.shortLabel}`,
      "",
      `Base Subscription: ${formatRupees(basePrice)}`,
      `Monthly Delivery Charge: ${deliveryLine}`,
      `Total Subscription Price: ${formatRupees(totalPrice)}`,
      "",
      `Delivery Address: ${String(address).trim()}`
    ];

    const cleanNotes = String(instructions || "").trim();
    if (cleanNotes) {
      lines.push(`Additional Instructions: ${cleanNotes}`);
    }

    lines.push(
      "",
      "Please confirm my subscription and delivery details.",
      "",
      "Thank you!"
    );

    return lines.join("\n");
  }

  function getSubscriptionWhatsAppUrl(payload) {
    const message = buildSubscriptionWhatsAppMessage(payload);
    if (!message) return null;
    return {
      branch: SUBSCRIPTION_BRANCH,
      message,
      url: `https://wa.me/${SUBSCRIPTION_BRANCH.whatsapp}?text=${encodeURIComponent(message)}`
    };
  }

  function initSubscriptionPage() {
    const grid = document.getElementById("subscriptionPlansGrid");
    if (!grid) return;

    const escapeHtml = global.FreshBowlUI.escapeHtml;
    const distanceButtons = document.querySelectorAll("[data-sub-distance]");
    const above6Notice = document.getElementById("subAbove6Notice");
    const planSelect = document.getElementById("subPlanSelect");
    const distanceSelect = document.getElementById("subDistanceSelect");
    const startDateInput = document.getElementById("subStartDate");
    const form = document.getElementById("subscriptionBookingForm");
    const submitBtn = document.getElementById("subSubmitBtn");
    const bookingSection = document.getElementById("subscriptionBookingSection");

    let activeDistanceId = "0-3";
    let selectedPlanId = SUBSCRIPTION_PLANS[0].id;

    if (startDateInput) {
      const today = new Date();
      const yyyy = today.getFullYear();
      const mm = String(today.getMonth() + 1).padStart(2, "0");
      const dd = String(today.getDate()).padStart(2, "0");
      const isoToday = `${yyyy}-${mm}-${dd}`;
      startDateInput.min = isoToday;
      if (!startDateInput.value) startDateInput.value = isoToday;
    }

    function renderPlanCards() {
      const tier = getDistanceTierById(activeDistanceId);
      const isAbove6 = Boolean(tier && tier.contactOnly);

      if (above6Notice) {
        above6Notice.classList.toggle("d-none", !isAbove6);
      }

      grid.innerHTML = SUBSCRIPTION_PLANS.map((plan) => {
        const displayTier = isAbove6 ? getDistanceTierById("0-3") : tier;
        const pricing = getPlanPricing(plan.id, displayTier.id);
        const totalLabel = isAbove6
          ? "Confirm on WhatsApp"
          : formatRupees(pricing.totalPrice);
        const deliveryBreakdown = isAbove6
          ? "Above 6 KM — confirm availability"
          : pricing.deliveryCharge === 0
            ? `Base ${formatRupees(plan.basePrice)} • Delivery Free`
            : `Base ${formatRupees(plan.basePrice)} + ${formatRupees(pricing.deliveryCharge)} delivery`;

        return `
          <article class="fb-sub-card ${selectedPlanId === plan.id ? "is-selected" : ""}">
            <div class="fb-sub-media">
              <span class="badge-soft">30 Days</span>
              <img src="${escapeHtml(plan.image)}" alt="${escapeHtml(plan.name)}" loading="lazy" />
            </div>
            <div class="fb-sub-info">
              <div class="fb-sub-body">
                <span class="fb-product-cat">${escapeHtml(plan.unitText)}</span>
                <h3 class="fb-sub-title">${escapeHtml(plan.name)}</h3>
                <p class="fb-sub-desc">${escapeHtml(plan.description)}</p>
              </div>
              <div class="fb-sub-footer">
                <div class="fb-sub-tier-tag">
                  <i class="fa-solid fa-route me-1"></i>${escapeHtml(tier.label)}
                </div>
                <div class="fb-sub-price">${escapeHtml(totalLabel)}</div>
                <div class="fb-sub-breakdown">${escapeHtml(deliveryBreakdown)}</div>
                ${
                  isAbove6
                    ? `<a href="${escapeHtml(SUBSCRIPTION_BRANCH.whatsappUrl)}?text=${encodeURIComponent(`Hello Fresh Bowl! I would like to check monthly subscription delivery availability for ${plan.name} above 6 KM from SR Nagar.`)}" target="_blank" rel="noopener noreferrer" class="btn btn-whatsapp fb-sub-btn">
                        <i class="fa-brands fa-whatsapp me-1"></i>Check on WhatsApp
                      </a>`
                    : `<button type="button" class="btn btn-primary-custom fb-sub-btn js-choose-sub-plan" data-plan-id="${escapeHtml(plan.id)}">
                        Subscribe Now
                      </button>`
                }
              </div>
            </div>
          </article>`;
      }).join("");
    }

    function syncDistanceButtons() {
      distanceButtons.forEach((btn) => {
        const id = btn.getAttribute("data-sub-distance");
        const active = id === activeDistanceId;
        btn.classList.toggle("active", active);
        btn.setAttribute("aria-pressed", active ? "true" : "false");
      });
      if (distanceSelect && activeDistanceId !== "above-6") {
        distanceSelect.value = activeDistanceId;
      }
    }

    function syncBookingSummary() {
      const formDistanceId = distanceSelect ? distanceSelect.value : activeDistanceId;
      const pricing = getPlanPricing(selectedPlanId, formDistanceId);
      const summaryBase = document.getElementById("subSummaryBase");
      const summaryDelivery = document.getElementById("subSummaryDelivery");
      const summaryTotal = document.getElementById("subSummaryTotal");
      const summaryPlan = document.getElementById("subSummaryPlan");
      const summaryQty = document.getElementById("subSummaryQty");
      const above6FormAlert = document.getElementById("subFormAbove6Alert");

      if (!pricing) {
        if (above6FormAlert) above6FormAlert.classList.remove("d-none");
        if (submitBtn) submitBtn.disabled = true;
        if (summaryBase) summaryBase.textContent = "—";
        if (summaryDelivery) summaryDelivery.textContent = "Check on WhatsApp";
        if (summaryTotal) summaryTotal.textContent = "Check on WhatsApp";
        return;
      }

      if (above6FormAlert) above6FormAlert.classList.add("d-none");
      if (submitBtn) submitBtn.disabled = false;

      if (summaryPlan) summaryPlan.textContent = pricing.plan.name;
      if (summaryQty) summaryQty.textContent = pricing.plan.unitText;
      if (summaryBase) summaryBase.textContent = formatRupees(pricing.basePrice);
      if (summaryDelivery) {
        summaryDelivery.textContent =
          pricing.deliveryCharge === 0
            ? "Free (0–3 KM)"
            : `${formatRupees(pricing.deliveryCharge)} (${pricing.tier.shortLabel})`;
      }
      if (summaryTotal) summaryTotal.textContent = formatRupees(pricing.totalPrice);
    }

    distanceButtons.forEach((btn) => {
      btn.addEventListener("click", () => {
        activeDistanceId = btn.getAttribute("data-sub-distance") || "0-3";
        syncDistanceButtons();
        renderPlanCards();
        if (activeDistanceId !== "above-6") {
          syncBookingSummary();
        } else if (distanceSelect) {
          distanceSelect.value = "above-6";
          syncBookingSummary();
        }
      });
    });

    grid.addEventListener("click", (event) => {
      const btn = event.target.closest(".js-choose-sub-plan");
      if (!btn) return;
      selectedPlanId = btn.getAttribute("data-plan-id") || selectedPlanId;
      if (planSelect) planSelect.value = selectedPlanId;
      renderPlanCards();
      syncBookingSummary();
      bookingSection?.scrollIntoView({ behavior: "smooth", block: "start" });
      document.getElementById("subCustName")?.focus();
    });

    planSelect?.addEventListener("change", () => {
      selectedPlanId = planSelect.value;
      renderPlanCards();
      syncBookingSummary();
    });

    distanceSelect?.addEventListener("change", () => {
      activeDistanceId = distanceSelect.value;
      syncDistanceButtons();
      renderPlanCards();
      syncBookingSummary();
    });

    if (form) {
      const fields = {
        name: document.getElementById("subCustName"),
        mobile: document.getElementById("subCustMobile"),
        address: document.getElementById("subCustAddress"),
        startDate: startDateInput,
        instructions: document.getElementById("subInstructions")
      };

      Object.values(fields).forEach((el) => {
        el?.addEventListener("input", () => el.classList.remove("is-invalid"));
      });

      form.addEventListener("submit", (event) => {
        event.preventDefault();
        let valid = true;

        const nameVal = (fields.name?.value || "").trim();
        if (nameVal.length < 2) {
          fields.name?.classList.add("is-invalid");
          valid = false;
        }

        const mobileCheck = validateMobile(fields.mobile?.value || "");
        if (!mobileCheck.valid) {
          fields.mobile?.classList.add("is-invalid");
          valid = false;
        }

        const addressVal = (fields.address?.value || "").trim();
        if (addressVal.length < 6) {
          fields.address?.classList.add("is-invalid");
          valid = false;
        }

        const startDateVal = (fields.startDate?.value || "").trim();
        if (!startDateVal) {
          fields.startDate?.classList.add("is-invalid");
          valid = false;
        }

        const formDistanceId = distanceSelect ? distanceSelect.value : activeDistanceId;
        if (formDistanceId === "above-6") {
          global.FreshBowlUI.showToast(
            "Please contact SR Nagar on WhatsApp for delivery above 6 KM.",
            "warning"
          );
          return;
        }

        if (!valid) {
          form.querySelector(".is-invalid")?.focus();
          global.FreshBowlUI.showToast(
            "Please complete all required subscription booking details.",
            "warning"
          );
          return;
        }

        const result = getSubscriptionWhatsAppUrl({
          planId: selectedPlanId,
          distanceId: formDistanceId,
          name: nameVal,
          mobile: mobileCheck.formatted,
          address: addressVal,
          startDate: startDateVal,
          instructions: fields.instructions?.value || ""
        });

        if (!result) return;

        const notice = document.getElementById("subWhatsAppNotice");
        const retryLink = document.getElementById("subWhatsAppRetryLink");
        const preview = document.getElementById("subWhatsAppPreview");
        if (retryLink) retryLink.href = result.url;
        if (preview) preview.textContent = result.message;
        notice?.classList.remove("d-none");
        notice?.scrollIntoView({ behavior: "smooth", block: "nearest" });

        const popup = global.open(result.url, "_blank", "noopener,noreferrer");
        if (!popup) {
          global.location.href = result.url;
        }
      });
    }

    syncDistanceButtons();
    renderPlanCards();
    syncBookingSummary();
  }

  document.addEventListener("DOMContentLoaded", () => {
    initSubscriptionPage();
  });

  global.FreshBowlSubscription = {
    SUBSCRIPTION_BRANCH,
    DISTANCE_TIERS,
    SUBSCRIPTION_PLANS,
    getPlans,
    getPlanById,
    getDistanceTierById,
    getPlanPricing,
    buildSubscriptionWhatsAppMessage,
    getSubscriptionWhatsAppUrl
  };
})(window);
