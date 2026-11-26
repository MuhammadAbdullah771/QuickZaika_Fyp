# Quick Zaika

Quick Zaika is a food-delivery platform for Pakistani cities. It has five surfaces: the customer storefront (web and Flutter app), the restaurant panel, the rider app, and the admin panel. All of them share this system. The tagline is **"Har zaika, minutes mein"** (every taste, in minutes).

The look keeps the previous Quick Zaika identity: a navy wordmark, royal blue (`brand-600`) for actions and a saffron speed accent. It drops the panda mascot. The new mark is a "Q" in a blue tile. Its tail is a saffron swoosh, a flame sits inside it for *zaika* (flavour), and speed lines on the left stand for *quick*.

## Voice

- Write plain, friendly English. Roman Urdu fits short, warm moments, such as "Shukriya!" on order confirmation or "Bhook lagi?" on the home hero. Never use it in errors, prices or legal text.
- Name things the way customers do. Use "Your order", "Rider", "Restaurant" and "Cash on delivery". Avoid internal words like "dispatch", "assignment" or "settlement" in customer screens. Those belong in the admin panel only.
- Give times as ranges ("25–35 min") and distances to one decimal ("2.4 km").
- **Money** is always `Rs. 1,250`, with a space after "Rs." and thousands separators. Show decimals only where the ledger needs them (wallet, settlements): `Rs. 1,250.50`.
- Buttons say what happens: "Place order", "Accept order", "Mark as picked up", "Confirm delivery".
- Every error says what went wrong and what to do next. For example: "This restaurant closed at 11 pm. Pick another or schedule for tomorrow."

## Logo

The logo files are in the **Logos** asset group. They are:

| File | Use |
| --- | --- |
| `logo-horizontal.svg` | Storefront header and email header on light grounds |
| `logo-horizontal-dark.svg` | Footer, splash and hero on `navy-900` |
| `logo-mark.svg` | App icon, favicon, avatar fallback, header under 375px |
| `logo-partner.svg` | Restaurant panel and the "Become a partner" pages |
| `logo-rider.svg` | Rider app and rider sign-up pages |

Rules for using the logo:

- **Clear space:** at least 1/4 of the mark's height on every side.
- **Minimum size:** 24px for the mark and 120px wide for the horizontal logo.
- Don't recolour the mark. Don't put the colour mark on `brand-600` (use the dark variant on `navy-900`). Don't add a mascot.

## Colour

The palette has three brand roles. Everything else is neutral or a status colour.

- **`brand-600` (blue) is for action.** Use it on primary buttons, links, the active tab and the focus ring. It should be the only blue on a screen apart from tints (`brand-50`, `brand-100`).
- **`saffron-500` is for appetite and speed.** Use it on the **Place order** button, deal ribbons, rating stars and the rider route line on maps. Keep it to one or two saffron elements per screen. Text on saffron is always `navy-900`. When saffron itself is text, use `saffron-700`.
- **`navy-900` is the brand ground.** Use it for hero bands, the splash screen and the footer. It also colours the wordmark.
- **Neutrals** have a slight blue tint. The page is `surface-50`, cards are `surface-0`, muted fills are `surface-100` and lines are `border`. Text is `ink`, and secondary text is `ink-muted`.

### Order status colours

Status always shows as a badge (a dot plus a label), never as colour alone.

| Status | Badge |
| --- | --- |
| pending | `warning-600` on `warning-50` |
| accepted, preparing | `brand-600` on `brand-50` |
| ready_for_pickup | `navy-900` on `saffron-50` with a saffron dot |
| picked_up | `brand-600` on `brand-50` with a moving-rider icon |
| delivered | `success-600` on `success-50` |
| rejected, cancelled, delivery_failed | `danger-600` on `danger-50` |

## Typography

- **Poppins** (`display`) is for headings, prices in hero cards and the logo. It was carried over from the previous UI.
- **Inter** (`sans`) is for all other text.
- Use `tabular-nums` for prices, totals, countdowns and tables.
- **Urdu** uses Noto Nastaliq Urdu at `urdu-body`. Set `dir="rtl"` on the root element. Layout uses logical properties (`margin-inline-start`, `padding-inline`, `inset-inline-end`), so every screen mirrors with no extra CSS. Icons that imply direction (back arrow, chevrons) flip; the logo and media controls do not.
- **Type scale:** `display` 40, `h1` 30, `h2` 22, `h3` 18, `body` 15, `body-sm` 13, `label` 12 (uppercase, 0.06em tracking). Under 640px, `display` drops to 30 and `h1` to 24.

