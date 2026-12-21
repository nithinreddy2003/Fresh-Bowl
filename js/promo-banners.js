/**
 * Fresh Bowl™ — Homepage Promotional Banner Carousel
 * Centralized offer configuration (data + scheduling) and accessible, auto-sliding carousel controller.
 */
(function (global) {
  "use strict";

  const AUTOPLAY_INTERVAL_MS = 5000;
  const TRANSITION_DURATION_MS = 480;
  const SWIPE_THRESHOLD_PX = 40;

  /**
   * Centralized Promotional Banners Configuration
   * Supports active toggle, displayOrder, and optional startDate / expiryDate ("YYYY-MM-DD").
   */
  const PROMO_BANNERS = [
    {
      id: "good-food-good-mood",
      eyebrow: "EAT HEALTHY • LIVE HEALTHY",
      heading: "Good Food. Good Mood.",
      subheading: "Fresh Bowls. Healthy Bites. Happy You.",
      description: "Freshly prepared oats bowls, wholesome sandwiches and healthy favourites delivered to your doorstep.",
      backgroundColor: "#F6F4E6",
      textColor: "#17251B",
      eyebrowColor: "#2E7D32",
      headingColor: "#075E20",
      subheadingColor: "#2E7D32",
      descriptionColor: "#3B4A3E",
      ctaBg: "#075E20",
      ctaColor: "#FFFFFF",
      ctaText: "Explore Our Menu →",
      ctaUrl: "shop.html",
      isDark: false,
      isPrimaryHeading: true,
      images: [
        { src: "img/products/oats-bowl-1.webp", alt: "Fresh Bowl Large Oats Bowl with fruits, seeds and honey", role: "main" },
        { src: "img/products/chocolate-oats-bowl-1.webp", alt: "Fresh Bowl Chocolate Oats Bowl", role: "addon" },
        { src: "img/products/nutri-sandwich-1.webp", alt: "Fresh Bowl Nutri Sandwich with brown bread, banana and peanut butter", role: "addon" }
      ],
      displayOrder: 1,
      active: true,
      startDate: null,
      expiryDate: null
    },
    {
      id: "monthly-offer-banner",
      eyebrow: "SR NAGAR 30-DAY SPECIAL OFFER",
      heading: "Get 7 Days FREE",
      subheading: "Boiled Egg or Ragi Java",
      description: "Save Up to ₹203 · Available with eligible 30-day plans",
      backgroundColor: "#EAF3D8",
      textColor: "#17251B",
      eyebrowColor: "#2E7D32",
      headingColor: "#075E20",
      subheadingColor: "#C62828",
      descriptionColor: "#2C4232",
      ctaBg: "#075E20",
      ctaColor: "#FFFFFF",
      ctaText: "Explore Plans →",
      ctaUrl: "subscription.html?duration=30#subscriptionPlansSection",
      isDark: false,
      images: [
        { src: "img/products/oats-bowl-1.webp", alt: "Fresh Bowl Oats Bowl 30-day plan", role: "main" },
        { src: "img/products/boiled-egg-1.webp", alt: "Fresh Boiled Egg", role: "addon" },
        { src: "img/products/ragi-java-1.webp", alt: "Traditional Ragi Java", role: "addon" }
      ],
      displayOrder: 2,
      active: true,
      startDate: null,
      expiryDate: null
    },
    {
      id: "thirty-day-plans",
      eyebrow: "MONTHLY SUBSCRIPTION PLANS",
      heading: "30 Days of Healthy Breakfast",
      subheading: "Starting at ₹2,800",
      description: "Freshly prepared bowls & daily combo. Free delivery within 3 KM.",
      backgroundColor: "#FFF1D4",
      textColor: "#17251B",
      eyebrowColor: "#075E20",
      headingColor: "#075E20",
      subheadingColor: "#2E7D32",
      descriptionColor: "#3B4A3E",
      ctaBg: "#075E20",
      ctaColor: "#FFFFFF",
      ctaText: "Subscribe Now →",
      ctaUrl: "subscription.html?duration=30#subscriptionPlansSection",
      isDark: false,
      images: [
        { src: "img/products/oats-bowl-1.webp", alt: "Oats Bowl 30-day plan", role: "main" },
        { src: "img/products/chocolate-oats-bowl-1.webp", alt: "Chocolate Oats Bowl 30-day plan", role: "addon" },
        { src: "img/products/high-protein-oats-bowl-1.webp", alt: "High Protein Oats Bowl 30-day plan", role: "addon" }
      ],
      displayOrder: 3,
      active: true,
      startDate: null,
      expiryDate: null
    },
    {
      id: "fifteen-day-plans",
      eyebrow: "YOUR HEALTHY ROUTINE STARTS HERE",
      heading: "15 Days. 15 Healthy Breakfasts.",
      subheading: "Starting at ₹1,400",
      description: "Freshly prepared every morning. Free delivery within 3 KM.",
      backgroundColor: "#DFEDE2",
      textColor: "#17251B",
      eyebrowColor: "#2E7D32",
      headingColor: "#075E20",
      subheadingColor: "#1B5E20",
      descriptionColor: "#2C4232",
      ctaBg: "#075E20",
      ctaColor: "#FFFFFF",
      ctaText: "Choose Your Plan →",
      ctaUrl: "subscription.html?duration=15",
      isDark: false,
      images: [
        { src: "img/products/nutri-sandwich-1.webp", alt: "Fresh Bowl Nutri Sandwich", role: "main" },
        { src: "img/products/oats-bowl-2.webp", alt: "Fresh Bowl Oats Bowl", role: "addon" },
        { src: "img/products/chocolate-oats-bowl-2.webp", alt: "Fresh Bowl Chocolate Oats Bowl", role: "addon" }
      ],
      displayOrder: 4,
      active: true,
      startDate: null,
      expiryDate: null
    },
    {
      id: "free-home-delivery",
      eyebrow: "FRESH FOOD AT YOUR DOORSTEP",
      heading: "FREE Home Delivery",
      subheading: "Within 3 KM",
      description: "Minimum purchase ₹100 · SR Nagar & Pragathi Nagar",
      backgroundColor: "#075523",
      textColor: "#FFFFFF",
      eyebrowColor: "#FFDA55",
      headingColor: "#FFFFFF",
      subheadingColor: "#FFDA55",
      descriptionColor: "#EBF5EE",
      ctaBg: "#FFDA55",
      ctaColor: "#17251B",
      ctaText: "Order Now →",
      ctaUrl: "shop.html",
      isDark: true,
      images: [
        { src: "img/products/high-protein-oats-bowl-1.webp", alt: "High Protein Oats Bowl", role: "main" },
        { src: "img/products/nutri-sandwich-2.webp", alt: "Fresh Bowl Nutri Sandwich", role: "addon" },
        { src: "img/products/ragi-java-2.webp", alt: "Fresh Bowl Ragi Java", role: "addon" }
      ],
      displayOrder: 5,
      active: true,
      startDate: null,
      expiryDate: null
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

  function isBannerScheduledActive(banner, referenceDate = new Date()) {
    if (!banner || banner.active !== true) return false;
    const todayIso = toIsoDateOnly(referenceDate);
    if (!todayIso) return true;
    if (banner.startDate && todayIso < String(banner.startDate)) return false;
    if (banner.expiryDate && todayIso > String(banner.expiryDate)) return false;
    return true;
  }

  function resolveSyncedBanner(banner, referenceDate = new Date()) {
    const subApi = global.FreshBowlSubscription;
    if (!subApi || typeof subApi.getOfferSummary !== "function") {
      return banner;
    }

    const offer30 = subApi.getOfferSummary(30, referenceDate);
    const fmt = subApi.formatRupees;
    const branchId = subApi.resolveBranchId ? subApi.resolveBranchId() : "sr-nagar";

    if (banner.id === "monthly-offer-banner") {
      if (offer30.type === "free-addon") {
        return {
          ...banner,
          active: banner.active && offer30.active,
          eyebrow: branchId === "sr-nagar" ? "SR NAGAR 30-DAY SPECIAL OFFER" : "30-DAY SPECIAL OFFER",
          heading: offer30.title || banner.heading,
          subheading: offer30.subtitle || banner.subheading,
          description: `${offer30.savingsTag} · Available with eligible 30-day plans`
        };
      }
      if (offer30.type === "price-discount") {
        return {
          ...banner,
          active: banner.active && offer30.active,
          eyebrow: "PRAGATHI NAGAR 30-DAY OFFER",
          heading: offer30.savingsTag,
          subheading: "On Eligible 30-Day Bowl Plans",
          description: "Large Oats Bowl ₹2,800 · Chocolate ₹3,600 · High Protein ₹4,000"
        };
      }
      return { ...banner, active: false };
    }

    if (banner.id === "thirty-day-plans") {
      const plans30 = subApi.getPlans(referenceDate, branchId);
      const min30 = Math.min(...plans30.map((p) => p.basePrices[30]));
      return {
        ...banner,
        subheading: `Starting at ${fmt(min30)}`
      };
    }

    if (banner.id === "fifteen-day-plans") {
      const plans15 = subApi.getPlans(referenceDate, branchId);
      const min15 = Math.min(...plans15.map((p) => p.basePrices[15]));
      return {
        ...banner,
        subheading: `Starting at ${fmt(min15)}`
      };
    }

    return banner;
  }

  function getActiveBanners(referenceDate = new Date()) {
    return PROMO_BANNERS.map((banner) => resolveSyncedBanner(banner, referenceDate))
      .filter((banner) => isBannerScheduledActive(banner, referenceDate))
      .sort((a, b) => (a.displayOrder || 0) - (b.displayOrder || 0));
  }

  function escapeHtml(str) {
    if (global.FreshBowlUI?.escapeHtml) return global.FreshBowlUI.escapeHtml(str);
    return String(str ?? "")
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#39;");
  }

  function getBannerSrcset(src) {
    if (global.FreshBowlUI?.getProductSrcset) return global.FreshBowlUI.getProductSrcset(src);
    return "";
  }

  function renderSlideMarkup(banner, isClone = false, isFirstReal = false) {
    const slideStyle = [
      `--fb-banner-bg:${banner.backgroundColor}`,
      `--fb-banner-text:${banner.textColor}`,
      `--fb-banner-eyebrow:${banner.eyebrowColor || banner.headingColor}`,
      `--fb-banner-heading:${banner.headingColor}`,
      `--fb-banner-subheading:${banner.subheadingColor || banner.headingColor}`,
      `--fb-banner-desc:${banner.descriptionColor || banner.textColor}`,
      `--fb-banner-cta-bg:${banner.ctaBg}`,
      `--fb-banner-cta-color:${banner.ctaColor}`
    ].join(";");

    const imgs = Array.isArray(banner.images) ? banner.images.slice(0, 3) : [];
    const mainImg = imgs[0];
    const sideImgs = imgs.slice(1);
    const loadAttr = isFirstReal
      ? 'loading="eager" fetchpriority="high" decoding="sync"'
      : 'loading="lazy" decoding="async"';
    const sideLoadAttr = isFirstReal
      ? 'loading="eager" decoding="async"'
      : 'loading="lazy" decoding="async"';

    const mainSrcset = mainImg ? getBannerSrcset(mainImg.src) : "";
    const visualHtml = `
      <div class="fb-promo-visual" aria-hidden="${isClone ? "true" : "false"}">
        ${
          mainImg
            ? `<div class="fb-promo-img-main">
                 <img src="${escapeHtml(mainImg.src)}" ${mainSrcset ? `srcset="${escapeHtml(mainSrcset)}" sizes="(max-width: 767px) 234px, (max-width: 1023px) 333px, 468px"` : ""} alt="${escapeHtml(isClone ? "" : mainImg.alt)}" ${loadAttr} />
               </div>`
            : ""
        }
        ${
          sideImgs.length
            ? `<div class="fb-promo-img-addons">
                 ${sideImgs
                   .map((img) => {
                     const sset = getBannerSrcset(img.src);
                     return `
                   <div class="fb-promo-img-addon">
                     <img src="${escapeHtml(img.src)}" ${sset ? `srcset="${escapeHtml(sset)}" sizes="(max-width: 767px) 112px, (max-width: 1023px) 160px, 225px"` : ""} alt="${escapeHtml(isClone ? "" : img.alt)}" ${sideLoadAttr} />
                   </div>`;
                   })
                   .join("")}
               </div>`
            : ""
        }
      </div>`;

    const headingTag = banner.isPrimaryHeading && !isClone ? "h1" : "h2";

    return `
      <article
        class="fb-promo-slide ${banner.isDark ? "is-dark" : ""}"
        style="${escapeHtml(slideStyle)}"
        data-banner-id="${escapeHtml(banner.id)}"
        ${isClone ? 'aria-hidden="true"' : 'role="group" aria-roledescription="slide"'}
      >
        <div class="fb-promo-copy">
          <span class="fb-promo-eyebrow">${escapeHtml(banner.eyebrow)}</span>
          <div class="fb-promo-titles">
            <${headingTag} class="fb-promo-heading">${escapeHtml(banner.heading)}</${headingTag}>
            <p class="fb-promo-subheading">${escapeHtml(banner.subheading)}</p>
          </div>
          <p class="fb-promo-desc">${escapeHtml(banner.description)}</p>
          <div class="fb-promo-cta-wrap">
            <a
              href="${escapeHtml(banner.ctaUrl)}"
              class="fb-promo-cta"
              ${isClone ? 'tabindex="-1"' : ""}
            >${escapeHtml(banner.ctaText)}</a>
          </div>
        </div>
        ${visualHtml}
      </article>`;
  }

  function initPromoCarousel() {
    const root = document.getElementById("fbPromoCarousel");
    if (!root) return;

    const banners = getActiveBanners();
    if (!banners.length) {
      const section = root.closest(".fb-promo-carousel-section");
      section?.classList.add("d-none");
      return;
    }

    const totalReal = banners.length;
    const viewport = root.querySelector(".fb-promo-viewport");
    const track = document.getElementById("fbPromoTrack");
    const dotsWrap = document.getElementById("fbPromoDots");
    const prevBtn = document.getElementById("fbPromoPrev");
    const nextBtn = document.getElementById("fbPromoNext");
    const liveStatus = document.getElementById("fbPromoStatus");

    if (!viewport || !track) return;

    const prefersReducedMotion = Boolean(
      global.matchMedia && global.matchMedia("(prefers-reduced-motion: reduce)").matches
    );

    const hasLoopClones = totalReal > 1;
    if (hasLoopClones) {
      const firstClone = renderSlideMarkup(banners[0], true, false);
      const lastClone = renderSlideMarkup(banners[totalReal - 1], true, false);
      track.innerHTML =
        lastClone +
        banners.map((b, idx) => renderSlideMarkup(b, false, idx === 0)).join("") +
        firstClone;
    } else {
      track.innerHTML = renderSlideMarkup(banners[0], false, true);
    }

    if (dotsWrap) {
      dotsWrap.innerHTML =
        totalReal > 1
          ? banners
              .map(
                (b, idx) => `
              <button
                type="button"
                class="fb-promo-dot ${idx === 0 ? "active" : ""}"
                data-promo-dot="${idx}"
                aria-label="Go to offer ${idx + 1}: ${escapeHtml(b.heading)}"
                aria-pressed="${idx === 0 ? "true" : "false"}"
              ></button>`
              )
              .join("")
          : "";
    }

    let trackIndex = hasLoopClones ? 1 : 0;
    let activeIndex = 0;
    let autoplayTimer = null;
    let snapFallbackTimer = null;
    let userPaused = prefersReducedMotion;
    let hoverOrFocusPaused = false;
    let lastTouchTime = 0;
    let isTransitioning = false;

    function applyTransform(animate) {
      const shouldAnimate = animate && !prefersReducedMotion;
      track.style.transition = shouldAnimate
        ? `transform ${TRANSITION_DURATION_MS}ms cubic-bezier(0.25, 0.8, 0.25, 1)`
        : "none";
      track.style.transform = `translate3d(-${trackIndex * 100}%, 0, 0)`;
    }

    function syncIndicators() {
      if (dotsWrap) {
        dotsWrap.querySelectorAll("[data-promo-dot]").forEach((dot, idx) => {
          const isActive = idx === activeIndex;
          dot.classList.toggle("active", isActive);
          dot.setAttribute("aria-pressed", isActive ? "true" : "false");
        });
      }

      if (liveStatus) {
        const current = banners[activeIndex];
        liveStatus.textContent = `Offer ${activeIndex + 1} of ${totalReal}: ${current.heading} ${current.subheading}`;
      }
    }

    function clearAutoplay() {
      if (autoplayTimer) {
        clearInterval(autoplayTimer);
        autoplayTimer = null;
      }
    }

    function startAutoplay() {
      clearAutoplay();
      if (totalReal <= 1 || userPaused || hoverOrFocusPaused || document.hidden) {
        return;
      }
      autoplayTimer = setInterval(() => {
        goNext();
      }, AUTOPLAY_INTERVAL_MS);
    }

    function settleBoundarySnap() {
      if (snapFallbackTimer) {
        clearTimeout(snapFallbackTimer);
        snapFallbackTimer = null;
      }
      if (!hasLoopClones) {
        isTransitioning = false;
        return;
      }
      if (trackIndex === 0) {
        trackIndex = totalReal;
        applyTransform(false);
      } else if (trackIndex === totalReal + 1) {
        trackIndex = 1;
        applyTransform(false);
      }
      isTransitioning = false;
    }

    function moveToTrackIndex(nextTrackIdx) {
      if (totalReal <= 1) return;
      if (isTransitioning) {
        settleBoundarySnap();
      }
      trackIndex = nextTrackIdx;
      activeIndex = hasLoopClones
        ? (nextTrackIdx - 1 + totalReal) % totalReal
        : 0;
      syncIndicators();

      if (prefersReducedMotion) {
        applyTransform(false);
        settleBoundarySnap();
        return;
      }

      isTransitioning = true;
      applyTransform(true);
      if (snapFallbackTimer) clearTimeout(snapFallbackTimer);
      snapFallbackTimer = setTimeout(settleBoundarySnap, TRANSITION_DURATION_MS + 60);
    }

    function goNext() {
      if (totalReal <= 1) return;
      moveToTrackIndex(trackIndex + 1);
    }

    function goPrev() {
      if (totalReal <= 1) return;
      moveToTrackIndex(trackIndex - 1);
    }

    function goToSlide(realIdx) {
      if (realIdx < 0 || realIdx >= totalReal) return;
      const targetTrack = hasLoopClones ? realIdx + 1 : realIdx;
      if (targetTrack === trackIndex) return;
      moveToTrackIndex(targetTrack);
    }

    const ac = typeof global.AbortController === "function" ? new global.AbortController() : null;
    const listenerOpts = ac ? { signal: ac.signal } : undefined;
    const passiveOpts = ac ? { passive: true, signal: ac.signal } : { passive: true };

    track.addEventListener("transitionend", (event) => {
      if (event.target !== track) return;
      settleBoundarySnap();
    }, listenerOpts);

    prevBtn?.addEventListener("click", () => {
      goPrev();
      startAutoplay();
    }, listenerOpts);

    nextBtn?.addEventListener("click", () => {
      goNext();
      startAutoplay();
    }, listenerOpts);

    dotsWrap?.addEventListener("click", (event) => {
      const dot = event.target.closest("[data-promo-dot]");
      if (!dot) return;
      const idx = parseInt(dot.getAttribute("data-promo-dot"), 10);
      goToSlide(idx);
      startAutoplay();
    }, listenerOpts);

    root.addEventListener("mouseenter", (event) => {
      if (Date.now() - lastTouchTime < 1000) return;
      if (event?.sourceCapabilities?.firesTouchEvents) return;
      hoverOrFocusPaused = true;
      clearAutoplay();
    }, listenerOpts);

    root.addEventListener("mouseleave", () => {
      hoverOrFocusPaused = false;
      startAutoplay();
    }, listenerOpts);

    root.addEventListener("focusin", () => {
      hoverOrFocusPaused = true;
      clearAutoplay();
    }, listenerOpts);

    root.addEventListener("focusout", (event) => {
      const nextTarget = event.relatedTarget;
      if (!nextTarget || (typeof root.contains === "function" && !root.contains(nextTarget))) {
        hoverOrFocusPaused = false;
        startAutoplay();
      }
    }, listenerOpts);

    root.addEventListener("keydown", (event) => {
      if (event.key === "ArrowRight") {
        event.preventDefault();
        goNext();
        startAutoplay();
      } else if (event.key === "ArrowLeft") {
        event.preventDefault();
        goPrev();
        startAutoplay();
      }
    }, listenerOpts);

    // Touch swipe support (mobile)
    let touchStartX = 0;
    let touchStartY = 0;
    let isTrackingTouch = false;

    viewport.addEventListener(
      "touchstart",
      (event) => {
        const touch = event.touches?.[0];
        if (!touch) return;
        lastTouchTime = Date.now();
        touchStartX = touch.clientX;
        touchStartY = touch.clientY;
        isTrackingTouch = true;
        hoverOrFocusPaused = true;
        clearAutoplay();
      },
      passiveOpts
    );

    viewport.addEventListener(
      "touchend",
      (event) => {
        lastTouchTime = Date.now();
        if (!isTrackingTouch) return;
        isTrackingTouch = false;
        const touch = event.changedTouches?.[0];
        if (touch) {
          const dx = touch.clientX - touchStartX;
          const dy = touch.clientY - touchStartY;
          if (Math.abs(dx) >= SWIPE_THRESHOLD_PX && Math.abs(dx) > Math.abs(dy)) {
            if (dx < 0) goNext();
            else goPrev();
          }
        }
        hoverOrFocusPaused = false;
        startAutoplay();
      },
      passiveOpts
    );

    viewport.addEventListener(
      "touchcancel",
      () => {
        lastTouchTime = Date.now();
        isTrackingTouch = false;
        hoverOrFocusPaused = false;
        startAutoplay();
      },
      passiveOpts
    );

    function destroy() {
      clearAutoplay();
      if (snapFallbackTimer) {
        clearTimeout(snapFallbackTimer);
        snapFallbackTimer = null;
      }
      ac?.abort();
      if (visibilityHandler) {
        document.removeEventListener?.("visibilitychange", visibilityHandler);
      }
    }

    const visibilityHandler = () => {
      if (document.hidden) {
        clearAutoplay();
      } else {
        startAutoplay();
      }
    };
    document.addEventListener("visibilitychange", visibilityHandler);

    if (totalReal <= 1) {
      prevBtn?.classList.add("d-none");
      nextBtn?.classList.add("d-none");
    }

    applyTransform(false);
    syncIndicators();
    startAutoplay();

    return {
      getActiveIndex: () => activeIndex,
      getTotalSlides: () => totalReal,
      next: goNext,
      prev: goPrev,
      goTo: goToSlide,
      isPaused: () => userPaused || hoverOrFocusPaused || Boolean(document.hidden),
      destroy
    };
  }

  let activeTeardown = null;

  document.addEventListener("DOMContentLoaded", () => {
    if (typeof activeTeardown === "function") activeTeardown();
    const controller = initPromoCarousel();
    activeTeardown = controller?.destroy || null;
  });

  global.addEventListener("freshbowl:branch-changed", () => {
    const root = document.getElementById("fbPromoCarousel");
    if (!root) return;
    if (typeof activeTeardown === "function") {
      activeTeardown();
      activeTeardown = null;
    }
    const controller = initPromoCarousel();
    activeTeardown = controller?.destroy || null;
  });

  global.FreshBowlPromoBanners = {
    AUTOPLAY_INTERVAL_MS,
    PROMO_BANNERS,
    isBannerScheduledActive,
    getActiveBanners,
    initPromoCarousel
  };
})(window);
