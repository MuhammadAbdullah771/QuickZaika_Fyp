import 'models.dart';

/// Asset path helper. Images live in this package, so apps pass `package: 'qz_core'`.
String food(String name) => 'assets/food/$name.webp';
const qzPackage = 'qz_core';
const logoAsset = 'assets/brand/qz-logo@2x.png';
const mascotAsset = 'assets/brand/qz-mascot@2x.png';
const riderLogoAsset = 'assets/brand/qz-rider-logo@2x.png';

const _spice = OptionGroup(LocalText('Spice level', 'مرچ کی مقدار'), [
  OptionChoice(LocalText('Mild', 'ہلکی')),
  OptionChoice(LocalText('Medium', 'درمیانی')),
  OptionChoice(LocalText('Extra spicy', 'تیز')),
]);
const _biryaniSize = OptionGroup(LocalText('Portion', 'مقدار'), [
  OptionChoice(LocalText('Single', 'سنگل')),
  OptionChoice(LocalText('Full (serves 2)', 'فل (2 افراد)'), 320),
  OptionChoice(LocalText('Family (serves 4)', 'فیملی (4 افراد)'), 900),
]);
const _extras = OptionGroup(
  LocalText('Add extras', 'اضافی چیزیں'),
  [
    OptionChoice(LocalText('Raita', 'رائتہ'), 80),
    OptionChoice(LocalText('Salad', 'سلاد'), 60),
    OptionChoice(LocalText('Extra naan', 'اضافی نان'), 50),
    OptionChoice(LocalText('Cold drink 345ml', 'کولڈ ڈرنک'), 120),
  ],
  required: false,
  multi: true,
);
const _pizzaSize = OptionGroup(LocalText('Size', 'سائز'), [
  OptionChoice(LocalText('Small 7"', 'چھوٹا 7 انچ')),
  OptionChoice(LocalText('Medium 10"', 'درمیانہ 10 انچ'), 450),
  OptionChoice(LocalText('Large 13"', 'بڑا 13 انچ'), 900),
]);
const _karahiSize = OptionGroup(LocalText('Size', 'سائز'), [
  OptionChoice(LocalText('Half kg', 'آدھا کلو')),
  OptionChoice(LocalText('Full kg', 'پورا کلو'), 1100),
]);

MenuItem _i(String id, String en, String ur, String dEn, String dUr, int price, String img,
        {bool popular = false, bool spicy = false, List<OptionGroup> options = const []}) =>
    MenuItem(
      id: id,
      name: LocalText(en, ur),
      desc: LocalText(dEn, dUr),
      price: price,
      image: food(img),
      popular: popular,
      spicy: spicy,
      options: options,
    );

abstract final class MockApi {
  static const cuisines = [
    Cuisine('biryani', LocalText('Biryani', 'بریانی'), 'assets/food/chicken-biryani.webp'),
    Cuisine('bbq', LocalText('BBQ', 'باربی کیو'), 'assets/food/seekh-kabab.webp'),
    Cuisine('karahi', LocalText('Karahi', 'کڑاہی'), 'assets/food/chicken-karahi.webp'),
    Cuisine('nihari', LocalText('Nihari', 'نہاری'), 'assets/food/nalli-nihari.webp'),
    Cuisine('burgers', LocalText('Burgers', 'برگر'), 'assets/food/zinger.webp'),
    Cuisine('pizza', LocalText('Pizza', 'پیزا'), 'assets/food/tikka-pizza.webp'),
    Cuisine('desserts', LocalText('Desserts', 'میٹھا'), 'assets/food/ras-malai.webp'),
    Cuisine('chai', LocalText('Chai', 'چائے'), 'assets/food/chai-cup.webp'),
  ];

