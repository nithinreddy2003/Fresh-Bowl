/**
 * Fresh Bowl™ — WhatsApp Order & Enquiry Integration
 * Dynamically formats order/enquiry messages and routes to the selected branch's WhatsApp number.
 */
(function (global) {
  "use strict";

  function cleanValue(val) {
    return typeof val === "string" ? val.trim() : "";
  }

  function getDeliveryLines(branch, distanceChoice, subtotal) {
    const rupees = global.FreshBowlProducts.formatRupees;
    if (distanceChoice === "within-3km") {
      return {
        deliveryText: "Delivery: Free within 3 KM,\nsubject to branch confirmation.",
        totalText: `*Estimated Total: ${rupees(subtotal)}*`
      };
    }
    if (distanceChoice === "outside-3km") {
      return {
        deliveryText: `Delivery: Outside 3 KM — delivery availability\nand charges will be confirmed by ${branch.name} branch.`,
        totalText: `*Estimated Total: ${rupees(subtotal)} + delivery charges (to be confirmed)*`
      };
    }
    return {
      deliveryText: `Delivery: Distance not sure — free within 3 KM,\notherwise confirmed by ${branch.name} branch.`,
      totalText: `*Estimated Total: ${rupees(subtotal)} (subject to branch confirmation)*`
    };
  }

  function buildOrderMessage({ branch, summary, customer }) {
    const rupees = global.FreshBowlProducts.formatRupees;
    const itemLines = summary.items
      .map((item, idx) => {
        return `${idx + 1}. ${item.product.name}\n   ${rupees(item.unitPrice)} × ${item.qty} = ${rupees(item.subtotal)}`;
      })
      .join("\n\n");

    const { deliveryText, totalText } = getDeliveryLines(
      branch,
      customer.distance,
      summary.subtotal
    );

    const deliveryDetailLines = [
      `Area: ${cleanValue(customer.area)}`,
      `Address: ${cleanValue(customer.address)}`
    ];

    const landmark = cleanValue(customer.landmark);
    if (landmark) {
      deliveryDetailLines.push(`Landmark: ${landmark}`);
    }

    const mapsLink = cleanValue(customer.mapsLink);
    if (mapsLink) {
      deliveryDetailLines.push(`Location: ${mapsLink}`);
    }

    const blocks = [
      "🥗 *FRESH BOWL™ – NEW ORDER*",
      `📍 *Branch:* ${branch.name}`,
      `👤 *CUSTOMER DETAILS*\n\nName: ${cleanValue(customer.name)}\nMobile: ${cleanValue(customer.mobile)}`,
      `🛒 *ORDER DETAILS*\n\n${itemLines}`,
      "━━━━━━━━━━━━━━━━━━",
      `Total Quantity: ${summary.totalQty}\nFood Subtotal: ${rupees(summary.subtotal)}\n\n${deliveryText}\n\n${totalText}`,
      "━━━━━━━━━━━━━━━━━━",
      `🏠 *DELIVERY DETAILS*\n\n${deliveryDetailLines.join("\n")}`
    ];

    const instructions = cleanValue(customer.instructions);
    if (instructions) {
      blocks.push(`📝 *SPECIAL INSTRUCTIONS*\n\n${instructions}`);
    }

    blocks.push(
      "Please confirm my order, delivery\navailability and payment details.\n\nThank you! 💚\nFresh Bowl™\nEat Healthy • Live Healthy"
    );

    return blocks.join("\n\n");
  }

  function getWhatsAppUrl(branchId, message) {
    const branch = global.FreshBowlBranches.getById(branchId);
    if (!branch) return null;
    if (!message) {
      return `https://wa.me/${branch.whatsapp}`;
    }
    return `https://wa.me/${branch.whatsapp}?text=${encodeURIComponent(message)}`;
  }

  function getOrderWhatsAppUrl({ branchId, customer }) {
    const branch = global.FreshBowlBranches.getById(branchId);
    if (!branch) return null;
    const summary = global.FreshBowlCart.getSummary(branch.id);
    if (!summary.items.length || summary.hasUnavailable) return null;

    const message = buildOrderMessage({ branch, summary, customer });
    return {
      branch,
      message,
      url: `https://wa.me/${branch.whatsapp}?text=${encodeURIComponent(message)}`
    };
  }

  function buildEnquiryMessage({ branch, name, mobile, message }) {
    const lines = [
      "🥗 *FRESH BOWL™ – ENQUIRY*",
      `📍 *Branch:* ${branch.name}`,
      `Name: ${cleanValue(name)}`
    ];
    if (cleanValue(mobile)) {
      lines.push(`Mobile: ${cleanValue(mobile)}`);
    }
    lines.push("", "*Message:*", cleanValue(message), "", "Fresh Bowl™ — Eat Healthy • Live Healthy");
    return lines.join("\n");
  }

  function getEnquiryWhatsAppUrl({ branchId, name, mobile, message }) {
    const branch = global.FreshBowlBranches.getById(branchId);
    if (!branch) return null;
    const text = buildEnquiryMessage({ branch, name, mobile, message });
    return `https://wa.me/${branch.whatsapp}?text=${encodeURIComponent(text)}`;
  }

  global.FreshBowlWhatsApp = {
    buildOrderMessage,
    getWhatsAppUrl,
    getOrderWhatsAppUrl,
    buildEnquiryMessage,
    getEnquiryWhatsAppUrl
  };
})(window);
