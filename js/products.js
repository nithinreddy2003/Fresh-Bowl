/**
 * Fresh Bowl™ — Centralized Product Catalogue
 * Single source of truth for product details, ingredients, images, and branch-wise pricing.
 */
(function (global) {
  "use strict";

  const CATEGORIES = [
    { id: "all", label: "All Items" },
    { id: "healthy-bowls", label: "Healthy Bowls" },
    { id: "healthy-snacks", label: "Healthy Snacks" },
    { id: "healthy-drinks", label: "Healthy Drinks" }
  ];

  const PRODUCTS = [
    {
      id: "mini-oats-bowl",
      name: "Mini Oats Bowl",
      category: "healthy-bowls",
      categoryLabel: "Healthy Bowls",
      unitLabel: "",
      prices: {
        "sr-nagar": 59,
        "pragathi-nagar": 59
      },
      availability: {
        "sr-nagar": true,
        "pragathi-nagar": true
      },
      ingredients: [
        "Oats",
        "Milk",
        "Chia Seeds",
        "Banana",
        "Pomegranate",
        "Nuts & Dry Fruits",
        "Honey"
      ],
      allergens: ["Milk", "Tree Nuts"],
      nutrition: {
        protein: "16g Protein",
        calories: "350 kcal",
        serving: "Approximate per serving"
      },
      description:
        "A lighter serving of wholesome oats in milk, topped with chia seeds, fresh banana, pomegranate, nuts & dry fruits, and honey.",
      images: [
        "img/products/mini-oats-bowl-1.webp",
        "img/products/mini-oats-bowl-2.webp"
      ]
    },
    {
      id: "oats-bowl",
      name: "Large Oats Bowl",
      category: "healthy-bowls",
      categoryLabel: "Healthy Bowls",
      unitLabel: "",
      prices: {
        "sr-nagar": 99,
        "pragathi-nagar": 99
      },
      availability: {
        "sr-nagar": true,
        "pragathi-nagar": true
      },
      ingredients: [
        "Oats",
        "Milk",
        "Chia Seeds",
        "Banana",
        "Pomegranate",
        "Nuts & Dry Fruits",
        "Honey"
      ],
      allergens: ["Milk", "Tree Nuts"],
      nutrition: {
        protein: "23g Protein",
        calories: "500 kcal",
        serving: "Approximate per serving"
      },
      description:
        "Our classic generous portion of wholesome oats bowl prepared fresh with milk, chia seeds, sliced banana, pomegranate, nuts & dry fruits, and natural honey.",
      images: [
        "img/products/oats-bowl-1.webp",
        "img/products/oats-bowl-2.webp"
      ]
    },
    {
      id: "chocolate-oats-bowl",
      name: "Chocolate Oats Bowl",
      category: "healthy-bowls",
      categoryLabel: "Healthy Bowls",
      unitLabel: "",
      prices: {
        "sr-nagar": 129,
        "pragathi-nagar": 129
      },
      availability: {
        "sr-nagar": true,
        "pragathi-nagar": true
      },
      ingredients: [
        "Chocolate Oats",
        "Milk",
        "Chia Seeds",
        "Banana",
        "Pomegranate",
        "Nuts & Dry Fruits",
        "Honey"
      ],
      allergens: ["Milk", "Tree Nuts"],
      nutrition: {
        protein: "25g Protein",
        calories: "500 kcal",
        serving: "Approximate per serving"
      },
      description:
        "Rich chocolate oats blended with milk and finished with chia seeds, fresh banana, pomegranate, nuts & dry fruits, and honey.",
      images: [
        "img/products/chocolate-oats-bowl-1.webp",
        "img/products/chocolate-oats-bowl-2.webp"
      ]
    },
    {
      id: "high-protein-oats-bowl",
      name: "High Protein Oats Bowl",
      category: "healthy-bowls",
      categoryLabel: "Healthy Bowls",
      unitLabel: "",
      prices: {
        "sr-nagar": 139,
        "pragathi-nagar": 139
      },
      availability: {
        "sr-nagar": true,
        "pragathi-nagar": true
      },
      ingredients: [
        "MB Whey Protein",
        "Oats",
        "Milk",
        "Banana",
        "Apple",
        "Peanut Butter",
        "Chia Seeds",
        "Nuts & Dry Fruits",
        "Honey"
      ],
      allergens: ["Milk", "Peanuts", "Tree Nuts"],
      nutrition: {
        protein: "35g Protein",
        calories: "650 kcal",
        serving: "Approximate per serving"
      },
      description:
        "Filling oats paired with milk, creamy peanut butter, banana, crisp apple, chia seeds, nuts & dry fruits, and honey.",
      images: [
        "img/products/high-protein-oats-bowl-1.webp",
        "img/products/high-protein-oats-bowl-2.webp"
      ]
    },
    {
      id: "nutri-sandwich",
      name: "Nutri Sandwich",
      category: "healthy-snacks",
      categoryLabel: "Healthy Snacks",
      unitLabel: "",
      prices: {
        "sr-nagar": 69,
        "pragathi-nagar": 69
      },
      availability: {
        "sr-nagar": true,
        "pragathi-nagar": true
      },
      ingredients: [
        "2 Brown Bread Slices",
        "Peanut Butter",
        "Banana",
        "Apple",
        "Nuts & Dry Fruits",
        "Honey"
      ],
      allergens: ["Wheat (Gluten)", "Peanuts", "Tree Nuts"],
      nutrition: {
        protein: "18g Protein",
        calories: "350 kcal",
        serving: "Approximate per serving"
      },
      description:
        "Two brown bread slices layered with peanut butter, fresh banana, apple, crunchy nuts & dry fruits, and a touch of honey.",
      images: [
        "img/products/nutri-sandwich-1.webp",
        "img/products/nutri-sandwich-2.webp"
      ]
    },
    {
      id: "ragi-java",
      name: "Ragi Java",
      category: "healthy-drinks",
      categoryLabel: "Healthy Drinks",
      unitLabel: "",
      prices: {
        "sr-nagar": 29,
        "pragathi-nagar": 29
      },
      availability: {
        "sr-nagar": true,
        "pragathi-nagar": true
      },
      ingredients: ["Fresh Ragi Java"],
      allergens: [],
      nutrition: {
        protein: "3g Protein",
        calories: "120 kcal",
        serving: "Approximate per 200 ml serving"
      },
      description:
        "Traditional freshly prepared Ragi Java — a light, comforting, and wholesome daily drink.",
      images: [
        "img/products/ragi-java-1.webp",
        "img/products/ragi-java-2.webp"
      ]
    },
    {
      id: "boiled-egg",
      name: "Boiled Egg",
      category: "healthy-snacks",
      categoryLabel: "Healthy Snacks",
      unitLabel: "each",
      prices: {
        "sr-nagar": 15,
        "pragathi-nagar": 15
      },
      availability: {
        "sr-nagar": true,
        "pragathi-nagar": true
      },
      ingredients: ["1 Fresh Boiled Egg"],
      allergens: ["Eggs"],
      nutrition: {
        protein: "6g Protein",
        calories: "78 kcal",
        serving: "Approximate per 1 egg serving"
      },
      description:
        "Freshly boiled egg — a simple, clean, and convenient everyday snack or bowl add-on.",
      images: [
        "img/products/boiled-egg-1.webp",
        "img/products/boiled-egg-2.webp"
      ]
    }
  ];

  function getAll() {
    return PRODUCTS.slice();
  }

  function getById(id) {
    if (!id || typeof id !== "string") return null;
    return PRODUCTS.find((p) => p.id === id) || null;
  }

  function getCategories() {
    return CATEGORIES.slice();
  }

  function isAvailable(product, branchId) {
    if (!product) return false;
    if (!branchId) return true;
    return Boolean(product.availability && product.availability[branchId]);
  }

  function getBranchPrice(product, branchId) {
    if (!product || !branchId) return null;
    if (!isAvailable(product, branchId)) return null;
    const price = product.prices ? product.prices[branchId] : null;
    return typeof price === "number" ? price : null;
  }

  function getPriceBounds(product) {
    if (!product || !product.prices) return { min: 0, max: 0, srOnly: false };
    const values = Object.entries(product.prices)
      .filter(([bId, price]) => typeof price === "number" && product.availability[bId])
      .map(([, price]) => price);

    if (!values.length) return { min: 0, max: 0, srOnly: false };
    const min = Math.min(...values);
    const max = Math.max(...values);
    const srOnly =
      Boolean(product.availability["sr-nagar"]) &&
      !product.availability["pragathi-nagar"];
    return { min, max, srOnly };
  }

  function getMinPrice(product, branchId) {
    if (branchId) {
      const bp = getBranchPrice(product, branchId);
      if (bp !== null) return bp;
    }
    return getPriceBounds(product).min;
  }

  function formatRupees(amount) {
    return `₹${Number(amount).toLocaleString("en-IN")}`;
  }

  function formatPriceDisplay(product, branchId) {
    if (!product) return "";
    const unitSuffix = product.unitLabel ? ` ${product.unitLabel}` : "";

    if (branchId) {
      if (!isAvailable(product, branchId)) {
        const branch = global.FreshBowlBranches?.getById(branchId);
        return `Unavailable at ${branch ? branch.name : "selected branch"}`;
      }
      const price = getBranchPrice(product, branchId);
      return `${formatRupees(price)}${unitSuffix}`;
    }

    const { min, max, srOnly } = getPriceBounds(product);
    if (srOnly) {
      return `${formatRupees(min)} — SR Nagar Only`;
    }
    if (min !== max) {
      return `${formatRupees(min)} – ${formatRupees(max)}`;
    }
    return `${formatRupees(min)}${unitSuffix}`;
  }

  function getShortIngredients(product) {
    if (!product || !Array.isArray(product.ingredients)) return "";
    return product.ingredients.join(" • ");
  }

  function getRelated(productId, limit = 3) {
    const current = getById(productId);
    const others = PRODUCTS.filter((p) => p.id !== productId);
    if (!current) return others.slice(0, limit);
    const sameCat = others.filter((p) => p.category === current.category);
    const diffCat = others.filter((p) => p.category !== current.category);
    return sameCat.concat(diffCat).slice(0, limit);
  }

  global.FreshBowlProducts = {
    CATEGORIES,
    PRODUCTS,
    getAll,
    getById,
    getCategories,
    isAvailable,
    getBranchPrice,
    getPriceBounds,
    getMinPrice,
    formatRupees,
    formatPriceDisplay,
    getShortIngredients,
    getRelated
  };
})(window);