  static final restaurants = <Restaurant>[
    Restaurant(
      id: 'r1',
      name: const LocalText('Student Biryani House', 'اسٹوڈنٹ بریانی ہاؤس'),
      tagline: const LocalText('Karachi-style biryani since 1985', '1985 سے کراچی کی بریانی'),
      cuisineIds: const ['biryani', 'desserts'],
      cover: food('cover-biryani'),
      rating: 4.7,
      ratingCount: 3200,
      etaMin: 30,
      deliveryFee: 0,
      minOrder: 400,
      distanceKm: 2.1,
      area: const LocalText('Gulshan-e-Iqbal', 'گلشن اقبال'),
      priceLevel: 'Rs',
      dealPercent: 20,
      featured: true,
      menu: [
        MenuCategory(const LocalText('Popular', 'مقبول'), [
          _i('b1', 'Chicken Biryani', 'چکن بریانی', 'Fragrant basmati, tender chicken, aloo and fried onion.', 'خوشبودار باسمتی، نرم چکن، آلو اور پیاز۔', 450, 'chicken-biryani', popular: true, spicy: true, options: const [_biryaniSize, _spice, _extras]),
          _i('b2', 'Beef Biryani', 'بیف بریانی', 'Slow-cooked beef layered with masala rice.', 'آہستہ پکا بیف اور مصالحہ چاول۔', 520, 'beef-biryani', popular: true, spicy: true, options: const [_biryaniSize, _spice, _extras]),
        ]),
        MenuCategory(const LocalText('Deals', 'ڈیلز'), [
          _i('b3', 'Family Biryani Deal', 'فیملی بریانی ڈیل', 'Biryani for 4, raita, salad and 1.5L drink.', '4 افراد کی بریانی، رائتہ، سلاد اور ڈرنک۔', 1790, 'family-biryani', popular: true),
        ]),
        MenuCategory(const LocalText('Desserts', 'میٹھا'), [
          _i('b4', 'Kheer', 'کھیر', 'Creamy rice pudding with pistachio.', 'پستے والی کریمی کھیر۔', 180, 'kheer'),
          _i('b5', 'Ras Malai (2 pc)', 'رس ملائی (2)', 'Soft cheese dumplings in saffron milk.', 'زعفرانی دودھ میں نرم رس ملائی۔', 260, 'ras-malai'),
        ]),
      ],
    ),
    Restaurant(
      id: 'r2',
      name: const LocalText('Kabab Junction', 'کباب جنکشن'),
      tagline: const LocalText('Charcoal grills, every night', 'ہر رات کوئلے کی گرل'),
      cuisineIds: const ['bbq', 'karahi'],
      cover: food('cover-bbq'),
      rating: 4.6,
      ratingCount: 1850,
      etaMin: 40,
      deliveryFee: 99,
      minOrder: 600,
      distanceKm: 3.4,
      area: const LocalText('Bahadurabad', 'بہادر آباد'),
      priceLevel: 'Rs Rs',
      dealPercent: 15,
      menu: [
        MenuCategory(const LocalText('BBQ', 'باربی کیو'), [
          _i('k1', 'Seekh Kabab (4 pc)', 'سیخ کباب (4)', 'Minced beef, green chilli, smoky char.', 'قیمہ، ہری مرچ اور دھواں دار ذائقہ۔', 680, 'seekh-kabab', popular: true, spicy: true, options: const [_spice, _extras]),
          _i('k2', 'Chicken Tikka', 'چکن تکہ', 'Leg piece marinated overnight.', 'رات بھر مصالحے میں رکھا لیگ پیس۔', 520, 'chicken-tikka', popular: true, options: const [_spice, _extras]),
          _i('k3', 'Chapli Kabab (2 pc)', 'چپلی کباب (2)', 'Peshawari style with tomato and pomegranate.', 'پشاوری انداز، ٹماٹر اور انار دانہ۔', 560, 'chapli-kabab', spicy: true),
          _i('k4', 'Mixed Grill Platter', 'مکس گرل پلیٹر', 'Tikka, seekh, malai boti for two.', 'دو افراد کے لیے تکہ، سیخ، ملائی بوٹی۔', 1650, 'grill'),
        ]),
        MenuCategory(const LocalText('Karahi', 'کڑاہی'), [
          _i('k5', 'Chicken Karahi', 'چکن کڑاہی', 'Tomato, ginger, green chilli.', 'ٹماٹر، ادرک اور ہری مرچ۔', 1350, 'chicken-karahi', popular: true, options: const [_karahiSize, _spice]),
          _i('k6', 'Mutton Karahi', 'مٹن کڑاہی', 'Shinwari style in desi ghee.', 'دیسی گھی میں شنواری انداز۔', 2100, 'mutton-karahi', options: const [_karahiSize, _spice]),
        ]),
        MenuCategory(const LocalText('Breads', 'روٹیاں'), [
          _i('k7', 'Roghni Naan', 'روغنی نان', 'Fresh from the tandoor.', 'تندور سے تازہ۔', 60, 'naan'),
        ]),
      ],
    ),
    Restaurant(
      id: 'r3',
      name: const LocalText('Burns Road Nihari', 'برنس روڈ نہاری'),
      tagline: const LocalText('Overnight nihari & haleem', 'رات بھر پکی نہاری اور حلیم'),
      cuisineIds: const ['nihari'],
      cover: food('cover-nihari'),
      rating: 4.8,
      ratingCount: 5400,
      etaMin: 35,
      deliveryFee: 120,
      minOrder: 500,
      distanceKm: 5.2,
      area: const LocalText('Saddar', 'صدر'),
      priceLevel: 'Rs Rs',
      menu: [
        MenuCategory(const LocalText('Nihari', 'نہاری'), [
          _i('n1', 'Nalli Nihari', 'نلی نہاری', 'Beef shank, bone marrow, fresh ginger.', 'بیف، نلی اور تازہ ادرک۔', 750, 'nalli-nihari', popular: true, spicy: true, options: const [_spice, _extras]),
          _i('n2', 'Maghaz Nihari', 'مغز نہاری', 'Classic nihari topped with brain masala.', 'مغز کے ساتھ روایتی نہاری۔', 850, 'maghaz-nihari', spicy: true),
          _i('n3', 'Haleem', 'حلیم', 'Wheat, lentils and beef, slow-cooked.', 'گندم، دال اور گوشت، آہستہ پکا۔', 450, 'haleem', popular: true),
          _i('n4', 'Paye', 'پائے', 'Trotters in rich gravy.', 'گاڑھے شوربے میں پائے۔', 650, 'paye'),
        ]),
      ],
    ),
    Restaurant(
      id: 'r4',
      name: const LocalText('Zing Burger Co.', 'زنگ برگر کمپنی'),
      tagline: const LocalText('Crunchy zingers & smash burgers', 'کرسپی زنگر اور اسمیش برگر'),
      cuisineIds: const ['burgers'],
      cover: food('cover-burgers'),
      rating: 4.4,
      ratingCount: 980,
      etaMin: 25,
      deliveryFee: 79,
      minOrder: 350,
      distanceKm: 1.6,
      area: const LocalText('DHA Phase 6', 'ڈی ایچ اے فیز 6'),
      priceLevel: 'Rs',
      dealPercent: 30,
      menu: [
        MenuCategory(const LocalText('Burgers', 'برگر'), [
          _i('z1', 'Zinger Burger', 'زنگر برگر', 'Crispy fillet, slaw, house mayo.', 'کرسپی فلے، سلا اور مایو۔', 550, 'zinger', popular: true, options: const [_extras]),
          _i('z2', 'Double Smash', 'ڈبل اسمیش', 'Two beef patties, cheddar, pickles.', 'دو بیف پیٹیز، چیڈر اور اچار۔', 890, 'smash-burger', popular: true, options: const [_extras]),
          _i('z3', 'Burger Deal for 2', 'دو افراد کی ڈیل', '2 zingers, fries and 2 drinks.', '2 زنگر، فرائز اور 2 ڈرنکس۔', 1490, 'burger-deal'),
        ]),
        MenuCategory(const LocalText('Sides', 'سائیڈز'), [
          _i('z4', 'Loaded Fries', 'لوڈڈ فرائز', 'Cheese sauce, jalapeño, chicken bits.', 'چیز ساس، ہالاپینو اور چکن۔', 420, 'loaded-fries'),
          _i('z5', 'Nuggets (9 pc)', 'نگٹس (9)', 'With garlic dip.', 'گارلک ڈپ کے ساتھ۔', 480, 'nuggets'),
        ]),
      ],
    ),
    Restaurant(
      id: 'r5',
      name: const LocalText('Pizza Point', 'پیزا پوائنٹ'),
      tagline: const LocalText('Desi-topped stone-baked pizza', 'دیسی ٹاپنگ والا پیزا'),
      cuisineIds: const ['pizza'],
      cover: food('cover-pizza'),
      rating: 4.3,
      ratingCount: 720,
      etaMin: 35,
      deliveryFee: 0,
      minOrder: 700,
      distanceKm: 4.0,
      area: const LocalText('Clifton', 'کلفٹن'),
      priceLevel: 'Rs Rs',
      menu: [
        MenuCategory(const LocalText('Pizza', 'پیزا'), [
          _i('p1', 'Chicken Tikka Pizza', 'چکن تکہ پیزا', 'Tikka chunks, onion, green chilli.', 'تکہ، پیاز اور ہری مرچ۔', 850, 'tikka-pizza', popular: true, options: const [_pizzaSize]),
          _i('p2', 'Chicken Fajita', 'چکن فاہیتا', 'Peppers, onion, fajita chicken.', 'شملہ مرچ، پیاز اور فاہیتا چکن۔', 850, 'fajita-pizza', options: const [_pizzaSize]),
          _i('p3', 'Veggie Lover', 'ویجی لور', 'Olives, mushroom, sweetcorn.', 'زیتون، مشروم اور مکئی۔', 750, 'veg-pizza', options: const [_pizzaSize]),
        ]),
      ],
    ),
    Restaurant(
      id: 'r6',
      name: const LocalText('Ammi\'s Kitchen', 'امی کا کچن'),
      tagline: const LocalText('Home-cooked daal, roti & rolls', 'گھر کی دال، روٹی اور رول'),
      cuisineIds: const ['karahi', 'desserts'],
      cover: food('cover-thali'),
      rating: 4.9,
      ratingCount: 260,
      etaMin: 45,
      deliveryFee: 60,
      minOrder: 300,
      distanceKm: 1.2,
      area: const LocalText('North Nazimabad', 'نارتھ ناظم آباد'),
      priceLevel: 'Rs',
      homeChef: true,
      menu: [
        MenuCategory(const LocalText('Home meals', 'گھر کا کھانا'), [
          _i('a1', 'Daal Chawal Thali', 'دال چاول تھالی', 'Daal, rice, salad and achaar.', 'دال، چاول، سلاد اور اچار۔', 380, 'daal-thali', popular: true),
          _i('a2', 'Aloo Keema', 'آلو قیمہ', 'With 2 chapatis.', '2 چپاتی کے ساتھ۔', 450, 'aloo-keema'),
          _i('a3', 'Chicken Paratha Roll', 'چکن پراٹھا رول', 'Flaky paratha, chutney, onion.', 'پراٹھا، چٹنی اور پیاز۔', 320, 'paratha-roll', popular: true),
          _i('a4', 'Samosa (4 pc)', 'سموسہ (4)', 'Aloo filling, imli chutney.', 'آلو، املی کی چٹنی۔', 200, 'samosa'),
        ]),
      ],
    ),
    Restaurant(
      id: 'r7',
      name: const LocalText('Chai Wala Café', 'چائے والا کیفے'),
      tagline: const LocalText('Doodh patti, karak & snacks', 'دودھ پتی، کڑک اور اسنیکس'),
      cuisineIds: const ['chai', 'desserts'],
      cover: food('cover-chai'),
      rating: 4.5,
      ratingCount: 1430,
      etaMin: 20,
      deliveryFee: 49,
      minOrder: 250,
      distanceKm: 0.9,
      area: const LocalText('PECHS', 'پی ای سی ایچ ایس'),
      priceLevel: 'Rs',
      menu: [
        MenuCategory(const LocalText('Drinks', 'مشروبات'), [
          _i('c1', 'Karak Chai', 'کڑک چائے', 'Strong, sweet, cardamom.', 'تیز، میٹھی، الائچی والی۔', 120, 'chai-cup', popular: true),
          _i('c2', 'Doodh Patti', 'دودھ پتی', 'Milk-brewed tea.', 'دودھ میں پکی چائے۔', 140, 'doodh-patti'),
          _i('c3', 'Iced Coffee', 'آئسڈ کافی', 'Cold brew with milk.', 'دودھ کے ساتھ ٹھنڈی کافی۔', 380, 'coffee'),
          _i('c4', 'Mint Margarita', 'منٹ مارگریٹا', 'Fresh mint and lemon.', 'تازہ پودینہ اور لیموں۔', 290, 'mint-drink'),
        ]),
        MenuCategory(const LocalText('Sweet', 'میٹھا'), [
          _i('c5', 'Chocolate Fudge Cake', 'چاکلیٹ فج کیک', 'Rich slice, warm sauce.', 'گرم ساس کے ساتھ کیک۔', 420, 'chocolate-cake'),
        ]),
      ],
    ),
    Restaurant(
      id: 'r8',
      name: const LocalText('Mithai Mahal', 'مٹھائی محل'),
      tagline: const LocalText('Opens at 4 PM', 'شام 4 بجے کھلتا ہے'),
      cuisineIds: const ['desserts'],
      cover: food('cover-desserts'),
      rating: 4.2,
      ratingCount: 410,
      etaMin: 30,
      deliveryFee: 89,
      minOrder: 400,
      distanceKm: 6.3,
      area: const LocalText('Tariq Road', 'طارق روڈ'),
      priceLevel: 'Rs',
      isOpen: false,
      menu: [
        MenuCategory(const LocalText('Sweets', 'مٹھائی'), [
          _i('m1', 'Ras Malai (6 pc)', 'رس ملائی (6)', 'Saffron milk, pistachio.', 'زعفرانی دودھ اور پستہ۔', 720, 'ras-malai'),
          _i('m2', 'Kheer Bowl', 'کھیر', 'Clay-pot kheer.', 'مٹی کے برتن میں کھیر۔', 220, 'kheer'),
        ]),
      ],
    ),
  ];

