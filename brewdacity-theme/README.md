# Brewdacity — Shopify theme

A complete, production-ready Online Store 2.0 theme for **Brewdacity**, a trading
card shop and café in Harrison, New Jersey. The home page is a direct conversion
of the approved visual design: same grid, type scale, colors, asymmetric rhythm,
hard shadows, rotated cards, café band, event tickets, rating number and visit
block.

Version **1.0.1**. No build step, no jQuery, no CSS framework, no third-party
scripts. CSS and JavaScript are plain files in `assets/`, and every piece of shop
content is editable from the Shopify theme editor.

- [What is included](#what-is-included)
- [Requirements](#requirements)
- [Install and preview](#install-and-preview)
- [Manual store setup](#manual-store-setup)
- [Setting map](#setting-map)
- [Owner's guide to the home page](#owners-guide-to-the-home-page)
- [Reusable sections and other pages](#reusable-sections-and-other-pages)
- [How the theme behaves](#how-the-theme-behaves)
- [File map](#file-map)
- [Verification](#verification)
- [Acceptance checklist](#acceptance-checklist)
- [Troubleshooting](#troubleshooting)
- [Fonts and licenses](#fonts-and-licenses)

---

### Changelog

**1.0.1** — Removed invalid URL *schema defaults* (`#shop`, `#events`) that caused
Shopify to reject the Hero and Game picker schemas in the theme editor. The
buttons and game tiles still fall back to those anchors in Liquid, so the demo
behaviour is unchanged. Moved `capture`/`render` outside `{% liquid %}` blocks for
runtime compatibility.

**1.0.0** — Initial theme.

## What is included

- **Online Store 2.0 everywhere:** JSON templates, a section for every visible
  area, header and footer section groups, section-local blocks and presets.
- **The approved home page:** hero with staggered words, open-now badge, sticker
  and hex wall; featured preorder card plus collection rail with game chips and
  client-side sorting; staircase; game mosaic; café band; event tickets; rating;
  visit/hours; newsletter band.
- **Editable design tokens:** full light and dark palettes, typography scales,
  page width, corner radius, border thickness, shadow style, tilt amount and
  animation toggle. They feed `snippets/css-variables.liquid`.
- **Self-hosted fonts:** Unbounded and Montserrat variable WOFF2 files, preloaded,
  with `font-display: swap` and system fallbacks.
- **Working commerce:** product status logic, collection filtering/sorting,
  product page gallery and variants, cart drawer or page, `/cart.js` count
  updates, newsletter signup, customer account templates, 404, blog, search,
  password and gift card.
- **Graceful degradation:** add-to-cart is a real form post without JavaScript,
  the cart drawer has a page fallback, the hours badge has a neutral server
  fallback, and mobile navigation has a `<noscript>` menu.
- **SEO:** canonical, Open Graph, Twitter cards, default description, share image
  and LocalBusiness JSON-LD generated from the store information and opening hours.
- **Accessibility:** landmarks, skip link, visible focus, 44px tap targets,
  `aria-pressed` chips, `aria-live` status, reduced-motion support, and text
  contrast checked against the palettes.

---

## Requirements

- Shopify CLI 3 or newer (`shopify version`).
- A Shopify store or development store where you can install an unpublished theme.
- Node is **not** required to run the theme. Node was only used during development
  for syntax checks.

---

## Install and preview

From the folder that contains `brewdacity-theme/`:

```bash
# Preview with hot reload
shopify theme dev --path brewdacity-theme --store your-store.myshopify.com

# Push an unpublished theme
shopify theme push --path brewdacity-theme --store your-store.myshopify.com --unpublished

# Push and publish
shopify theme push --path brewdacity-theme --store your-store.myshopify.com --publish

# Static validation
shopify theme check --path brewdacity-theme
```

`shopify theme dev` opens a preview URL and a theme-editor link. Log in to Shopify
when prompted. To install manually, zip the **contents** of `brewdacity-theme/`
(not the enclosing folder) and use **Online Store → Themes → Add theme → Upload
zip file**. The packaged `Brewdacity-1.0.1.zip` in the parent folder is ready for
that flow; the source of truth is always the folder.

After installing, open **Customize** and check the Home page, Header group and
Footer group. The default home page is already populated to match the design.

---

## Manual store setup

A theme can read store data but cannot create menus, tags, metafield definitions,
filters, email automations or checkout settings. Do these once in the Shopify
admin. Most take a few minutes.

### 1. Navigation menus

The theme uses two menus by default:

- **`main-menu`** — Header. Suggested: Home, Shop, Café, Events, Visit.
- **`footer`** — Footer. Suggested: Shop, Events, Visit, Contact, policies.

Create them under **Online Store → Navigation**. If you use different handles,
pick them in **Header** and **Footer** in the theme editor.

The home page links use section anchors (`#shop`, `#cafe`, `#events`, `#visit`).
From other pages, use a full URL such as `https://your-store.com/#cafe` in the
menu, hero buttons or game tiles. If you move or delete a section, update any link
that pointed at its anchor.

### 2. Preorders

1. Tag each preorder product with **`preorder`** (or change **Theme settings →
   Stock status → Preorder tag**).
2. On the variant, enable **Continue selling when out of stock** for preorders.
   A preorder that is sold out and not allowed to be sold will show as sold out
   and cannot be added to the cart.
3. The status order is: **preorder tag → sold out → low stock → in stock**.
   Low stock compares the selected variant's tracked inventory with **Low stock
   threshold** (default `3`).

### 3. Game tags and the optional game metafield

Automatic game chips in **Featured preorder** come from two sources:

- **Product tags** that start with `game:`. Examples: `game:Pokémon`,
  `game:One Piece`, `game:Magic`, `game:Lorcana`. The chip label is the text after
  the colon.
- **Optional metafield** `custom.game` (single-line text). If present, it is read
  first and tag games are added after it.

A theme **cannot create metafield definitions**. Create `custom.game` yourself in
**Settings → Custom data → Products → Add definition**:

- Name: `Game`
- Namespace and key: `custom.game`
- Type: **Single line text**
- Storefront access: **Read**

The section also works with tags alone. No metafield is required.

### 4. Release dates

The optional metafield `custom.release_date` drives the "Releases …" line on the
product page, the featured preorder card and the rail. Create it in **Settings →
Custom data → Products**:

- Name: `Release date`
- Namespace and key: `custom.release_date`
- Type: **Date**
- Storefront access: **Read**

Rail sorting by release date uses this metafield; products without it sort last.

### 5. Collection filters and sorting

The collection template uses Shopify's native **Search & Discovery** filters and
`collection.sort_options`. Install **Shopify Search & Discovery** (free), then edit
each collection and add filters (availability, price, product type, vendor, tags,
metafields). List, boolean and price-range filters are supported.

If no filters are configured, the collection still shows sorting when more than
one sort option exists. The featured-preorder rail's game chips and release/price
sort are separate, client-side controls and need no app.

### 6. Newsletter and customer tag

All newsletter forms use `{% form 'customer' %}` with the hidden tag
**`newsletter`**. New subscribers appear as customers with that tag. Connect the
tag to Klaviyo, Shopify Email, Mailchimp or your tool of choice. The theme does not
send email and does not implement double opt-in. Use your email platform's
consent flow.

### 7. Rating

Set **Theme settings → Rating → Rating value**, **Review count** and **Reviews
link**. The home **Rating** section's big number and review count come from these
settings. Its supporting copy is section content; use `[count]` where the count
should appear. The link is hidden when the reviews link is blank.

### 8. Store information and opening hours

Set **Theme settings → Store information**:

- Address, phone and email (also used in the footer, Visit section and
  LocalBusiness structured data).
- IANA timezone, e.g. `America/New_York`.
- For each day: **closed** checkbox, **opens** and **closes** in 24-hour `HH:MM`.
- Overnight hours such as `17:00` → `01:00` are supported, including the
  after-midnight part of the previous day's shift.

The open-now badge is computed in the browser with `Intl.DateTimeFormat` in the
store timezone. If JavaScript is unavailable or the timezone is invalid, a neutral
fallback text is shown. The hours table itself is server-rendered and always
visible.

### 9. Logo, favicon and share image

- **Brand → Logo text** (blank = the store name) or **Logo image**.
- **Brand → Favicon**.
- **Search and SEO → Social share image** (1200 × 630 recommended) and default
  meta description.

### 10. Cart, pickup and preorder messaging

- **Cart → Cart type**: drawer or page.
- **Cart → Pickup note**: shown in the drawer, cart page and product page.
- **Cart → Order note**: turn the note field on or off.
- **Stock status → labels**: the four status labels are editable. The preorder tag
  and low-stock threshold live here too.

### 11. Map and directions (no third-party scripts)

- Upload a **static** map image in **Visit → Map image**. The theme never embeds
  Google Maps, OpenStreetMap or any third-party script.
- Leave **Directions link** blank to generate a Google Maps search URL from the
  store address. This is a normal link, not an embed.
- If no image is uploaded, the editable placeholder text is shown.

### 12. Customer accounts

The classic customer account templates are included: login, register, account,
order, addresses, activate account and reset password. They use Shopify's forms
and are styled with the theme tokens.

If the store uses Shopify's **new customer accounts**, account pages are hosted by
Shopify and do not use these templates. The theme still links to them correctly.

### 13. Other store setup

- Create pages, collections, products, blog posts and policies in the admin.
- Configure payments, shipping, taxes and checkout in Shopify; checkout is not
  editable by themes.
- Gift card and password templates are included.
- The theme intentionally does not bundle analytics, chat, review widgets or
  marketing pixels. Add apps only after checking their performance and privacy
  impact; they are outside this theme's no-third-party-script guarantee.

---

## Setting map

All theme settings are grouped in **Customize → Theme settings**. This table maps
each group to what it changes.

| Group | Settings | Controls |
| --- | --- | --- |
| Brand | `logo_text`, `logo_image`, `logo_width`, `favicon` | Header logo and browser icon. Blank logo text falls back to `shop.name`. |
| Colors | `color_bg`, `color_surface`, `color_ink`, `color_muted`, `color_line`, `color_cobalt`, `color_powder`, `color_tomato`, `color_tomato_text`, `color_butter`, `color_red`, `color_hero_bg`, `color_hero_ink`, `color_ok`, `color_low`, `color_preorder` | Every brand token in the light palette. Status colors are separate from brand accents. |
| Dark mode | `enable_dark_mode`, `dark_bg`, `dark_surface`, `dark_ink`, `dark_muted`, `dark_line`, `dark_tomato_text`, `dark_ok`, `dark_low`, `dark_preorder` | The dark palette. Applied with `prefers-color-scheme: dark`; can be overridden with `data-theme`. |
| Typography | `use_hosted_fonts`, `type_scale`, `body_scale` | Self-hosted Unbounded/Montserrat or the system stack; heading and body size scales. |
| Layout and effects | `max_width`, `radius`, `border_width`, `shadow_style`, `tilt_amount`, `animations` | 1200px page width by default, card radius, 3px ink borders, hard offset/no shadow, sitewide tilt multiplier (0 = off) and entrance animations. |
| Store information | `store_address`, `store_phone`, `store_email`, `store_timezone`, `hours_*` | Footer, Visit, LocalBusiness JSON-LD and the open-now badge. |
| Social and community | `social_instagram`, `social_discord`, `social_facebook`, `social_google_reviews` | Footer social links and `sameAs` in JSON-LD. Blank hides a link. |
| Rating | `rating_value`, `rating_count`, `rating_link` | The large rating number, review count and link used by the Rating section. |
| Stock status | `low_stock_threshold`, `preorder_tag`, `status_label_preorder`, `status_label_sold_out`, `status_label_low`, `status_label_ok` | The shared product status logic and all four labels. |
| Cart | `cart_type`, `show_cart_note`, `pickup_note` | Drawer vs page, order note field, pickup message. |
| Search and SEO | `meta_description`, `share_image`, `enable_local_business_jsonld` | Default meta description, social image and LocalBusiness structured data. |

The design tokens are emitted as CSS custom properties by
`snippets/css-variables.liquid` and consumed by `assets/base.css`. Changing a
theme setting changes the whole theme without touching code.

---

## Owner's guide to the home page

Open **Online Store → Themes → Customize**, choose **Home page** in the page
selector, and use the section list on the left.

### Default order

1. **Hero**
2. **Featured preorder** (`#shop`)
3. **How it works**
4. **Game picker**
5. **Café** (`#cafe`)
6. **Events** (`#events`)
7. **Rating**
8. **Visit** (`#visit`)
9. **Newsletter band**

Header and footer are edited separately in the **Header** and **Footer** section
groups. Changes there apply to every page.

### Hero

- Edit the three headline words and each word's color.
- Edit the subhead, both button labels and both links.
- **Badge fallback text** is what appears before/without JavaScript.
- **Open text** and **Closed text** are fully editable. Use `[[time]]` in the open
  text where the closing time should appear, e.g. `Open now until [[time]]`.
- Toggle the sticker and edit its text.
- Upload a **Hero photo** to replace the SVG hex wall. If you keep the SVG, its
  five colors are editable in the section.

The badge's real state comes from **Theme settings → Store information → Hours**
and timezone. It is not a manually set "open" toggle.

### Featured preorder

- **Big card:** pick a **Featured product**. It shows its image (or the design's
  card artwork), status, title, price and a reserve/add button. A single-variant
  available product adds directly; a multi-variant product links to its page.
- **More to grab:** pick a **Collection**. Up to eight products appear. If you pick
  only a collection, its first product becomes the big card.
- **Chips** come from `game:` tags or `custom.game`. The **All** label and the two
  sort labels are editable, and both controls can be turned off.
- **Demo preview:** if no product and no collection are selected, the section shows
  the approved demo content. The demo title, price, link and four **Demo list item**
  blocks are all editable and are hidden as soon as you pick real data.
- The rail's quick add uses `/cart/add.js`; the button label and status are
  accessible.

### How it works

Heading, lede and up to four **Step** blocks. Blocks can be reordered; the
staircase alternates border colors automatically.

### Game picker

Up to eight **Game** blocks. Each has a title, link, palette color (red, butter,
cobalt, powder blue, tomato, surface) and a size (large, wide, small). The default
six recreate the design's mosaic. When the default six are present, the fifth
wide tile spans the final row's larger share so the mosaic stays balanced.

### Café

Edit the heading, intro, background color, menu card background/text colors, menu card title and optional photo.
Menu blocks are either:

- **Menu item** — name, optional note and a free-text price (e.g. `$3.00`).
- **Menu subheading** — e.g. "Drinks" or "Pastries".

If all blocks are removed, the menu card is hidden.

### Events

- **Event** blocks: day label, title, description, tag, optional link, optional
  date (`YYYY-MM-DD`), **Hide past events** and **Pause this event**.
- With **Hide past events** on, the event disappears after its date. The date is
  only used for this check; the visible day label remains yours to write.
- **Proof chip** blocks fill the rotated chips under the intro. They render in
  their own group, so the event order is independent of the chips.
- The intro is sticky on desktop and becomes static on smaller screens.

### Rating

The large number and count come from **Theme settings → Rating**. The supporting
text and link label are section settings. Use `[count]` in the text; it is replaced
with the review count. The link is hidden when no rating link is set.

### Visit

- Heading, notice (for holiday closures), static map image or placeholder text,
  directions link and button label are section settings.
- Address, phone, email and the hours table come from **Theme settings → Store
  information**. There is no hard-coded address or hours in the section.
- The map is an image, never an embed. The directions link opens Google Maps in a
  new tab; leave it blank to generate the search URL from the store address.

### Newsletter band

Heading, text and the tagged customer form. The form tags new customers
`newsletter`; see the setup section.

### Header and footer

- **Header:** logo, menu, cart count, transparent-over-hero option. The transparent
  option only applies to the home page. The open-now badge deliberately lives in
  the hero, not the header.
- **Announcement bar:** message, optional link, show/hide. It is off by default like
  the design.
- **Footer:** statement, newsletter, social links, footer menu, contact and legal
  line. Social links come from theme settings; the footer menu is a Shopify menu.

### Adding, removing and reordering

Use **Add section** to insert any preset section: Hero, Featured preorder, How it
works, Game picker, Café, Events, Rating, Visit, Newsletter band, Rich text, Image
with text, Featured collection. Use the drag handles to reorder; remove sections
with the trash icon. Blocks inside a section can be reordered the same way.

If you remove a section that owns an anchor (`#shop`, `#cafe`, `#events`,
`#visit`), update any hero buttons, game tiles or menu links that pointed there.

---

## Reusable sections and other pages

These sections are available under **Add section** and can be used on any JSON
template:

- **Rich text** — heading, rich-text body, narrow/wide, left/center.
- **Image with text** — image, eyebrow, heading, rich text, button, image side.
- **Featured collection** — collection, product count, view-all link and a real
  empty state.
- **Custom Liquid** — for developers only. It has **no preset**, so merchants
  cannot add it from the editor; it is added through template JSON or by a
  developer. It renders only the Liquid you provide.

The following page templates are functional and deliberately simple placeholders
for a later design pass. Each is marked with a `Placeholder template` comment in
its section:

- **Collection** — product grid, status tags, price, native filters and sorting,
  pagination and empty state.
- **Product** — gallery with thumbnails, status, price, variant selects, quantity,
  add to cart, pickup note, description and product recommendations.
- **Cart** — line items, quantity changes, order note, pickup note, subtotal and
  checkout.
- **Page**, **Search**, **404**, **Blog**, **Article**, **List collections**.
- **Customer accounts** — login, recover, register, account, order, addresses,
  activate and reset.
- **Password** and **gift card** have their own minimal layouts.

Product and collection cards share `snippets/product-card.liquid`; statuses share
`snippets/product-status.liquid`; prices share `snippets/price.liquid`.

---

## How the theme behaves

### CSS

- `snippets/css-variables.liquid` writes the light palette, optional dark palette,
  font stacks, type scales, page width, logo width, radius, border, shadow and tilt
  as custom properties in a `<style>` block in the head.
- `assets/base.css` is a single vanilla stylesheet. It is mobile-first: the base
  rules target small screens and `min-width: 861px` adds the desktop grids.
- Sticky and decorative tilt effects switch off on small screens. Setting
  **Tilt amount** to `0` removes every rotation, including the desktop ones.
- Fonts are self-hosted and preloaded; the hero SVG and image `width`/`height`
  attributes keep the layout stable.

### JavaScript

Small deferred modules, no dependencies:

- `theme.js` — mobile menu with focus trap, facet price conversion (dollars to
  cents on submit), country-select defaults, gift-card print.
- `hours.js` — shop-timezone open/closed state, overnight shifts, today row
  highlight, one-minute refresh.
- `cart.js` — add-to-cart via `/cart/add.js`, header count, section-rendered cart
  drawer refresh, line quantity/remove/note, focus management, live-region status.
- `listing.js` — featured-preorder game chips and release/price sorting.
- `product.js` — variant selection, price/availability/URL updates, gallery,
  quantity stepper and lazy product recommendations.

Everything important degrades:

- Add to cart is a real form post to `/cart/add` when JS is unavailable.
- The cart drawer is hidden without JS; the header cart link goes to `/cart`.
- The mobile menu has a `<noscript>` link list.
- The hours badge has neutral server text; the hours table is server-rendered.
- Collection filters submit as a normal GET form; the Apply button is visible.
- Product quantity inputs work with the native form.
- Gallery thumbnails are an enhancement; the main image remains.

### Cart

Set the cart type to **drawer** or **page** in theme settings. In drawer mode the
drawer is a section rendered on every page. Add-to-cart posts JSON, refreshes the
drawer with the Section Rendering API, updates every `[data-cart-count]`, and opens
the drawer. In page mode the count updates and the customer continues on the page;
the header cart link goes to the cart page. Quantity changes on the cart page
reload the page so totals and line prices stay in sync.

### Dark mode

Dark mode follows `prefers-color-scheme` when enabled. You can force a mode for a
specific page or embed by adding `data-theme="dark"` or `data-theme="light"` to the
`<html>` element. The hero and footer remain dark in both modes, and so does the
café band by design.

### Accessibility details

- Semantic header/nav/main/footer, section headings and table captions.
- Skip link, visible focus rings (color-adjusted on saturated surfaces), 44px tap
  targets.
- `aria-pressed` on filter chips and gallery thumbnails; `aria-expanded` on the
  mobile menu; `aria-live` for cart and badge status.
- `prefers-reduced-motion` disables animation and smooth scrolling.
- The open-now badge has a neutral fallback and never relies on color alone.
- Form labels, error regions and success messages are present throughout.

### No third-party scripts

The theme loads no analytics, chat, maps, review widgets, Google Fonts or tracking
scripts. The only external URLs are ordinary links (social, Google Maps
directions, tracking links from Shopify orders). `{{ content_for_header }}` is
Shopify's required first-party header injection and is not controlled by the
theme.

---

## File map

```text
brewdacity-theme/
├── README.md
├── FONT-LICENSES.md
├── .gitignore
├── assets/
│   ├── base.css                  design system and page styles
│   ├── cart.js                   add-to-cart, drawer and cart page behavior
│   ├── hours.js                  open-now and hours table
│   ├── listing.js                preorder chips and sorting
│   ├── product.js                variants, gallery, recommendations
│   ├── theme.js                  menu, facets, print, country defaults
│   ├── montserrat-variable.woff2
│   └── unbounded-variable.woff2
├── config/
│   ├── settings_schema.json
│   └── settings_data.json
├── layout/
│   ├── theme.liquid
│   ├── password.liquid
│   └── gift_card.liquid
├── locales/
│   ├── en.default.json
│   └── en.default.schema.json
├── sections/
│   ├── header-group.json
│   ├── footer-group.json
│   ├── announcement-bar.liquid
│   ├── header.liquid
│   ├── footer.liquid
│   ├── cart-drawer.liquid
│   ├── hero.liquid
│   ├── featured-preorder.liquid
│   ├── how-it-works.liquid
│   ├── game-picker.liquid
│   ├── cafe.liquid
│   ├── events.liquid
│   ├── rating.liquid
│   ├── visit.liquid
│   ├── newsletter.liquid
│   ├── rich-text.liquid
│   ├── image-with-text.liquid
│   ├── featured-collection.liquid
│   ├── custom-liquid.liquid
│   └── main-*.liquid            product, collection, cart, page, search,
│                                404, blog, article, list collections,
│                                customers, password, gift card
├── snippets/
│   ├── css-variables.liquid
│   ├── meta-tags.liquid
│   ├── local-business-jsonld.liquid
│   ├── icon.liquid
│   ├── hex-art.liquid
│   ├── product-status.liquid
│   ├── product-games.liquid
│   ├── product-card.liquid
│   ├── price.liquid
│   ├── hours-data.liquid
│   ├── hours-table.liquid
│   ├── cart-drawer-contents.liquid
│   ├── cart-line-item.liquid
│   ├── facets.liquid
│   ├── pagination.liquid
│   └── social-links.liquid
└── templates/
    ├── index.json
    ├── product.json
    ├── collection.json
    ├── list-collections.json
    ├── cart.json
    ├── page.json
    ├── search.json
    ├── 404.json
    ├── blog.json
    ├── article.json
    ├── password.liquid
    ├── gift_card.liquid
    └── customers/
        ├── login.liquid
        ├── register.liquid
        ├── account.liquid
        ├── order.liquid
        ├── addresses.liquid
        ├── activate_account.liquid
        └── reset_password.liquid
```

There is intentionally no `blocks/` folder: all blocks are section-local, which
keeps the theme simpler and fully editor-managed.

---

## Verification

### Commands run

```bash
shopify theme check --path brewdacity-theme
node --check brewdacity-theme/assets/*.js
shopify theme package --path brewdacity-theme
```

- `shopify theme check`: **75 files inspected, 0 offenses**.
- All JSON files parse; all five JavaScript modules pass `node --check`.
- The `shopify theme package` command produced a valid installable archive.
- A static browser render of the home page was compared against the supplied
  design at **375px, 768px and 1280px**, in light and dark palettes.
- Browser smoke tests exercised the five JavaScript modules with mocked
  Shopify endpoints: no console errors; the open-now badge, menu, price-filter
  cents conversion, country default, preorder filter/sort, add-to-cart, drawer
  refresh, count update, quantity change, variant price/availability and
  quantity stepper all behaved as expected.
- `window.scrollX` stayed `0` after a horizontal scroll attempt at 375px: the
  design's negative offsets are clipped, not scrollable.
- Key contrast pairs: tomato-text/bg **4.69:1**, tomato/dark **4.72:1**,
  red/ink **4.78:1** (component text adjusted), butter/dark **10.57:1**,
  cream/cobalt **6.47:1**, status colors **5.26–7.02:1** on white, dark muted
  **8.53:1**, dark tomato text **7.57:1**.

### Remaining live-store check

There was no authenticated Shopify store in this workspace, so the theme was
validated statically and in a browser render harness rather than against a live
`shopify theme dev` session. Before launch, run the theme against your store and
smoke-test: add to cart with the drawer, a preorder product with "continue selling"
on, collection filters, a logged-in customer's addresses, and the newsletter form.
Those flows depend on store configuration described above.

---

## Acceptance checklist

| Item | Status | Notes |
| --- | --- | --- |
| Home page matches the demo at 375, 768 and 1280px | ✅ | Section layout, type scale, color, spacing, asymmetry, shadows and rotations match the approved fill. Production additions required by the brief: mobile menu button, newsletter band, footer social/menu/legal columns, and a game mosaic driven by three editable sizes. |
| Every visible string, image, link, color and the hours are editable | ✅ | All section copy, links, images, palette tokens, hours and labels are settings or blocks. The empty-preview demo rows are editable settings/blocks too. UI strings such as "Add to cart" and "Closed right now" are localized via `t` rather than per-section text. The café menu card has its own background and text color settings. Game-tile label colors are contrast-safe fixed values for the six palette choices, since the tile background is a palette choice. |
| Sections can be added, removed and reordered; blocks can be reordered | ✅ | Presets on every merchant-addable section; section and block reordering in the editor; header/footer are section groups. |
| Works with empty states | ✅ | No products, no collection, no image, no articles, no orders, no addresses, no filters, no map and no social links all have designed fallbacks. |
| Light and dark mode pass contrast checks | ✅ | Brand and status pairs checked; dark palette tested in render. |
| No console errors, no layout shift from fonts/images, no third-party scripts | ✅ | JS syntax checked and modules guard missing nodes; fonts preloaded; image dimensions provided; no third-party requests. Live-store smoke test still recommended. |
| Passes `shopify theme check` | ✅ | 75 files, 0 offenses. |

---

## Troubleshooting

**The theme editor shows a 404 section and no Hero.**
The 404 section belongs to the **404 template**, not the home page. In the theme
editor, open the template dropdown at the top center and choose **Home page**.
The home template order is Hero → Featured preorder → How it works → Game picker →
Café → Events → Rating → Visit → Newsletter. The 404 section is the core content
of the 404 page; it is intentionally part of that template and is not on the home
page.

If **Home page** is selected and the Hero is still missing, the installed theme is
the older 1.0.0 build whose Hero schema contained invalid URL defaults. Install
**1.0.1** (the archive in this folder) and refresh the editor.

**The theme editor shows a blank home page.**
Check that `templates/index.json` is present and that the Home page template is
selected. The default template includes Hero, Featured preorder, How it works,
Game picker, Café, Events, Rating, Visit and Newsletter.

**Collection filters do not appear.**
Install Shopify Search & Discovery and add filters to the collection. Filters and
sorting come from the platform, not the theme. The theme supports list, boolean and
price-range filters.

**Preorders cannot be added to the cart.**
The variant is sold out and "Continue selling when out of stock" is off. Enable it
for preorder variants. The preorder tag alone only changes the label.

**Game chips are empty.**
Add product tags such as `game:Pokémon` or the optional `custom.game` metafield to
the products in the selected collection. The chip label is the part after `game:`.

**The release date is missing.**
Create the optional `custom.release_date` date metafield with storefront access and
set a date on the product. Products without it still sort by price and show status.

**The open-now badge says "Check today's hours".**
JavaScript is off, the timezone is invalid, or the badge is outside the home page.
The hours table is server-rendered and still shows the store hours. Confirm the
IANA timezone and `HH:MM` times.

**The hours table shows "Closed" for an open day.**
Opening times must be 24-hour `HH:MM`. If either time is blank, the row is treated
as closed. Use the closed checkbox for a closed day.

**The newsletter form succeeds but no email arrives.**
The theme only creates a tagged customer. Connect the `newsletter` tag to your
email platform and configure its welcome/consent flow.

**The map is an empty box.**
Upload a static map image or leave the editable placeholder text. The theme does
not embed map scripts by design.

**The footer menu is missing.**
Create a menu, set its handle in the Footer section, and make sure it has links.
The default handle is `footer`.

**The header is transparent over a non-hero first section.**
The transparent option is designed for the home hero. If you replace the hero,
turn off **Transparent over the hero** in the Header section.

**Customer account pages look different.**
If the store uses Shopify's new customer accounts, account pages are hosted by
Shopify. The classic templates in this theme are used only with classic accounts.

---

## Fonts and licenses

The two variable font files are self-hosted in `assets/`:

- **Unbounded** — Unbounded Project Authors, SIL Open Font License 1.1.
- **Montserrat** — The Montserrat Project Authors, SIL Open Font License 1.1.

The full license texts are in [FONT-LICENSES.md](FONT-LICENSES.md). If
**Use self-hosted Unbounded and Montserrat** is turned off in theme settings, the
theme uses a system font stack and the font files are not preloaded.

The theme itself is delivered for Brewdacity. The fonts remain under the SIL OFL;
keep the license file with the font files when redistributing.

---

## A note on scope

Shopify themes cannot create metafield definitions, tags, menus, collection
filters, discount codes, email automations, shipping rules or checkout UI. Those
are intentionally documented as manual setup instead of being faked in theme
code. Where a feature is outside the theme's reach, this README says so.
