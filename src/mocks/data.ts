/**
 * Demo catalogue. Mirrors the API's DemoSeeder (Lahore restaurants, Urdu names, option groups)
 * plus three extra kitchens so the storefront looks full during the UI phase.
 */
import type { Cuisine, MenuCategory, OptionGroup, PriceLevel, RestaurantDetail, BusinessType, Review } from '@/types/domain'

export const CUISINE_IMAGES: Record<string, string> = {
  desi: '/images/food/beef-nihari.webp',
  biryani: '/images/food/chicken-biryani.webp',
  bbq: '/images/food/seekh-kabab.webp',
  'fast-food': '/images/food/zinger.webp',
  pizza: '/images/food/tikka-pizza.webp',
  chinese: '/images/food/noodles.webp',
  'chai-cafe': '/images/food/chai-cup.webp',
  desserts: '/images/food/cake.webp',
}

export const CUISINES: Cuisine[] = [
  { id: 1, slug: 'desi', name: 'Desi', name_urdu: 'دیسی' },
  { id: 2, slug: 'biryani', name: 'Biryani', name_urdu: 'بریانی' },
  { id: 3, slug: 'bbq', name: 'BBQ', name_urdu: 'باربی کیو' },
  { id: 4, slug: 'fast-food', name: 'Fast Food', name_urdu: 'فاسٹ فوڈ' },
  { id: 5, slug: 'pizza', name: 'Pizza', name_urdu: 'پیزا' },
  { id: 6, slug: 'chinese', name: 'Chinese', name_urdu: 'چائنیز' },
  { id: 7, slug: 'chai-cafe', name: 'Chai & Café', name_urdu: 'چائے اور کیفے' },
  { id: 8, slug: 'desserts', name: 'Desserts', name_urdu: 'میٹھا' },
]

const cuisine = (...slugs: string[]) => CUISINES.filter((c) => slugs.includes(c.slug))

let optionId = 1000
let groupId = 100
type OptionSpec = [string, string, number]
const group = (name: string, urdu: string, min: number, max: number, options: OptionSpec[]): OptionGroup => ({
  id: ++groupId,
  name,
  name_urdu: urdu,
  min_select: min,
  max_select: max,
  options: options.map(([n, u, d]) => ({ id: ++optionId, name: n, name_urdu: u, price_delta: d })),
})

const size = () => group('Size', 'سائز', 1, 1, [['Single', 'سنگل', 0], ['Full', 'فل', 350]])
const extras = () => group('Extras', 'اضافی', 0, 3, [['Raita', 'رائتہ', 60], ['Salad', 'سلاد', 50], ['Extra Naan', 'اضافی نان', 40]])
const burgerExtras = () =>
  group('Add-ons', 'ایڈ آنز', 0, 3, [['Cheese slice', 'چیز سلائس', 80], ['Jalapeños', 'ہالاپینو', 50], ['Extra patty', 'اضافی پیٹی', 250]])
const drinkSize = () => group('Size', 'سائز', 1, 1, [['Regular', 'ریگولر', 0], ['Large', 'لارج', 80]])

type ItemSpec = {
  n: string
  u: string
  p: number
  d: string
  img?: string
  off?: number
  deal?: boolean
  pop?: boolean
  na?: boolean
  unit?: string
  g?: OptionGroup[]
}

let itemId = 1
let categoryId = 1
const menu = (cats: [string, string, ItemSpec[]][]): MenuCategory[] =>
  cats.map(([name, urdu, items]) => {
    const id = categoryId++
    return {
      id,
      name,
      name_urdu: urdu,
      items: items.map((i) => ({
        id: itemId++,
        category_id: id,
        name: i.n,
        name_urdu: i.u,
        description: i.d,
        price: i.p,
        discount_percent: i.off ?? 0,
        image_url: i.img ?? null,
        is_available: !i.na,
        is_daily_deal: !!i.deal,
        is_popular: !!i.pop,
        unit: i.unit ?? null,
        option_groups: i.g ?? [],
      })),
    }
  })