  static const banners = [
    (title: LocalText('20% off biryani', 'بریانی پر 20٪ رعایت'), sub: LocalText('Code ZAIKA20 · this week only', 'کوڈ ZAIKA20 · صرف اس ہفتے'), image: 'assets/food/hero-biryani.webp'),
    (title: LocalText('Free delivery weekend', 'ویک اینڈ مفت ڈیلیوری'), sub: LocalText('On orders above Rs 999', '999 روپے سے زائد آرڈر پر'), image: 'assets/food/hero-spread.webp'),
    (title: LocalText('Burger deal for 2', 'دو افراد کی برگر ڈیل'), sub: LocalText('Zing Burger Co. · 30% off', 'زنگ برگر · 30٪ رعایت'), image: 'assets/food/burger-deal.webp'),
  ];

  static const coupons = [
    Coupon('ZAIKA20', LocalText('20% off, up to Rs 250 · min Rs 600', '20٪ رعایت، زیادہ سے زیادہ 250 روپے · کم از کم 600'), percent: 20, maxOff: 250, minOrder: 600),
    Coupon('FIRST50', LocalText('50% off your first order, up to Rs 300', 'پہلے آرڈر پر 50٪، زیادہ سے زیادہ 300 روپے'), percent: 50, maxOff: 300, minOrder: 400),
  ];