## Layout and responsiveness

The layout is mobile first and uses a 4px grid (`space-*`). Content max-width is 1240px, with a page gutter of at least `space-4` (16px).

| Width | Storefront | Restaurant and admin panels |
| --- | --- | --- |
| under 640px | One column of cards. Bottom nav: Home, Search, Orders, Account. Cart shows as a sticky bar above the nav. | Top bar with a menu drawer. Tables become stacked cards. |
| 640px and up (`bp-sm`) | Two cards per row | Same as phone |
| 768px and up (`bp-md`) | Filter sidebar appears (Sort, Quick filters, Offers, Cuisines). Cart is a right drawer. | 72px icon rail |
| 1024px and up (`bp-lg`) | Three cards per row. Cart is a sticky right column on the restaurant page. | Full 256px sidebar and data tables |
| 1280px and up (`bp-xl`) | Four cards per row | Same as laptop |

Tap targets are at least 44×44px. Sticky headers respect `env(safe-area-inset-top)`.

## Surface schemas

These are the previous screens, kept in structure and tidied up.

- **Storefront home:**
  - A slim navy top bar with "Become a restaurant partner".
  - A white sticky header with the logo, delivery address picker, search (pill) and Login/Sign up.
  - A Delivery / Pick-up segmented switch.
  - Horizontal rails: Cuisines, Daily deals, Restaurants near you, Top brands.
  - On desktop, a filter sidebar.
- **Restaurant page:**
  - Cover photo, then name (`h1`), rating, distance and ETA, and an Open/Closed badge.
  - Sticky category tabs.
  - Menu item rows.
  - A cart column (desktop) or sticky cart bar (phone).
  - Item options open in a bottom sheet (phone) or a modal (desktop).
- **Checkout:** address card with a map, delivery fee breakdown (base + per km), coupon field, Cash on delivery as the only payment method, and the **Place order** saffron button.
- **Order tracking:** the status timeline (`OrderTracker`), a live map with the rider marker, the rider card with a call button, and the delivery PIN shown large in `code` style.
- **Restaurant panel:**
  - Sidebar sections: Dashboard, Orders (with a live badge), Menu, Hours, Reviews, Wallet, Settings.
  - A new order rings and shows a 5-minute accept countdown in `warning-600`.
- **Rider app:**
  - Online/offline toggle (`success-600`).
  - Offer card with a 60-second countdown ring in saffron.
  - Pickup and drop steps, PIN entry and cash-in-hand total.
- **Admin panel:**
  - Sidebar sections: Overview, Orders, Restaurants, Riders, Customers, Payouts and settlements, Coupons, Banners, Support, Settings (app_settings), Activity log.
  - KPI tiles on top, data tables with filters.

## Components

The system defines these components:

- `Button`: primary, accent, secondary, ghost and danger variants, in sm, md and lg sizes.
- `StatusBadge`
- `Input`
- `RestaurantCard`
- `MenuItem`
- `OrderTracker`

Every component uses only the tokens above, so one change to `tokens.json` restyles the web app (Tailwind theme), the panels and the Flutter `ThemeData`.

## Iconography

Use Lucide line icons at 1.75 stroke, 20px in UI and 24px in navigation, in `currentColor`. Don't use emoji in the UI. Food photos come from restaurants. Placeholders are a `surface-100` block with the mark at 40% opacity.

## Motion

- Durations: 150ms for hover and press, 250ms for sheets and drawers, with ease-out.
- Cards lift 2px on hover (desktop only).
- The rider marker glides between GPS points.
- All motion turns off under `prefers-reduced-motion`.

## Accessibility

- Text contrast is at least 4.5:1 in both themes.
- Focus shows as a 2px `brand-600` ring with a 2px offset.
- Status uses an icon or text, never colour alone.
- Forms have visible labels.
- Errors sit below the field in `danger-600` and are announced with `aria-live`.
