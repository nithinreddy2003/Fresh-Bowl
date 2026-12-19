/**
 * Fresh Bowl™ — Breakfast Subscription & Promotional Offer Module
 * Single source of truth for subscription durations, original & promotional base prices,
 * complimentary add-ons, offer scheduling/eligibility, delivery charges, and WhatsApp routing.
 * Completely separate from the regular shopping cart.
 */
(function (global) {
  "use strict";

  const DURATIONS = {
    15: {
      days: 15,
      label: "15 Days",
      shortLabel: "15-Day Plan",
      servings: 15,
      deliveryMultiplier: 0.5
    },
    30: {
      days: 30,
      label: "30 Days",
      shortLabel: "30-Day Plan",
      servings: 30,
      deliveryMultiplier: 1
    }
  };

  const DEFAULT_DURATION_DAYS = 30;
  const STALE_SUBSCRIPTION_CACHE_KEYS = [
    "freshBowlSelectedSubscription",
    "freshBowlSubscriptionOffer",
    "freshBowlSubscriptionDraft"
  ];

  const DISTANCE_TIERS = [
    {
      id: "0-3",
      label: "0–3 KM",
      shortLabel: "0–3 KM",
      monthlyDeliveryCharge: 0,
      contactOnly: false
    },
    {
      id: "3-4",
      label: "Above 3–4 KM",
      shortLabel: "3–4 KM",
      monthlyDeliveryCharge: 549,
      contactOnly: false
    },
    {
      id: "4-5",
      label: "Above 4–5 KM",
      shortLabel: "4–5 KM",
      monthlyDeliveryCharge: 699,
      contactOnly: false
    },
    {
      id: "5-6",
      label: "Above 5–6 KM",
      shortLabel: "5–6 KM",
      monthlyDeliveryCharge: 849,
      contactOnly: false
    },
    {
      id: "above-6",
      label: "Above 6 KM",
      shortLabel: "Above 6 KM",
      monthlyDeliveryCharge: null,
      contactOnly: true
    }
  ];

  const COMPLIMENTARY_ADDONS = [
    {
      id: "boiled-egg",
      label: "Boiled Egg",
      displayLabel: "Boiled Egg — FREE"
    },
    {
      id: "ragi-java",
      label: "Ragi Java",
      displayLabel: "Ragi Java — FREE"
    }
  ];

  /**
   * Centralized Promotional Offer Configuration
   * Toggling `active`, `startDate`, or `expiryDate` updates banners, cards,
   * product details, booking summary, and WhatsApp messages globally.
   */
  const PROMO_OFFERS = {
    "30-day-bowl-offer": {
      id: "30-day-bowl-offer",
      active: true,
      startDate: null,
      expiryDate: null,
      durationDays: 30,
      eligiblePlanIds: [
        "large-oats-bowl",
        "chocolate-oats-bowl",
        "high-protein-oats-bowl"
      ],
      originalBasePrices: {
        "large-oats-bowl": 3000,
        "chocolate-oats-bowl": 3800,
        "high-protein-oats-bowl": 4200
      },
      offerBasePrices: {
        "large-oats-bowl": 2800,
        "chocolate-oats-bowl": 3600,
        "high-protein-oats-bowl": 4000
      },
      savingsAmount: 200,
      savingsTag: "Save ₹200",
      addonTag: "FREE Egg or Ragi Java",
      addons: COMPLIMENTARY_ADDONS
    }
  };

  const SUBSCRIPTION_PLANS = [
    {
      id: "large-oats-bowl",
      productId: "oats-bowl",
      name: "Large Oats Bowl",
      regularBasePrices: {
        15: 1400,
        30: 3000
      }
    },
    {
      id: "chocolate-oats-bowl",
      productId: "chocolate-oats-bowl",
      name: "Chocolate Oats Bowl",
      regularBasePrices: {
        15: 1800,
        30: 3800
      }
    },
    {
      id: "high-protein-oats-bowl",
      productId: "high-protein-oats-bowl",
      name: "High Protein Oats Bowl",
      regularBasePrices: {
        15: 2000,
        30: 4200
      }
    },
    {
      id: "pb-sandwich",
      productId: "nutri-sandwich",
      name: "PB Sandwich",
      regularBasePrices: {
        15: 1000,
        30: 1900
      }
    }
  ];

  function toIsoDateOnly(dateObj) {
    const d = dateObj instanceof Date ? dateObj : new Date(dateObj);
    if (Number.isNaN(d.getTime())) return null;
    const yyyy = d.getFullYear();
    const mm = String(d.getMonth() + 1).padStart(2, "0");
    const dd = String(d.getDate()).padStart(2, "0");
    return `${yyyy}-${mm}-${dd}`;
  }

  function isOfferActive(offer, referenceDate = new Date()) {
    if (!offer || offer.active !== true) return false;
    const todayIso = toIsoDateOnly(referenceDate);
    if (!todayIso) return true;
    if (offer.startDate && todayIso < String(offer.startDate)) return false;
    if (offer.expiryDate && todayIso > String(offer.expiryDate)) return false;
    return true;
  }

  function getDurationConfig(durationInput) {
    const parsed = parseInt(durationInput, 10);
    return DURATIONS[parsed] || DURATIONS[DEFAULT_DURATION_DAYS];
  }

  function isValidDuration(durationInput) {
    const parsed = parseInt(durationInput, 10);
    return Boolean(DURATIONS[parsed]);
  }

  function getPlanRaw(planId) {
    return SUBSCRIPTION_PLANS.find((p) => p.id === planId) || null;
  }

  function getComplimentaryAddonById(addonId) {
    if (!addonId || typeof addonId !== "string") return null;
    return COMPLIMENTARY_ADDONS.find((a) => a.id === addonId) || null;
  }

  function getPlanOfferInfo(planId, durationDays = DEFAULT_DURATION_DAYS, referenceDate = new Date()) {
    const rawPlan = getPlanRaw(planId);
    const duration = getDurationConfig(durationDays);
    if (!rawPlan) {
      return {
        eligible: false,
        offerId: null,
        originalBasePrice: null,
        basePrice: null,
        savingsAmount: 0,
        savingsTag: "",
        addonTag: "",
        addons: []
      };
    }

    const regularPrice = rawPlan.regularBasePrices[duration.days];
    const offer = PROMO_OFFERS["30-day-bowl-offer"];
    const eligible = Boolean(
      offer &&
        isOfferActive(offer, referenceDate) &&
        duration.days === offer.durationDays &&
        offer.eligiblePlanIds.includes(rawPlan.id) &&
        typeof offer.offerBasePrices[rawPlan.id] === "number"
    );

    if (!eligible) {
      return {
        eligible: false,
        offerId: null,
        originalBasePrice: null,
        basePrice: regularPrice,
        savingsAmount: 0,
        savingsTag: "",
        addonTag: "",
        addons: []
      };
    }

    const originalPrice = offer.originalBasePrices[rawPlan.id] || regularPrice;
    const offerPrice = offer.offerBasePrices[rawPlan.id];
    const savingsAmount = Math.max(0, originalPrice - offerPrice);

    return {
      eligible: true,
      offerId: offer.id,
      originalBasePrice: originalPrice,
      basePrice: offerPrice,
      savingsAmount,
      savingsTag: offer.savingsTag || `Save ${formatRupees(savingsAmount)}`,
      addonTag: offer.addonTag || "FREE Egg or Ragi Java",
      addons: offer.addons.slice()
    };
  }

  function getOfferSummary(durationDays = DEFAULT_DURATION_DAYS, referenceDate = new Date()) {
    const dur = getDurationConfig(durationDays);
    const offer = PROMO_OFFERS["30-day-bowl-offer"];
    const active = Boolean(offer && dur.days === offer.durationDays && isOfferActive(offer, referenceDate));
    const plans = getPlans(referenceDate).filter((p) =>
      offer?.eligiblePlanIds.includes(p.id)
    );
    return {
      active,
      offerId: offer ? offer.id : null,
      startDate: offer ? offer.startDate : null,
      expiryDate: offer ? offer.expiryDate : null,
      durationDays: dur.days,
      savingsAmount: active ? offer.savingsAmount : 0,
      savingsTag: active ? offer.savingsTag : "",
      addonTag: active ? offer.addonTag : "",
      eligiblePlans: plans
    };
  }

  function getLinkedProduct(plan) {
    if (!plan || !plan.productId) return null;
    return global.FreshBowlProducts?.getById(plan.productId) || null;
  }

  function getPlanDetails(plan, referenceDate = new Date()) {
    const product = getLinkedProduct(plan);
    const ingredients = product?.ingredients ? product.ingredients.join(" • ") : "";
    const offer15 = getPlanOfferInfo(plan.id, 15, referenceDate);
    const offer30 = getPlanOfferInfo(plan.id, 30, referenceDate);

    return {
      id: plan.id,
      productId: plan.productId,
      name: plan.name,
      regularBasePrices: { ...plan.regularBasePrices },
      basePrices: {
        15: offer15.basePrice,
        30: offer30.basePrice
      },
      originalBasePrices: {
        15: offer15.originalBasePrice,
        30: offer30.originalBasePrice
      },
      offers: {
        15: offer15,
        30: offer30
      },
      product,
      image: product?.images?.[0] || "",
      ingredients
    };
  }

  function getPlans(referenceDate = new Date()) {
    return SUBSCRIPTION_PLANS.map((plan) => getPlanDetails(plan, referenceDate));
  }

  function getPlanById(id, referenceDate = new Date()) {
    const found = getPlanRaw(id);
    return found ? getPlanDetails(found, referenceDate) : null;
  }

  function getPlanByProductId(productId, referenceDate = new Date()) {
    if (!productId || typeof productId !== "string") return null;
    const found = SUBSCRIPTION_PLANS.find((p) => p.productId === productId);
    return found ? getPlanDetails(found, referenceDate) : null;
  }

  function getDistanceTierById(id) {
    return DISTANCE_TIERS.find((t) => t.id === id) || null;
  }

  function formatRupees(amount) {
    const num = Number(amount);
    const isWhole = Number.isInteger(num);
    return `₹${num.toLocaleString("en-IN", {
      minimumFractionDigits: isWhole ? 0 : 2,
      maximumFractionDigits: isWhole ? 0 : 2
    })}`;
  }

  function resolveBranch(branchId) {
    if (branchId) {
      return global.FreshBowlBranches?.getById(branchId) || null;
    }
    return global.FreshBowlBranches?.getSelected() || null;
  }

  function getDeliveryCharge(distanceId, durationDays = DEFAULT_DURATION_DAYS) {
    const tier = getDistanceTierById(distanceId);
    const duration = getDurationConfig(durationDays);
    if (!tier || tier.contactOnly || typeof tier.monthlyDeliveryCharge !== "number") {
      return null;
    }
    return tier.monthlyDeliveryCharge * duration.deliveryMultiplier;
  }

  function getPlanPricing(
    planId,
    distanceId,
    durationDays = DEFAULT_DURATION_DAYS,
    referenceDate = new Date()
  ) {
    const plan = getPlanById(planId, referenceDate);
    const tier = getDistanceTierById(distanceId);
    const duration = getDurationConfig(durationDays);
    if (!plan || !tier || tier.contactOnly) return null;

    const offer = getPlanOfferInfo(plan.id, duration.days, referenceDate);
    const deliveryCharge = getDeliveryCharge(tier.id, duration.days);
    if (typeof offer.basePrice !== "number" || typeof deliveryCharge !== "number") {
      return null;
    }

    const totalPrice = offer.basePrice + deliveryCharge;
    const originalTotalPrice =
      offer.eligible && typeof offer.originalBasePrice === "number"
        ? offer.originalBasePrice + deliveryCharge
        : null;

    return {
      plan,
      tier,
      duration,
      basePrice: offer.basePrice,
      originalBasePrice: offer.originalBasePrice,
      deliveryCharge,
      totalPrice,
      originalTotalPrice,
      offer
    };
  }

  function clearStaleSubscriptionCache() {
    try {
      STALE_SUBSCRIPTION_CACHE_KEYS.forEach((key) => {
        global.localStorage?.removeItem(key);
      });
    } catch (err) {
      // Ignore storage access errors
    }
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
    branchId,
    planId,
    durationDays,
    distanceId,
    addonId,
    name,
    mobile,
    address,
    startDate,
    referralSource,
    gymName,
    instructions
  }) {
    const branch = resolveBranch(branchId);
    const pricing = getPlanPricing(planId, distanceId, durationDays);
    if (!branch || !pricing) return null;

    const { plan, tier, duration, basePrice, originalBasePrice, deliveryCharge, totalPrice, offer } = pricing;
    const deliveryText =
      deliveryCharge === 0 ? "₹0 (Free within 3 KM)" : formatRupees(deliveryCharge);
    const selectedAddon = offer.eligible ? getComplimentaryAddonById(addonId) : null;

    const lines = [
      "Fresh Bowl – Breakfast Subscription Booking",
      "",
      `Customer Name: ${String(name).trim()}`,
      `Phone Number: ${String(mobile).trim()}`,
      `Selected Branch: ${branch.name}`,
      `Selected Product: ${plan.name}`,
      `Subscription Duration: ${duration.label}`,
      "Quantity: One Item Per Day",
      `Total Servings: ${duration.servings}`,
      `Delivery Address: ${String(address).trim()}`,
      `Delivery Distance: ${tier.shortLabel}`,
      `Preferred Start Date: ${String(startDate).trim()}`
    ];

    if (offer.eligible && typeof originalBasePrice === "number") {
      lines.push(
        `Original Plan Price: ${formatRupees(originalBasePrice)}`,
        `Offer Plan Price: ${formatRupees(basePrice)} (${offer.savingsTag})`,
        `Complimentary Add-on: ${selectedAddon ? selectedAddon.displayLabel : offer.addonTag}`
      );
    } else {
      lines.push(`Base Plan Price: ${formatRupees(basePrice)}`);
    }

    lines.push(
      `Delivery Charge: ${deliveryText}`,
      `Final Subscription Price: ${formatRupees(totalPrice)}`
    );

    const cleanReferral = String(referralSource || "").trim();
    const cleanGymName = String(gymName || "").trim();
    if (duration.days === 30 && cleanReferral) {
      lines.push(`How did you hear about us?: ${cleanReferral}`);
      if (cleanReferral === "GYM" && cleanGymName) {
        lines.push(`Gym Name: ${cleanGymName}`);
      }
    }

    const cleanNotes = String(instructions || "").trim();
    if (cleanNotes) {
      lines.push(`Additional Instructions: ${cleanNotes}`);
    }

    lines.push("", "Please confirm my subscription booking.");
    return lines.join("\n");
  }

  function getSubscriptionWhatsAppUrl(payload) {
    const branch = resolveBranch(payload?.branchId);
    if (!branch) return null;
    const pricing = getPlanPricing(
      payload?.planId,
      payload?.distanceId,
      payload?.durationDays
    );
    if (!pricing) return null;
    if (pricing.offer.eligible && !getComplimentaryAddonById(payload?.addonId)) {
      return null;
    }

    const message = buildSubscriptionWhatsAppMessage({
      ...payload,
      branchId: branch.id
    });
    if (!message) return null;
    return {
      branch,
      message,
      url: `https://wa.me/${branch.whatsapp}?text=${encodeURIComponent(message)}`
    };
  }

  function renderOfferTagsHtml(offer, escapeHtml) {
    if (!offer || !offer.eligible) return "";
    return `
      <div class="fb-sub-offer-tags">
        <span class="fb-offer-save-pill">${escapeHtml(offer.savingsTag)}</span>
        <span class="fb-offer-addon-pill">${escapeHtml(offer.addonTag)}</span>
      </div>`;
  }

  function renderCompactSubscriptionCard(planDetails, durationDays, options = {}) {
    const escapeHtml = global.FreshBowlUI.escapeHtml;
    const duration = getDurationConfig(durationDays);
    const livePlan = getPlanById(planDetails.id) || planDetails;
    const pricing = getPlanPricing(
      livePlan.id,
      options.distanceId || "0-3",
      duration.days
    );
    const offer = pricing?.offer || getPlanOfferInfo(livePlan.id, duration.days);
    const href = `subscription.html?plan=${encodeURIComponent(livePlan.id)}&duration=${duration.days}#subscriptionBookingSection`;
    const nutritionStripHtml = global.FreshBowlUI?.renderNutritionStrip
      ? global.FreshBowlUI.renderNutritionStrip(livePlan.product)
      : "";

    const actionHtml = options.buttonMode === "select"
      ? `<button type="button" class="btn btn-primary-custom fb-sub-btn js-choose-sub-plan" data-plan-id="${escapeHtml(livePlan.id)}">Subscribe Now</button>`
      : `<a href="${href}" class="btn btn-primary-custom fb-sub-btn">Subscribe Now</a>`;

    let priceHtml = "";
    if (options.priceDisplay) {
      priceHtml = escapeHtml(options.priceDisplay);
    } else if (pricing && offer.eligible && typeof pricing.originalTotalPrice === "number") {
      priceHtml = `<del class="fb-sub-old-price">${escapeHtml(formatRupees(pricing.originalTotalPrice))}</del> <span>${escapeHtml(formatRupees(pricing.totalPrice))}</span><span class="fb-sub-unit"> / ${escapeHtml(duration.label)}</span>`;
    } else {
      const displayPrice = pricing
        ? formatRupees(pricing.totalPrice)
        : formatRupees(livePlan.basePrices[duration.days]);
      priceHtml = `${escapeHtml(displayPrice)}<span class="fb-sub-unit"> / ${escapeHtml(duration.label)}</span>`;
    }

    return `
      <article class="fb-sub-card">
        <a href="${href}" class="fb-sub-media d-block">
          <span class="badge-soft">${escapeHtml(duration.label)}</span>
          <img src="${escapeHtml(livePlan.image)}" alt="${escapeHtml(livePlan.name)}" loading="lazy" />
        </a>
        <div class="fb-sub-info">
          <div class="fb-sub-body">
            <span class="fb-product-cat">One Item Per Day</span>
            <h3 class="fb-sub-title">
              <a href="${href}">${escapeHtml(livePlan.name)}</a>
            </h3>${nutritionStripHtml}
            ${renderOfferTagsHtml(offer, escapeHtml)}
            <p class="fb-sub-desc">${escapeHtml(livePlan.ingredients)}</p>
          </div>
          <div class="fb-sub-footer">
            <div class="fb-home-sub-delivery">${escapeHtml(options.deliveryMeta || "Free Delivery Within 3 KM")}</div>
            <div class="fb-sub-price">${priceHtml}</div>
            ${options.breakdownText ? `<div class="fb-sub-breakdown">${escapeHtml(options.breakdownText)}</div>` : ""}
            ${options.customActionHtml || actionHtml}
          </div>
        </div>
      </article>`;
  }

  function initHomeSubscriptionSection() {
    const grid = document.getElementById("homeSubscriptionGrid");
    if (!grid) return;

    clearStaleSubscriptionCache();
    const durationButtons = document.querySelectorAll("[data-home-sub-duration]");
    const promoOfferLine = document.getElementById("homePromoOfferHighlight");
    let homeDuration = DEFAULT_DURATION_DAYS;

    function syncPromoBannerCopy() {
      if (!promoOfferLine) return;
      const summary = getOfferSummary(30);
      if (summary.active) {
        promoOfferLine.textContent = `${summary.savingsTag} + ${summary.addonTag} on eligible 30-day bowl plans.`;
        promoOfferLine.classList.remove("d-none");
      } else {
        promoOfferLine.textContent = "";
        promoOfferLine.classList.add("d-none");
      }
    }

    function syncDurationButtons() {
      durationButtons.forEach((btn) => {
        const d = parseInt(btn.getAttribute("data-home-sub-duration"), 10);
        const active = d === homeDuration;
        btn.classList.toggle("active", active);
        btn.setAttribute("aria-pressed", active ? "true" : "false");
      });
    }

    function render() {
      const plans = getPlans();
      grid.innerHTML = plans
        .map((plan) => renderCompactSubscriptionCard(plan, homeDuration))
        .join("");
    }

    durationButtons.forEach((btn) => {
      btn.addEventListener("click", () => {
        const d = parseInt(btn.getAttribute("data-home-sub-duration"), 10);
        if (isValidDuration(d)) {
          homeDuration = d;
          syncDurationButtons();
          render();
        }
      });
    });

    syncPromoBannerCopy();
    syncDurationButtons();
    render();
  }

  function initSubscriptionPage() {
    const grid = document.getElementById("subscriptionPlansGrid");
    if (!grid) return;

    clearStaleSubscriptionCache();
    const escapeHtml = global.FreshBowlUI.escapeHtml;
    const durationButtons = document.querySelectorAll("[data-sub-duration]");
    const distanceButtons = document.querySelectorAll("[data-sub-distance]");
    const above6Notice = document.getElementById("subAbove6Notice");
    const planSelect = document.getElementById("subPlanSelect");
    const durationSelect = document.getElementById("subDurationSelect");
    const distanceSelect = document.getElementById("subDistanceSelect");
    const startDateInput = document.getElementById("subStartDate");
    const addonGroup = document.getElementById("subAddonGroup");
    const addonError = document.getElementById("subAddonError");
    const referralGroup = document.getElementById("subReferralGroup");
    const referralSourceSelect = document.getElementById("subReferralSource");
    const gymNameGroup = document.getElementById("subGymNameGroup");
    const gymNameInput = document.getElementById("subGymName");
    const form = document.getElementById("subscriptionBookingForm");
    const submitBtn = document.getElementById("subSubmitBtn");
    const bookingSection = document.getElementById("subscriptionBookingSection");

    const params = new URLSearchParams(global.location.search);
    const paramPlan = params.get("plan");
    const paramDuration = params.get("duration");

    let activeDuration = isValidDuration(paramDuration)
      ? parseInt(paramDuration, 10)
      : DEFAULT_DURATION_DAYS;
    let activeDistanceId = "0-3";
    let selectedPlanId = getPlanById(paramPlan) ? paramPlan : SUBSCRIPTION_PLANS[0].id;

    if (planSelect) planSelect.value = selectedPlanId;
    if (durationSelect) durationSelect.value = String(activeDuration);

    if (startDateInput) {
      const today = new Date();
      const yyyy = today.getFullYear();
      const mm = String(today.getMonth() + 1).padStart(2, "0");
      const dd = String(today.getDate()).padStart(2, "0");
      const isoToday = `${yyyy}-${mm}-${dd}`;
      startDateInput.min = isoToday;
      if (!startDateInput.value) startDateInput.value = isoToday;
    }

    function getSelectedAddonId() {
      const checked = document.querySelector('input[name="subFreeAddon"]:checked');
      return checked ? checked.value : "";
    }

    function clearSelectedAddon() {
      document.querySelectorAll('input[name="subFreeAddon"]').forEach((r) => {
        r.checked = false;
      });
      addonError?.classList.add("d-none");
      addonGroup?.classList.remove("is-invalid-group");
    }

    function clearGymNameField() {
      if (gymNameInput) {
        gymNameInput.value = "";
        gymNameInput.required = false;
        gymNameInput.classList.remove("is-invalid");
      }
      gymNameGroup?.classList.add("d-none");
    }

    function syncReferralControls() {
      const is30Day = activeDuration === 30;
      if (referralGroup) {
        referralGroup.classList.toggle("d-none", !is30Day);
      }
      if (referralSourceSelect) {
        referralSourceSelect.required = is30Day;
        if (!is30Day) {
          referralSourceSelect.value = "";
          referralSourceSelect.classList.remove("is-invalid");
        }
      }
      const showGym = is30Day && referralSourceSelect?.value === "GYM";
      if (showGym) {
        gymNameGroup?.classList.remove("d-none");
        if (gymNameInput) gymNameInput.required = true;
      } else {
        clearGymNameField();
      }
    }

    function syncAddonControls() {
      const offer = getPlanOfferInfo(selectedPlanId, activeDuration);
      if (addonGroup) {
        addonGroup.classList.toggle("d-none", !offer.eligible);
      }
      if (!offer.eligible) {
        clearSelectedAddon();
      }
    }

    function renderBookingBranchCards() {
      const wrap = document.getElementById("subBookingBranchCards");
      if (!wrap) return;
      const selectedId = global.FreshBowlBranches.getSelectedId();
      const branches = global.FreshBowlBranches.getAll();

      wrap.innerHTML = branches
        .map((branch) => {
          const active = branch.id === selectedId;
          const shortLoc = branch.id === "sr-nagar" ? "SR Nagar Metro" : "Pragathi Nagar";
          return `
            <button
              type="button"
              role="radio"
              aria-checked="${active ? "true" : "false"}"
              class="fb-sub-branch-card ${active ? "active" : ""}"
              data-sub-branch="${escapeHtml(branch.id)}"
            >
              <span class="fb-sub-branch-check" aria-hidden="true">
                <i class="fa-solid fa-check"></i>
              </span>
              <img src="${escapeHtml(branch.logo)}" alt="Fresh Bowl ${escapeHtml(branch.name)} logo" class="fb-sub-branch-logo" />
              <div class="fb-sub-branch-info">
                <strong class="fb-sub-branch-name">${escapeHtml(branch.name)}</strong>
                <span class="fb-sub-branch-loc">${escapeHtml(shortLoc)}</span>
                <small class="fb-sub-branch-phone"><i class="fa-solid fa-phone me-1"></i>${escapeHtml(branch.phone)}</small>
              </div>
            </button>`;
        })
        .join("");
    }

    function syncDurationControls() {
      const dur = getDurationConfig(activeDuration);
      durationButtons.forEach((btn) => {
        const d = parseInt(btn.getAttribute("data-sub-duration"), 10);
        const active = d === dur.days;
        btn.classList.toggle("active", active);
        btn.setAttribute("aria-pressed", active ? "true" : "false");
      });

      if (durationSelect) durationSelect.value = String(dur.days);

      const durationLead = document.getElementById("subDurationLead");
      if (durationLead) {
        durationLead.textContent = `${dur.label} of Healthy Breakfast`;
      }

      if (planSelect) {
        getPlans().forEach((plan) => {
          const opt = planSelect.querySelector(`option[value="${plan.id}"]`);
          if (!opt) return;
          const offer = getPlanOfferInfo(plan.id, dur.days);
          opt.textContent = offer.eligible
            ? `${plan.name} (${formatRupees(offer.basePrice)} — ${offer.savingsTag}, was ${formatRupees(offer.originalBasePrice)})`
            : `${plan.name} (${formatRupees(offer.basePrice)} base)`;
        });
      }

      if (distanceSelect) {
        DISTANCE_TIERS.forEach((tier) => {
          const opt = distanceSelect.querySelector(`option[value="${tier.id}"]`);
          if (!opt) return;
          if (tier.contactOnly) {
            opt.textContent = "Above 6 KM (Confirm on WhatsApp)";
          } else {
            const charge = getDeliveryCharge(tier.id, dur.days);
            opt.textContent =
              charge === 0
                ? `${tier.label} (Free delivery)`
                : `${tier.label} (+${formatRupees(charge)} delivery)`;
          }
        });
      }

      const tableBody = document.getElementById("subDeliveryPolicyTableBody");
      if (tableBody) {
        tableBody.innerHTML = DISTANCE_TIERS.map((tier) => {
          if (tier.contactOnly) {
            return `<tr><td class="px-4 py-3">${escapeHtml(tier.label)}</td><td class="px-4 py-3 text-end text-muted">Confirm on WhatsApp</td></tr>`;
          }
          const charge = getDeliveryCharge(tier.id, dur.days);
          const chargeHtml =
            charge === 0
              ? '<span class="fw-bold text-success">₹0 (Free)</span>'
              : `<span class="fw-bold">${escapeHtml(formatRupees(charge))}</span>`;
          return `<tr><td class="px-4 py-3">${escapeHtml(tier.label)}</td><td class="px-4 py-3 text-end">${chargeHtml}</td></tr>`;
        }).join("");
      }

      const policyColHead = document.getElementById("subDeliveryChargeColHead");
      if (policyColHead) {
        policyColHead.textContent = `${dur.label} Delivery Charge`;
      }
    }

    function syncBranchContent() {
      const branch = global.FreshBowlBranches.getSelected();
      const dur = getDurationConfig(activeDuration);
      const pillEl = document.getElementById("subAvailabilityPill");
      const heroDescEl = document.getElementById("subHeroDesc");
      const heroWaBtn = document.getElementById("subHeroWaBtn");
      const cardLogoEl = document.getElementById("subBranchCardLogo");
      const cardEyebrowEl = document.getElementById("subBranchCardEyebrow");
      const cardLocationEl = document.getElementById("subBranchCardLocation");
      const cardContactEl = document.getElementById("subBranchCardContact");
      const cardSelectBtnWrap = document.getElementById("subBranchCardSelectWrap");
      const plansEyebrowEl = document.getElementById("subPlansEyebrow");
      const above6WaBtn = document.getElementById("subAbove6WaBtn");
      const bookingDescEl = document.getElementById("subBookingDesc");
      const branchInputEl = document.getElementById("subBranchInput");
      const summaryBranchEl = document.getElementById("subSummaryBranch");
      const submitNoteEl = document.getElementById("subSubmitNote");
      const noBranchAlertEl = document.getElementById("subNoBranchAlert");
      const noticeTitleEl = document.getElementById("subNoticeBranchTitle");
      const noticeNameEl = document.getElementById("subNoticeBranchName");

      if (branch) {
        if (pillEl) {
          pillEl.innerHTML = `<i class="fa-solid fa-location-dot me-1"></i>Currently Available at ${escapeHtml(branch.name)}`;
        }
        if (heroDescEl) {
          heroDescEl.textContent = `Your favourite breakfast, delivered fresh every morning! Choose a 15-day or 30-day plan and delivery distance below to book directly with our ${branch.name} branch on WhatsApp.`;
        }
        if (heroWaBtn) {
          heroWaBtn.href = branch.whatsappUrl;
          heroWaBtn.setAttribute("target", "_blank");
          heroWaBtn.setAttribute("rel", "noopener noreferrer");
          heroWaBtn.classList.remove("js-open-branch-modal");
          heroWaBtn.innerHTML = `<i class="fa-brands fa-whatsapp me-2"></i>Chat with ${escapeHtml(branch.name)}`;
        }
        if (cardLogoEl) {
          cardLogoEl.src = branch.logo;
          cardLogoEl.alt = `Fresh Bowl ${branch.name} logo`;
        }
        if (cardEyebrowEl) cardEyebrowEl.textContent = branch.subscriptionTitle;
        if (cardLocationEl) cardLocationEl.textContent = branch.locationLabel;
        if (cardContactEl) {
          cardContactEl.innerHTML = `<strong>Contact:</strong> ${
            branch.id === "sr-nagar" ? "Rajashekhar – " : ""
          }<a href="tel:${escapeHtml(branch.internationalPhone)}"><strong>${escapeHtml(branch.phone)}</strong></a>`;
        }
        cardSelectBtnWrap?.classList.add("d-none");
        if (plansEyebrowEl) plansEyebrowEl.textContent = `${dur.label} Plans • ${branch.name}`;
        if (above6WaBtn) {
          const msg = `Hello Fresh Bowl! I would like to check ${dur.label} breakfast subscription delivery availability above 6 KM from ${branch.name}.`;
          above6WaBtn.href = `${branch.whatsappUrl}?text=${encodeURIComponent(msg)}`;
          above6WaBtn.setAttribute("target", "_blank");
          above6WaBtn.setAttribute("rel", "noopener noreferrer");
          above6WaBtn.classList.remove("js-open-branch-modal");
          above6WaBtn.innerHTML = `<i class="fa-brands fa-whatsapp me-1"></i>Contact ${escapeHtml(branch.name)} on WhatsApp`;
        }
        if (bookingDescEl) {
          bookingDescEl.textContent = `Confirm your plan duration, delivery distance, and start date below, then send your booking request to ${branch.name} on WhatsApp.`;
        }
        if (branchInputEl) {
          branchInputEl.value =
            branch.id === "sr-nagar"
              ? "SR Nagar (SR Nagar Metro)"
              : branch.name;
        }
        const distanceHintEl = document.getElementById("subDistanceBranchHint");
        if (distanceHintEl) {
          distanceHintEl.textContent = `Delivery distance measured from ${branch.name}.`;
        }
        if (summaryBranchEl) summaryBranchEl.textContent = branch.name;
        if (submitNoteEl) {
          submitNoteEl.textContent =
            branch.id === "sr-nagar"
              ? `Delivery distance, start date, and payment arrangements will be confirmed by ${branch.contactName} (${branch.phone}) on WhatsApp.`
              : `Delivery distance, start date, and payment arrangements will be confirmed by ${branch.name} (${branch.phone}) on WhatsApp.`;
        }
        if (noticeTitleEl) noticeTitleEl.textContent = `WhatsApp Opened for ${branch.name}`;
        if (noticeNameEl) noticeNameEl.textContent = branch.name;
        noBranchAlertEl?.classList.add("d-none");
      } else {
        if (pillEl) {
          pillEl.innerHTML = `<i class="fa-solid fa-location-dot me-1"></i>Available at SR Nagar &amp; Pragathi Nagar`;
        }
        if (heroDescEl) {
          heroDescEl.textContent =
            "Your favourite breakfast, delivered fresh every morning! Select SR Nagar or Pragathi Nagar to view branch contact details and book your 15-day or 30-day plan on WhatsApp.";
        }
        if (heroWaBtn) {
          heroWaBtn.href = "#";
          heroWaBtn.removeAttribute("target");
          heroWaBtn.removeAttribute("rel");
          heroWaBtn.classList.add("js-open-branch-modal");
          heroWaBtn.innerHTML = `<i class="fa-solid fa-location-dot me-2"></i>Select Branch to Chat`;
        }
        if (cardLogoEl) {
          cardLogoEl.src = "img/icons/fresh-bowl-logo.webp";
          cardLogoEl.alt = "Fresh Bowl logo";
        }
        if (cardEyebrowEl) cardEyebrowEl.textContent = "Available at Both Branches";
        if (cardLocationEl) cardLocationEl.textContent = "SR Nagar & Pragathi Nagar";
        if (cardContactEl) {
          cardContactEl.innerHTML = `<strong>Contacts:</strong> <a href="tel:+919392438030">9392438030</a> (SR Nagar) · <a href="tel:+917286999773">7286999773</a> (Pragathi Nagar)`;
        }
        cardSelectBtnWrap?.classList.remove("d-none");
        if (plansEyebrowEl) plansEyebrowEl.textContent = `${dur.label} Plans • SR Nagar & Pragathi Nagar`;
        if (above6WaBtn) {
          above6WaBtn.href = "#";
          above6WaBtn.removeAttribute("target");
          above6WaBtn.removeAttribute("rel");
          above6WaBtn.classList.add("js-open-branch-modal");
          above6WaBtn.innerHTML = `<i class="fa-solid fa-location-dot me-1"></i>Select Branch to Check on WhatsApp`;
        }
        if (bookingDescEl) {
          bookingDescEl.textContent =
            "Select SR Nagar or Pragathi Nagar below, confirm your plan duration, delivery distance, and start date, and send your booking request on WhatsApp.";
        }
        if (branchInputEl) branchInputEl.value = "Select a branch above";
        const distanceHintEl = document.getElementById("subDistanceBranchHint");
        if (distanceHintEl) {
          distanceHintEl.textContent = "Select SR Nagar or Pragathi Nagar above to confirm distance.";
        }
        if (summaryBranchEl) summaryBranchEl.textContent = "Not selected";
        if (submitNoteEl) {
          submitNoteEl.textContent =
            "Select SR Nagar or Pragathi Nagar above. Final confirmation and payment details are handled via WhatsApp.";
        }
      }

      renderBookingBranchCards();
    }

    function renderPlanCards() {
      const tier = getDistanceTierById(activeDistanceId);
      const dur = getDurationConfig(activeDuration);
      const isAbove6 = Boolean(tier && tier.contactOnly);
      const branch = global.FreshBowlBranches.getSelected();

      if (above6Notice) {
        above6Notice.classList.toggle("d-none", !isAbove6);
      }

      grid.innerHTML = getPlans()
        .map((plan) => {
          const displayTier = isAbove6 ? getDistanceTierById("0-3") : tier;
          const pricing = getPlanPricing(plan.id, displayTier.id, dur.days);
          const priceDisplay = isAbove6 ? "Confirm on WhatsApp" : null;
          const breakdownText = isAbove6
            ? "Above 6 KM — confirm availability"
            : pricing.deliveryCharge === 0
              ? `Offer Base ${formatRupees(pricing.basePrice)} • Delivery ₹0`
              : `Base ${formatRupees(pricing.basePrice)} + ${formatRupees(pricing.deliveryCharge)} delivery`;

          let customActionHtml = null;
          if (isAbove6) {
            if (branch) {
              const msg = `Hello Fresh Bowl! I would like to check ${dur.label} subscription delivery availability for ${plan.name} above 6 KM from ${branch.name}.`;
              customActionHtml = `
                <a href="${escapeHtml(branch.whatsappUrl)}?text=${encodeURIComponent(msg)}" target="_blank" rel="noopener noreferrer" class="btn btn-whatsapp fb-sub-btn">
                  <i class="fa-brands fa-whatsapp me-1"></i>Check on WhatsApp
                </a>`;
            } else {
              customActionHtml = `
                <button type="button" class="btn btn-whatsapp fb-sub-btn js-open-branch-modal">
                  <i class="fa-solid fa-location-dot me-1"></i>Select Branch
                </button>`;
            }
          }

          return renderCompactSubscriptionCard(plan, dur.days, {
            buttonMode: "select",
            distanceId: displayTier.id,
            deliveryMeta: `${tier.label} • Free Delivery Within 3 KM`,
            priceDisplay,
            breakdownText: pricing.offer.eligible || pricing.deliveryCharge > 0 || isAbove6
              ? (pricing.offer.eligible && !isAbove6 && pricing.deliveryCharge === 0
                  ? `Base ${formatRupees(pricing.basePrice)} • Delivery ₹0`
                  : breakdownText)
              : `Base ${formatRupees(pricing.basePrice)} • Delivery ₹0`,
            customActionHtml
          });
        })
        .join("");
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
      const formDurationDays = durationSelect ? parseInt(durationSelect.value, 10) : activeDuration;
      const dur = getDurationConfig(formDurationDays);
      const branch = global.FreshBowlBranches.getSelected();
      const pricing = getPlanPricing(selectedPlanId, formDistanceId, dur.days);
      const offer = getPlanOfferInfo(selectedPlanId, dur.days);
      const selectedAddon = getComplimentaryAddonById(getSelectedAddonId());

      const summaryBase = document.getElementById("subSummaryBase");
      const summaryOfferRow = document.getElementById("subSummaryOfferRow");
      const summaryOffer = document.getElementById("subSummaryOffer");
      const summaryAddonRow = document.getElementById("subSummaryAddonRow");
      const summaryAddon = document.getElementById("subSummaryAddon");
      const summaryDelivery = document.getElementById("subSummaryDelivery");
      const summaryTotal = document.getElementById("subSummaryTotal");
      const summaryPlan = document.getElementById("subSummaryPlan");
      const summaryDuration = document.getElementById("subSummaryDuration");
      const summaryServings = document.getElementById("subSummaryServings");
      const summaryQty = document.getElementById("subSummaryQty");
      const above6FormAlert = document.getElementById("subFormAbove6Alert");

      if (summaryDuration) summaryDuration.textContent = dur.label;
      if (summaryServings) summaryServings.textContent = `${dur.servings} Servings`;

      if (summaryOfferRow) summaryOfferRow.classList.toggle("d-none", !offer.eligible);
      if (summaryOffer) summaryOffer.textContent = offer.eligible ? offer.savingsTag : "";
      if (summaryAddonRow) summaryAddonRow.classList.toggle("d-none", !offer.eligible);
      if (summaryAddon) {
        summaryAddon.textContent = offer.eligible
          ? selectedAddon
            ? selectedAddon.displayLabel
            : "Choose Egg or Ragi Java"
          : "";
      }

      if (!pricing) {
        if (above6FormAlert) above6FormAlert.classList.remove("d-none");
        if (submitBtn) submitBtn.disabled = true;
        if (summaryBase) summaryBase.textContent = "—";
        if (summaryDelivery) summaryDelivery.textContent = "Check on WhatsApp";
        if (summaryTotal) summaryTotal.textContent = "Check on WhatsApp";
        return;
      }

      if (above6FormAlert) above6FormAlert.classList.add("d-none");
      if (submitBtn) submitBtn.disabled = !branch;

      if (summaryPlan) summaryPlan.textContent = pricing.plan.name;
      if (summaryQty) summaryQty.textContent = "One Item Per Day";
      if (summaryBase) {
        if (offer.eligible && typeof pricing.originalBasePrice === "number") {
          summaryBase.innerHTML = `<del class="text-muted fw-normal me-1">${escapeHtml(formatRupees(pricing.originalBasePrice))}</del>${escapeHtml(formatRupees(pricing.basePrice))}`;
        } else {
          summaryBase.textContent = formatRupees(pricing.basePrice);
        }
      }
      if (summaryDelivery) {
        summaryDelivery.textContent =
          pricing.deliveryCharge === 0
            ? "₹0 (Free 0–3 KM)"
            : `${formatRupees(pricing.deliveryCharge)} (${pricing.tier.shortLabel})`;
      }
      if (summaryTotal) summaryTotal.textContent = formatRupees(pricing.totalPrice);
    }

    function revalidateOfferAndUI() {
      syncDurationControls();
      syncAddonControls();
      syncReferralControls();
      syncBranchContent();
      renderPlanCards();
      syncBookingSummary();
    }

    function setDuration(nextDuration) {
      if (!isValidDuration(nextDuration)) return;
      activeDuration = parseInt(nextDuration, 10);
      revalidateOfferAndUI();
    }

    document.addEventListener("click", (event) => {
      const branchCardBtn = event.target.closest("[data-sub-branch]");
      if (branchCardBtn) {
        const branchId = branchCardBtn.getAttribute("data-sub-branch");
        const branch = global.FreshBowlBranches.setSelected(branchId);
        if (branch) {
          global.FreshBowlUI.showToast(`Branch set to ${branch.name}.`, "success");
        }
      }
    });

    document.querySelectorAll('input[name="subFreeAddon"]').forEach((radio) => {
      radio.addEventListener("change", () => {
        addonError?.classList.add("d-none");
        addonGroup?.classList.remove("is-invalid-group");
        syncBookingSummary();
      });
    });

    durationButtons.forEach((btn) => {
      btn.addEventListener("click", () => {
        setDuration(btn.getAttribute("data-sub-duration"));
      });
    });

    durationSelect?.addEventListener("change", () => {
      setDuration(durationSelect.value);
    });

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
      syncAddonControls();
      renderPlanCards();
      syncBookingSummary();
      bookingSection?.scrollIntoView({ behavior: "smooth", block: "start" });
      if (!global.FreshBowlBranches.getSelected()) {
        document.getElementById("subNoBranchAlert")?.classList.remove("d-none");
      } else {
        document.getElementById("subCustName")?.focus();
      }
    });

    planSelect?.addEventListener("change", () => {
      selectedPlanId = planSelect.value;
      syncAddonControls();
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
        referralSource: referralSourceSelect,
        gymName: gymNameInput,
        instructions: document.getElementById("subInstructions")
      };

      Object.values(fields).forEach((el) => {
        el?.addEventListener("input", () => el.classList.remove("is-invalid"));
        el?.addEventListener("change", () => el.classList.remove("is-invalid"));
      });

      referralSourceSelect?.addEventListener("change", () => {
        syncReferralControls();
      });

      form.addEventListener("submit", (event) => {
        event.preventDefault();

        // Revalidate offer & prices live before proceeding
        revalidateOfferAndUI();

        const branch = global.FreshBowlBranches.getSelected();
        if (!branch) {
          document.getElementById("subNoBranchAlert")?.classList.remove("d-none");
          bookingSection?.scrollIntoView({ behavior: "smooth", block: "start" });
          global.FreshBowlUI.showToast(
            "Please select SR Nagar or Pragathi Nagar before booking.",
            "warning"
          );
          return;
        }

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

        const liveOffer = getPlanOfferInfo(selectedPlanId, activeDuration);
        const addonId = liveOffer.eligible ? getSelectedAddonId() : "";
        if (liveOffer.eligible && !getComplimentaryAddonById(addonId)) {
          addonError?.classList.remove("d-none");
          addonGroup?.classList.add("is-invalid-group");
          valid = false;
        } else {
          addonError?.classList.add("d-none");
          addonGroup?.classList.remove("is-invalid-group");
        }

        const is30DayBooking = activeDuration === 30;
        const referralSourceVal = is30DayBooking
          ? (referralSourceSelect?.value || "").trim()
          : "";
        const validReferralSources = ["Social Media", "GYM", "Friends", "Others"];
        if (is30DayBooking && !validReferralSources.includes(referralSourceVal)) {
          referralSourceSelect?.classList.add("is-invalid");
          valid = false;
        } else {
          referralSourceSelect?.classList.remove("is-invalid");
        }

        const gymNameVal =
          is30DayBooking && referralSourceVal === "GYM"
            ? (gymNameInput?.value || "").trim()
            : "";
        if (is30DayBooking && referralSourceVal === "GYM" && gymNameVal.length < 2) {
          gymNameInput?.classList.add("is-invalid");
          valid = false;
        } else {
          gymNameInput?.classList.remove("is-invalid");
        }

        const formDistanceId = distanceSelect ? distanceSelect.value : activeDistanceId;
        if (formDistanceId === "above-6") {
          global.FreshBowlUI.showToast(
            `Please contact ${branch.name} on WhatsApp for delivery above 6 KM.`,
            "warning"
          );
          return;
        }

        if (!valid) {
          const firstInvalid = form.querySelector(".is-invalid");
          if (firstInvalid) {
            firstInvalid.focus();
          } else if (liveOffer.eligible && !addonId) {
            addonGroup?.scrollIntoView({ behavior: "smooth", block: "center" });
          }
          global.FreshBowlUI.showToast(
            liveOffer.eligible && !addonId
              ? "Please complete required details and choose your FREE add-on."
              : "Please complete all required subscription booking details.",
            "warning"
          );
          return;
        }

        const result = getSubscriptionWhatsAppUrl({
          branchId: branch.id,
          planId: selectedPlanId,
          durationDays: activeDuration,
          distanceId: formDistanceId,
          addonId,
          name: nameVal,
          mobile: mobileCheck.formatted,
          address: addressVal,
          startDate: startDateVal,
          referralSource: referralSourceVal,
          gymName: gymNameVal,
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

    function revalidateDistanceForBranch() {
      const tier = getDistanceTierById(activeDistanceId);
      if (!tier) {
        activeDistanceId = "0-3";
      }
      if (distanceSelect && distanceSelect.value !== activeDistanceId) {
        distanceSelect.value = activeDistanceId;
      }
      syncDistanceButtons();
    }

    global.addEventListener("freshbowl:branch-changed", () => {
      revalidateDistanceForBranch();
      revalidateOfferAndUI();
      document.getElementById("subWhatsAppNotice")?.classList.add("d-none");
    });

    syncDistanceButtons();
    revalidateOfferAndUI();
  }

  document.addEventListener("DOMContentLoaded", () => {
    initHomeSubscriptionSection();
    initSubscriptionPage();
  });

  global.FreshBowlSubscription = {
    DURATIONS,
    DEFAULT_DURATION_DAYS,
    DISTANCE_TIERS,
    COMPLIMENTARY_ADDONS,
    PROMO_OFFERS,
    SUBSCRIPTION_PLANS,
    isOfferActive,
    getDurationConfig,
    isValidDuration,
    getPlans,
    getPlanById,
    getPlanByProductId,
    getPlanOfferInfo,
    getOfferSummary,
    getComplimentaryAddonById,
    getDistanceTierById,
    getDeliveryCharge,
    getPlanPricing,
    formatRupees,
    renderOfferTagsHtml,
    renderCompactSubscriptionCard,
    initHomeSubscriptionSection,
    buildSubscriptionWhatsAppMessage,
    getSubscriptionWhatsAppUrl
  };
})(window);