  static const addresses = [
    Address('a1', LocalText('Home', 'گھر'), 'House 14, Street 7, Block 13-D', LocalText('Gulshan-e-Iqbal, Karachi', 'گلشن اقبال، کراچی')),
    Address('a2', LocalText('Office', 'دفتر'), 'Floor 3, Plot 21-C, Shahrah-e-Faisal', LocalText('PECHS, Karachi', 'پی ای سی ایچ ایس، کراچی'), icon: 'work'),
  ];

  static const notices = [
    AppNotice(LocalText('Your order is on the way', 'آپ کا آرڈر راستے میں ہے'), LocalText('Bilal picked up QZ-48213 from Student Biryani House.', 'بلال نے آرڈر QZ-48213 اٹھا لیا ہے۔'), 4, unread: true),
    AppNotice(LocalText('20% off biryani this week', 'اس ہفتے بریانی پر 20٪ رعایت'), LocalText('Use code ZAIKA20 at checkout.', 'چیک آؤٹ پر کوڈ ZAIKA20 استعمال کریں۔'), 180, kind: 'promo', unread: true),
    AppNotice(LocalText('Ticket QZT-1042 resolved', 'ٹکٹ QZT-1042 حل ہو گیا'), LocalText('We refunded Rs 120 to your wallet credit.', 'ہم نے 120 روپے واپس کر دیے ہیں۔'), 1440 * 2, kind: 'support'),
    AppNotice(LocalText('Rate your last order', 'اپنے آخری آرڈر کی ریٹنگ دیں'), LocalText('How was Kabab Junction?', 'کباب جنکشن کیسا لگا؟'), 1440 * 3, kind: 'review'),
  ];

