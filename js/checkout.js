/**
 * Fresh Bowl™ — Checkout Page Controller
 * Manages branch selection, Indian mobile validation, unavailable-item resolution, order summary, and WhatsApp order handoff.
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
          <div class="col-md-6">
            <button
              type="button"
              class="fb-checkout-branch-card ${active ? "active" : ""}"
              data-checkout-branch="${escapeHtml(branch.id)}"
              aria-pressed="${active ? "true" : "false"}"
            >
              <img src="${escapeHtml(branch.logo)}" alt="Fresh Bowl ${escapeHtml(branch.name)} logo" class="fb-branch-logo-sm" />
              <div class="fb-checkout-branch-info">
                <div class="fb-checkout-branch-head">
                  <strong>${escapeHtml(branch.shortLabel)}</strong>
                  ${active ? '<span class="fb-selected-tag"><i class="fa-solid fa-check me-1"></i>Selected</span>' : ""}
                </div>
                <span>Phone: ${escapeHtml(branch.phone)}</span>
                <small><i class="fa-solid fa-motorcycle me-1"></i>Free delivery within 3 km</small>
              </div>
            </button>
          </div>`;
      })
      .join("");
  }

  function renderCheckoutSummary() {
    const emptyState = document.getElementById("checkoutEmptyState");
    const contentWrap = document.getElementById("checkoutContent");
    const itemsWrap = document.getElementById("checkoutItems");
    const warningWrap = document.getElementById("checkoutAvailabilityAlert");
    const placeOrderBtn = document.getElementById("placeOrderWhatsApp");
    const branchLabel = document.getElementById("checkoutSelectedBranch");
    const totalQtyEl = document.getElementById("checkoutTotalQty");
    const subtotalEl = document.getElementById("checkoutSubtotal");
    const deliveryEl = document.getElementById("checkoutDelivery");
    const totalEl = document.getElementById("checkoutTotal");

    if (!itemsWrap) return;

    const escapeHtml = global.FreshBowlUI.escapeHtml;
    const rupees = global.FreshBowlProducts.formatRupees;
    const summary = global.FreshBowlCart.getSummary();

    if (!summary.items.length) {
      emptyState?.classList.remove("d-none");
      contentWrap?.classList.add("d-none");
      return;
    }

    emptyState?.classList.add("d-none");
    contentWrap?.classList.remove("d-none");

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

    if (summary.branchSelected) {
      if (subtotalEl) subtotalEl.textContent = rupees(summary.subtotal);
      if (totalEl) {
        const distanceVal =
          document.querySelector('input[name="deliveryDistance"]:checked')?.value ||
          "within-3km";
        if (distanceVal === "outside-3km") {
          totalEl.textContent = `${rupees(summary.subtotal)} + delivery`;
        } else {
          totalEl.textContent = rupees(summary.subtotal);
        }
      }
      if (deliveryEl) {
        const distanceVal =
          document.querySelector('input[name="deliveryDistance"]:checked')?.value ||
          "within-3km";
        if (distanceVal === "within-3km") {
          deliveryEl.textContent = "Free within 3 km (branch confirms)";
        } else {
          deliveryEl.textContent =
            "Delivery availability & charges confirmed by branch";
        }
      }
    } else {
      const rangeText =
        summary.minSubtotal === summary.maxSubtotal
          ? rupees(summary.minSubtotal)
          : `${rupees(summary.minSubtotal)} – ${rupees(summary.maxSubtotal)} (est.)`;
      if (subtotalEl) subtotalEl.textContent = rangeText;
      if (deliveryEl) deliveryEl.textContent = "Select branch to confirm";
      if (totalEl) totalEl.textContent = rangeText;
    }

    if (placeOrderBtn) {
      const blocked = !summary.branchSelected || summary.hasUnavailable;
      placeOrderBtn.disabled = blocked;
    }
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

  function initCheckoutPage() {
    if (!document.getElementById("checkoutContent")) return;

    renderBranchSelectorCards();
    renderCheckoutSummary();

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
        radio.addEventListener("change", () => renderCheckoutSummary());
      });

    global.addEventListener("freshbowl:branch-changed", () => {
      renderBranchSelectorCards();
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

    Object.values(fields).forEach((el) => {
      el?.addEventListener("input", () => clearFieldError(el));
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

      if (!validateOptionalMapsLink(fields.mapsLink?.value || "")) {
        setFieldError(
          fields.mapsLink,
          "Please enter a valid http/https Google Maps link or leave it blank."
        );
        valid = false;
      }

      if (!valid) {
        const firstInvalid = form.querySelector(".is-invalid");
        firstInvalid?.focus();
        global.FreshBowlUI.showToast(
          "Please complete all required delivery details.",
          "warning"
        );
        return;
      }

      const distanceChoice =
        document.querySelector('input[name="deliveryDistance"]:checked')?.value ||
        "within-3km";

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
      if (retryLink) retryLink.href = result.url;
      if (previewPre) previewPre.textContent = result.message;
      noticeBox?.classList.remove("d-none");
      noticeBox?.scrollIntoView({ behavior: "smooth", block: "nearest" });

      const popup = global.open(result.url, "_blank", "noopener,noreferrer");
      if (!popup) {
        global.location.href = result.url;
      }
    });
  }

  global.FreshBowlCheckout = {
    validateIndianMobile,
    initCheckoutPage
  };
})(window);
