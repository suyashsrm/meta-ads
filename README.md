## Demo Store – Meta Product Insights test site

Static site (no backend, no payment). Every page loads the Meta Pixel and fires PageView + a custom event; the product page also auto-fires a funnel with content_ids = catalog id.

### Setup
- Edit config.js -> set PIXEL_ID (and CURRENCY if not INR). CUSTOM_EVENT_NAME sets the custom pixel event name (max 50 chars).
- Host the folder as-is (GitHub Pages / Netlify drag-and-drop / Sprinklr test subdomain). HTTPS required.
- In the catalog CSV, replace https://YOUR-DEMO-STORE-DOMAIN with the hosted URL (links + images must resolve).
- Commerce Manager > Catalog > Events > Manage connections -> connect this pixel to the catalog.
- Verify the domain in Business Settings > Brand safety > Domains; set event priority if prompted.
- Open a product URL with Meta Pixel Helper / Events Manager Test Events and confirm events + match rate.

### Product page URL parameters

| Param | Values | Effect |
|---|---|---|
| id | catalog id | Product shown; used as content_ids |
| mode | none, view, atc, checkout, full (default = DEFAULT_MODE in config.js) | Which funnel events auto-fire on load |
| qty | 1-10 | Quantity for AddToCart / Purchase |
| buy | SKU or SKU1,SKU2 | Checkout/Purchase uses these items instead of the viewed one |

Every page load (home, product, privacy) fires PageView + the custom event (CUSTOM_EVENT_NAME). On product pages it carries content_ids of the viewed product.
Funnel for full: ViewContent -> AddToCart -> InitiateCheckout -> AddPaymentInfo -> Purchase (1.5 s apart).
Catalog ad clicks land on product.html?id=<id> with no mode, so they fire the full funnel automatically.
Value = sale_price if set, else price, x qty.
Home page: product grid (opens with mode=view), Search, Lead, CompleteRegistration and Contact us (custom event) buttons. Contact us buttons fire the custom event again on click.
Script/CSS links carry ?v=N; bump N on every change so browsers skip the cached copy. The first log line shows the pixel.js version.
Each event has a unique eventID (ready for CAPI deduplication). An on-page event log shows what fired; custom events are prefixed [custom].

### Custom event vs custom conversion
- Standard events use fbq('track', ...). The custom event uses fbq('trackCustom', CUSTOM_EVENT_NAME, ...).
- The custom event is created by the site code itself; nothing to create in Events Manager.
- Do NOT create a custom conversion on top of it; that reproduces the ID-based response.
- Ad set promoted_object: {"pixel_id": "1730429935105356", "custom_event_type": "OTHER", "custom_event_str": "Contact Us Form Submission"}
- Compare with the client ad set: GET /<adset_id>?fields=promoted_object

### Test scenarios
- Promoted purchase: tap ad for an IN_SET product -> default full funnel.
- Non-promoted purchase (converted_product vs converted_promoted_product): set the ad's
website URL parameters / or manually append &buy=LH-BAG-01-BEI-OS (an OUT_OF_SET item) after landing from the ad in the same browser.
- Funnel drop-off: use mode=atc or mode=checkout to create ATC/checkout without purchase.
- Custom event (name vs ID in insights): any ad click fires the custom event on landing (use mode=none for custom event only, no funnel). Optimize the ad set on the custom event, then check that actions/conversions return the event name instead of a custom conversion ID.
