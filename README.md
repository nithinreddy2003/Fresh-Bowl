# Fresh Bowl™ – Healthy Bowls & Snacks

> **Eat Healthy • Live Healthy** — Good Food, Good Mood.

Fresh Bowl™ is a static, mobile-first healthy food ordering website with centralized branch pricing, persistent shopping cart (`localStorage`), and branch-routed WhatsApp click-to-chat ordering for **SR Nagar** and **Pragathi Nagar**.

---

## Features

- **Centralized Product Catalogue (`js/products.js`):** Single source of truth for all 7 Fresh Bowl menu items, ingredients, allergen notices, dual-angle WebP photography, and branch-specific pricing/availability.
- **Branch Management (`js/branches.js`):** Supports **SR Nagar** (`9392438030`) and **Pragathi Nagar** (`7286999773`), persisting the customer's selected branch in `localStorage` and updating prices/availability across all pages.
- **Availability Guardrails:** Automatically flags items unavailable at Pragathi Nagar (e.g., Mini Oats Bowl) and prevents checkout until resolved.
- **Persistent Cart (`js/cart.js`):** Stores only product IDs and quantities in `localStorage`; live prices are always recalculated from the catalogue.
- **WhatsApp Order Routing (`js/whatsapp.js`):** Formats a clean order summary and redirects directly to the selected branch's WhatsApp (`wa.me/919392438030` or `wa.me/917286999773`).
- **Delivery Policy:** Free home delivery within 3 km (minimum purchase ₹100). Orders below ₹100 are still accepted, with delivery arrangements confirmed via WhatsApp.
- **Monthly Breakfast Subscriptions (`subscription.html`, `js/subscription.js`):** 30-day breakfast plans dynamically routed for both SR Nagar and Pragathi Nagar branches with distance-based monthly pricing.
- **Mobile-First UX:** Responsive grids, hover secondary images on desktop, mobile bottom navigation bar, sticky cart summary bar, and floating WhatsApp button.

---

## Menu & Branch Pricing

| Product | Category | SR Nagar | Pragathi Nagar |
|---|---|---:|---:|
| Mini Oats Bowl | Healthy Bowls | ₹59 | ₹59 |
| Large Oats Bowl | Healthy Bowls | ₹99 | ₹99 |
| Chocolate Oats Bowl | Healthy Bowls | ₹129 | ₹129 |
| High Protein Oats Bowl | Healthy Bowls | ₹139 | ₹139 |
| Nutri Sandwich | Healthy Snacks | ₹69 | ₹69 |
| Ragi Java | Healthy Drinks | ₹29 | ₹29 |
| Boiled Egg | Healthy Snacks | ₹15 each | ₹15 each |

---

## Project Structure

```text
Fresh Bowl/
├── index.html               # Homepage
├── shop.html                # Full menu with search, category filters & sorting
├── subscription.html        # 30-day Monthly Breakfast Subscription (SR Nagar & Pragathi Nagar)
├── product-details.html     # Dynamic item details (?id=<product-id>)
├── cart.html                # Shopping cart & quantity management
├── checkout.html            # Branch selector, delivery details & WhatsApp checkout
├── about.html               # About Fresh Bowl™
├── contact.html             # Branch contact details & WhatsApp enquiry form
├── css/
│   ├── style.css
│   └── responsive.css
├── js/
│   ├── branches.js
│   ├── products.js
│   ├── cart.js
│   ├── whatsapp.js
│   ├── ui.js
│   ├── checkout.js
│   ├── subscription.js
│   └── main.js
├── img/
│   ├── products/            # 14 optimized WebP product photos (2 angles each)
│   ├── logos/               # SR Nagar & Pragathi Nagar branch logos (WebP)
│   └── icons/               # Fresh Bowl icon
├── freshbowl items img/     # Original supplied PNG assets (preserved)
├── favicon.ico
├── LICENSE.txt
└── README.md
```

---

## Running Locally

No build step or backend is required. From the project root:

```powershell
python -m http.server 8000
```

Then open [http://localhost:8000](http://localhost:8000) in your browser.

---

## Deployment

All asset paths are relative, so the site can be deployed directly to any static host:

- **GitHub Pages:** Push the repository and enable Pages on the root directory.
- **Netlify / Vercel / Cloudflare Pages:** Deploy the root directory with no build command and `.` as the publish/output directory.

---

## License

Template base adapted from [HTML Codex](https://htmlcodex.com) under CC BY 4.0 (see [LICENSE.txt](LICENSE.txt)).
