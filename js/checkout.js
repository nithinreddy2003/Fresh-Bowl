/**
 * Fresh Bowl™ — Checkout Page Controller
 * Manages branch selection, Indian mobile validation, geolocation helper, distance validation,
 * sticky order summary, mobile sticky CTA, unavailable-item resolution, and WhatsApp order handoff.
 */
(function (global) {
  "use strict";

  function validateIndianMobile(raw) {
    if (typeof raw !== "string") return { valid: false, formatted: "" };
    const cleaned = raw.replace(/[\s\-()]/g, "");
    let digits = cleaned;
    if (digits.startsWith("+91")) {
      digits = digits.slice(3);
    } else if (digits.startsWith("91") && digits.length === 12) {
      digits = digits.slice(2);
    } else if (digits.startsWith("0") && digits.length === 11) {
      digits = digits.slice(1);
    }
    if (!/^[6-9]\d{9}$/.test(digits)) {
      return { valid: false, formatted: "" };
    }
    return { valid: true, formatted: `+91 ${digits}` };
  }

  function validateOptionalMapsLink(raw) {
    const val = (raw || "").trim();
    if (!val) return true;
    try {
      const parsed = new URL(val);
      return parsed.protocol === "http:" || parsed.protocol === "https:";
    } catch (err) {
      return false;
    }
  }

  function getSelectedDistance() {
    return document.querySelector('input[name="deliveryDistance"]:checked')?.value || "";
  }

  function getCheckoutDeliveryStatus({ branchSelected, subtotal, minSubtotal, maxSubtotal, distanceChoice }) {
    const minOrder = global.FreshBowlCart?.FREE_DELIVERY_MIN_ORDER || 100;
    const effectiveKnown = branchSelected || minSubtotal === maxSubtotal;
    const effectiveSub = branchSelected ? subtotal : minSubtotal;

    if (effectiveKnown && effectiveSub < minOrder) {
      return {
        statusText: "Delivery to be confirmed on WhatsApp",
        secondaryText: "Orders below ₹100 are accepted. Free delivery applies on ₹100+ within 3 KM.",
        totalLabel: "Total",
        pendingDeliveryNote: "Delivery charges to be confirmed on WhatsApp.",
        isEstimated: true,
        isFree: false
      };
    }

    if (!branchSelected) {
      return {
        statusText: "Delivery to be confirmed on WhatsApp",
        secondaryText: "Select your delivery branch and distance to check eligibility.",
        totalLabel: "Total",
        pendingDeliveryNote: "Delivery charges to be confirmed on WhatsApp.",
        isEstimated: true,
        isFree: false
      };
    }

    if (!distanceChoice) {
      return {
        statusText: "Delivery to be confirmed on WhatsApp",
        secondaryText: "Select your distance from the branch above to check free delivery eligibility.",
        totalLabel: "Total",
        pendingDeliveryNote: "Delivery charges to be confirmed on WhatsApp.",
        isEstimated: true,
        isFree: false
      };
    }

    if (distanceChoice === "within-3km") {
      return {
        statusText: "Eligible for free delivery",
        secondaryText: "Free within 3 KM (subject to location confirmation on WhatsApp).",
        totalLabel: "Total",
        pendingDeliveryNote: "",
        isEstimated: false,
        isFree: true
      };
    }

    if (distanceChoice === "outside-3km") {
      return {
        statusText: "Delivery charges to be confirmed on WhatsApp",
        secondaryText: "Free delivery applies within 3 KM of the branch.",
        totalLabel: "Total",
        pendingDeliveryNote: "Delivery charges to be confirmed on WhatsApp.",
        isEstimated: true,
        isFree: false
      };
    }

    return {
      statusText: "Delivery to be confirmed on WhatsApp",
      secondaryText: "Branch team will confirm distance and delivery details on WhatsApp.",
      totalLabel: "Total",
      pendingDeliveryNote: "Delivery charges to be confirmed on WhatsApp.",
      isEstimated: true,
      isFree: false
    };
  }

  function renderBranchSelectorCards() {
    const wrap = document.getElementById("checkoutBranchCards");
    if (!wrap) return;
    const escapeHtml = global.FreshBowlUI.escapeHtml;
    const selectedId = global.FreshBowlBranches.getSelectedId();
    const branches = global.FreshBowlBranches.getAll();

    wrap.innerHTML = branches
      .map((branch) => {
        const active = branch.id === selectedId;
        return `
          <button
            type="button"
            role="radio"
            aria-checked="${active ? "true" : "false"}"
            class="fb-sub-branch-card ${active ? "active" : ""}"
            data-checkout-branch="${escapeHtml(branch.id)}"
          >
            <span class="fb-sub-branch-check" aria-hidden="true">
              <i class="fa-solid fa-check"></i>
            </span>
            <img src="${escapeHtml(branch.logo)}" alt="Fresh Bowl ${escapeHtml(branch.name)} logo" class="fb-sub-branch-logo" />
            <div class="fb-sub-branch-info">
              <strong class="fb-sub-branch-name">${escapeHtml(branch.name)}</strong>
              <small class="fb-sub-branch-phone"><i class="fa-solid fa-phone me-1"></i>${escapeHtml(branch.phone)}</small>
            </div>
          </button>`;
      })
      .join("");
  }

  function syncCheckoutStickyOffset() {
    const summaryCard = document.getElementById("checkoutSummaryCard");
    if (!summaryCard || typeof document.querySelector !== "function") return;
    const header = document.querySelector(".site-header");
    const headerHeight =
      header && typeof header.getBoundingClientRect === "function"
        ? Math.ceil(header.getBoundingClientRect().height)
        : 112;
    const topPx = Math.max(72, headerHeight + 16);
    summaryCard.style.setProperty("--fb-checkout-sticky-top", `${topPx}px`);
  }

  function updateDistanceBranchContext() {
    const branch = global.FreshBowlBranches.getSelected();
    const labelEl = document.getElementById("checkoutDistanceLabel");
    const hintEl = document.getElementById("checkoutDistanceBranchHint");
    const selectedDistance = getSelectedDistance();

    if (labelEl) {
      labelEl.textContent = branch
        ? `Distance from ${branch.name} *`
        : "Distance from Selected Branch *";
    }

    if (hintEl) {
      if (branch && selectedDistance) {
        hintEl.textContent = `Distance measured from ${branch.name}. Confirm this applies to ${branch.name}; orders below ₹100 are accepted.`;
      } else if (branch) {
        hintEl.textContent = `Select your distance from ${branch.name}. Free delivery applies within 3 KM on orders ₹100+.`;
      } else {
        hintEl.textContent = "Select your branch and distance. Orders below ₹100 are accepted — delivery is confirmed on WhatsApp.";
      }
    }
  }

  function renderCheckoutSummary() {
    const emptyState = document.getElementById("checkoutEmptyState");
    const contentWrap = document.getElementById("checkoutContent");
    const itemsWrap = document.getElementById("checkoutItems");
    const warningWrap = document.getElementById("checkoutAvailabilityAlert");
    const placeOrderBtn = document.getElementById("placeOrderWhatsApp");
    const stickyBar = document.getElementById("checkoutMobileStickyBar");
    const stickyLabel = document.getElementById("checkoutStickyLabel");
    const stickyTotal = document.getElementById("checkoutStickyTotal");
    const stickyPendingNoteEl = document.getElementById("checkoutStickyPendingNote");
    const stickyBtn = document.getElementById("checkoutStickyPlaceOrderBtn");
    const branchLabel = document.getElementById("checkoutSelectedBranch");
    const totalQtyEl = document.getElementById("checkoutTotalQty");
    const subtotalEl = document.getElementById("checkoutSubtotal");
    const deliveryEl = document.getElementById("checkoutDelivery");
    const deliverySubEl = document.getElementById("checkoutDeliverySub");
    const totalLabelEl = document.getElementById("checkoutTotalLabel");
    const totalEl = document.getElementById("checkoutTotal");
    const pendingNoteEl = document.getElementById("checkoutPendingDeliveryNote");

    if (!itemsWrap) return;

    const escapeHtml = global.FreshBowlUI.escapeHtml;
    const rupees = global.FreshBowlProducts.formatRupees;
    const summary = global.FreshBowlCart.getSummary();

    if (!summary.items.length) {
      emptyState?.classList.remove("d-none");
      contentWrap?.classList.add("d-none");
      stickyBar?.classList.add("d-none");
      document.body?.classList?.remove("has-checkout-sticky");
      return;
    }

    emptyState?.classList.add("d-none");
    contentWrap?.classList.remove("d-none");
    stickyBar?.classList.remove("d-none");
    document.body?.classList?.add("has-checkout-sticky");

    if (branchLabel) {
      branchLabel.textContent = summary.branch
        ? summary.branch.name
        : "Not selected (choose above)";
    }

    if (warningWrap) {
      if (summary.hasUnavailable && summary.branch) {
        const names = summary.unavailableItems.map((i) => i.product.name).join(", ");
        const firstUnavailableId = summary.unavailableItems[0].id;
        warningWrap.classList.remove("d-none");
        warningWrap.innerHTML = `
          <div class="d-flex flex-column gap-2">
            <div>
              <strong><i class="fa-solid fa-triangle-exclamation me-2"></i>Branch Availability Notice</strong>
              <p class="mb-0 mt-1">${escapeHtml(names)} is currently not listed at our ${escapeHtml(summary.branch.name)} branch. Please remove this item or select SR Nagar to continue.</p>
            </div>
            <div class="d-flex flex-wrap gap-2">
              <button type="button" class="btn btn-sm btn-outline-danger js-checkout-remove-item" data-remove-id="${escapeHtml(firstUnavailableId)}">
                Remove ${escapeHtml(names)}
              </button>
              <button type="button" class="btn btn-sm btn-primary-custom js-checkout-switch-sr">
                Switch to SR Nagar
              </button>
            </div>
          </div>`;
      } else {
        warningWrap.classList.add("d-none");
        warningWrap.innerHTML = "";
      }
    }

    itemsWrap.innerHTML = summary.items
      .map((item) => {
        let unitText = "";
        let lineTotalText = "";

        if (summary.branchSelected) {
          if (!item.available) {
            unitText = `Not listed at ${summary.branch.name}`;
            lineTotalText = "Unavailable";
          } else {
            unitText = `${rupees(item.unitPrice)} × ${item.qty}`;
            lineTotalText = rupees(item.subtotal);
          }
        } else if (item.unitPrice !== null) {
          unitText = `${rupees(item.unitPrice)} × ${item.qty}`;
          lineTotalText = rupees(item.subtotal);
        } else {
          unitText = `${rupees(item.minPrice)}–${rupees(item.maxPrice)} × ${item.qty}`;
          lineTotalText = `${rupees(item.minSubtotal)}–${rupees(item.maxSubtotal)}`;
        }

        return `
          <div class="checkout-item ${item.available ? "" : "is-unavailable"}">
            <img src="${escapeHtml(item.product.images[0])}" alt="${escapeHtml(item.product.name)}" />
            <div class="checkout-item-info">
              <strong>${escapeHtml(item.product.name)}</strong>
              <span>${escapeHtml(unitText)}</span>
            </div>
            <div class="checkout-item-price">${escapeHtml(lineTotalText)}</div>
          </div>`;
      })
      .join("");

    if (totalQtyEl) totalQtyEl.textContent = String(summary.totalQty);

    const distanceChoice = getSelectedDistance();
    const deliveryInfo = getCheckoutDeliveryStatus({
      branchSelected: summary.branchSelected,
      subtotal: summary.subtotal,
      minSubtotal: summary.minSubtotal,
      maxSubtotal: summary.maxSubtotal,
      distanceChoice
    });

    if (deliveryEl) {
      deliveryEl.textContent = deliveryInfo.statusText;
      deliveryEl.classList.toggle("text-success", deliveryInfo.isFree);
    }
    if (deliverySubEl) {
      deliverySubEl.textContent = deliveryInfo.secondaryText;
    }
    if (totalLabelEl) {
      totalLabelEl.textContent = deliveryInfo.totalLabel;
    }

    let displayTotal = "";
    if (summary.branchSelected) {
      if (subtotalEl) subtotalEl.textContent = rupees(summary.subtotal);
      displayTotal = rupees(summary.subtotal);
    } else {
      const rangeText =
        summary.minSubtotal === summary.maxSubtotal
          ? rupees(summary.minSubtotal)
          : `${rupees(summary.minSubtotal)} – ${rupees(summary.maxSubtotal)}`;
      if (subtotalEl) subtotalEl.textContent = rangeText;
      displayTotal = rangeText;
    }

    if (totalEl) totalEl.textContent = displayTotal;
    if (stickyLabel) stickyLabel.textContent = deliveryInfo.totalLabel;
    if (stickyTotal) stickyTotal.textContent = displayTotal;

    const hasPendingNote = Boolean(deliveryInfo.pendingDeliveryNote);
    if (pendingNoteEl) {
      pendingNoteEl.textContent = deliveryInfo.pendingDeliveryNote;
      pendingNoteEl.classList.toggle("d-none", !hasPendingNote);
    }
    if (stickyPendingNoteEl) {
      stickyPendingNoteEl.textContent = deliveryInfo.pendingDeliveryNote;
      stickyPendingNoteEl.classList.toggle("d-none", !hasPendingNote);
    }

    const blocked = !summary.branchSelected || summary.hasUnavailable;
    if (placeOrderBtn) placeOrderBtn.disabled = blocked;
    if (stickyBtn) stickyBtn.disabled = blocked;
  }

  function clearFieldError(el) {
    el?.classList.remove("is-invalid");
  }

  function setFieldError(el, message) {
    if (!el) return;
    el.classList.add("is-invalid");
    const feedback = el.parentElement?.querySelector(".invalid-feedback");
    if (feedback && message) {
      feedback.textContent = message;
    }
  }

  function initGeolocationButton(mapsInput) {
    const btn = document.getElementById("useCurrentLocationBtn");
    const feedbackEl = document.getElementById("mapsLocationFeedback");
    if (!btn || !mapsInput) return;

    function setFeedback(text, isError = false) {
      if (!feedbackEl) return;
      feedbackEl.textContent = text;
      feedbackEl.classList.toggle("text-danger", isError);
      feedbackEl.classList.toggle("text-success", !isError && Boolean(text));
      feedbackEl.classList.toggle("text-muted", !isError && !text);
    }

    btn.addEventListener("click", () => {
      const geo = global.navigator?.geolocation;
      if (!geo || typeof geo.getCurrentPosition !== "function") {
        setFeedback(
          "Location sharing is not supported on this browser. You can paste a Google Maps link manually.",
          true
        );
        global.FreshBowlUI.showToast(
          "Location is unavailable in this browser. Please enter a link manually if needed.",
          "warning"
        );
        return;
      }

      const origHtml = btn.innerHTML;
      btn.disabled = true;
      btn.innerHTML = '<i class="fa-solid fa-spinner fa-spin me-1"></i>Getting Location...';
      setFeedback("Requesting your current location...", false);

      geo.getCurrentPosition(
        (pos) => {
          btn.disabled = false;
          btn.innerHTML = origHtml;
          const lat = pos?.coords?.latitude;
          const lng = pos?.coords?.longitude;
          if (typeof lat !== "number" || typeof lng !== "number") {
            setFeedback(
              "Could not read coordinates. You can paste a Google Maps link manually.",
              true
            );
            return;
          }
          mapsInput.value = `https://www.google.com/maps?q=${lat.toFixed(6)},${lng.toFixed(6)}`;
          clearFieldError(mapsInput);
          setFeedback(
            "Location link added. Please still select your distance from the branch above.",
            false
          );
          global.FreshBowlUI.showToast("Google Maps location link added.", "success");
        },
        (err) => {
          btn.disabled = false;
          btn.innerHTML = origHtml;
          let msg = "Unable to detect your location. You can paste a Google Maps link manually.";
          if (err && err.code === 1) {
            msg =
              "Location permission denied. You can paste a Google Maps link manually or continue without it.";
          } else if (err && err.code === 3) {
            msg =
              "Location request timed out. Please try again or paste a Google Maps link manually.";
          }
          setFeedback(msg, true);
          global.FreshBowlUI.showToast(msg, "warning");
        },
        {
          enableHighAccuracy: true,
          timeout: 10000,
          maximumAge: 60000
        }
      );
    });
  }

  function initCheckoutPage() {
    if (!document.getElementById("checkoutContent")) return;

    syncCheckoutStickyOffset();
    renderBranchSelectorCards();
    updateDistanceBranchContext();
    renderCheckoutSummary();

    global.addEventListener("resize", syncCheckoutStickyOffset, { passive: true });

    document.addEventListener("click", (event) => {
      const branchBtn = event.target.closest("[data-checkout-branch]");
      if (branchBtn) {
        const branchId = branchBtn.getAttribute("data-checkout-branch");
        const branch = global.FreshBowlBranches.setSelected(branchId);
        if (branch) {
          global.FreshBowlUI.showToast(
            `Branch set to ${branch.name}. Prices updated.`,
            "success"
          );
        }
        return;
      }

      const removeBtn = event.target.closest(".js-checkout-remove-item");
      if (removeBtn) {
        const id = removeBtn.getAttribute("data-remove-id");
        global.FreshBowlCart.removeItem(id);
        global.FreshBowlUI.showToast("Item removed from cart.", "success");
        return;
      }

      const switchSrBtn = event.target.closest(".js-checkout-switch-sr");
      if (switchSrBtn) {
        global.FreshBowlBranches.setSelected("sr-nagar");
        global.FreshBowlUI.showToast("Switched branch to SR Nagar.", "success");
      }
    });

    document
      .querySelectorAll('input[name="deliveryDistance"]')
      .forEach((radio) => {
        radio.addEventListener("change", () => {
          document.getElementById("checkoutDistanceError")?.classList.add("d-none");
          document.getElementById("checkoutDistanceGroup")?.classList.remove("is-invalid-group");
          updateDistanceBranchContext();
          renderCheckoutSummary();
        });
      });

    global.addEventListener("freshbowl:branch-changed", () => {
      renderBranchSelectorCards();
      updateDistanceBranchContext();
      renderCheckoutSummary();
      document.getElementById("checkoutBranchError")?.classList.add("d-none");
    });

    global.addEventListener("freshbowl:cart-changed", () => {
      renderCheckoutSummary();
    });

    const form = document.getElementById("checkoutForm");
    if (!form) return;

    const fields = {
      name: document.getElementById("custName"),
      mobile: document.getElementById("custMobile"),
      area: document.getElementById("custArea"),
      address: document.getElementById("custAddress"),
      landmark: document.getElementById("custLandmark"),
      mapsLink: document.getElementById("custMapsLink"),
      instructions: document.getElementById("custInstructions")
    };

    initGeolocationButton(fields.mapsLink);

    Object.values(fields).forEach((el) => {
      el?.addEventListener("input", () => clearFieldError(el));
    });

    document.getElementById("checkoutStickyPlaceOrderBtn")?.addEventListener("click", () => {
      if (typeof form.requestSubmit === "function") {
        form.requestSubmit();
      } else {
        form.dispatchEvent(new global.CustomEvent("submit", { cancelable: true }));
      }
    });

    form.addEventListener("submit", (event) => {
      event.preventDefault();

      const branch = global.FreshBowlBranches.getSelected();
      const branchError = document.getElementById("checkoutBranchError");
      let valid = true;

      if (!branch) {
        branchError?.classList.remove("d-none");
        document
          .getElementById("checkoutBranchSection")
          ?.scrollIntoView({ behavior: "smooth", block: "center" });
        global.FreshBowlUI.showToast(
          "Please select SR Nagar or Pragathi Nagar before ordering.",
          "warning"
        );
        return;
      }
      branchError?.classList.add("d-none");

      const summary = global.FreshBowlCart.getSummary(branch.id);
      if (!summary.items.length) {
        renderCheckoutSummary();
        return;
      }

      if (summary.hasUnavailable) {
        document
          .getElementById("checkoutAvailabilityAlert")
          ?.scrollIntoView({ behavior: "smooth", block: "center" });
        global.FreshBowlUI.showToast(
          "Please resolve unavailable items before continuing.",
          "warning"
        );
        return;
      }

      const nameVal = (fields.name?.value || "").trim();
      if (nameVal.length < 2) {
        setFieldError(fields.name, "Please enter your full name.");
        valid = false;
      }

      const mobileCheck = validateIndianMobile(fields.mobile?.value || "");
      if (!mobileCheck.valid) {
        setFieldError(
          fields.mobile,
          "Enter a valid 10-digit Indian mobile number (with or without +91)."
        );
        valid = false;
      }

      const areaVal = (fields.area?.value || "").trim();
      if (areaVal.length < 2) {
        setFieldError(fields.area, "Please enter your delivery area or locality.");
        valid = false;
      }

      const addressVal = (fields.address?.value || "").trim();
      if (addressVal.length < 6) {
        setFieldError(
          fields.address,
          "Please enter your complete delivery address."
        );
        valid = false;
      }

      const distanceChoice = getSelectedDistance();
      const distanceError = document.getElementById("checkoutDistanceError");
      const distanceGroup = document.getElementById("checkoutDistanceGroup");
      if (!distanceChoice) {
        distanceError?.classList.remove("d-none");
        distanceGroup?.classList.add("is-invalid-group");
        valid = false;
      } else {
        distanceError?.classList.add("d-none");
        distanceGroup?.classList.remove("is-invalid-group");
      }

      if (!validateOptionalMapsLink(fields.mapsLink?.value || "")) {
        setFieldError(
          fields.mapsLink,
          "Please enter a valid http/https Google Maps link or leave it blank."
        );
        valid = false;
      }

      if (!valid) {
        const firstInvalid = form.querySelector(".is-invalid");
        if (firstInvalid) {
          firstInvalid.focus();
        } else if (!distanceChoice) {
          distanceGroup?.scrollIntoView({ behavior: "smooth", block: "center" });
        }
        global.FreshBowlUI.showToast(
          !distanceChoice
            ? "Please complete required fields and select your delivery distance."
            : "Please complete all required delivery details.",
          "warning"
        );
        return;
      }

      const result = global.FreshBowlWhatsApp.getOrderWhatsAppUrl({
        branchId: branch.id,
        customer: {
          name: nameVal,
          mobile: mobileCheck.formatted,
          area: areaVal,
          address: addressVal,
          landmark: fields.landmark?.value || "",
          mapsLink: fields.mapsLink?.value || "",
          instructions: fields.instructions?.value || "",
          distance: distanceChoice
        }
      });

      if (!result) return;

      const noticeBox = document.getElementById("whatsappRedirectNotice");
      const retryLink = document.getElementById("whatsappRetryLink");
      const noticeBranchName = document.getElementById("noticeBranchName");
      const previewPre = document.getElementById("whatsappMessagePreview");

      if (noticeBranchName) noticeBranchName.textContent = result.branch.name;
      if (retryLink) {
        retryLink.href = result.url;
        if (!retryLink.dataset.waPendingBound) {
          retryLink.dataset.waPendingBound = "1";
          retryLink.addEventListener("click", () => {
            global.FreshBowlCart.markPendingWhatsAppCheckout(result.branch.id);
          });
        }
      }
      if (previewPre) previewPre.textContent = result.message;
      noticeBox?.classList.remove("d-none");
      noticeBox?.scrollIntoView({ behavior: "smooth", block: "nearest" });

      // Preserve cart when opening WhatsApp; flag pending return confirmation
      global.FreshBowlCart.markPendingWhatsAppCheckout(result.branch.id);
      global.FreshBowlUI?.armWhatsAppReturnCheck?.();

      const popup = global.open(result.url, "_blank", "noopener,noreferrer");
      if (!popup) {
        global.location.href = result.url;
      }
    });
  }

  global.FreshBowlCheckout = {
    validateIndianMobile,
    getCheckoutDeliveryStatus,
    initCheckoutPage
  };
})(window);
