/**
 * Fresh Bowl™ — Branch Management
 * Centralized configuration and state for SR Nagar & Pragathi Nagar branches.
 */
(function (global) {
  "use strict";

  const STORAGE_KEY = "freshBowlSelectedBranch";

  const BRANCHES = {
    "sr-nagar": {
      id: "sr-nagar",
      name: "SR Nagar",
      shortLabel: "Near SR Nagar",
      phone: "9392438030",
      secondaryPhone: "9705202372",
      internationalPhone: "+919392438030",
      secondaryInternationalPhone: "+919705202372",
      whatsapp: "919392438030",
      secondaryWhatsapp: "919705202372",
      whatsappUrl: "https://wa.me/919392438030",
      googleMapsUrl: "https://maps.app.goo.gl/ZdhHLAdAdscFgfvBA",
      instagramUrl: "https://www.instagram.com/freshbowl_srnagar/",
      instagramHandle: "@freshbowl_srnagar",
      deliveryRadiusKm: 3,
      freeDeliveryMinOrder: 100,
      deliveryText: "Free home delivery within 3 km (minimum purchase ₹100).",
      logo: "img/logos/fresh-bowl-sr-nagar.webp",
      tagline: "Eat Healthy • Live Healthy",
      locationLabel: "SR Nagar Metro Station, TVS Showroom Front",
      subscriptionTitle: "SR Nagar Monthly Subscriptions",
      contactName: "Rajashekhar",
      contactDisplay: "Rajashekhar – 9392438030 / 9705202372"
    },
    "pragathi-nagar": {
      id: "pragathi-nagar",
      name: "Pragathi Nagar",
      shortLabel: "Near Pragathi Nagar",
      phone: "7286999773",
      internationalPhone: "+917286999773",
      whatsapp: "917286999773",
      whatsappUrl: "https://wa.me/917286999773",
      googleMapsUrl: "https://maps.app.goo.gl/n1CdLDZXA29bnvwU9",
      instagramUrl: "https://www.instagram.com/freshbowl_pragathinagar/",
      instagramHandle: "@freshbowl_pragathinagar",
      deliveryRadiusKm: 3,
      freeDeliveryMinOrder: 100,
      deliveryText: "Free home delivery within 3 km (minimum purchase ₹100).",
      logo: "img/logos/fresh-bowl-pragathi-nagar.webp",
      tagline: "Wholesome Meals • Fresh Fruits • Better You",
      locationLabel: "Pragathi Nagar",
      subscriptionTitle: "Pragathi Nagar Monthly Subscriptions",
      contactName: "Pragathi Nagar Branch",
      contactDisplay: "7286999773"
    }
  };

  function getAll() {
    return Object.values(BRANCHES);
  }

  function getById(branchId) {
    if (!branchId || typeof branchId !== "string") return null;
    return BRANCHES[branchId] || null;
  }

  function getSelectedId() {
    try {
      const saved = global.localStorage.getItem(STORAGE_KEY);
      return saved && BRANCHES[saved] ? saved : null;
    } catch (err) {
      return null;
    }
  }

  function getSelected() {
    const id = getSelectedId();
    return id ? BRANCHES[id] : null;
  }

  function setSelected(branchId) {
    const branch = getById(branchId);
    try {
      if (branch) {
        global.localStorage.setItem(STORAGE_KEY, branch.id);
      } else {
        global.localStorage.removeItem(STORAGE_KEY);
      }
    } catch (err) {
      // Ignore storage quota/privacy mode errors
    }

    global.dispatchEvent(
      new CustomEvent("freshbowl:branch-changed", {
        detail: {
          branchId: branch ? branch.id : null,
          branch: branch
        }
      })
    );

    return branch;
  }

  function clearSelected() {
    return setSelected(null);
  }

  global.BRANCHES = BRANCHES;
  global.FreshBowlBranches = {
    BRANCHES,
    STORAGE_KEY,
    getAll,
    getById,
    getSelectedId,
    getSelected,
    setSelected,
    clearSelected
  };
})(window);