  static const tickets = [
    Ticket('QZT-1042', LocalText('Item missing from order', 'آرڈر میں چیز کم تھی'), 'resolved', 2),
    Ticket('QZT-1077', LocalText('Rider arrived late', 'رائیڈر دیر سے پہنچا'), 'in_progress', 0),
  ];

  static Restaurant restaurant(String id) => restaurants.firstWhere((r) => r.id == id);

  /// A delivered order in history so the Orders tab and review flow have content.
  static List<Order> pastOrders() {
    final k = restaurant('r2');
    final n = restaurant('r3');
    return [
      Order(
        code: 'QZ-47102',
        restaurant: k,
        lines: [CartLine(item: k.allItems.first, restaurant: k, qty: 2), CartLine(item: k.allItems.last, restaurant: k, qty: 4)],
        fees: const FeeBreakdown(subtotal: 1600, deliveryFee: 99),
        address: addresses.first,
        placedAt: DateTime.now().subtract(const Duration(days: 3, hours: 2)),
        pin: '4821',
        status: OrderStatus.delivered,
        riderName: 'Bilal Ahmed',
      ),
      Order(
        code: 'QZ-46655',
        restaurant: n,
        lines: [CartLine(item: n.allItems.first, restaurant: n), CartLine(item: n.allItems.elementAt(2), restaurant: n)],
        fees: const FeeBreakdown(subtotal: 1200, deliveryFee: 120, discount: 240),
        address: addresses.last,
        placedAt: DateTime.now().subtract(const Duration(days: 9, hours: 5)),
        pin: '1177',
        status: OrderStatus.delivered,
        riderName: 'Usman Khan',
        reviewed: true,
      ),
      Order(
        code: 'QZ-46010',
        restaurant: restaurant('r4'),
        lines: [CartLine(item: restaurant('r4').allItems.first, restaurant: restaurant('r4'))],
        fees: const FeeBreakdown(subtotal: 550, deliveryFee: 79),
        address: addresses.first,
        placedAt: DateTime.now().subtract(const Duration(days: 15)),
        pin: '9034',
        status: OrderStatus.cancelled,
      ),
    ];
  }

