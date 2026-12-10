# Demo Store – Meta Product Insights test site

Static site (no backend, no payment). Every page loads the Meta Pixel; the product page auto-fires a funnel with `content_ids` = catalog `id`.

## Setup
1. Edit `config.js` -> set `PIXEL_ID` (and `CURRENCY` if not INR).
2. Host the folder as-is (GitHub Pages / Netlify drag-and-drop / Sprinklr test subdomain). HTTPS required.
3. In the catalog CSV, replace `https://YOUR-DEMO-STORE-DOMAIN` with the hosted URL (links + images must resolve).
4. Commerce Manager > Catalog > Events > Manage connections -> connect this pixel to the catalog.
5. Verify the domain in Business Settings > Brand safety > Domains; set event priority if prompted.
6. Open a product URL with Meta Pixel Helper / Events Manager Test Events and confirm events + match rate.

## Product page URL parameters
| Param | Values | Effect |
|---|---|---|
| `id` | catalog id | Product shown; used as content_ids |
| `mode` | `none`, `view`, `atc`, `checkout`, `full` (default = `DEFAULT_MODE` in config.js) | Which events auto-fire on load |
| `qty` | 1-10 | Quantity for AddToCart / Purchase |
| `buy` | `SKU` or `SKU1,SKU2` | Checkout/Purchase uses these items instead of the viewed one |

Funnel for `full`: ViewContent -> AddToCart -> InitiateCheckout -> AddPaymentInfo -> Purchase (1.5 s apart).
Catalog ad clicks land on `product.html?id=<id>` with no mode, so they fire the full funnel automatically.
Value = sale_price if set, else price, x qty.

Home page: product grid (opens with `mode=view`), Search, Lead and CompleteRegistration buttons.
Each event has a unique eventID (ready for CAPI deduplication). An on-page event log shows what fired.

## Test scenarios
- Promoted purchase: tap ad for an IN_SET product -> default full funnel.
- Non-promoted purchase (converted_product vs converted_promoted_product): set the ad's
  website URL parameters / or manually append `&buy=LH-BAG-01-BEI-OS` (an OUT_OF_SET item) after landing from the ad in the same browser.
- Funnel drop-off: use `mode=atc` or `mode=checkout` to create ATC/checkout without purchase.
