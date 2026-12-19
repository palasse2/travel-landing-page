# TravelReadz Budget Calculator — Sales Page

A static, dependency-free sales article (HTML + CSS + vanilla JS). No build step, no backend.

## Run it

Open `index.html` in a browser, or serve the folder:

```
python3 -m http.server 8080
```

To publish, upload the whole folder (e.g. Vercel / any static host). Keep the folder structure.

## Structure

```
index.html            page content, SEO tags, structured data
css/style.css         all styles (colours and fonts are CSS variables at the top)
js/config.js          ONE place for purchase URL, price and CTA labels
js/main.js            nav, FAQ, step strip, sticky CTA, lightbox, reveal
assets/screenshots/   real product screenshots (WebP)
assets/other-assets/  favicon.svg, og-image.jpg (placeholder share image)
previews/             desktop and mobile preview screenshots
```

## Settings already filled in

- Purchase URL (Gumroad), price `$5`, note "One-time payment" — all in `js/config.js`.
- Canonical / og:url: `https://travelreadz.com/travel-budget-calculator/`. Upload this folder as `travel-budget-calculator/` so the URL matches.
- Google Analytics (G-16PK2XV7FL) and Clarity are included. Buy buttons send a `click_buy` event with `button_location` = `calculator_<button>`.
- No internal links on purpose (page is focused on selling the tool).

## Still to confirm

- FAQ 2 says there is no separate budget limit per traveller. Confirm against the calculator.
- `assets/other-assets/og-image.jpg` is a generated share image from a real screenshot; replace if you have a branded one.

## Accuracy notes

- Every claim comes from the feature inventory. Limits stated on the page: local browser storage (IndexedDB + localStorage fallback), no cloud sync, no accounts, estimated exchange rates, 10 travellers, 30 saved trips.
- The Alex and Jamie numbers are the demo data in the screenshots and are labelled as illustrative.
- No testimonials, ratings, customer counts, guarantees, discounts or urgency are used.
- "No separate budget limit per traveller" (FAQ 2) is inferred from the inventory, which lists one planned budget per trip. Confirm it.
- `shared-expense-form-desktop/mobile.png` in the ZIP actually show the Add Expense sheet, not the shared-expense form, so they were not used. The shared split is shown with the Travellers screens.
- Screenshots were cropped (never resized non-proportionally or edited) to remove empty space or to focus one card. Crops are from `more-desktop.png` (chart, savings, currency, trip-data list) and `tracker-desktop.png` (spending history).

## Launch checks (from the inventory)

- Bulgaria still points to BGN in the calculator. Bulgaria adopted the euro on 1 Jan 2026. Update the calculator before selling.
- The inventory was not a full functional QA of calculations, storage, exports and backup/restore. Test these yourself.

## SEO

- Title, meta description, one H1, logical H2/H3, alt text on all images, canonical, Open Graph and Twitter tags.
- JSON-LD: `FAQPage` (matches the visible FAQ) and `SoftwareApplication` (no price, rating or review data).
- Target intent, taken from your brief and **not** verified with keyword-volume data: travel budget calculator, travel expense tracker, trip budget planner, group travel expense splitter, shared travel expenses. If you edit FAQ text, update the matching JSON-LD in `<head>`.

## Fonts

Cormorant Garamond and Jost load from Google Fonts with system fallbacks (Georgia / system-ui). To self-host, download the fonts and replace the `<link>` in `index.html`.