  // ───────────── Rider mock data ─────────────

  static const jobOffers = [
    DeliveryJob(
      id: 'j1',
      orderCode: 'QZ-48231',
      restaurant: LocalText('Student Biryani House', 'اسٹوڈنٹ بریانی ہاؤس'),
      pickupAddress: LocalText('Block 13-A, Gulshan-e-Iqbal', 'بلاک 13-اے، گلشن اقبال'),
      customerName: 'Ayesha R.',
      dropAddress: LocalText('House 22, Block 10, Gulistan-e-Johar', 'مکان 22، بلاک 10، گلستان جوہر'),
      pickupKm: 1.2,
      dropKm: 4.6,
      payout: 210,
      cashToCollect: 1540,
      items: 3,
      pin: '3926',
    ),
    DeliveryJob(
      id: 'j2',
      orderCode: 'QZ-48244',
      restaurant: LocalText('Kabab Junction', 'کباب جنکشن'),
      pickupAddress: LocalText('Bahadurabad Chowrangi', 'بہادر آباد چورنگی'),
      customerName: 'Hamza S.',
      dropAddress: LocalText('Flat 5B, Sea View Apartments, Clifton', 'فلیٹ 5 بی، سی ویو اپارٹمنٹس، کلفٹن'),
      pickupKm: 0.8,
      dropKm: 7.1,
      payout: 290,
      cashToCollect: 2380,
      items: 5,
      pin: '5170',
    ),
  ];

  static const riderHistory = [
    EarningEntry('QZ-48190', LocalText('Chai Wala Café', 'چائے والا کیفے'), 140, 520, 0, 13),
    EarningEntry('QZ-48172', LocalText('Zing Burger Co.', 'زنگ برگر کمپنی'), 180, 1290, 0, 12),
    EarningEntry('QZ-48140', LocalText('Burns Road Nihari', 'برنس روڈ نہاری'), 240, 1870, 0, 10),
    EarningEntry('QZ-48077', LocalText('Pizza Point', 'پیزا پوائنٹ'), 0, 0, 1, 21, failed: true),
    EarningEntry('QZ-48051', LocalText('Kabab Junction', 'کباب جنکشن'), 260, 2240, 1, 20),
    EarningEntry('QZ-48012', LocalText('Ammi\'s Kitchen', 'امی کا کچن'), 150, 760, 1, 14),
    EarningEntry('QZ-47960', LocalText('Student Biryani House', 'اسٹوڈنٹ بریانی ہاؤس'), 200, 1450, 2, 19),
  ];

  static const payouts = [
    Payout('PO-3307', 4200, 'paid', 6, 'JazzCash •• 4471'),
    Payout('PO-3352', 3650, 'approved', 2, 'JazzCash •• 4471'),
  ];

  /// Earnings per weekday (Mon → Sun) for the rider earnings chart.
  static const weekEarnings = [980, 1420, 760, 1650, 2100, 2480, 1180];
}