/** Free-licence Unsplash photography, optimised into /public/images/food. */
const img = (name: string) => `/images/food/${name}.webp`

const REVIEWS: Review[] = [
  { id: 1, customer_name: 'Ali R.', rating: 5, comment: 'Garam garam pohncha, taste zabardast. Rider bhi bohat polite tha.', created_at: '2026-11-20T19:40:00Z', reply: 'Shukriya Ali! Dobara zaroor order karein.' },
  { id: 2, customer_name: 'Sana K.', rating: 4, comment: 'Food was great, delivery took 10 minutes longer than shown.', created_at: '2026-11-18T13:10:00Z' },
  { id: 3, customer_name: 'Usman T.', rating: 5, comment: 'Best in the area. Packaging was neat and nothing spilled.', created_at: '2026-11-12T21:05:00Z' },
]

interface Spec {
  id: number
  name: string
  urdu: string
  type?: BusinessType
  about: string
  address: string
  area: string
  min: number
  eta: number
  price: PriceLevel
  rating: number
  reviews: number
  km: number
  opens: string
  closes: string
  cuisines: string[]
  promoted?: boolean
  free?: boolean
  cover?: string
  /** Shops: aisle slugs from SHOP_CATEGORIES. */
  aisles?: string[]
  menu: MenuCategory[]
}

/** Delivery fee rule from app settings: Rs 100 base + Rs 25/km, clamped to Rs 80–400. */
export const deliveryFeeFor = (km: number) => Math.min(400, Math.max(80, Math.round((100 + 25 * km) / 10) * 10))

const slugify = (s: string) =>
  s
    .toLowerCase()
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/(^-|-$)/g, '')

const build = (s: Spec): RestaurantDetail => ({
  id: s.id,
  slug: slugify(s.name),
  name: s.name,
  name_urdu: s.urdu,
  business_type: s.type ?? 'restaurant',
  description: s.about,
  cover_url: s.cover ?? null,
  logo_url: null,
  address: s.address,
  area: s.area,
  city: 'Lahore',
  phone: `0320${String(s.id).padStart(7, '1')}`,
  rating: s.rating,
  rating_count: s.reviews,
  delivery_time_minutes: s.eta,
  min_order_amount: s.min,
  price_level: s.price,
  distance_km: s.km,
  delivery_fee: s.free ? 0 : deliveryFeeFor(s.km),
  opens_at: s.opens,
  closes_at: s.closes,
  is_open: true,
  is_promoted: !!s.promoted,
  has_free_delivery: !!s.free,
  accepts_pickup: s.id !== 8,
  deal_percent: Math.max(0, ...s.menu.flatMap((c) => c.items.map((i) => i.discount_percent))),
  cuisines: cuisine(...s.cuisines),
  shop_categories: s.aisles,
  categories: s.menu,
  reviews: REVIEWS,
})

