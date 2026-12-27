# Agent Issues — Shopify theme

The Agent Issues shop as a native Shopify (Online Store 2.0) theme. It started as a port of the static site on the `gh-pages` branch, which is now frozen; this branch is the default branch and the source of truth. Pages are rendered by Shopify, so link previews, SEO, Shopify apps and analytics all work.

How to make changes, run previews and open PRs: see [CONTRIBUTING.md](CONTRIBUTING.md).

## Page map

| Old file | Shopify URL | Template |
|---|---|---|
| `index.html` | `/` | `templates/index.json` (collection `frontpage`) |
| `shop.html` | `/collections/shop` | `templates/collection.json` |
| `product.html?handle=…` | `/products/<handle>` | `templates/product.json` |
| `issue1.html` | `/products/aagent-issue-01-…` | `templates/product.issue.json` |
| `cart.html` | `/cart` | `templates/cart.json` |
| `about.html` | `/pages/about` | `templates/page.about.json` |

`shopify.js` (Storefront API client) is gone: product data comes from Liquid, and the cart uses Shopify's own cart (`/cart/add.js`, `/cart/change.js`). Everything else from `script.js` (intro reel, endless issue strip, header scroll) lives in `assets/theme.js`.

## Links in texts

In any box text (About, Contact, Q&A), `[words](https://...)` makes a link and `[words](issue)` links to the current issue: the newest product in the Home page collection, the one the home hero shows. The ticker links there too unless it has its own link. `@handle` becomes an Instagram link, also inside an issue's "Contributors:" credits.

## Texts

Every text on the site (theme texts, SEO titles and descriptions, product descriptions, SPECS, alt text) lives in the Google Sheet [Agent Issues — тексты сайта](https://docs.google.com/spreadsheets/d/1k2sytR1hYi1cYZafazkjgWl_GLynotWuQq5jatrfC5U/edit). The sheet is the source of truth: change a text there first, then copy it into the theme or Shopify admin.

Columns on the "Тексты" tab:

| Column | Meaning |
|---|---|
| Сейчас на сайте | The text the theme or Shopify admin holds right now, nothing else |
| Новая версия | A pending change; empty when there is none |
| Статус | `на сайте`, `ждёт вставки в админку`, `ждёт правки в теме` or `черновик` |
| Где менять | Theme editor path, admin path or theme file |

When a change ships, move the text from Новая версия to Сейчас на сайте, clear Новая версия and set Статус to `на сайте`. A text added to the theme gets its own row in the same commit.

## One-time setup in Shopify admin

1. **Sales channels → Online Store** must be enabled.
2. **Theme is connected to GitHub:** the Shopify GitHub app is installed on the `Agent-Issues-Paris` org, and the `shopify-theme` branch is linked to the unpublished theme "AGENTISSUES/shopify-theme". Pushes to the branch update the theme; edits in the theme editor are committed back to the branch by Shopify, so pull before you push.
3. Magazine issues get the endless-strip layout automatically when listed in Theme settings → Issues (Issue 1 is preselected).
4. **Online Store → Pages → Add page** titled "About" (handle `about`), template `page.about`.
5. **Settings → Customer privacy → Cookie banner:** turn off Shopify's own banner. The theme shows its own (Theme settings → Cookie banner), wired to Shopify's Customer Privacy API.
6. **Settings → Policies:** fill in refund, privacy, terms and shipping. They are linked from the POLICIES box and render inside the site frame. For a French version, put a line with only `Version française` under the English text and the French text below it: the page then shows an EN / FR button, and `/policies/...#fr` opens the French text. Sections are grouped into boxes by heading: the headings that open a new box are listed in `POLICY_BOXES` in `assets/theme.js`, so update that list when you rename one.
7. **Settings → Custom data → Products:** add a definition `custom.specs` (Multi-line text) for the SPECS box on issue pages. One spec per line; "Label: value" lines show with a label. Until Issue 1's metafield is filled, its SPECS come from Customize → Issue → "Issue 1 SPECS".
8. **Theme settings → Product info box** is not shown on any page since 2026-10-27 (Ilya: not relevant for selling); its settings are kept in case the box comes back.
9. **Online Store → Pages → Add page** titled "Contact" (handle `contact`), default template. The contact form appears on it by itself; messages go to the store email.
10. **Analytics:** see [docs/analytics](docs/analytics/README.md) for the GA4 custom pixel, the Meta app, Microsoft Clarity and UTM links.
11. Preview the theme. All texts (About, Contact, Stockist, issue description, credits, strip images) are editable in the theme editor.

## Pre-orders

A product with the tag `preorder` (Products → product → Tags) is on pre-order:

- the page title, the home hero, Shop cards and cart lines show "PRE-ORDER: " before the name;
- the Product structured data says availability `https://schema.org/PreOrder` instead of InStock / OutOfStock.

The `<title>`, og:title and the name in structured data keep the plain product name. Keep the word "PRE-ORDER" out of the product title itself. On release, remove the tag: everything goes back to the plain name and InStock. Code: `snippets/is-preorder.liquid`, `snippets/product-title.liquid`, `snippets/product-schema.liquid`.

## Buy box

Product, issue and home pages share one buy box (`snippets/qty-cart-controls.liquid`, `snippets/add-box.liquid`, `assets/theme.js`):

- ADD TO CART turns into `− N IN CART +` once the selected variant is in the cart; the stepper changes the cart directly.
- Product pages start with no size picked. ADD TO CART or CHECKOUT without a size says CHOOSE A SIZE on the button and marks the Size box red.
- CHECKOUT reads the real cart (`/cart.js`), adds the picked size if it isn't there, and opens checkout. It waits for an ADD TO CART still on its way, and says OPENING CHECKOUT... at once.
- Each button fills its whole box, so a click anywhere in the box counts.

## Local development

```bash
npm install -g @shopify/cli
shopify theme dev --store p0pt9d-ef.myshopify.com   # live-reload preview with real products
shopify theme check                                  # lint
```

## Workflow

- `main` = the theme that is (or will be) live. Don't push to it directly; open a PR.
- With the Shopify ↔ GitHub integration, any branch can be connected to its own unpublished theme for a shareable preview link. That's the place to try things.
