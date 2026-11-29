# Quick Zaika mobile apps (design phase)

Two Flutter apps, the **Customer app** and the **Rider app**, built as clickable UI
prototypes for supervisor and evaluator review. Every screen runs on sample data, with no
backend, network calls or API keys. Once the UI is approved, the backend phase replaces
`MockApi` and the in-memory state classes with real API calls, keeping the same screens.

```
mobile/
├── packages/qz_core/      shared: brand theme, EN/UR strings, models, mock data, widgets, map preview
└── apps/
    ├── customer_app/      Quick Zaika (customer)
    └── rider_app/         QZ Rider
```

## Run

Requires Flutter 3.35+.

```bash
cd mobile/apps/customer_app      # or mobile/apps/rider_app
flutter pub get
flutter run                      # Android emulator / device
flutter run -d chrome            # quickest way to demo in a browser
```

Checks: `flutter analyze` and `flutter test`. The tests render every screen on a phone-sized
view in both English and Urdu and fail on any layout overflow.

## Customer app screens

| Flow | Screens |
| --- | --- |
| Welcome | Splash, 3-slide onboarding, language switch |
| Account | Sign in, register, 6-digit verification, forgot password, browse as guest |
| Discover | Home (address picker, offer carousel, cuisines, top picks, popular dishes, all restaurants), search with filters, cuisine chips and sorting |
| Order | Restaurant menu (sticky categories, favourite, deal banner, closed state), dish sheet with required/optional options and note, cart (one restaurant at a time, minimum order check, promo codes `ZAIKA20` / `FIRST50`), checkout (address, ASAP, **cash on delivery only**) |
| After ordering | Order placed with **4-digit delivery PIN**, live tracking (map preview, ETA, state timeline, rider card, cancel only before acceptance), orders (active / past, reorder), rate restaurant and rider |
| Profile | Addresses (add with map preview), favourites, notifications, help and support tickets, edit profile, language, sign out |

The bill is always shown as **subtotal + delivery fee − discount = total**, in PKR.
For the demo, a placed order moves forward one state every 7 seconds; **Next step** on the
tracking screen skips ahead.

## Rider app screens

| Flow | Screens |
| --- | --- |
| Join | Splash, sign in, 3-step application (personal, vehicle, document uploads), pending approval (with a preview button that approves you) |
| Work | Home with online/offline switch and today's stats, radar while searching, **job offer with a 60-second countdown** (expires and goes to the next rider) |
| Deliver | Head to restaurant, then at restaurant, then delivering, each confirmed with slide-to-confirm. **PIN entry with 5 attempts** (locks after 5), a cash-collected check, and failed delivery with reasons |
| Money | Earnings balance, payout request (JazzCash / Easypaisa / bank), **cash in hand** with deposit limit, weekly chart, payout history |
| Other | Delivery history by day, profile (vehicle, documents), notifications, language, sign out |

The preview PIN is shown under the PIN boxes so the flow can be demoed.

## Language

English is the default. Urdu switches the whole app to right-to-left using Flutter's
localization delegates. Strings live in `packages/qz_core/lib/src/strings.dart`.