export const RESTAURANTS: RestaurantDetail[] = [
  build({
    id: 1, name: 'Lahori Nihari House', urdu: 'لاہوری نہاری ہاؤس', about: 'Slow-cooked beef nihari and paye since 1998.',
    address: '24 Main Boulevard', area: 'Gulberg', min: 400, eta: 35, price: '$$', rating: 4.7, reviews: 1280, km: 2.1,
    opens: '07:00', closes: '23:30', cuisines: ['desi'], cover: img('cover-nihari'), promoted: true,
    menu: menu([
      ['Nihari', 'نہاری', [
        { n: 'Beef Nihari', img: img('beef-nihari'), u: 'بیف نہاری', p: 650, d: 'Overnight-cooked shank with bone marrow, ginger and green chilli.', pop: true, g: [size(), extras()] },
        { n: 'Nalli Nihari', img: img('nalli-nihari'), u: 'نلی نہاری', p: 850, d: 'With marrow bone.', pop: true, g: [extras()] },
        { n: 'Maghaz Nihari', img: img('maghaz-nihari'), u: 'مغز نہاری', p: 950, d: 'Nihari topped with brain masala.', off: 10, deal: true, g: [extras()] },
      ]],
      ['Paye & Haleem', 'پائے اور حلیم', [
        { n: 'Beef Paye', img: img('paye'), u: 'بیف پائے', p: 700, d: 'Trotters slow-cooked in rich gravy.' },
        { n: 'Haleem', img: img('haleem'), u: 'حلیم', p: 450, d: 'Wheat, lentils and beef, topped with fried onion.', na: true },
      ]],
      ['Breads', 'روٹیاں', [
        { n: 'Khameeri Roti', img: img('naan'), u: 'خمیری روٹی', p: 40, d: 'Tandoor fresh.' },
        { n: 'Kulcha', img: img('naan'), u: 'کلچہ', p: 60, d: 'Sesame topped.' },
      ]],
    ]),
  }),
  build({
    id: 2, name: 'Karachi Biryani Centre', urdu: 'کراچی بریانی سینٹر', about: 'Spicy Karachi-style biryani with aloo and plum.',
    address: '88 Khayaban-e-Firdousi', area: 'Johar Town', min: 350, eta: 30, price: '$', rating: 4.5, reviews: 940, km: 3.4,
    opens: '11:00', closes: '23:59', cuisines: ['biryani', 'desi'], cover: img('cover-biryani'), free: true,
    menu: menu([
      ['Biryani', 'بریانی', [
        { n: 'Chicken Biryani', img: img('chicken-biryani'), u: 'چکن بریانی', p: 450, d: 'Single plate with raita.', pop: true, g: [size(), extras()] },
        { n: 'Beef Biryani', img: img('beef-biryani'), u: 'بیف بریانی', p: 520, d: 'Tender beef, Karachi masala.', g: [size()] },
        { n: 'Family Deal', img: img('family-biryani'), u: 'فیملی ڈیل', p: 1800, d: '2 kg chicken biryani, 4 raita, 1.5 L drink.', off: 15, deal: true },
      ]],
      ['Drinks', 'مشروبات', [
        { n: 'Mint Margarita', img: img('mint-drink'), u: 'منٹ مارگریٹا', p: 250, d: 'Fresh mint and lemon.', g: [drinkSize()] },
        { n: 'Soft Drink', u: 'سافٹ ڈرنک', p: 120, d: '345 ml chilled.' },
      ]],
    ]),
  }),
  build({
    id: 3, name: 'Peshawari Tikka', urdu: 'پشاوری تکہ', about: 'Charcoal tikka, chapli kabab and karahi.',
    address: 'Y Block Commercial', area: 'DHA Phase 3', min: 600, eta: 40, price: '$$$', rating: 4.6, reviews: 610, km: 4.8,
    opens: '16:00', closes: '02:00', cuisines: ['bbq', 'desi'], cover: img('cover-bbq'),
    menu: menu([
      ['BBQ', 'باربی کیو', [
        { n: 'Chicken Tikka', img: img('chicken-tikka'), u: 'چکن تکہ', p: 480, d: 'Leg or chest piece, charcoal grilled.', pop: true, g: [group('Piece', 'پیس', 1, 1, [['Leg', 'لیگ', 0], ['Chest', 'چیسٹ', 40]])] },
        { n: 'Chapli Kabab (2)', img: img('chapli-kabab'), u: 'چپلی کباب', p: 560, d: 'Peshawari style with tomato.', pop: true },
        { n: 'Seekh Kabab (4)', img: img('seekh-kabab'), u: 'سیخ کباب', p: 720, d: 'Beef mince, smoky and soft.' },
      ]],
      ['Karahi', 'کڑاہی', [
        { n: 'Mutton Karahi (Half)', img: img('mutton-karahi'), u: 'مٹن کڑاہی', p: 2200, d: 'Tomato, green chilli, ginger.', g: [extras()] },
        { n: 'Chicken Karahi (Half)', img: img('chicken-karahi'), u: 'چکن کڑاہی', p: 1400, d: 'Desi ghee, fresh tomatoes.', off: 10, deal: true, g: [extras()] },
      ]],
    ]),
  }),
  build({
    id: 4, name: 'Zaika Burgers', urdu: 'ذائقہ برگرز', about: 'Smash burgers and loaded fries.',
    address: 'MM Alam Road', area: 'Gulberg', min: 500, eta: 25, price: '$$', rating: 4.3, reviews: 420, km: 1.6,
    opens: '12:00', closes: '01:00', cuisines: ['fast-food'], cover: img('cover-burgers'), promoted: true,
    menu: menu([
      ['Burgers', 'برگرز', [
        { n: 'Classic Smash', img: img('smash-burger'), u: 'کلاسک اسمیش', p: 690, d: 'Double patty, house sauce.', pop: true, g: [burgerExtras()] },
        { n: 'Zinger', img: img('zinger'), u: 'زنگر', p: 590, d: 'Crispy chicken fillet.', pop: true, g: [burgerExtras()] },
        { n: 'Midnight Deal', img: img('burger-deal'), u: 'مڈنائٹ ڈیل', p: 1290, d: '2 Zingers, fries and 2 drinks.', off: 20, deal: true },
      ]],
      ['Sides', 'سائیڈز', [
        { n: 'Loaded Fries', img: img('loaded-fries'), u: 'لوڈڈ فرائز', p: 450, d: 'Cheese sauce and jalapeños.' },
        { n: 'Nuggets (6)', img: img('nuggets'), u: 'نگٹس', p: 380, d: 'With garlic mayo.' },
      ]],
    ]),
  }),
  build({
    id: 5, name: 'Chai Shai Café', urdu: 'چائے شائے کیفے', type: 'home_chef', about: 'Doodh patti, paratha rolls and desserts.',
    address: 'C Block Market', area: 'Model Town', min: 250, eta: 20, price: '$', rating: 4.8, reviews: 210, km: 2.9,
    opens: '08:00', closes: '23:00', cuisines: ['chai-cafe', 'desserts'], cover: img('cover-chai'),
    menu: menu([
      ['Chai', 'چائے', [
        { n: 'Doodh Patti', img: img('doodh-patti'), u: 'دودھ پتی', p: 150, d: 'Strong and creamy.', pop: true },
        { n: 'Kashmiri Chai', u: 'کشمیری چائے', p: 220, d: 'Pink tea with pistachio.' },
      ]],
      ['Rolls', 'رولز', [
        { n: 'Chicken Paratha Roll', img: img('paratha-roll'), u: 'چکن پراٹھا رول', p: 350, d: 'Flaky paratha, chutney, onions.', pop: true },
      ]],
      ['Desserts', 'میٹھا', [
        { n: 'Gulab Jamun (4)', u: 'گلاب جامن', p: 280, d: 'Warm, with syrup.' },
      ]],
    ]),
  }),
  build({
    id: 7, name: 'Slice Republic', urdu: 'سلائس ریپبلک', about: 'Hand-tossed pizza with desi-fusion toppings.',
    address: 'Commercial Area', area: 'Bahria Town', min: 700, eta: 35, price: '$$', rating: 4.4, reviews: 530, km: 5.5,
    opens: '12:00', closes: '00:30', cuisines: ['pizza', 'fast-food'], cover: img('cover-pizza'),
    menu: menu([
      ['Pizza', 'پیزا', [
        { n: 'Chicken Tikka Pizza', img: img('tikka-pizza'), u: 'چکن تکہ پیزا', p: 1250, d: 'Tikka chunks, onion, green chilli.', pop: true, g: [group('Size', 'سائز', 1, 1, [['Medium', 'میڈیم', 0], ['Large', 'لارج', 450]])] },
        { n: 'Fajita Pizza', img: img('fajita-pizza'), u: 'فاجیتا پیزا', p: 1150, d: 'Peppers, onion, fajita chicken.', g: [group('Size', 'سائز', 1, 1, [['Medium', 'میڈیم', 0], ['Large', 'لارج', 450]])] },
      ]],
      ['Sides', 'سائیڈز', [{ n: 'Garlic Bread', u: 'گارلک بریڈ', p: 350, d: 'With cheese.' }]],
    ]),
  }),
  build({
    id: 8, name: 'Tandoor Express', urdu: 'تندور ایکسپریس', about: 'Daal, sabzi and tandoori roti, ghar jaisa khana.',
    address: 'Main Market', area: 'Iqbal Town', min: 300, eta: 25, price: '$', rating: 4.2, reviews: 340, km: 2.4,
    opens: '11:00', closes: '23:00', cuisines: ['desi'], cover: img('cover-thali'), free: true,
    menu: menu([
      ['Thali', 'تھالی', [
        { n: 'Daal Chawal', img: img('daal-thali'), u: 'دال چاول', p: 320, d: 'Daal mash with zeera rice and salad.', pop: true },
        { n: 'Aloo Keema', img: img('aloo-keema'), u: 'آلو قیمہ', p: 480, d: 'With 2 tandoori roti.' },
      ]],
    ]),
  }),
  build({
    id: 9, name: 'Meetha Ghar', urdu: 'میٹھا گھر', type: 'home_chef', about: 'Homemade kheer, ras malai and cakes.',
    address: 'Street 9', area: 'Cantt', min: 400, eta: 30, price: '$$', rating: 4.9, reviews: 160, km: 6.1,
    opens: '10:00', closes: '22:00', cuisines: ['desserts'], cover: img('cover-desserts'),
    menu: menu([
      ['Desserts', 'میٹھا', [
        { n: 'Ras Malai (6)', img: img('ras-malai'), u: 'رس ملائی', p: 650, d: 'Soft, saffron milk.', pop: true },
        { n: 'Kheer Bowl', img: img('kheer'), u: 'کھیر', p: 300, d: 'Clay pot, pistachio.' },
      ]],
    ]),
  }),

  /* ---------------------------------------------------------- grocery & shops */
  build({
    id: 20, name: 'QZ Mart', urdu: 'کیو زیڈ مارٹ', type: 'grocery', about: 'Our own 24/7 dark store: daily groceries at your door in about 20 minutes.',
    address: 'Main Boulevard', area: 'Gulberg', min: 300, eta: 20, price: '$', rating: 4.8, reviews: 2150, km: 1.2,
    opens: '00:00', closes: '23:59', cuisines: [], cover: img('cover-mart'), free: true, promoted: true,
    aisles: ['fruits-veg', 'dairy', 'bakery', 'pantry', 'beverages', 'household'],
    menu: menu([
      ['Fruits & Vegetables', 'پھل اور سبزیاں', [
        { n: 'Red Apples', u: 'سرخ سیب', unit: '1 kg', p: 380, img: img('g-apples'), d: 'Fresh Kala Kulu apples.', pop: true },
        { n: 'Bananas', u: 'کیلے', unit: '12 pcs', p: 220, img: img('g-bananas'), d: 'Ripe, ready to eat.', pop: true },
        { n: 'Tomatoes', u: 'ٹماٹر', unit: '1 kg', p: 160, img: img('g-tomatoes'), d: 'Farm fresh, firm and red.' },
        { n: 'Potatoes', u: 'آلو', unit: '2 kg', p: 240, img: img('g-potatoes'), d: 'All-purpose potatoes.' },
        { n: 'Seasonal Fruit Box', u: 'موسمی پھلوں کا ڈبہ', unit: '2.5 kg', p: 1450, off: 15, deal: true, img: img('g-fruits'), d: 'A mix of the best fruit this week.' },
      ]],
      ['Dairy & Eggs', 'دودھ اور انڈے', [
        { n: 'Fresh Milk', u: 'تازہ دودھ', unit: '1 L', p: 230, img: img('g-milk'), d: 'Pasteurised full-cream milk.', pop: true },
        { n: 'Farm Eggs', u: 'انڈے', unit: '12 pcs', p: 420, img: img('g-eggs'), d: 'Brown eggs, tray of 12.' },
      ]],
      ['Bakery', 'بیکری', [
        { n: 'Brown Bread', u: 'براؤن بریڈ', unit: '700 g', p: 220, img: img('g-bread'), d: 'Baked this morning.' },
        { n: 'Choc Chip Cookies', u: 'چاکلیٹ چپ کوکیز', unit: '250 g', p: 450, off: 10, img: img('g-cookies'), d: 'Soft-baked, 8 cookies.' },
      ]],
      ['Pantry', 'راشن', [
        { n: 'Basmati Rice', u: 'باسمتی چاول', unit: '5 kg', p: 2150, off: 12, deal: true, img: img('g-rice'), d: 'Extra-long grain, aged rice.', pop: true },
        { n: 'Cooking Oil', u: 'کوکنگ آئل', unit: '1 L', p: 620, img: img('g-oil'), d: 'Light canola oil.' },
        { n: 'Whole Spices Pack', u: 'گرم مصالحہ', unit: '200 g', p: 480, img: img('g-spices'), d: 'Cumin, cloves, cardamom, cinnamon.' },
      ]],
      ['Beverages', 'مشروبات', [
        { n: 'Orange Juice', u: 'مالٹے کا جوس', unit: '1 L', p: 380, img: img('g-juice'), d: 'No added sugar.' },
      ]],
      ['Household', 'گھریلو اشیاء', [
        { n: 'Surface Cleaner', u: 'سرفیس کلینر', unit: '500 ml', p: 340, img: img('g-cleaner'), d: 'Kills 99.9% of germs, lemon scent.' },
      ]],
    ]),
  }),
  build({
    id: 21, name: 'Fresh Basket Grocers', urdu: 'فریش باسکٹ گروسرز', type: 'grocery', about: 'Sabzi, fruit and rashan from the local mandi, packed daily.',
    address: 'Hali Road', area: 'Gulberg', min: 500, eta: 30, price: '$', rating: 4.5, reviews: 690, km: 2.6,
    opens: '07:00', closes: '23:00', cuisines: [], cover: img('cover-grocer'),
    aisles: ['fruits-veg', 'pantry', 'dairy'],
    menu: menu([
      ['Fruits & Vegetables', 'پھل اور سبزیاں', [
        { n: 'Tomatoes', u: 'ٹماٹر', unit: '1 kg', p: 150, img: img('g-tomatoes'), d: 'From the morning mandi.', pop: true },
        { n: 'Potatoes', u: 'آلو', unit: '5 kg', p: 550, off: 10, deal: true, img: img('g-potatoes'), d: 'Bulk bag.' },
        { n: 'Bananas', u: 'کیلے', unit: '12 pcs', p: 200, img: img('g-bananas'), d: 'Sweet and ripe.' },
      ]],
      ['Pantry', 'راشن', [
        { n: 'Sella Rice', u: 'سیلا چاول', unit: '5 kg', p: 1950, img: img('g-rice'), d: 'Ideal for biryani.' },
        { n: 'Cooking Oil', u: 'کوکنگ آئل', unit: '3 L', p: 1790, img: img('g-oil'), d: 'Value pack.' },
      ]],
      ['Dairy & Eggs', 'دودھ اور انڈے', [{ n: 'Farm Eggs', u: 'انڈے', unit: '30 pcs', p: 1020, img: img('g-eggs'), d: 'Full tray.' }]],
    ]),
  }),
  build({
    id: 22, name: 'Sehat Pharmacy', urdu: 'صحت فارمیسی', type: 'pharmacy', about: 'Licensed pharmacy. Medicines, vitamins and baby care.',
    address: 'Jail Road', area: 'Shadman', min: 200, eta: 25, price: '$', rating: 4.7, reviews: 480, km: 3.1,
    opens: '08:00', closes: '02:00', cuisines: [], cover: img('cover-pharmacy'),
    aisles: ['medicines', 'personal-care'],
    menu: menu([
      ['Medicines', 'ادویات', [
        { n: 'Paracetamol 500 mg', u: 'پیراسیٹامول', unit: '20 tablets', p: 60, img: img('g-pills'), d: 'For fever and pain. Read the leaflet.', pop: true },
        { n: 'ORS Sachets', u: 'او آر ایس', unit: '10 sachets', p: 250, d: 'Oral rehydration salts.' },
      ]],
      ['Vitamins', 'وٹامنز', [
        { n: 'Vitamin C 500 mg', u: 'وٹامن سی', unit: '30 capsules', p: 650, off: 10, deal: true, img: img('g-capsules'), d: 'Daily immunity support.' },
        { n: 'Multivitamin', u: 'ملٹی وٹامن', unit: '30 tablets', p: 980, img: img('g-capsules'), d: 'One a day.' },
      ]],
      ['Personal care', 'ذاتی نگہداشت', [{ n: 'Hand Sanitiser', u: 'ہینڈ سینیٹائزر', unit: '250 ml', p: 290, img: img('g-cleaner'), d: '70% alcohol.' }]],
    ]),
  }),
  build({
    id: 23, name: 'Golden Crust Bakery', urdu: 'گولڈن کرسٹ بیکری', type: 'bakery', about: 'Fresh bread, rusks, cakes and cookies every morning.',
    address: 'Faisal Town Market', area: 'Faisal Town', min: 300, eta: 25, price: '$$', rating: 4.6, reviews: 370, km: 3.8,
    opens: '07:00', closes: '23:00', cuisines: [], cover: img('cover-bakery'),
    aisles: ['bakery'],
    menu: menu([
      ['Breads', 'بریڈ', [
        { n: 'Sourdough Loaf', u: 'سار ڈو بریڈ', unit: '600 g', p: 520, img: img('g-bread'), d: 'Slow-fermented, crusty.', pop: true },
        { n: 'Choc Chip Cookies', u: 'چاکلیٹ چپ کوکیز', unit: '12 pcs', p: 650, img: img('g-cookies'), d: 'Baked every morning.' },
      ]],
      ['Cakes', 'کیک', [
        { n: 'Chocolate Fudge Cake', u: 'چاکلیٹ فج کیک', unit: '1 lb', p: 1450, off: 10, deal: true, img: img('chocolate-cake'), d: 'Rich fudge frosting.' },
        { n: 'Vanilla Cake', u: 'ونیلا کیک', unit: '1 lb', p: 1250, img: img('cake'), d: 'Fresh cream.' },
      ]],
    ]),
  }),
]

