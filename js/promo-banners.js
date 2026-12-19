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
      id: "monthly-combo-offer",
      eyebrow: "30-DAY SUBSCRIPTION OFFER",
      heading: "Healthy Breakfast.",
      subheading: "FREE Egg or Ragi Java!",
      description: "Choose your complimentary add-on with an eligible 30-day plan.",
      backgroundColor: "#EAF3D8",
      textColor: "#17251B",
      eyebrowColor: "#2E7D32",
      headingColor: "#075E20",
      subheadingColor: "#C62828",
      descriptionColor: "#2C4232",
      ctaBg: "#075E20",
      ctaColor: "#FFFFFF",
      ctaText: "Explore Plans →",
      ctaUrl: "subscription.html?duration=30",
      isDark: false,
      images: [
        { src: "img/products/oats-bowl-1.webp", alt: "Fresh Bowl Large Oats Bowl", role: "main" },
        { src: "img/products/boiled-egg-1.webp", alt: "Fresh Boiled Egg", role: "addon" },
        { src: "img/products/ragi-java-1.webp", alt: "Traditional Ragi Java", role: "addon" }
      ],
      displayOrder: 1,
      active: true,
      startDate: null,
      expiryDate: null
    },
    {
      id: "good-mood-good-food",
      eyebrow: "EAT HEALTHY • LIVE HEALTHY",
      heading: "Good Mood. Good Food.",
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
      displayOrder: 2,
      active: true,
      startDate: null,
      expiryDate: null
    },
    {
      id: "subscription-savings",
      eyebrow: "30 DAYS OF HEALTHY BREAKFAST",
      heading: "Save ₹200",
      subheading: "+ FREE Egg or Ragi Java",
      description: "Large Oats Bowl plan from ₹2,800 · Chocolate ₹3,600 · High Protein ₹4,000",
      backgroundColor: "#FFF1D4",
      textColor: "#17251B",
      eyebrowColor: "#075E20",
      headingColor: "#075E20",
      subheadingColor: "#C62828",
      descriptionColor: "#3B4A3E",
      ctaBg: "#075E20",
      ctaColor: "#FFFFFF",
      ctaText: "Subscribe Now →",
      ctaUrl: "subscription.html?duration=30#subscriptionPlansSection",
      isDark: false,
      images: [
        { src: "img/products/oats-bowl-1.webp", alt: "Large Oats Bowl 30-day plan", role: "main" },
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
      subheading: "Starting at ₹1,000",
      description: "Freshly prepared. One item every day.",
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
        { src: "img/products/oats-bowl-2.webp", alt: "Fresh Bowl Large Oats Bowl", role: "addon" },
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

    if (banner.id === "monthly-combo-offer") {
      return {
        ...banner,
        active: banner.active && offer30.active,
        subheading: offer30.addonTag ? `${offer30.addonTag}!` : banner.subheading,
        startDate: banner.startDate || offer30.startDate,
        expiryDate: banner.expiryDate || offer30.expiryDate
      };
    }

    if (banner.id === "subscription-savings") {
      const large = subApi.getPlanOfferInfo("large-oats-bowl", 30, referenceDate);
      const choco = subApi.getPlanOfferInfo("chocolate-oats-bowl", 30, referenceDate);
      const hp = subApi.getPlanOfferInfo("high-protein-oats-bowl", 30, referenceDate);
      const dynamicDesc =
        large?.basePrice && choco?.basePrice && hp?.basePrice
          ? `Large Oats Bowl plan from ${fmt(large.basePrice)} · Chocolate ${fmt(choco.basePrice)} · High Protein ${fmt(hp.basePrice)}`
          : banner.description;

      return {
        ...banner,
        active: banner.active && offer30.active,
        heading: offer30.savingsTag || banner.heading,
        subheading: offer30.addonTag ? `+ ${offer30.addonTag}` : banner.subheading,
        description: dynamicDesc,
        startDate: banner.startDate || offer30.startDate,
        expiryDate: banner.expiryDate || offer30.expiryDate
      };
    }

    if (banner.id === "fifteen-day-plans") {
      const pb15 = subApi.getPlanOfferInfo("pb-sandwich", 15, referenceDate);
      return {
        ...banner,
        subheading:
          typeof pb15?.basePrice === "number"
            ? `Starting at ${fmt(pb15.basePrice)}`
            : banner.subheading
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

  function renderSlideMarkup(banner, isClone = false) {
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

    const visualHtml = `
      <div class="fb-promo-visual" aria-hidden="${isClone ? "true" : "false"}">
        ${
          mainImg
            ? `<div class="fb-promo-img-main">
                 <img src="${escapeHtml(mainImg.src)}" alt="${escapeHtml(isClone ? "" : mainImg.alt)}" loading="eager" />
               </div>`
            : ""
        }
        ${
          sideImgs.length
            ? `<div class="fb-promo-img-addons">
                 ${sideImgs
                   .map(
                     (img) => `
                   <div class="fb-promo-img-addon">
                     <img src="${escapeHtml(img.src)}" alt="${escapeHtml(isClone ? "" : img.alt)}" loading="eager" />
                   </div>`
                   )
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
    const pauseBtn = document.getElementById("fbPromoPause");
    const liveStatus = document.getElementById("fbPromoStatus");

    if (!viewport || !track) return;

    const prefersReducedMotion = Boolean(
      global.matchMedia && global.matchMedia("(prefers-reduced-motion: reduce)").matches
    );

    const hasLoopClones = totalReal > 1;
    if (hasLoopClones) {
      const firstClone = renderSlideMarkup(banners[0], true);
      const lastClone = renderSlideMarkup(banners[totalReal - 1], true);
      track.innerHTML =
        lastClone +
        banners.map((b) => renderSlideMarkup(b, false)).join("") +
        firstClone;
    } else {
      track.innerHTML = renderSlideMarkup(banners[0], false);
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

    function syncPauseButton() {
      if (!pauseBtn) return;
      pauseBtn.setAttribute("aria-pressed", userPaused ? "true" : "false");
      pauseBtn.setAttribute(
        "aria-label",
        userPaused ? "Play promotional slideshow" : "Pause promotional slideshow"
      );
      pauseBtn.innerHTML = userPaused
        ? '<i class="fa-solid fa-play" aria-hidden="true"></i><span class="visually-hidden">Play</span>'
        : '<i class="fa-solid fa-pause" aria-hidden="true"></i><span class="visually-hidden">Pause</span>';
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

    track.addEventListener("transitionend", (event) => {
      if (event.target !== track) return;
      settleBoundarySnap();
    });

    prevBtn?.addEventListener("click", () => {
      goPrev();
      startAutoplay();
    });

    nextBtn?.addEventListener("click", () => {
      goNext();
      startAutoplay();
    });

    dotsWrap?.addEventListener("click", (event) => {
      const dot = event.target.closest("[data-promo-dot]");
      if (!dot) return;
      const idx = parseInt(dot.getAttribute("data-promo-dot"), 10);
      goToSlide(idx);
      startAutoplay();
    });

    pauseBtn?.addEventListener("click", () => {
      userPaused = !userPaused;
      syncPauseButton();
      if (userPaused) {
        clearAutoplay();
      } else {
        startAutoplay();
      }
    });

    root.addEventListener("mouseenter", () => {
      hoverOrFocusPaused = true;
      clearAutoplay();
    });

    root.addEventListener("mouseleave", () => {
      hoverOrFocusPaused = false;
      startAutoplay();
    });

    root.addEventListener("focusin", () => {
      hoverOrFocusPaused = true;
      clearAutoplay();
    });

    root.addEventListener("focusout", (event) => {
      const nextTarget = event.relatedTarget;
      if (!nextTarget || (typeof root.contains === "function" && !root.contains(nextTarget))) {
        hoverOrFocusPaused = false;
        startAutoplay();
      }
    });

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
    });

    // Touch swipe support (mobile)
    let touchStartX = 0;
    let touchStartY = 0;
    let isTrackingTouch = false;

    viewport.addEventListener(
      "touchstart",
      (event) => {
        const touch = event.touches?.[0];
        if (!touch) return;
        touchStartX = touch.clientX;
        touchStartY = touch.clientY;
        isTrackingTouch = true;
        hoverOrFocusPaused = true;
        clearAutoplay();
      },
      { passive: true }
    );

    viewport.addEventListener(
      "touchend",
      (event) => {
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
      { passive: true }
    );

    viewport.addEventListener(
      "touchcancel",
      () => {
        isTrackingTouch = false;
        hoverOrFocusPaused = false;
        startAutoplay();
      },
      { passive: true }
    );

    document.addEventListener("visibilitychange", () => {
      if (document.hidden) {
        clearAutoplay();
      } else {
        startAutoplay();
      }
    });

    if (totalReal <= 1) {
      prevBtn?.classList.add("d-none");
      nextBtn?.classList.add("d-none");
      pauseBtn?.classList.add("d-none");
    }

    applyTransform(false);
    syncIndicators();
    syncPauseButton();
    startAutoplay();

    return {
      getActiveIndex: () => activeIndex,
      getTotalSlides: () => totalReal,
      next: goNext,
      prev: goPrev,
      goTo: goToSlide,
      isPaused: () => userPaused || hoverOrFocusPaused || Boolean(document.hidden),
      togglePause: () => pauseBtn?.click()
    };
  }

  document.addEventListener("DOMContentLoaded", () => {
    initPromoCarousel();
  });

  global.FreshBowlPromoBanners = {
    AUTOPLAY_INTERVAL_MS,
    PROMO_BANNERS,
    isBannerScheduledActive,
    getActiveBanners,
    initPromoCarousel
  };
})(window);