/** Aisles shown on the Grocery & shops page. */
export const SHOP_CATEGORIES = [
  { slug: 'fruits-veg', name: 'Fruits & veg', name_urdu: 'پھل اور سبزیاں', image: img('g-fruits') },
  { slug: 'dairy', name: 'Dairy & eggs', name_urdu: 'دودھ اور انڈے', image: img('g-milk') },
  { slug: 'bakery', name: 'Bakery', name_urdu: 'بیکری', image: img('g-bread') },
  { slug: 'pantry', name: 'Pantry', name_urdu: 'راشن', image: img('g-rice') },
  { slug: 'beverages', name: 'Beverages', name_urdu: 'مشروبات', image: img('g-juice') },
  { slug: 'household', name: 'Household', name_urdu: 'گھریلو اشیاء', image: img('g-cleaner') },
  { slug: 'medicines', name: 'Medicines', name_urdu: 'ادویات', image: img('g-pills') },
  { slug: 'personal-care', name: 'Personal care', name_urdu: 'ذاتی نگہداشت', image: img('g-capsules') },
]

// Peshawari Tikka opens at 4 PM: show it closed before then to demo the "closed" state.
const hour = new Date().getHours()
RESTAURANTS[2]!.is_open = hour >= 16 || hour < 2

export const BANNERS = [
  { id: 1, title: 'Rs 100 off your first order', subtitle: 'Use code WELCOME100 at checkout', tone: 'saffron' as const, to: '/restaurants', image: '/images/food/burger-deal.webp' },
  { id: 2, title: 'Free delivery on Karachi Biryani', subtitle: 'This week only, no minimum', tone: 'brand' as const, to: '/r/karachi-biryani-centre', image: '/images/food/family-biryani.webp' },
]

export const COUPONS = [
  { code: 'WELCOME100', type: 'fixed' as const, value: 100, min_order: 500, max_discount: 100 },
  { code: 'ZAIKA20', type: 'percent' as const, value: 20, min_order: 800, max_discount: 300 },
]
